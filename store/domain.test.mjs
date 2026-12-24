import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createStore, reconcile, ready } from "./domain.mjs";
import {
  applyNotification,
  notification,
  signature,
  squareOrder,
} from "./square.mjs";
import { serve } from "./server.mjs";
import business from "../data/business.json" with { type: "json" };

const lb = "DEMO-LV-M",
  pack = "DEMO-FR-08",
  unit = "DEMO-AT-L";
const line = (sku = pack, qty = 1) => ({ sku, qty });
const checkout = (...lines) => ({ action: "checkout", lines });
function demo() {
  const { read, run } = createStore();
  const request = {
    action: "request",
    lines: [line(lb, 8.5)],
    account: "MOCK-B",
    method: "Local pickup",
    schedule: "Monthly request",
    date: read().earliest,
  };
  const submit = (cmd) => {
    const { revision, orders } = read();
    const result = run({
      revision,
      ...(typeof cmd === "string" ? { action: cmd, id: orders[0].id } : cmd),
    });
    return result.orders.find((o) => o.id === result.id);
  };
  const steps = (...cmds) => cmds.map(submit).at(-1);
  return { read, run, request, steps, submit };
}
test("Server recomputes retail totals, holds by lot, then sells once", () => {
  const { read, run, submit, steps } = demo();
  const command = checkout(line(pack, 8), line(unit, 3));
  const o = submit(command);
  assert.equal(o.total, 9785);
  assert.ok(o.link && !o.invoice);
  assert.deepEqual(
    o.allocations.map((a) => a.qty),
    [6, 2, 3],
  );
  assert.throws(() => run({ ...command, revision: 0 }), /Refresh/);
  for (const disallowed of ["approve", "cash", "ach", "prepare", "fulfill"])
    assert.throws(() => submit(disallowed));
  assert.equal(submit("decline").state, "Awaiting payment");
  assert.equal(read().balances[pack].held, 8);
  assert.equal(submit("card").state, "Paid");
  assert.throws(() => submit("card"));
  assert.equal(steps("prepare", "ready").state, ready);
  assert.equal(submit("fulfill").state, "Fulfilled");
  assert.equal(submit("refund").state, "Refunded");
  assert.deepEqual(read().balances[pack], {
    physical: 2,
    held: 0,
    provider: 2,
    difference: 0,
    available: 2,
  });
  assert.throws(() => submit("refund"));
});
test("Stock checks are atomic and cancellation releases held lots", () => {
  const { submit, read } = demo();
  submit(checkout(line(unit, 6)));
  const before = read();
  assert.throws(
    () => submit(checkout(line(pack), line(unit, 2))),
    /Insufficient/,
  );
  assert.deepEqual(read(), before);
  assert.equal(submit("cancel").state, "Cancelled");
  assert.equal(read().balances[unit].available, 7);
  assert.throws(() => submit("card"));
  assert.equal(reconcile([{ received: 8, held: 1, sold: 2 }], 4).available, 0);
  assert.throws(() => reconcile([], NaN));
});
test("Reject client prices, contact fields, cross-channel, duplicate and invalid lines", () => {
  const { read, request, submit } = demo();
  for (const cmd of [
    checkout(),
    checkout(line("unknown")),
    checkout(line(pack), line(pack)),
    checkout(line("DEMO-CU-S")),
    checkout({ ...line(), cents: 1 }),
    checkout(line(lb, 5)),
    { ...request, lines: [line()] },
    { ...request, account: "unknown" },
    { ...request, method: "ship" },
    { ...request, schedule: "auto debit" },
    { ...request, date: "2000-01-01" },
    { ...request, date: "2099-02-30" },
    { ...request, date: "2099-33-31" },
    { ...request, email: "" },
    { ...checkout(line()), card: "" },
    ...[0, -1, 0.5, Infinity, NaN, null, "2"].map((x) =>
      checkout(line(pack, x)),
    ),
    ...[4.5, 5.25, 1000].map((x) => ({ ...request, lines: [line(lb, x)] })),
  ])
    assert.throws(() => submit(cmd));
  assert.equal(read().revision, 0);
});
test("Business request, accepted quote, owner gate, draft then published invoice", () => {
  const { request, read, submit } = demo();
  const o = submit(request);
  assert.equal(o.state, "Requested");
  assert.equal(o.total, 6630);
  assert.equal(o.request.schedule, "Monthly request");
  assert.equal(o.invoice, undefined);
  assert.equal(submit("quote").state, "Quoted");
  assert.throws(() => submit("approve"));
  assert.equal(submit("accept").state, "Confirmed");
  assert.equal(read().balances[lb].held, 0);
  assert.throws(() => submit("publish"));
  const draft = submit("approve");
  assert.equal(draft.state, "Invoiced");
  assert.equal(draft.invoice.status, "DRAFT");
  assert.equal(draft.invoice.title, business.name + " · Test invoice");
  assert.equal(draft.invoice.primary_recipient.customer_id, "MOCK-B");
  assert.deepEqual(draft.invoice.accepted_payment_methods, {
    card: true,
    bank_account: true,
  });
  assert.deepEqual(
    draft.allocations.map((a) => a.qty),
    [7, 1.5],
  );
  const wire = squareOrder("TEST", o.lines);
  assert.equal(wire.line_items[0].quantity, "8.5");
  assert.equal(
    wire.line_items[0].quantity_unit.measurement_unit.weight_unit,
    "IMPERIAL_POUND",
  );
  assert.throws(() => submit("card"));
  assert.equal(submit("publish").invoice.status, "UNPAID");
  assert.equal(submit("ach").payment.status, "PENDING");
  for (const a of ["card", "cash", "cancel", "prepare", "refund"])
    assert.throws(() => submit(a));
  assert.equal(submit("fail").payment.status, "FAILED");
  assert.equal(submit("ach").state, "Awaiting payment");
  assert.equal(submit("settle").invoice.status, "PAID");
  assert.equal(read().balances[lb].available, 6.5);
  assert.equal(read().orders.length, 1);
});
test("No harvest guarantee, including competing accepted requests", () => {
  const { request, submit, read, steps } = demo();
  const first = steps(request, "quote", "accept", "approve", "publish");
  steps(request, "quote", "accept");
  assert.throws(() => submit("approve"), /Insufficient/);
  assert.equal(read().orders[0].invoice, undefined);
  submit({ action: "cancel", id: first.id });
  assert.equal(submit("approve").invoice.status, "DRAFT");
});
for (const method of ["card", "cash", "check"]) {
  test("Full invoice payment · " + method, () => {
    const { steps, request, submit } = demo();
    const order = steps(
      request,
      "quote",
      "accept",
      "approve",
      "publish",
      method,
    );
    assert.equal(order.state, "Paid");
    assert.equal(order.payment.method.toLowerCase(), method);
    assert.throws(() => submit("cash"));
  });
}
test("Local notification signature, amount, currency, identity and replay protection", () => {
  const { submit } = demo();
  const order = submit(checkout(line()));
  const seen = new Set(),
    key = "test-only",
    url = "local://test";
  const apply = (event, header) => {
    const raw = JSON.stringify(event);
    return applyNotification(
      order,
      seen,
      key,
      url,
      raw,
      header ?? signature(key, url, raw),
    );
  };
  const event = notification(order, "Card", "COMPLETED", "evt");
  assert.throws(() => apply(event, "invalid"));
  assert.throws(() =>
    apply(event, signature(key, url + "x", JSON.stringify(event))),
  );
  for (const change of [
    { amount_money: { amount: 1, currency: "USD" } },
    { amount_money: { amount: 850, currency: "CAD" } },
    { order_id: "wrong" },
    { location_id: "wrong" },
    { status: "AUTHORIZED" },
  ]) {
    const bad = structuredClone(event);
    Object.assign(bad.data.object.payment, change);
    assert.throws(() => apply(bad));
  }
  assert.equal(seen.size, 0);
  assert.ok(apply(event));
  assert.equal(apply(event), false);
});
test("Loopback service rejects wrong origin, malformed JSON and unlisted files", async (t) => {
  const server = serve(0);
  t.after(() => server.close());
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  const root = origin + "/aegirs-net/shop/";
  for (const path of [
    "server.mjs",
    ".env",
    "../../data/products.json",
    "%2e%2e/square.mjs",
    "api?token=1",
  ])
    assert.equal((await fetch(root + path)).status, 404);
  for (const [from, type, body, status] of [
    ["https://example.invalid", "application/json", "{}", 403],
    [origin, "text/plain", "{}", 403],
    [origin, "application/json", "{", 400],
    [origin, "application/json", "a".repeat(2050), 413],
  ]) {
    const res = await fetch(root + "api", {
      method: "POST",
      headers: { origin: from, "Content-Type": type },
      body,
    });
    assert.equal(res.status, status);
  }
  assert.throws(() => serve(0, "//bad/"));
});
