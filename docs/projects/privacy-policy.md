# Privacy policy page

**Owner:** Noah Calvo (site work) · **Status:** Blocked on policy text · **Last updated:** 2026-12-16
**Sources:** [Meta Pixel and Clarity, PR #36](https://github.com/sweetleavesweb/sweetleaves-frontend/pull/36) · `app/components/Footer.tsx`

## Goal

Publish a privacy policy page and link it from the footer, so the site meets the terms of the analytics tools it runs.

**Done means:** a live privacy policy page that discloses analytics and session replay, linked from "Privacy Policy" in the footer.

## Why

- Microsoft Clarity's terms require a privacy notice that discloses Microsoft's collection, including session replay (flagged in #36, merged 2026-12-07).
- Google Analytics and Tag Manager, already live in `app/layout.tsx`, have the same requirement.
- Today "Privacy Policy" in the footer is plain text with no page behind it.

## Decided

| Decision | Who, when |
|---|---|
| Track this as a project | Noah, 2026-12-16 |

## Open questions

- Who writes and approves the policy text? It is a legal and content task, not code. Not yet assigned.
- Does the text live in WordPress (like other content) or in the repo?
- For Adam: does anyone use Meta Pixel data? Meta restricts the pixel for cannabis (only domain-level page views, #36). If nobody uses it, remove it (`MetaPixel.tsx`, two lines in `layout.tsx`) and drop it from the policy.
- "Terms of Use" in the same footer line is also plain text with no page. In scope here or separate?

## Left to do

Blocked on the business:
- [ ] Policy text that covers Google Analytics, Tag Manager, Meta Pixel, Clarity (session replay) and AlpineIQ.

Noah (once text exists):
- [ ] Add the page and link "Privacy Policy" in `Footer.tsx`.
- [ ] Move this project to Completed in `docs/projects/README.md`.
