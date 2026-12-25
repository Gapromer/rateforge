# CHANGELOG.md — RateForge

All notable changes to this project will be documented in this file.

## [1.0.0] — 2026-12-25
### Added
- Complete **RateForge** web application (Vite + React 19 + TypeScript + Tailwind CSS v4).
- Core pricing math engine (`src/lib/calculator.ts`) with Vitest unit tests (`4/4` passing).
- **Hourly & Day Rate Calculator** with 3-tier pricing output (`Baseline`, `Recommended`, `Premium`), gross revenue breakdown bar, quarterly tax reminder, and one-click transfer to Quote/Retainer builders.
- **Project Quote Builder** with line items, rate overrides, risk/complexity buffer, rush multipliers, discount, deposit split, and print-ready PDF/Markdown/CSV export.
- **Monthly Retainer Planner** with commitment term, discount, priority SLA premium, rollover hour cap, and annualized contract value.
- **Secondary Power Features:** Shareable URL state links, `localStorage` snapshot history with restore/delete, JSON workspace export/import, currency switcher (`USD`, `EUR`, `GBP`, `CAD`, `AUD`), Dark/Light theme toggle, and keyboard shortcuts (`1`/`2`/`3`, `T`, `?`, `Esc`).
- **Programmatic SEO & Static Prerendering:** `scripts/prerender-seo.mjs` builds 11 static routes with unique `<title>`, `<meta description>`, canonical URL, OpenGraph/Twitter cards, JSON-LD `WebApplication` schema, `sitemap.xml`, `robots.txt`, and `404.html`.
- **Day-1 Monetization & Legal:** Centralized config (`src/config/monetization.ts`), Pro Kit modal & CTA, contextual affiliate stack cards, `/privacy` and `/terms` pages.
- **Deploy Automation:** `.github/workflows/deploy.yml` (GitHub Pages), `vercel.json`, `netlify.toml`, and `HUMAN_TODO.md` instructions.
- **Marketing Assets:** Ready-to-post launch playbook in `marketing/LAUNCH_PLAYBOOK.md` (Reddit, X thread, LinkedIn, Product Hunt, 45s video script).

## [0.1.0] — 2026-12-25
### Added
- Evaluated 5 zero-budget digital business opportunities and selected **RateForge** in `BUSINESS_PLAN.md`.
- Initialized Git repository and core tracking documents.
