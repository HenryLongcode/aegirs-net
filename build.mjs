import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  cpSync,
  existsSync,
} from "node:fs";
const read = (key) => JSON.parse(readFileSync("data/" + key + ".json", "utf8"));
const biz = read("business"),
  products = read("products"),
  reports = read("reports");
const url = new URL(process.env.SITE_URL || biz.url);
if (!url.pathname.endsWith("/")) url.pathname += "/";
const base = url.pathname;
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
  science: "Conservation & Science",
  reports: "Field Reports",
  wholesale: "Wholesale",
  contact: "Contact",
};
const path = (k) => base + (k ? k + "/" : "");
const link = (k, label = nav[k], cls = "more") =>
  `<a class="${cls}" href="${path(k)}">${esc(label)}</a>`;
const logo = `<a class="brand" href="${base}"><img width="52" height="52" src="${base}assets/mark.svg" alt="">${name}</a>`;
function photo(p) {
  if (!p) return "";
  if (
    !/^[\w-]+\.(webp|jpg|png)$/.test(p.file) ||
    !existsSync("assets/" + p.file) ||
    !p.alt
  )
    throw Error("Check photo file and alt text");
  return `<img loading="lazy" src="${base}assets/${p.file}" alt="${esc(p.alt)}">`;
}
const cards = products
  .map((p) => {
    if (
      !["Under review", "In development", "Concept", "On hold"].includes(
        p.status,
      )
    )
      throw Error("Unsupported availability");
    return `<article>${photo(p.photo)}<small>${esc(p.status)}</small><h3>${esc(p.category)}</h3><p>${esc(p.description)}</p>${p.price ? `<p>Estimated price · ${esc(p.price)}</p>` : ""}<strong>Unavailable</strong></article>`;
  })
  .join("");
const log = reports
  .sort((a, b) => b.date.localeCompare(a.date))
  .map(
    (r) =>
      `<article><small>${esc(r.type)} · <time datetime="${esc(r.date)}">${new Date(r.date).toLocaleDateString("en-US", { timeZone: "UTC", dateStyle: "medium" })}</time></small><h2>${esc(r.title)}</h2>${photo(r.photo)}<p>${esc(r.text)}</p>${Object.entries(
        r.stats || {},
      )
        .map(([k, v]) => `<p><b>${esc(k)}</b> · ${esc(v)}</p>`)
        .join(
          "",
        )}${r.source ? `<a href="${esc(new URL(r.source).href.replace(/^(?!https:).*/, "#"))}">Read source</a>` : ""}</article>`,
  )
  .join("");
const wdfw =
  '<a href="https://wdfw.wa.gov/fishing/basics/crayfish">Washington Department of Fish &amp; Wildlife crayfish guide</a>';
const warning =
  "All products are proposed and subject to regulatory approval. We can’t accept orders, reservations or live transport requests.";
const art = `<img class="art" src="${base}assets/crayfish.webp" alt="Engraving-style crayfish illustration" width="960" height="640">`;
const home = `<section class="hero"><div class="wrap"><small>Columbia River Basin</small><h1>${name}</h1>
<p>Developing a responsible fishery for invasive crayfish in southeastern Washington.</p>
<div class="buttons">${link("fishery", "Explore the Fishery", "btn arrow")}${link("products", "Our Products", "btn outline")}</div>
<span class="location"><svg width="18" height="21" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 22S2 13 2 9a8 8 0 1 1 16 0c0 4-8 13-8 13Z"/><circle cx="10" cy="9" r="3"/></svg>Lake Wallula, WA</span></div></section>
<section class="mission"><div class="wrap split"><div><small>Our mission</small><h2>Protect native crayfish.<br>Put invasives to use.</h2>
<p>At Lake Wallula, we’re exploring whether a targeted harvest of invasive virile crayfish (<i>Faxonius virilis</i>) can support local livelihoods while protecting native signal crayfish.</p>${link("story", "Our story")}</div>${art}</div></section>
<section class="dark"><div class="wrap block"><small>In development</small><h2>From the river</h2><p>${warning}</p><div class="grid">${products.map((p) => `<h3>${link("products", p.category)}</h3>`).join("")}</div></div></section>
<section class="wrap block"><small>Field reports</small><h2>${esc(reports[0].title)}</h2>${link("reports", "Read the latest")}</section>`;
const pages = {
  "": [
    "Columbia River Crayfish",
    "A proposed invasive crayfish fishery at Lake Wallula in southeastern Washington.",
    home,
  ],
  story: [
    "Our Story",
    "Aegir’s Net began with a question about the Columbia River. Could a market for invasive crayfish help pay for their removal?",
    `
 <h2>A local problem</h2><p>In southeastern Washington, the river connects people who fish for a living with people who fish for a few hours after work. Both have a stake in what happens to native species.</p>
 <p>Virile crayfish can compete with native crayfish for food and shelter. A trap can catch both. That makes accurate identification the first test of our idea.</p>
 <h2>Making the catch useful</h2><p>We’re exploring two markets, seafood for restaurants and bait for anglers. The business only makes sense if we can avoid spreading invasive animals and measure what happens to native crayfish along the way.</p>${link("science", "Our scientific approach")}`,
  ],
  fishery: [
    "The Fishery",
    "Lake Wallula, the Columbia River reservoir behind McNary Dam, is the focus of our proposed fishery.",
    `
 <h2>Working the shoreline</h2><p>Rocky banks, open water and sheltered margins offer different places to look for crayfish. We propose comparing sites by habitat and season, keeping trap type and time in the water consistent.</p>
 <h2>At the trap</h2><p>If authorized, we plan to use marked, retrievable baited pots. Each lift would get its own record, including empty traps, unintended catches and damaged gear. We would check species before counting any animal toward the target catch.</p>
 <h2>When identification is uncertain</h2><p>Keep uncertain sightings separate in the log and seek expert review of photographs. Never move live crayfish between waters. Consult the ${wdfw} for identification resources and current rules. Recreational guidance does not authorize commercial activity.</p>${link("reports", "See field reports")}`,
  ],
  products: [
    "Our Products",
    warning,
    `<div class="grid">${cards}</div>${link("wholesale", "Wholesale partnerships")}`,
  ],
  science: [
    "Conservation & Science",
    "Our target is the invasive virile crayfish. Our conservation priority is the native signal crayfish.",
    `
 <h2>Two species in focus</h2><p>Washington’s native signal crayfish (<i>Pacifastacus leniusculus</i>) often has a pale patch at the claw joint. Virile crayfish (<i>Faxonius virilis</i>) can have rows of raised bumps on the claws. Color alone is unreliable. Use a regional identification key and check several features together.</p>
 <h2>What would count as progress?</h2><p>Introduced crayfish can change aquatic vegetation and compete for cover. Removing a large catch tells us little about those effects. We propose tracking catch per trap-hour for each species and comparing similar sites with and without removal across seasons.</p>
 <p>Water temperature, gear and habitat can change catch rates. We would need repeated observations and independent review before drawing conclusions about recovery.</p>
 <h2>Identification and ecology</h2><p>${wdfw}</p><p><a href="https://nas.er.usgs.gov/Queries/FactSheet.aspx?SpeciesID=215">USGS virile crayfish species profile</a></p>${link("fishery", "Explore the fishery")}`,
  ],
  reports: [
    "Field Reports",
    "Project notes, monitoring plans and regulatory updates from the Columbia River basin.",
    log,
  ],
  wholesale: [
    "Wholesale",
    "We’re looking for input from restaurants, seafood distributors and bait retailers as we evaluate potential products.",
    `
 <h2>Restaurants and distributors</h2><p>Which size grades work in your kitchen? What documentation would your purchasing team need from a regional supplier? These questions will help us evaluate a prospective live crayfish market.</p>
 <h2>Bait shops and tackle dealers</h2><p>We’d like to hear about freezer capacity, preferred package sizes and seasonal demand for tails and attractants.</p><p>${warning}</p>${link("contact", "Prepare a partnership inquiry")}`,
  ],
  contact: [
    "Contact",
    esc(biz.region) +
      " · Questions about the project, research and wholesale partnerships are welcome.",
    `
 <h2>Prepare an inquiry</h2><p>${warning}</p>
 ${biz.email ? `<a id="email" href="mailto:${esc(biz.email)}">${esc(biz.email)}</a>` : "<p><b>Public email coming soon.</b> You can copy a draft for later. Nothing is sent or stored by this site.</p>"}
 <label for="topic">Topic</label><select id="topic"><option>General inquiry</option><option>Wholesale partnership</option><option>Research and conservation</option><option>Field observation</option></select>
 <label for="note">Message</label><textarea id="note" rows="5"></textarea><button class="btn" id="copy">Copy draft</button><p role="status" id="status"></p>`,
  ],
  404: [
    "Page not found",
    "This address doesn’t lead to a page on our site.",
    link("", "Return home"),
  ],
};
mkdirSync("dist", { recursive: true });
cpSync("assets", "dist/assets", { recursive: true });
for (const [key, [title, desc, body]] of Object.entries(pages)) {
  const canonical = url.origin + path(key);
  const dir = "dist/" + (key && key !== "404" ? key + "/" : "");
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    dir + (key === "404" ? "404" : "index") + ".html",
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | ${name}</title><meta name="description" content="${desc}">
${key === "404" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:title" content="${title} | ${name}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${url}assets/river.webp"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}assets/mark.svg"><link rel="stylesheet" href="${base}assets/site.css"><script defer src="${base}assets/site.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a><header><div class="wrap bar">${logo}<button aria-controls="nav" aria-expanded="false" id="menu">Menu ☰</button>
<nav id="nav" aria-label="Main">${Object.entries(nav)
      .map(
        ([k, n]) =>
          `<a href="${path(k)}" ${k === key ? 'aria-current="page"' : ""}>${esc(n)}</a>`,
      )
      .join("")}</nav></div></header>
<main id="main">${key ? `<section class="hero inner"><div class="wrap"><small>${name}</small><h1>${title}</h1><p>${desc}</p></div></section><div class="wrap block ${key === "products" ? "" : "reading"}">${body}</div>` : body}</main>
<footer><div class="wrap">${logo}<p>${esc(biz.region)} · Commercial activity subject to regulatory approval.</p><p>River scene and crayfish artwork are AI illustrations. See agency guides for identification.</p>${link("contact")}</div></footer></body></html>`,
  );
}
writeFileSync(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${url}sitemap.xml\n`,
);
writeFileSync(
  "dist/sitemap.xml",
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(
    nav,
  )
    .map((k) => `<url><loc>${url.origin + path(k)}</loc></url>`)
    .join("")}</urlset>`,
);
