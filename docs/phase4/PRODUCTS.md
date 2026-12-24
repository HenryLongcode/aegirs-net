# Editing the product catalog

The public catalog focuses on whole live virile crayfish for seafood buyers. The [catalog data](../../data/products.json) controls the catalog, product details and wholesale status. [Build checks](../../catalog.mjs) keep the catalog limited to `live-crayfish` and the `seafood` inquiry path. Processed fishing bait remains a potential future category under `products/#processed-bait`. It has no SKU, price, sales inquiry or inventory. The old `products/frozen-tail-bait/`, `products/cured-tail-bait/` and `products/attractants/` addresses display non-indexed notices. Keep these addresses working without adding the old concepts to the product data. The previous bait inquiry URL opens general information and links to the current bait explanation.

## Update the proposal

1. Edit the existing name, summary, description or buyer question. Keep `live-crayfish` as the slug to preserve incoming links. Retain the species *Faxonius virilis*.
2. Enter verified specifications and list the permissions still needed under `regulatory.prerequisites`. Leave `regulatory.available` false. The development status is an editorial label, and the page always displays Unavailable.
3. Keep unknown fields null. Never put confidential terms or private records into this repository.
4. Run `npm test` with the preview stopped. Use `npm start` to check the homepage, product details, wholesale page and inquiry draft on desktop and mobile. Review changes before publishing.

## Specifications and variants

Each specifications key becomes a visible label. Use plain text for reviewed information. Null values appear under “Still to determine.” Use the live entry for grades, quantities and handling requirements. Avoid unverified safety, shelf life, performance or shipping claims. Use the top-level fields for species, package weight, season and deliveryRestrictions. Do not repeat them in specifications.

The variants array accepts a name and the five operational fields below for each alternative. Variant names appear as concepts. No selection, quantity entry or purchase is possible.

| Operational field | Behavior on Pages |
| --- | --- |
| sku | Null or a unique public identifier using uppercase letters, digits, hyphens and underscores. Never rendered. |
| packageWeightGrams | Null or a reviewed positive number in grams. Family weights appear in the specifications. Variant weights are reserved for planning. |
| wholesalePrice | Must remain null. Determine currency, unit and tier structure separately. |
| inventory | Must remain null. Never publish live stock here. |
| checkoutRef | Must remain null. No checkout code, cart or processor is connected. |

The last three restrictions apply to products and variants. The build fails if those values are populated. There is no sales toggle. Before any transactional work, verify permissions by activity and jurisdiction, move off Pages to hosting suitable for commerce and review the future integration. A future external service must enforce shipping and product restrictions. Store secrets only on that service.

## Photographs

Use the [owner photo workflow](../phase6/HANDBOOK.md) and the `product-live-crayfish` slot to replace the reference with a verified photograph. Check identification, permission for commercial reuse, caption, credit and location privacy before import. Use only real photographs to show specimens and products. Leave packaging null unless a reviewed photograph exists.

The default `reference` image is [Sam Stukel’s USFWS photograph](../phase3/SOURCES.md) of a virile crayfish. Preserve the reference label. It cannot establish stock, grade, origin or harvest. The native signal crayfish appears only in educational contexts.

## Wholesale inquiries

The [wholesale page](../../catalog.mjs) uses 50–500 lb per week as a planning range for potential buyer demand. Keep it separate from inventory, order limits and harvest estimates. Leave the product’s order quantities, pricing, schedule and delivery restrictions unset until verified. Confirm that any edits preserve the unavailable label and the copy-only draft when no role inbox is configured.

Edit the seafood label, topic, text and prompt in [data/inquiries.json](../../data/inquiries.json). The wholesale page links to a local draft with the non-binding market research topic preselected. See the [business readiness checklist](../phase6/LAUNCH.md) before configuring a public inbox.

Set email to a verified public role address to enable a link that opens the visitor’s email app. Otherwise leave it null to inherit the public address from data/business.json. When both are empty, visitors can copy drafts only. No draft is submitted, logged or saved by the website. Never use this mechanism to collect orders, deposits, reservations or transport arrangements.
