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
// A local build can read an untracked photo that Pages would never receive.
const trackedAssets = new Set(
  git("ls-files", "--cached", "-z", "--", "assets").split("\0"),
);
for (const photo of photos) {
  assert(
    trackedAssets.has("assets/" + photo.file),
    "Stage the reviewed image with its photo record: " + photo.file,
  );
}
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
