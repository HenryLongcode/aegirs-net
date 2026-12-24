const $ = (s) => document.querySelector(s),
  main = $("main"),
  company = $(".brand span").textContent;
const money = (c) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    c / 100,
  );
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const arrow = `<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 10h19m-8-8 8 8-8 8"/></svg>`;
let data,
  busy = false;
const cart = new Map();
if (/^#key=[a-f0-9]{64}$/.test(location.hash)) {
  sessionStorage.setItem("access", location.hash.slice(5));
  history.replaceState(null, "", location.pathname);
}
const access = sessionStorage.getItem("access");
const auth = access ? { Authorization: "Bearer " + access } : {};
const item = (sku) =>
  data.products.find((p) => p.variants.some((v) => v.sku === sku));
const option = (sku) => item(sku).variants.find((v) => v.sku === sku);
const lines = () => [...cart].map(([sku, qty]) => ({ sku, qty }));
const total = () =>
  lines().reduce((sum, l) => sum + option(l.sku).cents * l.qty, 0);
const updateCount = () =>
  ($("#count").textContent = lines().reduce((n, l) => n + l.qty, 0));
const errorBox = `<div role="alert" tabindex="-1" id="error"></div>`;
const back = (
  target = hasRetail() ? "shop" : "wholesale",
  name = hasRetail() ? "Retail fixtures" : "Live crayfish",
) => `<a class="back" href="#${target}">← ${name}</a>`;
const photograph = (p) =>
  p?.media
    ? `<img src="${esc(p.media.file)}" alt="${esc(p.media.alt)}" width="1280" height="853">`
    : "";
const stock = (v) =>
  v.available ? `${v.available} available to add` : "Out of stock";
const retail = (p) => p.unit !== "lb";
const hasRetail = () => data.products.some(retail);
function card(p) {
  const available = p.variants.filter((v) => v.available);
  const price = Math.min(
    ...(available.length ? available : p.variants).map((v) => v.cents),
  );
  return `<a class="card" href="#${p.slug}">
 <div class="caption"><div class="eyebrow">${p.variants.some((v) => v.available) ? p.variants.length + " options" : "Out of stock"}</div>
 <h2>${esc(p.name)}</h2>
 <div class="row"><span>From <b>${money(price)}</b> / ${p.unit}</span>${arrow}</div></div></a>`;
}
function shop(filter) {
  const products = data.products
    .filter(retail)
    .filter(
      (p) =>
        filter === "shop" ||
        (filter === "tails" ? p.unit === "package" : p.unit === "unit"),
    );
  return `<section class="hero"><div class="wrap">
 <div class="eyebrow">Columbia River basin</div>
 <h1>Bait &amp; attractants</h1>
 <p>Explore shell-on crayfish tails and attractant concepts for freshwater fishing.</p>
 </div></section>
 <div class="wrap listing"><div class="row categories"><nav aria-label="Categories">
 ${[
   ["shop", "All products"],
   ["tails", "Tail bait"],
   ["scents", "Attractants"],
 ]
   .map(
     ([k, n]) =>
       `<a href="#${k}" ${filter === k ? 'aria-current="true"' : ""}>${n}</a>`,
   )
   .join("")}</nav>
 <span>${products.length} product${products.length === 1 ? "" : "s"}</span></div>
 <div class="grid">${products.map(card).join("")}</div>
 <a class="trade row" href="#wholesale"><div><div class="eyebrow">Restaurants &amp; distributors</div><h2>Live crayfish wholesale</h2></div><span>Request a quote ${arrow}</span></a></div>`;
}
function select(name, label, options) {
  return `<label>${label}<select name="${name}">${options.map((o) => `<option value="${esc(o.id ?? o)}">${esc(o.company_name ?? o)}</option>`).join("")}</select></label>`;
}
function detail(p) {
  const wholesale = !retail(p);
  return `<div class="wrap content">${hasRetail() ? back() : ""}
 <div class="split"><section class="figure">${
   p.media
     ? `<div class="art">${photograph(p)}</div>
 <small>Virile crayfish · Species reference · ${esc(p.media.credit)}</small>`
     : ""
 }
 <p>${esc(p.description)}</p><p class="fine"><b>Requirements to verify</b><br>${esc(p.requirements)}</p></section>
 <section><div class="eyebrow">${wholesale ? "Seafood wholesale" : "Retail · Local pickup"}</div>
 <h1>${esc(p.name)}</h1>
 <p>${esc(p.summary)}</p>
 <form id="configure">
 <label>${wholesale ? "Size grade" : "Product option"}<select name="sku">${p.variants.map((v) => `<option value="${v.sku}">${esc(v.label)} — ${money(v.cents)}${wholesale ? " / lb" : v.available ? "" : " · Sold out"}</option>`).join("")}</select></label>
 <div class="row fine"><span id="sku"></span><b id="stock"></b></div>
 ${
   wholesale
     ? `<div class="pair">${select("account", "Business account", data.accounts)}${select("method", "Fulfillment", data.methods)}
 <label>Requested date<input type="date" required name="date" min="${data.earliest}" value="${data.earliest}"></label>${select("schedule", "Frequency", data.schedules)}</div>`
     : ""
 }
 <div class="row pricing"><label>${wholesale ? "Weight (lb)" : "Quantity"}<input name="qty" type="number" required></label>
 <div><span id="price"></span><strong id="subtotal" aria-live="polite"></strong></div></div>
 <div class="fine" id="min"></div>
 ${wholesale ? `<p class="note">Harvest and delivery are never guaranteed. Each date needs owner approval. A repeat request creates no automatic orders or charges.</p>` : ""}
 ${errorBox}<button class="primary">${wholesale ? "Request demo quote" : "Add to cart"} ${arrow}</button>
 </form></section></div></div>`;
}
function configure(p) {
  const f = $("#configure"),
    { sku, qty } = f.elements;
  function refresh() {
    const v = option(sku.value),
      wholesale = !retail(item(sku.value));
    const remaining = v.available - (cart.get(v.sku) || 0);
    $("#sku").textContent = v.sku;
    $("#stock").textContent = wholesale
      ? "Subject to harvest"
      : stock({ ...v, available: Math.max(0, remaining) });
    $("#price").textContent =
      money(v.cents) + (wholesale ? " / lb wholesale" : " each");
    $("#min").textContent = wholesale
      ? `Minimum ${v.min} lb · Half-pound increments`
      : cart.has(v.sku)
        ? `${cart.get(v.sku)} already in cart`
        : "";
    qty.min = v.min;
    qty.step = v.step;
    qty.max = wholesale ? 999 : remaining;
    qty.value = v.min;
    qty.disabled = f.querySelector("button").disabled =
      !wholesale && remaining <= 0;
    updatePrice();
  }
  function updatePrice() {
    $("#subtotal").textContent =
      qty.disabled || !qty.validity.valid
        ? "—"
        : money(qty.valueAsNumber * option(sku.value).cents);
  }
  sku.value = (
    p.variants.find((v) => v.available > (cart.get(v.sku) || 0)) ||
    p.variants[0]
  ).sku;
  sku.onchange = refresh;
  qty.oninput = updatePrice;
  refresh();
  f.onsubmit = (e) => {
    e.preventDefault();
    const { sku, qty, ...settings } = Object.fromEntries(new FormData(f));
    if (retail(item(sku))) {
      cart.set(sku, (cart.get(sku) || 0) + Number(qty));
      location.hash = "cart";
    } else
      send({
        action: "request",
        lines: [{ sku, qty: Number(qty) }],
        ...settings,
      });
  };
}
function empty(title, text) {
  return `<div class="wrap content"><h1>${title}</h1><p>${text}</p>${hasRetail() ? `<a class="button" href="#shop">Retail fixtures ${arrow}</a>` : ""} <a class="button light" href="#wholesale">Wholesale quotes</a></div>`;
}
function basket() {
  if (!cart.size)
    return empty(
      "Your cart",
      "No items yet. Choose a product option to get started.",
    );
  return `<div class="wrap content">${back("shop", "Continue shopping")}<h1>Your cart</h1>
 <div class="split checkout"><section>${lines()
   .map(({ sku, qty }) => {
     const v = option(sku),
       p = item(sku);
     return `<div class="line">${photograph(p)}<div><a href="#${p.slug}">${esc(p.name)}</a>
 <small>${esc(v.label)} · ${money(v.cents)} each</small>
 <div class="row"><div class="step"><button aria-label="Decrease ${sku}" data-adjust="-1" data-sku="${sku}" ${qty <= 1 ? "disabled" : ""}>−</button>${qty}<button aria-label="Increase ${sku}" data-adjust="1" data-sku="${sku}" ${qty >= v.available ? "disabled" : ""}>+</button></div>
 <button class="text" data-adjust="0" data-sku="${sku}">Remove</button></div>
 </div><b>${money(v.cents * qty)}</b></div>`;
   })
   .join("")}</section>
 <section class="panel"><h2>Order summary</h2>
 <div class="row"><span>Local pickup</span><span>${money(0)}</span></div>
 <div class="row total" aria-live="polite">Demo total <b>${money(total())}</b></div>
 <p class="fine">USD · Sample prices only. Tax and fees are excluded. No real payment details will be requested.</p>
 ${errorBox}<button class="primary" data-action="checkout">Try Square checkout ${arrow}</button></section></div></div>`;
}
const labels = {
  sync: "Check payment status",
  retry: "Retry pending operation",
  quote: "Owner · Issue quote",
  accept: "Buyer · Accept quote",
  approve: "Owner · Approve & draft invoice",
  publish: "Owner · Publish demo invoice",
  card: "Simulate card payment",
  decline: "Simulate card decline",
  ach: "Simulate ACH transfer",
  settle: "Simulate ACH settlement",
  fail: "Simulate ACH failure",
  cash: "Record cash",
  check: "Record check",
  prepare: "Start preparing",
  ready: "Mark ready",
  fulfill: "Mark fulfilled",
  cancel: "Cancel order",
  refund: "Simulate full refund",
};
function orders() {
  if (!data.orders.length)
    return empty("Demo orders", "Your local requests will appear here.");
  return `<div class="wrap content">${back()}<h1>Demo orders</h1>
 ${data.orders.map((o) => `<a class="order row" href="#order/${o.id}"><div><b>${o.id} · ${o.request?.business || "Retail pickup"}</b><br>${o.state}</div><b>${money(o.total)} ${arrow}</b></a>`).join("")}</div>`;
}
function ownerOrders() {
  const rows = data.orders
    .map(
      (o) =>
        `<a class="order row" href="#order/${o.id}"><div><b>${o.id} · ${o.request?.business || "Retail pickup"}</b>${o.state}</div><b>${money(o.total)} ${arrow}</b></a>`,
    )
    .join("");
  return `<div class="wrap content"><div class="eyebrow">Owner · ${data.mode}</div><h1>Order review</h1>
 <div class="split checkout"><div>${rows || "No requests yet."}</div><section class="panel"><div class="eyebrow">Harvest lots</div>
 <h2>Stock reconciliation</h2><p class="fine">Available quantities exclude open holds. A difference blocks new allocations.</p>
 ${Object.entries(data.balances)
   .map(
     ([sku, b]) =>
       `<div class="row audit"><span>${sku}</span><b>${b.difference ? "Review difference" : b.available + " " + item(sku).unit}</b></div>`,
   )
   .join("")}</section></div></div>`;
}
function privateNext(o) {
  const buyer = data.role === "buyer",
    waiting = o.state === "Awaiting payment";
  const copy = {
    Requested: buyer
      ? "The owner must review the requested date and quantities."
      : "Review the proposed quantities, rate and date before quoting.",
    Quoted: buyer
      ? "Accept this quote for one date. The owner must approve stock before invoicing."
      : "Waiting for the buyer to accept the quote.",
    Confirmed: buyer
      ? "Awaiting owner approval. Supply is subject to harvest."
      : "Confirm available lots and verify the handling requirements before approving.",
    Invoiced: buyer
      ? "The invoice is awaiting owner release."
      : "Publish this one invoice for manual sharing. No automatic collection.",
    Processing:
      "An operation needs reconciliation. Refresh to check progress. The owner can retry the same operation key.",
    Paid: "Settlement checked against the provider. Match the allocated lots before packing.",
    Refunded:
      "Full refund confirmed. No perishable stock was released for resale.",
    "Refund pending":
      "Await provider confirmation. No stock has been released.",
    Cancelled: "No further action is required.",
  };
  const open = buyer && waiting && o.result !== "Pending";
  const help = waiting
    ? o.result === "Pending"
      ? "Payment pending. Do not attempt a second payment."
      : buyer
        ? "Use only Square test values. After checkout, return here to check settlement."
        : "Awaiting buyer payment. Verify settlement before preparing this order."
    : copy[o.state] || "Verify the handoff against this order.";
  return `<section class="panel"><div class="eyebrow">${data.mode} · ${data.role}</div>
 <h2>${waiting ? (o.invoice ? "Invoice payment" : "Hosted checkout") : "Next step"}</h2>
 <p>${help}</p>${o.result ? `<p class="note">Last check · ${esc(o.result)}</p>` : ""}
 ${errorBox}${open ? `<button class="primary" data-id="${o.id}" data-action="open">Get test payment link</button><div id="handoff"></div>` : ""}
 ${o.allowed.map((a, i) => `<button class="${i || open ? "light" : "primary"}" data-id="${o.id}" data-action="${a}">${a === "refund" ? "Refund test payment" : labels[a]}</button>`).join("")}</section>`;
}

function next(o) {
  if (data.role) return privateNext(o);
  const pending = o.payment?.status === "PENDING",
    pay = o.state === "Awaiting payment";
  const heading = pay
    ? o.invoice
      ? "Square invoice"
      : "Square hosted checkout"
    : "Next step";
  const help = {
    Requested:
      "Review the business, quantity and requested date. The sample quote uses the wholesale rate shown.",
    Quoted:
      "The buyer can accept this one quote. The owner still needs to verify the harvest.",
    Confirmed:
      "Check lots, permissions and transport before approving this date. The demo checks stock at approval.",
    Invoiced:
      "The draft is ready. Publishing here only opens the local payment simulator.",
    Paid: "Payment simulated. Match the lot IDs before packing.",
    Preparing: "Check the quantity and pickup or delivery arrangements.",
    Cancelled: "Demo cancelled. Any held stock was released.",
    Refunded:
      "Demo refund recorded. Review the lots before considering any stock adjustment.",
    Fulfilled: "Handoff recorded for this demo order.",
  };
  const tip = pending
    ? "Transfer pending. Wait for a settlement notification before preparing the order."
    : pay
      ? "Simulated handoff only. No funds move and no card or bank details are collected."
      : help[o.state] || "Confirm handoff before marking this order fulfilled.";
  return `<section class="panel"><div class="eyebrow">Local simulator</div><h2>${heading}</h2>
 <p>${tip}</p>${o.payment ? `<p class="note">${o.payment.method} · ${o.payment.status}</p>` : ""}
 ${errorBox}
 ${o.allowed.map((action, i) => `${action === "cash" ? '<p class="fine">Owner · Record an offline receipt only after funds are verified.</p>' : ""}<button class="${i ? "light" : "primary"}" data-id="${o.id}" data-action="${action}">${labels[action]}</button>`).join("")}
 ${o.allowed.length ? "" : back("orders", "All orders")}</section>`;
}
function order(o) {
  const r = o.request;
  return `<div class="wrap content">${back("orders", "All orders")}
 <div class="eyebrow">${r ? "Seafood wholesale" : "Retail · Local pickup"} · ${o.id}</div>
 <h1>${o.state}</h1>
 <div class="split checkout"><div>
 ${
   r
     ? `<p><b>${r.business}</b><br>${r.method} · ${r.date} · ${r.schedule}</p>
 <small>One requested date only. Harvest is never guaranteed.</small>`
     : ""
 }
 ${o.lines.map((l) => `<div class="line">${photograph(item(l.sku))}<div><b>${esc(l.name)}</b><small>${esc(l.label)} · ${l.sku}</small>${l.qty} ${l.unit} × ${money(l.cents)}</div><b>${money(l.cents * l.qty)}</b></div>`).join("")}
 <div class="row total">${r && !o.invoice ? "Quote" : "Demo"} total <b>${money(o.total)}</b></div>
 ${o.invoice ? `<p class="invoice-brand">${esc(company)} · Test invoice</p>` : ""}
 <small>USD · Excludes tax and fees. ${o.invoice ? `${o.invoice.id} · ${o.invoice.status} · Due ${r.date}` : o.link || ""}</small>
 ${
   o.allocations
     ? `<details><summary>Harvest lots · ${o.stock}</summary>
 ${o.allocations.map((a) => `<p>${a.lot} · ${a.qty} ${o.lines.find((l) => l.sku === a.sku).unit}</p>`).join("")}
 ${o.lines
   .map((l) => {
     const b = data.balances[l.sku];
     return `<p><b>${l.sku} · ${l.unit}</b><br>Lot balance ${b.physical} · ${data.mode || "Mock Square"} ${b.provider} · Difference ${b.difference}<br>Held ${b.held} · Available ${b.available}</p>`;
   })
   .join("")}</details>`
     : ""
 }
 <details><summary>Order history</summary>${o.history.map((h) => `<p>${labels[h.action] || "Started"} → <b>${h.state}</b><small>${new Date(h.at).toLocaleString()}</small></p>`).join("")}</details>
 </div>${next(o)}</div></div>`;
}
function render(focus) {
  let hash = location.hash.slice(1) || "shop";
  const o = data.orders.find((o) => "order/" + o.id === hash);
  if (!o && data.role === "owner") hash = "orders";
  if (!o && !hasRetail() && hash !== "orders") hash = "wholesale";
  const p = data.products.find((p) =>
    retail(p) ? p.slug === hash : hash === "wholesale",
  );
  const current =
    p && !retail(p)
      ? "wholesale"
      : o || hash === "orders"
        ? "orders"
        : hash === "cart"
          ? "cart"
          : "shop";
  document.querySelectorAll(".bar a:not(.brand)").forEach((a) => {
    if (a.hash === "#" + current) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  updateCount();
  main.innerHTML =
    data.role === "owner" && !o
      ? ownerOrders()
      : p
        ? detail(p)
        : o
          ? order(o)
          : hash === "cart"
            ? basket()
            : hash === "orders"
              ? orders()
              : shop(["tails", "scents"].includes(hash) ? hash : "shop");
  if (p) configure(p);
  document.title = $("h1").textContent + " · " + company + " demo";
  if (focus) {
    ($(focus) || main).focus({ preventScroll: true });
  } else {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
function showError(message) {
  if (!$("#error")) main.innerHTML = errorBox;
  $("#error").textContent = message;
  $("#error").focus();
}
async function send(command) {
  if (busy) return;
  busy = true;
  try {
    const response = await fetch("api", {
      method: "POST",
      headers: { ...auth, "Content-Type": "application/json" },
      body: JSON.stringify(
        command.action === "open"
          ? command
          : { revision: data.revision, ...command },
      ),
    });
    const result = await response.json();
    if (!response.ok) return showError(result.error);
    if (command.action === "open") {
      const link = document.createElement("a");
      link.href = result.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "button primary";
      link.textContent = "Continue to Square Sandbox ↗";
      $("#handoff").replaceChildren(link);
      $("[data-action=open]").remove();
      link.focus();
      return;
    }
    data = result;
    if (command.action === "checkout") cart.clear();
    const hash = "#order/" + data.id;
    if (location.hash === hash) render();
    else location.hash = hash;
  } catch {
    showError(
      "Local service unavailable. Reload to check the order before retrying.",
    );
  } finally {
    busy = false;
  }
}
main.onclick = (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const { action, id, sku, adjust } = button.dataset;
  if (action === "checkout") send({ action, lines: lines() });
  else if (action) send({ action, id });
  if (sku) {
    const qty = cart.get(sku) + Number(adjust);
    if (adjust === "0") cart.delete(sku);
    else if (qty >= 1 && qty <= option(sku).available) cart.set(sku, qty);
    render(`button[data-sku="${sku}"][data-adjust="${adjust}"]:enabled`);
  }
};
$(".skip").onclick = (e) => {
  e.preventDefault();
  main.focus();
};
try {
  const response = await fetch("api", { headers: auth });
  data = await response.json();
  if (!response.ok) showError(data.error);
  else {
    for (const el of document.querySelectorAll("[data-retail]"))
      el.hidden = !hasRetail();
    if (data.role) {
      $(".notice").textContent =
        data.mode + " · " + data.role + " · Test values only. No real sales.";
      if (data.role === "owner") document.body.classList.add("owner");
      const button = document.createElement("button");
      button.className = "reload";
      button.textContent = "Refresh";
      button.onclick = () => location.reload();
      $(".tools").append(button);
    }
    render();
    window.onhashchange = () => render();
  }
} catch {
  showError("Start the local demo service and reload this page.");
}
