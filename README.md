# Aegir’s Net

[Live website](https://henrylongcode.github.io/aegirs-net/) · [Deployment history](https://github.com/HenryLongcode/aegirs-net/actions/workflows/pages.yml)

Seventeen informational pages and a custom 404. Node 24 generates static HTML in dist using built-in modules. Production needs no application server, database, external fonts, tracking scripts or paid services. The AI-generated river scene, engraving and product concepts serve as illustrations only.

[Species guide review and screenshots](docs/phase3/README.md) · [Research and photo credits](docs/phase3/SOURCES.md) · [Field records and timeline](docs/phase3/DATA.md)

[Product editing](docs/phase4/PRODUCTS.md) · [Catalog screenshots, tests and open decisions](docs/phase4/README.md)

[Columbia Basin research archive, screenshots and tests](docs/phase5/README.md) · [Source register and coverage limits](docs/phase5/SOURCES.md)

## Preview and test

Run `npm start` from this directory and open http://127.0.0.1:8000/aegirs-net/ . Run `npm run build` after edits and refresh. Stop the preview with Ctrl+C before tests. Local preview uses the default business URL path. Leave SITE_URL unset for local use.

For the optional development tests, use Node 24 and run these commands.

```sh
npm ci
npx playwright install chromium
npm test
```

See [editing instructions](docs/EDITING.md) and [results](docs/TESTS.md). Only assets and generated pages belong in dist. Start production builds from a clean checkout to prevent stale assets.

## GitHub Pages release

The public repository uses GitHub Pages with GitHub Actions. Push reviewed changes to main to deploy. Changes confined to README.md and docs/ skip deployment. To rebuild manually, open Actions → Informational site → Run workflow on main. Only dist is published by the standard Linux runner. Keep personal details, confidential records and secrets out of the repository and its history.

The [first deployment](https://github.com/HenryLongcode/aegirs-net/actions/runs/50102768744) passed on December 17, 2026. Live Chromium checks covered all eight routes, nested 404, navigation, assets, canonical links and product safeguards at 390, 768 and 1440 pixels. The workflow uses the Pages base URL to generate paths. Check the [sitemap](https://henrylongcode.github.io/aegirs-net/sitemap.xml) after route changes. Crawlers may only check robots.txt at the host root. To roll back a site change, revert its commit on main and check the next deployment.

## Future domain

Once authorized and owned, [verify the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) and enter it in Pages settings. Follow [GitHub DNS instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for the chosen host. A www CNAME points to OWNER.github.io without the repository path. Avoid wildcard records. Wait for DNS and certificate provisioning, enforce HTTPS and rerun the workflow. Check that the new root replaces /aegirs-net/ throughout. No domain has been configured.

## Prioritized roadmap

1. **After launch** — Confirm the public inbox and business wording, review the proposed methods and regulatory notes with qualified advisers, reconcile any recovered prototype and test on physical phones with screen readers.
2. **Field evidence** — Replace illustrations with authorized local photographs. Add dated sources for agency decisions, reviewed observations with effort and uncertainty, and a consistent survey protocol. Add individual report URLs and filters as the collection grows.
3. **Before commerce** — Keep Pages informational under [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Obtain and verify activity-specific permits and approvals. Review business registration, food safety, bait rules and movement restrictions separately. Choose a static host whose terms allow commerce and confirm pricing before activation. Build with SITE_URL set to its HTTPS origin, publish dist on a staging site, test all paths and redirects, then move DNS and retire Pages. Only after approval and migration, extend the product component with a reviewed allowlist of external checkout links for authorized items. Enforce product eligibility, geographic restrictions and inventory at the provider or backend. Keep all secrets off the site. Test denials and refunds before any launch. No checkout integration is active.
