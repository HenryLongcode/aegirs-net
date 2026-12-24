import { cite } from "./guide.mjs";
import { hnf } from "./hanford.mjs";

const doh =
  "https://doh.wa.gov/community-and-environment/food/fish/advisories/publications";
const fda =
  "https://www.fda.gov/food/seafood-guidance-documents-regulatory-information/fish-and-fishery-products-hazards-and-controls";

// Appendix A, in column order. Keep the published metal qualifiers.
// Sr-90 ND cells contain signed analytical results, not numerical limits.
export const composites = [
  ["2023-10-24", "100-H and 100-N", "<147", "<423", "ND"],
  ["2023-10-25", "White Bluffs Launch", "<151", "<465", "0.217"],
  ["2023-10-23", "300 Area and Savage Island", "<145", "<455", "ND"],
  ["2023-10-23", "Hanford Slough and Townsite", "<139", "<456", "ND"],
  ["2025-08-21", "100-B/C, K, N, D and H", "173", "622", "ND"],
  ["2025-08-21", "White Bluffs", "<148", "<483", "ND"],
  ["2025-08-21", "100-F Area", "<139", "528", "ND"],
  ["2025-08-21", "Townsite to Savage Island", "636", "<453", "ND"],
  ["2025-08-21", "Wooded Island", "<141", "<488", "ND"],
  ["2025-08-21", "300 Area", "<160", "589", "ND"],
  ["2025-08-28", "Upstream reference pool", "<147", "<466", "ND"],
];

export function safety(link, esc, name) {
  const readings = composites
    .map(
      ([date, area, ...values]) =>
        `<tr><th scope="row">${area}<time datetime="${date}">${date}</time></th>${values.map((value) => `<td>${esc(value)}</td>`).join("")}</tr>`,
    )
    .join("");
  return [
    "Food Safety &amp; Quality",
    "What the Columbia River monitoring program measured and what we would need to verify before supplying crayfish.",
    `<article class="field-story">
 <small>For chefs and seafood buyers</small><h2>Can you eat virile crayfish?</h2>
 <p>Yes. Virile crayfish (<i>Faxonius virilis</i>) are eaten in the United States. The species name alone cannot establish whether a particular catch is safe. That depends on the water, the tissue served and the way the catch was handled. ${cite("virileRisk")}</p>
 <aside class="field-note"><small>Current status</small><h3>No seafood is available</h3><p>${name} has not completed independent product testing. We have no commercial authorization to announce and accept no orders. The measurements below come from a separate environmental study.</p></aside>
 <section><h2>What went into the sample?</h2>
 <p>The Washington Department of Health publishes waterbody and species guidance, including advice for fish from the Hanford Reach. Fish meal recommendations cannot establish a serving limit for crayfish. <span class="sources"><a href="${doh}">Washington DOH · advisory publications</a> · <a href="https://doh.wa.gov/sites/default/files/legacy/Documents/Pubs/334-410.pdf">Hanford fish advice</a></span></p>
 <div class="tissue-pair"><div><h3>Whole animals</h3><p>Hanford researchers combined and homogenized entire crayfish. Some composites pooled sites up to about 11 river miles apart. A composite cannot identify exposure for a single animal, species or trap.</p></div>
 <div><h3>Edible portions</h3><p>Tail muscle is only part of that mixture. In a study of red swamp crayfish, metals accumulated more heavily in the digestive gland than in abdominal muscle. We cannot use that comparison to calculate a virile crayfish tail concentration.</p></div></div>
 <p class="sources">${hnf(12, "HNF-73141 · sample preparation")} · <a href="https://pubmed.ncbi.nlm.nih.gov/27085675/">Goretti et al. (2016) · tissue comparison</a></p>
 </section>
 <section id="hanford-lab"><small>Hanford environmental monitoring</small>
 <h2>What the laboratory found</h2>
 <p>The pilot included four composites in 2023 and seven in 2025, including a reference sample above Priest Rapids Dam. These whole-body results cannot certify a Lake Wallula harvest or tell a customer how much to eat.</p>
 <p>Mercury was detected in two composites and arsenic in three. The highest mercury result was <strong>636 µg/kg</strong> from the Townsite to Savage Island composite. The highest arsenic result was <strong>622 µg/kg</strong> from the grouped 100 Areas. The report does not separate arsenic forms or specify wet versus dry weight in these tables. <span class="sources">${hnf(14, "Results and Table 3-1")} · ${hnf(22, "Appendix A · analytical results")}</span></p>
 <div class="lab-panel">
 <h3>Whole-body results by collection area</h3>
 <p>Each row is a pooled sample. Metal concentrations use micrograms per kilogram (µg/kg). Radioactivity uses picocuries per gram (pCi/g).</p>
 <table class="lab"><caption>Selected analytes · HNF-73141, Appendix A</caption>
 <thead><tr><th scope="col">Location and date</th><th scope="col">Mercury<br>µg/kg</th><th scope="col">Arsenic<br>µg/kg</th><th scope="col">Sr-90<br>pCi/g</th></tr></thead>
 <tbody>${readings}</tbody></table>
 <p class="fine"><b>&lt;</b> gives the sample-specific bound printed for a metal nondetection. <b>ND</b> means the laboratory did not detect strontium-90 above its minimum detectable level. The report does not give those individual numerical detection limits. Neither notation means zero. ${hnf(22, "See original table")}</p></div>
 <p>All 11 composites had lead and cadmium below the reported limits. Lead bounds ranged from 279 to 322 µg/kg and cadmium bounds from 84.6 to 97.7 µg/kg. These numbers describe laboratory reporting limits, not measured concentrations or consumption standards. <span class="sources">${hnf(22, "Appendix A · lead and cadmium")}</span></p>
 <h3>How to read the radiation results</h3>
 <p>The 2023 White Bluffs Launch composite contained <strong>0.217 pCi/g of strontium-90</strong>. That exceeded the report’s 0.14 pCi/g dose-based reporting level for a fish-intake scenario of 1 mrem per year. The comparison is a monitoring flag. It supplies neither a laboratory detection limit nor a crayfish safety threshold.</p>
 <p>The authors report no other radiological contaminants above laboratory detection levels in 2023 and none in 2025. Naturally occurring potassium-40 was detected in all 11 samples (1.53–2.74 pCi/g). The report treats it separately from contaminants of concern. <span class="sources">${hnf(14, "Radiological results")} · ${hnf(22, "Appendix A")}</span></p>
 <details class="lab-note"><summary>Methods and reporting limits</summary><p>The laboratory used ICP 6010 for metals, cold vapor atomic absorption for mercury, gamma energy analysis and a separate strontium-90 analysis. The appendix marks some signed estimates as nondetections. We show ND rather than interpreting the signed values as concentration limits. Its Sr-90 unit comes from the results text. The report’s summary and appendix disagree on some other metal maxima, including nickel. We show selected results that agree across both tables. ${hnf(13, "Table 2-1")} · ${hnf(22, "Appendix A")}</p></details></section>
 <section><h2>What a metals test leaves out</h2>
 <h3>Bacteria and handling</h3><p>Contaminated water, cross-contamination and poor time or temperature control can expose diners to harmful bacteria. A chemical test cannot establish microbiological quality. <span class="sources"><a href="${fda}">FDA · seafood hazards and controls, chapters 9 and 12</a> · <a href="https://www.fda.gov/food/buy-store-serve-safe-food/selecting-and-serving-fresh-and-frozen-seafood-safely">FDA · seafood handling</a></span></p>
 <h3>Parasites</h3><p>Eating raw or undercooked crayfish can transmit <i>Paragonimus</i> lung flukes. Avoid raw or undercooked crayfish. The Hanford study did not establish local parasite prevalence. <span class="sources"><a href="https://www.cdc.gov/paragonimus/about/">CDC · paragonimiasis</a></span></p>
 <h3>Shellfish allergy</h3><p>Crayfish are crustacean shellfish, a major food allergen. Buyers would need species identification and clear labeling, along with controls to prevent allergen cross-contact. <span class="sources"><a href="https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies">FDA · food allergies</a> · <a href="https://www.fda.gov/food/food-safety-modernization-act-fsma/food-traceability-list">FDA · crustaceans</a></span></p></section>
 <section><small>Proposed quality program</small><h2>Before the first delivery</h2>
 <p>We would first verify harvest and movement permissions, review local advisories and develop a hazard-control plan with qualified specialists and the responsible agencies. <span class="sources"><a href="${fda}">FDA · fish and fishery products guidance</a></span></p>
 <ol class="buyer-steps">
 <li><b>Trace the lot.</b> Record species, authorized area, harvest date, processor, handling history and receiving customer under one lot code. Keep precise site records private.</li>
 <li><b>Test the portion served.</b> Agree on sampling frequency, analytes, detection limits and release criteria before collection. Ask an independent laboratory to test representative edible portions for relevant chemical, radiological and microbial hazards. Evaluate parasite controls separately.</li>
 <li><b>Control handling.</b> Verify sanitation, separation, allergens and time and temperature controls from harvest through delivery. Hold lots that fail checks or lack records and maintain a documented withdrawal procedure.</li></ol>
 <aside id="lab-results" class="field-note"><small>Independent laboratory results</small><h3>No company results yet</h3><p>Testing has not been completed. Future reports would identify the laboratory, date, public lot code, general origin, tissue, methods, units, detection limits and the scope of each result.</p></aside>
 <div class="story-links">${link("research", "Regional research")}${link("products", "Proposed products")}</div></section></article>`,
  ];
}
