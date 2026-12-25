# BUSINESS_PLAN.md — RateForge

> **One-liner:** Free, privacy-first freelance rate, project quote, and retainer calculator suite that helps independent professionals price profitably in 60 seconds.

**Status:** MVP Build Initiated  
**Budget:** €0 (100% open-source & permanent free-tier stack)  
**Primary Market:** Global English-speaking freelancers, agencies & independent consultants  
**Live Domain:** Placeholder (`https://rateforge.example.com` — configurable in `src/config/site.ts`)

---

## 1. Market Research & Opportunity Evaluation (5 Ideas Evaluated)

| # | Idea | Build Speed (1–5) | SEO & Organic Potential (1–5) | Monetization Ease (1–5) | Zero-Cost Fit (1–5) | Total (/20) | Decision |
|---|---|---|---|---|---|---|---|
| 1 | **RateForge — Freelance Rate, Quote & Retainer Calculator Suite** | **5** | **5** | **5** | **5** | **20** | **SELECTED** |
| 2 | DevSchema — JSON/CSV/SQL/Zod Converter & Mock Data Studio | 4 | 4 | 2 | 5 | 15 | Discarded (saturated free incumbents, low buyer intent) |
| 3 | UTMFlow — Campaign URL Builder & QR Attribution Tool | 5 | 4 | 3 | 5 | 17 | Discarded (lower differentiation vs. Google GA4 URL builder) |
| 4 | RunwayLab — SaaS Unit Economics & Dilution Simulator | 4 | 3 | 4 | 5 | 16 | Discarded (smaller top-of-funnel search volume) |
| 5 | PixShrink — Client-Side Image Compressor & Social Crop Kit | 3 | 4 | 2 | 5 | 14 | Discarded (dominated by TinyPNG/Squoosh, high commodity pressure) |

### Why RateForge Wins
1. **Evergreen high-intent demand:** Millions of freelancers, contractors, and solo consultants search for exact pricing numbers every month (`freelance rate calculator`, `hourly to day rate`, `web developer freelance rate`, `how to price a retainer`, `project quote calculator`).
2. **Programmatic SEO leverage:** Every niche role (Web Developer, UX/UI Designer, Copywriter, Video Editor, Marketing Consultant, Fractional CFO) and pricing model (Hourly/Day Rate, Fixed-Price Project Quote, Monthly Retainer) maps naturally to a dedicated, indexable landing page with pre-loaded industry presets.
3. **Superior Day-1 monetization:** Visitors are actively thinking about money, taxes, invoices, and proposals. This creates high conversion for:
   - **Digital Product ($19 one-time):** *RateForge Pro Freelance Kit* (Proposal, SOW, Pricing Matrix & Retainer Agreement Templates — configurable LemonSqueezy/Stripe checkout URL).
   - **Contextual Affiliates:** Accounting/bookkeeping, invoicing, business banking, and time-tracking software (often $25–$100+ CPA or recurring rev-share).
4. **Zero infrastructure cost:** Every calculation, preset, history snapshot, URL share link, and CSV/JSON/printable PDF quote export runs 100% client-side in the browser.

---

## 2. Target Market & Language Choice

- **Why English?**
  - Largest addressable global search volume (~5–8× larger than single-language European markets for freelance pricing tools).
  - Significantly higher advertising RPM and SaaS affiliate CPA in US/UK/CA/AU markets.
  - Easier viral distribution across Reddit (`r/freelance`, `r/webdev`, `r/graphic_design`, `r/copywriting`), X/Twitter, Indie Hackers, and Product Hunt.
- **Primary Personas:**
  1. **New Freelancer (0–2 yrs):** Leaving a salaried job, unsure how to translate desired annual salary into a sustainable hourly/day rate that covers taxes, unpaid admin time, and benefits.
  2. **Experienced Solo Consultant (3+ yrs):** Moving from hourly billing to fixed-price project quotes and monthly retainers to escape the income ceiling.
  3. **Boutique Agency / Studio Lead:** Quickly stress-testing scope, risk buffer, rush fees, and team margin before sending client quotes.

---

## 3. Product Positioning & Core Value Proposition

**Positioning:** Unlike generic single-box salary-to-hourly calculators, **RateForge** gives freelancers a *complete pricing workspace*:
- **True Sustainable Rate Engine:** Accounts for target take-home income, effective tax rate, annual expenses, non-billable utilization ratio, vacation/sick days, and profit/risk buffer.
- **3-Tier Value Pricing Output:** Automatically computes **Baseline (Minimum Viable)**, **Recommended (Sustainable)**, and **Premium (Anchor / Rush)** rates across Hourly, Day Rate, Weekly, and Monthly formats.
- **Interactive Project Quote Builder:** Add line-item deliverables, adjust complexity/risk buffer, rush multiplier, and payment schedule (e.g., 50/50 or 40/30/30) with instant printable PDF / Markdown / JSON export.
- **Monthly Retainer Planner:** Model recurring hours, rollover policy, response-time SLA premium, and effective hourly discount vs. ad-hoc work.
- **Zero-friction Privacy:** No sign-up, no paywall blocking core math, no data leaves the user's browser.

---

## 4. Monetization Model (Day 1 Ready)

All monetization links and flags live in a single config file: `src/config/monetization.ts`.

| Revenue Stream | Offer | Price / Terms | Placement |
|---|---|---|---|
| **Core Product** | RateForge Pro Kit (Proposal, SOW, Pricing Matrix, Retainer Agreement, Rate-Increase Email Scripts) | **$19 one-time** (LemonSqueezy / Stripe placeholder) | Top banner (dismissible), Quote Builder export upgrade CTA, dedicated `/pro` section |
| **Contextual Affiliates** | Invoicing, Accounting, Time Tracking & Business Banking tools | CPA / recurring rev-share (placeholders until approved) | Non-intrusive "Recommended Freelance Stack" card after results |
| **Future v2 (Optional)** | Display ads (EthicalAds / Carbon) on high-traffic SEO guide pages | RPM-based once >10k monthly visits | Only outside core interactive workspace |

### Unit Economics & Milestones (Zero Cost)
- **Fixed Monthly Cost:** €0 (GitHub Pages / Cloudflare Pages / Vercel Hobby)
- **Break-even:** Sale #1 ($19 gross)
- **90-Day Target:** 5,000+ organic monthly sessions across 10+ indexed SEO pages, 1.5% affiliate CTR, 0.5%–1.0% Pro Kit conversion (~$500–$1,000/mo potential once indexed).

---

## 5. Distribution & Growth Plan

1. **Technical & Programmatic SEO:** Pre-rendered static HTML routes with unique metadata, canonical links, OpenGraph/Twitter cards, `sitemap.xml`, `robots.txt`, and JSON-LD (`WebApplication` + `FAQPage` schema).
2. **Community Launch:** Value-first launch posts on Reddit (`r/freelance`, `r/webdev`, `r/graphic_design`), Indie Hackers, X/Twitter, LinkedIn, and Product Hunt (ready-to-post drafts in `/marketing`).
3. **Viral Share Loop:** One-click "Copy Shareable Quote Link" encodes parameters into the URL hash/query so freelancers can share live scenarios with peers, co-founders, or clients.
4. **Retention & Return Visits:** Local calculation history (`localStorage`), import/export JSON backups, and role-specific presets encourage repeat use for every new client proposal.
