# Editing the product catalog

The source for all product pages, homepage illustrations, buyer links and catalog cards is [data/products.json](../../data/products.json). [catalog.mjs](../../catalog.mjs) validates it at build time. These are public files, including on unmerged branches. Keep confidential data, personal addresses, API keys and negotiations out of the repository.

## Add a proposed product

1. Duplicate the closest complete product object in the array. Put a comma between objects. Keep unknown fields as JSON null without quotes.
2. Set a unique lowercase slug using letters, digits and single hyphens. The generated URL ends in /products/your-slug/. Keep existing slugs stable to preserve links. The array order controls the catalog.
3. Set name, species, summary, description and a question for potential partners. Use seafood or bait as market. The status must be Proposed, In development, Research concept or On hold. These are editorial labels. Every product displays Unavailable.
4. Add a labeled image as described below. Enter proposed details in specifications, then update regulatory.prerequisites with the activities requiring review. Leave regulatory.available false.
5. From a clean checkout run npm run build. Run npm test after stopping the local preview. Check the new catalog card, inquiry link and detail page with npm start. Review the output on a phone before requesting approval. The test suite discovers the new product route automatically.

## Specifications and variants

Each specifications key becomes a visible label. Use plain text for reviewed information. Null values appear under “Still to determine.” Use the existing live entry for grade, quantity and handling fields, or the frozen entry for preparation, package size, storage and application fields. Avoid unverified safety, shelf life, performance or shipping claims. Use the top-level fields for species, package weight, season and deliveryRestrictions. Do not repeat them in specifications.

The variants array accepts a name and the five operational fields below for each alternative. Copy an entry from cured-tail-bait and clear any unique identifiers first. Variant names appear as concepts. No selection, quantity entry or purchase is possible.

| Operational field | Behavior on Pages |
| --- | --- |
| sku | Null or a unique public identifier using uppercase letters, digits, hyphens and underscores. Never rendered. |
| packageWeightGrams | Null or a reviewed positive number in grams. Family weights appear in the specifications. Variant weights are reserved for planning. |
| wholesalePrice | Must remain null. Determine currency, unit and tier structure separately. |
| inventory | Must remain null. Never publish live stock here. |
| checkoutRef | Must remain null. No checkout code, cart or processor is connected. |

The last three restrictions apply to products and variants. The build fails if those values are populated. There is no sales toggle. Before any transactional work, verify permissions by activity and jurisdiction, move off Pages to hosting suitable for commerce and review the future integration. A future external service must enforce shipping and product restrictions. Store secrets only on that service.

## Photographs and artwork

Use the [owner photo workflow](../phase6/HANDBOOK.md) with a product- key for an authentic primary photograph. That slot takes priority over media. Reserve manual file changes for rights-cleared, stripped WebP artwork. Remove metadata and check backgrounds for private details. Use media for the primary image and packaging for an optional secondary image on the product page. Both use file, alt, kind and optional credit. Choose the accurate kind.

| Kind | Visible caption |
| --- | --- |
| illustration | AI concept illustration |
| photo | Product photograph |
| packaging | Packaging concept |
| aiPackaging | AI packaging concept |

Use photo only for a real product photograph. Use packaging or aiPackaging for mockups. The four supplied concept-*.webp files are AI illustrations generated for this project. Keep their labels and use different filenames for replacements. They are not inventory, field observations, packaging proofs or identification references. The species guide retains its separate credited photographs.

## Wholesale inquiries

In [data/inquiries.json](../../data/inquiries.json), edit the two audiences’ label, topic, text and prompt. The related product links follow each product’s market. The contact page uses the topic query parameter to select an audience. Only configured options are recognized.

Set email to a verified public role address to enable a link that opens the visitor’s email app. Otherwise leave it null to inherit the public address from data/business.json. When both are empty, visitors can copy drafts only. No draft is submitted, logged or saved by the website. Never use this mechanism to collect orders, deposits, reservations or transport arrangements.
