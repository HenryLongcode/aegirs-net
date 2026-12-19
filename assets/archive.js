const rows = [...document.querySelectorAll(".record")];
const controls = [...document.querySelectorAll(".selectors select")];
const search = document.querySelector('input[type="search"]');
const buttons = [...document.querySelectorAll("[data-site]")];
const message = document.getElementById("results");
const textIndex = new Map(
  rows.map((row) => [
    row,
    [row.id, row.textContent, row.dataset.waters, row.dataset.alias]
      .join(" ")
      .toLowerCase(),
  ]),
);
let active = "";
function applyFilters() {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  const available = new Set();
  let total = 0;
  const taxon = controls.find((c) => c.name === "taxa").value;
  const water = controls.find((c) => c.name === "waters").value;
  for (const row of rows) {
    const match =
      terms.every((t) => textIndex.get(row).includes(t)) &&
      controls.every(
        (c) => !c.value || row.dataset[c.name].split("|").includes(c.value),
      );
    const areas = row.dataset.virile
      ? (taxon
          ? row.dataset[taxon] || ""
          : row.dataset.virile + "|" + row.dataset.signal
        )
          .split("|")
          .filter((k) =>
            water === "Priest Rapids pool"
              ? k === "A"
              : water === "Hanford Reach"
                ? k !== "A"
                : true,
          )
      : [row.dataset.place];
    if (match) for (const area of areas) available.add(area);
    row.hidden = !match || Boolean(active && !areas.includes(active));
    if (!row.hidden) total++;
  }
  for (const shelf of document.querySelectorAll(".shelf"))
    shelf.hidden = !shelf.querySelector(".record:not([hidden])");
  for (const button of buttons) {
    const site = button.dataset.site;
    button.setAttribute("aria-pressed", String(active === site));
    button.disabled = !available.has(site);
    if (button.classList.contains("pin")) button.hidden = button.disabled;
  }
  const area = active
    ? " · " +
      document.querySelector('[data-site][aria-pressed="true"] b').textContent
    : "";
  const msg =
    (total
      ? total + " of " + rows.length + " source records"
      : "No matching source records. Try resetting the filters.") + area;
  message.textContent = msg;
  document.querySelector("#map-results").textContent = msg;
  document.querySelector("#reach-results").textContent = msg;
}
function reset() {
  active = "";
  search.value = "";
  for (const c of controls) c.value = "";
  applyFilters();
}
for (const b of buttons)
  b.onclick = () => {
    active = active === b.dataset.site ? "" : b.dataset.site;
    applyFilters();
  };
for (const c of [search, ...controls])
  c.addEventListener("input", applyFilters);
document.querySelector("#reset").onclick = reset;
document.querySelector("#clear-area").onclick = reset;
document.querySelector("#clear-reach").onclick = reset;
applyFilters();
