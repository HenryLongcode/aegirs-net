# Product development review

[Owner guide](PRODUCTS.md) · [Product records](../../data/products.json) · [Wholesale inquiries](../../data/inquiries.json)

## Review images

| Page | Desktop | Mobile |
| --- | --- | --- |
| Home | [1440](home-1440.png) | [390](home-390.png) |
| Catalog | [1440](products-1440.png) | [390](products-390.png) |
| Live crayfish | [1440](live-crayfish-1440.png) | [390](live-crayfish-390.png) |
| Frozen tail bait | [1440](frozen-tail-bait-1440.png) | [390](frozen-tail-bait-390.png) |
| Cured tail bait | [1440](cured-tail-bait-1440.png) | [390](cured-tail-bait-390.png) |
| Attractants | [1440](attractants-1440.png) | [390](attractants-390.png) |
| Wholesale | [1440](wholesale-1440.png) | [390](wholesale-390.png) |

## Decisions for the owner

- Confirm the development stages. Live and cured products are marked proposed, frozen bait is in development and attractants are research concepts. These describe plans only.
- Choose public role inboxes for trade inquiries. Until then, visitors can prepare and copy drafts locally.
- Determine which activities are authorized, including harvest, processing, sale, bait use and live movement. No authorization is asserted. Confirm product-specific restrictions before making any supply commitments.
- Decide size grades, pack weights, quantities, seasonality and logistical limits after confirming feasibility. Select SKUs and pricing units separately. Keep live inventory and pricing off the public repository.
- Validate handling, storage, curing methods, additives, shelf life and any performance claims. Decide which concepts to pursue, source real photographs and approve packaging.
- Assess conservation outcomes independently of product demand. Retain the ability to reduce or discontinue supply.

## Test record

Chromium and axe passed at 390, 768 and 1440 pixels across 15 routes plus the nested 404. Checks covered internal targets, loaded images, scripting and HTTP errors, horizontal overflow, keyboard controls, WCAG 2.0 and 2.1 A/AA rules, specification counts, variant counts, unavailable labels and inquiry routing. Additional browser checks at 320, 960 and 1161 pixels found no overflow or transactional controls on the 15 routes.

Invalid slugs, duplicate routes, mislabeled supplied artwork, missing files, enabled availability, price, inventory and checkout values were rejected. A temporary in-memory catalog extension exercised a real-photo slot, packaging, weight and role address. No external message or transaction was sent. The isolated Phase 3 fixture checks also passed with the new layout. The owner still needs to verify any future inbox and product information. Physical devices, screen readers and real email delivery were outside these automated checks.

Set CAPTURE_PHASE4=1 when running npm test to refresh this screenshot set. This branch adds no dependencies or deployment changes.
