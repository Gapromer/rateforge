import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SITE_URL = 'https://rateforge.example.com';
const TODAY = new Date().toISOString().slice(0, 10);

const ROUTES = [
  {
    slug: '/',
    title: 'RateForge — Freelance Rate, Project Quote & Retainer Calculator',
    description:
      'Calculate your true sustainable freelance hourly rate, day rate, fixed-price project quote, and monthly retainer. Free, private, instant — no signup required.',
    priority: '1.0',
  },
  {
    slug: '/calculators/web-developer-rate',
    title: 'Freelance Web Developer Rate Calculator (2026) | RateForge',
    description:
      'Find your ideal freelance web developer hourly and day rate for frontend, full-stack, React, and Shopify work.',
    priority: '0.9',
  },
  {
    slug: '/calculators/ux-designer-rate',
    title: 'Freelance UX/UI Designer Rate Calculator | RateForge',
    description:
      'Calculate your freelance UX, UI, and product design hourly rate, day rate, and design sprint quote.',
    priority: '0.9',
  },
  {
    slug: '/calculators/copywriter-rate',
    title: 'Freelance Copywriter Rate Calculator | RateForge',
    description:
      'Set profitable freelance copywriting rates for landing pages, email sequences, SEO articles, and brand retainers.',
    priority: '0.9',
  },
  {
    slug: '/calculators/video-editor-rate',
    title: 'Freelance Video Editor Rate Calculator | RateForge',
    description:
      'Calculate freelance video editing day rates, YouTube package pricing, and monthly content retainer fees.',
    priority: '0.9',
  },
  {
    slug: '/calculators/marketing-consultant-rate',
    title: 'Marketing Consultant Rate & Retainer Calculator | RateForge',
    description:
      'Price freelance growth marketing, paid ads, SEO, and fractional CMO retainers with clear SLA premiums.',
    priority: '0.9',
  },
  {
    slug: '/calculators/project-quote',
    title: 'Freelance Project Quote Calculator & Printable Estimate | RateForge',
    description:
      'Build fixed-price freelance project quotes with line items, complexity risk buffers, rush multipliers, and PDF export.',
    priority: '0.9',
  },
  {
    slug: '/calculators/retainer-pricing',
    title: 'Freelance Retainer Pricing Calculator | RateForge',
    description:
      'Calculate monthly freelance retainer fees, rollover hour caps, commitment discounts, and SLA premiums.',
    priority: '0.9',
  },
  {
    slug: '/calculators/day-rate-converter',
    title: 'Hourly to Day Rate & Annual Income Converter | RateForge',
    description:
      'Instantly convert freelance hourly rates to 8-hour day rates, weekly sprints, monthly revenue, and net take-home pay.',
    priority: '0.9',
  },
  {
    slug: '/privacy',
    title: 'Privacy Policy | RateForge',
    description: 'Privacy policy for RateForge. 100% client-side calculations with no server storage.',
    priority: '0.3',
  },
  {
    slug: '/terms',
    title: 'Terms of Service | RateForge',
    description: 'Terms of service for RateForge.',
    priority: '0.3',
  },
];

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildJsonLd(route) {
  const url = `${SITE_URL}${route.slug === '/' ? '/' : route.slug}`;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: route.title,
    description: route.description,
    url,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any (Browser-based)',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  });
}

function main() {
  const baseHtmlPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(baseHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }
  const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');

  for (const route of ROUTES) {
    const canonical = `${SITE_URL}${route.slug === '/' ? '/' : route.slug}`;
    let html = baseHtml
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(route.title)}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
        `<meta name="description" content="${escapeAttr(route.description)}" />`
      )
      .replace(
        /<link\s+rel="canonical"\s+href="[\s\S]*?"\s*\/>/,
        `<link rel="canonical" href="${canonical}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
        `<meta property="og:title" content="${escapeAttr(route.title)}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
        `<meta property="og:description" content="${escapeAttr(route.description)}" />`
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[\s\S]*?"\s*\/>/,
        `<meta property="og:url" content="${canonical}" />`
      );

    const jsonLdTag = `<script type="application/ld+json">${buildJsonLd(route)}</script>\n  </head>`;
    html = html.replace('</head>', jsonLdTag);

    if (route.slug === '/') {
      fs.writeFileSync(baseHtmlPath, html, 'utf8');
    } else {
      const targetDir = path.join(DIST, route.slug.replace(/^\/+/, ''));
      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
    }
  }

  // SPA fallback for GitHub Pages
  fs.writeFileSync(path.join(DIST, '404.html'), baseHtml, 'utf8');

  // sitemap.xml
  const sitemapUrls = ROUTES.map(
    (r) => `  <url>
    <loc>${SITE_URL}${r.slug === '/' ? '/' : r.slug}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  ).join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls}
</urlset>
`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

  // robots.txt
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(DIST, 'robots.txt'), robotsTxt, 'utf8');

  console.log(`SEO prerender complete: ${ROUTES.length} routes, sitemap.xml, robots.txt, 404.html.`);
}

main();
