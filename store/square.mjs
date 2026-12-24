// Shared wire shapes for the local simulator and the opt-in Sandbox tests.
// Sandbox transport lives only in the private Node service.
import { createHmac, timingSafeEqual } from "node:crypto";
import { accounts, variants } from "./fixtures.mjs";
import business from "../data/business.json" with { type: "json" };

export const endpoints = {
  catalog: "/catalog/list?types=ITEM_VARIATION",
  inventory: "/inventory/counts/batch-retrieve",
  customers: "/customers",
  orders: "/orders",
  invoices: "/invoices",
  checkout: "/online-checkout/payment-links",
};
export const money = (amount) => ({ amount, currency: "USD" });
export function squareOrder(location, lines, customer_id) {
  return {
    location_id: location,
    customer_id,
    line_items: lines.map(({ name, label, sku, qty, cents, unit }) => ({
      name: `${name} / ${label} (${sku})`,
      quantity: String(qty),
      base_price_money: money(cents),
      ...(unit === "lb"
        ? {
            quantity_unit: {
              measurement_unit: { weight_unit: "IMPERIAL_POUND" },
              precision: 1,
            },
          }
        : {}),
    })),
  };
}
export function invoiceRequest(order, customer_id, due_date, ach = true) {
  return {
    title: `${business.name} · Test invoice`,
    location_id: order.location_id,
    order_id: order.id,
    primary_recipient: { customer_id },
    delivery_method: "SHARE_MANUALLY",
    payment_requests: [
      { request_type: "BALANCE", due_date, automatic_payment_source: "NONE" },
    ],
    accepted_payment_methods: { card: true, bank_account: ach },
  };
}

export const location = "LOCAL";
export function mockSquare(path, body = {}) {
  switch (path) {
    case endpoints.catalog:
      return {
        objects: variants.map((v) => ({
          type: "ITEM_VARIATION",
          id: v.sku,
          item_variation_data: {
            sku: v.sku,
            name: v.label,
            price_money: money(v.cents),
            pricing_type: "FIXED_PRICING",
          },
        })),
      };
    case endpoints.customers:
      return { customers: accounts };
    case endpoints.inventory:
      return {
        counts: body.catalog_object_ids.map((sku) => ({
          location_id: location,
          catalog_object_id: sku,
          state: "IN_STOCK",
          quantity: String(body.stock[sku]),
        })),
      };
    case endpoints.orders:
      return {
        order: {
          ...body.order,
          id: "MOCK-ORDER-" + body.idempotency_key,
          state: "OPEN",
        },
      };
    case endpoints.checkout:
      return {
        payment_link: {
          id: "LINK-" + body.idempotency_key,
          order_id: "MOCK-ORDER-" + body.idempotency_key,
        },
      };
    case endpoints.invoices:
      return {
        invoice: {
          ...body.invoice,
          id: "INV-" + body.idempotency_key,
          status: "DRAFT",
          version: 0,
        },
      };
    default:
      if (/^\/invoices\/INV-D[0-9]+\/publish$/.test(path) && body.version === 0)
        return {
          invoice: { id: path.split("/")[2], status: "UNPAID", version: 1 },
        };
      throw Error("Unknown mock operation");
  }
}

// Local event generator stands in for the provider. Only the exact signed body is consumed.
export function signature(key, url, raw) {
  return createHmac("sha256", key).update(url).update(raw).digest("base64");
}
export function notification(order, method, result, event_id) {
  const invoice = order.invoice;
  const common = { location_id: location, order_id: order.squareId };
  const object =
    invoice && result === "COMPLETED"
      ? {
          invoice: {
            ...common,
            id: invoice.id,
            status: "PAID",
            payment_requests: [
              { total_completed_amount_money: money(order.total) },
            ],
          },
        }
      : {
          payment: {
            ...common,
            id: "P-" + event_id,
            status: result,
            amount_money: money(order.total),
          },
        };
  return {
    event_id,
    merchant_id: "LOCAL",
    type: object.invoice ? "invoice.payment_made" : "payment.updated",
    data: { object },
    mockMethod: method,
  };
}
export function applyNotification(order, seen, key, url, raw, header) {
  const expected = Buffer.from(signature(key, url, raw)),
    actual = Buffer.from(header || "");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual))
    throw Error("Invalid signature");
  const event = JSON.parse(raw);
  if (seen.has(event.event_id)) return false;
  const invoice = event.type === "invoice.payment_made";
  const item = event.data?.object?.[invoice ? "invoice" : "payment"];
  const amount = invoice
    ? item?.payment_requests?.[0]?.total_completed_amount_money
    : item?.amount_money;
  if (
    !event.event_id ||
    event.merchant_id !== "LOCAL" ||
    order.state !== "Awaiting payment" ||
    item?.order_id !== order.squareId ||
    item?.location_id !== location ||
    amount?.currency !== "USD" ||
    amount.amount !== order.total ||
    (invoice
      ? !order.invoice || item.id !== order.invoice.id || item.status !== "PAID"
      : event.type !== "payment.updated" ||
        !["PENDING", "FAILED", "COMPLETED"].includes(item.status) ||
        (order.invoice && item.status === "COMPLETED"))
  )
    throw Error("Event does not match this order");
  seen.add(event.event_id);
  order.payment = {
    method: event.mockMethod,
    status: invoice ? "COMPLETED" : item.status,
  };
  return order.payment.status === "COMPLETED";
}
