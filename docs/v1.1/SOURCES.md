# Source review and calculation notes

## Hanford pilot

C. T. Lindsey, K. J. Cranna and W. S. Thompson, Hanford Mission Integration Solutions, [Assessment of Crayfish on the Hanford Reach of the Columbia River for CY 2023 and 2025](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf), HNF-73141, Revision 0, prepared for the U.S. Department of Energy. Published July 2026. Public release stamp dated August 6, 2026. Reviewed all 24 PDF pages, including figures and appendices. File SHA-256 is `ead90dbaf1cc08c6bb83b4eb6736c7e900bba3b09366844007abada56f8d410d`. The report and precise site coordinates are not bundled.

The report evaluates whether nearshore crayfish could support environmental monitoring. The [objectives and methods](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=9) describe water up to about two meters deep, including seep and sediment locations. The survey did not measure a regional population or test commercial products. Retain the genus-level identification on the separate 2001 PNNL collection despite the later authors’ supposition about older records.

| Collection | Sampling and catch | Limits |
| --- | --- | --- |
| October 23–25, 2023 | Three days. Funnel traps, canned cat food, foam markers. 17 virile and 9 signal. Four analytical composites. | No equivalent total trap-hours or uniform soak time reported. |
| August 21 and 28, 2025 | Two nights. Funnel traps, raw chicken and rebar anchors, approximately 24 hours per trap. Additional suitable habitat and an upstream reference pool. 148 virile and 41 signal. Seven composites. | Trap totals unreported. Six composite dates are August 21. The August 28 composite is the upstream reference. No individual weights. |

Dates come from [Appendix A](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=22). [Appendix B](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=24) gives collection year, species, numbers and locations. Do not assign individual trap start times or match an animal to a laboratory result. No CPUE or between-year growth estimate is supported.

### Geography and arithmetic

[Figure 2-2](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=11) shows trap locations. [Figure 3-1](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=15) combines species collections. The following are our broad geographic groupings of Appendix B, counting data rows from 1 below the header. Each cell gives virile / signal. Use the numbers column as the count, not the number of rows. Retain same-location entries, including rows 27 and 29, to reproduce the authors’ totals.

| Area in downstream order | Appendix B rows | 2023 | 2025 |
| --- | --- | --- | --- |
| A · Priest Rapids pool, above dam | 9, 22–24 | No record | 10 / 1 |
| B · 100-B/C to 100-D | 1–3, 10, 25 | 0 / 2 | 2 / 18 |
| C · 100-H to 100-F, including White Bluffs | 4–6, 11–14, 26–29 | 9 / 7 | 36 / 17 |
| D · Hanford Townsite to Savage Island | 7, 15–17, 30–32 | 7 / 0 | 31 / 4 |
| E · Wooded Island to 300 Area | 8, 18–21, 33 | 1 / 0 | 69 / 1 |
| Study total | All 33 rows | 17 / 9 | 148 / 41 |

A zero indicates no reported catch for that species in a group with collection records. Area A has no 2023 row. A zero or missing row cannot establish absence. B–E alone account for 138 virile and 40 signal in 2025. The full survey adds 10 and 1 respectively from A. The homepage uses all 189 animals. Virile share is 148 ÷ 189 × 100 = 78.3% rounded to one decimal. Signal share is 41 ÷ 189 × 100 = 21.7%. One symbol represents one animal. The chart describes this catch only.

The authors identify White Bluffs Slough and the 100-D Area as the furthest upstream virile detections **within the Reach** in 2023 and 2025, respectively. Above-dam records are a separate reference area. Use the report’s sampling frame even where other sources use the geographic names differently. Never assign these totals to the founder, Lake Wallula catches or the entire Columbia basin.

[Results and Figure 3-2](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=14) give median individual masses of 28 g for virile and 14 g for signal in 2023. The authors report unequal variance and a Kruskal–Wallis statistic of 8.2, df 1, p = 0.004. Individual raw masses are unavailable for reanalysis. Carry no weight estimate into 2025.

[Discussion](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=17) describes planned annual monitoring, possible improvements to gear and future tissue work. Signs of predation occurred in traps. No rate or open-water effect was measured. The authors discuss avoiding unnecessary native collections, further mapping, examining salmon spawning areas and considering population control. No harvest permission, operational control program or demonstrated restoration follows.

### Analytical interpretation

[Methods, Table 2-1](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=13) specify a 200 g homogenate target. Composites contained whole animals and sometimes spanned approximately 11 river miles. The report gives no conversion to edible tissue or clear wet/dry basis in the result tables. Neither lab results nor composites are separated into product lots. The report describes generally similar metals in river and upstream samples, but a single reference composite cannot establish equivalence.

[Appendix A](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=22) is transcribed in column order for mercury, arsenic and strontium-90 in [safety.mjs](../../safety.mjs). Use the printed less-than bounds for metals. Laboratory-specific instrument detection limits are not tabulated separately. Mercury was detected in 2 of 11 samples, arsenic in 3 of 11. No lead or cadmium detections. Their printed bounds span 279–322 and 84.6–97.7 µg/kg respectively. Arsenic speciation is unavailable. Avoid substituting zero for a nondetection.

Appendix A omits the unit on the Sr-90 row. The [results text](https://www.hanford.gov/files.cfm/HNF-73141_-_Rev_00.pdf#page=14) identifies pCi/g. The only detection is 0.217 pCi/g at White Bluffs Launch, October 25, 2023. The 0.14 pCi/g comparison is a dose-based fish reporting level at 1 mrem/year. Individual minimum detectable activities are unavailable. Signed values in shaded nondetect cells cannot serve as detection thresholds. The site uses ND. Potassium-40, naturally occurring, spans 1.53–2.74 pCi/g and was detected in every composite.

All 16 detection counts in Table 3-1 reconcile with Appendix A. Three reported maxima differ. Do not choose a preferred value without clarification from the authors.

| Analyte | Table 3-1 maximum, µg/kg | Appendix A maximum, µg/kg |
| --- | ---: | ---: |
| Aluminum | 87,000 | 87,900 |
| Nickel | 377 | 453 |
| Zinc | 32,000 | 32,100 |

## Supporting sources

- [USGS native range](https://nas.er.usgs.gov/Queries/FactSheet.aspx?SpeciesID=215), [September 2006 record](https://nas.er.usgs.gov/queries/SpecimenViewer.aspx?SpecimenID=265697), [Larson et al., table 1](https://doi.org/10.3955/046.084.0112), [Columbia](https://nas.er.usgs.gov/queries/SpecimenViewer.aspx?SpecimenID=1753712) and [lower Yakima](https://nas.er.usgs.gov/queries/SpecimenViewer.aspx?SpecimenID=1753707) vouchers document the chronology. Waterbody records establish detection dates only. See the [earlier register](../phase5/SOURCES.md) for potential overlap and historical names.
- [James et al.](https://doi.org/10.1080/10236244.2015.1109181) and the [Cardiff thesis, chapter 4](https://orca.cardiff.ac.uk/89031/13/GREEN%20SIGS%20REMOVED%20Thesis%20after%20corrections_FINAL%2010.04.16%20PDF.pdf#page=55) concern competition in the UK where both species are introduced. [Hanson et al.](https://doi.org/10.1111/j.1365-2427.1990.tb00308.x) measured snail responses in experimental pools. [USFWS, pp. 4–6](https://www.fws.gov/sites/default/files/documents/Ecological-Risk-Screening-Summary-Virile-crayfish.pdf#page=4) documents food use, diet and potential effects of virile crayfish. Other-system findings cannot establish impacts at Hanford or Wallula.
- [Washington DOH fish advice](https://doh.wa.gov/sites/default/files/legacy/Documents/Pubs/334-410.pdf) provides regional fish context. [Goretti et al.](https://pubmed.ncbi.nlm.nih.gov/27085675/) compared digestive gland and abdominal muscle in red swamp crayfish. No dose, serving advice or food approval is inferred.
- [FDA hazard guidance](https://www.fda.gov/food/seafood-guidance-documents-regulatory-information/fish-and-fishery-products-hazards-and-controls), [handling](https://www.fda.gov/food/buy-store-serve-safe-food/selecting-and-serving-fresh-and-frozen-seafood-safely), [crustaceans](https://www.fda.gov/food/food-safety-modernization-act-fsma/food-traceability-list), [allergens](https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies) and [CDC lung fluke guidance](https://www.cdc.gov/paragonimus/about/) inform the buyer page. The quality program is a company proposal. Its controls and criteria require professional review before operation.
- The two existing [USFWS photo credits and licenses](../phase3/SOURCES.md) remain attached to the photographs. No field image from the report was copied. The [upstream inset](../../assets/reach.svg) uses public-domain [Census TIGERweb hydrography](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer). The optional [regeneration script](reach.py) records the geographic envelope, layer, simplification and projection. Markers are generalized display positions in [hanford.mjs](../../hanford.mjs). Refreshing geography is independent of the website build.
