# Square Sandbox owner guide

**Provider verification pending.** No Sandbox token was available for this review. [Local results and screenshots](README.md) use test doubles. All amounts, stock, accounts, locations and quantities below refer to test fixtures. Do not enter real customer, card, bank or contact data. The informational site, production purchasing and regulatory gates are unchanged.

## Connect one US test seller

1. Use a dedicated test application in the [Square Developer Console](https://developer.squareup.com/apps). Check that the default test seller has an active US dollar location. The service uses the first such location and pins that seller and location to its local ledger. Do not enroll in a seller subscription, enter bank information or add billing.
2. Open the application, select **Sandbox → Credentials** and copy only the **Sandbox access token**. The application token corresponds to the default Sandbox account. For a different test seller, follow [Square's test account authorization guidance](https://developer.squareup.com/docs/devtools/sandbox/overview). Keep [access tokens](https://developer.squareup.com/docs/build-basics/access-tokens) out of chat, screenshots, URLs, shell history, browser code and Git.
3. From the repository root with Node 24 on Windows, run `npm run square:setup`. Paste only at the masked prompt. Clear the clipboard. The helper uses [Windows DPAPI](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/convertfrom-securestring) under the current user. The encrypted file lives at `%LOCALAPPDATA%\AegirsNet\sandbox.dpapi`. Other processes running as this user may also decrypt it. Alternatively, a trusted secret manager can inject `SQUARE_SANDBOX_ACCESS_TOKEN` into just the service process. An injected value takes precedence. Never put it in a project file.
4. Run `npm run test:sandbox`. Require a passing read-only test before proceeding. It checks an active US location plus catalog, stock, customer, order, invoice, checkout link, payment and refund reads. Inventory retrieval and order search are read-only POST requests. A missing token or failed read now exits with an error. The two write groups skip here. Both `square:init` and the opt-in write suite repeat the read checks before creating any test records. An authorization error means stop and check the environment, token and permissions. The [client](../../store/sandbox/client.mjs) uses only `connect.squareupsandbox.com`, denies redirects and pins Square API version `2026-12-16`.
5. Run `npm run square:init` once. It writes four tagged concepts, ten tracked variations, a fractional weight unit, initial counts and two synthetic business profiles to Sandbox. For an eligible seller, use `npm run square:init -- --ach` **on first initialization** to request the invoice bank transfer option. Rerunning initialization with the same ledger resumes missing stages. It does not refresh prices, enable ACH retroactively or reset stock. If counts lag, recheck instead of creating another set.
6. Run `npm run store`. Open the **buyer** and **owner** links printed in the private terminal in separate tabs. These are temporary role credentials for one test buyer and one owner on loopback port 8200. Do not share, log, screen-record or tunnel them. The page strips the fragment and keeps the session in that tab. Refresh after the other role acts. The cart clears on reload. Restarting rotates both keys.
7. Stop with Ctrl+C and close the tabs. `npm run square:setup -- -Forget` removes the encrypted token. It leaves the private ledger intact. Clear any injected credential separately. Revoke or rotate at Square if exposure is suspected.

## Walk through the storefront

**Retail.** Choose one 8 oz Frozen tail bait package for **$8.50**. Open the cart, start checkout and get the hosted link. Continue only on the Square Sandbox page using [Square's official test values](https://developer.squareup.com/docs/devtools/sandbox/payments). Return and use **Check payment status**. The server retrieves the order and tender payment. A browser return has no evidentiary value. For an abandoned checkout, use the owner view to cancel and check the hold. Closing the tab cannot release stock.

**Wholesale.** Select the sample restaurant, 5.5 lb standard grade, a future date and pickup or delivery. The expected one-date quote is **$42.90**. Owner issues the quote, buyer accepts, owner approves the lots, drafts and publishes the test invoice. The default [invoice](https://developer.squareup.com/docs/invoices-api/create-publish-invoices) is shared manually. The buyer can request its hosted link. Try an unpaid cancellation on a separate order. A weekly preference creates no repeated billing.

**Payment review.** Use the owner view to check settlement before preparation and again before handoff. Verify the invoice balance and the completed tender. For a paid test, request a full refund and refresh settlement until the [refund](https://developer.squareup.com/docs/payments-api/refund-payments) completes. Read **Harvest lots** for held quantities, stock and differences. A refund does not make perishables saleable.

## Run the separate provider examples

`npm run test:sandbox:write` opts into [synthetic provider writes](../../store/sandbox.test.mjs). After successful read checks, each run creates a separate set of test objects and a private `verification-<random ID>.sqlite` ledger alongside the workstation ledger. The [handoff checks](../../store/sandbox/journey.mjs) close SQLite and rebuild the application service before retrieving each link and again after cancellation. Confirm hold quantities, provider references and final availability. For a separate full process check, stop `npm run store` after approval, restart it without reseeding and reopen Orders with the newly issued role links. Compare the lots and refresh payment status before taking any further action. Test items, customer profiles, transactions and invoice history can remain in the disposable seller. Do not run it repeatedly to resolve an uncertain result. One additional test uses Square's [card-on-file walkthrough](https://developer.squareup.com/docs/invoices-api/walkthrough) with a fake token, a reserved invalid email address and a single balance due today. It attempts to disable the test card afterward. The storefront does not store cards or auto-charge.

| Example | Evidence required for a pass |
| --- | --- |
| Card, decline and cancellation | Retrieve completed $1 payment, confirm same key returns same ID, observe a declined nonce, cancel a separate authorization and retrieve canceled status. |
| Refund | Replay the refund key and retrieve a completed full refund tied to the original payment. |
| [ACH](https://developer.squareup.com/docs/payments-api/take-payments/ach-payments) | Two standalone synthetic transfers start pending. Poll for completion and failure. Allow at least a minute. |
| Manual tender | Retrieve separate [cash](https://developer.squareup.com/docs/payments-api/take-payments/cash-payments) and [external check](https://developer.squareup.com/docs/payments-api/take-payments/external-payments) test payments. These do not settle invoices. |
| Catalog and lots | Read back variation prices, tracking, weight unit and counts. One tracked sale and replay should deduct once. Record the observed provider count after refund. |
| Hosted checkout | Create and retrieve a single-use link and cancel the unpaid order. Browser checkout success and decline require separate hosted tests. |
| Invoices | Retrieve both test customers. Create, publish, retrieve and cancel a 5.5 lb invoice. Check bank-option eligibility independently. Verify a separate automatically paid invoice, its payment and 9.5 lb remaining from 15 lb. |

The bank option check does not establish invoice ACH settlement. Never use CreatePayment to force an invoiced order into a paid state. [Square manages invoice payment](https://developer.squareup.com/docs/invoices-api/overview). Record unsupported steps as gaps. Keep raw logs, identifiers, any hosted screenshots and test receipts outside Git. A skipped group never counts as a provider pass.

## Owner review in Square Dashboard

Open **Developer Console → Sandbox test accounts → Square Dashboard** beside the same test seller. Match the tagged sample products in the item library, compare location counts and inspect the test businesses in Customer Directory. Use Transactions to locate the payment and refund by time and amount. Compare with the local order, authorization and lot history. Check the order status in [Orders](https://squareup.com/help/us/en/article/6923-pickup-orders-on-square-point-of-sale) where available. API-created [single-use links](https://developer.squareup.com/docs/checkout-api/common-pitfalls) do not appear in the Dashboard link list.

If Invoices is available, inspect an unpaid synthetic invoice and, where supported, use [More → Mark as paid](https://squareup.com/help/us/en/article/8508-accept-payment-for-an-invoice) for an offline receipt. Verify a fresh read in the app. Recording cash or a check does not transfer funds. The [Sandbox limitations](https://developer.squareup.com/docs/devtools/sandbox/overview) include restricted seller applications, no email delivery, no real banking and no Dashboard refund issuance. Use API readback for missing screens. No Dashboard session or manual invoice payment was verified during this review.

See the [architecture and reconciliation plan](ARCHITECTURE.md) and [activation checklist](ACTIVATION.md).

## Ongoing costs

The local shop and Sandbox incur **$0** in infrastructure or payment fees. Square Free lists **$0 per month per location**. These published US rates are planning inputs only. Verify the account's fee schedule, accepted products, applicable channel and [payment terms](https://squareup.com/us/en/legal/general/payment) before activation.

| Future activity | US planning rate |
| --- | --- |
| Online or invoice card | 3.3% plus $0.30 |
| Online API card | 2.9% plus $0.30 |
| ACH by invoice | 1% with a $1 minimum. Do not assume the separate API cap applies. |
| Cash or check recorded manually | No Square processing fee. Bank and handling costs may apply. |

Check [Square's fee table](https://squareup.com/help/us/en/article/5068-what-are-square-s-fees) for account exceptions. Confirm which rate applies to the chosen hosted link before setting margins. [Orders API pricing](https://developer.squareup.com/docs/orders-api/what-it-does) separately lists 1% for a non-Square processor. No alternate processor is configured. Hardware, expedited transfers, insurance, tax compliance, licensed operations and any future private hosting are outside this $0 demo. See [hosting constraints](HOSTING.md).
