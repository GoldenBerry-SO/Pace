// ABOUTME: Every public page of the site, listed once: its address, the title and description search results show,
// ABOUTME: and where the footer puts it. The sitemap, the footer, the layout's head and the tests all read this list.
import fs from 'node:fs';
import path from 'node:path';
import { enumeratePlugins, type PluginEntry } from '../lib/plugin-details';
import { getAllSkillPages } from '../lib/skill-pages';
import { TEAM_GUIDES } from '../lib/team-guides';
import { alternatives } from './compare';
import { guides } from './guides';
import { harnesses } from './harnesses';
import { CHECKED, fit } from './site';

export type FooterGroup =
  | 'product'
  | 'guides'
  | 'compare'
  | 'teams'
  | 'docs'
  | 'cookbook'
  | 'plugins'
  | 'skills'
  | 'about';

export interface PageEntry {
  /** With its trailing slash, as the site serves it. */
  path: string;
  /** Under 60 characters, saying what the page is. */
  title: string;
  /** At most 155 characters. */
  description: string;
  /** The link text in the footer and in breadcrumbs. */
  label: string;
  group: FooterGroup;
  /** The day the page's facts were last checked, where one is kept. A page without one gives search engines no date. */
  updated?: string;
}

/** The footer's columns, in the order they are read: four across, then Teams with About beside it. The long catalog groups fold away until opened. */
export const footerGroups: { id: FooterGroup; title: string; folded?: boolean }[] = [
  { id: 'product', title: 'Pace' },
  { id: 'guides', title: 'Guides' },
  { id: 'compare', title: 'Compare' },
  { id: 'docs', title: 'Docs' },
  { id: 'teams', title: 'Teams' },
  { id: 'about', title: 'About' },
  { id: 'cookbook', title: 'Cookbook', folded: true },
  { id: 'plugins', title: 'Plugins', folded: true },
  { id: 'skills', title: 'Engineering skills', folded: true },
];

const repoRoot = process.cwd();

export const home: PageEntry = {
  path: '/',
  title: 'Pace: free Claude plugins for every team at your company',
  description:
    'A free, open source marketplace of Claude plugins for sales, marketing, engineering, finance and more. Installs in Claude Code and Cowork. Apache 2.0.',
  label: 'Home',
  group: 'product',
};

/** The cookbooks, one per team, each with the description its page carries. */
const cookbooks: { slug: string; name: string; description: string }[] = [
  {
    slug: 'sales',
    name: 'Sales',
    description:
      'Sales recipes for Claude: a pipeline brief on Monday, account prep when a meeting hits the calendar, follow-ups drafted from the call transcript.',
  },
  {
    slug: 'marketing',
    name: 'Marketing',
    description:
      'Marketing recipes for Claude: a weekly campaign brief, content drafted in your brand voice, performance reports assembled for you.',
  },
  {
    slug: 'engineering',
    name: 'Engineering',
    description:
      'Engineering recipes for Claude Code: the stacked pull request workflow from spec to next, TDD, careful review, diagnosis, security review and shipping.',
  },
  {
    slug: 'data',
    name: 'Data',
    description:
      'Data recipes for Claude: SQL validated against your warehouse, charts ready for stakeholders, weekly metric anomalies surfaced for you.',
  },
  {
    slug: 'product',
    name: 'Product',
    description:
      'Product recipes for Claude: interview transcripts synthesized in one pass, competitive scans on a cadence, spec drafts in house style.',
  },
  {
    slug: 'design',
    name: 'Design',
    description:
      'Design recipes for Claude: research synthesis and handoff briefs with the design plugin, and code-level craft handed to impeccable.',
  },
  {
    slug: 'finance',
    name: 'Finance',
    description:
      'Finance recipes for Claude: month-end as a workflow, variance surfaced before the CFO asks, vendor contracts triaged against the playbook.',
  },
  {
    slug: 'legal',
    name: 'Legal',
    description:
      'Legal recipes for Claude: NDA triage in minutes, clause-by-clause playbook checks, drafting that matches your standard language.',
  },
  {
    slug: 'operations',
    name: 'Operations',
    description:
      'Operations recipes for Claude: a weekly ops review that runs itself, runbooks that get followed, cross-team status that stays current.',
  },
  {
    slug: 'people',
    name: 'People',
    description:
      'People team recipes for Claude: recruiting pipeline status, interview prep that matches the role, a first day planned ahead of the new hire.',
  },
  {
    slug: 'customer-support',
    name: 'Customer Support',
    description:
      'Support recipes for Claude: ticket triage as tickets arrive, macro suggestions in your voice, escalations routed to whoever is on call.',
  },
  {
    slug: 'productivity',
    name: 'Productivity',
    description:
      'Productivity recipes for Claude: tasks managed across apps, an end-of-day update pulled from everywhere, project memory that outlasts a context switch.',
  },
];

const marketplace = JSON.parse(
  fs.readFileSync(path.join(repoRoot, '.claude-plugin/marketplace.json'), 'utf-8'),
) as { plugins?: PluginEntry[] };

const pluginPages: PageEntry[] = enumeratePlugins(repoRoot, marketplace.plugins ?? []).map(({ slug, detail }) => ({
  path: `/plugins/${slug}/`,
  title: `${detail.displayName} plugin for Claude · Pace`,
  description: fit(detail.marketplaceDescription),
  label: detail.displayName,
  group: 'plugins',
}));

const skillPages: PageEntry[] = getAllSkillPages(repoRoot).map((skill) => ({
  path: `/docs/skills/${skill.slug}/`,
  title: `${skill.slug} skill for Claude Code · Pace`,
  description: fit(`The ${skill.slug} skill. ${skill.description.replace(/`/g, '')}`),
  label: skill.slug,
  group: 'skills',
}));

const teamPages: PageEntry[] = TEAM_GUIDES.map((team) => ({
  path: `/docs/teams/${team.slug}/`,
  title: `Claude for ${team.name} teams: setup guide · Pace`,
  description: fit(`Which Pace plugins a ${team.name} team installs and what to ask Claude first. ${team.tagline}`),
  label: `${team.name} teams`,
  group: 'teams',
}));

export const pages: PageEntry[] = [
  home,
  ...harnesses.map(
    ({ path, title, description, label, checked }): PageEntry => ({
      path,
      title,
      description,
      label,
      group: 'product',
      updated: checked,
    }),
  ),
  {
    path: '/for-engineering/',
    title: 'Pace for engineering teams: Claude Code skills',
    description:
      'A stacked pull request workflow for Claude Code, with TDD, careful review, diagnosis and security review skills that start from a plain sentence.',
    label: 'Pace for engineering',
    group: 'product',
  },
  {
    path: '/faq/',
    title: 'Pace questions and answers',
    description:
      'What Pace costs, where it runs, how to install and update it, what happens to your data, and how a company makes the plugins its own.',
    label: 'Questions',
    group: 'product',
    updated: CHECKED,
  },
  {
    path: '/guides/',
    title: 'Guides to Claude plugins, MCP and skills · Pace',
    description:
      'Short guides to common jobs: connecting HubSpot to Claude, stacking pull requests, sharing plugins with a team and using Agent Skills in GitHub Copilot.',
    label: 'All guides',
    group: 'guides',
    updated: CHECKED,
  },
  ...guides.map(
    ({ path, title, description, label, checked }): PageEntry => ({
      path,
      title,
      description,
      label,
      group: 'guides',
      updated: checked,
    }),
  ),
  {
    path: '/compare/',
    title: 'Claude plugin marketplaces compared · Pace',
    description:
      'How Pace compares with Anthropic’s marketplaces, Superpowers, wshobson/agents, Awesome Copilot and skills.sh, from each maker’s own pages.',
    label: 'All comparisons',
    group: 'compare',
    updated: CHECKED,
  },
  ...alternatives.map(
    ({ path, title, description, name, checked }): PageEntry => ({
      path,
      title,
      description,
      label: name,
      group: 'compare',
      updated: checked,
    }),
  ),
  {
    path: '/docs/teams/',
    title: 'Claude plugin starter sets by team · Pace',
    description:
      'Team guides for sales, marketing, engineering, data, product, design, finance, legal, operations, people and support: what to install and what to ask.',
    label: 'All teams',
    group: 'teams',
  },
  ...teamPages,
  {
    path: '/docs/',
    title: 'Pace docs: install, use and customize plugins',
    description:
      'How the pieces of Pace fit together: installing plugins in Cowork or Claude Code, authorizing MCP connectors, and writing commands for your company.',
    label: 'Documentation',
    group: 'docs',
  },
  {
    path: '/docs/install/',
    title: 'Install Pace in Claude Code or Cowork · Pace',
    description:
      'Install Pace plugins in Claude Code from the terminal, in the Cowork desktop app, or with the pace-tools CLI, then authorize the connectors.',
    label: 'Install',
    group: 'docs',
  },
  {
    path: '/docs/connectors/',
    title: 'MCP connectors for Claude plugins, explained · Pace',
    description:
      'How Pace plugins reach Slack, HubSpot, Snowflake, Notion and Linear through the Model Context Protocol: sign-in, swappable connectors, every category.',
    label: 'Connectors and MCP',
    group: 'docs',
  },
  {
    path: '/docs/copilot/',
    title: 'Pace engineering skills for GitHub Copilot · Pace',
    description:
      'Install Pace’s engineering skills for GitHub Copilot with one command: slash commands in Copilot chat, shared rules for the coding agent, a reviewer agent.',
    label: 'Pace for GitHub Copilot',
    group: 'docs',
  },
  {
    path: '/docs/skills/',
    title: 'Engineering skill catalog for Claude Code · Pace',
    description:
      'Reference for every skill in Pace’s engineering plugin: spec, implement, review, TDD, diagnose, careful review, ship-pr. What each does and how they pair.',
    label: 'Skill catalog',
    group: 'docs',
  },
  {
    path: '/cookbook/',
    title: 'Cookbook: Claude recipes and routines by team · Pace',
    description:
      'Concrete recipes for every team: sales prep on Monday morning, marketing reports on Friday afternoon, engineering’s stacked pull request workflow.',
    label: 'All cookbooks',
    group: 'cookbook',
  },
  ...cookbooks.map(
    ({ slug, name, description }): PageEntry => ({
      path: `/cookbook/${slug}/`,
      title: `${name} cookbook: Claude recipes · Pace`,
      description,
      label: `${name} cookbook`,
      group: 'cookbook',
    }),
  ),
  {
    path: '/plugins/',
    title: 'Claude plugin catalog for every team · Pace',
    description:
      'The Pace catalog: Claude plugins for sales, marketing, engineering, finance, legal, operations, HR, product and support. Install the ones your team uses.',
    label: 'All plugins',
    group: 'plugins',
  },
  ...pluginPages,
  ...skillPages,
  {
    path: '/security/',
    title: 'Security · Pace',
    description:
      'Pace’s security posture: data flow, token handling, OAuth scopes, sub-processors and how to report a vulnerability.',
    label: 'Security',
    group: 'about',
  },
  {
    path: '/privacy/',
    title: 'Privacy · Pace',
    description:
      'How Pace handles data: what the website collects, what the CLI sends, and where the traffic of MCP connectors goes.',
    label: 'Privacy',
    group: 'about',
  },
  {
    path: '/imprint/',
    title: 'Imprint · Pace',
    description: 'Who runs pace.tools and how to reach them: GoldenBerry Software OÜ, Tallinn, Estonia.',
    label: 'Imprint',
    group: 'about',
  },
];

const byPath = new Map(pages.map((entry) => [entry.path, entry]));

/** The registry entry for an address, with or without its trailing slash; undefined for the 404. */
export const findPage = (pathname: string): PageEntry | undefined =>
  byPath.get(pathname.endsWith('/') ? pathname : `${pathname}/`);

export const pageAt = (pathname: string): PageEntry => {
  const found = findPage(pathname);
  if (!found) throw new Error(`${pathname} is not listed in site/data/pages.ts`);
  return found;
};

/** The pages above this one, from the home page down, for the breadcrumb trail. */
export function trail(pathname: string): PageEntry[] {
  const parts = pathname.split('/').filter(Boolean);
  const steps = parts.map((_, index) => findPage(`/${parts.slice(0, index + 1).join('/')}/`));
  return [home, ...steps.filter((entry): entry is PageEntry => Boolean(entry))];
}
