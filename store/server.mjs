import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createStore } from "./domain.mjs";
import { products } from "./fixtures.mjs";

const { name } = JSON.parse(
  readFileSync(new URL("../data/business.json", import.meta.url), "utf8"),
);
const company = name
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");
const files = new Map();
for (const file of ["index.html", "app.js", "shop.css"])
  files.set(file, new URL("./web/" + file, import.meta.url));
for (const file of [
  "mark.svg",
  "river.webp",
  "display.woff2",
  "body.woff2",
  ...products.filter((p) => p.media).map((p) => p.media.file),
])
  files.set(file, new URL("../assets/" + file, import.meta.url));
const wordmark = company.replace(
  / Crawfish Company$/,
  " <b>Crawfish Company</b>",
);
const index = readFileSync(files.get("index.html"), "utf8")
  .replaceAll("{{company}}", () => company)
  .replaceAll("{{wordmark}}", () => wordmark);
const mime = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  svg: "image/svg+xml",
  webp: "image/webp",
  woff2: "font/woff2",
};

export function serve(
  port = 8100,
  base = "/aegirs-net/",
  secure,
  { retailFixtures = false } = {},
) {
  if (!/^\/(?:[a-z0-9-]+\/)*$/.test(base))
    throw Error("Use a path such as / or /aegirs-net/");
  const prefix = base + "shop/";
  const store = secure?.service ?? createStore();
  // Only the offline browser tests opt into historical retail scenarios.
  function catalogView(state) {
    if (retailFixtures) return state;
    const active = state.products.filter((p) => p.slug === "live-crayfish");
    const skus = new Set(active.flatMap((p) => p.variants.map((v) => v.sku)));
    return {
      ...state,
      products: active,
      balances:
        state.balances &&
        Object.fromEntries(
          Object.entries(state.balances).filter(([sku]) => skus.has(sku)),
        ),
    };
  }
  const server = createServer(async (req, res) => {
    const host = "127.0.0.1:" + server.address().port;
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; frame-ancestors 'none'; form-action 'none'; object-src 'none'; base-uri 'none'",
    );
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const send = (code, data, type = "application/json") => {
      res.writeHead(code, { "Content-Type": type });
      res.end(type === "application/json" ? JSON.stringify(data) : data);
    };
    if (
      req.headers.host !== host ||
      (req.headers.origin && req.headers.origin !== "http://" + host)
    )
      return send(403, { error: "Local demo only" });
    if (
      req.method === "GET" &&
      ["/", base, prefix.slice(0, -1)].includes(req.url)
    ) {
      res.writeHead(302, { Location: prefix });
      return res.end();
    }
    const path = req.url.startsWith(prefix)
      ? req.url.slice(prefix.length) || "index.html"
      : null;
    if (req.method === "GET" && files.has(path))
      return send(
        200,
        path === "index.html" ? index : readFileSync(files.get(path)),
        mime[path.split(".").pop()],
      );
    if (path !== "api") return send(404, { error: "Unknown path" });
    const role = secure?.authenticate(req.headers.authorization);
    if (secure && !role)
      return send(403, {
        error: "Open a private buyer or owner link from the Sandbox terminal.",
      });
    if (req.method === "GET") {
      try {
        return send(200, catalogView(await store.read(role)));
      } catch {
        return send(503, {
          error: "Sandbox unavailable. Check the credentials and ledger.",
        });
      }
    }
    if (
      req.method !== "POST" ||
      req.headers.origin !== "http://" + host ||
      req.headers["content-type"] !== "application/json"
    )
      return send(403, { error: "Local JSON commands only" });
    let raw = "";
    try {
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 2048) return send(413, { error: "Request too large" });
      }
      const command = JSON.parse(raw);
      if (!retailFixtures && command.action === "checkout")
        return send(403, { error: "Retail checkout is disabled." });
      if (secure && command?.action === "open") {
        if (Object.keys(command).length !== 2)
          return send(400, { error: "Invalid handoff." });
        return send(200, await store.open(command.id, role));
      }
      send(200, catalogView(await store.run(command, role)));
    } catch (err) {
      send(400, {
        error:
          err instanceof SyntaxError
            ? "Invalid JSON"
            : secure
              ? err.name === "Error" &&
                /^[A-Za-z ·.0-9:-]{1,120}$/.test(err.message)
                ? err.message
                : "Sandbox command failed. Refresh to check the order before retrying."
              : err.message,
      });
    }
  });
  return server.listen(port, "127.0.0.1", () =>
    console.log(
      (secure
        ? "Private test service · http://127.0.0.1:"
        : "Local simulation only · http://127.0.0.1:") +
        server.address().port +
        prefix,
    ),
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  serve(8100, process.env.STORE_BASE);
