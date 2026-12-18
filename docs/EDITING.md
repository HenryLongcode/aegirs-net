# Updating the site

Edit the JSON files in data with a plain text editor. Keep double quotes and commas between entries. Save as UTF-8. Rebuild with `npm run build`. Review locally before committing. Changes to dist are overwritten.

## Business and inquiries

Set email in business.json to a verified, public role address. An empty string leaves only local copying available. With an address, the email link opens the visitor’s mail app with a topic and draft. The site never submits messages. Region and name appear in shared components. Check narrative references in build.mjs when changing the brand or area. Deployment overrides url automatically.

## Products

Duplicate one object in products.json. Set category, description, status and price. Valid status values are Concept, In development, Under review and On hold. These are internal development stages. All render as unavailable. Use null for no price or a quoted estimate with currency and unit such as "USD 12 per pack" only when approved for public display. Prices are informational. The tests currently expect three cards, so adjust the count in test.mjs when adding one.

## Photos

Use only authentic photographs you have permission to publish. Remove GPS and other private metadata. Check for visible names, documents and sensitive locations. Export compressed WebP files around 1200 pixels wide with simple filenames. Everything in assets gets published.

Save the file under assets. In data/photos.json replace the appropriate null with a photo object. Each slot can stay empty. Products and individual reports accept the same object in their photo field.

```json
{
  "file": "shore.webp",
  "alt": "Basalt rocks along the edge of Lake Wallula",
  "caption": "Lake Wallula shoreline",
  "credit": "Approved public credit"
}
```

The file and alt fields are required. Use an accurate caption and an optional credit cleared for publication. The site labels these images as photographs. Never put illustrations or simulated catches in these slots. Confirm species identifications before labeling a specimen. A catch image should include context and permission and should never stand in for survey data.

| Slot | Where the photograph appears |
| --- | --- |
| river | Lake Wallula or Columbia River in Our Story |
| virile | Homepage in place of the engraving |
| signal | Conservation & Science |
| traps | The Fishery, above At the trap |
| fieldwork | The Fishery, above identification guidance |
| catch | Field Reports introduction |
| processing | Wholesale, above the bait retailer section |

The shared river banner and the fallback engraving are labeled as AI illustrations. Keep their files separate from the photo slots. Keep the bundled font licenses.

## Field reports

Keep at least one report. Copy a record in reports.json. Use YYYY-MM-DD, a short type, title and plain text. The newest date appears first. For a verified source add a source property containing a full HTTPS link. Leave stats empty for narrative updates. Use the [structured data guide](phase3/DATA.md) for samples, individual measurements and verified milestones. Report trap count, hours, species, uncertainty and exclusions together. Avoid private locations. Separate observations from inference. For a regulatory update give the decision date, issuing agency, scope and primary source. Never imply approval from a pending proposal.

## Other copy

The pages object in build.mjs holds the inner pages. The home template controls the landing page. The nav object controls links. Keep paths relative to the configured base. Use assets/site.css for styling and assets/site.js for the menu and inquiry draft. Run the tests described in README after changes.
