// Separate process, deliberately unreachable from the demo server or static build.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { endpoints, squareOrder, invoiceRequest } from "./square.mjs";
const token = process.env.SQUARE_SANDBOX_ACCESS_TOKEN;
const missing = "No Square Sandbox token supplied";
async function call(path, body, method = body ? "POST" : "GET") {
  const response = await fetch(
    "https://connect.squareupsandbox.com/v2" + path,
    {
      method,
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Square-Version": "2026-12-16",
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: body && JSON.stringify(body),
    },
  );
  const payload = await response.json();
  // Never log credentials, links, profiles or provider error details.
  if (!response.ok)
    throw Error(
      `Sandbox HTTP ${response.status} · ${payload.errors?.[0]?.code || "request failed"}`,
    );
  return payload;
}
async function location() {
  const { locations } = await call("/locations");
  const id = locations.find(
    (l) => l.status === "ACTIVE" && l.country === "US" && l.currency === "USD",
  )?.id;
  assert.ok(id, "Use a US Sandbox seller with an active USD location");
  return id;
}
test(
  "Square Sandbox · US location, Catalog, Inventory, Customers and Invoices",
  {
    skip: token ? false : missing,
  },
  async () => {
    const id = await location();
    for (const [path, body, key] of [
      [endpoints.catalog, undefined, "objects"],
      [
        endpoints.inventory,
        { location_ids: [id], states: ["IN_STOCK"] },
        "counts",
      ],
      [endpoints.customers + "?limit=1", undefined, "customers"],
      [
        endpoints.invoices + "?location_id=" + encodeURIComponent(id),
        undefined,
        "invoices",
      ],
    ]) {
      const result = await call(path, body);
      assert.ok(!result.errors && Array.isArray(result[key] ?? []));
    }
  },
);
test(
  "Square Sandbox · synthetic payment link, customer, weighted order and draft invoice",
  {
    skip: !token
      ? missing
      : process.env.SQUARE_SANDBOX_WRITE === "1"
        ? false
        : "Sandbox writes require explicit opt-in",
  },
  async (t) => {
    const id = await location();
    const post = (path, body) =>
      call(path, { idempotency_key: randomUUID(), ...body });
    const remove = (path) => call(path, undefined, "DELETE");
    const sample = {
      name: "Demo",
      label: "Test only",
      sku: "DEMO-ONLY",
      cents: 800,
      qty: 1,
      unit: "package",
    };
    const { payment_link: link } = await post(endpoints.checkout, {
      order: squareOrder(id, [sample]),
    });
    t.after(() => remove(endpoints.checkout + "/" + link.id));
    assert.ok(link.order_id && link.url);
    const { customer } = await post(endpoints.customers, {
      company_name: "Synthetic fixture",
      email_address: "sample@example.invalid",
    });
    const { order } = await post(endpoints.orders, {
      order: squareOrder(
        id,
        [{ ...sample, qty: 5.5, unit: "lb" }],
        customer.id,
      ),
    });
    assert.equal(order.total_money.amount, 4400);
    const date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const { invoice } = await post(endpoints.invoices, {
      invoice: invoiceRequest(order, customer.id, date, false),
    });
    t.after(() =>
      remove(
        endpoints.invoices + "/" + invoice.id + "?version=" + invoice.version,
      ),
    );
    assert.equal(invoice.status, "DRAFT");
    // No publication, communications, charges, cash receipts or subscriptions.
  },
);

test(
  "Square Sandbox · standalone test token and payment status readback",
  {
    skip: !token
      ? missing
      : process.env.SQUARE_SANDBOX_WRITE === "1"
        ? false
        : "Sandbox writes require explicit opt-in",
  },
  async () => {
    // A separate Sandbox-only payment. Invoice orders must be paid through the invoice.
    const location_id = await location();
    const { payment } = await call("/payments", {
      source_id: "cnon:card-nonce-ok",
      idempotency_key: randomUUID(),
      location_id,
      amount_money: { amount: 100, currency: "USD" },
    });
    assert.equal(payment.status, "COMPLETED");
    const result = await call("/payments/" + payment.id);
    assert.equal(result.payment.status, "COMPLETED");
    assert.equal(result.payment.amount_money.amount, 100);
  },
);
