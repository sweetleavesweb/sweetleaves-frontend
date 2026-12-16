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

## Left to do (launch)

- [ ] Get Minnetonka's rec and med Dutchie store slugs and set `dutchieStores` in `lib/locations.ts`.
- [ ] Confirm phone number, final hours and parking details (phone is currently unset).
- [ ] Flip `status` to `"open"` in `lib/locations.ts` once the store is live in Dutchie.
- [ ] Confirm the Garden Club (AlpineIQ) setup covers the new store.
- [ ] Check the contact page copy and any structured data for multi-location correctness.
- [ ] Move this project to Completed in `docs/projects/README.md`.

## Open questions

- Second-location license number is not recorded anywhere yet.
