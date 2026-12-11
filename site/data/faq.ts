// ABOUTME: Every question the site answers, written once: the questions page and the home page's short list render
// ABOUTME: from here, and so does the FAQPage data search engines read. Answers are plain text.
// Each topic names where its answers were checked. The same words go to the page and to the structured data.
import { company } from './company';

export interface Question {
  id: string;
  question: string;
  /** Plain text: the page shows it and search engines read the same words. */
  answer: string;
  /** One link after the answer, for the page that holds the detail. */
  more?: { href: string; label: string };
}

export interface Topic {
  id: string;
  title: string;
  questions: Question[];
}

// Source: README.md, LICENSE, NOTICE.md and .claude-plugin/marketplace.json.
const basics: Topic = {
  id: 'basics',
  title: 'The basics',
  questions: [
    {
      id: 'what',
      question: 'What is Pace?',
      answer:
        'A curated marketplace of plugins for Claude. Each plugin covers one role, such as sales, marketing, finance, engineering or data, and brings that role’s skills and the connectors to the tools the team already uses.',
      more: { href: '/plugins/', label: 'The plugin catalog' },
    },
    {
      id: 'cost',
      question: 'What does Pace cost?',
      answer:
        'Pace is free and open source under Apache 2.0, and so are the plugins. Some connectors need a paid account with their vendor, Snowflake or HubSpot for example. GoldenBerry’s rollout service for companies is paid.',
    },
    {
      id: 'where',
      question: 'Where does Pace run?',
      answer:
        'In Claude Code, from the terminal, and in Cowork, the Claude desktop app. The engineering skills also come as a kit for GitHub Copilot.',
      more: { href: '/docs/install/', label: 'Install Pace' },
    },
    {
      id: 'different',
      question: 'How is this different from using Claude on its own?',
      answer:
        'Claude by itself is a strong generalist. A Pace plugin loads what one role knows, such as how a sales call gets prepped or how a SQL query gets validated, and connects to the tools that role uses, so the answer comes from your HubSpot history and your warehouse.',
    },
    {
      id: 'maker',
      question: 'Who makes Pace?',
      answer: `${company.name} maintains the marketplace, the /pace router and the engineering workflow skills. The role plugins come from Anthropic’s knowledge-work-plugins and from the vendors named in the catalog, credited in NOTICE.md.`,
      more: { href: '/imprint/', label: 'Imprint' },
    },
  ],
};

// Source: README.md "Install", cli/bin/commands/marketplace.mjs, and the Claude Code plugin docs for updates.
const installing: Topic = {
  id: 'install',
  title: 'Installing and updating',
  questions: [
    {
      id: 'install',
      question: 'How do I install it?',
      answer:
        'In Claude Code, run claude plugin marketplace add GoldenBerry-SO/Pace and then claude plugin install sales@pace. In Cowork, open Customize, Plugins, Add marketplace and enter GoldenBerry-SO/Pace. Plugins install independently, so take the ones you need.',
      more: { href: '/docs/install/', label: 'The install guide' },
    },
    {
      id: 'which',
      question: 'Which plugins should I install?',
      answer:
        'The one or two that match your role. Salespeople take sales and productivity, marketers take marketing and brand-voice, engineers take engineering and data, product managers take product-management and data. Productivity and enterprise-search work across roles.',
      more: { href: '/docs/teams/', label: 'Starter sets by team' },
    },
    {
      id: 'update',
      question: 'How do I update?',
      answer:
        'In Claude Code, run claude plugin update followed by the plugin, for example claude plugin update sales@pace, once for each plugin. In Cowork, select Check for updates on the marketplace in the Plugins page.',
    },
    {
      id: 'time',
      question: 'How much work is setup?',
      answer:
        'Registering the marketplace and installing a plugin is two commands. Each connector then asks you to sign in once, in your browser. Rolling it out to a whole company means deciding which team gets which plugins and connecting each tool, which GoldenBerry also does as a service.',
    },
  ],
};

// Source: site/pages/privacy.astro, site/pages/security.astro and each plugin's .mcp.json.
const tools: Topic = {
  id: 'tools',
  title: 'Your tools and your data',
  questions: [
    {
      id: 'connect',
      question: 'Do I have to connect my tools?',
      answer:
        'Every plugin works by itself: it falls back to web search and whatever you paste in. Connected, Claude reads your HubSpot accounts, Snowflake tables, Notion docs and Slack threads directly. You authorize each tool on first use, in your browser, and manage no API keys.',
      more: { href: '/docs/connectors/', label: 'How connectors work' },
    },
    {
      id: 'safe',
      question: 'Is my data safe?',
      answer:
        'Pace sees and stores none of it. Plugins reach your tools through MCP, so the connection runs between Claude on your machine and the vendor. You authorize each connector yourself and can revoke it from the vendor’s account settings.',
      more: { href: '/security/', label: 'Security' },
    },
    {
      id: 'tracking',
      question: 'Does pace.tools track visitors?',
      answer:
        'The site is static and sets no tracking cookies, runs no analytics and fingerprints nobody. Cloudflare, which hosts it, keeps standard request logs.',
      more: { href: '/privacy/', label: 'Privacy' },
    },
  ],
};

// Source: README.md "How the router works" and "Adding or changing a skill"; the closing section of the home page.
const yours: Topic = {
  id: 'yours',
  title: 'Making it yours',
  questions: [
    {
      id: 'customize',
      question: 'Can we customize plugins for our company?',
      answer:
        'Yes, at two depths. Swap a connector for the one that matches your stack, Salesforce in place of HubSpot for example, and the skills use whatever you authorize. Or fork the repository, rename the /pace router and write commands for your team’s own process.',
      more: { href: '/docs/#customizing', label: 'Customizing plugins' },
    },
    {
      id: 'service',
      question: 'Can someone set this up for us?',
      answer:
        'Yes. GoldenBerry rolls Pace out for companies as a paid engagement: install and connector authorization across your stack, a plugin set per role, router commands written for how your team works, training and ongoing support. Email hello@goldenberry.so to scope it.',
    },
    {
      id: 'design',
      question: 'What about design?',
      answer:
        'For design in code, such as CSS, typography, layout, motion and accessibility, Pace hands over to impeccable, a separate Apache 2.0 skill kit. Pace’s own design plugin covers research synthesis, design system management and handoff briefs. The two work side by side.',
      more: { href: '/cookbook/design/', label: 'The design cookbook' },
    },
  ],
};

export const topics: Topic[] = [basics, installing, tools, yours];

const every = topics.flatMap((topic) => topic.questions);
const byId = (id: string) => {
  const found = every.find((entry) => entry.id === id);
  if (!found) throw new Error(`No question "${id}" in site/data/faq.ts`);
  return found;
};

/** The questions the home page's own sections leave open. */
export const homeQuestions: Question[] = ['different', 'connect', 'safe', 'service'].map(byId);

/** The structured data for a list of questions, with the same words the page shows. */
export const faqPage = (questions: { question: string; answer: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: questions.map((entry) => ({
    '@type': 'Question',
    name: entry.question,
    acceptedAnswer: { '@type': 'Answer', text: entry.answer },
  })),
});
