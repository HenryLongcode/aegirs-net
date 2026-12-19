// Reopen the on-disk application ledger at the point where losing a hold could
// allow a second sale. The caller supplies the transport and an isolated ledger.
import { service } from "./service.mjs";
import { initialize, ledger } from "./ledger.mjs";
import { check } from "./catalog.mjs";
import { provider } from "./provider.mjs";
import { tomorrow } from "../domain.mjs";

export async function verifyHandoff(call, file, wholesale) {
  const sku = wholesale ? "DEMO-LV-M" : "DEMO-FR-08";
  const qty = wholesale ? 5.5 : 1;
  const lines = [{ sku, qty }];
  let db = ledger(file);
  let app = service(call, db);
  async function restart() {
    db.close();
    db = ledger(file);
    await initialize(call, db);
    app = service(call, db);
  }
  async function run(role, action, extra = {}) {
    const { revision } = db.load();
    return app.run({ revision, action, ...extra }, role);
  }
  try {
    await initialize(call, db);
    const before = (await app.read("owner")).balances[sku];
    check(before.difference === 0 && before.held === 0);
    const { id } = wholesale
      ? await run("buyer", "request", {
          lines,
          date: tomorrow(),
          account: "MOCK-R",
          schedule: "One time",
          method: "Local pickup",
        })
      : await run("buyer", "checkout", { lines });
    if (wholesale) {
      await run("owner", "quote", { id });
      await run("buyer", "accept", { id });
      await run("owner", "approve", { id });
      await run("owner", "publish", { id });
    }
    try {
      const saved = db.load().orders.find((o) => o.id === id);
      check(saved.total === (wholesale ? 4290 : 850));
      await restart();
      const owner = await app.read("owner");
      const order = owner.orders.find((o) => o.id === id);
      const held = owner.balances[sku];
      check(
        order?.state === "Awaiting payment" &&
          order.stock === "Held" &&
          order.allocations.reduce((n, a) => n + a.qty, 0) === qty &&
          held.held === qty &&
          held.available === before.available - qty &&
          held.difference === 0,
      );
      const current = db.load().orders.find((o) => o.id === id);
      check(
        current.remote.order === saved.remote.order &&
          current.remote.invoice === saved.remote.invoice &&
          current.remote.link === saved.remote.link,
      );
      const { url } = await app.open(id, "buyer");
      check(url, "No valid Sandbox payment link after restart.");
    } finally {
      await run("owner", "cancel", { id });
    }
    await restart();
    const { orders, setup } = db.load();
    const cancelled = orders.find((o) => o.id === id);
    check(cancelled.state === "Cancelled" && cancelled.stock === "Released");
    check((await provider(call, setup).status(cancelled)) === "Cancelled");
    const after = (await app.read("owner")).balances[sku];
    check(
      after.held === 0 &&
        after.available === before.available &&
        after.difference === 0,
    );
  } finally {
    db.close();
  }
}
