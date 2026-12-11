// ABOUTME: The site's one address, the hosts that also answer for it, the released version and the repo, each
// ABOUTME: stated once. Structured data, the canonical link, the footer and the tests read these same values.
import fs from 'node:fs';
import path from 'node:path';

export { OTHER_HOSTS, SITE } from './hosts';

export const REPO = 'GoldenBerry-SO/Pace';
export const REPO_URL = `https://github.com/${REPO}`;
export const LICENSE_URL = 'https://www.apache.org/licenses/LICENSE-2.0';

/** The released version, from package.json, so the page and its structured data cannot disagree with the package. */
export const VERSION: string = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf-8'),
).version;

/** The day the comparison, guide and harness pages were last read against their sources. */
export const CHECKED = '2026-12-11';

/** A date as the pages print it: 11 December 2026. */
export const longDate = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** JSON-LD text for a script tag, escaped so no value can close the tag. */
export const jsonLd = (data: object) =>
  JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c');

/** Whole sentences up to `limit` characters; a first sentence that is too long is cut at a word and marked. */
export function fit(text: string, limit = 155): string {
  // Upstream plugin descriptions use dashes as a colon; a search result reads better with the colon.
  const clean = text.replace(/\s+[\u2014\u2013]\s+/g, ': ').replace(/\s+/g, ' ').trim();
  if (clean.length <= limit) return clean;
  let kept = '';
  for (const sentence of clean.split(/(?<=[.?!])\s+/)) {
    const next = kept ? `${kept} ${sentence}` : sentence;
    if (next.length > limit) break;
    kept = next;
  }
  if (kept.length >= 50) return kept;
  const cut = clean.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:(]+$/, '')}…`;
}
