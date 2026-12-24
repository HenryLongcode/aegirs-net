import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
function shape(row, names) {
  assert.deepEqual(
    Object.keys(row).sort(),
    names.split(" ").sort(),
    "Unexpected public fields",
  );
}

export function checkDate(value) {
  assert(
    /^\d{4}-\d\d-\d\d$/.test(value) &&
      new Date(value).toISOString().startsWith(value),
    "Use a real date YYYY-MM-DD",
  );
}
export function publicText(value) {
  assert(
    typeof value === "string" &&
      value.trim() &&
      !/[<>@\u0000-\u0008\u000b-\u001f°]/.test(value),
    "Use plain public text without contact details",
  );
  assert(
    !/\b(?:confidential|private|unpublished|embargoed|draft|gps|latitude|longitude|lat|lng|lon|utm)\b|(?:\d{1,3}\.\d{3,}\b)|(?:\d{1,3}\.\d+\s*[,/ ]\s*-?\d{1,3}\.\d+)|\b[NSWE]\s*\d{1,3}\s+\d{1,2}\b|(?:\d[\s().-]*){10,}/i.test(
      value,
    ),
    "Remove private material, locations or phone numbers",
  );
}
export function publicLink(value) {
  const url = new URL(value);
  const decoded = decodeURIComponent(value);
  assert(
    !/(?:maps\.google|google\.[^/]+\/maps|openstreetmap\.org|[?&](?:q|ll|location|coordinates|gps)=|\d{1,3}\.\d{3,}\s*[,/ ]\s*-?\d{1,3}\.\d+|°)/i.test(
      decoded.replace(/^https:\/\/doi\.org\/10\.\d+\//i, ""),
    ),
    "Remove precise map links",
  );
  assert(
    value.startsWith("https://") &&
      !url.username &&
      !url.password &&
      /^[\w.-]+\.[a-z]{2,}$/i.test(url.hostname) &&
      !/\b(?:token|key|auth|signature|access_token|sig|latitude|longitude|lat|lon|lng|email)=|@|[<>"]|(?<!\d)-?(?:[1-8]?\d|90)\.\d{4,}(?!\d)(?!\/)/i.test(
        decodeURIComponent(value),
      ),
    "Use a public HTTPS document without private parameters",
  );
  return value;
}
export function slug(s) {
  assert(
    /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(s) &&
      s.length <= 80 &&
      !["constructor", "prototype"].includes(s),
    "Use short lowercase hyphenated identifiers",
  );
}
export function cleanImage(bytes) {
  assert(
    bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP" &&
      bytes.readUInt32LE(4) + 8 === bytes.length &&
      bytes.length <= 600000,
    "Expected an optimized WebP",
  );
  let pixels = false,
    i = 12;
  while (i < bytes.length) {
    const tag = bytes.toString("ascii", i, i + 4),
      size = bytes.readUInt32LE(i + 4);
    assert(
      ["VP8 ", "VP8L", "VP8X", "ALPH"].includes(tag),
      "Remove all photo metadata",
    );
    if (["VP8 ", "VP8L"].includes(tag)) pixels = true;
    i += 8 + size + (size % 2);
  }
  assert(pixels && i === bytes.length);
  return (
    "photo-" +
    createHash("sha256").update(bytes).digest("hex").slice(0, 20) +
    ".webp"
  );
}
export function validatePublic(read) {
  for (const key of [
    "reports",
    "photos",
    "research",
    "occurrences",
    "samples",
    "timeline",
    "observations",
    "regulations",
  ]) {
    function visit(value) {
      if (typeof value === "string") {
        if (value.startsWith("https://")) publicLink(value);
        else if (!/^(?:gbif-\d+|WAC [\d-]+\(2\)\(a\))$/.test(value))
          publicText(value);
      } else if (value && typeof value === "object")
        for (const child of Object.values(value)) visit(child);
    }
    if (key === "observations")
      for (const row of read(key)) shape(row, "area date summary limitations");
    if (key === "regulations")
      for (const row of read(key))
        shape(row, "id date name citation kind summary url");
    visit(read(key));
  }
  for (const [key, p] of Object.entries(read("photos"))) {
    if (!p) continue;
    shape(
      p,
      "width height file alt caption credit license date species source",
    );
    slug(key);
    for (const s of [p.alt, p.caption, p.credit, p.license, p.species])
      publicText(s);
    assert(
      [p.width, p.height].every(
        (n) => Number.isInteger(n) && n > 0 && n <= 1600,
      ),
    );
    if (p.date) checkDate(p.date);
    if (p.source) publicLink(p.source);
    if (["signal", "virile"].includes(key))
      assert.equal(
        p.species,
        key === "signal" ? "Pacifastacus leniusculus" : "Faxonius virilis",
        "Confirm the species for this photo slot",
      );
    assert(/^photo-[a-f0-9]{20}\.webp$/.test(p.file));
    assert.equal(cleanImage(readFileSync("assets/" + p.file)), p.file);
  }
  for (const product of read("products")) {
    const seen = new Set();
    for (const u of product.updates || []) {
      shape(u, "date text");
      checkDate(u.date);
      publicText(u.text);
      assert(!seen.has(u.date), "Use one product update per day");
      seen.add(u.date);
    }
  }
}
export function journal(reports, photos, { esc, link, photo, journeyLink = "" }) {
  const pages = {},
    log = [];
  const ordered = reports.toSorted((a, b) => b.date.localeCompare(a.date));
  for (const [i, r] of ordered.entries()) {
    shape(r, "slug date type title text summary sources gallery");
    slug(r.slug);
    checkDate(r.date);
    for (const v of [r.title, r.type, r.text, r.summary]) publicText(v);
    const path = "reports/" + r.slug;
    assert(!pages[path], "Duplicate report slug");
    const stamp =
      "<small>" +
      esc(r.type) +
      ' · <time datetime="' +
      r.date +
      '">' +
      new Date(r.date).toLocaleDateString("en-US", {
        dateStyle: "long",
        timeZone: "UTC",
      }) +
      "</time></small>";
    const sources = r.sources
      .map((citation) => {
        shape(citation, "label url");
        const { label, url } = citation;
        publicText(label);
        return (
          '<li><a href="' +
          esc(publicLink(url)) +
          '">' +
          esc(label) +
          "</a></li>"
        );
      })
      .join("");
    const gallery = r.gallery
      .map((key) => {
        slug(key);
        assert(Object.hasOwn(photos, key) && photos[key], "Unknown photograph");
        return photo(photos[key]);
      })
      .join("");
    const content = r.text
      .split(/\n\s*\n/)
      .map((p) => "<p>" + esc(p) + "</p>")
      .join("");
    const neighbor = (n, label) =>
      ordered[n]
        ? link("reports/" + ordered[n].slug, label + " · " + ordered[n].title)
        : "";
    pages[path] = [
      esc(r.title),
      esc(r.summary),
      '<article class="entry">' +
        stamp +
        content +
        (gallery ? '<div class="gallery">' + gallery + "</div>" : "") +
        (sources ? "<h2>Sources</h2><ul>" + sources + "</ul>" : "") +
        "</article>" +
        '<div role="navigation" class="neighbors" aria-label="Report navigation">' +
        (r.slug === "commercial-proposal" ? journeyLink : "") +
        link("reports", "All field reports") +
        neighbor(
          i - 1,
          ordered[i - 1]?.date === r.date ? "Previous report" : "Newer report",
        ) +
        neighbor(
          i + 1,
          ordered[i + 1]?.date === r.date ? "Next report" : "Older report",
        ) +
        "</div>",
    ];
    log.push(
      '<article class="dispatch">' +
        stamp +
        "<h3>" +
        link(path, r.title, "headline") +
        "</h3><p>" +
        esc(r.summary) +
        "</p></article>",
    );
  }
  return { pages, log: log.join(""), latest: ordered[0] };
}
