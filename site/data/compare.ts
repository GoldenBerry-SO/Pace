// ABOUTME: The other places a team gets skills and plugins for a coding agent, each compared with Pace feature by
// ABOUTME: feature on a page of its own. Every fact about another project comes from its maker's own pages, under `sources`.
// A cell says "Not stated by …" when the maker's pages say nothing either way: that is what was found, and a guess
// would be a claim about somebody else's work. Each page also says when the other one is the better choice.
// Read every source again before changing a cell, and set CHECKED in site.ts to that day. What Pace does is checked
// against README.md, .claude-plugin/marketplace.json and copilot/README.md.
import { CHECKED } from './site';

export type FeatureId =
  | 'what'
  | 'price'
  | 'license'
  | 'runs'
  | 'install'
  | 'roles'
  | 'connectors'
  | 'engineering'
  | 'custom'
  | 'updates';

export interface Feature {
  id: FeatureId;
  label: string;
  /** What Pace does, the same on every comparison page. */
  ours: string;
}

export const features: Feature[] = [
  {
    id: 'what',
    label: 'What it is',
    ours: 'A curated marketplace with a plugin per role, and a /pace router for a company’s own commands',
  },
  { id: 'price', label: 'Price', ours: 'Free' },
  { id: 'license', label: 'License', ours: 'Apache 2.0' },
  {
    id: 'runs',
    label: 'Where it runs',
    ours: 'Claude Code and Cowork; the engineering skills also install into GitHub Copilot',
  },
  {
    id: 'install',
    label: 'Install',
    ours: 'claude plugin marketplace add GoldenBerry-SO/Pace, then claude plugin install sales@pace',
  },
  {
    id: 'roles',
    label: 'Plugins for roles beyond engineering',
    ours: 'Sales, marketing, finance, legal, data, product, design, operations, HR, customer support and more',
  },
  {
    id: 'connectors',
    label: 'MCP connectors to SaaS tools',
    ours: 'Declared in each plugin’s .mcp.json; you sign in on first use',
  },
  {
    id: 'engineering',
    label: 'Engineering workflow',
    ours: 'TDD, diagnosis, code and security review, and a stacked pull request sequence: spec, implement, review, topr, next',
  },
  {
    id: 'custom',
    label: 'Your company’s own commands',
    ours: 'A /pace router to rename and extend in a fork',
  },
  {
    id: 'updates',
    label: 'Updates',
    ours: 'claude plugin update for each plugin; vendor plugins from other repositories are pinned to a commit',
  },
];

export interface Alternative {
  id: string;
  path: string;
  name: string;
  /** Who makes it, as the "Not stated by" cells name them. */
  maker: string;
  /** Under 60 characters. */
  title: string;
  /** At most 155 characters. */
  description: string;
  heading: string;
  lead: string;
  theirs: Record<FeatureId, string>;
  /** When the other one is the better choice. */
  choose: string[];
  /** When Pace is. */
  fit: string;
  questions: { question: string; answer: string }[];
  sources: { label: string; href: string }[];
  checked: string;
}

const unstated = (maker: string) => `Not stated by ${maker}`;

const compared = (entry: Omit<Alternative, 'path' | 'title' | 'heading' | 'checked'>): Alternative => ({
  ...entry,
  path: `/compare/${entry.id}/`,
  title: `${entry.name} and Pace compared`,
  heading: `${entry.name} and Pace`,
  checked: CHECKED,
});

export const alternatives: Alternative[] = [
  compared({
    id: 'anthropic-knowledge-work-plugins',
    name: 'Anthropic knowledge-work-plugins',
    maker: 'Anthropic',
    description:
      'Pace’s role plugins come from Anthropic’s knowledge-work-plugins. What Pace adds, and when Anthropic’s own repository is the better choice, with sources.',
    lead: 'Pace’s role plugins are Anthropic’s knowledge-work-plugins, imported and kept close to upstream. This page says what Pace puts on top of them and when going straight to Anthropic’s repository is the better call.',
    theirs: {
      what: '“Plugins that turn Claude into a specialist for your role, team, and company”',
      price: `${unstated('Anthropic')}; the repository is described as open source`,
      license: 'Apache 2.0',
      runs: '“Built for Claude Cowork, also compatible with Claude Code”',
      install:
        'claude plugin marketplace add anthropics/knowledge-work-plugins, then claude plugin install sales@knowledge-work-plugins; in Cowork, from claude.com/plugins',
      roles:
        'Yes: productivity, sales, customer support, product management, marketing, legal, finance, data, enterprise search and bio-research',
      connectors: 'Yes, through MCP servers each plugin declares',
      engineering:
        'An engineering plugin for standups, code review, architecture decisions, incident response, debugging and technical documentation',
      custom:
        'Edit .mcp.json to swap connectors, add company context, and build new plugins with cowork-plugin-management',
      updates: 'Each plugin carries a version; Claude Code leaves auto-update off for this marketplace by default',
    },
    choose: [
      'You want the plugins from the team that writes them, with no second repository between you and upstream.',
      'You install in Cowork from claude.com/plugins and want a plugin saved to your Claude account.',
      'You need the bio-research plugin, which Pace’s catalog leaves out.',
    ],
    fit: 'Choose Pace when your engineers want the workflow layer it adds to Anthropic’s engineering plugin (TDD, diagnosis, security review and the stacked pull request sequence), when you want a router for company commands, or when the same engineering skills should reach GitHub Copilot.',
    questions: [
      {
        question: 'Is Pace a fork of knowledge-work-plugins?',
        answer:
          'Pace imports the role plugins from Anthropic’s repository under Apache 2.0 and credits them in NOTICE.md. Its own work is the /pace router, the workflow layer in the engineering plugin, the Copilot kit and this site.',
      },
      {
        question: 'Can I register both marketplaces in the same Claude Code?',
        answer:
          'Yes. Claude Code keeps each marketplace under its own name, so sales@pace and sales@knowledge-work-plugins are separate installs. Both carry the same sales skills, so pick one source per role.',
      },
    ],
    sources: [
      { label: 'knowledge-work-plugins README', href: 'https://github.com/anthropics/knowledge-work-plugins' },
      {
        label: 'knowledge-work-plugins LICENSE',
        href: 'https://github.com/anthropics/knowledge-work-plugins/blob/main/LICENSE',
      },
      {
        label: 'Its engineering plugin',
        href: 'https://github.com/anthropics/knowledge-work-plugins/blob/main/engineering/README.md',
      },
      {
        label: 'Claude Code docs: Anthropic’s marketplaces',
        href: 'https://code.claude.com/docs/en/plugins/anthropic-marketplaces',
      },
      { label: 'Claude docs: plugins overview', href: 'https://claude.com/docs/plugins/overview' },
    ],
  }),
  compared({
    id: 'claude-plugins-official',
    name: 'Claude official marketplace',
    maker: 'Anthropic',
    description:
      'The official Claude Code marketplace ships with Claude Code and updates by itself. Pace is a catalog picked by role. Feature by feature, with sources.',
    lead: 'claude-plugins-official is the marketplace Claude Code adds by itself on first start. Pace is one you add, arranged around the teams in a company. Plenty of people will want both.',
    theirs: {
      what: '“Anthropic’s own plugins for Claude, and the claude-plugins-official marketplace for Claude Code”',
      price: unstated('Anthropic'),
      license: 'Apache 2.0 for the repository; each plugin carries its own',
      runs: 'Claude Code; Anthropic points Cowork users to the plugins on claude.ai',
      install:
        '/plugin install with the plugin’s name and @claude-plugins-official; Claude Code adds the marketplace on first start',
      roles: `${unstated('Anthropic')} as a goal; tool vendors publish plugins for their own services there`,
      connectors: 'Yes: a plugin can carry an .mcp.json, as the Slack plugin does',
      engineering: 'code-review, commit-commands, feature-dev and pr-review-toolkit, plus language server plugins',
      custom: `${unstated('Anthropic')} for this repository; the docs cover adding a marketplace of your own`,
      updates: 'Automatic, on by default',
    },
    choose: [
      'You want what comes with Claude Code, with nothing to register first.',
      'You need a language server plugin, or one vendor’s own plugin for a single tool.',
      'You want plugins that update by themselves.',
    ],
    fit: 'Choose Pace when you are equipping whole teams by role, with sales and finance beside engineering, and want one catalog picked for that, with a starter set per team and connectors declared in each plugin.',
    questions: [
      {
        question: 'Do I have to choose between the official marketplace and Pace?',
        answer:
          'Both sit in the same Claude Code. The official one is there from the first start, and Pace is one marketplace add away.',
      },
      {
        question: 'Does Pace list vendor plugins too?',
        answer:
          'Pace’s catalog references a set of vendor plugins by git URL, each pinned to a commit, among them Vanta, Miro, PlanetScale and Figma. They stay in their makers’ repositories and are fetched at install time.',
      },
    ],
    sources: [
      { label: 'claude-plugins-official README', href: 'https://github.com/anthropics/claude-plugins-official' },
      {
        label: 'Its marketplace.json',
        href: 'https://github.com/anthropics/claude-plugins-official/blob/main/.claude-plugin/marketplace.json',
      },
      {
        label: 'Claude Code docs: Anthropic’s marketplaces',
        href: 'https://code.claude.com/docs/en/plugins/anthropic-marketplaces',
      },
      { label: 'Claude Code docs: install and manage plugins', href: 'https://code.claude.com/docs/en/discover-plugins' },
    ],
  }),
  compared({
    id: 'superpowers',
    name: 'Superpowers',
    maker: 'Prime Radiant',
    description:
      'Superpowers is an enforced software development method for coding agents. Pace is a plugin per role with connectors. Compared by feature, with sources.',
    lead: 'Superpowers, by Jesse Vincent and Prime Radiant, is one engineering method that an agent has to follow. Pace is wider and looser: a plugin for each team, engineering among them.',
    theirs: {
      what: '“A complete software development methodology for your coding agents”',
      price: `${unstated('Prime Radiant')} for the plugin; commercial support is offered to enterprises`,
      license: 'MIT',
      runs: 'Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot CLI, OpenCode and more',
      install: '/plugin install superpowers@claude-plugins-official',
      roles: `${unstated('Prime Radiant')}; its skills cover testing, debugging and collaboration`,
      connectors: unstated('Prime Radiant'),
      engineering:
        'Brainstorming before building, written plans in small tasks, enforced red-green-refactor, four-phase debugging, review against the plan',
      custom: `${unstated('Prime Radiant')}; it includes a skill for writing new skills`,
      updates: 'Often automatic, depending on the coding agent',
    },
    choose: [
      'You want one engineering method the agent must follow, where the workflows are mandatory.',
      'Your team works in several coding agents and wants identical skills in each.',
      'You want the agent to work through a written plan with subagents for hours at a stretch.',
    ],
    fit: 'Choose Pace when the people you are equipping include sales, finance or support, when your pull requests go up as a stack, or when the tools a skill connects to are part of the job.',
    questions: [
      {
        question: 'Can Superpowers and Pace’s engineering plugin be installed together?',
        answer:
          'They are separate plugins and install side by side. Each brings a TDD skill and a review skill of its own, so agree on which one your team calls before installing both.',
      },
      {
        question: 'Does Superpowers describe stacked pull requests?',
        answer:
          'Its README describes finishing a development branch with a choice of merge, pull request, keep or discard. A stacked sequence is absent from that page.',
      },
    ],
    sources: [
      { label: 'Superpowers README', href: 'https://github.com/obra/superpowers' },
      { label: 'Superpowers LICENSE', href: 'https://github.com/obra/superpowers/blob/main/LICENSE' },
      { label: 'superpowers-marketplace README', href: 'https://github.com/obra/superpowers-marketplace' },
    ],
  }),
  compared({
    id: 'wshobson-agents',
    name: 'wshobson/agents',
    maker: 'the maintainer',
    description:
      'wshobson/agents is a large engineering-first catalog for seven coding agents. Pace is organised by company role. The two compared, with sources.',
    lead: 'wshobson/agents is a broad catalog of plugins, agents, skills and commands, strongest on languages and infrastructure. Pace is organised by the team that uses it.',
    theirs: {
      what: '“One collection of plugins, agents, skills, and commands” across coding agents',
      price: 'The catalog is free; a paid Verified layer is sold separately',
      license: 'MIT; external plugins have their own',
      runs: 'Claude Code, OpenAI Codex CLI, Cursor, OpenCode, Antigravity CLI, GitHub Copilot and Pi',
      install: '/plugin marketplace add wshobson/agents, then /plugin install python-development@claude-code-workflows',
      roles: 'Some: marketing and business plugins, among them HR and legal compliance and customer and sales automation',
      connectors: 'Plugin-specific MCP configuration in Claude Code; which tools is not stated by the maintainer',
      engineering: 'TDD workflows, Git and pull request automation, multi-perspective review, spec-driven tracks',
      custom: unstated('the maintainer'),
      updates: 'A plugin updates when its version number goes up',
    },
    choose: [
      'You want depth per language and stack: Python, JavaScript, infrastructure, security.',
      'You work in Codex CLI, Cursor or OpenCode and want one catalog there too.',
      'You want published measurements for the plugins you install.',
    ],
    fit: 'Choose Pace when the catalog should follow the org chart, with each role’s connectors declared in its plugin, a starter set per team and a fixed sequence for stacked pull requests.',
    questions: [
      {
        question: 'Does wshobson/agents have plugins for non-engineers?',
        answer:
          'Its plugin list has marketing and business sections. The README’s own summary names Python and JavaScript development, code review, testing, infrastructure and security.',
      },
      {
        question: 'Is the paid Verified layer needed to use the catalog?',
        answer:
          'The README says the free catalog stays MIT and keeps getting updates, and that Verified is a separate, paid layer sold by the maintainer’s company.',
      },
    ],
    sources: [
      { label: 'wshobson/agents README', href: 'https://github.com/wshobson/agents' },
      { label: 'Its plugin list', href: 'https://github.com/wshobson/agents/blob/main/docs/plugins.md' },
      { label: 'Its contributing guide', href: 'https://github.com/wshobson/agents/blob/main/CONTRIBUTING.md' },
    ],
  }),
  compared({
    id: 'awesome-copilot',
    name: 'Awesome Copilot',
    maker: 'GitHub',
    description:
      'Awesome Copilot is GitHub’s community collection for GitHub Copilot. Pace is built for Claude and brings one kit to Copilot. Compared, with sources.',
    lead: 'Awesome Copilot is the community collection GitHub hosts for Copilot, and Copilot’s default plugin marketplace. Pace lives in Claude and reaches Copilot with a single kit.',
    theirs: {
      what: '“A community-created collection of custom agents, instructions, skills, hooks, workflows, and plugins” for GitHub Copilot',
      price: unstated('GitHub'),
      license: 'MIT',
      runs: 'GitHub Copilot CLI and VS Code, as a default marketplace in both',
      install: 'copilot plugin install with the plugin’s name and @awesome-copilot',
      roles: unstated('GitHub'),
      connectors: 'Some of its agents integrate with MCP servers',
      engineering: 'Coding standards applied by file pattern, and community plugins for spec-driven development',
      custom: unstated('GitHub'),
      updates: 'Each plugin carries a semantic version',
    },
    choose: [
      'Your team works in GitHub Copilot and wants the marketplace that is already there.',
      'You want a wide community collection with full-text search.',
      'You want coding standards that apply by file pattern.',
    ],
    fit: 'Choose Pace when Claude Code or Cowork is where the work happens. For Copilot, Pace brings one thing: its engineering skills as a kit you copy into a repository, with a reviewer agent.',
    questions: [
      {
        question: 'Can I use Pace’s Copilot kit next to Awesome Copilot plugins?',
        answer:
          'The kit is files in your repository’s .github folder, and the installer keeps any skill, prompt or agent that already exists there. Awesome Copilot plugins install through Copilot’s own plugin command.',
      },
      {
        question: 'Who reviews what is in Awesome Copilot?',
        answer:
          'GitHub’s README says the customizations come from third-party developers and asks you to inspect any agent and its documentation before installing.',
      },
    ],
    sources: [
      { label: 'Awesome Copilot README', href: 'https://github.com/github/awesome-copilot' },
      {
        label: 'Its plugin documentation',
        href: 'https://github.com/github/awesome-copilot/blob/main/docs/README.plugins.md',
      },
      { label: 'Awesome Copilot LICENSE', href: 'https://github.com/github/awesome-copilot/blob/main/LICENSE' },
    ],
  }),
  compared({
    id: 'skills-sh',
    name: 'skills.sh',
    maker: 'Vercel',
    description:
      'skills.sh and the npx skills CLI install any skill from any repository into dozens of agents. Pace is one picked set with connectors. With sources.',
    lead: 'skills.sh is an open directory, and npx skills is the installer behind it. It moves skills from any repository into almost any agent. Pace is a single catalog somebody has already chosen.',
    theirs: {
      what: '“The CLI for the open agent skills ecosystem”',
      price: unstated('Vercel'),
      license: 'MIT',
      runs: 'OpenCode, Claude Code, Codex, Cursor and many more agents',
      install: 'npx skills add with a repository in owner/repo form',
      roles: 'A directory with topics such as marketing; bundles by role are not stated by Vercel',
      connectors: unstated('Vercel'),
      engineering: `${unstated('Vercel')}; the skills belong to their authors`,
      custom: 'Private repositories, packs that bundle skills, and skills marked internal',
      updates: 'npx skills update, with a lockfile that records the commit',
    },
    choose: [
      'You want one installer for skills from any repository, in nearly any agent.',
      'You need installs that a CI run can reproduce from a lockfile.',
      'You want to see third-party security audit results before you install.',
    ],
    fit: 'Choose Pace when you would rather start from a set that is already chosen, grouped by role, with slash commands and the connectors each plugin needs.',
    questions: [
      {
        question: 'Can npx skills install Pace’s skills?',
        answer:
          'Vercel’s CLI says it discovers skills declared in a repository’s .claude-plugin/marketplace.json. Pace has not tested that route; the supported installs are Claude Code, Cowork and the Copilot kit.',
      },
      {
        question: 'Does skills.sh vouch for the skills it lists?',
        answer:
          'Its documentation says it cannot guarantee the quality or security of every skill listed, and it publishes combined audit results from three security vendors.',
      },
    ],
    sources: [
      { label: 'skills.sh', href: 'https://skills.sh' },
      { label: 'skills.sh documentation', href: 'https://skills.sh/docs' },
      { label: 'skills.sh audits', href: 'https://skills.sh/audits' },
      { label: 'vercel-labs/skills README', href: 'https://github.com/vercel-labs/skills' },
    ],
  }),
];
