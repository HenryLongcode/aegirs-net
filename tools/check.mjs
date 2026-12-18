// Optional pre-commit check for routine content-only updates.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { cleanImage } from "../content.mjs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const names = git("diff", "--cached", "--name-only", "--no-renames", "-z")
  .split("\0")
  .filter(Boolean);
assert(names.length, "Stage only the public files you reviewed first");
assert(
  !git("diff", "--name-only", "--", "assets", "data"),
  "Review all unstaged asset or data edits first",
);
const photos = Object.values(
  JSON.parse(readFileSync("data/photos.json", "utf8")),
).filter(Boolean);
for (const name of names) {
  if (
    /^data\/(reports|photos|research|products|timeline|samples|business|inquiries)\.json$/.test(
      name,
    )
  ) {
    JSON.parse(readFileSync(name, "utf8"));
  } else {
    assert(
      /^assets\/photo-[a-f0-9]{20}\.webp$/.test(name),
      "Unexpected file for an owner content update",
    );
    const file = cleanImage(readFileSync(name));
    assert(
      name === "assets/" + file && photos.some((p) => p.file === file),
      "Only stage registered, stripped photos",
    );
  }
}
execFileSync(process.execPath, ["build.mjs"], { stdio: "inherit" });
console.log(
  "Content paths and build passed. Read git diff --cached and visually inspect every image before committing.",
);
