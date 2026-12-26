# RateForge — Freelance Rate, Project Quote & Retainer Calculator Suite

Live app: **https://rateforge.ts6rp4bchc.workers.dev/**

Free, 100% client-side, privacy-first pricing suite built for freelancers, independent consultants, and boutique studios. Zero signup, zero backend, €0 hosting cost.

## Features
- **Hourly & Day Rate Calculator:** Accounts for target take-home income, effective tax rate, business expenses, vacation weeks, realistic billable utilization, and profit/risk buffer — outputting **Baseline**, **Recommended**, and **Premium** tiers plus Salary vs. Freelance 2,080h reality check.
- **Tax Region Quick Presets:** US Solo, UK Sole, EU Standard, IT Forfettario, Canada, Australia.
- **Fixed-Price Project Quote Builder:** Line items, rate overrides, risk buffer, rush multipliers (`1×`/`1.25×`/`1.5×`), deposit splits, **3-Tier Anchor Options** (Essential / Recommended / Signature), one-click **Copy Client Email**, and printable PDF / Markdown / CSV export.
- **Monthly Retainer Planner:** Recurring hours, commitment discount, priority SLA premium, rollover cap, and annualized contract value.
- **Invoice VAT / Sales Tax & Withholding Tool:** Forward (`Fee → Invoice Total`) and reverse (`Target Net → Gross Fee`) breakdown.
- **Free Rate-Increase Email Generator:** Warm / Retainer Offer / Executive tone presets.
- **2026 Freelance Rate Benchmarks Table:** 13 discipline presets across dev, design, copy, AI, SEO, Shopify, video, photo, data, marketing, social, and VA.
- **Italian Regime Forfettario Calculator (`/it/`):** INPS, 5%/15% imposta sostitutiva, coefficiente di redditività, and €85k threshold alert.
- **Power Utilities:** Side-by-side Scenario Comparison, `localStorage` snapshot history, JSON export/import, URL-shareable state, Dark/Light mode, keyboard shortcuts (`⌘K`, `1`/`2`/`3`, `T`, `?`), PWA offline support, and **embeddable iframe widget (`/embed/`)**.

## Architecture & SEO
- **Stack:** Vite 6 + React 19 + TypeScript + Tailwind CSS v4 + Vitest
- **Static SEO Prerenderer:** `scripts/prerender-seo.mjs` reads `src/config/siteData.json` and `src/config/seoPages.ts` to emit **33 static HTML routes** with unique `<title>`, meta descriptions, canonical trailing-slash URLs, OpenGraph PNG (`public/og-image.png`), `@graph` JSON-LD (`WebApplication`/`Article`, `FAQPage`, `BreadcrumbList`), `<noscript>` fallback, `sitemap.xml`, `robots.txt`, and `llms.txt`.
- **Hosting:** Cloudflare Workers Static Assets (`wrangler.jsonc`), plus ready configs for GitHub Pages (`.github/workflows/deploy.yml`), Vercel (`vercel.json`), and Netlify (`netlify.toml`).

## Local Development & Verification
```bash
npm install
npm run dev       # Local dev server
npm test          # Vitest unit & SEO integrity tests
npm run build     # Type-check + Vite build + 24-route SEO prerender
```

## License & Notes
Tax and pricing calculators provide informational planning estimates only, not financial, tax, or legal advice.
