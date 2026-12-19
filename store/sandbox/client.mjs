import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve, relative, isAbsolute } from "node:path";

export const directory = join(
  process.platform === "win32"
    ? process.env.LOCALAPPDATA
    : join(homedir(), ".local", "share"),
  "AegirsNet",
);
const secret = join(directory, "sandbox.dpapi");
export function privateFile(name) {
  const rel = relative(resolve("."), directory);
  if (!isAbsolute(rel) && !rel.startsWith(".."))
    throw Error("Choose private storage outside the repository.");
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  return join(directory, name);
}

export function credential() {
  if (process.env.SQUARE_SANDBOX_ACCESS_TOKEN)
    return process.env.SQUARE_SANDBOX_ACCESS_TOKEN.trim();
  if (process.platform !== "win32" || !existsSync(secret)) return "";
  try {
    // Never put the token in argv, shell history, source, error messages or browser state.
    return execFileSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        `$env:PSModulePath="$PSHOME\\Modules";$s=ConvertTo-SecureString ([IO.File]::ReadAllText((Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'AegirsNet\\sandbox.dpapi')));try{[Console]::Write(([System.Net.NetworkCredential]::new('',$s)).Password)}finally{$s.Dispose()}`,
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
  } catch {
    throw Error(
      "Could not unlock Sandbox credentials. Run npm run square:setup again.",
    );
  }
}
export class SquareError extends Error {
  constructor(status, code) {
    const safe = /^[A-Z_0-9]{1,70}$/.test(code) ? code : "REQUEST_FAILED";
    super(`Square Sandbox HTTP ${status} · ${safe}`);
    this.code = safe;
    this.status = status;
  }
}
export function sandboxClient(token) {
  if (!token || !/^[\x21-\x7e]+$/.test(token))
    throw Error("Sandbox token required. Run npm run square:setup.");
  return async function call(path, body, method = body ? "POST" : "GET") {
    if (!path.startsWith("/") || path.includes(".."))
      throw Error("Invalid Square request");
    const response = await fetch(
      "https://connect.squareupsandbox.com/v2" + path,
      {
        method,
        redirect: "error",
        signal: AbortSignal.timeout(20000),
        headers: {
          "Square-Version": "2026-12-16",
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: body && JSON.stringify(body),
      },
    );
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload || payload.errors?.length)
      throw new SquareError(response.status, payload?.errors?.[0]?.code);
    return payload;
  };
}
export async function seller(call) {
  const { locations } = await call("/locations");
  const loc = locations.find(
    (l) => l.status === "ACTIVE" && l.country === "US" && l.currency === "USD",
  );
  if (!loc?.id || !loc.merchant_id)
    throw Error(
      "Dedicated US Sandbox seller with an active USD location required.",
    );
  return {
    location: loc.id,
    merchant: loc.merchant_id,
    timezone: loc.timezone || "America/Los_Angeles",
  };
}
export function hostedLink(raw, invoice = false) {
  if (!raw) return;
  const url = new URL(raw);
  const hosts = invoice
    ? ["squareupsandbox.com"]
    : ["sandbox.square.link", "connect.squareupsandbox.com"];
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    !hosts.includes(url.hostname) ||
    (invoice && !url.pathname.startsWith("/pay-invoice/")) ||
    (url.hostname === "sandbox.square.link" &&
      !url.pathname.startsWith("/u/")) ||
    (url.hostname === "connect.squareupsandbox.com" &&
      !url.pathname.startsWith("/v2/online-checkout/"))
  )
    return;
  return url.href;
}
