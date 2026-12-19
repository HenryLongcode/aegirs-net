import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { base } from "./build.mjs";
export const server = createServer((req, res) => {
  const path = req.url.split("?")[0];
  const file = ("dist/" + path.slice(base.length)).replace(
    /\/$/,
    "/index.html",
  );
  if (
    !path.startsWith(base) ||
    path.includes("\\") ||
    file.includes("..") ||
    !existsSync(file) ||
    !statSync(file).isFile()
  ) {
    res.writeHead(404, { "Content-Type": "text/html" });
    return res.end(readFileSync("dist/404.html"));
  }
  res.setHeader(
    "Content-Type",
    {
      html: "text/html",
      css: "text/css",
      js: "application/javascript",
      svg: "image/svg+xml",
      webp: "image/webp",
      woff2: "font/woff2",
    }[file.split(".").pop()] || "text/plain",
  );
  res.end(readFileSync(file));
}).listen(8000, "127.0.0.1");
console.log("Preview http://127.0.0.1:8000" + base);
