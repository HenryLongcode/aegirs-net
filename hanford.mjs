import assert from "node:assert/strict";

export const report =
  "https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf";
export const hnf = (page, label) =>
  `<a href="${report}#page=${page}">${label}</a>`;

// Appendix B, downstream order. Each pair is [virile, signal].
// A null pair means that area has no collection row for the year.
const reaches = [
  ["A", "Priest Rapids pool", 87, 165, null, [10, 1]],
  ["B", "100-B/C to 100-D", 465, 260, [0, 2], [2, 18]],
  ["C", "100-H to 100-F", 603, 243, [9, 7], [36, 17]],
  ["D", "Townsite to Savage Island", 697, 381, [7, 0], [31, 4]],
  ["E", "Wooded Island to 300 Area", 789, 622, [1, 0], [69, 1]],
];
function totals(column) {
  return reaches.reduce(
    ([v, s], row) => [v + (row[column]?.[0] ?? 0), s + (row[column]?.[1] ?? 0)],
    [0, 0],
  );
}
export const catch23 = totals(4),
  catch25 = totals(5);
assert.deepEqual(catch23, [17, 9]);
assert.deepEqual(catch25, [148, 41]);
const [virile, signal] = catch25,
  total = virile + signal;
const percentage = (n) => ((100 * n) / total).toFixed(1) + "%";

export function catchChart(link) {
  const marks = Array.from({ length: total }, (_, i) =>
    i < virile ? "<i></i>" : "<i class='native'></i>",
  ).join("");
  return `<section class="catch-story" aria-labelledby="survey-title"><div class="wrap catch-grid">
 <div><small>Hanford survey · August 2025</small>
 <h2 id="survey-title">${total} crayfish. <span>Only ${signal} were native.</span></h2>
 <p>Crews set baited traps along the Hanford Reach of the Columbia River and above Priest Rapids Dam. More than three quarters of the catch were invasive virile crayfish.</p>
 <p>Could selling the invasive catch help pay for its removal, even if catches fall?</p>
 ${link("science", "The case for harvesting")}</div>
 <figure class="catch-chart"><div class="catch-plot">
 <div class="catch-legend"><span><b>${virile}</b> Virile crayfish <strong>${percentage(virile)}</strong></span><span><b>${signal}</b> Signal crayfish <strong>${percentage(signal)}</strong></span></div>
 <div class="catch-marks" aria-hidden="true">${marks}</div>
 <p>One mark per crayfish · two trap nights</p></div>
 <figcaption>These are survey catches, including 11 animals from the upstream reference pool. They cannot tell us the species mix in Lake Wallula or how populations changed. Bait, soak time and site selection differed from 2023.
 <span class="sources">Lindsey, Cranna &amp; Thompson · HMIS, July 2026 · ${hnf(14, "HNF-73141, p. 3-10")} · ${hnf(24, "Catch records")}</span></figcaption></figure>
 </div></section>`;
}

// Only the two annual survey records participate in the upstream inset.
// Keep each species' geography attached to its own annual count.
export function reachTags(id) {
  const col = id === "hnf-2023" ? 4 : id === "hnf-2025" ? 5 : null;
  if (!col) return "";
  const forSpecies = (i) =>
    reaches
      .filter((r) => r[col]?.[i] > 0)
      .map((r) => r[0])
      .join("|");
  return `data-virile="${forSpecies(0)}" data-signal="${forSpecies(1)}"`;
}
export function surveyMap(base, interactive = false) {
  const pins = reaches
    .map(([letter, name, x, y]) => {
      const pos = `style="left:${x / 9}%;top:${y / 7.83}%"`;
      return interactive
        ? `<button type="button" class="reach-pin" ${pos} data-site="${letter}" aria-label="${letter}. ${name}" aria-pressed="false">${letter}</button>`
        : `<span class="reach-pin" ${pos} aria-hidden="true">${letter}</span>`;
    })
    .join("");
  const rows = reaches
    .map(([letter, name, , , first, second]) => {
      const label = `<b>${letter}. ${name}</b>`;
      const cell = (pair) =>
        pair
          ? `<td>${pair[0]}</td><td>${pair[1]}</td>`
          : '<td colspan="2">No record</td>';
      return `<tr><th scope="row">${interactive ? `<button type="button" data-site="${letter}" aria-pressed="false">${label}</button>` : label}</th>${cell(first)}${cell(second)}</tr>`;
    })
    .join("");
  return `<figure class="reach-figure" id="hanford">
 <div class="reach-grid"><div class="reach-river">
 <img width="900" height="783" src="${base}assets/reach.svg" loading="lazy" alt="Columbia River flowing from the Priest Rapids pool to the 300 Area near Richland. The table follows the river downstream.">
 <svg aria-hidden="true" viewBox="0 0 900 783"><path d="M143 304l23 -34" stroke="#163c3c" stroke-width="7"/>
 <text x="42" y="361">Priest Rapids Dam</text><text x="221" y="98">Columbia River</text>
 <text x="186" y="480" class="land">Hanford Reach</text><text x="496" y="730">Richland</text>
 <path fill="#163c3c" d="M835 58l-15 52 15-11 15 11Z"/><text x="821" y="47">N</text>
 </svg>${pins}</div>
 <div class="reach-data"><small>HNF-73141 · Appendix B</small><h3>Where the traps caught crayfish</h3>
 <p>${interactive ? "Select an area to filter the annual source records. The table always shows the full survey." : "The sites nearest the dam on its downstream side yielded more native signals. Downstream, virile crayfish made up most of the catch."}</p>
 <table><caption>Crayfish caught by area and year</caption><thead><tr><th scope="col" rowspan="2">Area</th><th scope="colgroup" colspan="2">2023</th><th scope="colgroup" colspan="2">2025</th></tr>
 <tr><th scope="col">Virile</th><th scope="col">Signal</th><th scope="col">Virile</th><th scope="col">Signal</th></tr></thead>
 <tbody>${rows}</tbody><tfoot><tr><th scope="row">Total</th>${[...catch23, ...catch25].map((n) => `<td>${n}</td>`).join("")}</tr></tfoot></table>
 ${interactive ? '<a href="#records" id="reach-results">View records</a> <button type="button" id="clear-reach">Reset</button>' : `<a class="more" href="${base}research/#hanford">Explore the source records</a>`}</div></div>
 <figcaption>Letters group nearby collections for readability. A is the reference pool above Priest Rapids Dam. B–E are the study’s river sites. A zero means no catch of that species appears in that group. Coverage and gear differed between years. Empty areas cannot establish absence.
 <span class="sources">${hnf(15, "Survey map")} · ${hnf(24, "Collection rows")} · <a href="https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer">U.S. Census Bureau hydrography</a></span></figcaption>
 </figure>`;
}
