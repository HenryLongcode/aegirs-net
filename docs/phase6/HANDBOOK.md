# Owner handbook

**A push to any branch of this repository is public.** Keep notebooks, exact sites, unpublished research, correspondence, original photos, customer details and permissions in a separate private location. Prepare an edited public extract. Review every word and every frame before Git sees it. Automated checks cannot tell whether a statement is confidential, accurate or authorized.

## 1. Start a batch

Use Node 24, Git and PowerShell in the repository. Once after setup run `npm ci` and `npx playwright install chromium`. Start each update with a clean working tree. Use a new branch and batch name each time. The example folder is outside the checkout.

```powershell
git status --short
git switch main
git pull --ff-only
git switch -c codex/field-update-01
$batch = Join-Path $HOME "public-update-01"
npm run owner -- init "$batch"
```

## 2. Prepare only releasable material

Edit the copies of the [seven templates](../../tools/templates) in the batch folder. Use comma-separated UTF-8, unchanged headings, plain text, ISO dates (YYYY-MM-DD) and decimal points. Format IDs as text. Quote cells containing commas or newlines. Double any quotes inside a quoted cell. Leave unused templates empty. Enter `PUBLIC` in release only after checking permissions, accuracy, attribution and privacy. One unreviewed row stops the whole batch.

| File | What to enter |
| --- | --- |
| reports.csv | A unique lowercase hyphenated slug, date, type, title, short summary and article text. Separate paragraphs with a blank line. Gallery keys use `|`. Pair sourceLabels with public HTTPS sourceURLs in the same order, separated by `|`. Both lists can be empty. |
| samples.csv | One ID per standardized set with common gear and soak time. Use a broad waterbody and region. Count valid traps including empty ones, hours per trap, °C, habitat and three nonnegative counts. Zero means measured zero. Omit incomplete sets pending review. |
| measurements.csv | Match sampleId to a new or existing set. Use a unique individual ID within it and group virile, signal or uncertain. Enter carapaceMm, totalMm or both. Leave unmeasured lengths blank. |
| research.csv | Cite a published source, methods, coverage and limitations. Missing publication, sampling, effort or counts may be blank. Use YYYY, YYYY-MM, a full date or a year range for sampled. Separate taxa and waters with `|`. Follow the [register](../phase5/README.md) for evidence categories and [existing IDs and taxon codes](../../data/research.json). New references stay off the map pending geographic review. |
| photos.csv | One row per photo slot or gallery key. Follow the steps below. |
| products.csv | Existing [product slug](../../data/products.json), date and public development note. One note per product per date. This cannot change availability or price. Use the [catalog guide](../phase4/PRODUCTS.md) for specification edits. |
| timeline.csv | Date, type, agency, summary, public HTTPS source and verified = YES. Types are Petition submission, Acknowledgment, Agency decision or Rule change. Confirm scope and effective dates. Keep agency mail private. See [date precision and status checks](../phase3/DATA.md#public-milestones). |

Imports append records. Correct an existing item directly in its JSON file on the review branch. Preserve report slugs so old links still work. Reports sort newest first, with file order breaking ties. Historical observations stay in observations.json. Follow the [sampling rules](../phase3/DATA.md) for catch rates. Never use a casual account as a standardized sample.

### Replacing artwork

Use an original photograph cleared for public commercial use. Review the background for faces, paperwork, boat numbers, precise locations and identifiable landmarks. Obtain permission privately. Place the approved JPEG, PNG or WebP in the external batch folder and put only its filename in original. Supply descriptive alt text, caption, public credit, license and species. Use “Unidentified” or “Not applicable” where appropriate. Leave date or HTTPS source empty if unavailable. Keep original permissions and specimen determinations privately.

- Use `banner` for a wide landscape, `river` for Our Story or `virile` for a reviewed virile photograph in the homepage observation section. Other slots are signal, traps, catch, fieldwork and processing. Confirm Faxonius virilis or Pacifastacus leniusculus before using the corresponding species slot. The separately licensed identification guide stays unchanged.
- Use `product-live-crayfish` for a verified photograph of whole virile crayfish. The default reference image is from USFWS. Keep development status visible. Use a fresh descriptive key for each gallery image and list it in the report. For an occupied slot, explicitly retire the old entry by setting it to null on the branch before importing a replacement. Keep any photo still used by another report.
- Chromium applies orientation, resizes to at most 1600 pixels on the long edge and writes only a compressed WebP pixel frame under 600 KB. Inspect the resulting crop, caption, contrast and details on both screen sizes. Metadata removal cannot hide information visible in the scene. Never replace the bundled AI files in place.

## 3. Review locally

```powershell
npm run owner -- review "$batch"
```

Inspect the proposed JSON and stripped photos in the printed external review folder. Fix the CSV and repeat review if needed. Run the exact **apply** command printed for the approved batch. It recomputes the output and checks the review code. No commit, push or deployment occurs. If validation fails, correct the named record and repeat review.

Run `npm test`, then `npm start`. Open the [local site](http://127.0.0.1:8000/aegirs-net/). Check the affected pages, citations, mobile menu, inaccessible or outdated links, captions and unavailable product labels. Stop with Ctrl+C before running tests again.

For contact, set `email` in [business.json](../../data/business.json) only to a verified public role inbox. The seafood topic can override it in [inquiries.json](../../data/inquiries.json). Scientific, field and general messages use the default. Empty addresses leave copy-only drafts. Verify recipient and subject in your mail app without sending. Never put passwords or personal addresses in Git.

## 4. Publish and verify

Before any release, compare the current [petition register](https://wdfw.wa.gov/about/regulations/petitions), [archive](https://wdfw.wa.gov/about/regulations/archived-petitions) and [rulemaking docket](https://wdfw.wa.gov/about/regulations/development) with the latest owner-approved account. Follow the [review notes](../journey/README.md) if a date, decision or rule has changed.

Check `git status --short`. Stage each reviewed JSON file and generated photo by exact path with `git add --`. Avoid blanket staging. Run `npm run check` for routine content changes. It rejects unexpected staged files and checks the build. Inspect `git diff --cached`, including every filename and the commit identity. Use a public-safe name and GitHub no-reply address. A draft PR is also public.

```powershell
git commit -m "Publish reviewed field update"
git push -u origin HEAD
```

[Open a pull request](https://github.com/HenryLongcode/aegirs-net/compare) to main, review the diff again, then merge only when ready. Match the resulting commit to the [Pages workflow](https://github.com/HenryLongcode/aegirs-net/actions/workflows/pages.yml). After success, check the [live site](https://henrylongcode.github.io/aegirs-net/), [sitemap](https://henrylongcode.github.io/aegirs-net/sitemap.xml), changed article and product restrictions in a fresh window. Documentation-only releases can skip deployment.

## 5. Roll back

Before pushing, unstage an unwanted file with `git restore --staged -- path` and move it out of the checkout. After release, use **Revert** on the merged PR, review the generated PR, merge it and verify Pages again. For a single ordinary commit use `git revert SHA` on a fresh branch. A merge commit requires selecting the correct parent. Never force-push main. Reverting cannot erase a public disclosure. If sensitive content escaped, remove public access promptly, revoke exposed secrets and follow [GitHub’s removal procedure](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).
