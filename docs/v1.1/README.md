# The case for harvesting · v1.1.0 review

Draft based on [v1.0.0](https://github.com/HenryLongcode/aegirs-net/tree/v1.0.0), commit cb8da05. [Scientific sources, row groupings and analytical limits](SOURCES.md) · [Owner handbook](../phase6/HANDBOOK.md)

The new chart describes the full Hanford pilot catch, including the reference pool. The Lake Wallula founder account remains informal. Two records index one report by survey year in the archive. They never enter company monitoring. No changes to the owner import format, dependencies, billing, checkout, prices, inventory, approvals or deployment workflow.

## Review locally

Run `npm start` and open [home](http://127.0.0.1:8000/aegirs-net/), [Conservation & Science](http://127.0.0.1:8000/aegirs-net/science/), [the archive inset](http://127.0.0.1:8000/aegirs-net/research/#hanford) and [Food Safety & Quality](http://127.0.0.1:8000/aegirs-net/food-safety/). The safety page is linked from the homepage, wholesale, live product and footer. Stop preview before tests. Use the existing Node 24 setup. Run `npm test` with CAPTURE_V11 set to 1 to regenerate these screenshots.

| Section | Desktop | Mobile |
| --- | --- | --- |
| Homepage catch chart | [1440 px](home-1440.png) | [390 px](home-390.png) |
| Species photographs | [1440 px](science-1440.png) | [390 px](science-390.png) |
| Documented history | [1440 px](timeline-1440.png) | [390 px](timeline-390.png) |
| Interactive Hanford inset | [1440 px](research-1440.png) | [390 px](research-390.png) |
| Whole-body laboratory results | [1440 px](food-safety-1440.png) | [390 px](food-safety-390.png) |
| Proposed quality program | [1440 px](quality-1440.png) | [390 px](quality-390.png) |

## Verification

- Local Chromium suite passed all 20 routes plus nested 404 at 390, 768 and 1440 pixels. Zero automated axe findings under WCAG 2.0 and 2.1 A/AA tags. Checked historical names, all six filters, keyboard operation, both maps, resets, articles, contact topics, product restrictions and identification. Extra overflow and purchasing checks passed at 320, 960 and 1161 pixels across the 20 routes. Inspected key components at additional widths around the responsive breakpoints.
- A local GitHub Pages URL build passed 20 sitemap entries, unique titles, canonical URLs, internal destinations, fragments, social preview images and local assets. No raw coordinates, private contacts or test data were added to the public content.
- Independently extracted Appendix B and re-summed 33 rows against both rendered tables. Counted 189 chart symbols and checked percentages. Compared all 11 sample dates and 33 mercury, arsenic and Sr-90 entries with Appendix A. Confirmed lead and cadmium bounds and the potassium-40 range. Compared all 16 summary metal counts and maxima. See [three unresolved discrepancies](SOURCES.md#analytical-interpretation).
- Temporary owner tests covered all seven CSV templates, review and apply, citations, galleries, image metadata stripping, untracked photo and raw CSV rejection, duplicate and invalid inputs. Populated monitoring fixtures passed at 320, 390, 768 and 1440 pixels. All synthetic materials stayed outside the published data.
- Checked 64 distinct external destinations after removing page fragments. 57 returned HTTP 200, including two Springer client challenges. Six returned HTTP 403 (the two GBIF pages and DOI redirects for James, Hanson, trap efficiency and lionfish markets). PubMed returned HTTP 203 for Goretti. Publication metadata, indexed abstracts, the thesis, agency sources and GBIF data provided independent checks. Unrestricted external access cannot be guaranteed. The Hanford PDF was retrieved directly and read in full.
- Real devices, screen readers, actual inbox delivery and live deployment were outside this draft. The quality program has no independent company results. Keep all products unavailable pending separate authorization and review.
