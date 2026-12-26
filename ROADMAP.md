# ROADMAP.md — RateForge

## Phase 1: Research & Validation
- [x] Evaluate 5 zero-budget digital business opportunities
- [x] Select **RateForge** (Freelance Rate, Quote & Retainer Calculator Suite)
- [x] Document positioning, target market, English rationale & monetization in `BUSINESS_PLAN.md`

## Phase 2: Architecture & Setup
- [x] Initialize Git repository in `/Users/tonyditria/Desktop/zero-budget-startup`
- [x] Scaffold Vite + React 19 + TypeScript + Tailwind CSS v4 + Vitest
- [x] Centralize config (`src/config/siteData.json`, `src/config/site.ts`, `src/config/monetization.ts`)

## Phase 3: MVP (Core Product)
- [x] Pure TypeScript pricing math engine (`src/lib/calculator.ts`)
- [x] Dark/Light mode, mobile-first layout, keyboard accessibility, `role="tablist"` ARIA support
- [x] Hourly & Day Rate Calculator, Project Quote Builder, Monthly Retainer Planner
- [x] Legal pages (`/privacy`, `/terms`) and Day-1 monetization hooks

## Phase 4: Testing & Deploy Prep
- [x] Unit test suite (`7/7` tests passing — math, anchors, exports, JSON round-trip)
- [x] `npm audit --omit=dev` verified (`0` vulnerabilities)
- [x] Production build & automated SEO integrity audit (`16/16` unique prerendered routes)
- [x] Live HTTP smoke test via `vite preview` (`200 OK` on all tested pages, sitemap, OG PNG, download)
- [x] CI/CD configs (`.github/workflows/deploy.yml`, `vercel.json`, `netlify.toml`)

## Phase 5: v2.0 Growth, Product & Conversion Upgrades
- [x] Actual downloadable Pro Kit bundle built & zipped (`pro-kit/RateForge-Pro-Freelance-Kit-v1.zip`, gitignored)
- [x] Free lead-magnet download (`public/downloads/rateforge-free-quote-checklist.md`)
- [x] Tax Region Quick Presets (`US Solo`, `UK Sole`, `EU Standard`, `IT Forfettario`, `Canada`, `Australia`)
- [x] Salary vs. Freelance 2,080h Reality Check alert + Billable vs. Non-Billable time bar
- [x] 3-Tier Anchor Quote toggle (`Essential` / `Recommended` / `Signature`) + one-click **Copy Client Email**
- [x] `Cmd/Ctrl+K` quick role preset switcher (`CommandPaletteModal.tsx`)
- [x] Expanded programmatic SEO to **16 prerendered routes** including Pillar Guide (`/guides/how-to-calculate-freelance-rate`) and 4 new role pages (Graphic Designer, Data Analyst, Photographer, Virtual Assistant)
- [x] Single-source-of-truth SEO prerenderer with `FAQPage` + `BreadcrumbList` JSON-LD & `<noscript>` HTML fallback
- [x] Custom 1200×630 OpenGraph preview card (`public/og-image.png`), visually verified
- [x] Full marketing kit (`LAUNCH_PLAYBOOK.md`, `INDIE_HACKERS_POST.md`, `SEO_BACKLINK_PLAN.md`)

## Phase 6: v3.0 Growth, Retention & Backlink Engine (Complete)
- [x] PWA offline-first support (`public/manifest.webmanifest` + `public/sw.js`)
- [x] Embeddable calculator widget (`/embed/`) + HTML snippet copy card for backlink generation
- [x] Invoice VAT / Sales Tax & Withholding calculator (forward + reverse gross-up)
- [x] Side-by-side Scenario Comparison matrix (up to 3 saved snapshots)
- [x] Expanded programmatic SEO to **23 prerendered routes** (+4 vertical calculators, +2 pricing guides, +`/embed/`)
- [x] Added `public/llms.txt` for AI search / answer-engine discoverability
- [x] Backlink outreach email pack (`marketing/EMBED_OUTREACH_EMAILS.md`)
- [x] Trailing-slash alignment across internal links, canonicals, and `sitemap.xml`

## Remaining Human-Only Actions (See `HUMAN_TODO.md`)
- [ ] Push to GitHub & connect hosting (1 minute)
- [ ] Update live domain in `src/config/siteData.json`
- [ ] Upload `pro-kit/RateForge-Pro-Freelance-Kit-v1.zip` to LemonSqueezy/Stripe & swap URLs in `src/config/monetization.ts`
- [ ] Submit `sitemap.xml` to Google Search Console & publish launch posts
