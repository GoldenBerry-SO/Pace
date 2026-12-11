// ABOUTME: The places Pace installs into, each with a page whose headline is the search it answers: Claude Code and
// ABOUTME: Cowork. Steps, limits and questions are checked against this repo's README and the maker's own docs.
// GitHub Copilot has its page in the docs (/docs/copilot/), written from copilot/README.md. Cursor, Gemini CLI and
// Codex have none: the build writes the /pace router into their skill folders, and no installer puts it there.
// Read the sources again before changing a step, and set CHECKED in site.ts to that day.
import { CHECKED } from './site';

export interface Step {
  title: string;
  detail: string;
  /** A command or a line to type, shown under the step. */
  code?: string;
}

export interface Harness {
  id: string;
  path: string;
  /** The link text in the footer and the header menu. */
  label: string;
  /** Under 60 characters. */
  title: string;
  /** At most 155 characters. */
  description: string;
  heading: string;
  lead: string;
  /** What the reader has to have first. */
  needs: string;
  steps: Step[];
  /** The conditions beside the promise. */
  limits: string[];
  questions: { question: string; answer: string }[];
  related: { href: string; label: string }[];
  sources: { label: string; href: string }[];
  film?: 'install';
  checked: string;
}

export const harnesses: Harness[] = [
  {
    id: 'claude-code',
    path: '/claude-code/',
    label: 'Pace for Claude Code',
    title: 'Claude Code plugins for every team · Pace',
    description:
      'Add the Pace marketplace to Claude Code with one command, then install a plugin per role: sales, marketing, engineering, data, finance. Free, Apache 2.0.',
    heading: 'Claude Code plugins for every team',
    lead: 'Pace is a free, open source marketplace you add to Claude Code from the terminal. It registers under the name pace, and each role installs as a plugin of its own.',
    needs: 'You need Claude Code, with the claude command on your PATH.',
    steps: [
      {
        title: 'Register the marketplace',
        detail:
          'Claude Code clones the catalog from GitHub and lists it as pace. Inside a session, /plugin marketplace add takes the same repository.',
        code: 'claude plugin marketplace add GoldenBerry-SO/Pace',
      },
      {
        title: 'Install the plugin for your role',
        detail:
          'Every plugin installs as its name followed by @pace. Claude Code puts it in your user scope; --scope project keeps it to one repository.',
        code: 'claude plugin install sales@pace',
      },
      {
        title: 'Say what you need',
        detail:
          'Skills match on what you type, so a plain sentence starts the sales plugin’s call-prep skill. The explicit form is /sales:call-prep.',
        code: 'Prep me for the Acme call.',
      },
      {
        title: 'Sign in to a tool when a skill asks',
        detail:
          'The first time a skill reaches for HubSpot or Slack, Claude Code sends you to that vendor’s sign-in in your browser. Run /mcp to see which servers are connected.',
      },
    ],
    limits: [
      'Claude Code turns auto-update on only for Anthropic’s official marketplaces. For Pace, run claude plugin update sales@pace when you want the newer version, one plugin at a time.',
      'A plugin without its connectors still works from web search and whatever you paste in.',
      'The pace-tools CLI wraps these same commands and stops with a message when the claude command is missing.',
    ],
    questions: [
      {
        question: 'Can I install several Pace plugins in one command?',
        answer:
          'Yes, with the wrapper: npx pace-tools install sales engineering data. It registers the marketplace first if this machine has not seen it yet.',
      },
      {
        question: 'How do I see which Pace plugins are installed?',
        answer:
          'Run npx pace-tools status in your shell, or type / in a Claude Code session to list every command the installed plugins bring.',
      },
      {
        question: 'How do I remove a Pace plugin from Claude Code?',
        answer:
          'Run npx pace-tools uninstall sales, with the plugin’s name in place of sales. npx pace-tools marketplace remove takes the whole catalog out again.',
      },
    ],
    related: [
      { href: '/docs/install/', label: 'The full install guide' },
      { href: '/plugins/', label: 'Browse the plugin catalog' },
      { href: '/docs/teams/', label: 'Starter sets by team' },
      { href: '/guides/share-claude-code-plugins-with-team/', label: 'Share plugins with your whole team' },
    ],
    sources: [
      { label: 'Claude Code docs: install and manage plugins', href: 'https://code.claude.com/docs/en/plugins/install' },
      { label: 'Claude Code docs: MCP', href: 'https://code.claude.com/docs/en/mcp' },
      { label: 'Pace README', href: 'https://github.com/GoldenBerry-SO/Pace#install' },
    ],
    film: 'install',
    checked: CHECKED,
  },
  {
    id: 'cowork',
    path: '/cowork/',
    label: 'Pace for Cowork',
    title: 'Claude Cowork plugins for every team · Pace',
    description:
      'Install Pace in Cowork, the Claude desktop app, from the Plugins page. A plugin per role for sales, marketing, finance, legal and more, with no terminal.',
    heading: 'Claude Cowork plugins for every team',
    lead: 'Cowork is the Claude desktop app, and Pace installs into it from the Plugins page. Add the marketplace once, then pick the plugins that match your job.',
    needs: 'You need the Claude desktop app with Cowork.',
    steps: [
      {
        title: 'Open the Plugins page',
        detail: 'In Cowork, open Customize in the sidebar and select Plugins.',
      },
      {
        title: 'Add the Pace marketplace',
        detail: 'Select Add marketplace and enter the repository. Cowork accepts the owner/repo shorthand for GitHub.',
        code: 'GoldenBerry-SO/Pace',
      },
      {
        title: 'Install the plugins for your role',
        detail:
          'A salesperson takes sales, a marketer takes marketing and brand-voice. Each plugin page on this site also has an Install in Cowork link that opens the app on that plugin.',
      },
      {
        title: 'Restart Cowork after the last install',
        detail: 'Quit the app fully and open it again, so the MCP servers the plugins declare register on a fresh start.',
      },
    ],
    limits: [
      'On a Team or Enterprise plan, an owner decides which plugins members can use, under Organization settings, Plugins & skills.',
      'Making a plugin available to an organization leaves its bundled connectors for each member to connect.',
      'To get a newer version, select Check for updates on the marketplace in the Plugins page, or turn on Sync automatically.',
    ],
    questions: [
      {
        question: 'Do I need a terminal to use Pace in Cowork?',
        answer:
          'Cowork needs none. Adding the marketplace, installing a plugin and signing in to a connector all happen in the app and your browser.',
      },
      {
        question: 'Which Pace plugins make sense for someone outside engineering?',
        answer:
          'Start with the one named after your team, then add productivity and enterprise-search, which work across roles. The team guides list a starter set for each department.',
      },
      {
        question: 'Can a scheduled routine use a Pace plugin?',
        answer:
          'The cookbook’s recipes are built that way: a routine in Cowork runs a prompt on a schedule, and the prompt calls skills from the plugin you installed.',
      },
    ],
    related: [
      { href: '/docs/install/#cowork', label: 'Cowork install, step by step' },
      { href: '/cookbook/', label: 'Recipes and routines by team' },
      { href: '/docs/connectors/', label: 'How connectors authorize' },
      { href: '/guides/connect-hubspot-to-claude-mcp/', label: 'Connect HubSpot to Claude' },
    ],
    sources: [
      { label: 'Claude docs: plugins in Cowork', href: 'https://claude.com/docs/cowork/guide/plugins' },
      { label: 'Claude docs: plugins for organizations', href: 'https://claude.com/docs/plugins/admin' },
      { label: 'Pace README', href: 'https://github.com/GoldenBerry-SO/Pace#install' },
    ],
    checked: CHECKED,
  },
];
