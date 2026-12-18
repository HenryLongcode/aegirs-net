# Species guide and evidence review

The field guide is linked from Conservation & Science, The Fishery and the footer. The comparison and profiles share the same facts and citations in [guide.mjs](../../guide.mjs). The public reporting components are in [evidence.mjs](../../evidence.mjs).

| Page | Desktop | Phone |
| --- | --- | --- |
| Side-by-side guide | [1440](identification-1440.png) | [390](identification-390.png) |
| Virile crayfish | [1440](identification-virile-1440.png) | [390](identification-virile-390.png) |
| Signal crayfish | [1440](identification-signal-1440.png) | [390](identification-signal-390.png) |
| Conservation & Science | [1440](science-1440.png) | [390](science-390.png) |
| Field Reports | [1440](reports-1440.png) | [390](reports-390.png) |

## Review boundaries

[Sources and licenses](SOURCES.md) document the photographs and the limits of the evidence. [Data entry](DATA.md) covers standardized measurements and the public timeline. Both inputs are empty. No private documents, precise sampling locations, demonstration catches or unverified milestones are included.

## Test results

Local Node 24 build and npm test passed in Chromium on Windows. Each of 390 × 844, 768 × 1000 and 1440 × 1000 covered 11 pages plus a nested 404. The suite checked internal targets, eager images, console page exceptions, HTTP errors, overflow, menu keyboard behavior, contact draft feedback, unavailable products, guide features and empty evidence states. Axe reported no violations for the WCAG 2.0/2.1 A and AA tags. Automated checks do not replace physical-device and screen-reader review.

CPUE arithmetic and rejected effort/count inputs passed unit checks. The generated production configuration passed local sitemap, canonical and asset path checks under /aegirs-net/. Reviewed desktop and phone captures, including the revised phone links. Temporary synthetic records injected into the local browser response passed populated table, chart, missing length, empty catch, uneven effort, chronological timeline and axe checks at 320, 390, 768 and 1440 pixels. Duplicate samples, individual IDs, repeated milestones and invalid inputs were rejected. Rates are calculated per sample. There is no pooled CPUE. Any future pooling must divide summed catches by summed trap-hours. No synthetic records were added to the repository or production build. Check the first such report against the original records before merging it.

Set CAPTURE_PHASE3=1 to refresh these screenshots. Set CAPTURE_LEGACY=1 only to refresh older homepage and story screenshots. Production builds publish dist only.
