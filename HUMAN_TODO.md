# HUMAN_TODO.md — Required Human Actions

Everything that can be built, packaged, tested, and verified autonomously at €0 cost is complete (`v2.0.0`). Only account-owned actions remain:

## 1. Publish Live in 1 Minute (Choose One Free Platform)

### Option A — GitHub Pages (Already configured via `.github/workflows/deploy.yml`)
1. Create a public GitHub repo named `rateforge` (or adjust `base` in `vite.config.ts` if using a project subpath).
2. Run:
   ```bash
   cd /Users/tonyditria/Desktop/zero-budget-startup
   git remote add origin https://github.com/<YOUR_USERNAME>/rateforge.git
   git push -u origin main
   ```
3. In GitHub: **Settings → Pages → Source: GitHub Actions**.

### Option B — Cloudflare Pages (Recommended for custom domain + edge speed)
1. Push the repo to GitHub and connect it in Cloudflare Pages.
2. Build command: `npm run build` · Output directory: `dist`.

### Option C — Vercel Hobby / Netlify Free
- `vercel.json` and `netlify.toml` are already configured. Just import the repo or run `npx vercel --prod`.

## 2. Update Real Domain & Branding (Single File!)
Edit **`src/config/siteData.json`** (automatically feeds app, canonical tags, `og:image`, `sitemap.xml`, `robots.txt`, and JSON-LD):
- `siteUrl` → your real live URL
- `contactEmail` → your real support email
- `operatorName` & `jurisdiction` → your legal info (for `/privacy` and `/terms`)
- Re-run `npm run build`.

## 3. Connect Day-1 Monetization & Upload the Ready-Made Pro Kit
The **$19 Pro Freelance Kit** is already written and zipped locally at:
- **`/Users/tonyditria/Desktop/zero-budget-startup/pro-kit/RateForge-Pro-Freelance-Kit-v1.zip`** *(gitignored on purpose so it stays private if your GitHub repo is public!)*

1. Create a free **LemonSqueezy** (or **Stripe Payment Links**) product at `$19` and upload that zip file.
2. Paste your real checkout URL into `proKit.checkoutUrl` in **`src/config/monetization.ts`**.
3. Replace placeholder URLs in `affiliateStack` in **`src/config/monetization.ts`** with your approved partner links.

## 4. Launch & Indexing Checklist
1. Submit `https://<YOUR_DOMAIN>/sitemap.xml` to Google Search Console & Bing Webmaster Tools.
2. Optional free analytics: add Cloudflare Web Analytics snippet in `index.html`.
3. Post the ready-made launch content in `/marketing/`:
   - `marketing/LAUNCH_PLAYBOOK.md` (Reddit, X thread, LinkedIn, Product Hunt, 45s video script)
   - `marketing/INDIE_HACKERS_POST.md`
   - `marketing/SEO_BACKLINK_PLAN.md`
