import assert from "node:assert/strict";
import { checkDate, publicLink, publicText } from "./content.mjs";
import { virilePhoto } from "./guide.mjs";

const historyTypes = [
  "Business concept",
  "Development paused",
  "Agency discussions",
];
const agencyTypes = [
  "Petition submission",
  "Acknowledgment",
  "Agency decision",
  "Rule change",
];

function displayDate(value) {
  // Preserve the precision of the source. Never print an invented day or month.
  const [year, month, day] = value.split("-");
  if (!month) return year;
  return new Date(value + (day ? "" : "-01")).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: day ? "numeric" : undefined,
  });
}
function time(value) {
  return `<time datetime="${value}">${displayDate(value)}</time>`;
}
function plain(value) {
  publicText(value);
  return value.replaceAll("&", "&amp;");
}

export function milestones(records) {
  if (!records.length)
    return {
      list: '<p class="note">No verified milestones have been posted.</p>',
    };
  const seen = new Set();
  const items = records.map((r) => {
    const history = historyTypes.includes(r.type);
    const snapshot = Object.hasOwn(r, "asOf");
    const keys = [
      "type",
      "summary",
      "source",
      "verified",
      snapshot ? "asOf" : "date",
    ];
    assert(r.verified === true, "Verify each milestone before publication");
    const when = snapshot ? r.asOf : r.date;
    let citation = "";
    let source = r.source;
    let title = r.type;
    assert(typeof when === "string", "Missing milestone date");
    if (history) {
      assert(
        !snapshot && r.source === "Company history",
        "Check the company history",
      );
      assert(
        /^[1-9]\d{3}(-(?:0[1-9]|1[0-2]))?$/.test(when),
        "Use a year or month",
      );
      if (Object.hasOwn(r, "through")) {
        keys.push("through");
        assert(
          /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(r.through) && r.through > when,
          "Invalid history range",
        );
      }
    } else {
      assert(agencyTypes.includes(r.type), "Unknown agency milestone");
      assert(
        !snapshot || r.type === "Acknowledgment",
        "Only receipt may use an as-of date",
      );
      checkDate(when);
      if (snapshot) {
        keys.push("status");
        title = plain(r.status);
      }
      keys.push("agency");
      const url = new URL(publicLink(r.source));
      source = url.href;
      assert(
        !/\/petitions\/.*\.pdf/i.test(decodeURIComponent(url.pathname)),
        "Use a public register link for petitions",
      );
      citation = `<a href="${url.href.replaceAll("&", "&amp;")}">${plain(r.agency)} · ${url.pathname.endsWith("/regulations/petitions") ? "Petition register" : "Public record"}</a>`;
    }
    assert.deepEqual(
      Object.keys(r).sort(),
      keys.sort(),
      "Unexpected timeline field",
    );
    const key = JSON.stringify([
      when,
      r.type,
      r.agency?.trim().toLowerCase(),
      source,
    ]);
    assert(!seen.has(key), "Duplicate record");
    seen.add(key);
    const stamp =
      (snapshot ? "As of " : "") +
      time(when) +
      (r.through ? " – " + time(r.through) : "");
    return {
      when,
      stamp,
      title,
      content: `<div class="event-date">${stamp}</div><h4>${title}</h4><p>${plain(r.summary)}</p>${citation}`,
    };
  });
  // File order breaks same-day ties. The last record drives the latest-update link.
  items.sort((a, b) => a.when.localeCompare(b.when));
  return {
    latest: items.at(-1),
    list: `<ol class="timeline">${items
      .map(
        ({ content }, i) =>
          `<li${i === items.length - 1 ? ' id="latest-milestone"' : ""}>${content}</li>`,
      )
      .join("")}</ol>`,
  };
}

function cite(...codes) {
  const links = codes.map((code) => {
    const book = code.includes("-") ? "WAC" : "RCW";
    return `<a href="https://app.leg.wa.gov/${book}/default.aspx?cite=${code}">${book} ${code}</a>`;
  });
  return `<span class="sources">${links.join(" · ")}</span>`;
}

const comparison = [
  [
    "Classification",
    `Washington lists the entire Cambaridae family, including virile crayfish (<i>Faxonius virilis</i>), as Prohibited Level 3. This category covers moderate to high invasive risk.${cite("220-640-050", "77.135.030")}`,
    `Remove virile crayfish from the family-wide listing and assess them separately. We favor Regulated Type A if the statutory criteria are met. These include a beneficial use and low to moderate risk manageable under agency oversight, potentially within a limited area.${cite("77.135.030", "220-640-060")}`,
  ],
  [
    "Commercial harvest",
    `The shellfish list names <i>Pacifastacus</i> as crawfish. Virile crayfish belong to <i>Faxonius</i>. The commercial crawfish rule sets pot, area, season and catch restrictions. A pot license alone cannot authorize this fishery.${cite("220-320-010", "220-340-700")}`,
    "Authorize targeted removal only from designated Washington waters with established populations. Verify species at each lift, protect native signal crayfish and record catch, effort and bycatch.",
  ],
  [
    "Live handling",
    `The general capture rule requires immediate return to the same water or immediate killing and removal beyond the riparian perimeter. Dead specimens taken from state waters may be possessed. The narrow permits for research, display and WDFW-supervised control do not authorize wholesale supply.${cite("220-640-120", "220-640-100")}`,
    "Allow secure live transport, temporary holding and purging under defined conditions. Track each harvest lot to an authorized food-market recipient, such as a restaurant or dealer. Keep animals and wastewater out of other waterways.",
  ],
  [
    "Fishing bait",
    `The prohibited-species rule bars both live and dead use as bait. The general freshwater bait exceptions do not override that ban.${cite("220-640-120", "220-310-070")}`,
    "The petition does not seek live bait use. Processed fishing bait remains a possible future category. Dead or processed bait would need separate evaluation under bait and biosecurity rules. We offer no bait products.",
  ],
];

export function journey(records, origin, base, name) {
  const { list, latest } = milestones(records);
  return `<section id="timeline" aria-labelledby="journey-title">
  <div class="journey-lead">
    <div><small>Lake Wallula · Founder observations</small>
      <h2 id="journey-title">Making a Fishery <span>Possible.</span></h2>
      ${origin}
      <p>Every trap lift costs time and fuel, even when the pot comes up empty. Our founder wondered whether selling the invasive catch to restaurants could pay for the next lift and keep removal going.</p>
      ${latest ? `<div class="status-link">${latest.stamp}<br><a class="more" href="#latest-milestone">${latest.title}</a></div>` : ""}
    </div>
    <div class="journey-photo">${virilePhoto(base)}<p>Reference photograph from outside the basin. No company harvest is shown.</p></div>
  </div>
  <div class="journey-record">
    <div><small>Company history and public records</small><h3>Our regulatory journey</h3>
      ${list}
    </div>
    <div><aside class="petition-process" aria-labelledby="process-title">
      <small>Washington rulemaking</small><h3 id="process-title">What can a petition change?</h3>
      <p>Anyone may ask an agency to adopt, amend or repeal a rule. Within 60 days of submission, the agency must either explain a denial in writing or begin rulemaking.</p>
      <p>If WDFW begins rulemaking, the public can comment on the proposed rule before a final decision. The deadline covers the initial response. Adoption and an effective date would come separately.</p>
      ${cite("34.05.330", "34.05.320")}
      <p class="permission">Receipt and staff review convey no endorsement or permission to operate. We are taking no orders or deposits.</p>
    </aside>
    ${name ? `<p class="journey-name">We originally registered the business as Aegir’s Net. We later rebranded as ${name}. <a href="${base}story/">Read our story</a></p>` : ""}</div>
  </div>
  <div class="framework">
    <small>Washington law and our petition</small><h3>What would change?</h3>
    <p>State law restricts possession, introduction and trade in prohibited species unless a rule, permit or department authorization allows it. A market for live crayfish would need a way to keep animals under control from the trap to the kitchen.${cite("77.135.040")}</p>
    ${comparison
      .map(
        ([
          topic,
          law,
          request,
        ]) => `<div class="rule-pair"${topic === "Fishing bait" ? ' id="bait-rules"' : ""}><h4>${topic}</h4>
      <div><strong>Current law</strong><p>${law}</p></div>
      <div><strong>Proposed approach</strong><p>${request}</p></div>
    </div>`,
      )
      .join("")}
  </div>
  <div class="journey-close">
    <div><small>Proposed safeguards</small><h3>If catches fall</h3>
      <p>If removal works, there may be less to sell. We would accept smaller landings instead of trying to maintain an invasive population. Our proposal limits supply to authorized Washington harvests, restricts live imports and bars unauthorized breeding, propagation, stocking and release.</p>
      <p>Secure containers, records of each transfer, equipment sanitation and wastewater controls would help prevent escape, disease transmission and introductions into uninvaded waters.</p>
      <a class="more" href="${base}science/">How we would measure progress</a>
    </div>
    <div><small>Before any sale</small><h3>Permissions still needed</h3>
      <p>Even with reclassification, we would need effective rules and all applicable licenses and permits for the waterbody, gear, harvest, live movement and holding. We would also need to confirm dealer or buyer requirements, any exemptions, food safety controls and any processing licenses.</p>
      ${cite("220-340-700", "77.65.280", "69.07.040")}
      <p><strong>Commercial purchasing remains disabled.</strong></p>
      <a class="more" href="${base}research/regulations/">Regulatory archive</a>
    </div>
  </div>
</section>`;
}
