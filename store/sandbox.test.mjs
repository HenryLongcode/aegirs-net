// Run only against a dedicated US Sandbox test seller. No raw responses or identifiers in reports.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import {
  credential,
  sandboxClient,
  seller,
  SquareError,
} from "./sandbox/client.mjs";
import {
  inventory,
  verifyCatalog,
  sameMoney,
  check,
} from "./sandbox/catalog.mjs";
import { initialize, ledger } from "./sandbox/ledger.mjs";
import { provider } from "./sandbox/provider.mjs";
import { endpoints, money, invoiceRequest, squareOrder } from "./square.mjs";
import { tomorrow } from "./domain.mjs";
const token = credential();
const call = token && sandboxClient(token);
const missing = "No Sandbox credential configured";
const skip = !token
  ? missing
  : process.argv.includes("--write")
    ? false
    : "Use npm run test:sandbox:write for a disposable test seller";
const post = (path, body) =>
  call(path, { idempotency_key: randomUUID(), ...body });
const nonce = "cnon:card-nonce-ok";
const total = 4290; // 5.5 lb × 780 cents
async function until(read, accept, max = 20) {
  for (let i = 0; i < max; i++) {
    const result = await read();
    if (accept(result)) return result;
    if (i + 1 < max) await delay(2500);
  }
  throw Error(
    "Provider status did not converge. Check Sandbox before repeating.",
  );
}
async function payment(id) {
  const { payment: p } = await call("/payments/" + encodeURIComponent(id));
  check(p?.id === id);
  return p;
}
test(
  "Square Sandbox · active USD test location and API permissions",
  { skip: token ? false : missing },
  async () => {
    const { location } = await seller(call);
    for (const [path, body, key] of [
      [endpoints.catalog, undefined, "objects"],
      [
        endpoints.inventory,
        { location_ids: [location], states: ["IN_STOCK"] },
        "counts",
      ],
      [endpoints.customers + "?limit=1", undefined, "customers"],
      [
        endpoints.invoices + "?location_id=" + encodeURIComponent(location),
        undefined,
        "invoices",
      ],
    ]) {
      const result = await call(path, body);
      check(Array.isArray(result[key] ?? []));
    }
  },
);
test(
  "Square Sandbox · token charges and independent status reads",
  { skip },
  async (t) => {
    const { location: location_id } = await seller(call);
    const body = { amount_money: money(100), location_id, source_id: nonce };
    await t.test(
      "US$1 card completion, idempotent replay and full refund",
      async () => {
        const request = { ...body, idempotency_key: randomUUID() };
        const { payment: first } = await call("/payments", request);
        const replay = await call("/payments", request);
        check(first.id === replay.payment.id);
        const p = await payment(first.id);
        check(
          p.status === "COMPLETED" &&
            p.location_id === location_id &&
            sameMoney(p.amount_money, 100),
        );
        const refundBody = {
          idempotency_key: randomUUID(),
          payment_id: p.id,
          amount_money: money(100),
        };
        const { refund } = await call("/refunds", refundBody);
        check((await call("/refunds", refundBody)).refund.id === refund.id);
        const completed = await until(
          async () => (await call("/refunds/" + refund.id)).refund,
          (r) => r.status === "COMPLETED",
        );
        check(
          completed.payment_id === p.id &&
            sameMoney(completed.amount_money, 100),
        );
      },
    );
    await t.test("Decline", async () => {
      await assert.rejects(
        post("/payments", { ...body, source_id: "cnon:card-nonce-declined" }),
        (err) =>
          err instanceof SquareError &&
          ["CARD_DECLINED", "GENERIC_DECLINE"].includes(err.code),
      );
    });
    await t.test("Cancel an uncaptured card authorization", async () => {
      const { payment: p } = await post("/payments", {
        ...body,
        autocomplete: false,
      });
      check(p.status === "APPROVED");
      await call("/payments/" + p.id + "/cancel", {}, "POST");
      check((await payment(p.id)).status === "CANCELED");
    });
    for (const [source_id, details] of [
      ["CASH", { cash_details: { buyer_supplied_money: money(100) } }],
      [
        "EXTERNAL",
        {
          external_details: { type: "CHECK", source: "Synthetic paper check" },
        },
      ],
    ]) {
      await t.test(
        "Record standalone " +
          (source_id === "CASH" ? "cash" : "check") +
          " receipt",
        async () => {
          const { payment: p } = await post("/payments", {
            ...body,
            source_id,
            ...details,
          });
          const retrieved = await payment(p.id);
          check(
            retrieved.status === "COMPLETED" &&
              retrieved.source_type === source_id &&
              sameMoney(retrieved.amount_money, 100),
          );
        },
      );
    }
    await t.test("ACH pending through success and failure", async () => {
      await Promise.all(
        ["ok", "failure"].map(async (type) => {
          const { payment: p } = await post("/payments", {
            ...body,
            source_id: "bnon:bank-nonce-" + type,
            amount_money: money(1000),
          });
          check(p.status === "PENDING" && p.source_type === "BANK_ACCOUNT");
          const final = await until(
            () => payment(p.id),
            (v) => v.status !== "PENDING",
            38,
          );
          check(
            final.status === (type === "ok" ? "COMPLETED" : "FAILED") &&
              sameMoney(final.amount_money, 1000),
          );
        }),
      );
    });
  },
);
test(
  "Square Sandbox · new tracked catalog, stock counts and private synthetic businesses",
  { skip },
  async (t) => {
    const db = ledger(":memory:");
    t.after(() => db.close());
    const setup = await initialize(call, db, { create: true });
    const { location, customers, ids } = setup,
      customer_id = customers["MOCK-R"];
    const api = provider(call, setup);
    await verifyCatalog(call, setup);
    for (const id of Object.values(customers)) {
      const { customer } = await call("/customers/" + encodeURIComponent(id));
      check(customer.id === id);
    }
    const reference = () => "TEST-" + randomUUID().slice(0, 12);
    const line = {
      qty: 5.5,
      sku: "DEMO-LV-M",
      name: "Test crayfish",
      label: "Standard",
      unit: "lb",
      cents: 780,
    };
    const wholesale = () => ({
      id: reference(),
      lines: [line],
      request: { account: "MOCK-R", date: tomorrow() },
      total,
    });
    await t.test(
      "Single-use hosted link, retrieval and verified cancellation",
      async () => {
        const o = {
          id: reference(),
          lines: [{ qty: 1, sku: "DEMO-FR-08" }],
          total: 850,
        };
        await api.checkout(o, randomUUID());
        try {
          check(await api.open(o));
        } finally {
          await api.cancel(o);
        }
        check((await api.status(o)) === "Cancelled");
      },
    );
    await t.test(
      "5.5 lb · US$42.90 draft, publish, retrieve and cancel",
      async () => {
        const o = wholesale();
        await api.draft(o, randomUUID());
        await api.publish(o, randomUUID());
        try {
          check(await api.open(o));
        } finally {
          await api.cancel(o);
        }
        check((await api.status(o)) === "Cancelled");
      },
    );
    await t.test("Invoice bank-transfer option if eligible", async () => {
      const bank = provider(call, { ...setup, ach: true }),
        o = wholesale();
      await bank.draft(o, randomUUID());
      await bank.publish(o, randomUUID());
      try {
        const { invoice } = await call(
          "/invoices/" + encodeURIComponent(o.remote.invoice),
        );
        check(invoice.accepted_payment_methods.bank_account === true);
      } finally {
        await bank.cancel(o);
      }
    });
    await t.test(
      "Separate automatic test invoice · paid balance and retrieved payment",
      async () => {
        // Square's documented Sandbox card-on-file walkthrough. Never call CreatePayment for invoice orders.
        const { card } = await post("/cards", {
          source_id: nonce,
          card: { customer_id },
        });
        try {
          const o = wholesale();
          const { order } = await post(endpoints.orders, {
            order: {
              ...squareOrder(location, [line], customer_id),
              reference_id: o.id,
              line_items: [
                { catalog_object_id: ids[line.sku], quantity: "5.5" },
              ],
            },
          });
          check(sameMoney(order.total_money, total));
          const today = new Intl.DateTimeFormat("sv-SE", {
            timeZone: setup.timezone,
          }).format(new Date());
          const request = invoiceRequest(order, customer_id, today, false);
          request.delivery_method = "EMAIL";
          Object.assign(request.payment_requests[0], {
            automatic_payment_source: "CARD_ON_FILE",
            card_id: card.id,
          });
          const { invoice } = await post("/invoices", { invoice: request });
          o.remote = { order: order.id, invoice: invoice.id };
          await post(
            "/invoices/" + encodeURIComponent(invoice.id) + "/publish",
            { version: invoice.version },
          );
          await until(
            () => api.status(o),
            (status) => status === "Paid",
            36,
          );
          await until(
            () => inventory(call, setup),
            (counts) => counts[line.sku] === 9.5,
          );
        } finally {
          await call(
            "/cards/" + encodeURIComponent(card.id) + "/disable",
            {},
            "POST",
          );
        }
      },
    );
    await t.test(
      "Tracked sale decrements once, inspect refund inventory behavior",
      async (t) => {
        const sku = "DEMO-FR-08";
        const { order } = await post("/orders", {
          order: {
            location_id: location,
            line_items: [{ catalog_object_id: ids[sku], quantity: "1" }],
          },
        });
        const request = {
          source_id: nonce,
          location_id: location,
          order_id: order.id,
          idempotency_key: randomUUID(),
          amount_money: money(850),
        };
        const { payment: p } = await call("/payments", request);
        check(
          p.status === "COMPLETED" &&
            p.id === (await call("/payments", request)).payment.id,
        );
        await until(
          () => inventory(call, setup),
          (counts) => counts[sku] === 9,
        );
        const { refund } = await post("/refunds", {
          payment_id: p.id,
          amount_money: money(850),
        });
        await until(
          async () => (await call("/refunds/" + refund.id)).refund,
          (r) => r.status === "COMPLETED",
        );
        const after = (await inventory(call, setup))[sku];
        t.diagnostic(
          "Square count immediately after refund = " +
            after +
            ". Private saleable ceiling remains 9. Recheck after settlement.",
        );
        check(after === 9 || after === 10);
      },
    );
  },
);
