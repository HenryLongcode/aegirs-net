# Aegir’s Net

Eight informational pages and a custom 404. Node 24 generates static HTML in dist using built-in modules. Production needs no application server, database, external fonts, tracking scripts or paid services. The working tree had no prototype, commits or remote. This implementation follows the brief. The AI-generated river scene and engraving serve as illustrations only.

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

1. Review all source and git history for publication. Confirm the business copy, draft reports, artwork and contact details. Use a GitHub no-reply address for commits. The public repository exposes source and docs as well as the website.
2. When ready for publication, create an empty **public** GitHub repository named **aegirs-net**. Set the default branch to main. Commit the reviewed files locally if needed. Add the remote and push, substituting the actual account for OWNER.

```sh
git remote add origin https://github.com/OWNER/aegirs-net.git
git push -u origin main
```

3. Under Settings → Pages choose GitHub Actions as the source. In Actions run **Informational site** on main, or rerun it if the initial push preceded Pages setup. Future main pushes deploy automatically. The public-only workflow uses a standard GitHub-hosted Linux runner and publishes only dist. No custom secrets or billing changes are needed. See [Pages eligibility](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
4. Verify the deployment URL, asset requests, nested 404, sitemap and canonical URLs at https://OWNER.github.io/aegirs-net/ . The workflow gets SITE_URL from configure-pages. A project-level robots.txt is supplied, though crawlers typically check the host root. Submit sitemap.xml directly if needed. Revert a faulty change on main and redeploy to roll back.

## Future domain

Once authorized and owned, [verify the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) and enter it in Pages settings. Follow [GitHub DNS instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for the chosen host. A www CNAME points to OWNER.github.io without the repository path. Avoid wildcard records. Wait for DNS and certificate provisioning, enforce HTTPS and rerun the workflow. Check that the new root replaces /aegirs-net/ throughout. No domain has been configured.

## Prioritized roadmap

1. **Before public release** — Confirm the public inbox and business wording, review the proposed methods and regulatory notes with qualified advisers, reconcile any recovered prototype and test on physical phones with screen readers.
2. **Field evidence** — Replace illustrations with authorized local photographs. Add dated sources for agency decisions, reviewed observations with effort and uncertainty, and a consistent survey protocol. Add individual report URLs and filters as the collection grows.
3. **Before commerce** — Keep Pages informational under [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Obtain and verify activity-specific permits and approvals. Review business registration, food safety, bait rules and movement restrictions separately. Choose a static host whose terms allow commerce and confirm pricing before activation. Build with SITE_URL set to its HTTPS origin, publish dist on a staging site, test all paths and redirects, then move DNS and retire Pages. Only after approval and migration, extend the product component with a reviewed allowlist of external checkout links for authorized items. Enforce product eligibility, geographic restrictions and inventory at the provider or backend. Keep all secrets off the site. Test denials and refunds before any launch. No checkout integration is active.

