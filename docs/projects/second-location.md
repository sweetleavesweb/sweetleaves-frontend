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
- Location pages output `Store` structured data (JSON-LD: name, address, phone, hours) for open stores only, so Minnetonka gets it when `status` flips to `"open"` (`LocationStructuredData`).

## Decided

| Decision | Who, when | Why |
|---|---|---|
| Separate location pages (`/location/[slug]`) | Noah, 2026-09-20 (spike) | SEO, and a place for per-store info |
| Launch-ready definition above | Noah, 2026-12-16 | Spike must-haves |
| Product and brand pages must respect the chosen store before launch | Noah, 2026-12-16 | Today they always embed the Minneapolis rec menu |
| Noah owns site work and rollout; Adam supplies launch inputs and signs off UX | Noah, 2026-12-16 | |
| The picker saves the chosen store in the browser, and `DutchieEmbed` reads it client-side and passes it to Dutchie. With no saved store, product and brand pages load Dutchie's multi-store embed with no store preselected | Noah, 2026-12-16 (Claude's proposal) | `DutchieEmbed` already sets Dutchie's params in the browser, so the store fits there. |
| Don't ask for the store at the age gate | Noah, 2026-12-16 (Claude's proposal) | It adds a step for every visitor, most of whom only want Minneapolis |
| Keep separate med and rec shop pages; a toggle stays phase 2 | Noah, 2026-12-16 (Claude's proposal) | Both pages already take a per-store slug via `storeMenuHref` |
| Add store structured data to location pages | Noah, 2026-12-16 (Claude's proposal) | Helps Google show the right address, phone and hours for each store |
| Blog, loyalty (Garden Club) and COAs are shared between stores | Noah, 2026-12-16 | COAs are per product batch, not per store; AlpineIQ already tags each order with its store |

Facts that shape the code (from #31, not choices): rec and med are separate Dutchie stores per location, so `dutchieStores` holds both slugs. A `null` slug falls back to the Minneapolis menu; this is a placeholder until real slugs exist.

## Proposed (not decided)

- **Nav store picker, from the spike (Noah, 2026-09-20).** A "current store" display in the nav, like Legacy Cannabis MN's. Clicking it opens a dropdown where each store offers "Shop this store" (saves the choice, opens its menu) and "More info" (opens the location page). Needs Adam's UX sign-off.
- **Proposed by Claude, unconfirmed:** store the license number per store in `lib/locations.ts` and show it on each location page, plus every store's number in the footer. Depends on the license answers below.

## Open questions

- How does Dutchie's multi-store embed behave with no store preselected (its own store chooser, or a default store)? Check before building.
- SEO: URL structure (`/location/[slug]/`) and canonicals (shop pages drop the `dtche` param; location pages point to themselves) are already in place. Structured data shipped (see Shipped).
- **License number, for Noah's meeting with Adam on Saturday, 2026-12-19.** See the license research below.
  - Is Minnetonka under a separate license? `MICRO-L24-000257` is a microbusiness license, which allows one retail location.
  - What is Minnetonka's license number?
  - Must the site show license numbers, and where (footer, each location page)? No Minnesota rule requiring it was found.

## Left to do

Blocked on Adam:
- [ ] Minnetonka rec and med Dutchie store slugs → `dutchieStores` in `lib/locations.ts`.
- [ ] Phone number, final hours and parking (phone is unset today).
- [ ] License number for Minnetonka, and whether the site must show it (Saturday meeting; see Open questions).
- [ ] Create a Google Business Profile for Minnetonka (decided by Noah, 2026-12-16).
- [ ] Confirm Minnetonka purchases earn Garden Club points in the same AlpineIQ account as Minneapolis.
- [ ] UX sign-off on the nav picker design, then on the finished build.

Noah (unblocked):
- [ ] Take the picker design to Adam.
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

## Background: consent research for the saved store

Claude, 2026-12-16, at Noah's request. Finding: remembering the chosen store needs **no consent prompt**. Not legal advice.
- No US federal law and no Minnesota law requires a cookie banner. Minnesota's privacy law, the Minnesota Consumer Data Privacy Act ([Minn. Stat. 325M.10–.21](https://www.revisor.mn.gov/statutes/2025/2025-10-19%2013:03:40+00:00/cite/325M.11/pdf), in effect since 2025-07-31), works on opt-out for sale, targeted advertising and profiling. It requires opt-in consent only for sensitive data ([White & Case summary](https://www.whitecase.com/insight-alert/minnesota-enacts-comprehensive-consumer-data-privacy-law)).
- A store the visitor picks is not sensitive data. The Act's "specific geolocation data" means coordinates read from the device by technology such as GPS, not a choice the visitor makes ([§ 325M.11](https://www.revisor.mn.gov/statutes/2025/2025-10-19%2013:03:40+00:00/cite/325M.11/pdf)).
- Compliance guides put preference cookies that deliver a requested service in the functional category, which US state laws leave outside consent ([National Law Review](https://natlawreview.com/article/us-website-compliance-cookies-and-tracking-technologies-two-complementary-workflows), [Wilson Elser](https://www.wilsonelser.com/publications/u-s-website-compliance-for-cookies-and-tracking-technologies-two-complementary-workflows)).
- The Act may not apply to us at all. It covers businesses handling data of 100,000+ Minnesota consumers a year (or 25,000+ with a quarter of revenue from selling data), and it exempts small businesses as the SBA defines them ([Baker Donelson guide](https://www.bakerdonelson.com/consumer-data-privacy-law-guide-minnesota)).
- What keeps it that way: store only the store slug, in the visitor's own browser (`localStorage`), never sent to our server or tied to an identity. Dutchie already receives the store as `dtche[location]` from the shop buttons, so nothing new is shared.
- Out of scope here: Meta Pixel and Clarity are tracking tools and fall under the Act's opt-out rules. That question belongs to the privacy policy project.

## Background: license research

Claude, 2026-12-16. Inputs for Adam; nothing here is legal advice.
- The footer shows one license on every page: `MICRO-L24-000257`, a microbusiness license.
- A microbusiness with a retail endorsement may run **one** retail location ([Minn. Stat. § 342.28 (2023)](https://revisor.mn.gov/statutes/2023/cite/342.28/pdf); [OCM local government guide](https://mn.gov/ocm/assets/OCM_Local_Government_Guide_5.0_2026_tcm1202-627967.pdf)). A mezzobusiness may run up to three and a retailer up to five ([§ 342.32](https://www.revisor.mn.gov/statutes/2025/cite/342.32/subd/342.32.1)). So Minnetonka likely sits under a different license or licensee than the footer number. Check against the current statute text.
- OCM lists every license with its number, type and retail site address ([public licensing data](https://mn.gov/ocm/public-licensing-data/index.jsp)). Retailer numbers start `DIS-`.
- No Minnesota source found says a license number must appear on a website. The advertising statute ([§ 342.64](https://www.revisor.mn.gov/statutes/2024/cite/342.64/pdf)) requires an OCM warning on ads, bans web pop-up ads and requires 21+ verification for direct advertising. License numbers are required on product labels ([OCM packaging and labeling](https://mn.gov/ocm/businesses/resources/packaging-and-labeling.jsp)).
- For comparison, California requires the licensee's license number on all advertising, websites included ([Cal. Bus. & Prof. Code § 26151](https://law.justia.com/codes/california/code-bpc/division-10/chapter-15/section-26151)).
- Not done: how other multi-location stores show license numbers. RISE, Legacy Cannabis MN and Sweet Flower refused automated and browser connections, and greengoods.com redirected to an unrelated site. Someone needs to check these by hand.
