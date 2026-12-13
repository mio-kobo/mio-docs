import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { getHighlighter, highlight } from 'fumadocs-core/highlight';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { TUTORIAL_LESSONS } from './lib/tutorial-data.ts';

const repo = fileURLToPath(new URL('./', import.meta.url));

function sharedMioModules() {
  return {
    name: 'mio-docs',
    enforce: 'pre',
    resolveId(id) {
      if (id === 'virtual:mio-code-previews') return '\0' + id;
    },
    handleHotUpdate({ file, server }) {
      if (!file.startsWith(repo + 'app/') && !file.startsWith(repo + 'components/')) return;
      if (!file.endsWith('.tsx')) return;
      // Shared React pages export both JSX and metadata. Reload the Astro document
      // when those components change so the server-rendered HTML stays in sync.
      server.ws.send({ type: 'full-reload', path: '*' });
    },
    load: {
      order: 'pre',
      async handler(id) {
        // Astro's Markdown loader otherwise renders .md before the Fumadocs transform.
        const [file, query] = id.split('?', 2);
        if (file.startsWith(repo + 'content/docs/') && file.endsWith('.md') && new URLSearchParams(query).has('macro_id')) {
          return readFile(file, 'utf8');
        }
        return loadCodePreviews.call(this, id);
      },
    },
  };
}

async function loadCodePreviews(id) {
  if (id !== '\0virtual:mio-code-previews') return;
  const examplePath = repo + 'lib/home-example.json';
  const grammarPath = repo + 'syntaxes/mio.tmLanguage.json';
  this.addWatchFile(examplePath);
  this.addWatchFile(grammarPath);
  this.addWatchFile(repo + 'lib/tutorial-data.ts');
  const example = JSON.parse(await readFile(examplePath, 'utf8'));
  const grammar = JSON.parse(await readFile(grammarPath, 'utf8'));
  await getHighlighter('js', { langs: [{ ...grammar, name: 'mio', aliases: ['Mio'] }] });
  const homePreview = await highlightPreview(example.code);
  const exercisePreviews = Object.fromEntries(await Promise.all(TUTORIAL_LESSONS.map(async ({ exercise }) => [
    exercise.id,
    await highlightPreview(exercise.starterCode),
  ])));
  return `export const homePreview = ${JSON.stringify(homePreview)};
export const exercisePreviews = ${JSON.stringify(exercisePreviews)};`;
}

async function highlightPreview(source) {
  let preProps;
  const markup = renderToStaticMarkup(await highlight(source, {
    lang: 'mio',
    defaultColor: false,
    themes: { light: 'github-light', dark: 'github-dark' },
    components: { pre: ({ children, ...props }) => {
      preProps = props;
      return createElement('pre', props, children);
    } },
  }));
  const html = /^<pre[^>]*>([\s\S]*)<\/pre>$/u.exec(markup)?.[1];
  if (!html || !preProps) throw new Error('Unexpected Shiki preview markup');
  return { html, preProps };
}

export default defineConfig({
  site: process.env.MIO_DOCS_SITE_URL ?? 'https://mio.kaelexvp.cc',
  output: 'static',
  trailingSlash: 'ignore',
  redirects: {
    '/docs/v2.1.2': '/docs/v2.1/',
    '/docs/v2.1.2/getting-started': '/docs/v2.1/getting-started/',
    '/docs/v2.1.2/learn': '/docs/v2.1/learn/',
    '/docs/v2.1.2/migration': '/docs/v2.1/migration/',
  },
  build: { format: 'directory', assets: 'assets', inlineStylesheets: 'never' },
  publicDir: repo + 'public',
  integrations: [react()],
  vite: {
    css: { postcss: { plugins: [] } },
    plugins: [
      sharedMioModules(),
      ...fumadocsMdx({ configPath: repo + 'source.config.ts', index: false }),
      tailwindcss(),
    ],
    resolve: {
      alias: [{ find: /^@\//u, replacement: repo }],
      dedupe: ['react', 'react-dom', 'lucide-react', 'fumadocs-core', 'fumadocs-ui', 'fumadocs-mdx', 'next-themes', 'zod'],
    },
    ssr: { external: ['react', 'react-dom'], noExternal: ['lucide-react'] },
    server: { fs: { allow: [repo] } },
  },
});
