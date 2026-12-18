# Publishing reviewed evidence

All repository content is public, including draft branches. Strip location metadata, precise sites, private material and personal identifiers before adding anything to Git. The checks in evidence.mjs reject extra keys, invalid counts, invalid effort and some coordinate formats. They cannot verify consent, precision, provenance or legal status. Review text, source URLs and file metadata manually.

## Standardized samples

Add objects to the JSON array in data/samples.json only after checking the field log. One object represents valid lifts from one sampling date with the same gear, bait, soak time, general area and habitat. Separate groups with different effort or conditions. Do not convert historic impressions to counts.

| Key | Required value |
| --- | --- |
| id | Unique public sample code, up to 32 letters, digits, underscores or hyphens. Never encode locations. Identical sampling details and counts require review even if IDs differ. |
| date | Local sampling date as YYYY-MM-DD |
| waterbody, region | Broad public names using letters, spaces, apostrophes or hyphens |
| trap, bait, habitat | Public descriptions of gear, bait and substrate or cover |
| traps | Positive integer number of valid trap lifts including empty traps |
| soakHours | Positive hours per valid trap, decimals allowed |
| temperatureC | Measured water temperature in degrees Celsius |
| virile, signal, uncertain | Separate nonnegative whole counts. Zero means observed absence in this sample. Do not substitute zero for unknown data. |
| individuals | Array of measured animals. Use an empty array if none were measured. |

For each animal supply a unique id within its sample using the same code format, group (virile, signal or uncertain), carapaceMm and totalMm. Measure from the rostrum tip to the rear edge of the carapace for carapace length and to the end of the straightened tail fan for total length. Keep both keys and use null for the missing measurement. At least one length must be positive and each animal can appear only once.

Keep lost or damaged traps and their catches out of both the denominator and numerator. Record exclusions separately in the project notes. Counts use one group per animal. The build divides each count by traps × soakHours and reports animals per trap-hour to four significant digits. Chart widths share a scale within each sample only. The table retains counts. Never average these rates without accounting for effort. No automatic trend, recovery or causal inference is generated.

## Public milestones

Add objects to data/timeline.json after verifying an event against a public agency record. Use date (YYYY-MM-DD of the event), type, agency, summary, source (public HTTPS URL) and verified (boolean true). Supported types are Petition submission, Acknowledgment, Agency decision and Rule change. Clarify the affected activity, scope and effective date when relevant. Use one entry per date, type, agency and source. Record denials as decisions too. Keep private correspondence outside the repository. Receipt alone establishes no authority to operate.

## Editorial review

Keep project notes in data/reports.json. Use only samples.json for standardized samples. See the [owner handbook](../phase6/HANDBOOK.md). Update the interpretation in evidence.mjs only when reviewed analysis supports it. Preserve distinctions between an event, measurement and conclusion. Run npm test with the local preview stopped. Check calculations, chart scales, labels, supporting records and public wording before submission.
