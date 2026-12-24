import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

for (const base of ["/", "/aegirs-net/"]) {
  test("Clean informational build · " + base, (t) => {
    const cwd = mkdtempSync(join(tmpdir(), "aegir-public-"));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    for (const path of [
      "assets",
      "data",
      "store",
      "tools",
      ...readdirSync(".").filter((p) => p.endsWith(".mjs")),
    ])
      cpSync(path, join(cwd, path), { recursive: true });
    const SITE_URL = "https://preview.example.invalid" + base;
    execFileSync(process.execPath, ["build.mjs"], {
      cwd,
      env: { ...process.env, SITE_URL },
    });
    const dist = join(cwd, "dist");
    const files = readdirSync(dist, { recursive: true }).filter((p) =>
      statSync(join(dist, p)).isFile(),
    );
    assert.ok(files.length <= 20000);
    const routes = files.filter((p) => p.endsWith(".html"));
    assert.ok(routes.includes("404.html") && routes.length >= 18);
    for (const file of files) {
      assert.ok(statSync(join(dist, file)).size <= 25 * 1024 * 1024);
      assert.doesNotMatch(
        file,
        /(^|[\\/])(shop|store|api)([\\/.]|$)|app\.js|\.mjs$|\.env/,
      );
      if (!/\.(js|html|css|xml|txt)$/.test(file)) continue;
      const text = readFileSync(join(dist, file), "utf8");
      assert.ok(
        !/DEMO-|MOCK-ORDER|SAMPLE-LV|SQUARE_SANDBOX|squareupsandbox|square\.link|Add to cart|local simulator/i.test(
          text,
        ),
        file,
      );
      assert.doesNotMatch(
        text,
        /frozen-tail-bait|cured-tail-bait|attractants|concept-\w+\.webp/i,
      );
      if (!file.endsWith(".html")) continue;
      const route =
        file === "404.html"
          ? "nested/missing/"
          : file.replaceAll("\\", "/").replace(/index\.html$/, "");
      const url = SITE_URL + route;
      if (file !== "404.html")
        assert.ok(text.includes(`rel="canonical" href="${url}"`), file);
      if (route.startsWith("products/"))
        assert.ok(text.includes("Unavailable"), file);
      assert.ok(
        text.includes("No products for sale.") && !/<form\b/i.test(text),
        file,
      );
      for (const [, href] of text.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
        if (href.startsWith("#")) continue;
        const link = new URL(href, url);
        if (link.origin !== new URL(SITE_URL).origin) continue;
        assert.ok(link.href.startsWith(SITE_URL), file + " → " + href);
        const local = link.pathname.slice(base.length);
        assert.ok(
          existsSync(
            join(
              dist,
              local || ".",
              link.pathname.endsWith("/") ? "index.html" : "",
            ),
          ),
          file + " → " + href,
        );
      }
    }
    t.diagnostic(
      `${routes.length - 1} routes + custom 404 · ${files.length} files · max ${Math.max(...files.map((p) => statSync(join(dist, p)).size))} bytes`,
    );
  });
}
