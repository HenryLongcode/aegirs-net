import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { validate } from "./catalog.mjs";
import { cleanImage } from "./content.mjs";
import { server } from "./preview.mjs";
import { readFileSync } from "node:fs";
import { cpue, evidence } from "./evidence.mjs";
const records = (key) =>
  JSON.parse(readFileSync("data/" + key + ".json", "utf8")).length;
const business = JSON.parse(readFileSync("data/business.json"));
assert.equal(business.name, "Columbia Basin Crawfish Company");
const products = JSON.parse(readFileSync("data/products.json"));
const markets = JSON.parse(readFileSync("data/inquiries.json"));
const routes = products.map((p) => "products/" + p.slug + "/");
const previous = ["frozen-tail-bait", "cured-tail-bait", "attractants"].map(
  (slug) => "products/" + slug + "/",
);
const reports = JSON.parse(readFileSync("data/reports.json"));
const photos = JSON.parse(readFileSync("data/photos.json"));
const articleRoutes = reports.map((r) => "reports/" + r.slug + "/");
const errors = [];
validate(products, markets);
assert.deepEqual(routes, ["products/live-crayfish/"]);
assert.deepEqual(Object.keys(markets), ["seafood"]);
for (const asset of ["signal-claws", "signal-dorsal", "virile-dorsal"])
  cleanImage(readFileSync("assets/" + asset + ".webp"));

for (const change of [
  { slug: "../" },
  { market: "bait" },
  { media: { ...products[0].media, kind: "illustration" } },
  { media: { ...products[0].media, file: "signal-dorsal.webp" } },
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
// Exercise updates in memory only. Never write test events to the public datasets.
const milestones = JSON.parse(readFileSync("data/timeline.json"));
const history = milestones.find((e) => e.type === "Agency discussions");
const filing = milestones.find((e) => e.type === "Petition submission");
const snapshot = {
  asOf: "2026-12-24",
  type: "Acknowledgment",
  agency: "Test agency",
  source: "https://example.invalid/register",
  verified: true,
  status: "Test status",
  summary: "Test receipt",
};
for (const invalid of [
  { ...history, through: "2026-08" },
  { ...history, date: "2026-13" },
  { ...snapshot, date: snapshot.asOf },
  { ...snapshot, type: "Agency decision" },
  { ...filing, verified: false },
  { ...filing, date: "2026-11-31" },
  { ...filing, source: "Company history" },
  { ...filing, source: "https://example.org/petitions/sample.pdf" },
  { ...filing, summary: "test@example.invalid" },
  { ...filing, notes: "excluded" },
])
  assert.throws(() => evidence([], [invalid]));
assert.throws(() => evidence([], [filing, filing]), /Duplicate/);
const update = {
  ...filing,
  date: "2099-03-01",
  type: "Agency decision",
  source: "https://example.invalid/decision",
  summary: "Test decision",
};
const future = evidence([], [update, snapshot, filing]);
assert.match(future, /href="#latest-milestone">Agency decision/);
assert(future.indexOf(filing.summary) < future.indexOf(snapshot.summary));
assert(future.indexOf(snapshot.summary) < future.indexOf(update.summary));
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
      ...previous,
      "story/",
      "fishery/",
      "science/",
      "food-safety/",
      "reports/",
      ...articleRoutes,
      "research/",
      "research/regulations/",
      "identification/",
      "identification/virile/",
      "identification/signal/",
      "wholesale/",
      "contact/",
      "missing/deep/",
    ]) {
      const response = await page.goto(root + route);
      assert.equal(response.status(), route.startsWith("missing") ? 404 : 200);
      await page.evaluate(() => document.fonts.ready);
      const title = await page.title();
      assert.ok(title.endsWith(" | " + business.name));
      assert.equal(
        await page.getAttribute("meta[property='og:site_name']", "content"),
        business.name,
      );
      for (const selector of [
        "meta[name=description]",
        "meta[property='og:description']",
      ]) {
        const description = await page.getAttribute(selector, "content");
        assert(description);
        assert.doesNotMatch(description, /aegir['’]s net/i);
      }
      assert.doesNotMatch(title, /aegir['’]s net/i);
      if (route === "story/") {
        assert.match(
          await page.innerText("main"),
          /originally registered the business as Aegir’s Net/,
        );
      } else if (route !== "reports/") {
        assert.doesNotMatch(await page.innerText("body"), /aegir['’]s net/i);
      }
      assert.equal(
        await page.locator('meta[property="og:title"]').getAttribute("content"),
        title,
      );
      assert.deepEqual(await page.locator(".brand").allTextContents(), [
        business.name,
        business.name,
      ]);
      assert.doesNotMatch(
        await page.innerHTML("main"),
        /concept-.*?\.webp|assets\/(?:signal|crayfish)\.webp|href="[^"]*(?:frozen-tail-bait|cured-tail-bait|attractant)|bait retailers/i,
      );
      if (
        ["identification/", "identification/signal/", "science/"].includes(
          route,
        )
      ) {
        const signal = page.locator('img[src$="/signal-dorsal.webp"]');
        await signal.evaluate((img) => img.decode());
        assert.match(await signal.getAttribute("alt"), /turquoise/);
        if (route === "identification/signal/") {
          await page
            .locator('img[src$="/signal-claws.webp"]')
            .evaluate((img) => img.decode());
          assert.equal(
            await page
              .locator('.specimen a[href*="creativecommons.org"]')
              .count(),
            2,
          );
        }
      }
      if (
        ["identification/", "identification/virile/", "science/"].includes(
          route,
        )
      ) {
        const dorsal = page.locator(".specimen img").first();
        assert.equal(
          await dorsal.getAttribute("src"),
          "/aegirs-net/assets/virile-dorsal.webp",
        );
        await dorsal.evaluate((img) => img.decode());
        assert.match(await dorsal.getAttribute("alt"), /from above/);
        assert.match(
          await page.locator(".specimen figcaption").first().textContent(),
          /Katrina Smith.*CC BY 4\.0/,
        );
        if (route === "identification/virile/") {
          assert.equal(
            await page.locator(".claw-view img").getAttribute("src"),
            "/aegirs-net/assets/virile.webp",
          );
        }
      }
      if (route.startsWith("identification/")) {
        assert.equal(await page.locator(".specimen img").count(), 2);
        assert.equal(await page.locator(".trait").count(), 10);
        assert.equal(
          await page.locator(".guide-tabs [aria-current]").count(),
          1,
        );
        assert.equal(await page.locator("main .hero, main .art").count(), 0);
        assert.equal(
          await page.locator("#nav [aria-current]").getAttribute("href"),
          "/aegirs-net/research/",
        );
        assert.equal(
          await page.getAttribute("footer a[href$='/identification/']", "href"),
          "/aegirs-net/identification/",
        );
        const jump = page.locator(".guide-tabs .jump");
        assert(await jump.isVisible());
        assert.equal(await jump.getAttribute("href"), "#features");
        assert.equal(await page.locator("h2#features").count(), 1);
      } else if (
        !route.startsWith("research/") &&
        !route.startsWith("products/") &&
        route !== "wholesale/" &&
        route !== "reports/"
      )
        assert.equal(
          await page.locator(".location").textContent(),
          photos.banner
            ? "Field photograph · Credits below"
            : "Lake Wallula · AI illustration",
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
          "Live crawfish for restaurants.",
        );
        assert.match(
          await page.textContent(".availability"),
          /not accepting orders/,
        );
        assert.equal(
          await page.getAttribute(".buttons a:first-child", "href"),
          "/aegirs-net/wholesale/",
        );
        assert.equal(
          await page.getAttribute(".journey-band .more", "href"),
          "/aegirs-net/reports/#timeline",
        );
        const newest = milestones
          .toSorted((a, b) =>
            (a.date ?? a.asOf).localeCompare(b.date ?? b.asOf),
          )
          .at(-1);
        assert.equal(
          await page.getAttribute(".last-update", "href"),
          "/aegirs-net/reports/#latest-milestone",
        );
        assert.equal(
          await page.textContent(".last-update strong"),
          newest.status || newest.type,
        );
        assert.equal(
          await page.getAttribute(".last-update time", "datetime"),
          newest.asOf ?? newest.date,
        );
        for (const path of [
          "fishery",
          "story",
          "science",
          "products",
          "wholesale",
          "reports",
          "research",
        ]) {
          assert(
            await page
              .locator('main a[href="/aegirs-net/' + path + '/"]')
              .count(),
            path,
          );
        }
      }
      if (previous.includes(route) || route.startsWith("missing")) {
        assert.equal(
          await page.getAttribute('meta[name="robots"]', "content"),
          "noindex",
        );
        assert.equal(await page.locator("link[rel=canonical]").count(), 0);
      } else {
        assert.equal(
          await page.getAttribute("link[rel=canonical]", "href"),
          "http://localhost:8000/aegirs-net/" + route,
        );
        assert(await page.getAttribute("meta[name=description]", "content"));
        assert.equal(await page.locator("h1").count(), 1);
      }
      if (articleRoutes.includes(route)) {
        const r = reports[articleRoutes.indexOf(route)];
        assert.equal(await page.textContent("h1"), r.title);
        assert.equal(
          await page.locator(".entry li a").count(),
          r.sources.length,
        );
        assert.equal(
          await page.locator(".gallery img").count(),
          r.gallery.length,
        );
        assert(
          (await page.locator(".neighbors a").count()) >=
            Math.min(2, reports.length),
        );
        assert.equal(
          await page.getAttribute("meta[property='og:type']", "content"),
          "article",
        );
      }
      if (route === "contact/") {
        const prompts = new Set();
        for (const topic of ["seafood", "research", "field", "general"]) {
          await page.selectOption("#topic", topic);
          prompts.add(await page.textContent("#prompt"));
        }
        assert.equal(prompts.size, 4);
        assert.equal(
          await page.locator('#topic option[value="bait"]').count(),
          0,
        );
      }
      if (
        process.env.CAPTURE_PHASE6 &&
        width !== 768 &&
        [
          "reports/",
          "reports/lake-wallula-monitoring-plan/",
          "contact/",
        ].includes(route)
      ) {
        await page.screenshot({
          path:
            "docs/phase6/" +
            (articleRoutes.includes(route) ? "article" : route.split("/")[0]) +
            "-" +
            width +
            ".png",
          fullPage: true,
        });
      }
      if (!route) {
        assert.equal(await page.locator(".catch-marks i").count(), 189);
        assert.equal(await page.locator(".catch-marks .native").count(), 41);
        assert.equal(
          await page.locator(".catch-marks i:not(.native)").count(),
          148,
        );
        for (const n of [148, 41])
          assert(
            (await page.textContent(".catch-legend")).includes(
              ((100 * n) / 189).toFixed(1) + "%",
            ),
          );
      }
      if (route === "food-safety/") {
        const rows = page.locator(".lab tbody tr");
        assert.equal(await rows.count(), 11);
        for (const [column, n, max] of [
          [2, 2, 636],
          [3, 3, 622],
          [4, 1, 0.217],
        ]) {
          const cells = await page
            .locator(".lab tbody td:nth-child(" + column + ")")
            .allTextContents();
          const values = cells.map(Number).filter(Number.isFinite);
          assert.equal(values.length, n);
          assert.equal(Math.max(...values), max);
        }
        assert.match(
          await page.innerText("#lab-results"),
          /Testing has not been completed/,
        );
      }
      if (route === "science/" || route === "research/") {
        const sums = [0, 0, 0, 0];
        for (const row of await page.locator(".reach-data tbody tr").all()) {
          const numbers = (await row.locator("td").allTextContents()).flatMap(
            (s) => (s === "No record" ? [0, 0] : [Number(s)]),
          );
          numbers.forEach((v, i) => (sums[i] += v));
        }
        assert.deepEqual(sums, [17, 9, 148, 41]);
        assert.equal(await page.locator(".reach-pin").count(), 5);
      }
      if (
        process.env.CAPTURE_V11 &&
        width !== 768 &&
        ["", "science/", "research/", "food-safety/"].includes(route)
      ) {
        const key = route.split("/")[0] || "home";
        const el = page.locator(
          {
            home: ".catch-story",
            science: ".identity-pair",
            research: ".reach-figure",
            "food-safety": ".lab-panel",
          }[key],
        );
        await el.scrollIntoViewIfNeeded();
        await el.evaluate(async (n) =>
          Promise.all([...n.querySelectorAll("img")].map((im) => im.decode())),
        );
        await el.screenshot({
          path: "docs/v1.1/" + key + "-" + width + ".png",
        });
        if (route === "science/") {
          await page.locator(".river-years").screenshot({
            path: "docs/v1.1/timeline-" + width + ".png",
          });
        }
        if (route === "food-safety/") {
          await page
            .locator(".field-story section")
            .last()
            .screenshot({
              path: "docs/v1.1/quality-" + width + ".png",
            });
        }
      }
      if (route === "reports/") {
        assert.equal(await page.locator(".dispatch").count(), reports.length);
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
        const journey = page.locator("#timeline");
        assert.equal(
          await journey.locator("h2").textContent(),
          "Making a Fishery Possible.",
        );
        assert.equal(await journey.locator(".rule-pair").count(), 4);
        assert.match(
          await journey.locator("#bait-rules").textContent(),
          /offer no bait products/,
        );
        // Later agency updates can supersede a dated status check.
        if (milestones.some((e) => e.asOf === "2026-12-24")) {
          const receipt = journey
            .locator(".timeline li")
            .filter({ has: page.locator('time[datetime="2026-12-24"]') });
          assert.match(
            await receipt.first().textContent(),
            /January 29, 2027 is the deadline for WDFW to respond\. That date grants no approval/,
          );
        }
        assert.equal(await journey.locator("#latest-milestone").count(), 1);
        assert.equal(await page.locator("main .location").count(), 0);
        assert.equal(
          await journey.locator(".specimen img").getAttribute("src"),
          "/aegirs-net/assets/virile-dorsal.webp",
        );
        const dates = await journey
          .locator(".event-date time:first-of-type")
          .evaluateAll((times) => times.map((t) => t.dateTime));
        assert.deepEqual(dates, milestones.map((e) => e.date ?? e.asOf).sort());
        for (const record of milestones.filter((e) => e.asOf)) {
          const stamp = journey.locator(".event-date").filter({
            has: page.locator(`time[datetime="${record.asOf}"]`),
          });
          assert.match(await stamp.first().textContent(), /^As of /);
        }
        assert.equal(
          await journey.locator(".status-link a").textContent(),
          await journey.locator("#latest-milestone h4").textContent(),
        );
        assert.equal(
          await journey.locator('a[href*="/petitions/"][href*=".pdf"]').count(),
          0,
        );
        for (const code of [
          "220-640-050",
          "220-640-100",
          "220-640-120",
          "220-340-700",
          "220-310-070",
          "34.05.330",
          "77.135.030",
        ]) {
          assert(await journey.locator('a[href$="cite=' + code + '"]').count());
        }
        await journey.locator(".status-link a").click();
        assert(
          await journey
            .locator("#latest-milestone")
            .evaluate((el) => el.getBoundingClientRect().top < innerHeight),
        );
        await page.evaluate(() => {
          history.replaceState(null, "", location.pathname);
          scrollTo(0, 0);
        });
      }
      if (route.startsWith("research/")) {
        const count = records("research") + records("occurrences");
        if (route === "research/") {
          assert.equal(
            await page.getAttribute('.archive a[href*="monitoring"]', "href"),
            "/aegirs-net/reports/#monitoring",
          );
          assert.equal(
            await page
              .locator(
                ".archive a[href$='/identification/'], .archive a[href$='/science/']",
              )
              .count(),
            2,
          );
          const visible = page.locator(".record:visible");
          assert.equal(await visible.count(), count);
          assert.equal(await page.locator(".selectors select").count(), 6);
          assert.equal(await page.locator(".pin:visible").count(), 5);
          const enabled = page.locator(".reach-pin:enabled");
          await page.selectOption(
            'select[name="waters"]',
            "Priest Rapids pool",
          );
          assert.equal(await enabled.count(), 1);
          await page.click("#clear-reach");
          await page.selectOption('select[name="waters"]', "Hanford Reach");
          assert.equal(await enabled.count(), 4);
          await page.click("#clear-reach");
          for (const [key, sp, num] of [
            ["A", "signal", 1],
            ["B", "virile", 1],
            ["B", "signal", 2],
            ["C", "virile", 2],
            ["D", "signal", 1],
            ["E", "virile", 2],
          ]) {
            await page.selectOption('select[name="taxa"]', sp);
            await page.focus(".reach-pin[data-site=" + key + "]");
            await page.keyboard.press("Enter");
            assert.equal(await visible.count(), num);
            assert(await page.locator("#hnf-2025").isVisible());
            await page.click("#clear-reach");
          }
          await page.fill(".selectors input", "HNF-73141");
          assert.equal(await visible.count(), 2);
          await page.click("#reset");
          await page.locator("#hanford-2001 summary").click();
          assert(await page.locator("#hanford-2001 .citation").isVisible());
        }
        if (process.env.CAPTURE_PHASE5 && width !== 768) {
          await page.screenshot({
            path:
              "docs/phase5/" +
              (route === "research/" ? "archive" : "regulations") +
              "-" +
              width +
              ".png",
            fullPage: true,
          });
        }
        if (route === "research/") {
          const visible = page.locator(".record:visible");
          const query = page.locator(".selectors input");
          await query.fill("Orconectes virilis");
          assert(await page.locator("#larson-2010").isVisible());
          assert(!(await page.locator("#wallula-list").isVisible()));
          await query.fill("Astacus klamathensis");
          assert(await page.locator("#gbif-6184566698").isVisible());
          await query.fill("no such entry in this archive");
          assert.equal(await visible.count(), 0);
          assert.match(await page.innerText("#results"), /No matching/);
          await page.click("#reset");
          for (const [key, value] of Object.entries({
            taxa: "virile",
            waters: "Lower Yakima River",
            period: "2020 onward",
            org: "INHS via USGS NAS",
            type: "Museum collection",
            quality: "Voucher",
          })) {
            await page.selectOption('select[name="' + key + '"]', value);
            assert((await visible.count()) > 0);
            for (const row of await visible.all())
              assert(
                (await row.getAttribute("data-" + key))
                  .split("|")
                  .includes(value),
              );
          }
          assert.equal(await page.locator(".pin:visible").count(), 1);
          await page.click("#reset");
          for (const pin of await page.locator(".pin").all()) {
            await pin.click();
            const place = await pin.getAttribute("data-site");
            assert((await visible.count()) > 0);
            for (const row of await visible.all())
              assert.equal(await row.getAttribute("data-place"), place);
            await pin.click();
            assert.equal(await visible.count(), count);
          }
          await page.focus(".place[data-site=yakima]");
          await page.keyboard.press("Enter");
          await page.click("#map-results");
          await page.locator(".record:visible summary").first().click();
          if (process.env.CAPTURE_PHASE5 && width !== 768)
            await page
              .locator("#records")
              .screenshot({ path: "docs/phase5/yakima-" + width + ".png" });
          await page.click("#reset");
          await page.evaluate(() =>
            history.replaceState(null, "", location.pathname),
          );
        } else
          assert.equal(
            await page.locator("main article").count(),
            records("regulations"),
          );
      }
      if (
        process.env.CAPTURE_PHASE4 &&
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
          ...articleRoutes,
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
              (href.includes("#") && href.split("#")[0] === page.url()
                ? (await page.locator("#" + href.split("#")[1]).count()) === 1
                : (await context.request.get(href)).ok()),
            href,
          );
      }
      assert.equal(
        await page.locator("form,input[type=submit],a[href*=checkout]").count(),
        0,
      );
      if (previous.includes(route)) {
        assert.equal(await page.locator("h1").count(), 1);
        assert.match(
          await page.textContent("main"),
          /unavailable.*no orders.*Processed fishing bait.*no bait for sale/is,
        );
        assert.equal(
          await page
            .locator(
              "main form,main button,main input,main select,main .product-art,main a[href*='contact'],main a:not([href^='/aegirs-net/'])",
            )
            .count(),
          0,
        );
        assert.equal(
          await page.getAttribute("main a[href$='#bait-rules']", "href"),
          "/aegirs-net/reports/#bait-rules",
        );
      } else if (route.startsWith("products/") || route === "wholesale/") {
        const img = page.locator(".product-art img").first();
        assert.equal(
          await img.getAttribute("src"),
          "/aegirs-net/assets/" +
            (photos["product-live-crayfish"] || products[0].media).file,
        );
        if (!photos["product-live-crayfish"])
          assert.match(
            await page.locator(".product-art figcaption").first().textContent(),
            /Species reference.*Stukel/,
          );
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
        if (route === "wholesale/") {
          assert.equal(await page.textContent(".stage strong"), "Unavailable");
          assert.equal(
            await page.textContent("#planning-title"),
            "50–500 lb per week",
          );
          assert.match(
            await page.textContent("#weekly-demand"),
            /Buyer planning only.*can’t guarantee supply/s,
          );
          assert.equal(
            await page.getAttribute(".seafood a.btn", "href"),
            "/aegirs-net/wholesale/#weekly-demand",
          );
          assert.equal(
            await page.getAttribute(".seafood a[href*='/products/']", "href"),
            "/aegirs-net/" + routes[0],
          );
          assert.equal(
            await page
              .locator("#weekly-demand a[href$='/reports/#timeline']")
              .count(),
            1,
          );
        }
        if (route === "products/") {
          assert.match(
            await page.textContent("#processed-bait"),
            /Processed fishing bait is a possible future category.*no bait for sale/,
          );
          assert.match(
            await page.textContent(".audience"),
            /don’t sell directly to consumers/,
          );
          assert.equal(
            await page.getAttribute(".audience a", "href"),
            "/aegirs-net/reports/#bait-rules",
          );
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
    const sitemap = await (
      await context.request.get(root + "sitemap.xml")
    ).text();
    for (const prior of previous) assert(!sitemap.includes(prior));
    assert(sitemap.includes("products/live-crayfish/"));
    await page.goto(root + "contact/?topic=bait");
    assert.equal(await page.inputValue("#topic"), "general");
    assert(await page.locator("#past-bait").isVisible());
    assert.equal(
      await page.getAttribute("#past-bait a", "href"),
      "/aegirs-net/products/#processed-bait",
    );
    for (const [key, m] of Object.entries(markets)) {
      await page.goto(root + "wholesale/");
      await page.locator('a[href$="?topic=' + key + '"]').click();
      assert.equal(await page.inputValue("#topic"), key);
      assert.equal(await page.textContent("#prompt"), m.prompt);
      assert.match(m.prompt, /non-binding market research/i);
      assert.equal(
        await page.locator("#local").isVisible(),
        !Boolean(m.email || business.email),
      );
      if (!m.email && !business.email)
        assert.equal(await page.getAttribute("#email", "href"), null);
      assert.equal(
        await page.locator("#email").isVisible(),
        Boolean(m.email || business.email),
      );
      await page.fill("#note", "Feedback & questions");
      await page.locator("#email").evaluate((el) => {
        el.dataset.default = "test@example.invalid";
      });
      // Exercise a future role inbox entirely in this tab without sending mail.
      await page.locator('#topic option[value="seafood"]').evaluate((el) => {
        el.dataset.email = "research@example.invalid";
      });
      await page.selectOption("#topic", key);
      const draft = new URL(await page.getAttribute("#email", "href"));
      assert.equal(draft.protocol, "mailto:");
      assert.equal(draft.pathname, "research@example.invalid");
      assert.equal(draft.searchParams.get("subject"), m.topic);
      assert.equal(draft.searchParams.get("body"), "Feedback & questions");
      assert.equal(await page.locator("#local").isVisible(), false);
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
