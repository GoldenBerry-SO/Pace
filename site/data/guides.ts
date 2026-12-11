// ABOUTME: The how-to guides, each answering one job a reader searches for. A guide first shows the ways that use
// ABOUTME: what the reader already has, with the maker's own page as the source, and then how Pace does it.
// The steps for other people's tools follow their makers' documentation, read on the day in `checked`; read them
// again before changing a step. What Pace does is checked against this repo: README.md, copilot/README.md and the
// skills under plugins/engineering/skills.
import { CHECKED } from './site';

export interface Source {
  label: string;
  href: string;
}

export interface Guide {
  slug: string;
  path: string;
  /** The link text in the footer and on the guides page. */
  label: string;
  /** Under 60 characters with the brand. */
  title: string;
  /** At most 155 characters. */
  description: string;
  heading: string;
  lead: string;
  /** Ways that need nothing new, in the order a reader would try them. */
  already: { title: string; steps: string[]; code?: string; source: Source }[];
  ours: {
    intro: string;
    /** In order: the numbers carry meaning. */
    steps: { title: string; detail: string; code?: string }[];
    page: { href: string; label: string };
    /** The close-up that plays on this guide, where one shows the job. */
    film?: 'install' | 'stack';
  };
  checked: string;
}

const guide = (entry: Omit<Guide, 'path' | 'title' | 'checked'>): Guide => ({
  ...entry,
  path: `/guides/${entry.slug}/`,
  title: `${entry.heading} · Pace`,
  checked: CHECKED,
});

const claudeMcp: Source = { label: 'Claude Code docs: MCP', href: 'https://code.claude.com/docs/en/mcp' };
const hubspotConnector: Source = {
  label: 'HubSpot: set up and use the HubSpot connector for Claude',
  href: 'https://knowledge.hubspot.com/integrations/set-up-and-use-the-hubspot-connector-for-claude',
};
const gitRebase: Source = { label: 'Git: git-rebase', href: 'https://git-scm.com/docs/git-rebase' };

export const guides: Guide[] = [
  guide({
    slug: 'connect-hubspot-to-claude-mcp',
    label: 'Connect HubSpot to Claude with MCP',
    heading: 'How to connect HubSpot to Claude with MCP',
    description:
      'Connect HubSpot to Claude with MCP three ways: the connector in the Claude app, one command in Claude Code, a shared .mcp.json. Then a plugin that uses it.',
    lead: 'HubSpot runs a remote MCP server, and Claude can talk to it from the app or from Claude Code. Both routes are below with HubSpot’s and Anthropic’s own steps, followed by a sales plugin that puts the connection to work.',
    already: [
      {
        title: 'Add the HubSpot connector in the Claude app',
        steps: [
          'In Claude, click your profile icon in the bottom left, then Settings, then Customize in the left sidebar.',
          'Search for HubSpot and click Connect.',
          'Select the permissions you want to allow for the connector and click Connect app.',
          'In a chat, click + and then Connectors, and switch HubSpot on.',
          'HubSpot asks for a paid Claude plan, and a Super Admin has to approve the connector before other users in the account can connect.',
        ],
        source: hubspotConnector,
      },
      {
        title: 'Add HubSpot’s server to Claude Code',
        steps: [
          'Run the command below in your shell. The user scope makes the server available to you in every project.',
          'Start Claude Code and run /mcp to sign in to HubSpot in your browser.',
          'claude mcp list shows the servers you have, and claude mcp remove hubspot takes this one out.',
        ],
        code: 'claude mcp add --transport http hubspot --scope user https://mcp.hubspot.com/anthropic',
        source: claudeMcp,
      },
      {
        title: 'Share the server with everyone on a repository',
        steps: [
          'Put the entry below in a file named .mcp.json at the project root and commit it.',
          'Each teammate approves the server the first time they run claude in that folder, then signs in with their own HubSpot account.',
        ],
        code: '{ "mcpServers": { "hubspot": { "type": "http", "url": "https://mcp.hubspot.com/anthropic" } } }',
        source: claudeMcp,
      },
      {
        title: 'Know what the connection can touch',
        steps: [
          'HubSpot’s table of objects shows what the connector can read, create and update: contacts, companies, deals, tickets and more.',
          'The same table lists no delete for any object, and creating or updating is limited to 10 records at a time.',
          'HubSpot suggests setting the connector’s write tools to Needs Approval, so Claude asks before it changes a record.',
        ],
        source: hubspotConnector,
      },
    ],
    ours: {
      intro:
        'Pace’s sales plugin declares HubSpot’s server in its own .mcp.json, beside Slack, Close, Clay and the other tools a sales team works in. Installing the plugin brings the connection and the skills that use it together.',
      steps: [
        {
          title: 'Install the sales plugin',
          detail: 'Register the marketplace once, then install sales. In Cowork, the plugin’s page has an install link.',
          code: 'claude plugin install sales@pace',
        },
        {
          title: 'Ask for the call prep',
          detail:
            'The call-prep skill picks the sentence up, and Claude asks you to sign in to HubSpot the first time it needs the account.',
          code: 'Prep me for my call with Acme.',
        },
        {
          title: 'Read the brief',
          detail:
            'You get the account’s context, the people in the meeting and a suggested agenda, drawn from the CRM you connected.',
        },
      ],
      page: { href: '/plugins/sales/', label: 'The sales plugin and its connectors' },
    },
  }),
  guide({
    slug: 'stacked-pull-requests-claude-code',
    label: 'Stacked pull requests with Claude Code',
    heading: 'A stacked pull request workflow with Claude Code',
    description:
      'Stack pull requests with git and the GitHub CLI: bases, rebase --onto, --update-refs, force-with-lease. Then five Claude Code skills that run the sequence.',
    lead: 'A stack is a chain of small pull requests, each opened on the branch beneath it. Git and GitHub already have what the chain needs; the commands are below, and after them the five skills that drive it from Claude Code.',
    already: [
      {
        title: 'Open each pull request on the one beneath it',
        steps: [
          'Create the second branch while the first is checked out: git checkout -b part-2.',
          'Open its pull request with the first branch as the base, using the command below.',
          'gh pr edit --base main changes the base later, once the first part has merged.',
        ],
        code: 'gh pr create --base part-1',
        source: { label: 'GitHub CLI manual: gh pr create', href: 'https://cli.github.com/manual/gh_pr_create' },
      },
      {
        title: 'Let GitHub retarget the stack after a merge',
        steps: [
          'Delete the head branch after its pull request merges. GitHub then finds every open pull request that used that branch as a base and points it at the merged pull request’s own base.',
        ],
        source: {
          label: 'GitHub Docs: merging a pull request',
          href: 'https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request',
        },
      },
      {
        title: 'Move the rest of the stack with git rebase',
        steps: [
          'The command below replays the commits of part-2 that came after part-1 onto main.',
          'Add --update-refs and git also moves every branch that points into the commits being rebased.',
        ],
        code: 'git rebase --onto main part-1 part-2',
        source: gitRebase,
      },
      {
        title: 'Push the rebased branches with a lease',
        steps: [
          'The command below overwrites the remote branch only while it still holds the commit you last fetched, and fails otherwise.',
        ],
        code: 'git push --force-with-lease',
        source: { label: 'Git: git-push', href: 'https://git-scm.com/docs/git-push' },
      },
      {
        title: 'Ask Claude Code to open the pull request',
        steps: [
          'With the GitHub CLI installed and signed in, tell Claude “create a pr for my changes” and it opens the pull request and can read the review comments afterwards.',
        ],
        source: {
          label: 'Claude Code docs: common workflows',
          href: 'https://code.claude.com/docs/en/common-workflows',
        },
      },
    ],
    ours: {
      intro:
        'Pace’s engineering plugin gives the stack a fixed sequence of five skills. Each pull request closes one sub-issue of an epic, and the skills keep the bases, the issue links and the order right.',
      steps: [
        {
          title: 'Spec the feature',
          detail:
            'The spec skill refines a feature into a tracked epic with ordered sub-issues, one per pull request. It writes no code.',
          code: '/engineering:spec',
        },
        {
          title: 'Implement the epic',
          detail:
            'The implement skill takes the epic’s number, builds each sub-issue on a branch stacked on the last, and opens a pull request per branch against the one before it. Each body carries Closes, Part of and Stacked on lines.',
          code: '/engineering:implement 42',
        },
        {
          title: 'Answer the review',
          detail:
            'The review skill fetches the comments on a pull request, groups them by file, fixes or declines each with a reason and posts the replies inline.',
          code: '/engineering:review',
        },
        {
          title: 'Rebase the next one',
          detail:
            'After an earlier pull request is squash-merged, topr rebases the next onto the latest origin/main, keeps only the commits that belong to it and force-pushes.',
          code: '/engineering:topr 44',
        },
        {
          title: 'Reset for the next task',
          detail: 'The next skill leaves you on a clean branch rebased on the latest main.',
          code: '/engineering:next',
        },
      ],
      page: { href: '/for-engineering/', label: 'Pace for engineering teams' },
      film: 'stack',
    },
  }),
  guide({
    slug: 'share-claude-code-plugins-with-team',
    label: 'Share Claude Code plugins with your team',
    heading: 'Share Claude Code plugins with your whole team',
    description:
      'How a team shares Claude Code plugins: a marketplace in a repository, settings that register it for every contributor, and an owner’s controls in Cowork.',
    lead: 'Claude Code installs plugins from marketplaces, and a marketplace is a repository with one JSON file in it. Anthropic’s docs describe how to publish one, register it for a whole repository and restrict what is allowed.',
    already: [
      {
        title: 'Publish a marketplace from a repository',
        steps: [
          'Add a file at .claude-plugin/marketplace.json with a name, an owner and a plugins array. Each plugin entry needs a name and a source.',
          'Run claude plugin validate on the directory to check the file.',
          'Teammates register it with /plugin marketplace add and your repository in owner/repo form, then install a plugin as its name, an @ and the marketplace’s name.',
        ],
        code: '/plugin marketplace add your-org/plugins',
        source: {
          label: 'Claude Code docs: create a plugin marketplace',
          href: 'https://code.claude.com/docs/en/plugins/create-marketplace',
        },
      },
      {
        title: 'Register it for everyone who opens a repository',
        steps: [
          'In that repository’s .claude/settings.json, list the marketplace under extraKnownMarketplaces and the plugins under enabledPlugins.',
          'The marketplace entry applies once a contributor has trusted the folder.',
          'Enabling a plugin there leaves the install to each contributor, who runs the command below.',
        ],
        code: 'claude plugin install formatter@your-org --scope project',
        source: {
          label: 'Claude Code docs: plugins for your organization',
          href: 'https://code.claude.com/docs/en/plugins/org',
        },
      },
      {
        title: 'Decide which marketplaces are allowed',
        steps: [
          'In managed settings, strictKnownMarketplaces is an allowlist of the sources plugins may come from, and blockedMarketplaces is a blocklist.',
          'An empty allowlist blocks every source, Anthropic’s official marketplace included.',
        ],
        source: {
          label: 'Claude Code docs: plugins for your organization',
          href: 'https://code.claude.com/docs/en/plugins/org',
        },
      },
      {
        title: 'Hand plugins out in Cowork',
        steps: [
          'An owner of a Team or Enterprise organization opens Organization settings, then Plugins & skills.',
          'Each plugin is set to Not available, Available to install, Installed by default or Required.',
        ],
        source: { label: 'Claude docs: plugins for organizations', href: 'https://claude.com/docs/plugins/admin' },
      },
    ],
    ours: {
      intro:
        'Pace is a marketplace already built in this shape: one repository, one marketplace.json, a plugin per role. Register it as it is, or fork it and the catalog becomes your company’s own.',
      steps: [
        {
          title: 'Register Pace for the team',
          detail:
            'Each person runs the command once. To have a repository offer it, name GoldenBerry-SO/Pace under extraKnownMarketplaces in its settings file.',
          code: 'claude plugin marketplace add GoldenBerry-SO/Pace',
        },
        {
          title: 'Give each role its starter set',
          detail:
            'The CLI prints the plugins a team starts with. Run it bare to list every team, or with a team’s name for that one.',
          code: 'npx pace-tools teams sales',
        },
        {
          title: 'Fork it when you want your own commands',
          detail:
            'Fork the repository, rename the /pace router and write a reference file per command. Teammates then add your fork in place of Pace.',
        },
      ],
      page: { href: '/docs/teams/', label: 'Starter sets for every team' },
    },
  }),
  guide({
    slug: 'agent-skills-github-copilot',
    label: 'Agent Skills in GitHub Copilot',
    heading: 'How to use Agent Skills in GitHub Copilot',
    description:
      'Where GitHub Copilot reads SKILL.md files, what the frontmatter needs, how to call a skill in VS Code and the CLI, and a ready-made engineering kit.',
    lead: 'GitHub Copilot loads Agent Skills, folders with a SKILL.md that it reads when a task matches. GitHub’s and VS Code’s docs say where the folders go and how a skill gets called.',
    already: [
      {
        title: 'Put a skill in your repository',
        steps: [
          'Create a folder per skill under .github/skills, with a file named SKILL.md inside. Copilot also reads project skills from .claude/skills and .agents/skills.',
          'Give the file frontmatter with a name, in lowercase with hyphens for spaces, and a description of what the skill does and when Copilot should use it.',
          'Copilot then picks the skill by itself when it is relevant to your prompt.',
        ],
        source: {
          label: 'GitHub Docs: about agent skills',
          href: 'https://docs.github.com/en/copilot/concepts/customizations/agent-skills',
        },
      },
      {
        title: 'Call a skill by name in VS Code',
        steps: [
          'Type / in the chat input field to see the available skills and prompts, and select one to run it.',
          'VS Code’s docs say prompt files run only in its Local harness, which is to be removed by February 2027, and advise converting them to skills.',
        ],
        source: {
          label: 'VS Code docs: agent skills',
          href: 'https://code.visualstudio.com/docs/agent-customization/agent-skills',
        },
      },
      {
        title: 'Install a published skill with the GitHub CLI',
        steps: [
          'gh skill is in public preview and needs GitHub CLI 2.90.0 or later.',
          'The command below copies one skill from a repository into yours.',
        ],
        code: 'gh skill install OWNER/REPOSITORY SKILL',
        source: {
          label: 'GitHub Docs: adding agent skills',
          href: 'https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills',
        },
      },
      {
        title: 'Keep the always-on rules in an instructions file',
        steps: [
          'Rules for every request go in copilot-instructions.md in the repository’s .github directory.',
          'Rules for some paths go in files named NAME.instructions.md within or below .github/instructions.',
        ],
        source: {
          label: 'GitHub Docs: about custom instructions',
          href: 'https://docs.github.com/en/copilot/concepts/prompting-and-context/custom-instructions',
        },
      },
    ],
    ours: {
      intro:
        'Pace’s Copilot kit is its engineering plugin converted to this layout: a skill folder per command, a prompt file per skill, a short instructions block and a reviewer agent.',
      steps: [
        {
          title: 'Run the installer from the repository root',
          detail:
            'It adds files and deletes none of yours. A skill, prompt or agent that already exists is kept unless you pass --force, and --dry-run shows what would change.',
          code: 'npx pace-tools copilot',
        },
        {
          title: 'Commit the .github folder',
          detail: 'The whole team, and Copilot’s coding agent, then get the same setup from the repository.',
        },
        {
          title: 'Call a command in Copilot chat',
          detail:
            'grill-me, to-prd, to-issues and tdd are slash commands there, and @reviewer reads a diff in a fresh context against the standards.',
          code: '/grill-me a CSV export for the orders table',
        },
      ],
      page: { href: '/docs/copilot/', label: 'Pace for GitHub Copilot, in full' },
    },
  }),
];
