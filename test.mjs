import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { validate } from "./catalog.mjs";
import { server } from "./preview.mjs";
import { readFileSync } from "node:fs";
import { cpue, evidence } from "./evidence.mjs";
const records = (key) =>
  JSON.parse(readFileSync("data/" + key + ".json", "utf8")).length;
const products = JSON.parse(readFileSync("data/products.json"));
const markets = JSON.parse(readFileSync("data/inquiries.json"));
const routes = products.map((p) => "products/" + p.slug + "/");
const errors = [];
validate(products, markets);
for (const change of [
  { slug: "../" },
  { status: "Available" },
  { media: { file: "concept-live.webp", alt: "Test", kind: "photo" } },
  { regulatory: { available: true } },
  { checkoutRef: "enabled" },
  { inventory: 1 },
  { wholesalePrice: 1 },
  { media: { kind: "photo", file: "missing.webp", alt: "test" } },
  { variants: [{ ...products[0], checkoutRef: "enabled" }] },
]) {
  assert.throws(() => validate([{ ...products[0], ...change }], markets));
}
assert.throws(() => validate([...products, products[0]], markets));
// Unit arithmetic only. No simulated field records.
assert.equal(cpue(0, 1, 1), 0);
assert.equal(cpue(1, 2, 0.5), 1);
for (const invalid of [
  [-1, 1, 1],
  [1.5, 1, 1],
  [1, 0, 1],
  [1, 1, 0],
  [1, 1.5, 1],
])
  assert.throws(() => cpue(...invalid));
assert.throws(() => evidence([{ coordinates: null }], []));
assert.throws(() => evidence([], [{ verified: false }]));
assert.doesNotMatch(evidence([], []), /<table|<li>|class="rates"/);
let browser;
try {
  browser = await chromium.launch();
  for (const width of [390, 768, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 1000 },
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("response", (r) => {
      if (r.status() >= 400 && !r.url().includes("missing"))
        errors.push(r.url());
    });
    const root = "http://127.0.0.1:8000/aegirs-net/";
    for (const route of [
      "",
      "products/",
      ...routes,
      "story/",
      "fishery/",
      "science/",
      "reports/",
      "identification/",
      "identification/virile/",
      "identification/signal/",
      "wholesale/",
      "contact/",
      "missing/deep/",
    ]) {
      await page.goto(root + route);
      await page.evaluate(() => document.fonts.ready);
      if (route.startsWith("identification/")) {
        assert.equal(
          await page.locator(".specimen img").count(),
          route === "identification/" ? 2 : 1,
        );
        assert.equal(await page.locator(".trait").count(), 10);
        assert.equal(
          await page.locator(".guide-tabs [aria-current]").count(),
          1,
        );
        assert.equal(await page.locator("main .hero, main .art").count(), 0);
      } else if (!route.startsWith("products/") && route !== "wholesale/")
        assert.equal(
          await page.locator(".location").textContent(),
          "Lake Wallula · AI illustration",
        );
      assert(
        await page.evaluate(() =>
          Array.from(document.images)
            .filter((img) => img.loading !== "lazy")
            .every((img) => img.naturalWidth > 0),
        ),
      );
      if (!route) {
        assert.equal(
          await page.locator("h1").textContent(),
          "Harvest the invasive. Protect the native.",
        );
        for (const path of [
          "fishery",
          "story",
          "science",
          "products",
          "wholesale",
          "reports",
        ]) {
          assert(
            await page
              .locator('main a[href="/aegirs-net/' + path + '/"]')
              .count(),
            path,
          );
        }
      }
      if (route === "reports/") {
        for (const selector of [
          ".rates",
          ".sample",
          ".sample table:first-of-type",
        ])
          assert.equal(
            await page.locator(selector).count(),
            records("samples"),
          );
        assert.equal(
          await page.locator(".timeline li").count(),
          records("timeline"),
        );
        assert.equal(await page.locator("#monitoring,#timeline").count(), 2);
      }
      if (
        ["", "products/", "wholesale/", ...routes].includes(route) &&
        width !== 768
      ) {
        await page.screenshot({
          path:
            "docs/phase4/" +
            (route.split("/").filter(Boolean).pop() || "home") +
            "-" +
            width +
            ".png",
          fullPage: true,
        });
      }
      if (
        process.env.CAPTURE_PHASE3 &&
        [
          "science/",
          "reports/",
          "identification/",
          "identification/signal/",
          "identification/virile/",
        ].includes(route) &&
        width !== 768
      ) {
        await page.screenshot({
          path:
            "docs/phase3/" +
            route.slice(0, -1).replace("/", "-") +
            "-" +
            width +
            ".png",
          fullPage: true,
        });
      }
      if (
        process.env.CAPTURE_LEGACY &&
        (!route || (route === "story/" && width !== 768))
      )
        await page.screenshot({
          path: (route ? "docs/story-" : "docs/home-") + width + ".png",
          fullPage: true,
        });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        route + width,
      );
      for (const href of await page
        .locator("a")
        .evaluateAll((links) => links.map((l) => l.href))) {
        if (href.startsWith("http://127"))
          assert(
            href.startsWith(root) &&
              ((href.includes("#") && href.split("#")[0] === page.url()
                ? (await page.locator("#" + href.split("#")[1]).count()) === 1
                : false) ||
                (await context.request.get(href)).ok()),
            href,
          );
      }
      assert.equal(
        await page.locator("form,input[type=submit],a[href*=checkout]").count(),
        0,
      );
      if (route.startsWith("products/") || route === "wholesale/") {
        assert.equal(
          await page
            .locator(
              "main form,main button,main input,main select,main a:not([href^='/aegirs-net/'])",
            )
            .count(),
          0,
        );
        assert.match(
          await page.innerText(".notice"),
          /subject to regulatory approval/,
        );
        assert.equal(
          await page.locator(".product-art img").count(),
          await page.locator(".product-art figcaption").count(),
        );
        if (route === "products/") {
          assert.equal(
            await page.getByText("Unavailable", { exact: true }).count(),
            products.length,
          );
          for (const path of routes)
            assert(
              await page
                .locator('main a[href="/aegirs-net/' + path + '"]')
                .count(),
            );
        }
        if (routes.includes(route)) {
          const product = products[routes.indexOf(route)];
          assert.equal(
            await page.innerText("h1").then((t) => t.toLowerCase()),
            product.name.toLowerCase(),
          );
          assert.equal(
            await page.locator(".stage strong").textContent(),
            "Unavailable",
          );
          assert.equal(
            await page.locator(".variants li").count(),
            product.variants.length,
          );
          assert.equal(
            await page.locator("dl dt,.pending li").count(),
            Object.keys(product.specifications).length + 5,
          );
          assert.equal(await page.locator(".lead figcaption").count(), 1);
          assert.equal(
            await page.locator("a[href*='?topic=']").getAttribute("href"),
            "/aegirs-net/contact/?topic=" + product.market,
          );
        }
      }
      if (!route) {
        await page.keyboard.press("Tab");
        assert(await page.locator(".skip:focus").count());
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        if (width < 1161) {
          await page.keyboard.press("Enter");
          await page.keyboard.press("Tab");
          assert(await page.locator("nav a:focus").count());
          await page.keyboard.press("Escape");
          assert(await page.locator("#menu:focus").count());
        } else assert(await page.locator("nav a:focus").count());
      }
      if (route === "contact/") {
        await page.fill("#note", "Test");
        await page.click("#copy");
        await page.waitForSelector("#status:not(:empty)");
      }
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      for (const v of result.violations)
        errors.push([
          width,
          route,
          v.id,
          v.nodes[0].target,
          v.nodes[0].failureSummary,
        ]);
    }
    for (const [key, m] of Object.entries(markets)) {
      await page.goto(root + "wholesale/");
      await page.locator('a[href$="?topic=' + key + '"]').click();
      assert.equal(await page.inputValue("#topic"), key);
      assert.equal(await page.textContent("#prompt"), m.prompt);
      assert.equal(
        await page.locator("#email").isVisible(),
        Boolean(
          m.email || JSON.parse(readFileSync("data/business.json")).email,
        ),
      );
      await page.fill("#note", "Feedback & questions");
      await page.locator("#email").evaluate((el) => {
        el.dataset.default = "test@example.invalid";
      });
      await page.selectOption("#topic", "general");
      assert.equal(
        await page.getAttribute("#email", "href"),
        "mailto:test@example.invalid?subject=General%20inquiry&body=Feedback%20%26%20questions",
      );
    }
    console.log(width, "checked");
    await context.close();
  }
  console.log(errors.slice(0, 4));
  assert.equal(errors.length, 0);
} finally {
  await browser?.close();
  server.close();
}
