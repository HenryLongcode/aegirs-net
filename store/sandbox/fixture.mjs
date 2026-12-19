// Test transport only. No startup or credential loader imports this file.
import { money, endpoints } from "../square.mjs";

export function localSquare() {
  const objects = [],
    stock = {},
    orders = {},
    links = {},
    invoices = {},
    payments = {},
    refunds = {};
  const writes = new Map();
  const fake = { stock, objects, orders, links, invoices, payments, refunds };
  function pay(o, status = "COMPLETED") {
    const id = "payment-" + o.id;
    o.tenders = [{ id }];
    payments[id] = {
      id,
      status,
      location_id: o.location_id,
      order_id: o.id,
      amount_money: o.total_money,
    };
    if (status === "COMPLETED" && o.state !== "COMPLETED") {
      o.state = "COMPLETED";
      for (const line of o.line_items)
        stock[line.catalog_object_id] -= Number(line.quantity);
      for (const inv of Object.values(invoices))
        if (inv.order_id === o.id) {
          inv.status = "PAID";
          inv.payment_requests[0].total_completed_amount_money = o.total_money;
        }
    }
  }
  function order(body) {
    const lines = body.line_items.map((l) => ({
      ...l,
      base_price_money: objects.find((obj) => obj.id === l.catalog_object_id)
        .item_variation_data.price_money,
    }));
    const total = lines.reduce(
      (n, l) => n + Number(l.quantity) * l.base_price_money.amount,
      0,
    );
    const id = "order" + Object.keys(orders).length;
    return (orders[id] = {
      ...body,
      id,
      total_money: money(total),
      state: "OPEN",
      line_items: lines,
    });
  }
  function request(path, body, method) {
    if (path === "/locations")
      return {
        locations: [
          {
            id: "loc",
            merchant_id: "merchant",
            country: "US",
            currency: "USD",
            status: "ACTIVE",
          },
        ],
      };
    if (
      path === endpoints.catalog ||
      path === "/orders/search" ||
      path.includes("?limit=") ||
      path.includes("?location_id=")
    )
      return {};
    if (path === "/catalog/batch-upsert") {
      const entries = body.batches[0].objects;
      for (const obj of entries)
        objects.push(obj, ...(obj.item_data?.variations || []));
      return {
        id_mappings: objects.map((o) => ({
          client_object_id: o.id,
          object_id: o.id,
        })),
      };
    }
    if (path === "/catalog/batch-retrieve") return { objects };
    if (path === "/inventory/changes/batch-create") {
      for (const { physical_count: c } of body.changes)
        stock[c.catalog_object_id] = Number(c.quantity);
      return {};
    }
    if (path === endpoints.inventory)
      return {
        counts: Object.entries(stock).map(([catalog_object_id, qty]) => ({
          location_id: "loc",
          catalog_object_id,
          quantity: String(qty),
          state: "IN_STOCK",
        })),
      };
    if (path === endpoints.customers)
      return { customer: { id: "customer-" + body.idempotency_key } };
    if (path === endpoints.orders) return { order: order(body.order) };
    if (path === endpoints.checkout) {
      const o = order(body.order),
        id = "link-" + o.id;
      links[id] = {
        id,
        order_id: o.id,
        url: "https://sandbox.square.link/u/fixture",
      };
      return { payment_link: links[id] };
    }
    if (path === endpoints.invoices) {
      const { invoice: i } = body;
      const id = "invoice-" + i.order_id;
      i.payment_requests[0].computed_amount_money =
        orders[i.order_id].total_money;
      invoices[id] = { ...i, id, version: 0, status: "DRAFT" };
      return { invoice: invoices[id] };
    }
    if (path === "/refunds") {
      const id = "refund-" + body.payment_id;
      refunds[id] = {
        id,
        payment_id: body.payment_id,
        amount_money: body.amount_money,
        status: "COMPLETED",
      };
      return { refund: refunds[id] };
    }
    const [, type, id, op] = decodeURIComponent(path.split("?")[0]).split("/");
    if (type === "orders") return { order: orders[id] };
    if (type === "payments") return { payment: payments[id] };
    if (type === "refunds") return { refund: refunds[id] };
    if (type === "online-checkout") {
      const link = links[op];
      if (method === "DELETE") orders[link.order_id].state = "CANCELED";
      return { payment_link: link };
    }
    if (type === "invoices") {
      const invoice = invoices[id];
      if (op === "publish") {
        invoice.status = "UNPAID";
        invoice.public_url = "https://squareupsandbox.com/pay-invoice/fixture";
        invoice.version++;
      }
      if (op === "cancel" || method === "DELETE") {
        invoice.status = "CANCELED";
        orders[invoice.order_id].state = "CANCELED";
      }
      return { invoice };
    }
    throw Error("Unhandled fixture endpoint");
  }
  async function call(path, body, method) {
    const key = body?.idempotency_key;
    if (key && writes.has(key)) return structuredClone(writes.get(key));
    const response = structuredClone(
      request(path, structuredClone(body), method),
    );
    if (key) writes.set(key, response);
    if (fake.timeout === path) {
      delete fake.timeout;
      throw Error("Lost response");
    }
    return response;
  }
  return Object.assign(fake, { call, pay });
}
