# DECISION_LOG.md — RateForge

Chronological log of autonomous business, product, and technical decisions.

| Date | Area | Decision | Rationale |
|---|---|---|---|
| 2026-12-25 | Business | Selected **RateForge** (Freelance Rate, Quote & Retainer Calculator Suite) over 4 alternatives | Highest combined score (20/20): evergreen high-intent SEO, strong programmatic role pages, €0 server cost, and clear Day-1 monetization via digital product + high-bounty freelance affiliates. |
| 2026-12-25 | Market | Primary language: **English** | Global organic search demand and affiliate CPA/RPM are substantially higher in English; easiest distribution on Reddit, X, LinkedIn, and Product Hunt. |
| 2026-12-25 | Stack | **Vite + React + TypeScript + Tailwind CSS + Vitest** | Zero runtime bloat, instant local HMR, 0 production vulnerabilities, clean static output deployable on GitHub Pages, Cloudflare Pages, Vercel, or Netlify at €0 cost. |
| 2026-12-25 | SEO Architecture | Single source of truth (`src/config/siteData.json` + `src/config/seoPages.ts`) consumed by `scripts/prerender-seo.mjs` | Zero duplication across 16 prerendered static routes, each with unique metadata, `og:image`, `@graph` JSON-LD (`WebApplication`/`Article`, `FAQPage`, `BreadcrumbList`), and `<noscript>` SEO HTML fallback. |
| 2026-12-25 | Digital Product Security | Created real **Pro Freelance Kit** archive (`pro-kit/RateForge-Pro-Freelance-Kit-v1.zip`) and added `pro-kit/` to `.gitignore` | Keeps the paid $19 bundle ready for immediate upload to LemonSqueezy/Stripe without accidentally exposing paid files on a public GitHub Pages repo. |
| 2026-12-25 | Conversion & UX | Added Tax-Region Quick Presets, Salary vs. Freelance 2,080h trap alert, 3-Tier Anchor Quote toggle, Copy Client Email, `Cmd/Ctrl+K` Role Preset Switcher, and free Quote Checklist lead magnet | Directly increases user "aha moment," proposal close rates, shareability, and Pro Kit conversion without paywalling core tools. |
| 2026-12-25 | Social Preview | Generated bespoke 1200×630 PNG OpenGraph card (`public/og-image.png`) via Pillow and verified visually | Ensures rich previews on X, LinkedIn, Reddit, Slack, and Product Hunt immediately upon launch. |
| 2026-12-26 | Growth & Backlinks | Shipped v3.0–v3.2: PWA offline support, `/embed/` iframe widget, VAT/withholding invoice tool, Scenario Comparison, Rate-Increase Email Generator, 2026 Benchmarks Table, `/it/` Italian Forfettario page, `llms.txt`, and 24 trailing-slash SEO routes | Maximizes organic SEO surface (EN + IT + AI search), retention, and passive dofollow backlink acquisition at €0 cost. |
