# Sweetleaves — Agent Guidelines

**Owner:** Noah Calvo · **Last updated:** 2026-12-16

Shared context for every AI session in this repo (Claude Code, Codex, Cursor, Copilot). `CLAUDE.md` imports this file; edit here, not there.

Sweetleaves is a cannabis dispensary's website and online store (Minneapolis, with Minnetonka coming soon). Priorities: a direct path into the shop, simplicity, performance, stability, SEO.

## Start Here

1. Read this file.
2. Read `docs/projects/README.md` for in-progress and completed work, then the file for any project you are touching.
3. When you finish or change a project's state, update its file in `docs/projects/` in the same PR.

## Working With the Human

- **Ask when anything is unclear.** If the request, the code or these docs leave something open, ask before acting. Do not fill gaps with guesses.
- **Non-trivial decisions need human input.** Anything that changes behavior, content, scope or architecture, or that a reviewer could reasonably disagree with: propose it with your reasoning and wait for an answer. Mechanical work (matching code, fixing typos, following a rule stated here) needs no sign-off.
- **Record who decided.** When a decision lands in `docs/projects/`, note who made it and when. Mark anything you inferred or proposed as yours, not as decided.
- **Explain proposals in plain terms.** Say what it does and what the user or business gets, not just its technical name ("structured data that tells Google each store's address and hours", not "`LocalBusiness` schema").
- **Check claims before they become rationale.** Rendering claims (static vs. per-request): check the route table `yarn build` prints. Performance claims: Lighthouse. Behavior claims: the dev server or the vendor's docs. If you can't check, say it's unverified.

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
- Also wired in: Meta Pixel (`MetaPixel.tsx`) and Microsoft Clarity (`Clarity.tsx`), production only. Meta restricts the pixel for cannabis: events carry only the bare domain, so page-level and URL-based tracking don't work, and code can't fix it (#36).
- Analytics scripts load deferred and never block rendering.

## Compliance and Performance

- **21+ age gate** (`AgeGate.tsx`) stays in front of all content. No cannabis content may be visible before consent.
- Store no PII beyond what Dutchie and AlpineIQ already handle.
- Targets for key pages on mobile: LCP under 2.5s, minimal CLS. Nothing measures these automatically; check Lighthouse when changing heavy pages.

## Commands

```bash
yarn dev      # dev server
yarn build    # production build; run before opening a PR
yarn lint
npx tsc --noEmit
```

There is no test suite. Adding one is a tradeoff to raise first (see Tradeoff Protocol).

## Verifying Work

- Every session has a goal: the request that started it, or the Goal of the project it works on. Before reporting done, show the goal is met in the running app (dev server or Vercel preview), not only that the code builds.
- Hand the evidence back to whoever started the session, in a draft PR:
  - A GIF of the feature working, recorded with Claude in Chrome and uploaded to the PR through Claude in Chrome on the PR page.
  - One line per goal: what was checked and how.
  - What could not be checked, said plainly.
- If the GIF can't be uploaded to the PR (GitHub isn't signed in in Chrome), send it to the session's conversation instead and say so in the PR. If Claude in Chrome isn't connected at all, send screenshots from the built-in browser to the conversation. Never commit recordings to the repo.
- Work with nothing to see (docs, config) needs no recording; say so in the PR.

## Environment Variables

`.env.example` lists every variable the code reads, with comments. Copy it to `.env.local`. Never commit `.env*`.

## File Structure

```
app/
  <route>/page.tsx            # One folder per route; list app/ for the current set
  <route>/components/         # Components used only by that route
  api/loyalty/                # AlpineIQ route handlers
  components/                 # Shared across routes (Footer, Nav, AgeGate, DutchieEmbed, ...)
    home/                     # Home-page-only sections (+ index.ts barrel)
    nav/                      # Navbar pieces
  layout.tsx
  globals.css                 # Tailwind import + @theme design tokens
lib/                          # Data access and config: wp.ts, locations.ts, dutchie.ts, ...
  analytics/  alpineiq/
middleware.ts                 # Canonical-host redirect
next.config.ts                # Legacy-URL redirects from the old WordPress site
public/                       # Images and logos
docs/
  projects/                   # Living project log (see Project Docs)
  superpowers/specs|plans/    # Temporary specs and plans (see Project Docs)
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
- One file per project: `docs/projects/<name>.md`. Start it with a header block, then the sections below:

  ```
  **Owner:** <who owns the work> · **Status:** <in progress | blocked | done> · **Last updated:** YYYY-MM-DD
  **Sources:** <issues, PRs, specs>
  ```

  Sections:
  - **Goal**, with what success means.
  - **Shipped.**
  - **Decided**, with who and when. State the current reason only; a retracted argument belongs in git history, not the doc.
  - **Proposed.**
  - **Open questions:** only things a named person must answer or decide. Say who. Delete a question when it's answered and record the answer under Decided or Shipped; don't leave a restated status behind. A check you can run yourself is a task: put it in Left to do.
  - **Left to do.** Mark items blocked on someone outside the repo.
- Start a project file when work spans more than one session or PR. Skip it for one-off fixes.
- When a project finishes, move its row to Completed and keep the file as the record of why things are the way they are.
- Record decisions and non-obvious constraints. Do not restate what the code or git history already shows.
- Keep a project file to its goal. Research that changes nothing gets no section: delete the question it answered. A finding that belongs to another project goes in that project's file or is left out.
- Specs and plans in `docs/superpowers/` are temporary. Commit them while the work is underway; when it ships, move anything worth keeping into the project's file here and delete them in the same PR.
