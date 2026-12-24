# Columbia Basin research archive

Run `npm start` with Node 24. Open [Research](http://127.0.0.1:8000/aegirs-net/research/) or [Public regulatory documents](http://127.0.0.1:8000/aegirs-net/research/regulations/). See [source register, review methods and gaps](SOURCES.md).

| Preview | Desktop | Mobile |
| --- | --- | --- |
| Map, filters and 28 source records | [1440 px](archive-1440.png) | [390 px](archive-390.png) |
| Lower Yakima with expanded record | [1440 px](yakima-1440.png) | [390 px](yakima-390.png) |
| Washington public records | [1440 px](regulations-1440.png) | [390 px](regulations-390.png) |

## Editing and provenance

1. Review the original document, date, method, geography, license and stable ID. Add the relevant page or table and limitations to SOURCES.md. Use an existing row as a template. Keep public summaries free of names of private observers, correspondence, precise harvest sites, coordinates and embedded tracking parameters.
2. Put publications, surveys and undated context in [research.json](../../data/research.json). Put one cited public sighting or catalog lot per row in [occurrences.json](../../data/occurrences.json). IDs must be unique in both registers and the public documents. Use the specimen ID where possible. Retain possible duplicate reports as separate citations with caveats. Never sum them.
3. Preserve the reported date precision. Sampling begins with a four-digit year when known. Period filters use the first sampling year. Use null for unverified publication, sampling, effort or count fields. Use zero only for a documented zero with the original sampling context. Explain count units and differences between preserved specimens, tissue samples and catches.
4. Tag waterbodies from the source, including a broader river only where justified. Taxa and searchable synonyms live in [archive.mjs](../../archive.mjs). Keep genus-only identifications at genus level. Evidence quality describes the available support (voucher, sighting, field study, genus only or context only). A source’s presence in the archive conveys no confidence score. Search uses case-insensitive words together with all active filters and the selected area.
5. Use null for place unless a dated occurrence has a defensible public reach. Each group in `sites` represents a single area, taxon and year. Its x and y are illustrative SVG pixels at reach scale. Check marker placement and label separation on small screens. Update the map and filter assertions in test.mjs when coverage changes. The [Hanford inset](../v1.1/SOURCES.md) uses two annual study records and grouped collection rows. Its letters are independent of the numbered markers.
6. Add verified public rules, filings and guidance to [regulations.json](../../data/regulations.json). Label the meaning of each date and cite the authority. Company milestones stay in [timeline.json](../../data/timeline.json). The founder’s owner-supplied, undated account stays in [observations.json](../../data/observations.json). Only standardized [samples.json](../../data/samples.json) feed company summaries, subject to [monitoring rules](../phase3/DATA.md). No external data enter those calculations.
7. Run `npm run build` and `npm test`. Set CAPTURE_PHASE5=1 to regenerate archive screenshots. Review screenshots, dates, source links and map placement before publishing. The build embeds all summaries in the HTML. Search and map selection run locally. The expandable source records and citations remain readable without JavaScript.

## Map

[U.S. Census Bureau TIGERweb Hydro](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer) supplies the [public-domain TIGER geography](https://www2.census.gov/about/training-workshops/courses/open-mapping-education/osm-module-2-presentation.pdf#page=23). The committed [SVG](../../assets/basin.svg) freezes a simplified selection of line and polygon features. No tile requests, geolocation, client mapping library or external API keys are needed. The hatching indicates incomplete coverage throughout the selection. No surveyed polygons, species boundaries or estimates of unsampled populations are implied. Dashed symbols precede 2010. This cutoff is a display choice.

To refresh the base geography, run `python docs/phase5/map.py` from the repository root with curl and network access. This optional maintenance command queries layers 0 and 1 in EPSG:4326. [The script](map.py) records the bounds, name selection, 0.0007 degree simplification tolerance, projection and rounding to the 900 × 580 view. Review the diff because the service can change. The static build uses the checked-in file. Only generalized markers and named water features are shown.

## Local results · 17 December 2026

- Node 24, Playwright Chromium and axe, via `npm test`. All 17 routes plus a nested missing path passed at 390, 768 and 1440 px. No violations were reported for the automated WCAG 2.0 and 2.1 A/AA checks. Screen readers and physical mobile devices were outside this run.
- Search by historical name and ID, six combined filters, map buttons, reset, empty results, record expansion and regulatory links were exercised. Existing product, purchasing restriction, navigation, inquiry, identification and monitoring checks passed.
- Additional local checks at 320, 960 and 1161 px covered all 17 routes for layout overflow and purchasing controls. Temporary monitoring fixtures passed at 320, 390, 768 and 1440 px. No fixture data were added to the repository.
- Production build with SITE_URL set to the GitHub Pages project URL passed 17 sitemap and canonical URL checks. All local asset and page targets resolved, including those on the 404 page. The draft does not deploy.
