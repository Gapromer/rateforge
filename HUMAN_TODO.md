# HUMAN_TODO.md — Required Human Actions

Everything that can be built, tested, and prepared autonomously at €0 cost is already done. Complete the checklist below to take **RateForge** live and start collecting revenue.

## 1. Publish Live in 1 Minute (Choose One Free Platform)

No deploy CLIs (`gh`, `vercel`, `wrangler`, `netlify`, `firebase`) were installed in the local environment. Pick any permanent free tier:

### Option A — GitHub Pages (Already configured via `.github/workflows/deploy.yml`)
1. Create a public GitHub repo named `rateforge` (or update `base` in `vite.config.ts` if using a different repo name).
2. Run:
   ```bash
   cd /Users/tonyditria/Desktop/zero-budget-startup
   git remote add origin https://github.com/<YOUR_USERNAME>/rateforge.git
   git push -u origin main
   ```
3. In GitHub: **Settings → Pages → Source: GitHub Actions**.

### Option B — Cloudflare Pages (Recommended for custom domain + global edge speed)
1. Push the repo to GitHub.
2. Connect the repo in Cloudflare Pages with:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`

### Option C — Vercel Hobby / Netlify Free
- Both `vercel.json` and `netlify.toml` are already included. Just run `npx vercel --prod` or import the GitHub repo in the dashboard.

## 2. Update Real Site Domain & Branding
Edit `src/config/site.ts`:
- Replace `siteUrl` (`https://rateforge.example.com`) with your real live URL.
- Replace `contactEmail` (`hello@rateforge.example.com`) and `operatorName` (`[YOUR NAME / COMPANY]`).
- Re-run `npm run build` so `sitemap.xml`, `robots.txt`, canonical tags, and JSON-LD regenerate automatically.

## 3. Connect Real Monetization Links (Day-1 Revenue)
Edit `src/config/monetization.ts`:
1. **Digital Product ($19 one-time):** Create a free account on **LemonSqueezy** or **Stripe Payment Links**, upload the *RateForge Pro Freelance Kit* zip/Notion template, and paste the real checkout URL into `proKit.checkoutUrl`.
2. **Contextual Affiliates:** Sign up for affiliate programs (e.g., invoicing, bookkeeping, time tracking, business banking) and replace the placeholder URLs in `affiliateStack`.

## 4. Legal Details
Review and replace bracketed placeholders (`[YOUR NAME / ENTITY]`, `[COUNTRY / JURISDICTION]`, `[CONTACT EMAIL]`) in:
- `src/pages/LegalPage.tsx` (powers `/privacy` and `/terms`).

## 5. SEO & Distribution (After Going Live)
1. Verify your domain in **Google Search Console** and submit `https://<YOUR_DOMAIN>/sitemap.xml`.
2. Optional privacy-friendly analytics: add a free-tier snippet (e.g., Cloudflare Web Analytics or Plausible/Umami self-hosted) in `index.html`.
3. Post the ready-made launch drafts from `/marketing/` to Reddit, X, LinkedIn, and Product Hunt.
