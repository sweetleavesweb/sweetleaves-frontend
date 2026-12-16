# Second location (Minnetonka)

**Owner:** Noah Calvo (site work, implementation, rollout) · **Status:** In progress · **Last updated:** 2026-12-16
**Launch inputs and final UX sign-off:** Adam (business owner)
**Sources:** [spike, issue #24](https://github.com/sweetleavesweb/sweetleaves-frontend/issues/24) · [location pages, PR #31](https://github.com/sweetleavesweb/sweetleaves-frontend/pull/31) · `lib/locations.ts`

## Goal

Support a second Sweetleaves store at 12970 Wayzata Blvd, Minnetonka, MN 55305 (off I-394 and Plymouth Road, across from Ridgedale Center) alongside North Loop Minneapolis (905 N Washington Ave).

**Launch ready means** (decided by Noah, 2026-12-16, adopting the spike's must-haves):
1. Location pages for each store.
2. A nav control to see and change the current store.
3. Every Dutchie menu shows the chosen store: shop pages, product pages and brand pages.
4. Real store data in `lib/locations.ts` (Dutchie slugs, phone, hours), `status` flipped to `"open"`.
5. Adam signs off on the UX.

## Shipped

- Location data centralized in `lib/locations.ts` (address, hours, parking, copy, Dutchie store slugs, map links), replacing hardcoded single-location data (#31, merged 2026-12-07).
- `/location/[slug]` pages with a pre-launch banner and `comingSoonCopy` while `status` is `"coming-soon"` (#31).
- Shop buttons pass `?dtche[location]=<store slug>` so the shop menus preselect the right store (`storeMenuHref`, `lib/dutchie.ts`). This answers the spike's question on how Dutchie iframes take location params.
- Legacy WordPress location URLs redirect to the new pages in `next.config.ts`.

## Decided

| Decision | Who, when | Why |
|---|---|---|
| Separate location pages (`/location/[slug]`) | Noah, 2026-09-20 (spike) | SEO, and a place for per-store info |
| Launch-ready definition above | Noah, 2026-12-16 | Spike must-haves |
| Product and brand pages must respect the chosen store before launch | Noah, 2026-12-16 | Today they always embed the Minneapolis rec menu |
| Noah owns site work and rollout; Adam supplies launch inputs and signs off UX | Noah, 2026-12-16 | |

Facts that shape the code (from #31, not choices): rec and med are separate Dutchie stores per location, so `dutchieStores` holds both slugs. A `null` slug falls back to the Minneapolis menu; this is a placeholder until real slugs exist.

## Proposed (not decided)

- **Nav store picker, from the spike (Noah, 2026-09-20).** A "current store" display in the nav, like Legacy Cannabis MN's. Clicking it opens a dropdown where each store offers "Shop this store" (saves the choice, opens its menu) and "More info" (opens the location page). Needs Adam's UX sign-off.
- **Remember the store in a cookie, chosen alongside the age gate (spike).** Saves returning visitors a step. Costs: more brittle, may need a cookie-consent prompt, and today we only store the age-gate cookie.
- **Proposed by Claude, unconfirmed:** check that Garden Club (AlpineIQ) covers the new store; add `LocalBusiness` schema per store.

## Open questions

- How does the chosen store reach product and brand pages? This depends on the picker and cookie decisions above.
- Do med and rec need separate shop pages, or one page with a toggle? The spike filed this as phase 2.
- SEO, left blank in the spike: URL structure, a Google Business Profile per store, `LocalBusiness` schema, canonical strategy.
- Blog, loyalty and COAs are assumed shared between stores. The spike marked each "shared?" and nobody has confirmed.
- Minnetonka license number: not recorded, and where it must appear is unknown.

## Left to do

Blocked on Adam:
- [ ] Minnetonka rec and med Dutchie store slugs → `dutchieStores` in `lib/locations.ts`.
- [ ] Phone number, final hours and parking (phone is unset today).
- [ ] License number.
- [ ] UX sign-off on the nav picker design, then on the finished build.

Noah (unblocked):
- [ ] Settle the picker and cookie design and take it to Adam.
- [ ] Build the nav store picker.
- [ ] Make product and brand pages pass the chosen store to Dutchie (`CatalogPageTemplate` → `DutchieEmbed` passes no store today).
- [ ] Check the contact page copy and any structured data for multi-location correctness.

At launch:
- [ ] Flip `status` to `"open"` once Minnetonka is live in Dutchie.
- [ ] Move this project to Completed in `docs/projects/README.md`.

## Background: spike competitor audit

Full table and screenshots in issue #24.
- **Rise:** store in the header ("pickup at") and in menu URL paths. Judged clunkier than a plain picker.
- **Green Goods:** one shared menu URL; the nav picker holds the store invisibly. Not worth the effort, since users would not care.
- **Legacy Cannabis MN:** nav picker plus a dropdown straight to each store's menu, store in the URL. Dead simple, closest to our designs.
- **Target, Walmart:** nav store picker persisted by cookie (probably); price and availability depend on store.
