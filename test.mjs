import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { server } from "./preview.mjs";
import { readFileSync } from "node:fs";
import { cpue, evidence } from "./evidence.mjs";
const records = (key) =>
  JSON.parse(readFileSync("data/" + key + ".json", "utf8")).length;
const errors = [];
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
      } else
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
      if (route === "products/")
        assert.equal(
          await page.getByText("Unavailable", { exact: true }).count(),
          3,
        );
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
    console.log(width, "checked");
    await context.close();
  }
  console.log(errors.slice(0, 4));
  assert.equal(errors.length, 0);
} finally {
  await browser?.close();
  server.close();
}
