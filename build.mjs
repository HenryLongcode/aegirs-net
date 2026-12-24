import { catchChart } from "./hanford.mjs";
import { safety } from "./safety.mjs";
import { journal, validatePublic } from "./content.mjs";
import { catalog, warning } from "./catalog.mjs";
import { archive } from "./archive.mjs";
import { guide, ecology, cite, signalPhoto } from "./guide.mjs";
import { evidence } from "./evidence.mjs";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  cpSync,
  existsSync,
  readdirSync,
  rmSync,
} from "node:fs";
const read = (key) => JSON.parse(readFileSync("data/" + key + ".json", "utf8"));
const biz = read("business"),
  products = read("products"),
  reports = read("reports");
const photos = read("photos");
validatePublic(read);
const url = new URL(process.env.SITE_URL || biz.url);
if (!url.pathname.endsWith("/")) url.pathname += "/";
export const base = url.pathname;
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const name = esc(biz.name);
const nav = {
  "": "Home",
  story: "Our Story",
  fishery: "The Fishery",
  products: "Products",
  science: "Science",
  identification: "Field Guide",
  research: "Research",
  reports: "Field Reports",
  wholesale: "Wholesale",
  contact: "Contact",
};
const path = (k) => base + (k ? k + "/" : "");
const link = (k, label = nav[k], cls = "more") =>
  `<a class="${cls}" href="${path(k)}">${esc(label)}</a>`;
const wordmark = name.replace(/ Crawfish Company$/, " <b>Crawfish Company</b>");
const logo = `<a class="brand" href="${base}"><img width="68" height="68" src="${base}assets/mark.svg" alt=""><span>${wordmark}</span></a>`;
function photo(p) {
  if (!p) return "";
  if (
    !/^[\w-]+\.(webp|jpg|png)$/.test(p.file) ||
    !existsSync("assets/" + p.file) ||
    !p.alt
  )
    throw Error("Check photo file and alt text");
  return `<figure class="photo"><img loading="lazy" src="${base}assets/${p.file}" alt="${esc(p.alt)}" width="${Number(p.width)}" height="${Number(p.height)}"><figcaption>Photograph · ${caption(p)}</figcaption></figure>`;
}
const caption = (p) =>
  [p.caption, p.date, p.species, p.credit, p.license]
    .filter(Boolean)
    .map(esc)
    .join(" · ") +
  (p.source ? ' · <a href="' + esc(p.source) + '">Source</a>' : "");
const trade = catalog(products, read("inquiries"), {
  base,
  esc,
  link,
  photo,
  photos,
  name,
  email: biz.email,
});
const journeyLink = `<a class="more" href="${base}reports/#timeline">Making a fishery possible</a>`;
const {
  pages: articles,
  log,
  latest,
} = journal(reports, photos, { esc, link, photo, journeyLink });
const wdfw =
  '<a href="https://wdfw.wa.gov/fishing/basics/crayfish">Washington Department of Fish &amp; Wildlife crayfish guide</a>';
const hero = photos.banner;
const riverCredit = hero
  ? '<span class="location">Field photograph · Credits below</span>'
  : '<span class="location">Lake Wallula · AI illustration</span>';
const home = `<section class="hero"><div class="wrap">
<small>Wholesale crawfish &nbsp; / &nbsp; Washington</small>
<h1>A proposed fishery <span>at Lake Wallula.</span></h1>
<p>${name} is exploring wholesale supply of live virile crayfish from the Columbia River. We want to test whether sales to restaurants could help pay for sustained removal of this invasive species. No crayfish are available for sale.</p>
<div class="buttons">${link("products", "Explore Products", "btn arrow")}${link("fishery", "The Fishery", "btn outline")}</div>
${riverCredit}</div></section>
${catchChart(link)}
${trade.strip}
<section class="mission"><div class="wrap split"><div>
<small>Lake Wallula · Founder observations</small><h2>What prompted the fishery</h2>
<p>In parts of the Lake Wallula basin, our founder saw catches dominated by invasive virile crayfish (<i>Faxonius virilis</i>). In some catches, native signal crayfish were hard to find.</p>
<p>The two species may compete for food and shelter where they overlap. To understand how native crayfish are faring, we need to look beyond individual catches. ${cite("impacts")}</p>
${link("science", "Conservation & science")}</div>${photo(photos.virile) || signalPhoto(base)}</div></section>
<section class="dark"><div class="wrap split"><div><small>The proposed fishery</small>
<h2>What we would land</h2>
<p>We’re exploring wholesale supply of whole live virile crayfish to restaurants, distributors and specialty seafood retailers. We would accept a shrinking supply if removal reduces local numbers. We won’t stock or farm virile crayfish to fill an order.</p>
${link("story", "Our story")} &nbsp; ${link("food-safety", "Food safety & quality")}</div>
<div class="partners"><h3>Work with us</h3><p>We’d like to hear what matters to chefs, seafood distributors and specialty seafood retailers. ${warning}</p>${link("wholesale", "Wholesale partnerships")}</div></div></section>
<section class="wrap block"><small>Latest field report</small><h2>${esc(latest.title)}</h2>${link("reports/" + latest.slug, "Read the report")} &nbsp; ${link("reports", "All field reports")} &nbsp; ${journeyLink}</section>`;
const researchPages = archive({ read, base, esc, link, name });
const pages = {
  ...researchPages,
  ...articles,
  ...guide(base),
  "": [
    "Wholesale Crawfish at Lake Wallula",
    "A proposed wholesale fishery for invasive virile crayfish at Lake Wallula in southeastern Washington. No sales or orders are available.",
    home,
  ],
  story: [
    "Our Story",
    "In southeastern Washington, our founder kept seeing the same species come up in the traps.",
    `
<h2>Two crayfish, one river</h2>
<p>In parts of the Lake Wallula basin, invasive virile crayfish dominated the catches our founder observed. Native signal crayfish were comparatively uncommon in some of those catches.</p>
${photo(photos.river)}
<p>What could a trap tell us about the rest of the river? A catch depends on where the trap sits, how long it fishes and which animals enter it. Those observations raised a question about native crayfish that a few catches alone couldn’t answer.</p>
<h2>From the lab to Lake Wallula</h2>
<p>Our founder’s professional background spans biochemistry, chemistry and biological research. That training shapes how we plan to study the fishery. We want to record the effort behind every catch, including the traps that come up empty, and track each species separately.</p>
<p>If fewer virile crayfish turn up in a trap, we still need to ask what happened to the native signals. That’s why our proposed monitoring includes both species.</p>
<h2>An incentive to keep pulling traps</h2>
<p>Pulling, sorting and checking traps takes time. ${name} began with the idea that a market for the invasive catch could help pay for that work. We’re exploring whether restaurants and seafood businesses could help support targeted removal by buying whole live virile crayfish.</p>
<h2>From Aegir’s Net to ${name}</h2>
<p>The idea took shape in October 2024. We originally registered the business as Aegir’s Net. In 2025 we put the business on hold while seeking a change in how Washington regulates virile crayfish.</p>
<p>We later adopted ${name} as our public brand. The proposed fishery still depends on permission to harvest, handle, move and sell the catch.</p>
${journeyLink}`,
  ],
  fishery: [
    "The Fishery",
    "Lake Wallula, the Columbia River reservoir behind McNary Dam, is the focus of our proposed fishery.",
    `
 <h2>Working the shoreline</h2><p>Rocky banks, open water and sheltered margins offer different places to look for crayfish. We propose comparing sites by habitat and season, keeping trap type and time in the water consistent.</p>
 ${photo(photos.traps)}
 <h2>At the trap</h2><p>If authorized, we plan to use marked, retrievable baited pots. Each lift would get its own record, including empty traps, unintended catches and damaged gear. We would check species before counting any animal toward the target catch.</p>
 ${photo(photos.fieldwork)}
 <h2>When identification is uncertain</h2><p>${link("identification", "Compare crayfish species")}</p><p>Keep uncertain sightings separate in the log and seek expert review of photographs. Never move live crayfish between waters. Consult the ${wdfw} for identification resources and current rules. Recreational guidance does not authorize commercial activity.</p>${journeyLink}`,
  ],
  ...trade.pages,
  "food-safety": safety(link, esc, name),
  science: [
    "The case for harvesting",
    "What the Hanford survey tells us about the invasion and why we want to test targeted removal at Lake Wallula.",
    photo(photos.signal) + ecology(base, link),
  ],
  reports: [
    "Field Reports",
    "Follow the rulemaking petition, monitoring plans and field notes for our proposed Lake Wallula fishery.",
    evidence(
      read("samples"),
      read("timeline"),
      read("observations"),
      base,
      name,
    ) +
      photo(photos.catch) +
      log,
  ],
  contact: [
    "Contact",
    esc(biz.region) +
      " · Questions about the project, research and wholesale partnerships are welcome.",
    `
 <h2>Prepare an inquiry</h2><p>${warning}</p>
 <label for="topic">Topic</label><select id="topic"><option value="general" data-prompt="Ask about the project or request public information. Please omit private details.">General inquiry</option>${trade.options}<option value="research" data-prompt="Share a public citation, identification question or proposed collaboration. Please omit unpublished results and precise locations.">Scientific and conservation inquiry</option><option value="field" data-prompt="Describe only the general waterbody, date and identification uncertainty. Please omit exact locations.">Field observation</option></select>
 <p id="prompt"></p><p id="local">We’re not receiving messages for this topic yet. You can copy your draft for later. Nothing is sent or stored by this site.</p>
 <a hidden id="email" data-default="${esc(biz.email)}"></a>
 <label for="note">Message</label><textarea id="note" aria-describedby="prompt" rows="5"></textarea><button class="btn" id="copy">Copy draft</button><p role="status" id="status"></p>`,
  ],
  404: [
    "Page not found",
    "This address doesn’t lead to a page on our site.",
    link("", "Return home"),
  ],
};
mkdirSync("dist", { recursive: true });
const publicFiles = new Set([
  "archive.css",
  "archive.js",
  "barlow.txt",
  "basin.svg",
  "reach.svg",
  "study.css",
  "body.woff2",
  "display.woff2",
  "mark.svg",
  "canyon.svg",
  "journey.css",
  "river.webp",
  "signal-dorsal.webp",
  "signal-claws.webp",
  "site.css",
  "site.js",
  "source.txt",
  "virile.webp",
  "virile-dorsal.webp",
  ...products.flatMap((p) => [p.media.file, p.packaging?.file].filter(Boolean)),
  ...Object.values(photos)
    .filter(Boolean)
    .map((p) => p.file),
]);
mkdirSync("dist/assets", { recursive: true });
// Do not serve retired product pages or their photos after a local rebuild.
if (existsSync("dist/products")) {
  for (const entry of readdirSync("dist/products", { withFileTypes: true })) {
    const key = "products/" + entry.name;
    if (entry.isDirectory() && !Object.hasOwn(pages, key))
      rmSync("dist/" + key + "/index.html", { force: true });
  }
}
for (const file of readdirSync("dist/assets"))
  if (file.endsWith(".webp") && !publicFiles.has(file))
    rmSync("dist/assets/" + file);
for (const file of publicFiles) cpSync("assets/" + file, "dist/assets/" + file);
for (const [key, [title, desc, body]] of Object.entries(pages)) {
  const isGuide = key.startsWith("identification");
  const isReports = key === "reports";
  const hasBanner =
    !isGuide &&
    !isReports &&
    !Object.hasOwn(trade.pages, key) &&
    !Object.hasOwn(researchPages, key);
  let content = body;
  if (isGuide || isReports) {
    const label = isReports
      ? "Columbia River basin"
      : `<a href="${path("science")}">Conservation &amp; Science</a> <span aria-hidden="true">/</span> Field guide`;
    content = `<section class="guide-head"><div class="wrap"><small>${label}</small><h1>${title}</h1><p>${desc}</p></div></section><div class="wrap ${isReports ? "reading reports" : "guide"}">${body}</div>`;
  } else if (key && hasBanner) {
    content = `<section class="hero inner"><div class="wrap"><small>${name}</small><h1>${title}</h1><p>${desc}</p>${riverCredit}</div></section><div class="wrap block reading">${body}</div>`;
  }
  const canonical = url.origin + path(key);
  const shareImage =
    key === "identification/signal"
      ? "signal-claws.webp"
      : isGuide || isReports
        ? "virile-dorsal.webp"
        : key === "wholesale" ||
            key === "products" ||
            key.startsWith("products/")
          ? "virile.webp"
          : hero?.file || "river.webp";
  const dir = "dist/" + (key && key !== "404" ? key + "/" : "");
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    dir + (key === "404" ? "404" : "index") + ".html",
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | ${name}</title><meta name="description" content="${desc}">
${key === "404" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:site_name" content="${name}"><meta property="og:title" content="${title} | ${name}"><meta property="og:type" content="${articles[key] ? "article" : "website"}"><meta property="og:url" content="${canonical}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${url}assets/${shareImage}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}assets/mark.svg"><link rel="stylesheet" href="${base}assets/site.css">${["", "research", "science", "food-safety"].includes(key) ? `<link rel="stylesheet" href="${base}assets/study.css">` : ""}${isReports ? `<link rel="stylesheet" href="${base}assets/journey.css">` : ""}<script defer src="${base}assets/site.js"></script>${Object.hasOwn(researchPages, key) ? `<link rel="stylesheet" href="${base}assets/archive.css">` : ""}</head>
<body${hero ? ` style="--banner:url(${base}assets/${hero.file})"` : ""}><a class="skip" href="#main">Skip to content</a><header><div class="wrap bar">${logo}<button aria-controls="nav" aria-expanded="false" id="menu">Menu</button>
<nav id="nav" aria-label="Main">${Object.entries(nav)
      .map(
        ([k, n]) =>
          `<a href="${path(k)}" ${k === key ? 'aria-current="page"' : k && key.startsWith(k + "/") ? 'aria-current="true"' : ""}>${esc(n)}</a>`,
      )
      .join("")}</nav></div></header>
<main id="main">${content}</main>
<footer><div class="wrap">
<div class="foot-row">${logo}<div class="foot-links">${link("identification", "Crayfish identification", "foot-link")}${link("food-safety", "Food safety & quality", "foot-link")}${link("contact", "Contact", "foot-link")}</div></div>
<div class="foot-row"><p>${esc(biz.region)} · Proposed fishery · No products for sale.</p>${hasBanner ? `<p>${hero ? "Banner photograph · " + caption(hero) : "River banner · AI illustration"}. See agency guides for identification.</p>` : ""}</div>
</div></footer></body></html>`,
  );
}
writeFileSync(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`,
);
writeFileSync(
  "dist/sitemap.xml",
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(
    pages,
  )
    .filter((k) => k !== "404")
    .map((k) => `<url><loc>${url.origin + path(k)}</loc></url>`)
    .join("")}</urlset>`,
);
