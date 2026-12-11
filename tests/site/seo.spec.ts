// ABOUTME: What search engines, shared links and visitors get from every public page: one headline, a title and
// ABOUTME: description that fit a result, one address, links that land, structured data, a share image and safe headers.
import { type Page, expect, test as base } from '@playwright/test';
import { company } from '../../site/data/company';
import { alternatives, features } from '../../site/data/compare';
import { homeQuestions, topics } from '../../site/data/faq';
import { guides } from '../../site/data/guides';
import { harnesses } from '../../site/data/harnesses';
import { footerGroups, home, pages, trail } from '../../site/data/pages';
import shareImages from '../../site/data/shareImages.json' with { type: 'json' };
import { OTHER_HOSTS, SITE, VERSION } from '../../site/data/site';

interface Seen {
  status: number;
  title: string;
  metas: Record<string, string>;
  canonical: string | null;
  h1: string[];
  /** h1 to h3, each with whether it sits in the changelog or in text imported from a plugin. */
  headings: { text: string; exempt: boolean }[];
  links: string[];
  inlineScripts: number;
  structured: Record<string, any>[];
  footer: string[];
}

const clean = (text: string) => text.replace(/\s+/g, ' ').trim();

/** One visit to every public page, shared by the tests that read the whole site. */
const test = base.extend<object, { site: Map<string, Seen> }>({
  site: [
    async ({ browser }, use) => {
      const context = await browser.newContext({ baseURL: base.info().project.use.baseURL });
      const page = await context.newPage();
      const seen = new Map<string, Seen>();
      for (const entry of pages) {
        const response = await page.goto(entry.path);
        const read = await page.evaluate(() => {
          const text = (element: Element) => (element.textContent ?? '').replace(/\s+/g, ' ').trim();
          const metas: Record<string, string> = {};
          for (const meta of document.querySelectorAll('meta')) {
            const key = meta.getAttribute('name') ?? meta.getAttribute('property');
            if (key) metas[key] = meta.getAttribute('content') ?? '';
          }
          return {
            title: document.title,
            metas,
            canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
            h1: [...document.querySelectorAll('h1')].map(text),
            headings: [...document.querySelectorAll('main :is(h1, h2, h3)')].map((heading) => ({
              text: text(heading),
              exempt: Boolean(heading.closest('#changelog, [data-upstream]')),
            })),
            links: [...document.querySelectorAll('a[href]')].map((anchor) => anchor.getAttribute('href') ?? ''),
            inlineScripts: [...document.querySelectorAll('script')].filter(
              (script) => !script.src && script.type !== 'application/ld+json',
            ).length,
            structured: [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) =>
              JSON.parse(script.textContent ?? '{}'),
            ),
            footer: [...document.querySelectorAll('footer nav a')].map((anchor) => anchor.getAttribute('href') ?? ''),
          };
        });
        seen.set(entry.path, {
          status: response?.status() ?? 0,
          ...read,
          structured: read.structured.flatMap((data) => {
            expect(data['@context'], entry.path).toBe('https://schema.org');
            return data['@graph'] ?? [data];
          }),
        });
      }
      await context.close();
      await use(seen);
    },
    { scope: 'worker' },
  ],
});

const ofType = (entries: Record<string, any>[], type: string) => entries.filter((entry) => entry['@type'] === type);
async function structuredData(page: Page) {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.flatMap((text) => {
    const data = JSON.parse(text);
    return (data['@graph'] ?? [data]) as Record<string, any>[];
  });
}

/** The pages that carry the brand card: the home page, whose card already says what Pace is, and the legal pages. */
const BRAND_CARD = ['/', '/security/', '/privacy/', '/imprint/'];

test.describe('every public page', () => {
  test('has one headline and its own title, description and address', async ({ site }) => {
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    for (const entry of pages) {
      const seen = site.get(entry.path)!;
      expect(seen.status, entry.path).toBe(200);
      expect(seen.h1, entry.path).toHaveLength(1);
      expect(seen.title, entry.path).toBe(entry.title);
      expect(seen.title.length, `${entry.path}: ${seen.title}`).toBeLessThan(60);
      expect(titles.get(seen.title), `${entry.path} repeats a title`).toBeUndefined();
      titles.set(seen.title, entry.path);
      const description = seen.metas.description;
      expect(description, entry.path).toBe(entry.description);
      expect(description.length, `${entry.path}: description`).toBeGreaterThanOrEqual(50);
      expect(description.length, `${entry.path}: description`).toBeLessThanOrEqual(155);
      expect(descriptions.get(description), `${entry.path} repeats a description`).toBeUndefined();
      descriptions.set(description, entry.path);
      expect(seen.metas['og:description'], entry.path).toBe(description);
      expect(seen.metas['twitter:description'], entry.path).toBe(description);
      expect(seen.metas['og:title'], entry.path).toBe(seen.title);
      expect(seen.metas['twitter:card'], entry.path).toBe('summary_large_image');
      // One host, one trailing-slash form: the address the page is served at.
      expect(entry.path.endsWith('/'), entry.path).toBe(true);
      expect(seen.canonical, entry.path).toBe(`${SITE}${entry.path}`);
      expect(seen.metas['og:url'], entry.path).toBe(`${SITE}${entry.path}`);
      // The image's description is the page's own title.
      expect(seen.metas['og:image:alt'], entry.path).toBe(seen.title);
      expect(seen.metas['twitter:image:alt'], entry.path).toBe(seen.title);
      expect(seen.metas.robots, entry.path).toBeUndefined();
      expect(seen.metas.keywords, entry.path).toBeUndefined();
    }
  });

  test('links only to addresses that answer without a redirect', async ({ site, request }) => {
    const known = new Set(pages.map((entry) => entry.path));
    const files = new Map<string, number>();
    for (const [path, seen] of site) {
      for (const href of seen.links) {
        if (!href.startsWith('/')) {
          // Everything else leaves the site, mails someone or stays on the page.
          expect(href, `${path} links to ${href}`).toMatch(/^(https:\/\/|mailto:|#)/);
          continue;
        }
        const target = href.split('#')[0]!.split('?')[0]!;
        if (known.has(target)) continue;
        // A file, not a page: the marketplace JSON, an icon. It has to be there.
        expect(target, `${path} links to ${href}, which is no page of the site`).toMatch(/\.[a-z0-9]+$/);
        if (!files.has(target)) files.set(target, (await request.get(target, { maxRedirects: 0 })).status());
        expect(files.get(target), `${path} links to ${href}`).toBe(200);
      }
    }
  });

  test('runs no inline script, so the Content-Security-Policy holds', async ({ site }) => {
    for (const [path, seen] of site) expect(seen.inlineScripts, path).toBe(0);
  });

  test('leads back to the home page with a breadcrumb trail search engines can read', async ({ site }) => {
    for (const entry of pages) {
      const crumbs = ofType(site.get(entry.path)!.structured, 'BreadcrumbList');
      if (entry.path === '/') {
        expect(crumbs, entry.path).toHaveLength(0);
        continue;
      }
      expect(crumbs, entry.path).toHaveLength(1);
      const expected = trail(entry.path);
      expect(expected.at(-1)?.path, entry.path).toBe(entry.path);
      expect(crumbs[0]!.itemListElement.map((item: any) => item.item)).toEqual(
        expected.map((step) => `${SITE}${step.path}`),
      );
    }
  });

  test('is listed in the footer, on every page', async ({ site }) => {
    const expected = footerGroups.flatMap((group) =>
      pages.filter((entry) => entry.group === group.id).map((entry) => entry.path),
    );
    expect([...expected].sort()).toEqual(pages.map((entry) => entry.path).sort());
    for (const [path, seen] of site) expect(seen.footer, path).toEqual(expected);
  });

  test('writes headings without a full stop', async ({ site }) => {
    for (const [path, seen] of site) {
      for (const heading of seen.headings.filter((candidate) => !candidate.exempt)) {
        expect(heading.text, `${path}: "${heading.text}"`).not.toMatch(/\.$/);
      }
    }
  });
});

test('the sitemap lists exactly the public pages, with a date where one is kept', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const urls = [...sitemap.matchAll(/<url><loc>(.*?)<\/loc>(?:<lastmod>(.*?)<\/lastmod>)?<\/url>/g)];
  expect(urls.map((match) => match[1])).toEqual(pages.map((entry) => `${SITE}${entry.path}`));
  for (const [, location, lastmod] of urls) {
    const entry = pages.find((candidate) => `${SITE}${candidate.path}` === location);
    expect(lastmod, location).toBe(entry?.updated);
  }
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  // The address the old sitemap had still leads somewhere.
  const old = await request.get('/sitemap-index.xml', { maxRedirects: 0 });
  expect(old.status()).toBe(301);
  expect(old.headers().location).toBe('/sitemap.xml');
});

test('an address that does not exist answers 404 and stays out of search', async ({ page }) => {
  const response = await page.goto('/nowhere/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  const footer = await page.locator('footer nav a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(footer).toHaveLength(pages.length);
});

test('the home page names the software, the site and its maker for search engines', async ({ page }) => {
  await page.goto('/');
  const graph = await structuredData(page);
  expect(graph.map((entry) => entry['@type'])).toEqual(['SoftwareApplication', 'WebSite', 'Organization']);
  const [app, site, maker] = graph;
  expect(app!.softwareVersion).toBe(VERSION);
  expect(app!.offers).toMatchObject({ price: '0', priceCurrency: 'USD' });
  expect(app!.license).toBe('https://www.apache.org/licenses/LICENSE-2.0');
  expect(app!.description).toBe(home.description);
  expect(site).toMatchObject({ name: 'Pace', url: `${SITE}/` });
  expect(maker!.name).toBe(company.name);
  expect(maker!.url).toBe(company.url);
  // One maker: the software's publisher points at the Organization entry.
  expect(app!.publisher['@id']).toBe(maker!['@id']);
});

test('the home page states what Pace is, what it costs and where it runs before anything else', async ({ page }) => {
  await page.goto('/');
  const facts = page.locator('#hero [data-facts]');
  await expect(facts).toContainText('Free');
  await expect(facts).toContainText('open source');
  await expect(facts).toContainText('Apache 2.0');
  await expect(facts).toContainText('Claude Code');
  await expect(facts).toContainText('Cowork');
  const box = await facts.boundingBox();
  expect(box!.y + box!.height).toBeLessThan(900);
  // The harness list names only the places Pace installs into.
  await expect(page.locator('#hero [data-works-with] li')).toHaveText(['Claude Code', 'Cowork', 'GitHub Copilot']);
});

test('the home page keeps to the house rules for copy', async ({ page }) => {
  await page.goto('/');
  // One kicker at most: the small uppercase label above a heading.
  expect(await page.locator('main [data-kicker]').count()).toBeLessThanOrEqual(1);
  // The changelog block keeps its markup; its number is hidden with the rest gone.
  expect(await page.locator('main [class*="eyebrow"]:visible, main .section-number:visible').count()).toBe(0);
  // The changelog is a release record and keeps its own words.
  const copy = await page.evaluate(() => {
    const main = document.querySelector('main')!.cloneNode(true) as HTMLElement;
    main.querySelector('#changelog')?.remove();
    return main.innerText;
  });
  // A count of plugins or skills is right the day it ships and wrong the week after.
  expect(copy).not.toMatch(/\b(\d+|fifty)\s+(\w+\s+)?(plugins|skills|workflows|sub-commands)\b/i);
  expect(copy).not.toMatch(/\band \d+ more\b/i);
  expect(copy).not.toContain('—');
  expect(copy).not.toMatch(/ : /);
  expect(copy).not.toMatch(/, not [a-z]/);
});

test('the hero glow settles instead of drifting forever', async ({ page }) => {
  await page.goto('/');
  for (const selector of ['.hero-glow', '.closing-cta-glow']) {
    const count = await page.locator(selector).evaluate((glow) => getComputedStyle(glow).animationIterationCount);
    expect(count, selector).toBe('1');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  expect(await page.locator('.hero-glow').evaluate((glow) => getComputedStyle(glow).animationName)).toBe('none');
});

test('the questions page shows every answer, and search engines read the same words', async ({ page }) => {
  await page.goto('/faq/');
  await expect(page.locator('h1')).toHaveText('Questions and answers');
  const shown = topics.flatMap((topic) => topic.questions);
  await expect(page.locator('main section > h2')).toHaveText(topics.map((topic) => topic.title));
  await expect(page.locator('main h3')).toHaveText(shown.map((entry) => entry.question));
  for (const entry of shown) {
    await expect(page.locator(`#${entry.id}`)).toContainText(entry.answer);
    await expect(page.locator(`#${entry.id}`)).toBeVisible();
  }
  const [faq] = ofType(await structuredData(page), 'FAQPage');
  expect(faq!.mainEntity.map((item: any) => [item.name, item.acceptedAnswer.text])).toEqual(
    shown.map((entry) => [entry.question, entry.answer]),
  );
});

test('the home page asks only what its sections leave open, and links to the rest', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#faq');
  await expect(section.locator('h2')).toHaveText('Questions');
  await expect(section.locator('summary')).toHaveText(homeQuestions.map((entry) => entry.question));
  // Native disclosures: the answers are in the page and open without a script.
  await section.locator('summary').first().click();
  await expect(section.locator('details').first()).toContainText(homeQuestions[0]!.answer);
  await expect(section.getByRole('link', { name: 'All questions' })).toHaveAttribute('href', '/faq/');
  expect(ofType(await structuredData(page), 'FAQPage')).toHaveLength(0);
});

for (const entry of harnesses) {
  test(`${entry.path} answers its search with steps, limits and questions of its own`, async ({ page }) => {
    await page.goto(entry.path);
    await expect(page.locator('h1')).toHaveText(entry.heading);
    await expect(page.locator('main')).toContainText(entry.needs);
    await expect(page.locator('#setup ol > li h3')).toHaveText(entry.steps.map((step) => step.title));
    for (const limit of entry.limits) await expect(page.locator('#limits')).toContainText(limit);
    const questions = page.locator('#questions');
    await expect(questions.locator('h3')).toHaveText(entry.questions.map((item) => item.question));
    for (const item of entry.questions) await expect(questions).toContainText(item.answer);
    const [faq] = ofType(await structuredData(page), 'FAQPage');
    expect(faq!.mainEntity.map((item: any) => item.name)).toEqual(entry.questions.map((item) => item.question));
    const related = await page.locator('#related a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(related).toEqual(entry.related.map((link) => link.href));
    const sources = await page.locator('#sources a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(sources).toEqual(entry.sources.map((source) => source.href));
    await expect(page.locator('[data-checked]')).toHaveAttribute('datetime', entry.checked);
    // The home page leads here.
    await page.goto('/');
    await expect(page.locator(`main a[href="${entry.path}"]`).first()).toBeVisible();
  });
}

for (const guide of guides) {
  test(`${guide.path} helps with what the reader already has before it names Pace`, async ({ page }) => {
    await page.goto(guide.path);
    await expect(page.locator('h1')).toHaveText(guide.heading);
    // The ways that need nothing new come first, each with the maker's own page behind it.
    const already = page.locator('#already');
    await expect(already.locator('h3')).toHaveText(guide.already.map((way) => way.title));
    const sources = await already
      .locator('a[data-source]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(sources).toEqual(guide.already.map((way) => way.source.href));
    for (const href of sources) {
      expect(href).toMatch(/^https:\/\//);
      expect(href).not.toMatch(/pace\.tools|GoldenBerry/);
    }
    for (const way of guide.already) for (const step of way.steps) await expect(already).toContainText(step);
    expect(clean(await already.innerText())).not.toMatch(/\bPace\b/);
    expect(
      await already.evaluate((first) =>
        Boolean(
          first.compareDocumentPosition(document.querySelector('#ours') as Element) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
    ).toBe(true);
    const ours = page.locator('#ours');
    await expect(ours.locator('ol > li h3')).toHaveText(guide.ours.steps.map((step) => step.title));
    await expect(ours.locator(`a[href="${guide.ours.page.href}"]`)).toHaveCount(1);
    await expect(page.locator('[data-checked]')).toHaveAttribute('datetime', guide.checked);
    const data = await structuredData(page);
    const [article] = ofType(data, 'Article');
    expect(article!.headline).toBe(guide.heading);
    expect(article!.dateModified).toBe(guide.checked);
    expect(article!.publisher.name).toBe(company.name);
    expect((await page.request.get(new URL(article!.image).pathname)).status()).toBe(200);
  });
}

for (const other of alternatives) {
  test(`${other.path} compares feature by feature, says when ${other.name} is the better choice, and cites it`, async ({
    page,
  }) => {
    await page.goto(other.path);
    await expect(page.locator('h1')).toHaveText(other.heading);
    const rows = page.locator('#compare tbody tr');
    await expect(rows.locator('th')).toHaveText(features.map((feature) => feature.label));
    await expect(rows.locator('td:nth-of-type(1)')).toHaveText(features.map((feature) => feature.ours));
    await expect(rows.locator('td:nth-of-type(2)')).toHaveText(features.map((feature) => other.theirs[feature.id]));
    await expect(page.locator('#compare thead th')).toHaveText(['Feature', 'Pace', other.name]);
    await expect(page.locator('#choose li')).toHaveText(other.choose);
    expect(other.choose.length).toBeGreaterThanOrEqual(2);
    await expect(page.locator('#fit')).toContainText(other.fit);
    const sources = await page.locator('#sources a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    expect(sources).toEqual(other.sources.map((source) => source.href));
    // Only the maker's own pages stand behind a claim about the maker's work.
    for (const href of sources) expect(href).toMatch(/^https:\/\/(github\.com|code\.claude\.com|claude\.com|skills\.sh)/);
    await expect(page.locator('[data-checked]')).toHaveAttribute('datetime', '2026-12-11');
    // A price appears only where the maker states one.
    expect(Object.values(other.theirs).join(' ')).not.toMatch(/[$€£]\s?\d/);
    const questions = page.locator('#questions');
    await expect(questions.locator('h3')).toHaveText(other.questions.map((item) => item.question));
    const [faq] = ofType(await structuredData(page), 'FAQPage');
    expect(faq!.mainEntity.map((item: any) => item.acceptedAnswer.text)).toEqual(
      other.questions.map((item) => item.answer),
    );
  });
}

test('the guides page and the comparison page lead to every one of theirs', async ({ page }) => {
  await page.goto('/guides/');
  const guideLinks = await page.locator('main #all a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(guideLinks).toEqual(guides.map((guide) => guide.path));
  await page.goto('/compare/');
  const rows = page.locator('main #all tbody tr');
  await expect(rows).toHaveCount(alternatives.length + 1);
  const links = await rows.locator('th a').evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href')));
  expect(links).toEqual(alternatives.map((other) => other.path));
  for (const other of alternatives) {
    await expect(page.locator(`main #all tr[data-alternative="${other.id}"] td`).first()).toHaveText(other.theirs.runs);
  }
});

test('a hub card opens its page from anywhere on the card, the arrow included', async ({ page }) => {
  // The arrow is drawn on the card, apart from the link's words; a click on it has to reach the link.
  const first = alternatives[0]!;
  await page.goto('/compare/');
  const card = (await page.locator(`main #all tr[data-alternative="${first.id}"]`).boundingBox())!;
  await page.mouse.click(card.x + card.width - 30, card.y + 34);
  await expect(page).toHaveURL(new RegExp(`${first.path}$`));
  await page.goto('/compare/');
  // On a fact under the name, well inside the first screen.
  await page.mouse.click(card.x + card.width / 2, card.y + 120);
  await expect(page).toHaveURL(new RegExp(`${first.path}$`));

  const guide = guides[0]!;
  await page.goto('/guides/');
  const tile = (await page.locator('main #all > li').first().boundingBox())!;
  // The arrow sits at the foot of the card, the terminal at its head.
  await page.mouse.click(tile.x + 30, tile.y + tile.height - 24);
  await expect(page).toHaveURL(new RegExp(`${guide.path}$`));
  await page.goto('/guides/');
  await page.mouse.click(tile.x + tile.width / 2, tile.y + 40);
  await expect(page).toHaveURL(new RegExp(`${guide.path}$`));
});

test('no two pages that answer a search share a sentence', async () => {
  // Pages that repeat each other read as copies to a search engine; each has to say something of its own.
  const sentences = new Map<string, string>();
  const written: { path: string; copy: string[] }[] = [
    {
      path: '/faq/',
      copy: topics.flatMap((topic) => topic.questions.map((entry) => entry.answer)),
    },
    ...harnesses.map((entry) => ({
      path: entry.path,
      copy: [
        entry.lead,
        ...entry.steps.map((step) => step.detail),
        ...entry.limits,
        ...entry.questions.map((item) => item.answer),
      ],
    })),
    ...guides.map((guide) => ({
      path: guide.path,
      copy: [
        guide.lead,
        ...guide.already.flatMap((way) => way.steps),
        guide.ours.intro,
        ...guide.ours.steps.map((step) => step.detail),
      ],
    })),
    ...alternatives.map((other) => ({
      path: other.path,
      copy: [other.lead, other.fit, ...other.choose, ...other.questions.map((item) => item.answer)],
    })),
  ];
  for (const entry of written) {
    for (const sentence of entry.copy.flatMap((text) => text.split(/(?<=[.?!])\s+/)).filter((s) => s.length > 30)) {
      expect(sentences.get(sentence), `"${sentence}" is on ${entry.path} too`).toBeUndefined();
      sentences.set(sentence, entry.path);
      // House rules: no em dash, no sentence that opens on a negation, no "X, not Y".
      expect(sentence, entry.path).not.toContain('—');
      expect(sentence, entry.path).not.toMatch(/^(No|Not|Never|Nothing|Don't|Doesn't)\b/);
      expect(sentence, entry.path).not.toMatch(/, not [a-z]/);
    }
  }
});

test('team and skill pages say their shared instructions once, on the page that owns them', async ({ page }) => {
  // The words around the imported skill text and the per-team data: the template's own sentences.
  const sentences = new Map<string, string>();
  const shared: string[] = [];
  const paths = pages.filter((entry) => /^\/docs\/(teams|skills)\/.+/.test(entry.path)).map((entry) => entry.path);
  for (const path of paths) {
    await page.goto(path);
    const text = await page.evaluate(() => {
      const main = document.querySelector('.subpage-main')!.cloneNode(true) as HTMLElement;
      for (const skip of main.querySelectorAll('[data-upstream], pre, nav, [data-repeats]')) skip.remove();
      return [...main.querySelectorAll('p, li, h2, h3')].map((block) => (block as HTMLElement).innerText);
    });
    const unique = new Set(
      text.flatMap((block) => block.replace(/\s+/g, ' ').split(/(?<=[.?!])\s+/)).filter((s) => s.length > 30),
    );
    for (const sentence of unique) {
      if (sentences.has(sentence)) shared.push(`"${sentence}" is on ${sentences.get(sentence)} and ${path}`);
      sentences.set(sentence, path);
    }
  }
  expect(shared).toEqual([]);
});

test.describe('the install film', () => {
  const film = '[data-film="install"]';

  test('plays from the first command to the finished brief, and the visitor can scrub it', async ({ page }) => {
    await page.goto('/claude-code/');
    const root = page.locator(film);
    await expect(root.locator('[data-stage]')).toHaveAttribute('role', 'img');
    await expect(root.locator('[data-stage]')).toHaveAttribute('aria-label', /claude plugin install sales@pace/);
    await root.scrollIntoViewIfNeeded();
    await expect(root).toHaveAttribute('data-state', 'playing');
    const scrub = root.locator('[data-scrub]');
    const seek = (time: number) =>
      scrub.evaluate((input: HTMLInputElement, value) => {
        input.value = String(value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }, time);
    const shown = (name: string) =>
      root.locator(`[data-f="${name}"]`).evaluate((element) => Number(getComputedStyle(element).opacity));
    await seek(300);
    await expect(root).toHaveAttribute('data-state', 'held');
    expect(await shown('installed')).toBe(0);
    expect(await shown('brief')).toBe(0);
    const length = Number(await root.getAttribute('data-length'));
    // Seven seconds is the limit for a close-up.
    expect(length).toBeLessThanOrEqual(7000);
    await seek(length);
    await expect(root).toHaveAttribute('data-state', 'done');
    expect(await shown('installed')).toBe(1);
    expect(await shown('brief')).toBe(1);
    await expect(root.locator('[data-play]')).toHaveAccessibleName('Replay: installing a plugin and running a skill');
    // Played once: it stays on its result.
    await page.waitForTimeout(700);
    await expect(root).toHaveAttribute('data-state', 'done');
  });

  test('stands still as its finished picture when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/claude-code/');
    const root = page.locator(film);
    await root.scrollIntoViewIfNeeded();
    await expect(root).toHaveAttribute('data-state', 'fresh');
    await expect(root.locator('.film-controls')).toBeHidden();
    await expect(root.locator('[data-f="brief"]')).toBeVisible();
    await expect(root.locator('[data-f="brief"]')).toContainText('Acme');
  });

  test('shows its finished picture without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
    const page = await context.newPage();
    await page.goto('/claude-code/');
    await expect(page.locator(`${film} [data-f="brief"]`)).toBeVisible();
    await expect(page.locator(`${film} .film-controls`)).toBeHidden();
    // The page itself reads without a script too.
    await expect(page.locator('#setup ol > li').first()).toBeVisible();
    await context.close();
  });
});

test.describe('the stacked pull request film', () => {
  const film = '[data-film="stack"]';

  test('turns one epic into three stacked pull requests and can be paused', async ({ page }) => {
    await page.goto('/guides/stacked-pull-requests-claude-code/');
    const root = page.locator(film);
    await expect(root.locator('[data-stage]')).toHaveAttribute('aria-label', /stacked/);
    await root.scrollIntoViewIfNeeded();
    await expect(root).toHaveAttribute('data-state', 'playing');
    await root.locator('[data-play]').click();
    await expect(root).toHaveAttribute('data-state', 'held');
    await expect(root.locator('[data-play]')).toHaveAccessibleName('Play: an epic becoming a stack of pull requests');
    const scrub = root.locator('[data-scrub]');
    const seek = (time: number) =>
      scrub.evaluate((input: HTMLInputElement, value) => {
        input.value = String(value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }, time);
    const shown = (name: string) =>
      root.locator(`[data-f="${name}"]`).evaluate((element) => Number(getComputedStyle(element).opacity));
    await seek(200);
    expect(await shown('pr-3')).toBe(0);
    await seek(Number(await root.getAttribute('data-length')));
    await expect(root).toHaveAttribute('data-state', 'done');
    for (const name of ['pr-1', 'pr-2', 'pr-3']) expect(await shown(name)).toBe(1);
  });

  test('is on the engineering page too, still when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/for-engineering/');
    const root = page.locator(film);
    await root.scrollIntoViewIfNeeded();
    await expect(root).toHaveAttribute('data-state', 'fresh');
    await expect(root.locator('[data-f="pr-3"]')).toBeVisible();
    await expect(root.locator('.film-controls')).toBeHidden();
  });
});

test('pages people pass around share an image with their own headline', async ({ site, request }) => {
  const drawnFor = shareImages as Record<string, { image: string; headline: string }>;
  expect(Object.keys(drawnFor)).toEqual(
    pages.map((entry) => entry.path).filter((path) => !BRAND_CARD.includes(path)),
  );
  for (const entry of pages) {
    const seen = site.get(entry.path)!;
    const image = seen.metas['og:image']!;
    expect(seen.metas['twitter:image'], entry.path).toBe(image);
    expect(seen.metas['og:image:width'], entry.path).toBe('1200');
    expect(seen.metas['og:image:height'], entry.path).toBe('630');
    expect(image.startsWith(`${SITE}/`), entry.path).toBe(true);
    const path = new URL(image).pathname;
    const drawn = drawnFor[entry.path];
    expect(path, entry.path).toBe(drawn?.image ?? '/og.png');
    const file = await request.get(path);
    expect(file.status(), path).toBe(200);
    expect(file.headers()['content-type']).toContain('image/png');
    const bytes = await file.body();
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], path).toEqual([1200, 630]);
    // A changed headline fails here until `bun run share` draws the images again.
    if (drawn) expect(drawn.headline, entry.path).toBe(seen.h1[0]);
  }
});

test('www sends people to the one address, keeping the page, the query and the place', async ({ page, request }) => {
  const html = await (await request.get('/faq/')).text();
  const [other] = OTHER_HOSTS;
  await page.route(/pace\.tools/, async (route) => {
    const url = new URL(route.request().url());
    if (route.request().isNavigationRequest()) return route.fulfill({ contentType: 'text/html', body: html });
    if (url.pathname.startsWith('/_astro/') && url.pathname.endsWith('.js')) {
      const file = await request.get(url.pathname);
      return route.fulfill({ contentType: 'application/javascript', body: await file.body() });
    }
    return route.abort();
  });
  await page.goto(`https://${other}/faq/?from=friend#safe`, { waitUntil: 'commit' });
  await expect(page).toHaveURL(`${SITE}/faq/?from=friend#safe`);
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('security researchers find a contact that is current', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  const text = await response.text();
  expect(text).toContain(`Contact: mailto:${company.email}`);
  expect(text).toContain(`Canonical: ${SITE}/.well-known/security.txt`);
  const expires = text.match(/^Expires: (\S+)$/m)?.[1];
  expect(new Date(expires!).getTime()).toBeGreaterThan(Date.now());
});

test('the imprint states the company as the register does, and the footer names it the same way', async ({ page }) => {
  await page.goto('/imprint/');
  const main = page.locator('main');
  for (const value of [company.name, company.registryCode, company.vatNumber, company.boardMember, ...company.address]) {
    await expect(main).toContainText(value);
  }
  await expect(page.locator('footer')).toContainText(company.name);
  // One company link, the same on every page.
  await page.goto('/');
  const makers = await page
    .locator('a[href*="goldenberry"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')).filter((href) => href?.startsWith('http')));
  expect(new Set(makers)).toEqual(new Set([company.url]));
});

test('every answer carries the security headers, and the page satisfies its own policy', async ({ page }) => {
  const refused: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy|Refused to/.test(message.text())) refused.push(message.text());
  });
  const elsewhere: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1') && !request.url().startsWith('data:')) elsewhere.push(request.url());
  });
  for (const path of ['/', '/claude-code/', '/docs/skills/tdd/', '/compare/superpowers/']) {
    const response = await page.goto(path);
    const headers = response!.headers();
    expect(headers['strict-transport-security'], path).toMatch(/max-age=\d+/);
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    expect(headers['referrer-policy'], path).toBe('strict-origin-when-cross-origin');
    expect(headers['x-frame-options'], path).toBe('DENY');
    const policy = headers['content-security-policy']!;
    expect(policy, path).toContain("default-src 'self'");
    expect(policy, path).toContain("script-src 'self'");
    expect(policy, path).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(policy, path).toContain("font-src 'self'");
    expect(policy, path).toContain("frame-ancestors 'none'");
    expect(policy, path).toContain("object-src 'none'");
    await page.evaluate(() => document.fonts.ready);
  }
  // The site's type is its own, and nothing is asked of another host.
  expect(await page.evaluate(() => document.fonts.check('600 20px "Geist Variable"'))).toBe(true);
  expect(elsewhere).toEqual([]);
  expect(refused).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the header has a menu that reaches every section, with or without a script', async ({ page, browser }) => {
    await page.goto('/');
    const menu = page.locator('.site-header details');
    await expect(menu.locator('summary')).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Plugins' })).toBeHidden();
    await menu.locator('summary').click();
    for (const name of ['Plugins', 'Cookbook', 'Docs', 'Guides', 'Compare']) {
      await expect(menu.getByRole('link', { name, exact: true })).toBeVisible();
    }
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
      baseURL: test.info().project.use.baseURL,
    });
    const plain = await context.newPage();
    await plain.goto('/');
    await plain.locator('.site-header details summary').click();
    await expect(plain.locator('.site-header details').getByRole('link', { name: 'Docs', exact: true })).toBeVisible();
    // What a reveal would fade in is there to read.
    await expect(plain.locator('#roles h2')).toBeVisible();
    expect(await plain.locator('#roles h2').evaluate((heading) => getComputedStyle(heading.parentElement!).opacity)).toBe('1');
    await context.close();
  });

  test('the home page says free, open source and where it runs on the first screen', async ({ page }) => {
    await page.goto('/');
    const box = await page.locator('#hero [data-facts]').boundingBox();
    expect(box!.y + box!.height).toBeLessThan(844);
  });

  test('the new pages fit the screen and their links have room to tap', async ({ page }) => {
    const added = [
      '/faq/',
      '/guides/',
      '/compare/',
      '/imprint/',
      ...harnesses.map((entry) => entry.path),
      ...guides.map((guide) => guide.path),
      ...alternatives.map((other) => other.path),
    ];
    for (const path of added) {
      expect((await page.goto(path))?.status(), path).toBe(200);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
      for (const link of await page.locator('#related a, main a[data-source], #sources a').all()) {
        expect((await link.boundingBox())?.height, `${path}: ${await link.innerText()}`).toBeGreaterThanOrEqual(44);
      }
    }
  });
});
