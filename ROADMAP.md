# ROADMAP.md — RateForge

## Phase 1: Research & Validation
- [x] Evaluate 5 zero-budget digital business opportunities
- [x] Select **RateForge** (Freelance Rate, Quote & Retainer Calculator Suite)
- [x] Document positioning, target market, English rationale & monetization in `BUSINESS_PLAN.md`

## Phase 2: Architecture & Setup
- [x] Initialize Git repository in `/Users/tonyditria/Desktop/zero-budget-startup`
- [x] Create tracking docs (`ROADMAP.md`, `DECISION_LOG.md`, `HUMAN_TODO.md`, `CHANGELOG.md`)
- [x] Scaffold Vite + React 19 + TypeScript + Tailwind CSS v4 project
- [x] Set up centralized config files (`src/config/site.ts`, `src/config/monetization.ts`)

## Phase 3: MVP (Core Product)
- [x] Build pure TypeScript pricing math engine (`src/lib/calculator.ts`) with Vitest unit tests
- [x] Build responsive layout with Dark/Light mode, header navigation, and keyboard accessibility
- [x] Implement **Hourly & Day Rate Calculator** (tax, expenses, billable utilization, vacation, profit buffer, 3-tier pricing cards, breakdown chart)
- [x] Implement **Project Quote Builder** (line items, complexity/rush buffer, payment milestones, printable quote preview)
- [x] Implement **Monthly Retainer Planner** (hours, SLA tier, retainer discount, effective rate & annual value)
- [x] Implement legal pages (`/privacy`, `/terms`) with clear placeholders
- [x] Implement Day-1 monetization hooks (Pro Kit modal/CTA + contextual affiliate stack cards, configured via `src/config/monetization.ts`)
- [x] Add technical SEO foundations (`sitemap.xml`, `robots.txt`, JSON-LD, OG/Twitter tags, dynamic document titles)

## Phase 4: Testing & Deploy
- [x] Run unit tests (`npm test`), type-check (`tsc --noEmit`), and production build (`npm run build`)
- [x] Run static route pre-renderer so every SEO landing page ships real HTML metadata & JSON-LD
- [x] Verify deploy CLIs (`gh`, `vercel`, `wrangler`, `netlify`, `firebase` — none installed locally)
- [x] Add `.github/workflows/deploy.yml` for GitHub Pages + `vercel.json` & `netlify.toml`
- [x] Document 1-minute live deploy instructions in `HUMAN_TODO.md`

## Phase 5: Optimization & Growth Loops (v1.0 Complete)
- [x] High-value secondary features:
  - [x] Shareable state via URL query parameters (one-click copy link)
  - [x] Local calculation history (`localStorage`) with restore & delete
  - [x] Export to Markdown, JSON, CSV, and printable PDF quote view
  - [x] Import saved JSON workspace backup
  - [x] Industry role presets + keyboard shortcuts (`1`/`2`/`3`, `T`, `?`, `Esc`)
- [x] Programmatic SEO landing pages (8 vertical/use-case routes with unique metadata, pre-loaded presets, and FAQs):
  - `/calculators/web-developer-rate`
  - `/calculators/ux-designer-rate`
  - `/calculators/copywriter-rate`
  - `/calculators/video-editor-rate`
  - `/calculators/marketing-consultant-rate`
  - `/calculators/project-quote`
  - `/calculators/retainer-pricing`
  - `/calculators/day-rate-converter`
- [x] Ready-to-post marketing assets in `/marketing/LAUNCH_PLAYBOOK.md` (Reddit, X thread, LinkedIn, Product Hunt, short video script)
- [x] Final verification passed (build: 991ms, gzip bundle ~98 kB JS + 7.5 kB CSS)

## Next Human-Led Steps (See `HUMAN_TODO.md`)
- [ ] Push to GitHub and enable Pages / connect Cloudflare Pages, Vercel, or Netlify
- [ ] Swap placeholder domain & LemonSqueezy/Stripe/affiliate URLs
- [ ] Submit `sitemap.xml` to Google Search Console and publish launch posts
