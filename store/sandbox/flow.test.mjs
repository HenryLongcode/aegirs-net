import test from "node:test";
import business from "../../data/business.json" with { type: "json" };
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { once } from "node:events";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { verifyHandoff } from "./journey.mjs";
import { sessions } from "./start.mjs";
import { localSquare } from "./fixture.mjs";
import { ledger, initialize } from "./ledger.mjs";
import { service } from "./service.mjs";
import { sandboxClient, hostedLink } from "./client.mjs";
import { endpoints } from "../square.mjs";
import { serve } from "../server.mjs";
import { tomorrow } from "../domain.mjs";

const buyer = "buyer",
  owner = "owner",
  sku = "DEMO-FR-08";
const checkout = (qty) => ({ action: "checkout", lines: [{ sku, qty }] });
const request = () => ({
  action: "request",
  lines: [{ sku: "DEMO-LV-M", qty: 8.5 }],
  date: tomorrow(),
  account: "MOCK-R",
  schedule: "One time",
  method: "Local delivery",
});
async function fixture(t) {
  const folder = mkdtempSync(join(tmpdir(), "ledger-test-")),
    file = join(folder, "test.sqlite");
  const api = localSquare();
  let db = ledger(file);
  await initialize(api.call, db, { create: true });
  let store = service(api.call, db, "Local API fixture");
  t.after(() => {
    db.close();
    rmSync(folder, { recursive: true, force: true });
  });
  return {
    api,
    get store() {
      return store;
    },
    get db() {
      return db;
    },
    restart() {
      db.close();
      db = ledger(file);
      store = service(api.call, db, "Local API fixture");
    },
    run(role, command) {
      const { orders, revision } = db.load();
      return store.run(
        {
          revision,
          ...(typeof command === "string"
            ? { action: command, id: orders[0].id }
            : command),
        },
        role,
      );
    },
  };
}
test("Fixture · denial at the final permission check blocks all initialization writes", async (t) => {
  const db = ledger(":memory:");
  t.after(() => db.close());
  const api = localSquare();
  const requests = [];
  const denied = async (path, body, method) => {
    requests.push(path);
    if (path.startsWith("/refunds?")) throw Error("Denied read");
    return api.call(path, body, method);
  };
  await assert.rejects(initialize(denied, db, { create: true }), /Denied read/);
  assert.equal(db.load(), null);
  assert.equal(requests.length, 9);
  assert.equal(api.objects.length, 0);
  assert.deepEqual(api.stock, {});
  assert.equal(requests.includes(endpoints.customers), false);
});
test("Fixture · reopen application after retail link, published invoice and both cancellations", async (t) => {
  const folder = mkdtempSync(join(tmpdir(), "journey-test-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const file = join(folder, "isolated.sqlite"),
    db = ledger(file);
  const api = localSquare();
  try {
    await initialize(api.call, db, { create: true });
  } finally {
    db.close();
  }
  await verifyHandoff(api.call, file, false);
  await verifyHandoff(api.call, file, true);
  assert.equal(Object.keys(api.orders).length, 2);
  assert.equal(Object.keys(api.invoices).length, 1);
});
test("Fixture · repeated initialization, unauthorized commands, stale prices and checkout races", async (t) => {
  const f = await fixture(t);
  await initialize(f.api.call, f.db, { create: true });
  assert.equal(f.api.objects.length, 15);
  await assert.rejects(f.run(owner, checkout(1)));
  await assert.rejects(f.run(buyer, { ...checkout(1), total: 1 }));
  await assert.rejects(f.run(buyer, checkout(1.5)));
  const v = f.api.objects.find((o) => o.id === "#" + sku).item_variation_data;
  v.price_money.amount++;
  await assert.rejects(f.run(buyer, checkout(1)), /mismatch/);
  v.price_money.amount--;
  const attempts = await Promise.allSettled([
    f.run(buyer, checkout(8)),
    f.run(buyer, checkout(8)),
  ]);
  assert.equal(attempts.filter((a) => a.status === "fulfilled").length, 1);
  await assert.rejects(f.run(buyer, checkout(3)), /stock/);
  const view = await f.store.read(buyer);
  assert.equal(view.orders.length, 1);
  assert(
    !view.balances && !view.orders[0].allocations && !view.orders[0].remote,
  );
  await assert.rejects(f.run(buyer, "card"));
  await assert.rejects(f.run(buyer, "refund"));
  await assert.rejects(f.store.open(view.orders[0].id, owner));
  await f.run(owner, "cancel");
  assert.equal((await f.store.read(owner)).balances[sku].available, 10);
});
test("Fixture · persisted hold, lost response, restart and idempotent retry", async (t) => {
  const f = await fixture(t);
  f.api.timeout = endpoints.checkout;
  await assert.rejects(f.run(buyer, checkout(7)), /Lost response/);
  f.restart();
  assert.equal((await f.store.read(owner)).balances[sku].held, 7);
  await assert.rejects(f.run(buyer, "retry"));
  await assert.rejects(f.run(buyer, checkout(1)));
  await f.run(owner, "retry");
  assert.equal(Object.keys(f.api.orders).length, 1);
  assert.equal((await f.store.read(owner)).balances[sku].held, 7);
  await assert.rejects(f.run(owner, "retry"));
});
test("Fixture · missing, pending and mismatched settlement, full refund and quarantine", async (t) => {
  const f = await fixture(t);
  const { id } = await f.run(buyer, checkout(8));
  assert.match((await f.store.open(id, buyer)).url, /sandbox\.square\.link/);
  const o = f.api.orders.order0;
  assert.equal(
    (await f.run(buyer, "sync")).orders[0].state,
    "Awaiting payment",
  );
  f.api.pay(o, "APPROVED");
  await assert.rejects(f.store.open(id, buyer));
  assert.equal((await f.run(owner, "sync")).orders[0].result, "Pending");
  f.api.pay(o, "PENDING");
  await f.run(buyer, "sync");
  await assert.rejects(f.run(owner, "prepare"));
  await assert.rejects(f.run(owner, "cancel"));
  await assert.rejects(f.store.open(id, buyer));
  f.api.pay(o);
  const charge = Object.values(f.api.payments)[0];
  charge.amount_money = { amount: 1, currency: "USD" };
  await assert.rejects(f.run(owner, "sync"));
  charge.amount_money = o.total_money;
  assert.equal((await f.run(buyer, "sync")).orders[0].state, "Paid");
  assert.equal((await f.run(owner, "sync")).balances[sku].available, 2);
  await f.run(owner, "prepare");
  f.api.stock["#" + sku] += 8; // Provider returns inventory after refund. Block it.
  const view = await f.run(owner, "refund");
  assert.equal(view.orders[0].state, "Refunded");
  assert.equal(view.balances[sku].physical, 2);
  assert.equal(view.balances[sku].available, 0);
  await assert.rejects(f.run(owner, "refund"));
  await assert.rejects(f.run(buyer, checkout(1)));
});
test("Fixture · buyer cannot publish, invoice cancellation releases holds and payment requires invoice reconciliation", async (t) => {
  const f = await fixture(t);
  for (const cancel of [true, false]) {
    await f.run(buyer, request());
    await assert.rejects(f.run(buyer, "quote"));
    await f.run(owner, "quote");
    await assert.rejects(f.run(owner, "accept"));
    await f.run(buyer, "accept");
    await f.run(owner, "approve");
    assert.equal(
      Object.values(f.api.invoices).at(-1).title,
      business.name + " · Test invoice",
    );
    await assert.rejects(f.run(buyer, "publish"));
    const view = await f.run(owner, "publish");
    const o = view.orders[0];
    assert.equal(o.total, 6630);
    assert.equal(o.allocations.length, 2);
    assert.match((await f.store.open(o.id, buyer)).url, /pay-invoice/);
    if (cancel)
      assert.equal(
        (await f.run(owner, "cancel")).balances["DEMO-LV-M"].held,
        0,
      );
    else {
      f.api.pay(f.api.orders.order1);
      const invoice = f.api.invoices["invoice-order1"];
      invoice.status = "UNPAID";
      assert.equal(
        (await f.run(owner, "sync")).orders[0].state,
        "Awaiting payment",
      );
      invoice.status = "PAID";
      assert.equal((await f.run(owner, "sync")).orders[0].state, "Paid");
    }
  }
});
test("Fixture · provider settlement wins a cancellation race without returning stock", async (t) => {
  const f = await fixture(t);
  const { id } = await f.run(buyer, checkout(3));
  f.api.pay(f.api.orders.order0);
  await assert.rejects(f.store.open(id, buyer));
  const view = await f.run(owner, "cancel");
  assert.equal(view.orders[0].state, "Paid");
  assert.equal(view.balances[sku].available, 7);
  assert.equal(view.balances[sku].held, 0);
});
test("Transport · Sandbox host only, no redirects or raw error bodies", async (t) => {
  const call = sandboxClient("synthetic");
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(new URL(url).origin, "https://connect.squareupsandbox.com");
    assert.equal(opts.redirect, "error");
    assert.equal(opts.headers.Authorization, "Bearer synthetic");
    return Response.json(
      { errors: [{ code: "UNAUTHORIZED", detail: "private detail" }] },
      { status: 401 },
    );
  });
  await assert.rejects(
    call("/locations"),
    (error) => error.message === "Square Sandbox HTTP 401 · UNAUTHORIZED",
  );
  await assert.rejects(call("https://example.invalid"));
  assert.throws(() => sandboxClient(""));
});
test("Handoffs reject non-Sandbox destinations", () => {
  for (const raw of [
    "https://square.link/u/no",
    "https://sandbox.square.link.example.invalid",
    "http://sandbox.square.link/u/no",
    "https://connect.squareupsandbox.com/v2/payments",
    "https://fake@sandbox.square.link/",
  ])
    assert.equal(hostedLink(raw), undefined);
});
for (const width of [1440, 390])
  test(
    "Fixture · separate browser roles and private HTTP service at " + width,
    async (t) => {
      const f = await fixture(t),
        auth = sessions(f.store);
      const server = serve(0, "/", auth, { retailFixtures: true });
      await once(server, "listening");
      t.after(() => server.close());
      const root = "http://127.0.0.1:" + server.address().port + "/shop/";
      assert.equal((await fetch(root + "api")).status, 403);
      assert.equal(
        (
          await fetch(root + "api", {
            headers: { authorization: "Bearer owner" },
          })
        ).status,
        403,
      );
      const browser = await chromium.launch();
      t.after(() => browser.close());
      const errors = [];
      async function pageFor(role) {
        const ctx = await browser.newContext({
          viewport: { width, height: 965 },
        });
        const p = await ctx.newPage();
        p.setDefaultTimeout(4000);
        p.on("pageerror", (e) => errors.push(e.message));
        p.on("request", (r) => {
          if (!r.url().startsWith(root))
            errors.push("Unexpected outbound request");
        });
        await p.goto(root + "#key=" + auth.keys[role]);
        await p.waitForSelector("h1");
        assert.ok(!p.url().includes(auth.keys[role]));
        return p;
      }
      const b = await pageFor(buyer),
        a = await pageFor(owner);
      async function checkPage(p, shot) {
        await p.evaluate(() => document.fonts.ready);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        if (process.env.CAPTURE_ROLES) {
          await p.evaluate(() => document.activeElement.blur());
          await p.screenshot({
            fullPage: true,
            path: `docs/storefront/${shot}-${width}.png`,
          });
        }
        const { violations } = await new AxeBuilder({ page: p })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        assert.deepEqual(
          violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
        );
      }
      const act = (p, k) => p.click(`[data-action="${k}"]`);
      await b.click('nav [href="#wholesale"]');
      await b.fill("[name=qty]", "8.5");
      await b.click("form button");
      await b.getByRole("heading", { name: "Requested" }).waitFor();
      await a.reload();
      await a.click(".order");
      await act(a, "quote");
      await a.getByRole("heading", { name: "Quoted" }).waitFor();
      await b.reload();
      await act(b, "accept");
      await b.getByRole("heading", { name: "Confirmed" }).waitFor();
      await a.reload();
      await act(a, "approve");
      await a.waitForSelector("[data-action=publish]");
      await a.locator("summary").first().click();
      await checkPage(a, "owner-review");
      await act(a, "publish");
      await a.waitForSelector("[data-action=sync]");
      await b.reload();
      await act(b, "open");
      await b.waitForSelector("#handoff a");
      await checkPage(b, "buyer-invoice");
      await b.click('nav [href="#shop"]');
      await b.click(".card");
      await b.click("form button");
      await act(b, "checkout");
      await b.waitForSelector("[data-action=open]");
      await checkPage(b, "buyer-checkout");
      await a.click('[href="#orders"]');
      await a.reload();
      await a.waitForSelector(".audit");
      await checkPage(a, "owner-lots");
      assert.deepEqual(errors, []);
    },
  );
