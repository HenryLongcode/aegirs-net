import { cite } from "./guide.mjs";
import assert from "node:assert/strict";
const groups = ["virile", "signal", "uncertain"];
const events = [
  "Petition submission",
  "Acknowledgment",
  "Agency decision",
  "Rule change",
];
function fields(record, keys) {
  assert.deepEqual(
    Object.keys(record).sort(),
    keys.split(" ").sort(),
    "Unexpected or missing fields: " + keys,
  );
}
function date(value) {
  assert(
    typeof value === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      new Date(value).toISOString().startsWith(value),
    "Use a real calendar date",
  );
}
function text(value) {
  assert(
    typeof value === "string" &&
      value.trim() &&
      !/[°<>]|\d+\.\d{3,}/.test(value),
    "Use plain public text without coordinates",
  );
  return value.replaceAll("&", "&amp;");
}
function positive(x) {
  assert(Number.isFinite(x) && x > 0, "Expected positive number");
}
export function cpue(count, traps, hours) {
  assert(
    Number.isSafeInteger(count) && count >= 0,
    "Expected nonnegative whole catch",
  );
  positive(traps);
  assert(Number.isSafeInteger(traps));
  positive(hours);
  const effort = traps * hours;
  positive(effort);
  assert(Number.isFinite(count / effort));
  return count / effort;
}
const format = (x) =>
  x.toLocaleString("en-US", { maximumSignificantDigits: 4 });
function table(caption, columns, rows) {
  return `<table><caption>${caption}</caption><thead><tr>${columns.map((c) => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${rows.map(([name, ...values]) => `<tr><th scope="row">${name}</th>${values.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function uniqueIds(records) {
  const ids = new Set();
  for (const { id } of records) {
    assert(
      typeof id === "string" && /^[a-z0-9_-]{1,32}$/i.test(id),
      "Use a short non-location ID",
    );
    assert(!ids.has(id.toLowerCase()), "Duplicate ID");
    ids.add(id.toLowerCase());
  }
}
function rejectDuplicates(records, key) {
  assert.equal(
    new Set(records.map(key)).size,
    records.length,
    "Duplicate record",
  );
}
function sample(s) {
  fields(
    s,
    "id date waterbody region trap bait traps soakHours temperatureC habitat virile signal uncertain individuals",
  );
  date(s.date);
  assert(
    [s.region, s.waterbody].every(
      (v) => typeof v === "string" && /^[\p{L} ’'–-]+$/u.test(v),
    ),
    "Use broad place names only",
  );
  assert(Number.isFinite(s.temperatureC), "Temperature in Celsius required");
  const rates = groups.map((g) => cpue(s[g], s.traps, s.soakHours));
  const peak = Math.max(...rates);
  const tally = Object.fromEntries(groups.map((g) => [g, 0]));
  uniqueIds(s.individuals);
  const measures = s.individuals.map((m) => {
    fields(m, "id group carapaceMm totalMm");
    assert(
      groups.includes(m.group) && ++tally[m.group] <= s[m.group],
      "Measurement exceeds count",
    );
    assert(m.carapaceMm !== null || m.totalMm !== null);
    for (const v of [m.carapaceMm, m.totalMm]) if (v !== null) positive(v);
    if (m.carapaceMm && m.totalMm) assert(m.carapaceMm <= m.totalMm);
    return [m.id, m.group, m.carapaceMm ?? "—", m.totalMm ?? "—"];
  });
  return `<article class="sample"><small>${s.date} · ${s.id}</small><h3>${text(s.waterbody)}</h3>
 <p>${text(s.region)} · ${text(s.habitat)} · ${s.temperatureC} °C</p>
 <p>${s.traps} traps (${text(s.trap)}) · Bait — ${text(s.bait)} · ${s.soakHours} hours each · ${format(s.traps * s.soakHours)} trap-hours</p>
 ${table(
   "Catch summary",
   ["Group", "Count", "Per trap-hour"],
   groups.map((g, i) => [g, s[g], format(rates[i])]),
 )}
 <figure class="rates"><figcaption>Catch per trap-hour · this sample</figcaption>
 ${groups.map((g, i) => `<div>${g}<span aria-hidden="true"><i style="width:${peak ? (rates[i] / peak) * 100 : 0}%"></i></span>${format(rates[i])}</div>`).join("")}</figure>
 ${measures.length ? table("Individuals · dash means unmeasured", ["ID", "Group", "Carapace (mm)", "Total (mm)"], measures) : ""}</article>`;
}
function milestone(e) {
  fields(e, "date type agency summary source verified");
  date(e.date);
  assert(
    events.includes(e.type) && e.verified === true,
    "Verify the event and its type",
  );
  const url = new URL(e.source);
  assert(
    url.protocol === "https:" && !url.username && !url.password,
    "Use a public HTTPS source",
  );
  return `<li><time datetime="${e.date}">${e.date}</time><h3>${e.type}</h3><p>${text(e.summary)}</p><a href="${url.href.replaceAll("&", "&amp;")}">${text(e.agency)} · Public record</a></li>`;
}
function latest(records, render) {
  return [...records]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(render)
    .join("");
}
export function evidence(samples, timeline) {
  assert(Array.isArray(samples) && Array.isArray(timeline));
  uniqueIds(samples);
  // Flag identical submissions even when copied under a different ID.
  rejectDuplicates(samples, ({ id, individuals, ...data }) =>
    JSON.stringify(Object.entries(data).sort()),
  );
  rejectDuplicates(timeline, (e) =>
    JSON.stringify([
      e.date,
      e.type,
      e.agency?.trim().toLowerCase(),
      new URL(e.source).href,
    ]),
  );
  return `<div class="guide-tabs"><a href="#monitoring">Monitoring</a><a href="#timeline">Timeline</a><a href="#updates">Updates</a></div>
 <section><small>Historical observation</small><h2>What prompted the proposal</h2>
 <p>Our founder saw virile crayfish dominate catches in parts of the Lake Wallula basin. Some catches included few native signal crayfish. We keep those informal observations separate from standardized catch summaries.</p></section>
 <section id="monitoring"><small>Standardized measurements</small><h2>Catch and effort</h2>
 <p>For each group, catch per unit effort (CPUE) equals the number caught divided by total trap-hours. Multiply the number of valid traps by their shared soak time in hours to get total trap-hours. Empty traps count toward effort. We keep uncertain identifications separate.</p>
 ${latest(samples, sample) || '<p class="note">No standardized samples have been published. Catch tables and charts will appear with reviewed measurements.</p>'}
 <h3>What we can conclude</h3><p>We have no population trend or recovery finding to report. Compare only similar gear, bait, soak times, habitats and seasons. A higher catch rate could reflect differences in capture probability. ${cite("gear")}</p></section>
 <section id="timeline"><small>Public records</small><h2>Regulatory timeline</h2>
 <p>We list submissions, acknowledgments, agency decisions and rule changes only when we can link to a verified public record. An acknowledgment confirms receipt only.</p>
 ${timeline.length ? `<ol class="timeline">${latest(timeline, milestone)}</ol>` : '<p class="note">No verified public milestones have been posted. Commercial activities remain subject to approval.</p>'}</section>
 <h2 id="updates">Project updates</h2>`;
}
