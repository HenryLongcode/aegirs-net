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

[data/timeline.json](../../data/timeline.json) powers the single chronological timeline in Field Reports. The homepage status, Field Reports lead link and last marker follow the latest record. Check each after a change. File order breaks ties. Keep the same public anchor at `/reports/#timeline`.

- For a new public agency event, use the existing `timeline.csv` import with event date (YYYY-MM-DD), type, agency, a brief public summary, the public HTTPS source, `verified=YES` and `release=PUBLIC`. Supported types are Petition submission, Acknowledgment, Agency decision and Rule change. Cite the public agency register or decision. Keep signed petitions and correspondence out of Git.
- For receipt without a known acknowledgment date, use the existing `Acknowledgment` object with `asOf` and `status` instead of `date`. This dates the status check only. Update the date, plain-language status, summary and source together after verifying them. Never substitute the filing date for the date of the reply.
- The three company history entries come from the owner's approved summary. Use `source` equal to `Company history` and `verified` equal to true only for Business concept, Development paused and Agency discussions. Use YYYY or YYYY-MM and an optional later `through` month. Do not convert year-only records to January 1.
- For a decision, append a dated record and keep earlier statements in the past tense. Specify what the agency decided, including a denial. Record any later rule and effective date separately. Check the [regulatory review notes](../journey/README.md) before publishing.

## Editorial review

Keep project notes in data/reports.json. Use only samples.json for standardized samples. See the [owner handbook](../phase6/HANDBOOK.md). Update the interpretation in evidence.mjs only when reviewed analysis supports it. Preserve distinctions between an event, measurement and conclusion. Run npm test with the local preview stopped. Check calculations, chart scales, labels, supporting records and public wording before submission.
