# Hosting migration guide

Reviewed 19 December 2026. The repository, GitHub Pages deployment and billing remain unchanged. No Cloudflare project exists as part of this work.

## Hosting decision

[GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) prohibit using Pages to run an online business or a site primarily facilitating commercial transactions. Keep its deployment informational. The existing workflow builds `dist` on eligible main pushes. It contains no checkout, credentials, order endpoint or shop bundle. Never point that workflow at the repository root or `store/web`.

Cloudflare Pages Free is a candidate for the **static site**. Its [Self-Serve Agreement, section 2.2.1(h)](https://www.cloudflare.com/terms/) restricts collecting or processing card information on properties receiving Free Services. The [announced 15 January 2027 terms](https://www.cloudflare.com/terms-update/) retain this restriction. Review the effective agreement and [service-specific terms](https://www.cloudflare.com/service-specific-terms-application-services/) again before cutover. Do not put card fields, an embedded payment widget or a card proxy on the free property. A future design would navigate away to Square's own hosted checkout or invoice. Obtain confirmation that the exact business and redirect flow are permitted first. If unclear, keep the site informational.

[Pages limits](https://developers.cloudflare.com/pages/platform/limits/) list one build at a time, 500 per month, a 20-minute timeout, 20,000 files and 25 MiB per file on Free. The reviewed static output was 43 files, largest 427,094 bytes. [Static asset requests](https://developers.cloudflare.com/pages/functions/pricing/) are free and unlimited when they do not invoke Functions. Dynamic calls share [Workers Free limits](https://developers.cloudflare.com/workers/platform/limits/) including 100,000 requests per day and 10 ms CPU per HTTP request. Storage products have separate quotas. No Functions, storage or paid plan are enabled. Recheck limits and plan for outages and termination of free service.

## Rehearse locally

Use Node 24 from the repository root. The static preview reads the same `SITE_URL` as the builder. Test one mode at a time, stopping each process with Ctrl+C.

- Run `npm start` for [the existing subpath](http://127.0.0.1:8000/aegirs-net/). For root, set `$env:SITE_URL = 'http://127.0.0.1:8000/'` in PowerShell and run `npm start` again. Clear it with `Remove-Item Env:SITE_URL` before `npm test`.
- The independent local store defaults to `/aegirs-net/shop/`. Set `$env:STORE_BASE = '/'` before `npm run store:demo` for [the root deployment layout](http://127.0.0.1:8100/shop/). Clear it with `Remove-Item Env:STORE_BASE`. Relative assets, API paths and hash navigation need no rewrite rules.
- Run `npm run test:store` for clean builds in both modes. Always publish from a fresh build directory. Do not reuse an output directory containing other files.

## After owner approval for an informational migration

1. Record the last good Git commit, URL and deployment. Use the free `pages.dev` address. Stop if a billing commitment or paid service is requested.
2. Use [Pages Git integration](https://developers.cloudflare.com/pages/configuration/git-integration/) with access only to `HenryLongcode/aegirs-net`. Choose main for production, repository root, no framework, `npm run build` and `dist` as the only output. Use [build variables](https://developers.cloudflare.com/pages/configuration/build-image/) `NODE_VERSION=24` and `SITE_URL=https://<assigned-project>.pages.dev/`. Confirm the actual hostname before relying on canonical URLs. Never put Square credentials in a static build.
3. Retain automatic production deployments from main. [Disable branch previews](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) or restrict them to reviewed public content. Assume every deployment is public. Leave the GitHub repository and original informational workflow intact during verification.
4. Verify HTTPS, nested pages, direct refresh, custom 404 status, canonical and social URLs, robots, sitemap, fonts, images, contact routes, mobile navigation and disabled purchasing. Confirm `/shop/` and `/api` return 404. Compare the production SHA with the approved commit.
5. Decide on the canonical site and old links with the owner. Before any future commercial release, isolate or retire the GitHub Pages deployment so it can never publish commerce. Keep automatic Git deployments on the approved host. Never expose the demo server. Real orders require a separate private implementation and [activation review](ACTIVATION.md).
6. For rollback, block purchasing first, use [Pages rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/) to restore the previous production deployment, then revert the faulty Git change through review. Verify the restored routes and disabled controls. Preserve settlement and fulfillment records privately.
