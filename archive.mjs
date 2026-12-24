import assert from "node:assert/strict";
import { surveyMap, reachTags } from "./hanford.mjs";
const taxa = {
  virile: [
    "Virile crayfish",
    "Faxonius virilis",
    "Orconectes virilis, northern crayfish",
  ],
  signal: [
    "Signal crayfish",
    "Pacifastacus leniusculus",
    "Astacus klamathensis",
  ],
  red: ["Red swamp crayfish", "Procambarus clarkii"],
  rusty: ["Rusty crayfish", "Faxonius rusticus", "Orconectes rusticus"],
  ringed: ["Ringed crayfish", "Faxonius neglectus", "Orconectes neglectus"],
  pacifastacus: ["Pacifastacus sp.", "Genus only"],
  unknown: ["Crayfish, unresolved", "Species unknown"],
};
const sites = {
  upper: [
    254,
    76,
    "Upper Wallula",
    "Genus only · Astacus sp.",
    "2001",
    "unknown",
  ],
  richland: [
    265,
    133,
    "Columbia at Richland",
    "Virile · vouchers and reports",
    "2020",
    "virile",
  ],
  yakima: [
    231,
    174,
    "Lower Yakima",
    "Virile · vouchers and reports",
    "2020",
    "virile",
  ],
  mill: [829, 350, "Mill Creek", "Signal · museum voucher", "1893", "signal"],
  irrigon: [
    102,
    489,
    "Irrigon wetland",
    "Red swamp · introduced, reported",
    "2016",
    "red",
  ],
};
const fields = {
  taxa: "Species",
  waters: "Waterbody",
  period: "Sampling period",
  org: "Organization",
  type: "Study type",
  quality: "Evidence quality",
};
const periods = [
  "Before 2000",
  "2000–2009",
  "2010–2019",
  "2020 onward",
  "Undated",
];
const period = (r) =>
  !r.sampled
    ? periods[4]
    : periods[
        [2000, 2010, 2020, Infinity].findIndex(
          (end) => Number(r.sampled.slice(0, 4)) < end,
        )
      ];
const mark = (kind, year) =>
  `<span aria-hidden="true" class="symbol ${kind} ${+year < 2010 ? "historic" : ""}"></span>`;
export function archive({ read, base, esc, link, name }) {
  const studies = read("research"),
    occurrences = read("occurrences"),
    rules = read("regulations");
  const all = [...studies, ...occurrences];
  for (const item of all) {
    const keys =
      "id title org type quality taxa waters area published sampled method effort counts summary limits source url place".split(
        " ",
      );
    assert.deepEqual(
      Object.keys(item).sort(),
      keys.sort(),
      "Unexpected research fields",
    );
    for (const key of keys.filter(
      (k) =>
        ![
          "taxa",
          "waters",
          "place",
          "published",
          "sampled",
          "counts",
          "effort",
        ].includes(k),
    ))
      assert(typeof item[key] === "string" && item[key].trim());
    assert(
      item.taxa.length &&
        item.waters.every((w) => w.trim() && !w.includes("|")),
    );
    assert(!/[°]|-?\d{1,3}\.\d{4,}/.test(item.area), "Use broad reach names");
  }
  const ids = new Set();
  for (const r of [...all, ...rules]) {
    assert(
      /^[a-z0-9-]+$/.test(r.id) && !ids.has(r.id),
      "Duplicate or invalid archive ID",
    );
    ids.add(r.id);
    assert(new URL(r.url).protocol === "https:");
  }
  for (const r of all) {
    assert(r.taxa.every((t) => Object.hasOwn(taxa, t)) && r.waters.length);
    assert(r.sampled === null || /^\d{4}/.test(r.sampled));
    if (r.place) {
      const [, , , , year, kind] = sites[r.place];
      assert(
        r.taxa.length === 1 && r.taxa[0] === kind && r.sampled.startsWith(year),
        "Map group does not match taxon or year",
      );
    }
  }
  const filters = Object.entries(fields)
    .map(([key, label]) => {
      const choices =
        key === "period"
          ? periods
          : [...new Set(all.flatMap((r) => r[key]))].sort();
      return `<label>${label}<select name="${key}"><option value="">All</option>${choices.map((c) => `<option value="${esc(c)}">${esc(key === "taxa" ? taxa[c][0] : c)}</option>`).join("")}</select></label>`;
    })
    .join("");
  function card(r) {
    const props = Object.keys(fields)
      .map(
        (k) =>
          `data-${k}="${esc(k === "period" ? period(r) : [r[k]].flat().join("|"))}"`,
      )
      .join(" ");
    const facts = {
      Publication: r.published,
      Sampling: r.sampled,
      Coverage: r.area,
      Taxon: r.taxa.map((t) => taxa[t].slice(0, 2).join(" · ")).join(", "),
      Method: r.method,
      "Sampling effort": r.effort,
      "Reported counts": r.counts,
      Limitations: r.limits,
    };
    return `<details id="${r.id}" class="record" data-place="${r.place || ""}" ${reachTags(r.id)} ${props} data-alias="${esc(r.taxa.map((t) => taxa[t][2] || "").join(" "))}">
 <summary><span><span class="meta">${esc(r.org)} · ${esc(r.type)} · ${esc(r.quality)}</span><strong>${esc(r.title)}</strong><span>${esc(r.taxa.map((t) => taxa[t][0]).join(", "))}</span></span><span class="sample-date">${esc(r.sampled || "Undated")}</span></summary>
 <div class="citation"><p>${esc(r.summary)}</p><dl>${Object.entries(facts)
   .map(
     ([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || "Not verified")}</dd></div>`,
   )
   .join("")}</dl>
 <a href="${esc(r.url)}">${esc(r.source)} ↗</a>${r.id.startsWith("hnf-") ? ` · <a href="${base}food-safety/#hanford-lab">Analytical results</a>` : ""}${r.id.startsWith("gbif-") ? ` · <a href="https://api.gbif.org/v1/occurrence/${r.id.slice(5)}">GBIF data (JSON)</a>` : ""}</div></details>`;
  }
  const panel = Object.entries(sites).map(
    ([key, [x, y, name, species, year, kind]], i) => ({
      key,
      name,
      button: `<button type="button" class="pin" data-site="${key}" aria-pressed="false" aria-label="${i + 1}. ${name}, ${species}, ${year}" style="left:${x / 9}%;top:${y / 5.8}%">${mark(kind, year)}<span>${i + 1}</span></button>`,
      row: `<button type="button" class="place" data-site="${key}" aria-pressed="false">${mark(kind, year)}<span><b>${i + 1}. ${name}</b>${species}</span><time>${year}</time></button>`,
    }),
  );
  const map = `<section class="atlas"><div class="chart-map">
 <img src="${base}assets/basin.svg" alt="Columbia River from the Tri-Cities to McNary Dam, with selected tributaries. Locations are listed alongside the map." width="900" height="580">
 <svg viewBox="0 0 900 580" aria-hidden="true">
 <g class="water-label"><text x="23" y="145">Yakima R.</text><text x="475" y="254">Snake River</text><text x="670" y="220">Touchet R.</text><text x="485" y="430">Walla Walla R.</text><text x="25" y="550">Lake Umatilla</text><text x="307" y="509">Lake Wallula</text><text x="360" y="85">Columbia River</text></g>
 <g class="city"><text x="352" y="165">Tri-Cities</text><text x="881" text-anchor="end" y="290">Walla Walla</text><text x="155" y="443">McNary Dam</text><text x="25" y="425">Irrigon</text></g>
 <path d="M205 458v30" stroke="#143635" stroke-width="6"/>
 <path d="M849 46l-11 37 11-8 11 8z" fill="#143635"/><text x="840" y="38">N</text>
 </svg>${panel.map((p) => p.button).join("")}</div>
 <div class="map-key"><h2>Occurrence map</h2><p>Choose a numbered area to filter the archive. Symbols group records by reach, never by catch size.</p>${panel.map((p) => p.row).join("")}
 <p class="era">Dashed · historical (before 2010)<br>Solid · contemporary (2010 onward)</p><a href="#records" id="map-results">View source records</a> <button type="button" id="clear-area">Reset</button></div></section>
 <p class="map-note">Museum vouchers document species-level records. Sightings depend on the reporting source. Context references have no markers. The hatched background marks gaps in survey coverage across this selection. Walla Walla River records do not isolate the lower reach, and large parts of Lake Wallula lack comparable samples here. Blank areas cannot establish absence. <a href="https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer">U.S. Census Bureau · TIGERweb Hydro</a></p>`;
  function section(title, data) {
    return `<section class="shelf"><h3>${title}</h3>${data.map(card).join("")}</section>`;
  }
  const head = (title, desc) =>
    `<section class="guide-head"><div class="wrap"><small>Lake Wallula · Columbia River basin</small><h1>${title}</h1><p>${desc}</p></div></section>`;
  const description =
    "Explore crayfish surveys, museum collections and public sightings from the Hanford Reach to Lake Wallula and connected waters.";
  const research = `${head("Research archive", description)}<div class="wrap archive">
 <div class="guide-tabs" role="navigation" aria-label="Research resources"><a href="#hanford">Hanford survey</a><a href="#records">Source records</a><a href="${base}research/regulations/">Regulatory archive</a><a href="${base}reports/#monitoring">Monitoring</a><a href="${base}identification/">Field guide</a><a href="${base}science/">Science</a></div>
 ${map}
 ${surveyMap(base, true)}
 <section id="records"><small>Public evidence</small><h2>Search the archive</h2>
 <div class="selectors"><label>Search records<input type="search" placeholder="Name or ID" name="query"></label>${filters}<button type="button" class="btn" id="reset">Reset filters</button></div>
 <p id="results" role="status">${all.length} source records</p>
 <details class="method"><summary>How to read these records</summary>
 <p>The <a href="https://api.gbif.org/v1/occurrence/6184566698">1893 Mill Creek collection</a> documents signal crayfish. The <a href="https://doi.org/10.3955/046.084.0112">2006–2009 upper basin study</a> and <a href="https://nas.er.usgs.gov/queries/SpecimenViewer.aspx?SpecimenID=1753707">2020 lower Yakima voucher</a> document virile crayfish in different waters. These records cannot date the introduction to Lake Wallula or show that one species replaced the other.</p>
 <p>Sampling periods use the start of collection, separate from publication dates. Undated means no verified collection date. The 2010 map cutoff is a display convention. Only dated records tied to a defensible area are mapped. Markers show approximate reach centers. HNF-73141 has one entry per survey year. Selecting a letter filters those entries to years with catches in that area for the chosen species. Filtering never changes the underlying record.</p>
 <p>Evidence quality describes what a source can support. A voucher links to preserved material. A sighting records a reported detection. A field study describes its methods. Genus-only observations cannot establish species. Context references may lack any sampling event.</p><p>USGS sightings and museum lots may describe the same animals. Record totals are counts of sources. We do not sum animals, calculate catch rates or infer trends across these studies. Search also recognizes Orconectes virilis and Astacus klamathensis.</p></details>
 ${section("Research and agency sources", studies)}${section("Public occurrence records", occurrences)}
 </section>
 <div class="trade">${link("reports", "Field reports")}<a class="more" href="${base}contact/?topic=research">Research inquiries</a></div></div>
 <script defer src="${base}assets/archive.js"></script>`;
  const intro =
    `Public Washington rules, filings and guidance relevant to crayfish management. These documents confer no permission on ${name}.`;
  const regulations = `${head("Regulatory archive", intro)}<div class="wrap reading block">${link("research", "Research archive")}<h2>Washington public records</h2>
 ${rules.map((r) => `<article><small>${esc(r.kind)} · ${esc(r.date || "Undated")}</small><h3>${esc(r.name)}</h3><p>${esc(r.summary)}</p><a href="${esc(r.url)}">${esc(r.citation)} ↗</a></article>`).join("")}
 <p class="notice">This selection covers Washington only. Consult the responsible agency for current requirements. No company petition outcome is inferred.</p><a class="more" href="${base}reports/#timeline">Making a fishery possible</a></div>`;
  return {
    research: ["Research archive", description, research],
    "research/regulations": ["Regulatory archive", intro, regulations],
  };
}
