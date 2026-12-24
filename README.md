# Columbia Basin Crawfish Company

The [informational website](https://henrylongcode.github.io/aegirs-net/) presents a proposed Lake Wallula fishery for whole live virile crayfish. The [wholesale seafood page](https://henrylongcode.github.io/aegirs-net/wholesale/) uses 50–500 pounds per week to explore potential buyer demand. Harvest capacity, minimums, prices and delivery arrangements remain unconfirmed. No products are available. Orders, payments, reservations and inventory services remain disabled.

The [rebrand](docs/journey/README.md) preserves all 19 addresses from [v1.0.0](https://github.com/HenryLongcode/aegirs-net/tree/v1.0.0) and adds [Food Safety & Quality](https://henrylongcode.github.io/aegirs-net/food-safety/). The sitemap lists 17 pages. The earlier frozen tail, cured tail and attractant links still open informational notices excluded from indexing. The custom 404 remains in place.

**Next priority** — Follow the [business readiness checklist](docs/phase6/LAUNCH.md). Confirm regulatory developments and a public business inbox before announcing changes. The [wholesale inquiry](https://henrylongcode.github.io/aegirs-net/contact/?topic=seafood) is for non-binding market research and currently supports local copying only. [Processed fishing bait](https://henrylongcode.github.io/aegirs-net/products/#processed-bait) remains a possible future category subject to separate review.

[Live website](https://henrylongcode.github.io/aegirs-net/) · [Owner handbook](docs/phase6/HANDBOOK.md) · [Original release audit and screenshots](docs/phase6/README.md) · [Deployment history](https://github.com/HenryLongcode/aegirs-net/actions/workflows/pages.yml)

## Public name and regulatory history

Columbia Basin Crawfish Company is the public brand. The concept dates to October 2024. We originally registered the business as Aegir’s Net and put it on hold in 2025 while seeking a regulatory change. The rebrand makes no claim about legal registration under the new name. Keep the existing repository slug, URL paths and historical materials intact.

[Making a Fishery Possible](docs/journey/README.md) uses the existing Field Reports timeline. Its latest milestone also appears on the homepage. Before publishing, verify the latest WDFW status and any changes to the cited rules. Follow the [milestone instructions](docs/phase3/DATA.md#public-milestones) for updates. No change of status automatically enables commerce.

## The case for harvesting

The [v1.1.0 review notes](docs/v1.1/README.md) cover the Hanford survey chart, conservation narrative, upstream map and Food Safety & Quality page. See [scientific sources and calculations](docs/v1.1/SOURCES.md) before changing a figure. The [catalog](docs/phase4/PRODUCTS.md) and [identification guide](docs/phase3/SOURCES.md) use credited photographs. Purchasing remains disabled.

## Operating the site

Node 24 generates static HTML and local assets in `dist`. GitHub Pages serves the public repository at zero infrastructure cost. The site needs no application server, database, tracking service or paid API.

1. Start from a clean, current main branch. Follow the [owner handbook](docs/phase6/HANDBOOK.md) to prepare an external batch with the [CSV templates](tools/templates), review the proposed public files and apply the approved changes locally.
2. Run the checks below. Stage individual reviewed files. For routine content updates, run `npm run check` and inspect `git diff --cached`. Keep private notes, precise locations, unpublished research, original photos and synthetic records outside Git. Every pushed branch is public.
3. Review a pull request before merging to main. The Pages workflow builds the site using the project URL. Changes confined to README.md and docs/ skip deployment.
4. Match the merged commit to a successful [Pages run](https://github.com/HenryLongcode/aegirs-net/actions/workflows/pages.yml). Check the [sitemap](https://henrylongcode.github.io/aegirs-net/sitemap.xml), affected routes, a missing address and [product availability](https://henrylongcode.github.io/aegirs-net/products/). For rollback, revert the release PR through a reviewed change and verify the replacement deployment. See the handbook for handling accidental disclosures.

## Local checks

Use Node 24. Install the existing development tools once per checkout.

```sh
npm ci
npx playwright install chromium
npm test
npm start
```

Open the [local preview](http://127.0.0.1:8000/aegirs-net/). Leave `SITE_URL` unset locally. Rebuild after edits with `npm run build`. Stop the preview with Ctrl+C before rerunning tests. Production builds use a clean checkout so retired files do not remain in the output.

## Remaining operational decisions

- **Contact.** The public business inbox is unset. Inquiry drafts can be copied locally. Configure only a verified role address and test delivery before announcing it.
- **Evidence and photography.** The founder’s observations are informal. Publish standardized measurements and milestones only after verification. The remaining AI illustration is the labeled river landscape. Use credited photographs for all specimens and products. The [crawfish emblem](docs/EDITING.md#logo-and-site-artwork) is for branding only.
- **Review.** Recheck agency guidance and source links when information changes. Check new layouts on physical phones and with screen readers. Some external publishers restrict automated link checks.
- **Commercial launch.** The [separate checklist](docs/phase6/LAUNCH.md) covers permissions, product validation, specifications, pricing, fulfillment and a hosting migration before any transactions. No domain or paid account is required for this release.

Future changes should follow real business needs, regulatory developments, authentic photography and verified field data.

## Reference material

[Editing guide](docs/EDITING.md) · [Species and photo credits](docs/phase3/SOURCES.md) · [Monitoring methods](docs/phase3/DATA.md) · [Product editing](docs/phase4/PRODUCTS.md) · [Archive and map](docs/phase5/README.md) · [Source register and limits](docs/phase5/SOURCES.md)
