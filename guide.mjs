import { hnf, surveyMap } from "./hanford.mjs";
// Each fact travels with the same sources in the comparison and both profiles.
export const sources = {
  rufus: [
    "USGS · Rufus Woods Lake",
    "https://nas.er.usgs.gov/queries/SpecimenViewer.aspx?SpecimenID=265697",
  ],
  richland: [
    "USGS · Columbia",
    "https://nas.er.usgs.gov/queries/SpecimenViewer.aspx?SpecimenID=1753712",
  ],
  yakima: [
    "USGS · lower Yakima",
    "https://nas.er.usgs.gov/queries/SpecimenViewer.aspx?SpecimenID=1753707",
  ],
  lee: [
    "James et al. · River Lee",
    "https://doi.org/10.1080/10236244.2015.1109181",
  ],
  snails: [
    "Hanson et al. · experimental pools",
    "https://doi.org/10.1111/j.1365-2427.1990.tb00308.x",
  ],
  virileRisk: [
    "USFWS · virile crayfish",
    "https://www.fws.gov/sites/default/files/documents/Ecological-Risk-Screening-Summary-Virile-crayfish.pdf#page=4",
  ],
  gear: ["Trap efficiency study", "https://doi.org/10.1071/MF14284"],
  signalGuide: [
    "WDFW · signal crayfish",
    "https://wdfw.wa.gov/species-habitats/species/pacifastacus-leniusculus",
  ],
  wdfw: ["WDFW", "https://wdfw.wa.gov/fishing/basics/crayfish"],
  usv: [
    "USGS · virile",
    "https://nas.er.usgs.gov/Queries/FactSheet.aspx?SpeciesID=215",
  ],
  uss: [
    "USGS · signal",
    "https://nas.er.usgs.gov/Queries/FactSheet.aspx?SpeciesID=200",
  ],
  basin: ["Larson et al. (2010)", "https://doi.org/10.3955/046.084.0112"],
  idaho: ["Idaho Extension", "https://doi.org/10.60841/000000100"],
  mi: [
    "Michigan DNR",
    "https://www.michigan.gov/dnr/-/media/Project/Websites/dnr/Documents/Education/Misc/MI-Crayfish-ID-Guide-62024.pdf?rev=77a14e2f174a4572bcb9a4d3b17ba1d6#page=21",
  ],
  pa: [
    "Pennsylvania Sea Grant",
    "https://seagrant.psu.edu/resources/resource-item/virile-crayfish-ais-fact-sheet/",
  ],
  eu: [
    "Union list guide · p. 34",
    "https://especes-exotiques-envahissantes.fr/wp-content/uploads/2023/02/brochure-ias-of-union-concern-2022_compressed.pdf#page=34",
  ],
  fws: [
    "USFWS · signal",
    "https://www.fws.gov/sites/default/files/documents/2026-01/ecological-risk-screening-summary-signal-crayfish-dec-2025.pdf#page=7",
  ],
  ie: [
    "Biodiversity Data Centre",
    "https://biodiversityireland.ie/crayfish-identification/",
  ],
  impacts: [
    "Native crayfish review",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC11351920/",
  ],
  plants: [
    "Aquatic plant meta-analysis",
    "https://doi.org/10.1007/s00442-008-1180-1",
  ],
  removal: [
    "Hein et al. (2007)",
    "https://jvzlab.limnology.wisc.edu/wp-content/uploads/sites/104/2022/10/Heinetal_07_FreshwaterBiology_cray-removal.pdf",
  ],
  rebound: [
    "Lake Michigan study",
    "https://doi.org/10.1007/s10530-023-03076-6",
  ],
  markets: ["Lionfish market study", "https://doi.org/10.1093/icesjms/fsac205"],
};
export function cite(...ids) {
  return (
    '<span class="sources">' +
    ids
      .map((id) => {
        const [label, url] = sources[id];
        return `<a href="${url.replaceAll("&", "&amp;")}">${label}</a>`;
      })
      .join(" · ") +
    "</span>"
  );
}
const species = [
  {
    key: "virile",
    name: "Virile crayfish",
    latin: "Faxonius virilis",
    status: "Introduced in Washington",
    file: "virile-dorsal.webp",
    width: 1024,
    height: 768,
    alt: "Virile crayfish viewed from above on rock, with its tail fan on the left and pale bumps along both blue claws on the right.",
    credit:
      '<a href="https://commons.wikimedia.org/wiki/File:Faxonius_virilis_-_Katrina_Smith_-_450013454.jpeg">© Katrina Smith, iNaturalist</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>',
    location: "Virile crayfish · Arizona, USA",
    format: "WebP conversion",
    tip: "Follow the dark marks along the segmented abdomen toward the head. On the right, look for rows of pale bumps along the inner edges of both claws. Claw color varies between animals.",
    detail: {
      file: "virile.webp",
      width: 1280,
      height: 853,
      alt: "Front view of a virile crayfish with rows of raised yellow bumps along its green claws.",
      credit:
        '<a href="https://commons.wikimedia.org/wiki/File:Virile_crayfish_(51246969233).jpg">Sam Stukel / USFWS</a> · Public domain',
      location: "Gavins Point National Fish Hatchery, South Dakota",
      title: "Raised bumps on the claws",
      tip: "This front view of a second animal shows how the bumps stand out from the surface of the claw. Compare those rows with the pale patch at each claw joint on a signal crayfish.",
      sources: ["mi", "signalGuide"],
    },
  },
  {
    key: "signal",
    name: "Signal crayfish",
    latin: "Pacifastacus leniusculus",
    status: "Native to Washington",
    file: "signal-dorsal.webp",
    width: 960,
    height: 643,
    alt: "Signal crayfish seen from above in shallow water, with a smooth brown shell and turquoise patches at both claw joints.",
    credit:
      '<a href="https://commons.wikimedia.org/wiki/File:Pacifastacus_leniusculus_01_by-dpc.jpg">© David Pérez (DPC), Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>',
    location: "Signal crayfish · Burgos, Spain",
    tip: "Start at the tip of either claw. Follow the movable finger back to the palm and look for a pale patch at the hinge. In this overhead view the patches are turquoise. Check the broad claws and smooth shell as well.",
    detail: {
      file: "signal-claws.webp",
      width: 960,
      height: 871,
      alt: "A second signal crayfish facing forward underwater. White patches mark the base of the movable finger on each claw.",
      location: "Signal crayfish · Claw joints",
      credit:
        '<a href="https://commons.wikimedia.org/wiki/File:Signal_crayfish_Pacifastacus_leniusculus.JPG">Astacoides, Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>',
      title: "The signal on each claw",
      tip: "On this animal the marks look white. Compare their position with the turquoise patches above. Reflections and viewing angle can obscure the joint, so use more than one feature to identify a crayfish.",
      sources: ["signalGuide"],
    },
  },
];
const rows = [
  [
    "Claw shape",
    [
      "Broad, flattened palms and long fingers. Look for prominent bumps along the inner edge.",
      "usv",
      "mi",
    ],
    [
      "Heavy, relatively smooth claws with a broad palm. The underside is often red.",
      "fws",
      "idaho",
    ],
  ],
  [
    "Carapace",
    [
      "The central strip between the grooves on the back is narrow but open. Look for a spine on the shoulder.",
      "mi",
      "eu",
    ],
    [
      "Smooth shell, two pairs of ridges behind the eyes and no shoulder spines behind the neck groove.",
      "fws",
    ],
  ],
  [
    "Markings",
    [
      "Paired dark blotches may run down the abdomen. Raised bumps on the claws often look pale yellow.",
      "pa",
    ],
    [
      "A pale or turquoise patch commonly appears on top of the claw where the movable finger joins the palm.",
      "idaho",
    ],
  ],
  [
    "Rostrum",
    [
      "Look between the eyes for a broad projection with side spines near the tip and no raised ridge down the middle.",
      "usv",
      "mi",
    ],
    [
      "The sides run nearly parallel before narrowing to a sharp point. Look for a raised ridge along the center.",
      "fws",
    ],
  ],
  [
    "Color variation",
    [
      "Tan through olive brown, sometimes with blue-green claws and orange tips.",
      "pa",
    ],
    [
      "Brown is common. Green, reddish and blue individuals also occur.",
      "idaho",
      "wdfw",
    ],
  ],
  [
    "Adult size",
    [
      "The Union list guide reports an average body length below 10 cm and individuals reaching about 13 cm.",
      "eu",
    ],
    [
      "Adults commonly reach up to 15 cm in total length. USGS gives an average of 50–70 mm for the carapace alone.",
      "ie",
      "uss",
    ],
  ],
  [
    "Habitat",
    [
      "Lakes, ponds and slower reaches of rivers, including vegetated areas with mud, sand or rock.",
      "pa",
    ],
    [
      "Lakes and streams. Rock crevices and submerged wood can provide shelter.",
      "uss",
      "idaho",
    ],
  ],
  [
    "Distribution",
    [
      "Native range includes the Great Lakes and upper Mississippi drainage. Introduced populations occur in the Columbia basin.",
      "pa",
      "basin",
    ],
    [
      "Native to the Pacific Northwest, including the Columbia drainage. Introduced elsewhere, including Europe.",
      "uss",
      "fws",
    ],
  ],
  [
    "Washington status",
    [
      "Introduced. Older basin records use the name <i>Orconectes virilis</i>.",
      "basin",
      "usv",
    ],
    ["Washington’s only native crayfish species.", "wdfw"],
  ],
  [
    "Ecological interactions",
    [
      "Feeding can reduce plant cover and change the abundance of snails and other invertebrates.",
      "pa",
    ],
    [
      "Where the two overlap, signals could face competition for cover or food. How this affects native populations at Lake Wallula remains uncertain.",
      "impacts",
      "basin",
    ],
  ],
];
function specimen(s, base) {
  return `<figure class="specimen"><img loading="lazy" src="${base}assets/${s.file}" alt="${s.alt}" width="${s.width}" height="${s.height}"><figcaption>${s.location}<br>${s.credit} · ${s.format || "Resized WebP"}</figcaption></figure>`;
}
export function virilePhoto(base) {
  return specimen(species[0], base);
}
export function signalPhoto(base) {
  return specimen(species[1], base);
}
function clawView(detail, base) {
  return `<div class="paired profile claw-view">${specimen(detail, base)}<div><small>Closer look</small><h2>${detail.title}</h2>
 <p>${detail.tip} ${cite(...detail.sources)}</p></div></div>`;
}
export function guide(base) {
  const root = base + "identification/";
  const tabs = (active) =>
    `<div class="guide-tabs" role="navigation" aria-label="Species guide">
    ${["Compare", "Virile", "Signal"].map((label, i) => `<a href="${root}${i ? species[i - 1].key + "/" : ""}" ${i === active ? 'aria-current="page"' : ""}>${label}<span>${i ? " crayfish" : " species"}</span></a>`).join("")}
    <a class="jump" href="#features">${active ? "Profile" : "Anatomy"}</a></div>`;
  const facts = (indices) =>
    rows
      .map(
        ([label, ...cells]) =>
          `<section class="trait"><h3>${label}</h3><div class="paired">${indices
            .map((i) => {
              const [fact, ...refs] = cells[i];
              return `<p>${indices.length > 1 ? `<b>${species[i].name}</b>` : ""}${fact} ${cite(...refs)}</p>`;
            })
            .join("")}</div></section>`,
      )
      .join("");
  const caution = `<aside class="caution"><h2>When the clues disagree</h2><p>Color overlaps, and other introduced crayfish occur in Washington. Check several features together. If you can’t see them clearly, record the identification as uncertain. Photograph the back, head and both claws if possible, seek expert review and never move animals between waters. ${cite("wdfw", "idaho")}</p></aside>`;
  const pages = {
    identification: [
      "Crayfish identification",
      "Compare virile and signal crayfish in Washington’s Columbia River basin. Start with the claws, then check the shell and the projection between the eyes.",
      `${tabs(0)}<div class="paired species-pair">${species.map((s) => `<article class="${s.key}"><small>${s.status}</small><h2><a href="${root}${s.key}/">${s.name}</a></h2><i>${s.latin}</i>${specimen(s, base)}</article>`).join("")}</div>
 <p class="note">Both crayfish face right. Compare the claws first, then the shell and abdomen. The photos are at different scales and neither shows a Lake Wallula catch. Color alone cannot identify either species.</p>
 <h2 id="features">Compare the anatomy</h2><p>The carapace is the shell over the head and chest. Its forward projection between the eyes is the rostrum. Compare body lengths using the same endpoints. ${cite("mi")}</p>${facts([0, 1])}${caution}`,
    ],
  };
  species.forEach((s, i) => {
    pages["identification/" + s.key] = [
      s.name,
      s.latin + " · " + s.status,
      `${tabs(i + 1)}<div class="paired profile">${specimen(s, base)}<div><small>Photograph guide</small><h2>Where to look</h2><p>${s.tip} ${cite(i ? "signalGuide" : "pa")}</p></div></div>
 ${clawView(s.detail, base)}
 <h2 id="features">Species profile</h2><div class="single">${facts([i])}</div>${caution}<a class="more" href="${root}">Compare species</a>`,
    ];
  });
  return pages;
}
export function ecology(base, link) {
  return `<article class="field-story">
 <small>Columbia River basin</small>
 <h2>What changes when a second crayfish moves in?</h2>
 <p>A crevice under a river rock can shelter a crayfish from the current and hungry fish. When two species need the same cover, the outcome of a contest over that crevice matters. In the Columbia, the native signal crayfish now shares parts of the river with an introduced competitor. ${cite("impacts", "richland", "lee")}</p>
 <div class="wide-study paired identity-pair">${species.map((s) => `<div>${specimen(s, base)}<h3>${s.name}</h3><i>${s.latin}</i> · ${s.status}</div>`).join("")}</div>
 <p class="fine">Both photographs show the animals from above at different scales. Neither documents a company catch.</p>
 ${link("identification", "Compare identification features")}
 <section><h2>The record in Washington</h2>
 <p>The virile crayfish is native to parts of central and eastern North America, including the Great Lakes and upper Mississippi drainage. Older records call it <i>Orconectes virilis</i>. Discarded live bait can start a new population. Once animals reproduce, connected channels offer routes to other waters. The route into this basin remains uncertain. ${cite("usv", "pa", "basin")}</p>
 <ol class="river-years">
 <li><b>2006</b><div>Washington’s first documented year. USGS lists a September collection in Rufus Woods Lake on the upper Columbia. By 2009, researchers had records from six Washington lakes. ${cite("rufus", "basin")}</div></li>
 <li><b>2020</b><div>Preserved specimens document virile crayfish in the Columbia at Richland and the lower Yakima. Some sightings may describe the same animals. ${cite("richland", "yakima")}</div></li>
 <li><b>2023</b><div>Hanford crews caught 17 virile and 9 signal crayfish in three sampling days. White Bluffs Slough was their furthest upstream detection of virile crayfish that year. <span class="sources">${hnf(14, "Hanford pilot · results")}</span></div></li>
 <li><b>2025</b><div>Within the Reach, crews found virile crayfish as far upstream as the 100-D Area. In a separate reference pool above Priest Rapids Dam, they also found both species. These are detection dates. We cannot tell when the animals arrived or how they crossed between waters. <span class="sources">${hnf(14, "Survey results")} · ${hnf(24, "Collection records")}</span></div></li>
 </ol></section>
 <section><small>Inside the Hanford survey</small><h2>One river, different catches</h2>
 <p>The Hanford team wanted to know whether crayfish could be collected for environmental monitoring. The nearshore sites included groundwater seeps and sediment stations. A trap at one of those sites tells us what entered it there. It cannot stand in for the entire river. <span class="sources">${hnf(9, "Study questions")} · ${hnf(10, "Site selection")}</span></p>
 <div class="wide-study">${surveyMap(base)}</div>
 <p>In 2023 crews used canned cat food and surface floats. In 2025 they switched to raw chicken, used submerged anchors, soaked traps for about 24 hours and searched additional habitat. The 189 animals caught over two trap nights in 2025 include the upstream reference samples. Trap totals and comparable trap-hours are missing. We cannot infer population growth from the larger catch. <span class="sources">${hnf(12, "Trapping methods")} · ${hnf(14, "Catch totals")}</span></p>
 <aside class="field-note"><small>Inside a trap</small><h3>Twice the median mass</h3>
 <p>In 2023, median individual mass was <strong>28 g for virile</strong> and <strong>14 g for signal</strong> crayfish. No individual weights were taken in 2025. Crews saw signs consistent with virile crayfish eating signals inside traps. Confinement brings animals together. The observation leaves open how often this happens in the river.</p>
 <span class="sources">${hnf(14, "Mass comparison")} · ${hnf(16, "Figure 3-2")} · ${hnf(18, "Field observations")}</span></aside>
 <p>The report flags possible risks to fall Chinook eggs and sensitive snails. Virile crayfish appeared to favor backwaters and current seams with large rock cover. Whether they regularly reach spawning gravel in fast current is an open question. The authors recommend further study and raise the possibility of control. They did not measure local salmon losses or demonstrate that the invader has displaced native signals. <span class="sources">${hnf(8, "Ecological concerns")} · ${hnf(18, "Discussion and recommendations")}</span></p></section>
 <section><h2>What other waters tell us</h2>
 <h3>Competition for shelter</h3><p>In experiments associated with England’s River Lee, virile crayfish outcompeted signal crayfish for shelter. Both species are introduced there. That result gives us a reason to look for competition over cover here. The effects of sharing food and shelter on native survival at Lake Wallula remain unknown. ${cite("lee", "impacts")}</p>
 <h3>Plants, snails and fish</h3>
 <p>Virile crayfish eat aquatic plants and fish eggs. In experimental pools, researchers found fewer snails at higher crayfish biomass. Removing vegetation can also take away cover used by invertebrates. That can change the food available to fish. A study of red swamp crayfish illustrates plant damage in a different species. The size of any local food-web effect still needs testing. ${cite("virileRisk", "snails", "plants")}</p>
 <p>Moving live crayfish can also carry pathogens. Crayfish plague has harmed susceptible species elsewhere. We have no local outbreak to report. ${cite("impacts", "fws")}</p></section>
 <section><small>Our proposal at Lake Wallula</small><h2>Who pays for the next trap lift?</h2>
 <p>Our founder saw virile crayfish dominate some Lake Wallula catches. Those informal observations prompted this business idea. They cannot supply a local population estimate. The Hanford monitoring pilot is a separate source of evidence.</p>
 <p>A sale could cover part of the labor, fuel and monitoring behind a trap lift. If authorized, we would target invasive virile crayfish for wholesale seafood, record native bycatch and reduce effort or stop where the work harms native species. A buyer’s demand for a steady supply can pull a removal fishery in the wrong direction. We would accept smaller landings, never cultivate these animals or introduce them to keep a market supplied. ${cite("markets")}</p>
 <dl class="outcomes"><dt>Population suppression</dt><dd>Keep invasive numbers lower through repeated removal. This is the first outcome we would test.</dd>
 <dt>Local elimination</dt><dd>Remove every invader from a defined site and monitor for survivors and recolonization. Empty traps alone cannot establish success.</dd>
 <dt>Basin-wide eradication</dt><dd>Eliminate the species across all connected waters. We have no evidence that this is feasible in the Columbia basin.</dd></dl>
 <p>In Wisconsin, trapping and increased fish predation together reduced rusty crayfish catch rates. A Lake Michigan study found evidence of compensation after removal. Both studied rusty crayfish. Neither predicts the response of virile crayfish here. ${cite("removal", "rebound")}</p>
 <p>We would compare similar removal and comparison sites over time, keep gear, bait and soak times consistent, and record empty traps, uncertain identifications and native catches. A decline in catch per trap-hour alone would leave the most important question open. Are native crayfish and the aquatic communities around them doing better? ${cite("gear")}</p>
 <div class="story-links">${link("reports", "Monitoring plans")}${link("research", "Research archive")}${link("food-safety", "Food safety & quality")}</div></section>
 </article>`;
}
