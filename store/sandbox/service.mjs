import { randomUUID } from "node:crypto";
import {
  newOrder,
  fields,
  hold,
  disposition,
  reconcile,
  tomorrow,
  actions,
  ready,
} from "../domain.mjs";
import {
  products,
  variants,
  accounts,
  schedules,
  methods,
} from "../fixtures.mjs";
import { inventory, verifyCatalog, check } from "./catalog.mjs";
import { provider } from "./provider.mjs";

const waiting = "Awaiting payment";
const paid = ["Paid", "Preparing", ready, "Fulfilled"];
function permissions(o, role) {
  const buyer = role === "buyer";
  if (buyer) {
    if (o.state === "Quoted") return ["accept"];
    return o.state === waiting ? ["sync"] : [];
  }
  const list = Object.keys(actions[o.state] || {}).filter(
    (a) => a !== "accept",
  );
  if (
    o.state === waiting ||
    paid.includes(o.state) ||
    o.state === "Refund pending"
  )
    list.push("sync");
  if (paid.includes(o.state)) list.push("refund");
  if (
    ["Requested", "Quoted", "Confirmed", "Invoiced", waiting].includes(
      o.state,
    ) &&
    o.result !== "Pending"
  )
    list.push("cancel");
  return list;
}
async function balances(call, state) {
  const stock = await inventory(call, state.setup);
  return Object.fromEntries(
    variants.map(({ sku }) => [sku, reconcile(state.lots[sku], stock[sku])]),
  );
}
function visible(o, role) {
  const { remote, allocations, stock, ...view } = o;
  if (remote?.invoice)
    view.invoice = {
      id: "Invoice " + o.id,
      status: o.state === "Invoiced" ? "Draft" : o.state,
    };
  if (role === "owner") Object.assign(view, { allocations, stock });
  return view;
}
export function service(call, db, mode = "Square Sandbox") {
  let busy = false;
  async function read(role) {
    check(["buyer", "owner"].includes(role));
    const s = db.load(),
      counts = await balances(call, s);
    return {
      mode,
      role,
      revision: s.revision,
      earliest: tomorrow(),
      accounts,
      methods,
      schedules,
      balances: role === "owner" ? counts : undefined,
      products: products.map((p) => ({
        ...p,
        variants: p.variants.map(({ lots, ...v }) => ({
          ...v,
          available: counts[v.sku].available,
        })),
      })),
      orders: s.orders.map((o) => ({
        ...visible(o, role),
        allowed: s.pending
          ? o.id === s.pending.id && role === "owner"
            ? ["retry"]
            : []
          : permissions(o, role),
      })),
    };
  }
  async function run(command, role) {
    check(!busy, "Another operation is running. Refresh before retrying.");
    busy = true;
    try {
      const s = db.load();
      check(
        ["buyer", "owner"].includes(role) && s.revision === command?.revision,
        "Session or revision changed. Refresh before continuing.",
      );
      const api = provider(call, s.setup);
      const { action, id } = command;
      let o = s.orders.find((x) => x.id === id);
      if (s.pending) {
        fields(command, ["id", "action", "revision"]);
        check(
          role === "owner" && action === "retry" && id === s.pending.id,
          "A pending operation requires owner review.",
        );
        check(
          Date.now() - s.pending.at < 30 * 60 * 1000,
          "Manual provider reconciliation required. Do not create a replacement order.",
        );
      } else {
        if (["checkout", "request"].includes(action)) {
          check(role === "buyer", "Buyer access required.");
          o = newOrder(command, "S" + (1001 + s.orders.length), accounts);
          s.orders.unshift(o);
        } else {
          fields(command, ["id", "action", "revision"]);
          check(
            o && permissions(o, role).includes(action),
            "Step unavailable for this role or order.",
          );
        }
        if (["checkout", "approve"].includes(action)) {
          if (o.request)
            check(o.request.date >= tomorrow(), "Requested date expired.");
          await verifyCatalog(call, s.setup);
          hold(o, s.lots, await balances(call, s));
        }
        if (action === "publish")
          check(
            o.request.date >= tomorrow(),
            "Requested date expired. Cancel and request a new date.",
          );
        if (["prepare", "ready", "fulfill", "sync"].includes(action)) {
          const result = await api.status(o);
          if (action !== "sync")
            check(
              result === "Paid",
              "Payment changed. Refresh settlement before fulfillment.",
            );
          else {
            o.result = result;
            if (
              ["Paid", "Refunded", "Refund pending", "Cancelled"].includes(
                result,
              )
            ) {
              if (o.stock === "Held")
                disposition(o, s.lots, result !== "Cancelled");
              if (result !== "Paid" || !paid.includes(o.state))
                o.state = result;
              if (result === "Refunded") o.stock = "Sold · review disposition";
            }
          }
        }
        if (
          ["checkout", "approve", "publish", "refund"].includes(action) ||
          (action === "cancel" && o.remote)
        ) {
          // Commit the hold and operation key before the first provider write.
          s.pending = { id: o.id, action, key: randomUUID(), at: Date.now() };
          o.state = "Processing";
          db.save(s);
        } else if (action === "cancel") o.state = "Cancelled";
        else if (!["request", "sync"].includes(action))
          o.state = actions[o.state][action];
      }
      const pending = s.pending;
      if (pending) {
        const { key, action: op } = pending;
        if (op === "checkout") {
          await api.checkout(o, key);
          o.state = waiting;
        }
        if (op === "approve") {
          await api.draft(o, key);
          o.state = "Invoiced";
        }
        if (op === "publish") {
          await api.publish(o, key);
          o.state = waiting;
        }
        if (op === "cancel") {
          const outcome = await api.cancel(o);
          o.result = outcome;
          if (["Pending", "Waiting"].includes(outcome)) o.state = waiting;
          else {
            check(
              ["Paid", "Cancelled", "Refund pending", "Refunded"].includes(
                outcome,
              ),
            );
            if (o.stock === "Held")
              disposition(o, s.lots, outcome !== "Cancelled");
            o.state = outcome;
            if (outcome === "Refunded") o.stock = "Sold · review disposition";
          }
        }
        if (op === "refund") {
          o.state = await api.refund(o, key);
          if (o.state === "Refunded") o.stock = "Sold · review disposition";
        }
        delete s.pending;
      }
      o.history.push({
        at: new Date().toISOString(),
        action: pending?.action || action,
        state: o.state,
      });
      db.save(s);
      return { id: o.id, ...(await read(role)) };
    } finally {
      busy = false;
    }
  }
  async function open(id, role) {
    const s = db.load(),
      o = s.orders.find((x) => x.id === id);
    check(
      role === "buyer" &&
        o?.state === waiting &&
        !s.pending &&
        o.result !== "Pending",
      "Checkout unavailable.",
    );
    const api = provider(call, s.setup);
    check(
      (await api.status(o)) === "Waiting",
      "Payment changed. Check settlement before opening a link.",
    );
    const url = await api.open(o);
    check(url, "No supported Sandbox link. Reconcile in Square.");
    return { url };
  }
  return { read, run, open };
}
