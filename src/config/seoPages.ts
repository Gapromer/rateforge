import type { CalculatorTab, QuoteInputs, RateInputs, RetainerInputs } from '../lib/calculator';

export interface SeoFaq {
  question: string;
  answer: string;
}

export interface SeoPageConfig {
  slug: string; // e.g. '/' or '/calculators/web-developer-rate'
  title: string;
  metaDescription: string;
  h1: string;
  eyebrow: string;
  subtitle: string;
  defaultTab: CalculatorTab;
  benchmarkNote: string;
  ratePreset: Partial<RateInputs>;
  quotePreset?: Partial<QuoteInputs>;
  retainerPreset?: Partial<RetainerInputs>;
  faqs: SeoFaq[];
  ctaLabel: string;
}

export const DEFAULT_RATE_INPUTS: RateInputs = {
  currency: 'USD',
  targetTakeHome: 85000,
  taxRatePercent: 28,
  annualExpenses: 9600,
  workingWeeksPerYear: 46,
  hoursPerWeek: 40,
  billableRatioPercent: 65,
  profitBufferPercent: 15,
};

export const DEFAULT_QUOTE_INPUTS: QuoteInputs = {
  clientName: 'Northwind Studio',
  projectTitle: 'Website Redesign & Conversion Sprint',
  items: [
    { id: 'item-1', title: 'Discovery, audit & architecture', hours: 8, rateOverride: null },
    { id: 'item-2', title: 'UI/UX design & responsive prototypes', hours: 20, rateOverride: null },
    { id: 'item-3', title: 'Frontend build, SEO & QA launch', hours: 28, rateOverride: null },
  ],
  defaultHourlyRate: 120,
  complexityBufferPercent: 20,
  rushMultiplier: 1,
  discountPercent: 0,
  depositPercent: 50,
  validDays: 30,
};

export const DEFAULT_RETAINER_INPUTS: RetainerInputs = {
  hourlyRate: 120,
  monthlyHours: 20,
  commitmentMonths: 6,
  discountPercent: 5,
  slaPremiumPercent: 15,
  rolloverCapPercent: 25,
};

export const SEO_PAGES: SeoPageConfig[] = [
  {
    slug: '/',
    title: 'RateForge — Freelance Rate, Project Quote & Retainer Calculator',
    metaDescription:
      'Calculate your true sustainable freelance hourly rate, day rate, fixed-price project quote, and monthly retainer. Free, private, instant — no signup required.',
    h1: 'Stop undercharging. Price every freelance project with confidence.',
    eyebrow: 'Free · 100% Private · Zero Signup',
    subtitle:
      'Turn your target take-home income into sustainable hourly, day, fixed-project, and retainer rates — accounting for taxes, non-billable time, expenses, and scope risk.',
    defaultTab: 'rate',
    benchmarkNote:
      'Most independent professionals only bill 55%–70% of their working hours. The rest goes to sales, admin, invoicing, and learning.',
    ratePreset: DEFAULT_RATE_INPUTS,
    faqs: [
      {
        question: 'How do I calculate my freelance hourly rate from a target salary?',
        answer:
          'Divide your desired net income by (1 − your effective tax rate), add annual business expenses, divide by your realistic billable hours per year (typically 1,000–1,300 hours, not 2,080), then add a 10%–25% profit and risk buffer.',
      },
      {
        question: 'Why shouldn’t I divide my target salary by 2,080 hours?',
        answer:
          '2,080 assumes zero vacation, zero sick days, zero holidays, and 100% billable time. Freelancers spend substantial unpaid time on marketing, proposals, emails, and bookkeeping—usually leaving 55%–70% billable utilization.',
      },
      {
        question: 'Should I charge hourly, fixed-price, or a monthly retainer?',
        answer:
          'Use hourly rates for undefined discovery or advisory work, fixed-price project quotes when deliverables are clear (with a 15%–25% complexity buffer), and monthly retainers for ongoing optimization, maintenance, or content.',
      },
    ],
    ctaLabel: 'Calculate my rate',
  },
  {
    slug: '/calculators/web-developer-rate',
    title: 'Freelance Web Developer Rate Calculator (2026) | RateForge',
    metaDescription:
      'Find your ideal freelance web developer hourly and day rate for frontend, full-stack, React, and Shopify work. Includes taxes, utilization, and project quote presets.',
    h1: 'Freelance Web Developer Rate Calculator',
    eyebrow: 'Role Preset · Software & Web Dev',
    subtitle:
      'Pre-loaded with typical full-stack & frontend developer targets, tool expenses, and billable utilization so you can quote sprints and builds profitably.',
    defaultTab: 'rate',
    benchmarkNote:
      'Typical experienced US/EU freelance web developers charge $95–$175/hr ($760–$1,400/day) depending on stack specialization and business impact.',
    ratePreset: {
      targetTakeHome: 110000,
      taxRatePercent: 30,
      annualExpenses: 12000,
      workingWeeksPerYear: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 65,
      profitBufferPercent: 20,
    },
    quotePreset: {
      projectTitle: 'Custom Web App / Marketing Site Build',
      defaultHourlyRate: 145,
      items: [
        { id: 'dev-1', title: 'Technical spec & architecture', hours: 10 },
        { id: 'dev-2', title: 'Frontend UI & component system', hours: 32 },
        { id: 'dev-3', title: 'API integration, testing & deployment', hours: 24 },
      ],
    },
    faqs: [
      {
        question: 'What is a realistic day rate for a freelance web developer?',
        answer:
          'Mid-level independent developers commonly bill $600–$950/day, while senior React, Next.js, TypeScript, or backend specialists often command $1,000–$1,600+/day.',
      },
      {
        question: 'How much buffer should I add to a fixed-price development quote?',
        answer:
          'Add at least 20%–30% for integration surprises, browser edge cases, stakeholder revisions, and deployment QA.',
      },
    ],
    ctaLabel: 'Customize dev rate',
  },
  {
    slug: '/calculators/ux-designer-rate',
    title: 'Freelance UX/UI Designer Rate Calculator | RateForge',
    metaDescription:
      'Calculate your freelance UX, UI, and product design hourly rate, day rate, and design sprint quote with taxes, Figma/tool costs, and revision buffers.',
    h1: 'Freelance UX & UI Designer Rate Calculator',
    eyebrow: 'Role Preset · Product & Visual Design',
    subtitle:
      'Model sustainable pricing for UX research, wireframes, design systems, and high-converting web interfaces without absorbing endless unpaid revisions.',
    defaultTab: 'rate',
    benchmarkNote:
      'Independent UX/UI and product designers frequently bill $85–$160/hr, shifting to fixed-price sprint fees for SaaS onboarding and redesigns.',
    ratePreset: {
      targetTakeHome: 95000,
      taxRatePercent: 28,
      annualExpenses: 8500,
      workingWeeksPerYear: 46,
      hoursPerWeek: 38,
      billableRatioPercent: 62,
      profitBufferPercent: 18,
    },
    quotePreset: {
      projectTitle: 'SaaS Product UX Audit & Design System',
      defaultHourlyRate: 130,
      items: [
        { id: 'ux-1', title: 'User flows & heuristic audit', hours: 10 },
        { id: 'ux-2', title: 'High-fidelity Figma screens & prototype', hours: 26 },
        { id: 'ux-3', title: 'Design tokens & developer handoff', hours: 14 },
      ],
    },
    faqs: [
      {
        question: 'How do freelance UX designers handle revision rounds?',
        answer:
          'Include 2 structured revision rounds inside your fixed-price quote and spell out your hourly change-order rate for additional scope.',
      },
      {
        question: 'Should designers charge more for Figma design systems?',
        answer:
          'Yes. Design systems create compounding engineering speed for clients, making them ideal for value-based fixed pricing rather than pure hours.',
      },
    ],
    ctaLabel: 'Customize design rate',
  },
  {
    slug: '/calculators/graphic-designer-rate',
    title: 'Freelance Graphic Designer Rate Calculator | RateForge',
    metaDescription:
      'Price brand identity kits, packaging, social graphics, and print design sustainably with our free freelance graphic designer hourly and project calculator.',
    h1: 'Freelance Graphic Designer Rate Calculator',
    eyebrow: 'Role Preset · Brand & Visual Identity',
    subtitle:
      'Factor in font licenses, Creative Cloud, mockup libraries, and revision cycles before quoting your next logo, brand kit, or campaign.',
    defaultTab: 'rate',
    benchmarkNote:
      'Freelance graphic designers typically bill $65–$130/hr, often bundling full brand identity packages at $2,500–$10,000+.',
    ratePreset: {
      targetTakeHome: 72000,
      taxRatePercent: 26,
      annualExpenses: 7800,
      workingWeeksPerYear: 46,
      hoursPerWeek: 38,
      billableRatioPercent: 62,
      profitBufferPercent: 15,
    },
    quotePreset: {
      projectTitle: 'Brand Identity & Launch Asset Pack',
      defaultHourlyRate: 100,
      items: [
        { id: 'gd-1', title: 'Brand direction & moodboards', hours: 8 },
        { id: 'gd-2', title: 'Primary logo, marks & typography system', hours: 18 },
        { id: 'gd-3', title: 'Brand guidelines PDF & social templates', hours: 12 },
      ],
    },
    faqs: [
      {
        question: 'Should I charge licensing fees on top of graphic design rates?',
        answer:
          'For paid fonts, stock assets, or national ad campaigns, pass third-party license costs directly to the client and price usage rights explicitly.',
      },
    ],
    ctaLabel: 'Customize graphic rate',
  },
  {
    slug: '/calculators/copywriter-rate',
    title: 'Freelance Copywriter Rate Calculator | RateForge',
    metaDescription:
      'Set profitable freelance copywriting rates for landing pages, email sequences, SEO articles, and brand messaging retainers.',
    h1: 'Freelance Copywriter Rate Calculator',
    eyebrow: 'Role Preset · Copy & Content Strategy',
    subtitle:
      'Escape low per-word pricing. Anchor your freelance copywriting fees to business outcomes, research time, and sustainable annual income.',
    defaultTab: 'rate',
    benchmarkNote:
      'Conversion copywriters and B2B SaaS writers routinely earn $80–$150/hr effective rates by quoting flat fees per landing page or funnel.',
    ratePreset: {
      targetTakeHome: 75000,
      taxRatePercent: 26,
      annualExpenses: 5500,
      workingWeeksPerYear: 46,
      hoursPerWeek: 35,
      billableRatioPercent: 60,
      profitBufferPercent: 18,
    },
    quotePreset: {
      projectTitle: 'Landing Page & Launch Email Sequence',
      defaultHourlyRate: 115,
      items: [
        { id: 'copy-1', title: 'Voice-of-customer research & outline', hours: 8 },
        { id: 'copy-2', title: 'Homepage + pricing page copy', hours: 12 },
        { id: 'copy-3', title: '5-part onboarding email sequence', hours: 10 },
      ],
    },
    faqs: [
      {
        question: 'Should freelance copywriters charge per word or per project?',
        answer:
          'Per-project or retainer pricing almost always outperforms per-word pricing because faster, sharper writing should be rewarded—not penalized.',
      },
    ],
    ctaLabel: 'Customize copywriter rate',
  },
  {
    slug: '/calculators/video-editor-rate',
    title: 'Freelance Video Editor Rate Calculator | RateForge',
    metaDescription:
      'Calculate freelance video editing day rates, YouTube package pricing, and monthly content retainer fees accounting for hardware and software overhead.',
    h1: 'Freelance Video Editor Rate Calculator',
    eyebrow: 'Role Preset · Video & Motion',
    subtitle:
      'Factor in high-end hardware upgrades, storage, stock music/assets, and export/revision cycles before pricing YouTube or brand video packages.',
    defaultTab: 'rate',
    benchmarkNote:
      'Video editors typically carry higher annual overhead ($10k–$18k/yr for GPUs, NAS storage, plugins, and NLE licenses).',
    ratePreset: {
      targetTakeHome: 78000,
      taxRatePercent: 26,
      annualExpenses: 14500,
      workingWeeksPerYear: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 65,
      profitBufferPercent: 15,
    },
    faqs: [
      {
        question: 'Why are retainers popular for freelance video editors?',
        answer:
          'YouTube creators and marketing teams need predictable weekly output. A monthly retainer smooths your cash flow and reduces client acquisition time.',
      },
    ],
    ctaLabel: 'Customize editor rate',
  },
  {
    slug: '/calculators/photographer-rate',
    title: 'Freelance Photographer Day Rate & Quote Calculator | RateForge',
    metaDescription:
      'Calculate commercial, editorial, and product photography day rates covering gear depreciation, insurance, editing time, and client usage rights.',
    h1: 'Freelance Photographer Rate Calculator',
    eyebrow: 'Role Preset · Photo & Production',
    subtitle:
      'Include camera/lens depreciation, studio rentals, liability insurance, and unpaid post-production sorting time in every shoot quote.',
    defaultTab: 'rate',
    benchmarkNote:
      'Commercial photographers commonly experience 45%–55% billable shooting utilization once culling, color grading, and client admin are included.',
    ratePreset: {
      targetTakeHome: 68000,
      taxRatePercent: 26,
      annualExpenses: 16500,
      workingWeeksPerYear: 46,
      hoursPerWeek: 38,
      billableRatioPercent: 52,
      profitBufferPercent: 18,
    },
    quotePreset: {
      projectTitle: 'Brand & Product Shoot Package',
      defaultHourlyRate: 135,
      items: [
        { id: 'ph-1', title: 'Creative direction, shot list & prep', hours: 4 },
        { id: 'ph-2', title: 'Full-day studio shoot', hours: 8 },
        { id: 'ph-3', title: 'Culling, retouching & gallery export', hours: 10 },
      ],
    },
    faqs: [
      {
        question: 'Should photographers bill editing separately from shoot days?',
        answer:
          'Yes—itemizing pre-production, shoot days, retouching, and usage licensing keeps clients from underestimating total production effort.',
      },
    ],
    ctaLabel: 'Customize photo rate',
  },
  {
    slug: '/calculators/data-analyst-rate',
    title: 'Freelance Data Analyst & BI Consultant Rate Calculator | RateForge',
    metaDescription:
      'Calculate freelance SQL, Python, Looker, Tableau, and Power BI consulting rates and monthly analytics retainer fees.',
    h1: 'Freelance Data Analyst & BI Rate Calculator',
    eyebrow: 'Role Preset · Data, SQL & Analytics',
    subtitle:
      'Model profitable hourly, sprint, and retainer pricing for dashboard builds, warehouse audits, and executive reporting engagements.',
    defaultTab: 'rate',
    benchmarkNote:
      'Independent data analysts and analytics engineers frequently command $95–$180/hr thanks to measurable executive ROI.',
    ratePreset: {
      targetTakeHome: 108000,
      taxRatePercent: 29,
      annualExpenses: 9500,
      workingWeeksPerYear: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 64,
      profitBufferPercent: 20,
    },
    faqs: [
      {
        question: 'How should data consultants price ongoing dashboard maintenance?',
        answer:
          'Offer a monthly BI retainer (10–25 hrs/mo) covering data quality monitoring, schema changes, and ad-hoc stakeholder queries.',
      },
    ],
    ctaLabel: 'Customize analyst rate',
  },
  {
    slug: '/calculators/virtual-assistant-rate',
    title: 'Virtual Assistant Rate & Retainer Calculator | RateForge',
    metaDescription:
      'Set profitable Virtual Assistant (VA) hourly rates and monthly support retainers accounting for taxes, software tools, and admin time.',
    h1: 'Virtual Assistant Rate & Retainer Calculator',
    eyebrow: 'Role Preset · Operations & Admin Support',
    subtitle:
      'Calculate sustainable hourly rates or predictable monthly support packages for executive assistance, inbox management, and ops.',
    defaultTab: 'retainer',
    benchmarkNote:
      'Specialized executive & tech VAs commonly charge $35–$75/hr on monthly prepaid packages rather than unpredictable ad-hoc hours.',
    ratePreset: {
      targetTakeHome: 52000,
      taxRatePercent: 24,
      annualExpenses: 4200,
      workingWeeksPerYear: 46,
      hoursPerWeek: 35,
      billableRatioPercent: 68,
      profitBufferPercent: 15,
    },
    retainerPreset: {
      hourlyRate: 50,
      monthlyHours: 40,
      commitmentMonths: 3,
      discountPercent: 5,
      slaPremiumPercent: 10,
      rolloverCapPercent: 15,
    },
    faqs: [
      {
        question: 'Why should Virtual Assistants sell prepaid hour blocks?',
        answer:
          'Prepaid monthly retainers guarantee your cash flow, reduce invoicing friction, and prevent clients from reserving your week with zero hours used.',
      },
    ],
    ctaLabel: 'Model VA retainer',
  },
  {
    slug: '/calculators/marketing-consultant-rate',
    title: 'Marketing Consultant Rate & Retainer Calculator | RateForge',
    metaDescription:
      'Price freelance growth marketing, paid ads, SEO, and fractional CMO retainers with clear SLA premiums and annual contract projections.',
    h1: 'Marketing Consultant & Fractional Rate Calculator',
    eyebrow: 'Role Preset · Growth, SEO & Paid Media',
    subtitle:
      'Build profitable monthly advisory and execution retainers for SEO, paid acquisition, and lifecycle marketing clients.',
    defaultTab: 'retainer',
    benchmarkNote:
      'Specialized growth and SEO consultants frequently pair a base monthly retainer ($2,500–$8,000+) with quarterly commitment terms.',
    ratePreset: {
      targetTakeHome: 120000,
      taxRatePercent: 30,
      annualExpenses: 14000,
      workingWeeksPerYear: 46,
      hoursPerWeek: 38,
      billableRatioPercent: 60,
      profitBufferPercent: 22,
    },
    retainerPreset: {
      hourlyRate: 165,
      monthlyHours: 24,
      commitmentMonths: 6,
      discountPercent: 5,
      slaPremiumPercent: 20,
      rolloverCapPercent: 15,
    },
    faqs: [
      {
        question: 'What SLA premium should I charge for Slack/same-day access?',
        answer:
          'Many consultants add a 15%–30% responsiveness premium whenever clients expect priority Slack channels, rapid turnarounds, or weekly executive calls.',
      },
    ],
    ctaLabel: 'Model retainer fee',
  },
  {
    slug: '/calculators/project-quote',
    title: 'Freelance Project Quote Calculator & Printable Estimate | RateForge',
    metaDescription:
      'Build fixed-price freelance project quotes with line items, complexity risk buffers, rush multipliers, 3-tier anchor options, deposit schedules, and PDF export.',
    h1: 'Fixed-Price Project Quote Calculator',
    eyebrow: 'Quote Builder · Scope, Risk & Deposits',
    subtitle:
      'Itemize deliverables, apply a scope-creep buffer and rush fee, preview Good/Better/Best options, copy the client email, and export a clean quote in seconds.',
    defaultTab: 'quote',
    benchmarkNote:
      'Never send a fixed quote without a 15%–30% risk buffer and a 30%–50% upfront deposit before work begins.',
    ratePreset: DEFAULT_RATE_INPUTS,
    faqs: [
      {
        question: 'How big should my upfront freelance deposit be?',
        answer:
          '50% upfront and 50% on completion (or 40/30/30 on milestones) is the standard for protecting cash flow and confirming client commitment.',
      },
    ],
    ctaLabel: 'Build a project quote',
  },
  {
    slug: '/calculators/retainer-pricing',
    title: 'Freelance Retainer Pricing Calculator | RateForge',
    metaDescription:
      'Calculate monthly freelance retainer fees, rollover hour caps, commitment discounts, SLA premiums, and annualized recurring revenue.',
    h1: 'Freelance Monthly Retainer Calculator',
    eyebrow: 'Recurring Revenue · Predictable Cash Flow',
    subtitle:
      'Convert unpredictable one-off projects into high-margin monthly retainers with clear rollover limits and commitment value.',
    defaultTab: 'retainer',
    benchmarkNote:
      'Cap unused rollover hours at 0%–25% with a strict "use-it-or-lose-it" expiry after 30 days to avoid sudden overload months.',
    ratePreset: DEFAULT_RATE_INPUTS,
    faqs: [
      {
        question: 'Should unused retainer hours roll over indefinitely?',
        answer:
          'No. Capping rollover at 0%–25% for a single extra month preserves your calendar capacity and prevents surprise bottlenecks.',
      },
    ],
    ctaLabel: 'Design my retainer',
  },
  {
    slug: '/calculators/day-rate-converter',
    title: 'Hourly to Day Rate & Annual Income Converter | RateForge',
    metaDescription:
      'Instantly convert freelance hourly rates to 8-hour day rates, weekly sprints, monthly revenue, and real net take-home pay after taxes.',
    h1: 'Freelance Hourly to Day Rate Converter',
    eyebrow: 'Rate Converter · Hourly, Day & Monthly',
    subtitle:
      'See exactly how your hourly rate translates into day rates, monthly billing targets, and real post-tax take-home income.',
    defaultTab: 'rate',
    benchmarkNote:
      'A standard agency/consultant day rate equals 8 billable hours—though many senior contractors bundle planning and communication inside a flat day fee.',
    ratePreset: {
      targetTakeHome: 90000,
      taxRatePercent: 27,
      annualExpenses: 8000,
      workingWeeksPerYear: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 68,
      profitBufferPercent: 15,
    },
    faqs: [
      {
        question: 'How do you convert an hourly rate to a day rate?',
        answer:
          'Multiply your sustainable hourly rate by 8 hours for a standard full day (or 7 hours for deep-focus days). Many consultants round to the nearest $50 or $100.',
      },
    ],
    ctaLabel: 'Convert my rate',
  },
  {
    slug: '/calculators/ai-consultant-rate',
    title: 'Freelance AI & Automation Consultant Rate Calculator | RateForge',
    metaDescription:
      'Price AI workflow automation, LLM integration, RAG pipelines, and advisory retainers sustainably with our free consultant rate calculator.',
    h1: 'AI & Automation Consultant Rate Calculator',
    eyebrow: 'Role Preset · AI, LLMs & Automation',
    subtitle:
      'Capture the high ROI of custom AI agents, Make/n8n automations, and LLM integrations with sustainable consulting and retainer pricing.',
    defaultTab: 'rate',
    benchmarkNote:
      'Independent AI & automation specialists routinely charge $125–$250+/hr or fixed-price automation sprints from $3,000–$15,000+.',
    ratePreset: {
      targetTakeHome: 135000,
      taxRatePercent: 30,
      annualExpenses: 14000,
      workingWeeksPerYear: 46,
      hoursPerWeek: 38,
      billableRatioPercent: 60,
      profitBufferPercent: 25,
    },
    quotePreset: {
      projectTitle: 'AI Workflow Automation & RAG Prototype',
      defaultHourlyRate: 185,
      items: [
        { id: 'ai-1', title: 'Process audit & data mapping', hours: 8 },
        { id: 'ai-2', title: 'LLM pipeline, prompts & evals', hours: 22 },
        { id: 'ai-3', title: 'Deployment, guardrails & team handoff', hours: 12 },
      ],
    },
    faqs: [
      {
        question: 'Should AI consultants charge hourly or value-based fixed fees?',
        answer:
          'When an automation saves a client 20+ hours a week, fixed-price milestone packages paired with a monthly monitoring retainer drastically outperform pure hourly billing.',
      },
    ],
    ctaLabel: 'Customize AI rate',
  },
  {
    slug: '/calculators/seo-consultant-rate',
    title: 'Freelance SEO Consultant Rate & Retainer Calculator | RateForge',
    metaDescription:
      'Calculate technical SEO audit fees, content strategy sprints, and monthly organic growth retainer pricing.',
    h1: 'Freelance SEO Consultant Rate Calculator',
    eyebrow: 'Role Preset · Technical & Content SEO',
    subtitle:
      'Account for Ahrefs/Screaming Frog subscriptions, research depth, and ongoing reporting when quoting SEO audits and monthly retainers.',
    defaultTab: 'retainer',
    benchmarkNote:
      'Dedicated SEO tool stacks often run $3,000–$8,000/year; senior independent SEOs typically bill $100–$180/hr or $2,000–$6,000/mo retainers.',
    ratePreset: {
      targetTakeHome: 98000,
      taxRatePercent: 28,
      annualExpenses: 11000,
      workingWeeksPerYear: 46,
      hoursPerWeek: 38,
      billableRatioPercent: 62,
      profitBufferPercent: 20,
    },
    retainerPreset: {
      hourlyRate: 145,
      monthlyHours: 20,
      commitmentMonths: 6,
      discountPercent: 5,
      slaPremiumPercent: 10,
      rolloverCapPercent: 15,
    },
    faqs: [
      {
        question: 'Why do SEO retainers usually require a 6-month minimum?',
        answer:
          'Organic search compounding takes 3–6 months to show clear pipeline impact. Shorter commitments misalign expectations for both sides.',
      },
    ],
    ctaLabel: 'Model SEO retainer',
  },
  {
    slug: '/calculators/shopify-developer-rate',
    title: 'Freelance Shopify Developer Rate Calculator | RateForge',
    metaDescription:
      'Calculate freelance Shopify Liquid, theme customization, headless commerce, and conversion sprint rates.',
    h1: 'Freelance Shopify Developer Rate Calculator',
    eyebrow: 'Role Preset · E-Commerce & Shopify',
    subtitle:
      'Price store setups, Liquid theme builds, app integrations, and CRO optimization sprints tied to real merchant revenue impact.',
    defaultTab: 'quote',
    benchmarkNote:
      'Shopify developers commonly charge $85–$165/hr and $3,500–$18,000+ for custom storefront builds and migrations.',
    ratePreset: {
      targetTakeHome: 102000,
      taxRatePercent: 28,
      annualExpenses: 10500,
      workingWeeksPerYear: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 65,
      profitBufferPercent: 20,
    },
    quotePreset: {
      projectTitle: 'Shopify Theme Redesign & Speed Optimization',
      defaultHourlyRate: 135,
      items: [
        { id: 'sh-1', title: 'Store audit, UX wireframes & conversion spec', hours: 8 },
        { id: 'sh-2', title: 'Custom Liquid sections & app setup', hours: 28 },
        { id: 'sh-3', title: 'Checkout QA, Core Web Vitals & launch', hours: 12 },
      ],
    },
    faqs: [
      {
        question: 'Should I offer a monthly CRO retainer after a Shopify launch?',
        answer:
          'Yes—A/B testing, seasonal landing pages, and app maintenance make post-launch retainers very easy for merchants to justify.',
      },
    ],
    ctaLabel: 'Price Shopify project',
  },
  {
    slug: '/calculators/social-media-manager-rate',
    title: 'Social Media Manager Rate & Package Calculator | RateForge',
    metaDescription:
      'Price freelance social media management retainers, content calendars, Reels/TikTok packages, and community management sustainably.',
    h1: 'Social Media Manager Rate Calculator',
    eyebrow: 'Role Preset · Social, Content & Community',
    subtitle:
      'Stop underpricing monthly content calendars. Factor in strategy, shooting/editing time, scheduling tools, and community replies.',
    defaultTab: 'retainer',
    benchmarkNote:
      'Freelance social media managers typically sell fixed monthly retainers ($1,200–$4,500/mo per brand) rather than tracking individual posts.',
    ratePreset: {
      targetTakeHome: 64000,
      taxRatePercent: 25,
      annualExpenses: 6500,
      workingWeeksPerYear: 46,
      hoursPerWeek: 38,
      billableRatioPercent: 62,
      profitBufferPercent: 18,
    },
    retainerPreset: {
      hourlyRate: 75,
      monthlyHours: 24,
      commitmentMonths: 3,
      discountPercent: 5,
      slaPremiumPercent: 15,
      rolloverCapPercent: 10,
    },
    faqs: [
      {
        question: 'How should social media managers handle weekend comment moderation?',
        answer:
          'Treat weekend or same-hour response expectations as an explicit SLA add-on (+15%–30%) rather than silently absorbing unpaid hours.',
      },
    ],
    ctaLabel: 'Model social retainer',
  },
  {
    slug: '/calculators/wordpress-developer-rate',
    title: 'Freelance WordPress Developer Rate Calculator | RateForge',
    metaDescription:
      'Calculate freelance WordPress theme, WooCommerce, Elementor, and maintenance retainer rates sustainably.',
    h1: 'Freelance WordPress Developer Rate Calculator',
    eyebrow: 'Role Preset · WordPress & WooCommerce',
    subtitle:
      'Price custom themes, migrations, WooCommerce builds, and monthly care-plan retainers without undercharging for QA and plugin updates.',
    defaultTab: 'quote',
    benchmarkNote:
      'Independent WordPress developers commonly bill $65–$135/hr plus $150–$600/mo care-plan retainers per site.',
    ratePreset: {
      targetTakeHome: 78000,
      taxRatePercent: 27,
      annualExpenses: 7500,
      workingWeeksPerYear: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 66,
      profitBufferPercent: 18,
    },
    quotePreset: {
      projectTitle: 'Custom WordPress Site & Care Plan',
      defaultHourlyRate: 105,
      items: [
        { id: 'wp-1', title: 'Sitemap, wireframes & staging setup', hours: 8 },
        { id: 'wp-2', title: 'Custom theme blocks & responsive QA', hours: 24 },
        { id: 'wp-3', title: 'Speed optimization, SEO & launch', hours: 10 },
      ],
    },
    faqs: [
      {
        question: 'Should WordPress developers sell monthly care plans?',
        answer:
          'Yes—bundling backups, security updates, and 1–2 small edits into a $150–$450/mo plan creates high-margin recurring revenue.',
      },
    ],
    ctaLabel: 'Price WP build',
  },
  {
    slug: '/calculators/motion-designer-rate',
    title: 'Freelance Motion Designer & Animator Rate Calculator | RateForge',
    metaDescription:
      'Calculate 2D/3D motion graphics, After Effects, explainer video, and SaaS product animation day rates.',
    h1: 'Freelance Motion Designer Rate Calculator',
    eyebrow: 'Role Preset · Motion Graphics & 3D',
    subtitle:
      'Account for GPU rendering rigs, Cinema 4D/After Effects plugins, music licensing, and storyboard revisions before sending animation quotes.',
    defaultTab: 'rate',
    benchmarkNote:
      'Senior motion designers often bill $85–$165/hr ($680–$1,320/day) and carry higher hardware/plugin costs ($12k–$20k/yr).',
    ratePreset: {
      targetTakeHome: 88000,
      taxRatePercent: 28,
      annualExpenses: 16000,
      workingWeeksPerYear: 46,
      hoursPerWeek: 40,
      billableRatioPercent: 62,
      profitBufferPercent: 18,
    },
    faqs: [
      {
        question: 'Why should motion designers cap storyboard and animation revisions?',
        answer:
          'Re-rendering animated scenes costs far more time than tweaking a static mockup. Approve script → storyboard → styleframes before final animation.',
      },
    ],
    ctaLabel: 'Customize motion rate',
  },
  {
    slug: '/calculators/podcast-editor-rate',
    title: 'Freelance Podcast Editor Rate & Retainer Calculator | RateForge',
    metaDescription:
      'Price podcast audio/video editing, show notes, clips, and monthly episode production retainers sustainably.',
    h1: 'Freelance Podcast Editor Rate Calculator',
    eyebrow: 'Role Preset · Audio & Podcast Production',
    subtitle:
      'Turn per-episode editing into profitable monthly retainers covering audio cleanup, YouTube video sync, and short-form social clips.',
    defaultTab: 'retainer',
    benchmarkNote:
      'Dedicated podcast producers commonly charge $1,200–$3,500/mo for 4 weekly audio+video episodes with clips.',
    ratePreset: {
      targetTakeHome: 66000,
      taxRatePercent: 25,
      annualExpenses: 9500,
      workingWeeksPerYear: 46,
      hoursPerWeek: 38,
      billableRatioPercent: 66,
      profitBufferPercent: 16,
    },
    retainerPreset: {
      hourlyRate: 75,
      monthlyHours: 24,
      commitmentMonths: 6,
      discountPercent: 5,
      slaPremiumPercent: 10,
      rolloverCapPercent: 10,
    },
    faqs: [
      {
        question: 'Should podcast editors charge per episode or monthly retainer?',
        answer:
          'Monthly retainers smooth your cash flow and keep hosts committed to a consistent release calendar.',
      },
    ],
    ctaLabel: 'Model podcast retainer',
  },
  {
    slug: '/calculators/fractional-cfo-rate',
    title: 'Fractional CFO & Finance Consultant Rate Calculator | RateForge',
    metaDescription:
      'Calculate fractional CFO monthly retainers, board reporting advisory fees, and fundraising prep sprint pricing.',
    h1: 'Fractional CFO Rate & Retainer Calculator',
    eyebrow: 'Role Preset · Finance & Executive Advisory',
    subtitle:
      'Price strategic finance leadership, cash-flow forecasting, and investor modeling around executive impact instead of commodity bookkeeping hours.',
    defaultTab: 'retainer',
    benchmarkNote:
      'Fractional CFOs commonly bill $175–$350/hr effective rates or $3,500–$12,000+/mo advisory retainers.',
    ratePreset: {
      targetTakeHome: 165000,
      taxRatePercent: 32,
      annualExpenses: 15000,
      workingWeeksPerYear: 46,
      hoursPerWeek: 36,
      billableRatioPercent: 58,
      profitBufferPercent: 25,
    },
    retainerPreset: {
      hourlyRate: 225,
      monthlyHours: 20,
      commitmentMonths: 6,
      discountPercent: 5,
      slaPremiumPercent: 20,
      rolloverCapPercent: 0,
    },
    faqs: [
      {
        question: 'Should fractional executives allow unused hours to roll over?',
        answer:
          'Generally no (0% rollover). Clients pay for guaranteed executive availability and strategic access, not a bank of junior labor hours.',
      },
    ],
    ctaLabel: 'Model CFO retainer',
  },
];

export function findSeoPageByPath(pathname: string): SeoPageConfig {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return SEO_PAGES.find((p) => p.slug === normalized) ?? SEO_PAGES[0];
}
