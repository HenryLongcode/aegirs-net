import { money, invoiceRequest, endpoints } from "../square.mjs";
import { check, operationKey, sameMoney } from "./catalog.mjs";
import { hostedLink } from "./client.mjs";

const pathId = encodeURIComponent;
export function provider(call, setup) {
  const { location, ids, customers } = setup;
  const post = (op, step, path, body) =>
    call(path, { idempotency_key: operationKey(op, step), ...body });
  function basket(o) {
    return {
      location_id: location,
      reference_id: o.id,
      ...(o.request ? { customer_id: customers[o.request.account] } : {}),
      line_items: o.lines.map((l) => ({
        catalog_object_id: ids[l.sku],
        quantity: String(l.qty),
      })),
    };
  }
  function match(o, order) {
    check(
      order?.id === o.remote.order &&
        order.location_id === location &&
        order.reference_id === o.id &&
        (!o.request || order.customer_id === customers[o.request.account]) &&
        sameMoney(order.total_money, o.total) &&
        order.line_items?.length === o.lines.length &&
        o.lines.every((l) =>
          order.line_items.some(
            (item) =>
              item.catalog_object_id === ids[l.sku] &&
              Number(item.quantity) === l.qty &&
              sameMoney(item.base_price_money, l.cents),
          ),
        ),
    );
  }
  async function getOrder(o) {
    const { order } = await call("/orders/" + pathId(o.remote.order));
    match(o, order);
    return order;
  }
  async function getInvoice(o) {
    const { invoice } = await call("/invoices/" + pathId(o.remote.invoice));
    check(
      invoice?.id === o.remote.invoice &&
        invoice.location_id === location &&
        invoice.order_id === o.remote.order &&
        invoice.primary_recipient?.customer_id ===
          customers[o.request.account] &&
        invoice.payment_requests?.length === 1 &&
        sameMoney(invoice.payment_requests[0].computed_amount_money, o.total),
    );
    return invoice;
  }
  async function checkout(o, key) {
    const { payment_link: link } = await post(key, "link", endpoints.checkout, {
      order: basket(o),
      checkout_options: { allow_tipping: false },
    });
    check(link?.id && link.order_id);
    o.remote = { order: link.order_id, link: link.id };
    await getOrder(o);
  }
  async function draft(o, key) {
    const { order } = await post(key, "order", endpoints.orders, {
      order: basket(o),
    });
    check(order?.id);
    o.remote = { order: order.id };
    match(o, order);
    const request = invoiceRequest(
      order,
      customers[o.request.account],
      o.request.date,
      setup.ach === true,
    );
    const { invoice } = await post(key, "draft", endpoints.invoices, {
      invoice: request,
    });
    check(invoice?.id && invoice.status === "DRAFT");
    Object.assign(o.remote, { invoice: invoice.id, version: invoice.version });
    await getInvoice(o);
  }
  async function publish(o, key) {
    const current = await getInvoice(o);
    if (current.status === "DRAFT") {
      check(current.version === o.remote.version);
      await post(
        key,
        "publish",
        "/invoices/" + pathId(current.id) + "/publish",
        { version: current.version },
      );
    }
    const result = await getInvoice(o);
    check(["UNPAID", "PAYMENT_PENDING", "PAID"].includes(result.status));
    o.remote.version = result.version;
  }
  async function open(o) {
    if (o.remote.invoice) {
      const invoice = await getInvoice(o);
      check(invoice.status === "UNPAID");
      return hostedLink(invoice.public_url, true);
    }
    const { payment_link: link } = await call(
      endpoints.checkout + "/" + pathId(o.remote.link),
    );
    check(link?.id === o.remote.link && link.order_id === o.remote.order);
    return hostedLink(link.url) || hostedLink(link.long_url);
  }
  async function status(o) {
    const order = await getOrder(o);
    const invoice = o.remote.invoice ? await getInvoice(o) : null;
    if (order.state === "CANCELED") {
      check(
        !order.tenders?.length && (!invoice || invoice.status === "CANCELED"),
      );
      return "Cancelled";
    }
    // Treat a redirect, an authorization, missing tenders and partial settlement as unpaid.
    if (!order.tenders?.length)
      return invoice?.status === "PAYMENT_PENDING" ? "Pending" : "Waiting";
    check(order.tenders.length === 1);
    const id = order.tenders[0].payment_id || order.tenders[0].id;
    check(id);
    const { payment: p } = await call("/payments/" + pathId(id));
    check(
      p?.id === id &&
        p.order_id === order.id &&
        p.location_id === location &&
        sameMoney(p.amount_money, o.total),
    );
    if (p.status !== "COMPLETED")
      return ["PENDING", "APPROVED"].includes(p.status) ? "Pending" : "Waiting";
    if (invoice) {
      if (!["PAID", "REFUNDED"].includes(invoice.status)) return "Waiting";
      check(
        sameMoney(
          invoice.payment_requests[0].total_completed_amount_money,
          o.total,
        ),
      );
    }
    if (o.remote.payment) check(o.remote.payment === p.id);
    o.remote.payment = p.id;
    if (o.remote.refund) {
      const { refund } = await call("/refunds/" + pathId(o.remote.refund));
      check(
        refund?.id === o.remote.refund &&
          refund.payment_id === p.id &&
          sameMoney(refund.amount_money, o.total),
      );
      if (refund.status === "PENDING") return "Refund pending";
      check(
        refund.status === "COMPLETED",
        "Refund failed or rejected. Review in Square.",
      );
      return "Refunded";
    }
    if (
      p.refunded_money?.amount ||
      p.refund_ids?.length ||
      invoice?.status === "REFUNDED"
    ) {
      check(p.refund_ids?.length === 1);
      o.remote.refund = p.refund_ids[0];
      return status(o);
    }
    check(order.state === "COMPLETED" || order.state === "OPEN");
    return "Paid";
  }
  async function cancel(o) {
    if (!o.remote) return;
    let order = await getOrder(o);
    if (order.state !== "CANCELED") {
      // Settlement may have won a race with cancellation. Never release those lots.
      if (order.tenders?.length) return status(o);
      if (o.remote.invoice) {
        const invoice = await getInvoice(o);
        check(invoice.version === o.remote.version);
        const url = "/invoices/" + pathId(invoice.id);
        if (invoice.status === "DRAFT")
          await call(url + "?version=" + invoice.version, undefined, "DELETE");
        else {
          check(invoice.status === "UNPAID");
          await call(url + "/cancel", { version: invoice.version });
        }
      } else
        await call(
          endpoints.checkout + "/" + pathId(o.remote.link),
          undefined,
          "DELETE",
        );
      order = await getOrder(o);
    }
    check(
      order.state === "CANCELED" && !order.tenders?.length,
      "Hold retained until Square confirms cancellation.",
    );
    return "Cancelled";
  }
  async function refund(o, key) {
    if (!o.remote.refund) {
      const before = await status(o);
      if (before !== "Paid") {
        check(["Refunded", "Refund pending"].includes(before));
        return before;
      }
      const { refund } = await post(key, "refund", "/refunds", {
        payment_id: o.remote.payment,
        amount_money: money(o.total),
        reason: "Sandbox full refund",
      });
      check(refund?.id);
      o.remote.refund = refund.id;
    }
    return status(o);
  }
  return { checkout, draft, publish, open, status, cancel, refund };
}
