# Sweetleaves — Agent Guidelines

Shared context for every AI session in this repo (Claude Code, Codex, Cursor, Copilot). `CLAUDE.md` imports this file; edit here, not there.

Sweetleaves is a cannabis dispensary marketing site (Minneapolis, with Minnetonka coming soon). Priorities: simplicity, performance, stability, SEO.

## Start Here

1. Read this file.
2. Read `docs/projects/README.md` for in-progress and completed work, then the file for any project you are touching.
3. When you finish or change a project's state, update its file in `docs/projects/` in the same PR.

Deeper architecture (rendering strategy, caching, SEO, compliance) lives in `.github/instructions/sweetleaves-instructions.instructions.md`. Treat it as the original design intent; where it disagrees with the code, the code wins.

## Core Principles

**YAGNI.** Only build what is needed right now. No speculative features, no "might be useful later" abstractions.

**Minimal JS.** Prefer server components. Reach for `"use client"` only when interactivity is required. Keep client-side state to simple `useState` — avoid reducers, context, or external state libraries unless the problem cannot be solved any other way. If you think complexity is warranted, frame the tradeoff and ask.

**Clean CSS.** Use only Tailwind classes that are actually applied. Remove unused classes immediately. Avoid inline styles.

**Self-documenting code.** Prefer small, focused functions and components with clear names over comments. A component named `ShopNowButton` needs no explanation. A 200-line component named `Nav` does.

**No tech debt accumulation.** When you touch a file, leave it cleaner than you found it. Remove dead code, unused imports, and stale comments. Do not introduce backwards-compatibility shims.

## Stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind v4. Package manager: **yarn**.
- `trailingSlash: true` — internal links end in `/` (see `locationHref` in `lib/locations.ts`).
- **WordPress (headless, WPGraphQL)** at `cms.sweetleaves.co` owns content: blog, events, brands, FAQs, certificates of analysis, deals, marquee. Fetch it through `lib/wp.ts`; per-domain helpers live beside it (`lib/blog.ts`, `lib/faq.ts`, `lib/coa.ts`, ...).
- **Dutchie** owns menu, cart, checkout, inventory. We embed it (`app/components/DutchieEmbed.tsx`, `lib/dutchie.ts`). Do not build custom commerce.
- **AlpineIQ** owns loyalty (Garden Club) and marketing analytics. Keep it isolated in `lib/analytics/alpineiq.ts`, `lib/alpineiq/wallet.ts` and `app/api/loyalty/`.
- Also wired in: Meta Pixel (`MetaPixel.tsx`) and Microsoft Clarity (`Clarity.tsx`).
- **21+ age gate** (`AgeGate.tsx`) must stay in front of all content.

## Commands

```bash
yarn dev      # dev server
yarn build    # production build; run before opening a PR
yarn lint
npx tsc --noEmit
```

There is no test suite. Adding one is a tradeoff to raise first (see Tradeoff Protocol).

## Environment Variables

Copy `.env.example` to `.env.local`. The variables the code reads:

| Variable | Purpose |
|---|---|
| `WP_GRAPHQL_ENDPOINT` | WPGraphQL endpoint |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin; `middleware.ts` redirects other hosts to it |
| `NEXT_PUBLIC_AGE_GATE_TTL_HOURS` | Age gate lifetime |
| `WP_REVALIDATE_SECONDS`, `WP_BLOG_…`, `WP_FAQ_…`, `WP_COA_REVALIDATE_SECONDS` | ISR windows; `0` disables caching |
| `NEXT_PUBLIC_ALPINEIQ_SCRIPT_SRC` | AlpineIQ tracking script |
| `ALPINEIQ_API_KEY` | Server-only, loyalty API routes |
| `NEXT_PUBLIC_GARDEN_CLUB_POPUP_TTL_MS` | Garden Club popup cadence |

`README.md` and `.env.example` are partly out of sync with this table. Never commit `.env*`.

## File Structure

```
app/
  <route>/page.tsx            # Routes: about-us, blog, brands, certificate-of-analysis,
                              # contact, events, faqs, location/[slug], loyalty (+ rewards),
                              # medical-card, products, shop-medical-cannabis,
                              # shop-recreational-cannabis
  <route>/components/         # Components used only by that route
  api/loyalty/                # AlpineIQ route handlers
  components/                 # Shared across routes (Footer, Nav, AgeGate, DutchieEmbed, ...)
    home/                     # Home-page-only sections (+ index.ts barrel)
    nav/                      # DesktopNav, MobileNav, Marquee, ProfileIcon, links.ts
  layout.tsx
  globals.css                 # Tailwind import + @theme design tokens
lib/                          # Data access and config: wp.ts, locations.ts, dutchie.ts, ...
  analytics/  alpineiq/
middleware.ts                 # Canonical-host redirect
next.config.ts                # Legacy-URL redirects from the old WordPress site
public/                       # Images and logos
docs/
  projects/                   # Living project log (see Project Docs)
  superpowers/specs|plans/    # Design specs and implementation plans
```

**Rules:**
- Page-specific components live in `app/<route>/components/`, not in `app/components/`.
- `app/components/` is for components used in more than one place.
- Group related components into a subfolder (e.g., `nav/`) when there are 3+ files.
- One component per file. File name matches the export name.
- Barrel `index.ts` files are allowed only when a folder has 3+ exports that are consistently imported together.
- Moving or renaming a route? Add a redirect in `next.config.ts`.

## Locations

Location data is centralized in `lib/locations.ts` (`locations` array, `status: "open" | "coming-soon"`, per-location Dutchie store slugs). Do not hardcode address, hours, phone or Dutchie store IDs in components — read them from there. See `docs/projects/second-location.md` for launch state.

## Component Guidelines

- Server component by default. Add `"use client"` only when the component uses hooks or browser APIs.
- Push `"use client"` as far down the tree as possible — isolate it to the smallest interactive unit.
- Props are typed with a `Props` interface defined at the top of the file.
- No default prop values via destructuring defaults for complex objects — keep it explicit.
- Extract repeated JSX into a named sub-component within the same file if it appears 2+ times and has a clear identity.
- Use `next/image` for all images, including logos. Never `<img>`.

## Tailwind Guidelines

- Design tokens live in the `@theme` block of `app/globals.css` (Tailwind v4; there is no `tailwind.config`). Use the named tokens: `dark-green`, `dark-sage`, `sage`, `ivory`, `parchment`, `almost-black`, plus `sky-blue`, `light-gold`, `orange-glow`, `dark`.
- Do not use raw hex values or arbitrary values (e.g., `bg-[#0F2D25]`) — use the named tokens.
- Keep class lists short. If a class list exceeds ~8 classes, consider extracting to a component.
- Do not use `dark:` variants unless dark mode support is confirmed for that component.
- Logo colorway: on `bg-dark-green` / `bg-dark-sage` use Ivory or White; on `bg-parchment` / `bg-ivory` use DarkGreen or DarkSage; on white use DarkGreen or Black. Files are in `public/logos-and-icons/`.

## Tradeoff Protocol

Before introducing any of the following, stop and frame the tradeoff for the user:

- A new npm dependency
- A new abstraction (shared hook, utility, HOC, context)
- A new file that only one other file uses
- Any form of state management beyond `useState`
- Test infrastructure (Jest, Playwright, etc.)

Format: "I could add X, which would give us Y, but it means Z. Worth it?"

## Project Docs

`docs/projects/` is the shared memory across sessions. It is committed, so every session and worktree sees it.

- `docs/projects/README.md` indexes projects as **In progress** or **Completed**.
- One file per project: `docs/projects/<name>.md`, with status, goal, decisions, what shipped (PR links), and what is left.
- Start a project file when work spans more than one session or PR. Skip it for one-off fixes.
- When a project finishes, move its row to Completed and keep the file as the record of why things are the way they are.
- Record decisions and non-obvious constraints. Do not restate what the code or git history already shows.
