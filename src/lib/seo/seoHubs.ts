import type { CategoryColorToken } from '../../types/resource.ts';
import type { SeoFaqItem } from './faqs.ts';

export interface BadgeOption {
  id: 'listed' | 'verified' | 'no-card';
  label: string;
  description: string;
  svgPath: string;
  alt: string;
  width: number;
  height: number;
}

export const BADGE_OPTIONS: readonly BadgeOption[] = [
  {
    id: 'listed',
    label: 'Listed on FreeStack',
    description: 'Clean pill badge for any open-source repository, MCP server, API, or SaaS free tier.',
    svgPath: '/badges/listed-on-freestack.svg',
    alt: 'Listed on FreeStack',
    width: 166,
    height: 24,
  },
  {
    id: 'verified',
    label: 'Verified Free Tier',
    description: 'Highlight that your listing is link-verified against official HTTPS documentation.',
    svgPath: '/badges/verified-free-tier.svg',
    alt: 'FreeStack: Verified Free Tier',
    width: 188,
    height: 24,
  },
  {
    id: 'no-card',
    label: 'No Card Required',
    description: 'Signal to developers immediately that they can start without entering a billing card.',
    svgPath: '/badges/no-credit-card.svg',
    alt: 'FreeStack: No Card Required',
    width: 182,
    height: 24,
  },
];

export interface AlternativeHubDefinition {
  slug: string;
  targetName: string;
  title: string;
  description: string;
  heading: string;
  summary: string;
  editorialNote: string;
  accentColor: CategoryColorToken;
  offerSlugs: readonly string[];
  faqs: readonly SeoFaqItem[];
}

export const ALTERNATIVE_HUBS: readonly AlternativeHubDefinition[] = [
  {
    slug: 'claude-code',
    targetName: 'Claude Code',
    title: 'Free Claude Code Alternatives (2026) | FreeStack',
    description:
      'Replace Claude Code for $0 with verified open-source coding agents and free gateways: OpenCode Zen, Aider, Cline, Kilo AI, and Continue.',
    heading: 'Free Claude Code Alternatives for Agentic Coding',
    summary:
      'Open-source terminal and IDE coding agents you can pair with free LLM APIs to edit files, run commands, and review diffs at $0 cost.',
    editorialNote:
      'Pair Aider (Git-aware terminal coding) or OpenCode Zen (free coding gateway) with Cline and Continue in VS Code when you want agentic workflows without a monthly Claude subscription.',
    accentColor: 'tangerine',
    offerSlugs: [
      'opencode-zen-free-coding-gateway',
      'aider-terminal-ai-pair-programmer',
      'cline-open-source-ide-coding-agent',
      'kilo-ai-opencode-zen-llm7-gateways',
      'continue-open-source-ai-code-assistant',
    ],
    faqs: [
      {
        question: 'What is the closest free alternative to Claude Code?',
        answer:
          'Aider offers Git-aware terminal pair programming similar to Claude Code, while OpenCode Zen and Cline provide free agentic coding workflows powered by zero-cost or bring-your-own LLM APIs.',
      },
      {
        question: 'Do these Claude Code alternatives require a credit card?',
        answer:
          'All five listed tools are free and open source or offer no-card free gateways. Check each listing card for current quota and API key rules.',
      },
    ],
  },
  {
    slug: 'cursor',
    targetName: 'Cursor',
    title: 'Free Cursor Alternatives for AI Coding | FreeStack',
    description:
      'Compare verified free Cursor alternatives including Cline, Aider, Continue, and student options — with transparent limits and no trial bait.',
    heading: 'Free Cursor Alternatives for AI Coding',
    summary:
      'Open-source coding agents, VS Code extensions, and zero-cost AI editor tiers you can pair with free LLM APIs without paying a monthly subscription.',
    editorialNote:
      'Developers look for Cursor alternatives when monthly request caps run out or when they prefer open-source editors where they can bring their own API keys. Pair Cline, Aider, or Continue with free tiers from Google AI Studio, Groq, Cerebras, or OpenRouter to keep coding costs at $0.',
    accentColor: 'sky-blue',
    offerSlugs: [
      'cline-open-source-ide-coding-agent',
      'aider-terminal-ai-pair-programmer',
      'continue-open-source-ai-code-assistant',
      'cursor-ai-code-editor-free',
      'cursor-pro-student-free',
    ],
    faqs: [
      {
        question: 'What is the best open-source alternative to Cursor?',
        answer:
          'Cline (for VS Code agentic editing), Aider (for terminal Git-aware pair programming), and Continue (for IDE autocomplete and chat) are popular open-source alternatives you can connect to free LLM APIs.',
      },
      {
        question: 'Can I use these Cursor alternatives without a credit card?',
        answer:
          'Yes. Open-source extensions like Cline, Aider, and Continue cost $0 to install and work with no-credit-card LLM API tiers indexed in FreeStack.',
      },
    ],
  },
  {
    slug: 'github-copilot',
    targetName: 'GitHub Copilot',
    title: 'Free GitHub Copilot Alternatives (2026) | FreeStack',
    description:
      'Compare verified free GitHub Copilot alternatives including Windsurf, Continue, Cline, Zed, and GitHub Copilot Pro for verified students.',
    heading: 'Free GitHub Copilot Alternatives for Developers',
    summary:
      'Free AI editors, open-source autocomplete extensions, and student programs with transparent usage limits and zero forced billing.',
    editorialNote:
      'Windsurf and Zed provide fast built-in free AI workflows, while Continue and Cline stay open source inside VS Code. Enrolled students can also claim GitHub Copilot Pro at $0 through the GitHub Student Developer Pack.',
    accentColor: 'sky-blue',
    offerSlugs: [
      'windsurf-agentic-ide-free',
      'continue-open-source-ai-code-assistant',
      'cline-open-source-ide-coding-agent',
      'zed-high-performance-editor',
      'github-copilot-pro-students',
    ],
    faqs: [
      {
        question: 'Which free GitHub Copilot alternative is fully open source?',
        answer:
          'Continue and Cline are open-source VS Code extensions where you can connect free LLM APIs or local models with full transparency.',
      },
      {
        question: 'Can students still get GitHub Copilot for free?',
        answer:
          'Yes—verified students can activate GitHub Copilot Pro at zero cost through GitHub Education.',
      },
    ],
  },
  {
    slug: 'heroku',
    targetName: 'Heroku',
    title: 'Free Heroku Alternatives for Hosting | FreeStack',
    description:
      'Deploy web apps, Docker containers, and APIs on verified free Heroku alternatives including Render, Coolify, Dokploy, and Oracle Cloud.',
    heading: 'Free Heroku Alternatives for App Hosting',
    summary:
      'Since Heroku retired its free dynos, these always-free PaaS platforms, edge networks, and open-source self-hostable tools fill the gap.',
    editorialNote:
      'For static sites and edge functions, Cloudflare Pages offers unmetered bandwidth without cold-start penalties. For containers and backend APIs, Render provides free web services, while Coolify and Dokploy turn any VPS—such as Oracle Cloud Always Free—into a Heroku-style dashboard.',
    accentColor: 'grass-green',
    offerSlugs: [
      'render-free-web-services-static',
      'cloudflare-pages-workers',
      'coolify-open-source-heroku-vercel',
      'dokploy-open-source-paas-docker',
      'oracle-cloud-always-free',
    ],
    faqs: [
      {
        question: 'What is the closest free replacement for Heroku dynos?',
        answer:
          'Render offers free web services and static sites with Git deploys. If you want zero sleep limits and own a VPS, open-source PaaS tools like Coolify or Dokploy replicate Heroku workflows.',
      },
      {
        question: 'Which free Heroku alternative needs no credit card?',
        answer:
          'Check each listing card on FreeStack for its current payment card status—some cloud providers waive billing cards for starter static/edge tiers while VPS providers may require card verification.',
      },
    ],
  },
  {
    slug: 'vercel',
    targetName: 'Vercel',
    title: 'Free Vercel Alternatives for Deploys | FreeStack',
    description:
      'Compare verified free Vercel alternatives including Cloudflare Pages, Netlify, Render, Deno Deploy, and GitHub Pages with real bandwidth limits.',
    heading: 'Free Vercel Alternatives for Frontend & Edge',
    summary:
      'Fast Git-connected hosting platforms and edge runtimes with generous free bandwidth, commercial use rules, and transparent quotas.',
    editorialNote:
      'Teams evaluate Vercel alternatives for commercial-use policies on hobby tiers, bandwidth caps, or serverless execution time. Cloudflare Pages & Workers, Netlify Starter, Render, Deno Deploy, and GitHub Pages each excel at different workloads from static docs to full-stack edge apps.',
    accentColor: 'sky-blue',
    offerSlugs: [
      'cloudflare-pages-workers',
      'netlify-starter-free-hosting',
      'render-free-web-services-static',
      'deno-deploy-edge-serverless',
      'github-pages-static',
    ],
    faqs: [
      {
        question: 'Which free Vercel alternative has generous bandwidth?',
        answer:
          'Cloudflare Pages provides global CDN hosting with unmetered static bandwidth on its free plan, making it a strong default for high-traffic docs and SPAs.',
      },
      {
        question: 'Can I deploy commercial projects on these free hosting tiers?',
        answer:
          'Always verify each provider’s latest acceptable-use policy via the official documentation link attached to every FreeStack listing before launching commercial traffic.',
      },
    ],
  },
  {
    slug: 'openai-api',
    targetName: 'OpenAI API',
    title: 'Free OpenAI API Alternatives (No Card) | FreeStack',
    description:
      'Build AI apps with free OpenAI-compatible LLM APIs: Gemini API, Groq, Cerebras, OpenRouter, NVIDIA NIM, and SambaNova with cited quotas.',
    heading: 'Free OpenAI API Alternatives',
    summary:
      'Production-capable free LLM inference tiers—many OpenAI-SDK compatible—so you can prototype agents, RAG, and chat apps for $0.',
    editorialNote:
      'Most providers below expose OpenAI-compatible REST endpoints, letting you switch by changing a base URL and API key. Compare rate limits, context windows, and whether your prompts may be used for training inside each provider’s official docs before shipping user data.',
    accentColor: 'bubblegum-pink',
    offerSlugs: [
      'google-ai-studio-gemini-free',
      'groq-cloud-free-tier',
      'cerebras-inference-free-api',
      'openrouter-free-models-gateway',
      'nvidia-nim-free-api-catalog',
      'sambanova-cloud-free-api',
    ],
    faqs: [
      {
        question: 'Which free LLM APIs are OpenAI SDK compatible?',
        answer:
          'Groq, Cerebras, OpenRouter, NVIDIA NIM, SambaNova, and Google Gemini all provide OpenAI-compatible chat endpoints or lightweight SDK adapters.',
      },
      {
        question: 'Do these free AI APIs require a credit card?',
        answer:
          'Check each listing’s payment card badge on FreeStack—most developer free tiers on this page let you generate an API key without entering a billing card.',
      },
    ],
  },
  {
    slug: 'notion',
    targetName: 'Notion',
    title: 'Free Notion Alternatives (Open Source) | FreeStack',
    description:
      'Explore open-source and local-first Notion alternatives: AFFiNE, Docmost, Huly, AppFlowy, Obsidian, and Logseq with zero vendor lock-in.',
    heading: 'Free Notion Alternatives for Docs & Wikis',
    summary:
      'Open-source workspaces, Markdown vaults, and collaborative team wikis that give you full ownership of notes, docs, and project databases.',
    editorialNote:
      'Local-first Markdown tools like Obsidian and Logseq never lock your notes behind proprietary exports, while AFFiNE, AppFlowy, Docmost, and Huly offer self-hostable docs, whiteboards, and databases for teams migrating off Notion.',
    accentColor: 'sunshine-yellow',
    offerSlugs: [
      'affine-open-source-notion-miro-workspace',
      'docmost-open-source-collaborative-wiki',
      'huly-open-source-all-in-one-platform',
      'appflowy-open-source-ai-workspace',
      'obsidian-markdown-knowledge-base',
      'logseq-open-source-knowledge-graph',
    ],
    faqs: [
      {
        question: 'Which free Notion alternative works completely offline?',
        answer:
          'Obsidian and Logseq store your notes as plain local Markdown files, keeping them fast, private, and usable completely offline without an account.',
      },
      {
        question: 'Which alternatives support collaborative team wikis?',
        answer:
          'Docmost, AFFiNE, and Huly are open-source options built for real-time team editing and self-hosting.',
      },
    ],
  },
  {
    slug: 'postman',
    targetName: 'Postman',
    title: 'Free Postman Alternatives for APIs | FreeStack',
    description:
      'Compare lightweight, open-source Postman alternatives like Hoppscotch and Bruno with Git-friendly collections and zero forced cloud sync.',
    heading: 'Free Postman Alternatives for API Testing',
    summary:
      'Fast, offline-first, and Git-friendly API clients that let you test REST and GraphQL endpoints without mandatory cloud accounts.',
    editorialNote:
      'Bruno stores collections directly as plain text files inside your Git repository, while Hoppscotch runs cleanly in the browser or desktop without heavy startup overhead.',
    accentColor: 'tangerine',
    offerSlugs: [
      'hoppscotch-api-client',
      'bruno-git-friendly-api-client',
      'postman-free-api-platform',
    ],
    faqs: [
      {
        question: 'What is the best Git-friendly Postman alternative?',
        answer:
          'Bruno saves API collections directly as plain-text files in a folder you can version-control in Git alongside your application code.',
      },
      {
        question: 'Is there a free browser-based Postman alternative?',
        answer:
          'Yes—Hoppscotch is open source and runs directly in the browser or as a lightweight desktop client.',
      },
    ],
  },
  {
    slug: 'figma',
    targetName: 'Figma',
    title: 'Free Figma Alternatives for UI Design | FreeStack',
    description:
      'Discover open-source and free Figma alternatives including Penpot, Excalidraw, shadcn/ui primitives, and Figma Starter plan limits.',
    heading: 'Free Figma Alternatives for Design & UI',
    summary:
      'Open-source vector design tools, collaborative whiteboards, and copy-paste React UI component kits for solo builders and teams.',
    editorialNote:
      'Penpot is the closest open-source SVG/CSS-native counterpart to Figma for teams avoiding seat-based pricing. For wireframing and architecture diagrams, Excalidraw stays fast and login-free, while shadcn/ui accelerates moving straight to React and Tailwind code.',
    accentColor: 'bubblegum-pink',
    offerSlugs: [
      'penpot-open-design',
      'excalidraw-whiteboard',
      'shadcn-ui-component-primitives',
      'figma-starter-plan',
    ],
    faqs: [
      {
        question: 'What is the best open-source alternative to Figma?',
        answer:
          'Penpot is built on open web standards (SVG, CSS Grid, Flexbox) and can be self-hosted or used free in the cloud without per-seat lock-in.',
      },
    ],
  },
  {
    slug: 'firebase',
    targetName: 'Firebase',
    title: 'Free Firebase Alternatives (SQL & BaaS) | FreeStack',
    description:
      'Compare open-source Firebase alternatives with generous free tiers: Supabase, Appwrite, PocketBase, Convex, and Firebase Spark limits.',
    heading: 'Free Firebase Alternatives for Backend & Auth',
    summary:
      'Relational Postgres backends, single-file Go servers, and reactive TypeScript platforms you can self-host or launch on permanent free tiers.',
    editorialNote:
      'Developers move beyond Firebase when they want relational SQL, open-source self-hosting, or predictable free quotas. Supabase gives you Postgres + Auth + Storage, Appwrite brings a full open-source BaaS, PocketBase fits in a single Go binary, and Convex offers reactive TypeScript functions.',
    accentColor: 'grass-green',
    offerSlugs: [
      'supabase-free-plan',
      'appwrite-cloud-open-source-baas',
      'pocketbase-single-file-go-backend',
      'convex-reactive-backend-database',
      'firebase-spark-firestore-baas',
    ],
    faqs: [
      {
        question: 'Which free Firebase alternative uses PostgreSQL?',
        answer:
          'Supabase provides a managed PostgreSQL database on its free tier with built-in authentication, row-level security, storage, and edge functions.',
      },
      {
        question: 'Which alternative is easiest to self-host cheaply?',
        answer:
          'PocketBase runs as a single Go executable with embedded SQLite, making it ideal for low-cost VPS deployments or side projects.',
      },
    ],
  },
  {
    slug: 'auth0',
    targetName: 'Auth0',
    title: 'Free Auth0 Alternatives for User Auth | FreeStack',
    description:
      'Compare verified free Auth0 alternatives for authentication: Clerk, Keycloak, Supabase Auth, and Appwrite with MAU limits and card rules.',
    heading: 'Free Auth0 Alternatives for Authentication',
    summary:
      'Drop-in hosted auth, OAuth/OIDC servers, and integrated BaaS authentication options that scale generously before you pay.',
    editorialNote:
      'Choose Clerk for drop-in React/Next.js components, Auth0 when you need broad enterprise presets, Supabase or Appwrite when bundling database + auth together, or Keycloak when self-hosting full OIDC/SAML SSO with zero MAU limits.',
    accentColor: 'sky-blue',
    offerSlugs: [
      'clerk-free-authentication-user-mgmt',
      'auth0-free-identity-platform',
      'keycloak-open-source-iam-sso',
      'supabase-free-plan',
      'appwrite-cloud-open-source-baas',
    ],
    faqs: [
      {
        question: 'Which free auth provider offers unlimited self-hosted users?',
        answer:
          'Keycloak is CNCF open-source IAM supporting OAuth 2.0, OIDC, and SAML 2.0 with no per-MAU vendor billing when self-hosted.',
      },
    ],
  },
  {
    slug: 'sentry',
    targetName: 'Sentry',
    title: 'Free Sentry Alternatives for Monitoring | FreeStack',
    description:
      'Compare free error tracking and uptime monitoring alternatives to Sentry, including GlitchTip, Uptime Kuma, and Sentry Developer free limits.',
    heading: 'Free Sentry Alternatives for Error Tracking',
    summary:
      'Open-source Sentry-compatible trackers, self-hosted uptime monitors, and developer free plans for keeping production apps healthy.',
    editorialNote:
      'GlitchTip implements Sentry’s SDK protocol so you can self-host error tracking with minimal code changes, while Uptime Kuma handles status pages and HTTP/TCP uptime alerts.',
    accentColor: 'tangerine',
    offerSlugs: [
      'glitchtip-open-source-error-tracking',
      'uptime-kuma-open-source-monitoring',
      'sentry-developer-error-tracking',
    ],
    faqs: [
      {
        question: 'Is GlitchTip compatible with existing Sentry SDKs?',
        answer:
          'Yes—GlitchTip accepts events directly from standard Sentry SDKs, making migration a DSN configuration change.',
      },
    ],
  },
  {
    slug: 'zapier',
    targetName: 'Zapier',
    title: 'Free Zapier Alternatives for Automation | FreeStack',
    description:
      'Automate APIs and AI agents for $0 with open-source Zapier alternatives including n8n Community Edition and Activepieces.',
    heading: 'Free Zapier Alternatives for Workflow Automation',
    summary:
      'Visual node-based workflow builders and AI agent orchestrators you can self-host without paying per-task fees.',
    editorialNote:
      'Self-hosting n8n or Activepieces removes strict monthly task limits and gives you full control over API keys, webhooks, and custom code nodes.',
    accentColor: 'grass-green',
    offerSlugs: [
      'n8n-workflow-automation-self-hosted',
      'activepieces-open-source-zapier-alternative',
    ],
    faqs: [
      {
        question: 'Which open-source Zapier alternative is best for AI agents?',
        answer:
          'n8n Community Edition includes native AI agent nodes and 400+ integrations, while Activepieces offers an MIT-licensed visual builder for team automations.',
      },
    ],
  },
  {
    slug: 'jira',
    targetName: 'Jira',
    title: 'Free Jira Alternatives for Dev Teams | FreeStack',
    description:
      'Compare fast, free Jira alternatives including Linear, Plane, Huly, and Focalboard for issue tracking, sprints, and roadmaps.',
    heading: 'Free Jira Alternatives for Issue Tracking',
    summary:
      'Lightweight sprint trackers and open-source project boards built for speed instead of slow enterprise configuration.',
    editorialNote:
      'Linear sets the bar for keyboard-first cloud issue tracking on small teams, while Plane, Huly, and Focalboard let teams self-host issues, cycles, and Kanban boards with zero per-seat vendor costs.',
    accentColor: 'sunshine-yellow',
    offerSlugs: [
      'linear-free-issue-tracking',
      'plane-open-source-jira-linear-alternative',
      'huly-open-source-all-in-one-platform',
      'focalboard-open-source-project-boards',
    ],
    faqs: [
      {
        question: 'Which free Jira alternative is open source and self-hostable?',
        answer:
          'Plane, Huly, and Focalboard are open-source project trackers you can self-host on your own infrastructure.',
      },
    ],
  },
  {
    slug: 'mongodb',
    targetName: 'MongoDB Atlas',
    title: 'Free MongoDB Atlas Alternatives (2026) | FreeStack',
    description:
      'Compare verified free MongoDB alternatives including FerretDB, Appwrite, CockroachDB, Filess.io, and MongoDB Atlas M0 free forever cluster.',
    heading: 'Free MongoDB Atlas Alternatives for Databases',
    summary:
      'Open-source wire-compatible document layers, serverless SQL databases, and always-free cloud clusters with clear storage limits.',
    editorialNote:
      'FerretDB lets you run MongoDB workloads on top of open-source PostgreSQL. Appwrite and CockroachDB offer generous free managed tiers when you prefer relational or integrated BaaS storage.',
    accentColor: 'grass-green',
    offerSlugs: [
      'ferretdb-open-source-mongodb-postgres',
      'appwrite-cloud-open-source-baas',
      'cockroachdb-cloud-free-serverless',
      'filess-io-free-sql-databases',
      'mongodb-atlas-free-forever-m0',
    ],
    faqs: [
      {
        question: 'What is the best open-source replacement for MongoDB?',
        answer:
          'FerretDB translates MongoDB wire-protocol queries into PostgreSQL, giving you a truly open-source license without SSPL restrictions.',
      },
      {
        question: 'Does MongoDB Atlas still have a permanent free tier?',
        answer:
          'Yes—the M0 shared cluster stays free forever with 512 MB storage and no credit card required.',
      },
    ],
  },
  {
    slug: 'redis',
    targetName: 'Redis',
    title: 'Free Redis Alternatives (Valkey & More) | FreeStack',
    description:
      'Compare open-source and serverless free Redis alternatives: Valkey, Dragonfly, KeyDB, Upstash, Aiven Valkey, and Redis Cloud free tier.',
    heading: 'Free Redis Alternatives for Caching & Queues',
    summary:
      'Drop-in Linux Foundation forks, multi-threaded in-memory stores, and serverless Redis-compatible free tiers with zero card friction.',
    editorialNote:
      'Valkey is the Linux Foundation open-source fork of Redis backed by major cloud providers. Dragonfly and KeyDB add multi-threaded throughput for self-hosters, while Upstash offers pay-per-request serverless free quotas.',
    accentColor: 'bubblegum-pink',
    offerSlugs: [
      'valkey-open-source-in-memory-store',
      'dragonfly-modern-in-memory-datastore',
      'keydb-multithreaded-redis',
      'upstash-serverless-redis-kafka',
      'aiven-free-postgresql-mysql',
      'redis-cloud-free-open-source',
    ],
    faqs: [
      {
        question: 'Is Valkey a drop-in replacement for Redis?',
        answer:
          'Yes—Valkey maintains protocol compatibility with existing Redis clients while staying strictly open source under the BSD license.',
      },
      {
        question: 'Which free Redis alternative works best on serverless edge apps?',
        answer:
          'Upstash exposes REST and Redis protocols designed for serverless runtimes with a permanent free tier requiring no credit card.',
      },
    ],
  },
  {
    slug: 'airtable',
    targetName: 'Airtable',
    title: 'Free Airtable Alternatives (Open Source) | FreeStack',
    description:
      'Replace Airtable for $0 with open-source spreadsheet databases: NocoDB, Baserow, Grist, Teable, and Airtable Free plan limits.',
    heading: 'Free Airtable Alternatives for Smart Databases',
    summary:
      'Open-source collaborative spreadsheet databases built on PostgreSQL and Python so your rows, forms, and views stay unrestricted.',
    editorialNote:
      'NocoDB and Teable attach a spreadsheet interface directly on top of your own Postgres, MySQL, or SQLite tables. Baserow and Grist excel for team apps and Python-powered formulas.',
    accentColor: 'sunshine-yellow',
    offerSlugs: [
      'nocodb-open-source-airtable-alternative',
      'baserow-open-source-no-code-database',
      'grist-open-source-relational-spreadsheet',
      'teable-nextjs-postgres-airtable-alternative',
      'airtable-free-connected-apps-database',
    ],
    faqs: [
      {
        question: 'Which free Airtable alternative connects to PostgreSQL?',
        answer:
          'NocoDB and Teable both turn existing PostgreSQL tables into fast, real-time collaborative spreadsheet views with REST APIs.',
      },
    ],
  },
  {
    slug: 'slack',
    targetName: 'Slack',
    title: 'Free Slack Alternatives for Dev Teams | FreeStack',
    description:
      'Compare free and open-source Slack alternatives without 90-day message limits: Mattermost, Element/Matrix, Rocket.Chat, Discord, and Huly.',
    heading: 'Free Slack Alternatives for Team Chat',
    summary:
      'Self-hostable open-source team messengers and free community workspaces without locked message history or per-seat bills.',
    editorialNote:
      'Mattermost and Rocket.Chat replicate Slack channels and slash commands on your own server. Element runs on the federated encrypted Matrix protocol, while Discord stays free for small dev communities with voice and screen share.',
    accentColor: 'bubblegum-pink',
    offerSlugs: [
      'mattermost-open-source-team-collaboration',
      'element-matrix-decentralized-secure-chat',
      'rocket-chat-open-source-communications',
      'discord-free-communities-voice-screen',
      'huly-open-source-all-in-one-platform',
      'slack-free-team-messaging',
    ],
    faqs: [
      {
        question: 'Which free Slack alternative keeps unlimited message history?',
        answer:
          'Self-hosted open-source options like Mattermost, Rocket.Chat, and Element/Matrix store full history on your infrastructure with no 90-day cutoff.',
      },
    ],
  },
  {
    slug: 'datadog',
    targetName: 'Datadog',
    title: 'Free Datadog Alternatives (Observability) | FreeStack',
    description:
      'Compare verified free Datadog alternatives for metrics, logs, and traces: Grafana Cloud, Prometheus, OpenObserve, Better Stack, and Axiom.',
    heading: 'Free Datadog Alternatives for Observability',
    summary:
      'Open-source metrics stacks, log analytics engines, and generous cloud free tiers to monitor production without surprise host fees.',
    editorialNote:
      'Grafana Cloud pairs dashboards, Loki logs, and Tempo traces on a permanent free tier. Prometheus and OpenObserve are ideal for self-hosters seeking full control over retention and alert rules.',
    accentColor: 'tangerine',
    offerSlugs: [
      'grafana-cloud-free-observability',
      'prometheus-monitoring-alerting',
      'openobserve-logs-metrics-traces',
      'better-stack-uptime-logs-free',
      'axiom-serverless-log-analytics',
      'datadog-pro-github-student',
    ],
    faqs: [
      {
        question: 'Can I replace Datadog logs and metrics for $0?',
        answer:
          'Yes—combining Grafana Cloud Free or self-hosted Prometheus and OpenObserve covers metrics, logs, dashboards, and alerts without per-host billing.',
      },
    ],
  },
  {
    slug: 'confluence',
    targetName: 'Confluence',
    title: 'Free Confluence Alternatives (Wikis & Docs) | FreeStack',
    description:
      'Compare open-source and free Confluence alternatives: Docmost, BookStack, AFFiNE, Anytype, Docusaurus, and Confluence Free limits.',
    heading: 'Free Confluence Alternatives for Team Wikis',
    summary:
      'Open-source knowledge bases, encrypted local-first workspaces, and docs-as-code frameworks for engineering teams.',
    editorialNote:
      'Docmost and BookStack offer self-hosted hierarchical wiki spaces built for fast onboarding. For public developer docs stored in Git, Docusaurus keeps documentation reviewable in pull requests.',
    accentColor: 'sky-blue',
    offerSlugs: [
      'docmost-open-source-collaborative-wiki',
      'bookstack-self-hosted-wiki-platform',
      'affine-open-source-notion-miro-workspace',
      'anytype-local-first-p2p-workspace',
      'docusaurus-meta-documentation-generator',
      'atlassian-confluence-free-wiki',
    ],
    faqs: [
      {
        question: 'What is the best self-hosted open-source Confluence alternative?',
        answer:
          'Docmost offers modern real-time collaborative wiki pages and spaces, while BookStack organizes documentation cleanly into shelves, books, and chapters.',
      },
    ],
  },
];

export interface ComparisonHubDefinition {
  slug: string;
  title: string;
  description: string;
  heading: string;
  summary: string;
  leftSlug: string;
  rightSlug: string;
  verdict: string;
  accentColor: CategoryColorToken;
  faqs: readonly SeoFaqItem[];
}

export const COMPARISON_HUBS: readonly ComparisonHubDefinition[] = [
  {
    slug: 'supabase-vs-neon',
    title: 'Supabase vs Neon Free Tier (2026) | FreeStack',
    description:
      'Side-by-side comparison of Supabase vs Neon free PostgreSQL tiers, credit card rules, usage quotas, and official pricing citations.',
    heading: 'Supabase vs Neon — Free Tier Comparison',
    summary:
      'Compare Postgres storage, auth/storage extras, and payment card rules to choose the right free database for your next app.',
    leftSlug: 'supabase-free-plan',
    rightSlug: 'neon-serverless-postgres',
    verdict:
      'Choose Supabase if you want an all-in-one backend (Postgres + Auth + Storage + Edge Functions). Choose Neon if you only need serverless PostgreSQL with database branching.',
    accentColor: 'grass-green',
    faqs: [
      {
        question: 'Should I choose Supabase or Neon for a free Postgres project?',
        answer:
          'Pick Supabase for bundled authentication, file storage, and APIs. Pick Neon for dedicated serverless Postgres with copy-on-write branching for preview environments.',
      },
    ],
  },
  {
    slug: 'cloudflare-pages-vs-vercel',
    title: 'Cloudflare Pages vs Vercel Free Tier | FreeStack',
    description:
      'Compare Cloudflare Pages & Workers vs Vercel Hobby free hosting tiers: bandwidth limits, edge runtimes, card rules, and official docs.',
    heading: 'Cloudflare Pages vs Vercel — Free Tier Comparison',
    summary:
      'Side-by-side comparison of two leading Jamstack and edge hosting platforms for static sites, APIs, and serverless apps.',
    leftSlug: 'cloudflare-pages-workers',
    rightSlug: 'vercel-hobby',
    verdict:
      'Choose Cloudflare Pages for unmetered static bandwidth, Workers edge compute, and strict $0 predictability. Choose Vercel Hobby for tight Next.js developer experience.',
    accentColor: 'sky-blue',
    faqs: [
      {
        question: 'Which free hosting tier offers better bandwidth predictability?',
        answer:
          'Cloudflare Pages offers unmetered static bandwidth on its free tier, making it popular for public docs, directories, and high-traffic static apps.',
      },
    ],
  },
  {
    slug: 'groq-vs-cerebras',
    title: 'Groq vs Cerebras Free LLM API (2026) | FreeStack',
    description:
      'Compare GroqCloud vs Cerebras Inference free LLM API tiers, rate limits, card requirements, and official developer documentation.',
    heading: 'Groq vs Cerebras — Free LLM API Comparison',
    summary:
      'Compare two ultra-fast AI inference free tiers designed for low-latency coding agents, chatbots, and real-time voice workflows.',
    leftSlug: 'groq-cloud-free-tier',
    rightSlug: 'cerebras-inference-free-api',
    verdict:
      'Both specialize in high-speed inference on open-weight models. Check current daily token and request-per-minute limits on their linked official docs before routing production fallbacks.',
    accentColor: 'bubblegum-pink',
    faqs: [
      {
        question: 'Can I use both Groq and Cerebras together for higher free throughput?',
        answer:
          'Yes—because both expose OpenAI-compatible APIs, you can configure automatic failover between free tiers to stay within rate limits.',
      },
    ],
  },
  {
    slug: 'turso-vs-supabase',
    title: 'Turso vs Supabase Free Tier (2026) | FreeStack',
    description:
      'Compare Turso (edge libSQL/SQLite) vs Supabase (PostgreSQL BaaS) free tiers, card rules, limits, and ideal developer use cases.',
    heading: 'Turso vs Supabase — Free Database Comparison',
    summary:
      'Edge-replicated SQLite vs full-featured managed PostgreSQL—compare free quotas and trade-offs side by side.',
    leftSlug: 'turso-starter-libsql',
    rightSlug: 'supabase-free-plan',
    verdict:
      'Choose Turso for multi-tenant SQLite databases with ultra-low read latency. Choose Supabase when your app needs PostgreSQL extensions, built-in auth, and storage.',
    accentColor: 'grass-green',
    faqs: [
      {
        question: 'Which free database is better for per-user isolated databases?',
        answer:
          'Turso’s libSQL architecture makes creating hundreds of lightweight SQLite databases straightforward on its starter tier.',
      },
    ],
  },
  {
    slug: 'render-vs-netlify',
    title: 'Render vs Netlify Free Tier (2026) | FreeStack',
    description:
      'Compare Render vs Netlify free hosting plans for static sites, Docker web services, serverless functions, and payment card policies.',
    heading: 'Render vs Netlify — Free Hosting Comparison',
    summary:
      'Traditional containers and web services on Render vs Jamstack sites and serverless functions on Netlify.',
    leftSlug: 'render-free-web-services-static',
    rightSlug: 'netlify-starter-free-hosting',
    verdict:
      'Choose Render when running long-lived Docker containers or Express/Python/Go backends. Choose Netlify for frontend Jamstack sites, forms, and serverless functions.',
    accentColor: 'sky-blue',
    faqs: [
      {
        question: 'Can I deploy Docker containers on Netlify or Render for free?',
        answer:
          'Render supports Docker web services on its free tier, while Netlify focuses on static frontends and serverless/edge functions.',
      },
    ],
  },
  {
    slug: 'clerk-vs-auth0',
    title: 'Clerk vs Auth0 Free Tier (2026) | FreeStack',
    description:
      'Compare Clerk vs Auth0 free authentication tiers: monthly active users (MAU), prebuilt UI, payment card requirements, and official docs.',
    heading: 'Clerk vs Auth0 — Free Auth Comparison',
    summary:
      'Compare MAU allowances, developer experience, and enterprise features across two top authentication platforms.',
    leftSlug: 'clerk-free-authentication-user-mgmt',
    rightSlug: 'auth0-free-identity-platform',
    verdict:
      'Choose Clerk for rapid React/Next.js drop-in UI components and clean DX. Choose Auth0 if you need its larger MAU allowance or classic OIDC/enterprise configuration options.',
    accentColor: 'sunshine-yellow',
    faqs: [
      {
        question: 'Which free auth plan includes more Monthly Active Users?',
        answer:
          'Compare the verified free quota table on this page and always confirm live MAU counts in each provider’s official pricing page.',
      },
    ],
  },
  {
    slug: 'coolify-vs-dokploy',
    title: 'Coolify vs Dokploy Free PaaS (2026) | FreeStack',
    description:
      'Compare Coolify vs Dokploy open-source self-hosted Heroku/Vercel alternatives for Docker apps, databases, and Traefik routing.',
    heading: 'Coolify vs Dokploy — Open-Source PaaS Comparison',
    summary:
      'Two leading open-source deployment dashboards that turn a single VPS into your own zero-seat PaaS.',
    leftSlug: 'coolify-open-source-heroku-vercel',
    rightSlug: 'dokploy-open-source-paas-docker',
    verdict:
      'Both are free and open source to self-host. Coolify has a vast library of one-click templates; Dokploy keeps a focused, lightweight Docker and Traefik workflow.',
    accentColor: 'tangerine',
    faqs: [
      {
        question: 'Do Coolify or Dokploy charge per-app or per-seat fees when self-hosted?',
        answer:
          'Both self-hosted open-source editions run directly on your own server without SaaS seat licensing—you only pay for (or use free-tier) VPS compute.',
      },
    ],
  },
  {
    slug: 'hoppscotch-vs-bruno',
    title: 'Hoppscotch vs Bruno API Client | FreeStack',
    description:
      'Compare Hoppscotch vs Bruno open-source Postman alternatives: browser vs desktop workflow, Git-friendly files, and offline usage.',
    heading: 'Hoppscotch vs Bruno — Free API Client Comparison',
    summary:
      'Pick the right lightweight open-source API client for fast REST, GraphQL, and WebSocket testing.',
    leftSlug: 'hoppscotch-api-client',
    rightSlug: 'bruno-git-friendly-api-client',
    verdict:
      'Choose Hoppscotch for instant browser-based testing and sharing. Choose Bruno when you want offline collections checked directly into your Git repository.',
    accentColor: 'bubblegum-pink',
    faqs: [
      {
        question: 'Which API client works best inside a Git monorepo?',
        answer:
          'Bruno stores API requests as human-readable plain-text files inside your repo folder so pull requests can review API specs alongside code.',
      },
    ],
  },
  {
    slug: 'gemini-api-vs-openrouter',
    title: 'Gemini API vs OpenRouter Free Tier | FreeStack',
    description:
      'Compare Google AI Studio (Gemini API) vs OpenRouter :free model gateway—rate limits, model variety, card rules, and official docs.',
    heading: 'Gemini API vs OpenRouter — Free AI Tier Comparison',
    summary:
      'Direct multimodal access to Gemini models vs a single unified API gateway spanning dozens of free open-weight models.',
    leftSlug: 'google-ai-studio-gemini-free',
    rightSlug: 'openrouter-free-models-gateway',
    verdict:
      'Choose Google AI Studio for native multimodal context windows directly from Google. Choose OpenRouter :free to test and swap across multiple model families through one key.',
    accentColor: 'sky-blue',
    faqs: [
      {
        question: 'Can I switch between Gemini and other free models using OpenRouter?',
        answer:
          'Yes—OpenRouter offers one OpenAI-compatible API endpoint routing to multiple :free models, though direct provider tiers often provide higher dedicated rate limits.',
      },
    ],
  },
  {
    slug: 'n8n-vs-activepieces',
    title: 'n8n vs Activepieces Free Automation | FreeStack',
    description:
      'Compare n8n Community Edition vs Activepieces open-source workflow automation tools for AI agents, webhooks, and Zapier replacement.',
    heading: 'n8n vs Activepieces — Free Automation Comparison',
    summary:
      'Two popular self-hostable automation platforms replacing expensive per-task SaaS subscriptions.',
    leftSlug: 'n8n-workflow-automation-self-hosted',
    rightSlug: 'activepieces-open-source-zapier-alternative',
    verdict:
      'Choose n8n for deep developer flexibility, custom code nodes, and mature AI agent orchestration. Choose Activepieces for its MIT license and clean business-friendly UI.',
    accentColor: 'grass-green',
    faqs: [
      {
        question: 'What is the main license difference between n8n and Activepieces?',
        answer:
          'Activepieces community edition uses the permissive MIT license, while n8n uses a Sustainable Use License—check each listing’s official docs for commercial redistribution terms.',
      },
    ],
  },
];

export interface StackBlueprintDefinition {
  slug: string;
  title: string;
  description: string;
  heading: string;
  summary: string;
  audience: string;
  accentColor: CategoryColorToken;
  layers: readonly {
    role: string;
    slug: string;
    why: string;
  }[];
  faqs: readonly SeoFaqItem[];
}

export const STACK_BLUEPRINTS: readonly StackBlueprintDefinition[] = [
  {
    slug: 'ai-agent-mcp-app',
    title: '$0 AI Agent + MCP Web App Stack (2026) | FreeStack',
    description:
      'Build an AI agent and MCP-powered web app for $0 using free LLM APIs, Vercel AI SDK, Official MCP Inspector, Chrome DevTools MCP, and E2B.',
    heading: '$0 AI Agent + MCP Web App Stack',
    summary:
      'A complete, verified zero-budget blueprint for prototyping tool-calling AI agents and Model Context Protocol apps.',
    audience: 'AI engineers, indie hackers & hackathon builders',
    accentColor: 'bubblegum-pink',
    layers: [
      { role: 'Primary Free LLM API', slug: 'nvidia-nim-free-api-catalog', why: 'High-throughput OpenAI-compatible NIM endpoints with zero billing friction.' },
      { role: 'Multimodal Fallback LLM', slug: 'google-ai-studio-gemini-free', why: 'Long context window and vision/audio inputs for free prototyping.' },
      { role: 'Agent Streaming SDK', slug: 'vercel-ai-sdk-open-source', why: 'Clean TypeScript abstractions for streaming, tool calls, and structured output.' },
      { role: 'MCP Debugger', slug: 'official-mcp-inspector', why: 'Inspect tools, prompts, and resources while developing MCP servers locally.' },
      { role: 'Browser Automation MCP', slug: 'chrome-devtools-mcp-official', why: 'Official Chrome MCP server for testing UI, console logs, and traces.' },
      { role: 'Code Sandbox', slug: 'e2b-code-interpreter-sandboxes-free', why: 'Isolated cloud sandboxes for safely executing agent-generated code.' },
    ],
    faqs: [
      {
        question: 'Can I really run an AI agent prototype for $0?',
        answer:
          'Yes—combining open-source SDKs, local MCP servers, and free developer inference tiers keeps prototyping costs at zero until traffic exceeds published quotas.',
      },
    ],
  },
  {
    slug: 'full-stack-saas-mvp',
    title: '$0 Full-Stack SaaS MVP Stack (2026) | FreeStack',
    description:
      'Launch a production-ready SaaS MVP for $0 using Cloudflare Pages, Supabase Postgres, Neon, Resend email, and PostHog analytics.',
    heading: '$0 Full-Stack SaaS MVP Stack',
    summary:
      'A battle-tested developer free stack covering global hosting, Postgres, auth, transactional email, and product analytics.',
    audience: 'Solo founders, indie makers & startup MVPs',
    accentColor: 'grass-green',
    layers: [
      { role: 'Edge Hosting & CDN', slug: 'cloudflare-pages-workers', why: 'Unmetered static bandwidth with global edge deployment and serverless functions.' },
      { role: 'Database, Auth & Storage', slug: 'supabase-free-plan', why: 'Managed PostgreSQL bundled with authentication, storage, and edge functions.' },
      { role: 'DNS, WAF & DDoS', slug: 'cloudflare-1-1-1-1-dns-waf-ddos', why: 'Universal SSL, authoritative DNS, and unmetered DDoS protection.' },
      { role: 'Transactional Email', slug: 'resend-free-tier', why: 'Clean REST email API for sign-in links, receipts, and onboarding alerts.' },
      { role: 'Product Analytics & Flags', slug: 'posthog-free-analytics-feature-flags', why: 'Generous monthly free events, session replays, and feature flags in one tool.' },
      { role: 'Error Tracking', slug: 'sentry-developer-error-tracking', why: 'Catch frontend and backend exceptions early on the free developer tier.' },
    ],
    faqs: [
      {
        question: 'When will this $0 SaaS stack start costing money?',
        answer:
          'Every component has a permanent free tier—costs only start after your active users, emails, or events exceed the official limits linked on each listing page.',
      },
    ],
  },
  {
    slug: 'secure-self-hosted-lab',
    title: '$0 Secure Self-Hosted Lab Stack (2026) | FreeStack',
    description:
      'Harden your homelab or VPS for $0 using Cloudflare Zero Trust, Tailscale mesh VPN, Bitwarden, OWASP ZAP, and Uptime Kuma.',
    heading: '$0 Secure Self-Hosted Lab Stack',
    summary:
      'Zero-trust networking, encrypted secrets, web app scanning, and uptime monitoring without monthly SaaS bills.',
    audience: 'Homelabbers, DevSecOps & self-hosters',
    accentColor: 'sky-blue',
    layers: [
      { role: 'Always-Free Compute', slug: 'oracle-cloud-always-free', why: 'Persistent free ARM/AMD cloud compute for Docker services.' },
      { role: 'Zero-Trust Tunnels', slug: 'cloudflare-zero-trust-free', why: 'Expose internal services safely without opening public router ports.' },
      { role: 'Private Mesh VPN', slug: 'tailscale-free-wireguard-mesh-vpn', why: 'Encrypted WireGuard mesh connecting laptops, phones, and servers.' },
      { role: 'Secrets & Passwords', slug: 'bitwarden-open-source-password-manager', why: 'Open-source encrypted vault across desktop, mobile, and CLI.' },
      { role: 'Security Scanner', slug: 'owasp-zap-zed-attack-proxy', why: 'Automated web vulnerability scanning before deploying public endpoints.' },
      { role: 'Uptime Monitoring', slug: 'uptime-kuma-open-source-monitoring', why: 'Self-hosted status pages with instant Discord, Slack, or email alerts.' },
    ],
    faqs: [
      {
        question: 'Do I need to open ports on my home router for this stack?',
        answer:
          'No—pairing Tailscale for private access with Cloudflare Zero Trust tunnels keeps your home IP and inbound ports shielded.',
      },
    ],
  },
  {
    slug: 'student-hackathon-stack',
    title: '$0 Student Hackathon Stack (2026) | FreeStack',
    description:
      'Ship winning hackathon projects for $0 with GitHub Student Pack, Azure for Students, JetBrains IDEs, .TECH domain, Figma, and Cline.',
    heading: '$0 Student Hackathon Stack',
    summary:
      'Verified student benefits, pro IDEs, free domains, cloud credits, and AI coding agents you can activate before demo day.',
    audience: 'University students & first-time hackathon teams',
    accentColor: 'sunshine-yellow',
    layers: [
      { role: 'Master Student Bundle', slug: 'github-student-developer-pack', why: 'Unlocks dozens of partner pro developer tools and cloud perks in one approval.' },
      { role: 'Cloud Credits (No Card)', slug: 'azure-for-students', why: 'Starter cloud credits for hosting APIs, VMs, and databases without a billing card.' },
      { role: 'Professional IDEs', slug: 'jetbrains-educational-pack', why: 'Full access to IntelliJ IDEA, WebStorm, PyCharm, and DataGrip while enrolled.' },
      { role: 'Custom Domain', slug: 'dot-tech-free-student-domain', why: 'Free 1-year .tech domain for pitching your live hackathon demo cleanly.' },
      { role: 'UI Prototyping', slug: 'figma-starter-plan', why: 'Rapid collaborative mockups and pitch assets with zero software cost.' },
      { role: 'AI Coding Agent', slug: 'cline-open-source-ide-coding-agent', why: 'Open-source autonomous VS Code agent powered by your choice of free LLM API.' },
    ],
    faqs: [
      {
        question: 'What if I do not have a .edu email address?',
        answer:
          'Check our Student Benefits Without .edu Email collection (/collections/student-no-edu) for perks accepting student IDs, ISIC cards, or open enrollment.',
      },
    ],
  },
];

export function getAlternativeHubBySlug(slug: string): AlternativeHubDefinition | undefined {
  return ALTERNATIVE_HUBS.find((h) => h.slug === slug);
}

export function getComparisonHubBySlug(slug: string): ComparisonHubDefinition | undefined {
  return COMPARISON_HUBS.find((h) => h.slug === slug);
}

export function getStackBlueprintBySlug(slug: string): StackBlueprintDefinition | undefined {
  return STACK_BLUEPRINTS.find((s) => s.slug === slug);
}
