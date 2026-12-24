# Storefront review

## Columbia Basin Crawfish Company

The local storefront, order views and new test invoice titles use the display name in [business.json](../../data/business.json). The [invoice title](https://developer.squareup.com/reference/square/objects/Invoice) is sent on creation. A brand change does not rewrite prior invoices, change a Square seller profile, register a trade name or authorize sales. Verify the legal seller name, trade name, location and receipt details separately before any future launch.

Keep the existing repository path and local credential and ledger directories intact. Changing those paths could disconnect an existing test setup. Never commit a seller profile, token, ledger or payment record.

[Wholesale preview](../brand/wholesale-1440.png) · [Test invoice](../brand/test-invoice-1440.png) · [Phone preview](../brand/test-invoice-390.png). These screenshots show the local simulator with fictional account and pricing data.

## Wholesale catalog

The normal local demo and private buyer view open on live crayfish. The server withholds retail listings and rejects new retail checkout requests. Existing ledger history is preserved. The original synthetic retail SKUs still exist in the test harness and Sandbox initialization for compatibility. Only the offline browser tests explicitly opt into the legacy retail screens. They use text fixtures without product art.

The latest local review passed all 26 storefront tests. See the default wholesale screen on [desktop](live-1440.png) or [mobile](live-390.png). Static builds under both URL prefixes contain 17 routes and a custom 404. The reference photo is [Sam Stukel’s virile crayfish](../phase3/SOURCES.md). No additional provider verification was performed for this change.

## Square Sandbox review

The default storefront uses the [private Sandbox service](SQUARE.md). Read the [architecture decision and recovery procedures](ARCHITECTURE.md) before testing. Real purchasing remains disabled.

**Verification on 19 December 2026.** All 25 offline tests passed. The public site passed its existing suite at 390, 768 and 1440 pixels. Clean builds under both URL prefixes preserved the 20 routes and custom 404. The optional `npm run test:square-schema` check matched 25 route and method pairs against [Square’s pinned 2026-12-16 OpenAPI definition](https://github.com/square/connect-api-specification/blob/1bf7ef5bb41fd5700809c690f1847e31b4d92437/api.json). It checks request fields, required properties, enums and selected value types. It cannot verify processing, seller eligibility or the hosted UI.

**Authenticated verification blocked.** The latest `npm run test:sandbox` run stopped at the credential check. The read-only test failed and both write groups were skipped. No provider records were created by this run. The earlier HTTP 401 established network reachability only. The isolated Windows credential test used a disposable value.

| Step | Observed locally | Verified with Square |
| --- | --- | --- |
| Read access | Missing credentials produce a failed check. A test denial on the last read prevents all setup writes. | No |
| Retail | The test buyer retrieves a link after a service restart. The owner cancels and the hold is released. | No hosted checkout or provider cancellation |
| Wholesale | The fixture exercised the buyer request, owner quote, acceptance, approval, draft, publication and cancellation for 5.5 lb at $7.80/lb. | No customer or invoice created |
| Settlement and refund | Fixture reads covered pending and completed statuses, wrong amounts, replay protection, full refunds and perishable stock quarantine. | No card, transfer, manual receipt or refund verified |
| Persistence | The app closed SQLite and rebuilt its service from the same file before and after cancellation. A separate fixture retried an interrupted checkout. | No remote reconciliation across a live process restart |
| Owner review | The owner view was tested locally. [Dashboard walkthrough and limitations](SQUARE.md#owner-review-in-square-dashboard) are instructions. | No Dashboard demonstration |

A live run must keep API evidence, hosted browser evidence and seller Dashboard observations separate. A retrieved payment link alone does not establish that a buyer could open it or pay.

These new screenshots use the private service with a **local API fixture** in place of Square. `CAPTURE_ROLES=1` regenerates them in `npm run test:store`. They show the local app before the Square handoff.

| View | Desktop | Mobile |
| --- | --- | --- |
| Buyer checkout | [1440](buyer-checkout-1440.png) | [390](buyer-checkout-390.png) |
| Buyer invoice | [1440](buyer-invoice-1440.png) | [390](buyer-invoice-390.png) |
| Owner approval and lots | [1440](owner-review-1440.png) | [390](owner-review-390.png) |
| Owner order review | [1440](owner-lots-1440.png) | [390](owner-lots-390.png) |

## Wholesale demo

**Local simulation only.** All amounts, quantities, grades, lots, accounts and dates are examples. No products are offered for sale. The wholesale copy and reference photograph come from the informational site. The demo never writes to its data files.

### Run on the owner's machine

1. From the repository root with Node 24, run `npm run store:demo`. It needs no credentials or package installation.
2. Open [the shop](http://127.0.0.1:8100/aegirs-net/shop/). Use one tab. The server listens on loopback and serves only the demo, the reference photograph and fonts. Never tunnel or expose it.
3. Use **Orders** to reopen a simulation. Orders and mock balances live in memory across refreshes until you stop the server with Ctrl+C. Restart to reset all fixtures. If a second tab changes the store, refresh before continuing.

### Restaurant and distributor quotes

Open [Seafood wholesale](http://127.0.0.1:8100/aegirs-net/shop/#wholesale). Select a sample account, a future date and a pickup or delivery preference. Request **8.5 lb** standard grade weekly. The first quote is **$66.30**. Each later date would need its own approval. No schedule, invoice series or reservation is created.

Use the labeled controls to play each role. The owner issues the rate-card quote, the buyer accepts, then the owner checks lots and approves the draft invoice. Publish it locally to try a card, pending ACH followed by failure or settlement, or manual cash/check receipt. Test a second request beyond remaining stock to see approval blocked. Buyers and owners share these controls for this walkthrough only. There is no login or permission boundary between them.

## Implementation and limits

- [Fixtures](../../store/fixtures.mjs) provide sample SKU, option label, integer USD cents, opening quantities per lot and optional minimum pounds. Use unique demo IDs, whole packages or units and half-pound increments with even cents per pound. Use an empty lot list for unavailable options. Keep real seller data out of this file.
- [Order rules](../../store/domain.mjs) recalculate totals, enforce valid dates in Pacific time, reject stale revisions and disallow skipped steps. Retail begins at Awaiting payment. Wholesale follows Requested → Quoted → Confirmed → Invoiced (draft) → Awaiting payment → Paid → Preparing → Ready for pickup or delivery → Fulfilled. Cancellation releases unpaid holds. Pending ACH must resolve first. Full refunds are available after payment.
- Lots are allocated in fixture order at retail checkout or wholesale approval. A mock provider balance is compared with receipts minus sales. A mismatch blocks new allocation. Current availability subtracts open holds. Expand the lot detail to see line allocations, balance differences and remaining stock. Order history is a local test log only.
- [Square connections and costs](SQUARE.md) describe where the mock ends. [Hosting migration](HOSTING.md) preserves static publishing. The [activation gates](ACTIVATION.md) remain open.

## Verification

With the repository's existing dev dependencies installed (`npm ci` and `npx playwright install chromium` on a fresh machine), run `npm run test:store` and `npm test`. Stop the informational preview on port 8000 before the latter. No Square token is used by either command.

The storefront suite checks order rules, replay and signature handling, stock, input rejection and HTTP isolation. It exercises both paths in Chromium at 1440 and 390 pixels, checks narrow layouts at 320 pixels and runs automated axe checks on key views. Clean root and subpath builds check routes, links, the custom 404, unavailable products and exclusion of demo assets. The existing suite covers the original site at 390, 768 and 1440 pixels. Automated checks cannot certify accessibility or commercial readiness.

Set `STORE_SHOTS=1` in your shell for the storefront suite to regenerate these local screenshots. The screenshots below include the legacy retail test path. The default server opens directly to wholesale.

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Retail fixture catalog | [1440](shop-1440.png) | [390](shop-390.png) |
| Retail fixture product | [1440](detail-1440.png) | [390](detail-390.png) |
| Retail fixture cart | [1440](cart-1440.png) | [390](cart-390.png) |
| Retail handoff | [1440](checkout-1440.png) | [390](checkout-390.png) |
| Quote request | [1440](wholesale-1440.png) | [390](wholesale-390.png) |
| Invoice | [1440](invoice-1440.png) | [390](invoice-390.png) |
