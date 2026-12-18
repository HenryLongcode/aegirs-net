import assert from "node:assert/strict";
import {
  readFileSync as read,
  writeFileSync as write,
  cpSync,
  existsSync,
  realpathSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  readdirSync,
} from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { slug, publicText, publicLink, checkDate } from "../content.mjs";

const root = realpathSync(path.resolve(import.meta.dirname, ".."));
process.chdir(root);
const [action, folder, approval] = process.argv.slice(2);
const usage =
  'Use npm run owner -- init|review|apply "outside-folder" [review-code]';
const templates = "tools/templates";
const names = [
  "photos",
  "reports",
  "samples",
  "measurements",
  "research",
  "products",
  "timeline",
];

function outside(dir) {
  const rel = path.relative(root, dir);
  assert(
    rel.startsWith(".." + path.sep) || rel === ".." || path.isAbsolute(rel),
    "Keep your batch outside the checkout",
  );
}
function local(dir, name) {
  assert(
    name === path.basename(name) && !/[\\/:]/.test(name),
    "Use a plain filename",
  );
  const file = path.join(dir, name);
  assert(
    lstatSync(file).isFile() && path.dirname(realpathSync(file)) === dir,
    "Expected a regular local file",
  );
  return file;
}

// Strict UTF-8 CSV, including escaped quotes and embedded newlines.
function csv(file) {
  let text = new TextDecoder("utf-8", { fatal: true })
    .decode(read(file))
    .replace(/\r\n?/g, "\n");
  if (!text.endsWith("\n")) text += "\n";
  const rows = [];
  let row = [],
    value = "",
    quoted = false,
    closed = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') value += ch;
      else if (text[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        closed = true;
        quoted = false;
      }
    } else if (ch === "," || ch === "\n") {
      row.push(value.trim());
      value = "";
      closed = false;
      if (ch === "\n") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else {
      assert(!closed, "Unexpected character after closing quote");
      if (ch === '"') {
        assert(!value, "Unexpected quote");
        quoted = true;
      } else value += ch;
    }
  }
  assert(!quoted, "Unclosed quote");
  return rows;
}
function parts(value) {
  if (!value) return [];
  const items = value.split("|").map((s) => s.trim());
  assert(items.every(Boolean), "Empty list item");
  return items;
}
function number(value) {
  assert(
    /^-?\d+(?:\.\d+)?$/.test(value) && Number.isFinite(Number(value)),
    "Expected decimal number",
  );
  return Number(value);
}
async function importBatch(dir) {
  const changes = new Map(),
    datasets = new Map();
  const load = (k) => {
    if (!datasets.has(k))
      datasets.set(k, JSON.parse(read("data/" + k + ".json")));
    return datasets.get(k);
  };
  for (const name of readdirSync(dir).filter((n) => /\.csv$/i.test(n)))
    assert(
      names.includes(name.slice(0, -4)) && name.endsWith(".csv"),
      "Unexpected CSV name",
    );
  for (const key of names) {
    const file = key + ".csv";
    if (!existsSync(path.join(dir, file))) continue;
    const [header, ...rows] = csv(local(dir, file));
    assert(
      header?.join(",") === read(templates + "/" + file, "utf8").trim() &&
        header.every((h) => !h.includes(",")),
      "Keep the exact template headings in " + file,
    );
    if (!rows.length) continue;
    const data = load(key === "measurements" ? "samples" : key);
    for (const [index, values] of rows.entries()) {
      try {
        assert(values.length === header.length, "Wrong column count");
        const { release, ...r } = Object.fromEntries(
          header.map((h, i) => [h, values[i]]),
        );
        assert(
          release === "PUBLIC",
          "Only reviewed public rows may be imported",
        );
        if (r.date) checkDate(r.date);
        for (const value of Object.values(r))
          assert(!/^[=+@]/.test(value), "Use literal text instead of formulas");
        if (r.slug) slug(r.slug);
        if (key === "reports") {
          const { sourceLabels, sourceURLs, gallery, ...report } = r;
          const labels = parts(sourceLabels),
            urls = parts(sourceURLs);
          assert(
            labels.length === urls.length,
            "Pair each citation label with a URL",
          );
          data.push({
            ...report,
            gallery: parts(gallery),
            sources: urls.map((url, i) => ({
              label: labels[i],
              url: publicLink(url),
            })),
          });
        } else if (key === "samples") {
          for (const field of [
            "traps",
            "soakHours",
            "temperatureC",
            "virile",
            "signal",
            "uncertain",
          ])
            r[field] = number(r[field]);
          data.push({ ...r, individuals: [] });
        } else if (key === "measurements") {
          const { sampleId, ...m } = r;
          const sample = data.find((x) => x.id === sampleId);
          assert(sample, "Unknown sample ID");
          for (const field of ["carapaceMm", "totalMm"])
            m[field] = m[field] ? number(m[field]) : null;
          sample.individuals.push(m);
        } else if (key === "research") {
          publicLink(r.url);
          assert(
            [
              "Field study",
              "Genus only",
              "Context only",
              "Voucher",
              "Sighting",
            ].includes(r.quality),
            "Unknown evidence category",
          );
          assert(
            !data.some((s) => s.url === r.url && s.title === r.title),
            "Duplicate source",
          );
          for (const k of ["published", "sampled", "effort", "counts"])
            if (!r[k]) r[k] = null;
          if (r.sampled) {
            assert(
              /^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-\d\d)?|[–-]\d{4})?$/.test(
                r.sampled,
              ),
              "Use a year, month, date or year range",
            );
            if (r.sampled.length === 10) checkDate(r.sampled);
            if (r.sampled.length === 9)
              assert(
                r.sampled.slice(0, 4) <= r.sampled.slice(5),
                "Reversed year range",
              );
          }
          data.push({
            ...r,
            taxa: parts(r.taxa),
            waters: parts(r.waters),
            place: null,
          });
        } else if (key === "timeline") {
          assert(r.verified === "YES", "Confirm the public record");
          data.push({ ...r, source: publicLink(r.source), verified: true });
        } else if (key === "products") {
          const product = data.find((p) => p.slug === r.slug);
          assert(product, "Unknown product slug");
          publicText(r.text);
          (product.updates ??= []).push({ date: r.date, text: r.text });
        } else if (key === "photos") {
          const { original, key: slot, ...metadata } = r;
          slug(slot);
          assert(
            !data[slot],
            "Choose a new photo key or explicitly retire the previous photo first",
          );
          assert(
            /\.(jpe?g|png|webp)$/i.test(original),
            "Expected a JPEG, PNG or WebP photograph",
          );
          if (slot.startsWith("product-"))
            assert(
              JSON.parse(read("data/products.json")).some(
                (p) => "product-" + p.slug === slot,
              ),
              "Unknown product",
            );
          const { optimize } = await import("./photo.mjs");
          const { bytes, ...image } = await optimize(local(dir, original));
          if (!metadata.date) metadata.date = null;
          if (!metadata.source) metadata.source = null;
          data[slot] = { ...image, ...metadata };
          changes.set("assets/" + image.file, bytes);
        }
      } catch (err) {
        throw Error(file + " record " + (index + 1) + " — " + err.message);
      }
    }
    console.log(key, rows.length);
  }
  assert(datasets.size, "No submitted rows");
  for (const [key, data] of datasets)
    changes.set(
      "data/" + key + ".json",
      Buffer.from(JSON.stringify(data, null, 2) + "\n"),
    );
  return changes;
}

async function run() {
  assert(["init", "review", "apply"].includes(action) && folder, usage);
  if (action === "init") {
    const dest = path.resolve(folder);
    outside(dest);
    outside(path.join(realpathSync(path.dirname(dest)), path.basename(dest)));
    mkdirSync(dest);
    for (const k of names)
      cpSync(templates + "/" + k + ".csv", path.join(dest, k + ".csv"));
    console.log(
      "Created blank CSV templates. Keep originals and working notes outside Git.",
    );
    return;
  }
  const dir = realpathSync(folder);
  outside(dir);
  const changes = await importBatch(dir);
  const scratch = mkdtempSync(path.join(tmpdir(), "aegir-review-"));
  try {
    for (const name of [
      "assets",
      "data",
      ...readdirSync(".").filter((n) => n.endsWith(".mjs")),
    ])
      cpSync(name, path.join(scratch, name), { recursive: true });
    const digest = createHash("sha256");
    for (const [file, bytes] of changes) {
      write(path.join(scratch, file), bytes);
      digest.update(file).update(bytes);
    }
    execFileSync(process.execPath, ["build.mjs"], {
      cwd: scratch,
      stdio: "inherit",
    });
    const code = digest.digest("hex").slice(0, 16);
    if (action === "review") {
      const review = mkdtempSync(path.join(dir, "review-"));
      for (const file of changes.keys())
        cpSync(path.join(scratch, file), path.join(review, file));
      console.log("Check these proposed public files:", review);
      console.log(
        "After reviewing, run npm run owner -- apply",
        JSON.stringify(dir).replaceAll("\\\\", "\\"),
        code,
      );
      return;
    }
    assert(
      approval === code,
      "Review this exact batch first. The inputs or destination may have changed.",
    );
    const backups = new Map();
    try {
      for (const [file, bytes] of changes) {
        const previous = existsSync(file) ? read(file) : null;
        if (previous?.equals(bytes)) continue;
        backups.set(file, previous);
        write(file, bytes);
      }
    } catch (e) {
      for (const [file, previous] of backups)
        if (previous) write(file, previous);
        else rmSync(file, { force: true });
      throw e;
    }
    console.log(
      "Updated locally. Inspect git diff and run npm test before publishing.",
    );
  } finally {
    if (
      path.dirname(scratch) === path.resolve(tmpdir()) &&
      path.basename(scratch).startsWith("aegir-review-")
    )
      rmSync(scratch, { recursive: true, force: true });
  }
}
run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
