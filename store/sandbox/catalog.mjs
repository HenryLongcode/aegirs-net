import { createHash } from "node:crypto";
import { products, variants, accounts } from "../fixtures.mjs";
import { endpoints, money } from "../square.mjs";

export const operationKey = (seed, step) =>
  createHash("sha256")
    .update(seed + "/" + step)
    .digest("hex")
    .slice(0, 32);
export const initial = (v) => v.lots.reduce((n, l) => n + l.received, 0);
export const sameMoney = (value, amount) =>
  value?.currency === "USD" && value.amount === amount;
export const check = (
  ok,
  message = "Provider data did not match. Reconcile before continuing.",
) => {
  if (!ok) throw Error(message);
};

// Write one isolated set of synthetic items. Never look up and overwrite a seller's stock by SKU.
export async function provision(call, setup, save) {
  const { seed, location } = setup;
  const tag = seed.slice(0, 8);
  const post = (step, path, body) =>
    call(path, { idempotency_key: operationKey(seed, step), ...body });
  if (!setup.ids) {
    const unit = {
      type: "MEASUREMENT_UNIT",
      id: "#lb",
      measurement_unit_data: {
        measurement_unit: {
          type: "TYPE_WEIGHT",
          weight_unit: "IMPERIAL_POUND",
        },
        precision: 1,
      },
    };
    const items = products.map((p) => ({
      type: "ITEM",
      id: "#" + p.slug,
      item_data: {
        name: `Sandbox ${tag} · ${p.name}`,
        variations: p.variants.map((v) => ({
          type: "ITEM_VARIATION",
          id: "#" + v.sku,
          item_variation_data: {
            item_id: "#" + p.slug,
            name: v.label,
            sku: tag + "-" + v.sku,
            pricing_type: "FIXED_PRICING",
            price_money: money(v.cents),
            track_inventory: true,
            ...(p.unit === "lb" ? { measurement_unit_id: "#lb" } : {}),
          },
        })),
      },
    }));
    const result = await post("catalog", "/catalog/batch-upsert", {
      batches: [{ objects: [unit, ...items] }],
    });
    const id = (key) =>
      result.id_mappings?.find((m) => m.client_object_id === "#" + key)
        ?.object_id;
    setup.ids = Object.fromEntries(variants.map((v) => [v.sku, id(v.sku)]));
    setup.unit = id("lb");
    check(setup.unit && Object.values(setup.ids).every(Boolean));
    setup.receivedAt = new Date().toISOString();
    save();
  }
  if (!setup.counted) {
    const changes = variants.filter(initial).map((v) => ({
      type: "PHYSICAL_COUNT",
      physical_count: {
        catalog_object_id: setup.ids[v.sku],
        location_id: location,
        state: "IN_STOCK",
        quantity: String(initial(v)),
        occurred_at: setup.receivedAt,
      },
    }));
    await post("seed", "/inventory/changes/batch-create", { changes });
    setup.counted = true;
    save();
  }
  setup.customers ??= {};
  for (const [i, account] of accounts.entries()) {
    if (setup.customers[account.id]) continue;
    const { customer } = await post(account.id, endpoints.customers, {
      company_name: account.company_name + " " + tag,
      email_address: `test-${tag}-${i}@example.invalid`,
    });
    check(customer?.id);
    setup.customers[account.id] = customer.id;
    save();
  }
}

export async function verifyCatalog(call, setup) {
  const { objects } = await call("/catalog/batch-retrieve", {
    object_ids: [...Object.values(setup.ids), setup.unit],
  });
  const unit = objects?.find((o) => o.id === setup.unit)?.measurement_unit_data;
  check(
    unit?.precision === 1 &&
      unit.measurement_unit.weight_unit === "IMPERIAL_POUND",
  );
  for (const v of variants) {
    const obj = objects.find((o) => o.id === setup.ids[v.sku]);
    const data = obj?.item_variation_data;
    check(
      data?.track_inventory &&
        !obj.is_deleted &&
        data.sku === setup.seed.slice(0, 8) + "-" + v.sku &&
        sameMoney(data.price_money, v.cents) &&
        data.measurement_unit_id ===
          (v.unit === "lb" ? setup.unit : undefined) &&
        !data.location_overrides?.some(
          (x) =>
            x.location_id === setup.location &&
            (x.track_inventory === false || x.price_money || x.sold_out),
        ),
      "Catalog, tracking or price mismatch. Check the test variations.",
    );
  }
}

export async function inventory(call, setup) {
  const { counts = [], cursor } = await call(endpoints.inventory, {
    catalog_object_ids: Object.values(setup.ids),
    location_ids: [setup.location],
    states: ["IN_STOCK"],
  });
  check(!cursor);
  return Object.fromEntries(
    variants.map((v) => {
      const match = counts.filter(
        (c) =>
          c.catalog_object_id === setup.ids[v.sku] &&
          c.location_id === setup.location &&
          c.state === "IN_STOCK",
      );
      check(match.length <= 1);
      const qty = Number(match[0]?.quantity ?? 0);
      check(Number.isFinite(qty) && qty % v.step === 0);
      return [v.sku, qty];
    }),
  );
}
