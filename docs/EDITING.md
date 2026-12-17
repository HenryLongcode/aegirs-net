# Updating the site

Edit the JSON files in data with a plain text editor. Keep double quotes and commas between entries. Save as UTF-8. Rebuild with `npm run build`. Review locally before committing. Changes to dist are overwritten.

## Business and inquiries

Set email in business.json to a verified, public role address. An empty string leaves only local copying available. With an address, the email link opens the visitor’s mail app with a topic and draft. The site never submits messages. Region and name appear in shared components. Check narrative references in build.mjs when changing the brand or area. Deployment overrides url automatically.

## Products

Duplicate one object in products.json. Set category, description, status and price. Valid status values are Concept, In development, Under review and On hold. These are internal development stages. All render as unavailable. Use null for no price or a quoted estimate with currency and unit such as "USD 12 per pack" only when approved for public display. Prices are informational. The tests currently expect three cards, so adjust the count in test.mjs when adding one.

## Photos

Only add public assets with permission. Remove GPS and other private metadata, resize to about 1200 pixels wide, and export a compressed WebP. All files in assets are deployed. Add a photo property to a product or replace null in a report with an object like this.

```json
{"file":"shore.webp","alt":"Rocky shoreline with a marked sampling transect"}
```

Use a simple filename and describe the actual scene. Replace river.webp with a wide landscape and crayfish.webp with a 3:2 subject on white. Recheck cropping at each width and update the footer disclosure when the illustrations change. Keep the bundled font licenses.

## Field reports

Keep at least one report. Copy a record in reports.json. Use YYYY-MM-DD, a short type, title and plain text. The newest date appears first. For a verified source add a source property containing a full HTTPS link. Use an empty stats object until measurements are reviewed. Each stats key is a label with units and its value is the measured value. Report trap count, hours, species, uncertainty and exclusions together. Avoid private locations. Separate observations from inference. For a regulatory update give the decision date, issuing agency, scope and primary source. Never imply approval from a pending proposal.

## Other copy

The pages object in build.mjs holds the inner pages. The home template controls the landing page. The nav object controls links. Keep paths relative to the configured base. Use assets/site.css for styling and assets/site.js for the menu and inquiry draft. Run the tests described in README after changes.

