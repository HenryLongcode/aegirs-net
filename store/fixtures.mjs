// All operational values here are synthetic. Only the wholesale item is public.
import { readFileSync } from "node:fs";
const concepts = JSON.parse(
  readFileSync(new URL("../data/products.json", import.meta.url)),
);
// Keep prior retail scenarios isolated from the public catalog and its photos.
const retailFixtures = {
  "frozen-tail-bait": "Frozen tail bait",
  "cured-tail-bait": "Cured tail bait",
  attractants: "Crayfish attractants",
};
const templates = {
  "frozen-tail-bait": [
    ["FR-08", "Shell-on · 8 oz", 850, [6, 4]],
    ["FR-16", "Shell-on · 16 oz", 1450, [3]],
  ],
  "cured-tail-bait": [
    ["CU-N", "Natural · 4 oz", 675, [8]],
    ["CU-D", "Dyed · 4 oz", 725, [4]],
    ["CU-S", "Scented · 4 oz", 775, []],
  ],
  attractants: [
    ["AT-L", "Liquid · 2 fl oz", 995, [7]],
    ["AT-P", "Paste · 2 oz", 1150, [5]],
    ["AT-G", "Gel · 2 fl oz", 1250, []],
  ],
  "live-crayfish": [
    ["LV-M", "Standard grade", 780, [7, 8], 5],
    ["LV-L", "Select grade", 960, [12], 10],
  ],
};
export const products = Object.entries(templates).map(([slug, variants]) => {
  const concept = concepts.find((p) => p.slug === slug);
  const { name, summary, description, media, regulatory } = concept ?? {
    name: retailFixtures[slug],
    summary: "Retail test fixture",
    description: "Synthetic item for testing checkout.",
    regulatory: { prerequisites: "No sale or use authorized" },
  };
  const unit =
    slug === "live-crayfish"
      ? "lb"
      : slug === "attractants"
        ? "unit"
        : "package";
  return {
    name,
    slug,
    summary,
    description,
    media,
    requirements: regulatory.prerequisites,
    unit,
    variants: variants.map(([id, label, cents, lots, min = 1]) => ({
      sku: "DEMO-" + id,
      label,
      cents,
      min,
      step: unit === "lb" ? 0.5 : 1,
      lots: lots.map((received, i) => ({
        id: `SAMPLE-${id}-${i + 1}`,
        received,
        held: 0,
        sold: 0,
      })),
    })),
  };
});
export const accounts = [
  { id: "MOCK-R", company_name: "Sample restaurant" },
  { id: "MOCK-B", company_name: "Sample seafood distributor" },
];
export const methods = ["Local pickup", "Local delivery"];
export const schedules = [
  "One time",
  "Weekly request",
  "Every two weeks",
  "Monthly request",
];
export const variants = products.flatMap((p) =>
  p.variants.map((v) => ({ ...v, unit: p.unit, name: p.name })),
);
