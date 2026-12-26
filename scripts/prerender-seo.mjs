import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const TODAY = new Date().toISOString().slice(0, 10);

const siteData = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'src', 'config', 'siteData.json'), 'utf8')
);
const SITE_URL = siteData.siteUrl.replace(/\/+$/, '');

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function loadSeoPages() {
  // Node 24 supports importing TypeScript modules directly; fallback builds via esbuild if needed.
  try {
    const mod = await import(pathToFileURL(path.join(ROOT, 'src', 'config', 'seoPages.ts')).href);
    return mod.SEO_PAGES;
  } catch {
    const esbuild = await import('esbuild');
    const outFile = path.join(ROOT, 'node_modules', '.cache', 'seoPages.mjs');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    await esbuild.build({
      entryPoints: [path.join(ROOT, 'src', 'config', 'seoPages.ts')],
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile: outFile,
    });
    const mod = await import(pathToFileURL(outFile).href);
    return mod.SEO_PAGES;
  }
}

function buildCanonicalUrl(slug) {
  if (slug === '/') return `${SITE_URL}/`;
  const clean = slug.replace(/^\/+|\/+$/g, '');
  return `${SITE_URL}/${clean}/`;
}

function buildJsonLd(route) {
  const url = buildCanonicalUrl(route.slug);
  const graph = [];

  if (route.slug.startsWith('/guides/')) {
    graph.push({
      '@type': 'Article',
      headline: route.title,
      description: route.description,
      url,
      dateModified: TODAY,
      author: { '@type': 'Organization', name: siteData.name },
    });
  } else if (route.slug !== '/privacy' && route.slug !== '/terms') {
    graph.push({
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

  if (route.faqs && route.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: route.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  if (route.slug !== '/') {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: siteData.name, item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: route.h1 || route.title, item: url },
      ],
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function buildNoscriptHtml(route) {
  const faqsHtml =
    route.faqs && route.faqs.length > 0
      ? `<ul>${route.faqs
          .map((f) => `<li><strong>${escapeHtml(f.question)}</strong>: ${escapeHtml(f.answer)}</li>`)
          .join('')}</ul>`
      : '';
  return `<noscript><main style="max-width:720px;margin:2rem auto;padding:1rem;font-family:system-ui,sans-serif"><h1>${escapeHtml(
    route.h1 || route.title
  )}</h1><p>${escapeHtml(route.description)}</p>${faqsHtml}<p><a href="/">Open ${escapeHtml(
    siteData.name
  )} interactive calculator</a></p></main></noscript>`;
}

async function main() {
  const baseHtmlPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(baseHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }
  const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');
  const seoPages = await loadSeoPages();

  const routes = [
    ...seoPages.map((p) => ({
      slug: p.slug,
      title: p.title,
      h1: p.h1,
      description: p.metaDescription,
      priority: p.slug === '/' ? '1.0' : '0.9',
      faqs: p.faqs,
    })),
    {
      slug: '/guides/how-to-calculate-freelance-rate',
      title: `How to Calculate Your Freelance Rate (2026 Guide) | ${siteData.name}`,
      h1: 'How to Calculate Your Freelance Rate (Without Undercharging)',
      description:
        'Step-by-step freelance rate formula, worked $85,000 example, billable utilization math, and fixed-price quote rules.',
      priority: '0.9',
      faqs: [
        {
          question: 'What is the real freelance hourly rate formula?',
          answer:
            'Annual Gross Needed = (Target Net ÷ (1 − Effective Tax Rate)) + Annual Expenses. Divide by realistic billable hours per year (typically 1,000–1,300 hrs), then multiply by (1 + Profit Buffer).',
        },
      ],
    },
    {
      slug: '/guides/freelance-project-quote-guide',
      title: `How to Price Fixed-Fee Freelance Projects | ${siteData.name}`,
      h1: 'How to Price a Fixed-Fee Freelance Project (Without Losing Margin)',
      description:
        'Practical guide to risk buffers, rush multipliers, revision limits, change orders, and 3-tier anchor pricing for fixed-price quotes.',
      priority: '0.9',
      faqs: [
        {
          question: 'How big of a risk buffer should I add to a fixed-price quote?',
          answer:
            'Add 15%–30% on top of estimated hours × sustainable hourly rate to cover edge cases, revisions, and scope uncertainty.',
        },
      ],
    },
    {
      slug: '/guides/freelance-retainer-guide',
      title: `How to Price Monthly Freelance Retainers | ${siteData.name}`,
      h1: 'How to Structure & Price Monthly Freelance Retainers',
      description:
        'Learn how to structure predictable monthly freelance retainers with SLA premiums, rollover caps, and minimum commitment terms.',
      priority: '0.9',
      faqs: [
        {
          question: 'What rollover cap works best for monthly retainers?',
          answer:
            'Cap unused rollover hours at 0%–25% for a single following month only to preserve calendar capacity.',
        },
      ],
    },
    {
      slug: '/tools/invoice-generator',
      title: `Free Freelance Invoice Generator (PDF, Zero Watermark) | ${siteData.name}`,
      h1: 'Free Freelance Invoice Generator (PDF)',
      description:
        'Create clean, watermark-free freelance invoices with VAT/sales tax, withholding tax, CSV export, and instant PDF printing — no signup.',
      priority: '0.9',
      faqs: [
        {
          question: 'Is this freelance invoice generator really free with no watermark?',
          answer:
            'Yes—100% free, client-side, zero signup, zero watermark, and your invoice data never leaves your browser.',
        },
      ],
    },
    {
      slug: '/tools/value-pricing-calculator',
      title: `Value-Based Pricing & ROI Fee Calculator | ${siteData.name}`,
      h1: 'Value-Based Pricing & ROI Fee Calculator',
      description:
        'Stop trading hours for dollars. Price consulting and agency engagements as a percentage of risk-adjusted client ROI.',
      priority: '0.9',
      faqs: [
        {
          question: 'What percentage of client value should consultants capture?',
          answer:
            'A common rule of thumb is 10%–20% of risk-adjusted first-year revenue gain or cost savings, leaving clients a 5×–10× expected return.',
        },
      ],
    },
    {
      slug: '/tools/scope-creep-calculator',
      title: `Scope Creep Cost Calculator & Change-Order Email | ${siteData.name}`,
      h1: 'Scope Creep Cost Calculator',
      description:
        'See how unpaid extra hours crush your effective hourly rate and copy a polite change-order email in one click.',
      priority: '0.9',
      faqs: [
        {
          question: 'How do you handle scope creep politely without losing the client?',
          answer:
            'Confirm enthusiasm for the extra item, state clearly that it sits outside the agreed Scope of Work, and present a simple written change order or Phase 2 option.',
        },
      ],
    },
    {
      slug: '/tools/late-fee-calculator',
      title: `Overdue Invoice Late Fee Calculator & Reminder Email | ${siteData.name}`,
      h1: 'Overdue Invoice Late Fee Calculator',
      description:
        'Calculate pro-rated late payment interest and copy a gentle, firm, or final overdue invoice reminder email.',
      priority: '0.9',
      faqs: [
        {
          question: 'What is a standard monthly late payment fee for freelancers?',
          answer:
            'Many freelance agreements specify 1%–1.5% monthly interest on overdue balances (where legally permitted), plus work pause after 14 days overdue.',
        },
      ],
    },
    {
      slug: '/tools/freelance-vs-fulltime',
      title: `Freelance vs. Full-Time Salary Calculator | ${siteData.name}`,
      h1: 'Freelance vs. Full-Time Salary Calculator',
      description:
        'Compare a salaried full-time offer (bonus + benefits) against an independent freelance hourly rate after taxes and expenses.',
      priority: '0.9',
      faqs: [
        {
          question: 'How much higher should a freelance rate be than a salaried hourly rate?',
          answer:
            'Often 1.5×–2.5× higher once you account for self-employment taxes, business expenses, unpaid PTO, and non-billable sales/admin time.',
        },
      ],
    },
    {
      slug: '/it',
      title: `Calcolatore Tariffa Oraria Freelance & Partita IVA Forfettaria | ${siteData.name}`,
      h1: 'Calcolatore Tariffa Oraria Freelance & Partita IVA Forfettaria',
      description:
        'Calcola quanto fatturare in Regime Forfettario tra INPS, imposta sostitutiva (5% o 15%), spese, ore non fatturabili e IVA.',
      priority: '0.9',
      faqs: [
        {
          question: 'Qual è la soglia del Regime Forfettario?',
          answer:
            'La soglia annua di ricavi o compensi per il Regime Forfettario è pari a €85.000.',
        },
      ],
    },
    {
      slug: '/embed',
      title: `Embeddable Freelance Rate Calculator Widget | ${siteData.name}`,
      h1: 'RateForge Embeddable Calculator Widget',
      description:
        'Lightweight iframe-ready freelance rate calculator widget for blogs, newsletters, and resource pages.',
      priority: '0.5',
      faqs: [],
    },
    {
      slug: '/privacy',
      title: `Privacy Policy | ${siteData.name}`,
      h1: 'Privacy Policy',
      description: `Privacy policy for ${siteData.name}. 100% client-side calculations with no server storage.`,
      priority: '0.3',
      faqs: [],
    },
    {
      slug: '/terms',
      title: `Terms of Service | ${siteData.name}`,
      h1: 'Terms of Service',
      description: `Terms of service for ${siteData.name}.`,
      priority: '0.3',
      faqs: [],
    },
  ];

  const ogImageUrl = `${SITE_URL}/og-image.png`;

  for (const route of routes) {
    const canonical = buildCanonicalUrl(route.slug);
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
      )
      .replace(
        /<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/,
        `<meta property="og:image" content="${ogImageUrl}" />`
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
        `<meta name="twitter:title" content="${escapeAttr(route.title)}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
        `<meta name="twitter:description" content="${escapeAttr(route.description)}" />`
      )
      .replace(
        /<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/,
        `<meta name="twitter:image" content="${ogImageUrl}" />`
      );

    const jsonLdTag = `<script type="application/ld+json">${buildJsonLd(route)}</script>\n  </head>`;
    html = html.replace('</head>', jsonLdTag);
    html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    ${buildNoscriptHtml(route)}`);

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
  const sitemapUrls = routes
    .map(
      (r) => `  <url>
    <loc>${buildCanonicalUrl(r.slug)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('\n');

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

  console.log(
    `SEO prerender complete: ${routes.length} routes, JSON-LD (@graph + FAQPage + BreadcrumbList), noscript fallback, sitemap.xml, robots.txt, 404.html.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
