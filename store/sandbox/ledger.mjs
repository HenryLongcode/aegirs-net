import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { variants } from "../fixtures.mjs";
import {
  provision,
  verifyCatalog,
  inventory,
  initial,
  check,
} from "./catalog.mjs";
import { preflight, seller } from "./client.mjs";

// Small, single-workstation test ledger. Each insert is an atomic recovery checkpoint.
// A stale process cannot replace a newer revision, even with two connections.
export function ledger(filename) {
  const db = new DatabaseSync(filename);
  db.exec(
    "PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS revisions (id INTEGER PRIMARY KEY, snapshot TEXT NOT NULL)",
  );
  const latest = db.prepare(
    "SELECT snapshot FROM revisions ORDER BY id DESC LIMIT 1",
  );
  const insert = db.prepare("INSERT INTO revisions (id,snapshot) VALUES (?,?)");
  return {
    load: () => JSON.parse(latest.get()?.snapshot ?? "null"),
    save(state) {
      const revision = state.revision + 1;
      insert.run(revision, JSON.stringify({ ...state, revision }));
      state.revision = revision;
    },
    close: () => db.close(),
  };
}

export async function initialize(
  call,
  db,
  { create = false, ach = false } = {},
) {
  const identity = create ? await preflight(call) : await seller(call);
  let state = db.load();
  if (!state) {
    check(
      create,
      "Run npm run square:init once to seed this isolated Sandbox.",
    );
    state = {
      revision: 0,
      setup: { ...identity, seed: randomUUID(), ach },
      orders: [],
      lots: Object.fromEntries(
        variants.map((v) => [v.sku, structuredClone(v.lots)]),
      ),
    };
    db.save(state);
  }
  const { setup } = state;
  check(
    setup.location === identity.location &&
      setup.merchant === identity.merchant,
    "Sandbox seller changed. Refusing to reuse this ledger.",
  );
  if (!setup.ready) {
    check(create, "Incomplete Sandbox setup. Resume npm run square:init.");
    await provision(call, setup, () => db.save(state));
    await verifyCatalog(call, setup);
    const actual = await inventory(call, setup);
    check(
      variants.every((v) => initial(v) === actual[v.sku]),
      "Initial counts do not match yet. Recheck setup without resetting stock.",
    );
    setup.ready = true;
    db.save(state);
  }
  return setup;
}
