# Local release checks · 17 December 2026

Passed with Node 24 and Playwright Chromium on Windows. Each of 390 × 844, 768 × 1000 and 1440 × 1000 covered eight routes and a nested missing URL under /aegirs-net/.

- All internal page targets responded successfully. No unexpected HTTP errors, uncaught page exceptions or horizontal overflow.
- Skip link and navigation reachable by keyboard. Mobile menu opened with Enter and closed with Escape, returning focus. Contact draft control returned a status message.
- No axe violations under WCAG 2.0 and 2.1 A/AA tags across the 27 page and viewport combinations. This automated check cannot establish full accessibility.
- Three unavailable product cards. No order forms, payment links, reservation tools or live transport arrangements. Reviewed the static templates and client script.
- Inspected [desktop](home-1440.png), [tablet](home-768.png) and [mobile](home-390.png) renders. Adjusted mission line breaks and image contrast, then reran the suite.
- actionlint 1.7.12 passed. Built using SITE_URL=https://example.github.io/aegirs-net/ and checked all eight sitemap entries. Only static artifacts are deployed. No paid dependency identified.

A hosted Actions run, live DNS, physical devices, screen readers and delivery to a business inbox remain untested. External agency pages are independent of the internal link test.

