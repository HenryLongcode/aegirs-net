// Each fact travels with the same sources in the comparison and both profiles.
export const sources = {
  gear: [
    "Trap efficiency study",
    "https://vfa.vic.gov.au/recreational-fishing/fisheries-management/changes-ahead-for-yabby-fishing-gear/frequently-asked-questions/Effects-of-gear-type%2C-entrance-size-and-soak-time-on-trap-efficiency-for-freshwater-crayfish.pdf",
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
  basin: [
    "Larson et al. (2010)",
    "https://experts.illinois.edu/en/publications/widespread-distribution-of-the-non-native-northern-crayfish-orcon/",
  ],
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
    "https://pubmed.ncbi.nlm.nih.gov/18941787/",
  ],
  removal: [
    "Hein et al. (2007)",
    "https://jvzlab.limnology.wisc.edu/wp-content/uploads/sites/104/2022/10/Heinetal_07_FreshwaterBiology_cray-removal.pdf",
  ],
  rebound: ["Lake Michigan study", "https://pubmed.ncbi.nlm.nih.gov/37362907/"],
  markets: [
    "Lionfish market study",
    "https://academic.oup.com/icesjms/article/80/1/31/6884606",
  ],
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
    height: 853,
    alt: "Front view of a virile crayfish with rows of raised yellow bumps along its green claws.",
    credit:
      '<a href="https://commons.wikimedia.org/wiki/File:Virile_crayfish_(51246969233).jpg">Sam Stukel / USFWS</a> · Public domain',
    location: "Gavins Point National Fish Hatchery, South Dakota",
    tip: "Look along the inner edge of the palm for raised bumps. This front view shows their relief. A view from above is better for checking the rostrum and the grooves on the back.",
  },
  {
    key: "signal",
    name: "Signal crayfish",
    latin: "Pacifastacus leniusculus",
    status: "Native to Washington",
    height: 799,
    alt: "Side view of a signal crayfish on lake stones, with a smooth olive shell and thick claws.",
    credit:
      '<a href="https://commons.wikimedia.org/wiki/File:Signal_Crayfish_Roger_Tabor_(USFWS)_(6092822807).jpg">Roger Tabor / USFWS</a> · <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>',
    location: "Lake Quinault, Washington",
    tip: "Notice the smooth shell and heavy claws. The angle makes the pale patch at the finger joint hard to see. A faint or obscured patch alone cannot rule out a signal crayfish.",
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
export function guide(base) {
  const root = base + "identification/";
  const tabs = (active) =>
    `<div class="guide-tabs">${["Compare", "Virile", "Signal"].map((label, i) => `<a href="${root}${i ? species[i - 1].key + "/" : ""}" ${i === active ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</div>`;
  function specimen(s) {
    return `<figure class="specimen"><img src="${base}assets/${s.key}.webp" alt="${s.alt}" width="1280" height="${s.height}"><figcaption>${s.location}<br>${s.credit} · Resized WebP</figcaption></figure>`;
  }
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
      "A field guide to two species in Washington’s Columbia River basin. Start with the claws, then check the shell and the projection between the eyes.",
      `${tabs(0)}<div class="paired">${species.map((s) => `<article><small>${s.status}</small><h2><a href="${root}${s.key}/">${s.name}</a></h2><i>${s.latin}</i>${specimen(s)}</article>`).join("")}</div>
 <p class="note">These reference photographs show different angles and scales. Neither documents a Lake Wallula catch. Color alone cannot identify either species.</p>
 <h2>Compare the anatomy</h2><p>The carapace is the shell over the head and chest. Its forward projection between the eyes is the rostrum. Compare body lengths using the same endpoints. ${cite("mi")}</p>${facts([0, 1])}${caution}`,
    ],
  };
  species.forEach((s, i) => {
    pages["identification/" + s.key] = [
      s.name,
      s.latin + " · " + s.status,
      `${tabs(i + 1)}<div class="paired profile">${specimen(s)}<div><small>Photograph guide</small><h2>Where to look</h2><p>${s.tip} ${cite(i ? "fws" : "mi")}</p></div></div>
 <h2>Species profile</h2><div class="single">${facts([i])}</div>${caution}<a class="more" href="${root}">Compare species</a>`,
    ];
  });
  return pages;
}
export const ecology = `
<h2>How a population takes hold</h2>
<p>Discarded live bait can carry crayfish into a new waterbody. If enough individuals survive and reproduce, their offspring can spread along connected waterways. Researchers have documented virile crayfish in Washington’s Columbia basin. The route by which they first arrived remains uncertain. ${cite("pa", "basin")}</p>
<h2>Who gets the shelter?</h2>
<p>When two crayfish need the same crevice, one may have to feed in the open, where predators can find it. Competition for food or cover could reduce growth or survival in native crayfish. We don’t know how often that happens at Lake Wallula. ${cite("impacts", "basin")}</p>
<p>Moving crayfish can also move pathogens. Crayfish plague is one example of a disease that has harmed susceptible crayfish populations elsewhere. The risk depends on the pathogen and host. We have no evidence to report of an outbreak here. ${cite("impacts", "fws")}</p>
<h2>Changes through the food web</h2>
<p>Crayfish can eat or cut submerged plants. When plant cover thins, invertebrates lose shelter. Crayfish also eat snails and other small animals, changing the prey available to fish. Habitat and species composition influence how far these changes spread. ${cite("plants", "pa")}</p>
<h2>What removal can tell us</h2>
<p>In a Wisconsin lake, intensive trapping and increased fish predation together reduced rusty crayfish catch rates. Researchers in Lake Michigan found evidence that the population could compensate for removals. Both studies concerned rusty crayfish. Neither predicts the outcome for virile crayfish in a Columbia River reservoir. ${cite("removal", "rebound")}</p>
<p>Traps can miss small crayfish. Temperature, gear and time in the water also complicate comparisons. We propose repeating surveys at comparable sites with and without removal and tracking native catches separately. A decline in catch per trap-hour alone cannot establish recovery. ${cite("removal", "gear")}</p>
<h2>Control comes first</h2>
<p>A buyer who wants a steady supply can give harvesters a reason to keep an invasion going. Studies of commercial lionfish removal illustrate this economic tension in another fishery. ${cite("markets")}</p>
<p>Our priority is to reduce pressure on native crayfish. We oppose cultivation, stocking and moving invasive crayfish to new waters. We would accept a shrinking supply and reconsider harvest if monitoring showed harm to native species. Commercial activity remains subject to approval.</p>`;
