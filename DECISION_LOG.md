# DECISION_LOG.md — RateForge

Chronological log of autonomous business, product, and technical decisions.

| Date | Area | Decision | Rationale |
|---|---|---|---|
| 2026-12-25 | Business | Selected **RateForge** (Freelance Rate, Quote & Retainer Calculator Suite) over 4 alternatives | Highest combined score (20/20): evergreen high-intent SEO, strong programmatic role pages, €0 server cost, and clear Day-1 monetization via digital product + high-bounty freelance affiliates. |
| 2026-12-25 | Market | Primary language: **English** | Global organic search demand and affiliate CPA/RPM are substantially higher in English; easiest distribution on Reddit, X, LinkedIn, and Product Hunt. |
| 2026-12-25 | Stack | **Vite + React + TypeScript + Tailwind CSS + Node Vitest/test runner** | Zero runtime bloat, instant local HMR, clean static output deployable on GitHub Pages, Cloudflare Pages, Vercel, or Netlify at €0 cost. |
| 2026-12-25 | SEO Architecture | Custom build-time static HTML generator (`scripts/prerender-meta.mjs`) + hash-free client routing (`/` + `/calculators/*` + `/privacy` + `/terms`) with SPA fallback | Every vertical landing page gets its own physical `index.html` with unique `<title>`, `<meta description>`, canonical URL, OpenGraph/Twitter tags, and JSON-LD schema—no heavy SSR server required. |
| 2026-12-25 | Monetization | Dual Day-1 model: **$19 one-time Pro Freelance Kit** + contextual affiliate stack, controlled via `src/config/monetization.ts` | Single source of truth makes swapping placeholder LemonSqueezy/Stripe/affiliate URLs a 30-second edit without touching UI code. |
| 2026-12-25 | Hosting / CI | Prepared GitHub Pages workflow (`.github/workflows/deploy.yml`) plus `vercel.json` and `netlify.toml` | No deploy CLI (`gh`, `vercel`, `wrangler`, `netlify`, `firebase`) is currently installed/authenticated on this machine; providing all three configs keeps deployment 1 minute away. |
| 2026-12-25 | Privacy | 100% client-side computation & `localStorage` persistence | Eliminates backend/auth/database costs and GDPR data-storage risks while turning privacy into a clear product differentiator. |
