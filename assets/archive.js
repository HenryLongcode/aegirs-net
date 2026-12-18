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
  for (const row of rows) {
    const match =
      terms.every((t) => textIndex.get(row).includes(t)) &&
      controls.every(
        (c) => !c.value || row.dataset[c.name].split("|").includes(c.value),
      );
    if (match) available.add(row.dataset.place);
    row.hidden = !match || Boolean(active && active !== row.dataset.place);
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
      document.querySelector('.place[aria-pressed="true"] b').textContent
    : "";
  const msg =
    (total
      ? total + " of " + rows.length + " source records"
      : "No matching source records. Try resetting the filters.") + area;
  message.textContent = msg;
  document.querySelector("#map-results").textContent = msg;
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
applyFilters();
