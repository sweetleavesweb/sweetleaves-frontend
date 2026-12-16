# Second location (Minnetonka)

**Status:** In progress — site support shipped; waiting on launch.

## Goal

Open a second Sweetleaves store at 12970 Wayzata Blvd, Minnetonka, MN 55305 (off I-394 and Plymouth Road, across from Ridgedale Center) alongside North Loop Minneapolis (905 N Washington Ave).

## Shipped

- Location data centralized in `lib/locations.ts` (address, hours, parking, copy, Dutchie store slugs, map links), replacing hardcoded single-location data.
- `/location/[slug]` pages with a pre-launch banner and `comingSoonCopy` while `status` is `"coming-soon"` (#31).
- Shop buttons pass `?dtche[location]=<store slug>` so the Dutchie menu preselects the right store (`storeMenuHref`).
- Legacy WordPress location URLs redirect to the new pages in `next.config.ts`.

## Decisions

- Rec and med are separate Dutchie stores per location, so `dutchieStores` holds both slugs.
- A location with `null` Dutchie slugs falls back to the Minneapolis menu. This is a placeholder, not a design: set real slugs before launch.

## Spike findings

Source: [issue #24, "[SPIKE] Multi-location plan"](https://github.com/sweetleavesweb/sweetleaves-frontend/issues/24). Competitor screenshots are in the issue.

**Competitor audit (Minnesota cannabis and big retail).**
- Rise: location in the header ("pickup at"), store ID in menu URL paths. Nothing shared between locations. Judged clunkier than a plain picker.
- Green Goods: shared `/shop-minnesota/...` URL with the store held invisibly in the nav picker. Fancy, but not worth the effort since users would not care.
- Legacy Cannabis MN: nav location picker plus a locations dropdown that goes straight to that location's menu, with the store in the URL path. Dead simple, closest to our designs.
- Target and Walmart: store picker in the nav, persisted by cookie (probably). Price and availability depend on store.

**Recommended approach (from the spike).**
1. Dedicated location pages, mainly for SEO. This is built.
2. A simple "current store" display in the nav, like Legacy's. Clicking it opens a dropdown where each store offers "Shop this store" (saves the choice and links to its menu) and "More info" (links to the location page).
3. Remember the chosen store in a cookie. The spike floated asking for the store alongside the age gate, so returning visitors never pick again.

**Must-have for launch (spike's list):** location pages, a nav control to change location, and menus filtered by location.

**Status against the spike.**
- Done: location pages, and menus that preselect a store through Dutchie's `dtche[location]` URL param (`lib/dutchie.ts`, `storeMenuHref`). That answers the spike's open question on how Dutchie iframes take location params.
- Not built: the nav store picker, the persisted store choice, and store selection in the age gate. Cookie cost is unresolved: more brittle, may need a consent prompt, and we only store the age-gate cookie today.

**Per-location content map.** Store pages (hours, address, image) and Dutchie menus are per-location. Blog, loyalty and COAs were assumed shared ("shared?" in the spike, not confirmed).

**Open questions carried over.**
- Do med and rec need separate shop pages, or one page with a med/rec toggle? The spike filed the merge as phase 2.
- SEO items were left blank: URL structure, a Google Business Profile per store, `LocalBusiness` schema per store, canonical strategy.

## Left to do (launch)

- [ ] Get Minnetonka's rec and med Dutchie store slugs and set `dutchieStores` in `lib/locations.ts`.
- [ ] Confirm phone number, final hours and parking details (phone is currently unset).
- [ ] Flip `status` to `"open"` in `lib/locations.ts` once the store is live in Dutchie.
- [ ] Confirm the Garden Club (AlpineIQ) setup covers the new store.
- [ ] Decide on the nav store picker and persisted store choice (see Spike findings).
- [ ] Add `LocalBusiness` schema per store and settle the SEO items above.
- [ ] Check the contact page copy and any structured data for multi-location correctness.
- [ ] Move this project to Completed in `docs/projects/README.md`.

## Open questions

- Second-location license number is not recorded anywhere yet.
