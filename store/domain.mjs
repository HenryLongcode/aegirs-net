import { randomBytes } from "node:crypto";
import { products, variants, methods, schedules } from "./fixtures.mjs";
import {
  mockSquare,
  endpoints,
  location,
  invoiceRequest,
  squareOrder,
  signature,
  notification,
  applyNotification,
} from "./square.mjs";

export const ready = "Ready for pickup or delivery";
const waiting = "Awaiting payment";
export const actions = {
  Requested: { quote: "Quoted" },
  Quoted: { accept: "Confirmed" },
  Confirmed: { approve: "Invoiced" },
  Invoiced: { publish: waiting },
  Paid: { prepare: "Preparing" },
  Preparing: { ready },
  [ready]: { fulfill: "Fulfilled" },
};
const payments = {
  card: ["Card", "COMPLETED"],
  decline: ["Card", "FAILED"],
  ach: ["ACH", "PENDING"],
  settle: ["ACH", "COMPLETED"],
  fail: ["ACH", "FAILED"],
  cash: ["Cash", "COMPLETED"],
  check: ["Check", "COMPLETED"],
};
export function allowed(order) {
  if (order.payment?.status === "PENDING") return ["settle", "fail"];
  const options = Object.keys(actions[order.state] || {});
  if (order.state === waiting)
    options.push(
      "card",
      "decline",
      ...(order.invoice ? ["ach", "cash", "check"] : []),
    );
  if (
    ["Requested", "Quoted", "Confirmed", "Invoiced", waiting].includes(
      order.state,
    )
  )
    options.push("cancel");
  if (["Paid", "Preparing", ready, "Fulfilled"].includes(order.state))
    options.push("refund");
  return options;
}
function requireThat(ok, message = "Invalid demo request") {
  if (!ok) throw Error(message);
}
export function fields(value, names) {
  requireThat(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).length === names.length &&
      names.every((k) => Object.hasOwn(value, k)),
  );
}
export const tomorrow = () => {
  const pacific = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Los_Angeles",
  }).format(new Date());
  return new Date(Date.parse(pacific) + 86400000).toISOString().slice(0, 10);
};

export function reconcile(lots, provider) {
  const physical = lots.reduce((n, l) => n + l.received - l.sold, 0);
  const held = lots.reduce((n, l) => n + l.held, 0);
  const difference = physical - provider;
  requireThat(Number.isFinite(difference), "Invalid provider balance");
  return {
    physical,
    held,
    provider,
    difference,
    available: difference ? 0 : physical - held,
  };
}
export function createStore() {
  const orders = [],
    seen = new Set(),
    key = randomBytes(32),
    url = "local://square/events";
  const lots = Object.fromEntries(
    variants.map((v) => [v.sku, structuredClone(v.lots)]),
  );
  // Independent simulated provider balances by variation. Compare with the physical lot ledger.
  const stock = Object.fromEntries(
    variants.map((v) => [v.sku, v.lots.reduce((n, l) => n + l.received, 0)]),
  );
  const accounts = mockSquare(endpoints.customers).customers;
  const catalog = mockSquare(endpoints.catalog).objects.map(
    (o) => o.item_variation_data,
  );
  let revision = 0;
  function inventory() {
    const counts = mockSquare(endpoints.inventory, {
      catalog_object_ids: Object.keys(stock),
      stock,
    }).counts;
    return Object.fromEntries(
      counts.map(({ catalog_object_id: sku, quantity }) => {
        return [sku, reconcile(lots[sku], Number(quantity))];
      }),
    );
  }
  function read() {
    const balances = inventory();
    return structuredClone({
      revision,
      accounts,
      methods,
      schedules,
      earliest: tomorrow(),
      balances,
      products: products.map((p) => ({
        ...p,
        variants: p.variants.map(({ sku, min, step }) => {
          const v = catalog.find((c) => c.sku === sku);
          return {
            sku,
            min,
            step,
            label: v.name,
            cents: v.price_money.amount,
            available: balances[sku].available,
          };
        }),
      })),
      orders: orders.map((o) => ({ ...o, allowed: allowed(o) })),
    });
  }
  const reserve = (order) => hold(order, lots, inventory());
  const release = (order, sold) => disposition(order, lots, sold, stock);
  function start(command) {
    const id = "D" + (1001 + orders.length);
    const order = newOrder(command, id, accounts);
    if (!order.request) {
      reserve(order);
      const { payment_link } = mockSquare(endpoints.checkout, {
        idempotency_key: id,
        order: squareOrder(location, order.lines),
      });
      order.link = payment_link.id;
      order.squareId = payment_link.order_id;
      order.state = waiting;
    }
    orders.unshift(order);
    return order;
  }
  function advance(command) {
    fields(command, ["revision", "action", "id"]);
    const { id, action } = command;
    const order = orders.find((o) => o.id === id);
    requireThat(
      order && allowed(order).includes(action),
      "This step is unavailable. Review the current status.",
    );
    if (action === "approve") {
      const { account, date } = order.request;
      requireThat(
        date >= tomorrow(),
        "This request has expired. Cancel and request a new date.",
      );
      reserve(order);
      const response = mockSquare(endpoints.orders, {
        idempotency_key: id,
        order: squareOrder(location, order.lines, account),
      });
      order.squareId = response.order.id;
      order.invoice = mockSquare(endpoints.invoices, {
        idempotency_key: id,
        invoice: invoiceRequest(response.order, account, date),
      }).invoice;
    }
    if (action === "publish") {
      const invoice = order.invoice;
      Object.assign(
        invoice,
        mockSquare(endpoints.invoices + "/" + invoice.id + "/publish", {
          version: invoice.version,
          idempotency_key: id,
        }).invoice,
      );
    }
    if (Object.hasOwn(payments, action)) {
      const [method, result] = payments[action];
      const raw = JSON.stringify(
        notification(order, method, result, "event-" + revision),
      );
      if (
        applyNotification(order, seen, key, url, raw, signature(key, url, raw))
      ) {
        release(order, true);
        order.state = "Paid";
        if (order.invoice) order.invoice.status = "PAID";
      }
    } else if (action === "cancel") {
      release(order, false);
      order.state = "Cancelled";
      if (order.invoice) order.invoice.status = "CANCELED";
    } else if (action === "refund") {
      // Perishable returns need a separate disposition. Never add them to sellable stock.
      order.state = "Refunded";
      order.stock = "Sold · review disposition";
      if (order.invoice) order.invoice.status = "REFUNDED";
    } else order.state = actions[order.state][action];
    return order;
  }
  function run(command) {
    requireThat(
      command?.revision === revision,
      "Demo changed. Refresh to review the latest stock and orders.",
    );
    const order = ["checkout", "request"].includes(command.action)
      ? start(command)
      : advance(command);
    order.history.push({
      state: order.state,
      action: command.action,
      at: new Date().toISOString(),
    });
    revision++;
    return { id: order.id, ...read() };
  }
  return { run, read };
}

function price(lines, wholesale) {
  requireThat(
    Array.isArray(lines) &&
      lines.length > 0 &&
      lines.length <= (wholesale ? 1 : variants.length),
  );
  const unique = new Set();
  return lines.map((line) => {
    fields(line, ["sku", "qty"]);
    const { sku, qty } = line,
      v = variants.find((v) => v.sku === sku);
    requireThat(
      v && !unique.has(sku) && (v.unit === "lb") === wholesale,
      "Check item and purchasing path.",
    );
    unique.add(sku);
    requireThat(
      Number.isFinite(qty) && qty >= v.min && qty <= 999 && qty % v.step === 0,
      "Check the minimum and quantity increment.",
    );
    const cents = v.cents;
    requireThat(Number.isSafeInteger(cents * qty));
    return { sku, qty, cents, unit: v.unit, name: v.name, label: v.label };
  });
}
export function newOrder(command, id, accounts) {
  const wholesale = command.action === "request";
  fields(command, [
    "revision",
    "action",
    "lines",
    ...(wholesale ? ["account", "date", "method", "schedule"] : []),
  ]);
  const lines = price(command.lines, wholesale);
  const order = {
    id,
    lines,
    total: lines.reduce((n, l) => n + l.qty * l.cents, 0),
    history: [],
  };
  if (wholesale) {
    const { account, date, method, schedule } = command;
    const customer = accounts.find((a) => a.id === account);
    requireThat(
      customer && methods.includes(method) && schedules.includes(schedule),
      "Select a sample business and fulfillment terms.",
    );
    requireThat(
      typeof date === "string" &&
        /^\d{4}-\d\d-\d\d$/.test(date) &&
        date >= tomorrow() &&
        Number.isFinite(Date.parse(date)) &&
        new Date(date).toISOString().slice(0, 10) === date,
      "Select a valid future date.",
    );
    order.request = {
      account,
      business: customer.company_name,
      date,
      method,
      schedule,
    };
    order.state = "Requested";
  }
  return order;
}
export function hold(order, lots, balances) {
  // Validate every line before holding any lots.
  for (const { sku, qty } of order.lines)
    requireThat(
      balances[sku].available >= qty,
      "Insufficient simulated stock. Review quantities or cancel this request.",
    );
  order.allocations = [];
  for (const { sku, qty } of order.lines) {
    let remaining = qty;
    for (const lot of lots[sku]) {
      const count = Math.min(remaining, lot.received - lot.held - lot.sold);
      if (count > 0) {
        lot.held += count;
        order.allocations.push({ sku, lot: lot.id, qty: count });
        remaining -= count;
      }
    }
  }
  order.stock = "Held";
}
export function disposition(order, lots, sold, stock) {
  for (const a of order.allocations || []) {
    const lot = lots[a.sku].find((l) => l.id === a.lot);
    lot.held -= a.qty;
    if (sold) {
      lot.sold += a.qty;
      if (stock) stock[a.sku] -= a.qty;
    }
  }
  if (order.allocations) order.stock = sold ? "Sold" : "Released";
}
