import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const labels = {
  reference: "Virile crayfish · Species reference",
  photo: "Product photograph",
};
const stages = ["Proposed", "In development", "Research concept", "On hold"];
export const warning =
  "Live crayfish are unavailable. Wholesale supply is subject to regulatory approval. We accept no orders, deposits, reservations, purchase commitments or live transport requests.";
function required(value) {
  assert(typeof value === "string" && value.trim(), "Missing catalog text");
}
function address(value) {
  if (value != null)
    assert(
      /^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(value),
      "Invalid public inbox",
    );
}
function checkMedia(media) {
  assert(Object.hasOwn(labels, media.kind), "Label the image source");
  assert(
    /^[\w-]+\.(webp|jpg|png)$/.test(media.file) &&
      existsSync("assets/" + media.file),
    "Missing catalog image",
  );
  required(media.alt);
  required(media.credit);
  assert(
    media.kind === "reference"
      ? media.file === "virile.webp"
      : /^photo-[a-f0-9]{20}\.webp$/.test(media.file),
    "Use a credited virile reference or an approved product photograph",
  );
}
export function validate(products, markets) {
  const slugs = new Set(),
    skus = new Set();
  assert.equal(
    products.length,
    1,
    "Only the wholesale live crayfish proposal is active",
  );
  assert.equal(products[0].slug, "live-crayfish");
  assert.equal(products[0].market, "seafood");
  assert.deepEqual(Object.keys(markets), ["seafood"]);
  for (const [key, m] of Object.entries(markets)) {
    assert(/^[a-z][a-z0-9-]*$/.test(key));
    for (const value of [m.label, m.text, m.prompt, m.topic]) required(value);
    address(m.email);
  }
  for (const p of products) {
    for (const field of [
      "slug",
      "name",
      "summary",
      "description",
      "species",
      "question",
    ])
      required(p[field]);
    assert(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) && !slugs.has(p.slug),
      "Invalid or duplicate product slug",
    );
    slugs.add(p.slug);
    assert(Object.hasOwn(markets, p.market), "Unknown market");
    assert(
      stages.includes(p.status) && p.regulatory.available === false,
      "Only unavailable concepts may be published",
    );
    required(p.regulatory.prerequisites);
    checkMedia(p.media);
    if (p.packaging) {
      checkMedia(p.packaging);
      assert.equal(p.packaging.kind, "photo");
    }
    assert(Array.isArray(p.variants));
    assert(
      p.specifications &&
        typeof p.specifications === "object" &&
        !Array.isArray(p.specifications),
    );
    for (const key of Object.keys(p.specifications)) {
      required(key);
      assert(
        !/^(species|package weight|seasonal availability|wholesale pricing|delivery restrictions)$/i.test(
          key,
        ),
        "Duplicate specification",
      );
    }
    for (const value of [
      ...Object.values(p.specifications),
      p.season,
      p.deliveryRestrictions,
    ])
      if (value !== null) required(value);
    for (const item of [p, ...p.variants]) {
      required(item.name);
      if (item.sku !== null) {
        assert(
          /^[A-Z0-9_-]+$/.test(item.sku) && !skus.has(item.sku),
          "Invalid or duplicate SKU",
        );
        skus.add(item.sku);
      }
      assert(
        item.packageWeightGrams === null ||
          (Number.isFinite(item.packageWeightGrams) &&
            item.packageWeightGrams > 0),
      );
      assert(
        item.checkoutRef === null &&
          item.inventory === null &&
          item.wholesalePrice === null,
        "Keep checkout, inventory and price fields null on Pages",
      );
    }
  }
}
export function catalog(
  products,
  markets,
  { base, esc, link, photo, photos, name, email },
) {
  products = products.map((p) => {
    const shot = photos["product-" + p.slug];
    return shot
      ? {
          ...p,
          media: {
            ...shot,
            kind: "photo",
            credit: [
              shot.caption,
              shot.date,
              shot.species,
              shot.credit,
              shot.license,
              shot.source,
            ]
              .filter(Boolean)
              .join(" · "),
          },
        }
      : p;
  });
  validate(products, markets);
  address(email || null);
  const url = (p) => base + "products/" + p.slug + "/";
  const media = (m) =>
    `<figure class="product-art ${m.kind}"><img src="${base}assets/${m.file}" alt="${esc(m.alt)}"${m.kind === "reference" ? ' width="1280" height="853"' : ""}><figcaption>${labels[m.kind]} · ${esc(m.credit)}</figcaption></figure>`;
  const status = (p) =>
    `<div class="stage"><span>${esc(p.status)}</span><strong>Unavailable</strong></div>`;
  const inquiry = (key, label) =>
    `<a class="more" href="${base}contact/?topic=${key}">${esc(label)}</a>`;
  const [live] = products;
  const market = markets[live.market];
  const feature = `<article class="offering">${media(live.media)}
 <div>${status(live)}<h2>${esc(live.name)}</h2><p class="taxon"><a href="${base}identification/virile/">${esc(live.species)}</a></p>
 <p>${esc(live.summary)}</p>
 <div class="actions"><a class="btn arrow" href="${url(live)}">View specifications</a>${link("wholesale", "Wholesale inquiries")}</div>
 </div></article>`;
  const strip = `<section class="wrap range"><small>Seafood wholesale</small>
 ${feature}<p class="notice">${warning}</p></section>`;
  const pages = {
    products: [
      "Wholesale live crayfish",
      `Explore proposed wholesale supply of live virile crayfish from ${name}. No orders are being accepted.`,
      `<section class="wrap range catalog"><small>Seafood wholesale</small><h1>Product catalog</h1>
 ${feature}<p class="notice">${warning}</p></section>`,
    ],
    wholesale: [
      "Wholesale",
      "Wholesale inquiries about live virile crayfish for restaurants, distributors and specialty seafood retailers.",
      `<section class="guide-head"><div class="wrap"><small>Live crayfish</small><h1>Wholesale partnerships</h1>
 <p>Help shape our proposed wholesale program for live virile crayfish from the Columbia River basin.</p></div></section>
 <div class="wrap"><p class="notice">${warning}</p>
 <section class="partner"><div><small>${esc(market.topic)}</small><h2>${esc(market.label)}</h2><p>${esc(market.text)}</p>${inquiry(live.market, "Prepare a seafood inquiry")}</div>
 <div class="related">${media(live.media)}<a class="more" href="${url(live)}">Live crayfish specifications</a></div></section>
 ${photo(photos.processing)}
 <div class="trade"><h2>Supply and stewardship</h2><p>We would source only from authorized removal of invasive virile crayfish. We won’t cultivate them to meet demand or promise steady volumes. Monitoring native crayfish would remain part of any supply plan.</p>${link("science", "Our approach")} ${link("food-safety", "Food safety & quality")}</div></div>`,
    ],
  };
  for (const p of products) {
    const specs = {
      Species: p.species,
      ...p.specifications,
      "Package weight":
        p.packageWeightGrams === null ? null : p.packageWeightGrams + " g",
      "Seasonal availability": p.season,
      "Wholesale pricing": null,
      "Delivery restrictions": p.deliveryRestrictions,
    };
    const pending = Object.keys(specs).filter((k) => specs[k] === null);
    pages["products/" + p.slug] = [
      esc(p.name),
      "Proposed product · Unavailable. " + esc(p.summary),
      `<div class="wrap detail">
 <a class="back" href="${base}products/">← Product catalog</a>
 <div class="lead">${media(p.media)}<div>${status(p)}<h1>${esc(p.name)}</h1><p>${esc(p.summary)}</p><p>${esc(p.description)}</p></div></div>
 <p class="notice">${warning}</p>
 <div class="details"><section><h2>Proposed specifications</h2>
 ${p.variants.length ? `<h3>Concept variants</h3><ul class="variants">${p.variants.map((v) => `<li>${esc(v.name)}</li>`).join("")}</ul>` : ""}
 <dl>${Object.entries(specs)
   .filter(([, v]) => v !== null)
   .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
   .join("")}</dl>
 <h3>Still to determine</h3><ul class="pending">${pending.map((k) => `<li>${esc(k)}</li>`).join("")}</ul></section>
 <aside><small>Before any sale</small><h2>Regulatory prerequisites</h2>
 <p>We need to verify the applicable permissions for the following activities. No authorization is claimed.</p><p><b>${esc(p.regulatory.prerequisites)}.</b></p>${link("reports", "Regulatory updates")}${p.market === "seafood" ? `<p>${link("food-safety", "Food safety & quality")}</p>` : ""}
 <hr><h2>Trade feedback</h2><p>${esc(p.question)}</p>${inquiry(p.market, "Prepare an inquiry")}</aside></div>
 ${
   p.updates?.length
     ? `<section><h2>Development notes</h2>${p.updates
         .toSorted((a, b) => b.date.localeCompare(a.date))
         .map((u) => `<p><time>${esc(u.date)}</time> · ${esc(u.text)}</p>`)
         .join("")}</section>`
     : ""
 }
 ${p.packaging ? media(p.packaging) : ""}
 <div class="trade">${link("wholesale", "Wholesale partnerships")}</div></div>`,
    ];
  }
  const options = Object.entries(markets)
    .map(
      ([k, m]) =>
        `<option value="${k}" data-prompt="${esc(m.prompt)}" data-email="${esc(m.email || "")}">${esc(m.topic)}</option>`,
    )
    .join("");
  return { pages, strip, options };
}
