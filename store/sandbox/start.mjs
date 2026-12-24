import { randomBytes } from "node:crypto";
import { pathToFileURL } from "node:url";
import { serve } from "../server.mjs";
import {
  credential,
  privateFile,
  sandboxClient,
  SquareError,
} from "./client.mjs";
import { ledger, initialize } from "./ledger.mjs";
import { service } from "./service.mjs";

export function sessions(service) {
  const keys = {
    buyer: randomBytes(32).toString("hex"),
    owner: randomBytes(32).toString("hex"),
  };
  return {
    keys,
    service,
    authenticate: (header) =>
      Object.keys(keys).find((role) => header === "Bearer " + keys[role]),
  };
}
async function main() {
  const token = credential();
  if (!token) {
    console.error(
      "Sandbox credential missing. Run npm run square:setup first. No service started.",
    );
    process.exitCode = 1;
    return;
  }
  const call = sandboxClient(token);
  const db = ledger(privateFile("sandbox.sqlite"));
  const create = process.argv.includes("--init");
  await initialize(call, db, { create, ach: process.argv.includes("--ach") });
  if (create) {
    db.close();
    console.log(
      "Sandbox catalog, inventory and synthetic accounts initialized.",
    );
    return;
  }
  const secure = sessions(service(call, db));
  const base = process.env.STORE_BASE || "/aegirs-net/";
  const server = serve(8200, base, secure);
  server.on("listening", () => {
    console.log(
      "Private links expire at restart. Open each role in a separate tab. Do not share or log these URLs.",
    );
    for (const [role, key] of Object.entries(secure.keys))
      console.log(role, "http://127.0.0.1:8200" + base + "shop/#key=" + key);
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((err) => {
    console.error(
      err instanceof SquareError
        ? err.message
        : err.name === "Error" && /^[a-z0-9 .:-]+$/i.test(err.message)
          ? err.message
          : "Sandbox startup failed. Verify setup and the US test seller.",
    );
    process.exitCode = 1;
  });
