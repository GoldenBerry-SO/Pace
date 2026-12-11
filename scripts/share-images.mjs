// ABOUTME: Draws a 1200 × 630 share image for each page that has a headline of its own, from the built site: the
// ABOUTME: mark, the page's h1 in Geist and the address. Run `bun run share`; it writes site/public/og/ and the manifest.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const build = join(root, 'build');
const out = join(root, 'site', 'public', 'og');
const manifestFile = join(root, 'site', 'data', 'shareImages.json');
const SITE = 'https://pace.tools';

const inline = async (path, type) => `data:${type};base64,${(await readFile(path)).toString('base64')}`;
const fonts = join(root, 'node_modules', '@fontsource-variable');
const geist = await inline(join(fonts, 'geist', 'files', 'geist-latin-wght-normal.woff2'), 'font/woff2');
const mono = await inline(join(fonts, 'jetbrains-mono', 'files', 'jetbrains-mono-latin-wght-normal.woff2'), 'font/woff2');
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The rabbit, as the header draws it: the path comes from the built home page, so the mark has one source.
const homeHtml = await readFile(join(build, 'index.html'), 'utf8').catch(() => {
  throw new Error('No built site in build/. Run `bun run share`, which builds first.');
});
const rabbit = homeHtml.match(/<svg[^>]*viewBox="0 0 1249\.789 812\.549"[^>]*>([\s\S]*?)<\/svg>/)?.[1];
if (!rabbit) throw new Error('The home page no longer carries the rabbit mark the share images draw.');

// The site's paper, ink and forest, with the page's headline as the only thing said. The fonts are the site's
// own files, so every machine draws the same image.
const template = (headline, line) => `<!doctype html><html lang="en"><meta charset="utf-8"><style>
  @font-face{font-family:Geist;src:url('${geist}');font-weight:100 900}
  @font-face{font-family:Mono;src:url('${mono}');font-weight:100 800}
  *{box-sizing:border-box}html,body{margin:0;width:1200px;height:630px;overflow:hidden}
  body{background:oklch(96% 0.008 140);color:oklch(15% 0.012 150);font-family:Geist,sans-serif}
  main{display:flex;flex-direction:column;height:630px;padding:64px 72px 58px}
  .brand{display:flex;align-items:center;gap:16px;font-size:28px;font-weight:600;letter-spacing:-.02em}
  .mark{display:grid;place-items:center;width:52px;height:52px;border-radius:12px;background:oklch(38% 0.085 155);color:oklch(96% 0.008 140)}
  .mark svg{width:36px;height:auto}
  .box{flex:1;display:flex;align-items:center}
  h1{margin:0;max-width:1010px;font-size:88px;line-height:1.03;letter-spacing:-.04em;font-weight:600;text-wrap:balance;overflow-wrap:anywhere}
  .foot{display:flex;align-items:center;gap:18px;font-family:Mono,monospace;font-size:20px;letter-spacing:.04em;text-transform:uppercase;color:oklch(52% 0.014 150)}
  .foot i{width:9px;height:9px;background:oklch(58% 0.10 45)}
  .foot b{font-weight:500;color:oklch(38% 0.085 155)}
</style><main><div class="brand"><span class="mark"><svg viewBox="0 0 1249.789 812.549" fill="currentColor">${rabbit.replace(/fill="[^"]*"/g, '')}</svg></span>Pace</div><div class="box"><h1>${escapeHtml(headline)}</h1></div><div class="foot"><b>pace.tools</b><i></i>${escapeHtml(line)}</div></main></html>`;

/* Shrinks the headline until it fits its box in at most three lines, so a long one wraps inside the image. */
function fitHeadline() {
  const h1 = document.querySelector('h1');
  const box = document.querySelector('.box');
  let size = 88;
  const lines = () => Math.round(h1.getBoundingClientRect().height / (size * 1.03));
  while (
    size > 44 &&
    (lines() > 3 ||
      h1.scrollWidth > h1.clientWidth ||
      h1.getBoundingClientRect().height > box.getBoundingClientRect().height - 24)
  ) {
    size -= 2;
    h1.style.fontSize = `${size}px`;
  }
  return { size, lines: lines() };
}

const FACTS = 'Free and open source';
// These pages keep the brand card, /og.png: the home page, whose card says what Pace is, and the legal pages,
// which are rarely passed around. Every other page in the sitemap gets an image of its own.
const BRAND_CARD = ['/', '/security/', '/privacy/', '/imprint/'];
const sitemap = await readFile(join(build, 'sitemap.xml'), 'utf8');
const paths = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1].slice(SITE.length));

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const draw = async (headline, file) => {
    await page.setContent(template(headline, FACTS));
    await page.evaluate(() => document.fonts.ready);
    const fit = await page.evaluate(fitHeadline);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, await page.screenshot({ type: 'png' }));
    return fit;
  };
  await rm(out, { recursive: true, force: true });
  await draw('Claude plugins for every team at your company', join(root, 'site', 'public', 'og.png'));
  const manifest = {};
  for (const path of paths.filter((candidate) => !BRAND_CARD.includes(candidate))) {
    const html = await readFile(join(build, path, 'index.html'), 'utf8');
    const headline = await page.evaluate((source) => {
      const doc = new DOMParser().parseFromString(source, 'text/html');
      return doc.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    }, html);
    if (!headline) throw new Error(`${path} has no h1 to put on its share image`);
    const image = `/og${path.replace(/\/$/, '')}.png`;
    const fit = await draw(headline, join(root, 'site', 'public', image));
    manifest[path] = { image, headline };
    console.log(`${image}  ${fit.size}px, ${fit.lines} line${fit.lines === 1 ? '' : 's'}  ${headline}`);
  }
  await writeFile(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`${Object.keys(manifest).length} share images written to site/public/og/`);
} finally {
  await browser.close();
}
