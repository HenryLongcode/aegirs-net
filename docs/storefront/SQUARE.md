# Square Free setup, integration and costs

US planning review · 19 December 2026. No merchant account was opened or connected. The shop always runs local mocks, even if credentials are present. The separate [Sandbox tests](../../store/sandbox.test.mjs) were skipped during this review because no token was supplied.

## Use Square for routine management

[Square Free](https://squareup.com/us/en/invoices/pricing) includes estimates, contracts and one-time and recurring invoices. Prefer the existing [Dashboard fulfillment tools](https://squareup.com/help/us/en/article/6923-pickup-orders-on-square-point-of-sale) and Customer Directory over building a second back office. Confirm fulfillment support for each channel. The demo adds a guided walkthrough of business decisions such as harvest approval and lot allocation. A repeating request only records a preference. Never schedule automatic charges for an uncertain harvest.

| Integration | Simulation and intended boundary |
| --- | --- |
| [Catalog](https://developer.squareup.com/docs/catalog-api/what-it-does) | Sample variations supply SKU, label and price. Map verified SKUs to actual variation IDs and units privately. |
| [Inventory](https://developer.squareup.com/docs/inventory-api/what-it-does) | Compare mock location counts with lot balances. Use tracked variations and verify stock changes before adding adjustments. A second sale adjustment could double-count. |
| [Customers](https://developer.squareup.com/docs/customers-api/what-it-does) | Two fictitious business profiles. Later resolve the authorized buyer to a private Directory ID. A customer ID alone does not authenticate a buyer. |
| [Orders](https://developer.squareup.com/docs/orders-api/create-orders) | Server calculates USD cents, quantities and a pound measurement unit for fractional weight. Test orders use ad hoc lines, so they do not prove catalog inventory synchronization. |
| [Hosted checkout](https://developer.squareup.com/docs/checkout-api/square-order-checkout) | Retail models a single CreatePaymentLink with the order embedded. Retain the returned order ID instead of creating another order. The simulator shows the handoff locally. A live shopper would leave the site for the provider URL. |
| [Invoices](https://developer.squareup.com/docs/invoices-api/create-publish-invoices) | After approval, create one order, then a balance-only draft tied to the Directory customer. Publish with the current version and share manually. Enable card and, if eligible, ACH via `bank_account`. There are no installments or automatic charges. |
| [Payment events](https://developer.squareup.com/docs/payments-api/webhooks) and [invoice events](https://developer.squareup.com/reference/square/webhooks/invoice.payment_made) | Local signed events test status, order, location, amount, currency and duplicate handling. No public webhook exists. The local simulator can generate both success and failure. |

[Square controls invoice payments](https://developer.squareup.com/docs/invoices-api/overview). Never call CreatePayment or PayOrder against an invoiced order. An invoice paid in full may complete Square's financial order before physical handoff. Keep the lot and delivery record separate. To change the price after invoicing, cancel the unpaid invoice and start a new approved order. For [cash or checks](https://squareup.com/help/us/en/article/8508-accept-payment-for-an-invoice), verify receipt first and use the Dashboard's manual recording option where supported. Recording the receipt does not move funds or clear a check.

## Developer setup and optional tests

1. Follow the [Sandbox guide](https://developer.squareup.com/docs/devtools/sandbox/overview) to create a developer application and select a dedicated US test seller with an active USD location. Stay in Sandbox. Do not enroll in trials or set up banking. Keep all profiles synthetic. Sandbox limitations include email delivery and support for full seller applications.
2. In the [Developer Console](https://developer.squareup.com/apps), use the application's Sandbox credentials. Follow [Square's credential guidance](https://developer.squareup.com/docs/build-basics/access-tokens). Keep the token out of source, command history, browser code, logs, Pages variables and screenshots. In a private PowerShell session run the following to read it without echoing.

```powershell
$secret = Read-Host 'Sandbox token' -AsSecureString
try {
  $env:SQUARE_SANDBOX_ACCESS_TOKEN = [System.Net.NetworkCredential]::new('', $secret).Password
  Remove-Item Env:SQUARE_SANDBOX_WRITE -ErrorAction SilentlyContinue
  npm run test:sandbox
} finally {
  Remove-Item Env:SQUARE_SANDBOX_ACCESS_TOKEN -ErrorAction SilentlyContinue
  $secret.Dispose()
}
```

3. The read-only test checks locations, catalog variations, inventory counts, customers and invoices. For optional Sandbox writes only, replace the `Remove-Item Env:SQUARE_SANDBOX_WRITE` line with `$env:SQUARE_SANDBOX_WRITE = '1'` and clear that variable in `finally`. This creates a test link, synthetic customer, weighted order, unpublished invoice and a **separate** simulated $1 payment using [Square's fake token](https://developer.squareup.com/docs/payments-api/take-payments/card-payments). Tests request link and draft deletion. Test profile, payment and order history may remain. Use a disposable test seller. The test client pins `connect.squareupsandbox.com`, refuses redirects and uses Square API version `2026-12-16`.
4. A skip provides no provider verification. Even a passing run does not exercise invoice publication, ACH eligibility or settlement, browser checkout, production stock changes or live notification delivery. The draft test requests card only. Verify those separately in an approved private environment. Do not expose the local store as a webhook receiver.

## Before implementing a live connection

Use a private authenticated service. Give each operation a durable idempotency key. Verify the [Square webhook signature](https://developer.squareup.com/docs/webhooks/step3validate) with the exact notification URL, unmodified body and subscription key before parsing. Confirm merchant, environment, location, identity, amount and currency against a fresh provider read. Persist event IDs and the payment or invoice transition atomically. Reconcile dropped, repeated, delayed, out-of-order and refund events. Quarantine mismatches. Treat redirects, partial amounts, authorizations and pending bank transfers as unpaid. Refund only after checking the original tender and provider outcome.

## Ongoing costs

The local shop and Sandbox incur **$0** in infrastructure or payment fees. Square Free lists **$0 per month per location**. These published US rates are planning inputs only. Verify the account's fee schedule, accepted products, applicable channel and [payment terms](https://squareup.com/us/en/legal/general/payment) before activation.

| Future activity | US planning rate |
| --- | --- |
| Online or invoice card | 3.3% plus $0.30 |
| Online API card | 2.9% plus $0.30 |
| ACH by invoice | 1% with a $1 minimum. Do not assume the separate API cap applies. |
| Cash or check recorded manually | No Square processing fee. Bank and handling costs may apply. |

Check [Square's fee table](https://squareup.com/help/us/en/article/5068-what-are-square-s-fees) for account exceptions. Confirm which rate applies to the chosen hosted link before setting margins. [Orders API pricing](https://developer.squareup.com/docs/orders-api/what-it-does) separately lists 1% for a non-Square processor. No alternate processor is configured. Hardware, expedited transfers, insurance, tax compliance, licensed operations and any future private hosting are outside this $0 demo. See [hosting constraints](HOSTING.md).
