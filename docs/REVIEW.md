# Phase 2 review

The left column links to the original site at commit 1ce5817. The right column shows the proposed changes.

| Before | After |
| --- | --- |
| [Home · desktop](before/home-1440.png) | [Home · desktop](home-1440.png) |
| [Home · tablet](before/home-768.png) | [Home · tablet](home-768.png) |
| [Home · phone](before/home-390.png) | [Home · phone](home-390.png) |
| [Our Story · desktop](before/story-1440.png) | [Our Story · desktop](story-1440.png) |
| [Our Story · phone](before/story-390.png) | [Our Story · phone](story-390.png) |

## Verification

The local Chromium suite passed on all eight routes and a nested 404 at 390, 768 and 1440 pixels under /aegirs-net/. It checked links, the new headline and homepage destinations, illustration disclosures, keyboard navigation, error responses, horizontal overflow, unavailable products and automated WCAG 2.0/2.1 A and AA rules. Automated tests cannot establish full accessibility.

A separate temporary build with the production URL verified seven optional photo positions, captions, credits and subpath URLs. No test photos ship. See [photo instructions](EDITING.md#photos) for adding verified images.
