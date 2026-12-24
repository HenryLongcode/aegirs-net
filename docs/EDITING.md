# Updating the site

Edit the JSON files in data with a plain text editor. Keep double quotes and commas between entries. Save as UTF-8. Rebuild with `npm run build`. Review locally before committing. Changes to dist are overwritten.

## Research archive

Follow the [archive editing and map instructions](phase5/README.md) and [source register](phase5/SOURCES.md). Keep public research, individual occurrence reports, informal observations and standardized company samples separate. Review locality precision and source licensing before committing.

## Business and inquiries

Set email in business.json to a verified, public role address. A topic-specific inbox in inquiries.json overrides this default. Without either address, only local copying is available. With an address, the email link opens the visitor’s mail app with a topic and draft. The site never submits messages. Region and name appear in shared components. Check narrative references in build.mjs when changing the brand or area. Deployment overrides url automatically.

## Logo and site artwork

See the [light and dark logo preview](brand/preview.png). For documents, use the transparent PNG with [pine lettering on light backgrounds](brand/pine.png) or [cream lettering on dark backgrounds](brand/cream.png).

The site uses the [scalable emblem](../assets/mark.svg) next to the company name in live text. The emblem doubles as the browser icon. Update the wordmark in `build.mjs` and the `.brand` rules in `assets/site.css` together. Check the header, footer and mobile menu before replacing the PNG exports.

The emblem and [canyon banner](../assets/canyon.svg) are decorative vector artwork. Keep all specimen and product images photographic with their source and license details.

## Products

See [catalog editing](phase4/PRODUCTS.md) for the products.json and inquiries.json files. Every item is unavailable. Keep pricing, inventory and checkout fields null.

## Photos and reports

Use the [owner handbook](phase6/HANDBOOK.md) for the local review workflow, photo slots, dates, captions and citation fields. Keep at least one report. Preserve existing article slugs when editing. See [monitoring methods](phase3/DATA.md) for standardized samples, individual measurements and milestones.

## Other copy

The pages object in build.mjs holds the inner pages. The home template controls the landing page. The nav object controls links. Keep paths relative to the configured base. Use assets/site.css for styling and assets/site.js for the menu and inquiry draft. Run the tests described in README after changes.
