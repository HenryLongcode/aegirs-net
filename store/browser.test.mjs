import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { serve } from "./server.mjs";
import business from "../data/business.json" with { type: "json" };

for (const [base, width] of [
  ["/", 1440],
  ["/aegirs-net/", 390],
]) {
  test(`Local storefront · ${base} · ${width}px`, async (t) => {
    const server = serve(0, base, undefined, { retailFixtures: true });
    t.after(() => server.close());
    await once(server, "listening");
    const origin = "http://127.0.0.1:" + server.address().port;
    const url = origin + base + "shop/";
    const browser = await chromium.launch();
    t.after(() => browser.close());
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (!r.url().startsWith(origin + "/")) errors.push(r.url());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const at = async (text, shot, a11y = true) => {
      await page
        .getByRole("heading", { level: 1, name: text, exact: true })
        .waitFor();
      assert.equal(await page.textContent(".brand span"), business.name);
      assert.equal(
        await page.textContent("footer span:first-child"),
        business.name,
      );
      assert.ok((await page.title()).includes(business.name));
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((img) => img.decode()));
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        text + " horizontal overflow",
      );
      if (process.env.STORE_SHOTS && shot) {
        await page.evaluate(() => document.activeElement.blur());
        await page.screenshot({
          path: `docs/storefront/${shot}-${width}.png`,
          fullPage: true,
        });
      }
      if (a11y) {
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        assert.deepEqual(
          violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
          text,
        );
      }
    };
    const click = (sel) => page.locator(sel).first().click();
    const action = (a) => click(`[data-action="${a}"]`);
    const nav = (hash) => click(`[href="#${hash}"]`);
    await page.goto(url);
    await at("Bait & attractants", "shop");
    await nav("tails");
    await page.waitForSelector(".categories [href='#tails'][aria-current]");
    assert.equal(await page.locator(".card").count(), 2);
    await nav("cured-tail-bait");
    await at("Cured tail bait", "detail");
    await page.selectOption("[name=sku]", "DEMO-CU-S");
    assert.equal(await page.isDisabled("form button"), true);
    await page.selectOption("[name=sku]", "DEMO-CU-D");
    await page.fill("[name=qty]", "2");
    await click("form button");
    await at("Your cart");
    await nav("shop");
    await nav("scents");
    await nav("attractants");
    await at("Crayfish attractants", null, false);
    await click("form button");
    await click('[data-adjust="1"]');
    assert.equal(await page.textContent(".total b"), "$31.70");
    await click('[data-adjust="-1"]');
    assert.equal(await page.textContent(".total b"), "$24.45");
    await at("Your cart", "cart", false);
    await action("checkout");
    await at("Awaiting payment", "checkout");
    assert.equal(await page.locator("input").count(), 0);
    await action("decline");
    await page.getByText("Card · FAILED").waitFor();
    await action("card");
    await at("Paid", null, false);
    await action("prepare");
    await action("ready");
    await action("fulfill");
    await at("Fulfilled", null, false);
    await nav("wholesale");
    await at("Live crayfish");
    await page.selectOption("[name=method]", "Local delivery");
    await page.selectOption("[name=schedule]", "Weekly request");
    await page.fill("[name=qty]", "4");
    assert.equal(
      await page.locator("form").evaluate((f) => f.checkValidity()),
      false,
    );
    await page.fill("[name=qty]", "8.5");
    await at("Live crayfish", "wholesale", false);
    await click("form button");
    await at("Requested", null, false);
    await action("quote");
    await action("accept");
    await at("Confirmed", null, false);
    await action("approve");
    await at("Invoiced", null, false);
    await action("publish");
    await at("Awaiting payment", "invoice");
    assert.equal(
      await page.textContent(".invoice-brand"),
      business.name + " · Test invoice",
    );
    assert.equal(await page.textContent(".total b"), "$66.30");
    await action("ach");
    await page.getByText("ACH · PENDING").waitFor();
    await action("settle");
    await at("Paid", null, false);
    await click("summary");
    await page.getByText(/Difference 0/).waitFor();
    await action("refund");
    await at("Refunded", null, false);
    await nav("orders");
    await at("Demo orders");
    assert.equal(await page.locator(".order").count(), 2);
    await page.reload();
    await at("Demo orders", null, false);
    await page.setViewportSize({ width: 320, height: 780 });
    for (const [hash, title] of [
      ["shop", "Bait & attractants"],
      ["frozen-tail-bait", "Frozen tail bait"],
      ["wholesale", "Live crayfish"],
    ]) {
      await nav(hash);
      await at(title, null, false);
    }
    assert.deepEqual(errors, []);
  });
}

test("Default storefront only offers wholesale live crayfish", async (t) => {
  const server = serve(0);
  t.after(() => server.close());
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  const url = origin + "/aegirs-net/shop/";
  const api = await (await fetch(url + "api")).json();
  assert.deepEqual(
    api.products.map((p) => p.slug),
    ["live-crayfish"],
  );
  assert.deepEqual(Object.keys(api.balances).sort(), [
    "DEMO-LV-L",
    "DEMO-LV-M",
  ]);
  const checkout = await fetch(url + "api", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "checkout",
      revision: api.revision,
      lines: [{ sku: "DEMO-FR-08", qty: 1 }],
    }),
  });
  assert.equal(checkout.status, 403);
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const context = await browser.newContext();
  const page = await context.newPage();
  for (const [width, hash] of [
    [320, ""],
    [390, "#frozen-tail-bait"],
    [1440, "#cart"],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(url + hash);
    await page
      .getByRole("heading", { name: "Live crayfish", exact: true })
      .waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.doesNotMatch(
      await page.innerText("body"),
      /bait|cart|attractant|illustration/i,
    );
    assert.equal(await page.getAttribute(".figure img", "src"), "virile.webp");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width !== 320) {
      if (process.env.STORE_SHOTS) {
        await page.locator(".figure img").evaluate((img) => img.decode());
        await page.screenshot({
          path: `docs/storefront/live-${width}.png`,
          fullPage: true,
        });
      }
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      assert.deepEqual(
        violations.map((v) => v.id),
        [],
      );
    }
  }
  await page.fill("[name=qty]", "8.5");
  await page.click("form button");
  await page.getByRole("heading", { name: "Requested" }).waitFor();
  await page.click('[href="#orders"]');
  await page.getByRole("heading", { name: "Demo orders" }).waitFor();
  assert.doesNotMatch(await page.innerText("body"), /bait|cart|attractant/i);
});
