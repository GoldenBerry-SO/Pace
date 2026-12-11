// ABOUTME: The site's build: Astro, static output for Cloudflare Pages, every page a directory served with a
// ABOUTME: trailing slash. The sitemap is a page of its own (site/pages/sitemap.xml.ts), fed by site/data/pages.ts.
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://pace.tools',
  srcDir: './site',
  publicDir: './site/public',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  outDir: './build',
  // Nothing is inlined into the HTML: every script stays a file of its own, so the site's
  // Content-Security-Policy (scripts/build.js, generateCFConfig) runs no inline script.
  vite: {
    build: {
      assetsInlineLimit: 0,
    },
  },
});
