# CHANGELOG.md — RateForge

All notable changes to this project will be documented in this file.

## [5.0.2] — 2026-12-26
### Changed
- Migrated primary canonical URL to **`https://rateforge-theta.vercel.app/`** (Reddit accepts `vercel.app` while blacklisting `workers.dev`). Updated `vercel.json` (`trailingSlash: true`, security headers, `/embed/` `frame-ancestors *`), `og-image.png`, `llms.txt`, `security.txt`, `README.md`, and all `/marketing/` assets.

## [5.0.1] — 2026-12-26
### Fixed
- Restored `md:col-span-6` on `ClientCapacityCard` and harmonized hairline `divide-[var(--rule)]` borders across all cards and tables.

## [5.0.0] — 2026-12-26 ("Swiss Ledger" Anti-Slop Redesign)
### Changed
- **Complete visual overhaul** synthesizing principles from **Meta Astryx** (root CSS tokens & concentric radii), **Hallmark** (anti-slop audit, zero indigo/violet gradients), **21st.dev** (precision hairline range sliders, clean segmented controls & underline tabs), **Hairline** (custom pointer-reactive isometric SVG drafting figure), and **Unslop** (editorial typography, spacing & disciplined single-accent color).
- **Palette:** Warm archival paper (`#f6f5f0`) / matte drafting graphite (`#0e0e0c`) with carbon ink (`#121210`) and restrained Swiss bank-note green (`#0d6e4e` / `#38c993`) signal accent + subtle dot grid canvas.
- **Typography:** Paired **`Instrument Serif`** editorial display headlines, **`DM Sans`** UI copy, and **`JetBrains Mono`** tabular figures across all rates, formulas, and tables.
- **New signature interactive visual:** `src/components/HairlineLedgerFigure.tsx` (zero-dependency pointer-reactive isometric SVG hairline figure in the hero).
- **Updated favicon & OpenGraph card (`public/og-image.png`)** to match the Swiss Ledger palette and visually verified.
- **Purged all legacy `indigo-*` / `violet-*` / `purple-*` classes** across every component and subpage.

## [4.2.1] — 2026-12-26
### Added
- **Free Tools Hub (`src/components/FreeToolsBar.tsx`)** on the main workspace linking directly to Invoice Generator, Value-Based Pricing, Scope Creep, Late Fee, Freelance vs. Full-Time, and Italian Forfettario calculators.
### Fixed
- **Scoped `X-Frame-Options: SAMEORIGIN` away from `/embed/*`** in `public/_headers` so external sites can cleanly embed `/embed/` in an `<iframe>` without conflicting headers.

## [4.2.0] — 2026-12-26
### Fixed
- **Embed Iframe Header Fix:** Detached `X-Frame-Options: SAMEORIGIN` on `/embed/*` in `public/_headers` (`! X-Frame-Options`) so external blogs & newsletters can embed the free widget cleanly without browser blocking.
### Added
- **Overdue Invoice Late Fee Calculator (`/tools/late-fee-calculator/`)** with pro-rated interest + 3 reminder email tones (*Gentle / Firm / Final*).
- **Freelance vs. Full-Time Salary Calculator (`/tools/freelance-vs-fulltime/`)** comparing W-2 salary + bonus + benefits vs. independent freelance net take-home (**33 total prerendered SEO routes**).

## [4.1.0] — 2026-12-26
### Added
- **Client Capacity & Sales Pipeline Planner** (`src/components/ClientCapacityCard.tsx`) showing exact projects/yr, concurrent retainers needed, hybrid mix, and monthly proposal volume.
- **Scope Creep Cost Calculator (`/tools/scope-creep-calculator/`):** Quantifies unpaid extra hours, effective hourly rate drop, annual revenue leak, and includes a one-click Change-Order Email copy tool (**31 total prerendered SEO routes**).

## [4.0.0] — 2026-12-26
### Added
- **Free Freelance Invoice Generator (`/tools/invoice-generator/`):** Zero-watermark client-side invoice builder with VAT/withholding, CSV export, and A4/Letter PDF print layout.
- **Value-Based Pricing & ROI Fee Calculator (`/tools/value-pricing-calculator/`):** 3-tier outcome-based fee estimator anchored to risk-adjusted client ROI.
- **Major `/it/` Italian Forfettario Upgrade:** Extracted `src/lib/italyMath.ts`, added ATECO coefficient presets (`78%`, `67%`, `40%`, `86%`), RAL equivalent estimate, monthly tax reserve, June/November deadline reminder, Markdown export, and localized Italian VAT/Withholding card (`lang="it"`).
- **Interactive SVG Utilization Sensitivity Chart** (`src/components/UtilizationCurve.tsx`) inside `RateCalculator`.
- **Pro Kit Sample Excerpt Preview** inside `ProKitModal` to boost trust and conversion.
- **4 New Vertical SEO Pages** (`WordPress Developer`, `Motion Designer`, `Podcast Editor`, `Fractional CFO`) — **30 total prerendered routes**.
- **Performance & Security:** Added `React.lazy()` code splitting across secondary routes, skip-to-content accessibility link, `public/_headers` (strict security headers + immutable asset cache + iframe allow for `/embed/`), and `public/.well-known/security.txt`.
- **Expanded Tests:** `14/14` passing Vitest tests (`src/lib/v4.test.ts` + `invoiceMath.test.ts` + `calculator.test.ts`).

## [3.2.0] — 2026-12-26
### Added
- **Dedicated Italian Forfettario Calculator (`/it/`):** Full interactive calculator for Italy's Regime Forfettario (5%/15%, coefficiente di redditività, INPS, soglia €85.000 alert, VAT/withholding invoice calculator) to capture high-intent Italian SEO traffic without diluting the English main site.
- **Second Free Lead Magnet:** `public/downloads/rateforge-retainer-clause-cheatsheet.md` linked from the pricing guides and `llms.txt`.
- **24 Total Prerendered SEO Routes** verified with zero duplicate titles and valid `@graph` JSON-LD.

## [3.1.0] — 2026-12-26
### Added
- **Free Rate-Increase Email Generator** (`src/components/RateIncreaseEmailCard.tsx`) with Warm/Loyalty/Executive tone modes, automatic `% raise` badge, and natural upsell to the 12 negotiation scripts in the Pro Kit.
- **2026 Freelance Rate Benchmarks Table** (`src/components/RoleBenchmarksTable.tsx`) covering all 13 disciplines with direct preset links for SEO and user orientation.

## [3.0.0] — 2026-12-26
### Added
- **PWA Offline Support:** `public/manifest.webmanifest` (installable web app + quick shortcuts) and `public/sw.js` service worker registered in production.
- **Embeddable Backlink Widget:** Clean iframe-ready `/embed/` route (`src/components/EmbedCalculator.tsx`) plus copy-paste snippet card (`src/components/EmbedSnippetCard.tsx`) with dofollow attribution link.
- **Invoice VAT / Sales Tax & Withholding Calculator:** Forward (`Fee → Invoice Total`) and reverse (`Target Net → Gross Fee`) calculator (`src/components/InvoiceTaxCard.tsx`, `src/lib/invoiceMath.ts`).
- **Side-by-Side Scenario Comparison:** Automatically compares up to 3 saved rate snapshots (`src/components/ScenarioCompare.tsx`).
- **Expanded Programmatic SEO (23 routes):** Added 4 new role calculators (`AI Consultant`, `SEO Consultant`, `Shopify Developer`, `Social Media Manager`) and 2 new pricing guides (`Fixed-Price Quotes`, `Monthly Retainers`).
- **AI Search Optimization:** Added `public/llms.txt` cataloging all calculators, guides, and free resources.
- **Trailing-Slash Consistency:** Aligned all internal links, canonicals, and router updates with Cloudflare trailing slashes to avoid `307` redirects.
- **Outreach Assets & Tests:** Added `marketing/EMBED_OUTREACH_EMAILS.md` and `src/lib/invoiceMath.test.ts` (`11/11` total tests passing).

## [2.0.2] — 2026-12-26
### Changed
- Connected live Stripe Payment Link (`https://buy.stripe.com/5kQ14g2HS9LccGjfHF7AI00`) in `src/config/monetization.ts` for Day-1 monetization.

## [2.0.1] — 2026-12-26
### Changed
- Set live production URL (`https://rateforge.ts6rp4bchc.workers.dev`) in `src/config/siteData.json`, `index.html`, and `/marketing/` launch assets.
- Added `wrangler.jsonc` for Cloudflare Workers Static Assets deployment.

## [2.0.0] — 2026-12-25
### Added
- **Real Pro Freelance Kit Digital Product:** Authored all 5 editable templates + buyer README and packaged into `pro-kit/RateForge-Pro-Freelance-Kit-v1.zip` (excluded from public Git via `.gitignore` for revenue protection).
- **Free Lead Magnet:** `public/downloads/rateforge-free-quote-checklist.md` linked from the Pro Kit modal, Guide page, and footer.
- **Tax Region Quick Presets:** One-click presets for US Solo, UK Sole, EU Standard, IT Forfettario, Canada, and Australia.
- **Salary vs. Freelance Reality Check:** Highlights the 2,080-hour naive-rate gap and equivalent W-2/salaried gross income.
- **Billable Time Split Visual:** Shows annual billable client hours vs. unpaid sales/admin/learning hours.
- **3-Tier Anchor Quote Mode & Email Export:** Toggle between Single Quote and Essential/Recommended/Signature client options; one-click **Copy Email** button generates a ready-to-send proposal email.
- **Quick Preset Switcher (`⌘K` / `Ctrl+K`):** Instant search palette across all 13 calculator pages and the pricing guide.
- **Pillar SEO Guide:** New `/guides/how-to-calculate-freelance-rate` page with formulas, worked $85,000 example table, and role links.
- **4 Additional Vertical Calculator Pages:** Graphic Designer, Data Analyst, Photographer, and Virtual Assistant (now **16 total prerendered routes**).
- **Custom OpenGraph Card:** Generated & visually verified 1200×630 `public/og-image.png`.
- **Single-Source-of-Truth SEO Prerenderer:** Reads `src/config/siteData.json` and `src/config/seoPages.ts`; outputs `@graph` JSON-LD (`WebApplication`/`Article`, `FAQPage`, `BreadcrumbList`) and semantic `<noscript>` HTML fallback on every route.
- **Expanded Marketing Kit:** Added `marketing/INDIE_HACKERS_POST.md` and `marketing/SEO_BACKLINK_PLAN.md`.
- **Expanded Test Suite:** `7/7` Vitest tests covering math edge cases, anchor tiers, Markdown/CSV/Email exports, and JSON workspace import/export.

## [1.0.0] — 2026-12-25
### Added
- Complete initial RateForge MVP with 3 interactive calculators, local history, URL state sharing, PDF/MD/CSV exports, Dark/Light theme, monetization config, legal pages, CI/CD configs, and initial SEO prerendering.

## [0.1.0] — 2026-12-25
### Added
- Evaluated 5 zero-budget digital business ideas and selected RateForge in `BUSINESS_PLAN.md`.
