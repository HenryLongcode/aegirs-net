// Optional, read-only wire check against Square's pinned public OpenAPI document.
// No credentials, test seller or payment endpoints. This checks a subset of schema constraints.
import { localSquare } from "./fixture.mjs";
import { initialize, ledger } from "./ledger.mjs";
import { provider } from "./provider.mjs";
import assert from "node:assert/strict";
const response = await fetch(
  "https://raw.githubusercontent.com/square/connect-api-specification/1bf7ef5bb41fd5700809c690f1847e31b4d92437/api.json",
  { redirect: "error", signal: AbortSignal.timeout(20000) },
);
assert(response.ok);
const spec = await response.json(),
  paths = new Set();
function verify(s, o, k) {
  if (s.$ref) s = spec.components.schemas[s.$ref.split("/").at(-1)];
  if (s.enum) assert(s.enum.includes(o), "Enum " + k);
  if (s.type === "array") o.forEach((v) => verify(s.items, v, k + "[]"));
  if (s.properties) {
    for (const req of s.required ?? [])
      if (!s.properties[req].readOnly)
        assert(req in o, k + "/" + req + " missing");
    for (const [key, v] of Object.entries(o)) {
      assert(
        s.properties[key] && !s.properties[key].readOnly,
        k + "/" + key + " unknown or read only",
      );
      verify(s.properties[key], v, k + "/" + key);
    }
  }
  if (s.maxLength) assert(o.length <= s.maxLength, k + " length");
  if (s.type === "integer") assert(Number.isInteger(o));
  if (s.type === "string") assert(typeof o === "string");
  if (s.type === "boolean") assert(typeof o === "boolean");
}
let f = localSquare();
async function call(path, body, method = body ? "POST" : "GET") {
  const parts = ("/v2" + path.split("?")[0]).split("/");
  const url = Object.keys(spec.paths)
    .filter(
      (k) =>
        spec.paths[k][method.toLowerCase()] &&
        k.split("/").length === parts.length &&
        k.split("/").every((u, i) => u.startsWith("{") || u === parts[i]),
    )
    .sort((a, b) => a.split("{").length - b.split("{").length)[0];
  assert(url, method + " " + path);
  const schema =
    spec.paths[url][method.toLowerCase()]?.requestBody?.content?.[
      "application/json"
    ].schema;
  if (body) verify(schema, JSON.parse(JSON.stringify(body)), url);
  paths.add(method + " " + url);
  return f.call(path, body, method);
}
const db = ledger(":memory:");
const setup = await initialize(call, db, { create: true });
const api = provider(call, setup);
for (const [i, wholesale] of [true, false, true, false].entries()) {
  let o = wholesale
    ? {
        id: "S1000",
        request: { account: "MOCK-R", date: "2027-02-01" },
        lines: [{ sku: "DEMO-LV-M", qty: 8.5, cents: 780 }],
        total: 6630,
      }
    : {
        id: "S1001",
        lines: [{ sku: "DEMO-FR-08", qty: 1, cents: 850 }],
        total: 850,
      };
  if (wholesale) {
    await api.draft(o, "" + i);
    await api.publish(o, "p" + i);
  } else await api.checkout(o, "" + i);
  await api.open(o);
  if (i < 2) await api.cancel(o);
  else {
    f.pay(f.orders[o.remote.order]);
    await api.status(o);
    await api.refund(o, "r" + i);
  }
}
db.close();
assert.equal(paths.size, 25);
console.log(
  "Square OpenAPI shape checks passed for",
  paths.size,
  "routes. No Sandbox transactions.",
);
