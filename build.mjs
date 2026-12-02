import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import MarkdownIt from 'markdown-it';

const watchMode = process.argv.includes('--watch');
const root = import.meta.dirname;
const dist = path.join(root, 'dist');

const options = {
  entryPoints: ['src/app.js'],
  bundle: true,
  outdir: 'dist',
  // ES modules with code splitting, not one IIFE. This is not a size tweak: it
  // keeps the EPL-2.0 ELK layout engine (pulled in by Mermaid) in its own chunk
  // instead of merging it into the Apache-2.0 application bundle. It also cuts
  // the initial payload from ~6.2 MB to ~2.7 MB, since diagram types load on
  // demand. See the "elkjs" section of THIRD-PARTY-NOTICES.md.
  format: 'esm',
  splitting: true,
  platform: 'browser',
  target: ['es2020'],
  minify: !watchMode,
  sourcemap: watchMode,
  assetNames: 'fonts/[name]',
  loader: {
    '.woff2': 'file',
    '.woff': 'file',
    '.ttf': 'file',
  },
  logLevel: 'info',
};

/**
 * Licence artefacts that must travel with the bundle.
 *
 * - The KaTeX fonts in dist/fonts are SIL OFL 1.1 (not MIT), and the OFL
 *   requires the licence text to accompany the font files.
 * - The project's own licence is copied in as .txt so it displays in a browser
 *   rather than downloading: GitHub Pages serves an extensionless LICENSE as
 *   application/octet-stream.
 * - Third-party notices are rendered to standalone HTML because a served .md
 *   file downloads instead of reading.
 */
function emitLicenceArtefacts() {
  const oflSource = path.join(root, 'LICENSES/OFL-1.1.txt');
  const noticesSource = path.join(root, 'THIRD-PARTY-NOTICES.md');
  const licenceSource = path.join(root, 'LICENSE');

  for (const file of [oflSource, noticesSource, licenceSource]) {
    if (!fs.existsSync(file)) {
      throw new Error(`Missing ${path.relative(root, file)} — run: npm run notices`);
    }
  }

  fs.mkdirSync(path.join(dist, 'fonts'), { recursive: true });
  fs.copyFileSync(oflSource, path.join(dist, 'fonts/OFL.txt'));
  fs.copyFileSync(licenceSource, path.join(dist, 'LICENSE.txt'));

  const md = new MarkdownIt({ html: false, linkify: true });
  const rendered = md.render(fs.readFileSync(noticesSource, 'utf8'));
  // The markdown links are written relative to the repo root, but the page is
  // emitted into dist/ — repoint them one level up so they resolve when served.
  const body = rendered
    .replace(/(href|src)="(?!https?:|#|\/|\.\.\/)([^"]+)"/g, '$1="../$2"')
    // ../LICENSE is served as application/octet-stream (no extension); the copy
    // beside this page displays in the browser instead.
    .replace(/href="\.\.\/LICENSE"/g, 'href="LICENSE.txt"');
  fs.writeFileSync(path.join(dist, 'third-party-notices.html'), noticesPage(body));

  console.log('  dist/fonts/OFL.txt');
  console.log('  dist/LICENSE.txt');
  console.log('  dist/third-party-notices.html');
}

/**
 * Guard for the EPL-2.0 claim in THIRD-PARTY-NOTICES.md: ELK must stay in its
 * own chunk. If a future dependency bump inlines it, the notices would be
 * describing something untrue, so fail loudly instead.
 */
function assertElkSeparated() {
  const files = fs.readdirSync(dist).filter((f) => f.endsWith('.js'));
  const appChunk = files.find((f) => f === 'app.js');
  const elkChunks = files.filter((f) => /^elk-/.test(f));

  if (!elkChunks.length) {
    throw new Error(
      'ELK chunk missing: expected a dist/elk-*.js file. EPL-2.0 separation in THIRD-PARTY-NOTICES.md depends on it.',
    );
  }

  const appSource = fs.readFileSync(path.join(dist, appChunk), 'utf8');
  for (const marker of ['Kiel University', 'org.eclipse.elk', 'ELK SPOrE']) {
    if (appSource.includes(marker)) {
      throw new Error(
        `ELK code (${marker}) leaked into ${appChunk}. That mixed EPL-2.0 with Apache-2.0 code in one file — see THIRD-PARTY-NOTICES.md.`,
      );
    }
  }

  return { appChunk, elkChunks };
}

function noticesPage(bodyHtml) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Third-party notices — Markdown Reader</title>
<style>
  :root { color-scheme: light dark; }
  body {
    margin: 0 auto;
    max-width: 46rem;
    padding: 3rem 1.5rem 6rem;
    font: 16px/1.65 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    color: #1c1b19;
    background: #fafaf8;
  }
  h1 { font-size: 1.6rem; margin-bottom: 1.5rem; }
  h2 { font-size: 1.15rem; margin-top: 2.5rem; padding-bottom: .35rem; border-bottom: 1px solid #e6e4dd; }
  h3 { font-size: 1rem; margin-top: 2rem; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: .875em; }
  pre {
    overflow-x: auto;
    padding: 1rem;
    background: #f2f1ec;
    border: 1px solid #e6e4dd;
    border-radius: 6px;
    font-size: .78rem;
    line-height: 1.5;
  }
  pre code { font-size: inherit; }
  blockquote { margin: .25rem 0; padding-left: .85rem; border-left: 2px solid #e6e4dd; color: #4c4943; }
  blockquote p { margin: .2rem 0; }
  table { border-collapse: collapse; width: 100%; margin: 1rem 0; font-size: .9rem; }
  th, td { border: 1px solid #e6e4dd; padding: .4rem .6rem; text-align: left; vertical-align: top; }
  th { background: #f2f1ec; }
  a { color: #1c5d99; }
  footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #e6e4dd; font-size: .875rem; }
  @media (prefers-color-scheme: dark) {
    body { color: #e9e7e1; background: #14130f; }
    pre, th { background: #1e1c17; }
    pre, th, td, h2, blockquote { border-color: #35322b; }
    blockquote { color: #b5b1a6; }
    a { color: #7fb2e5; }
  }
</style>
</head>
<body>
${bodyHtml}<footer><a href="../index.html">← Back to the reader</a></footer>
</body>
</html>
`;
}

if (watchMode) {
  emitLicenceArtefacts();
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('Watching for changes...');
} else {
  // Chunk filenames are content-hashed, so a rebuild leaves stale chunks behind.
  fs.rmSync(dist, { recursive: true, force: true });
  await esbuild.build(options);
  emitLicenceArtefacts();
  const { elkChunks } = assertElkSeparated();
  console.log(`  EPL-2.0 isolation verified: ${elkChunks.join(', ')} separate from app.js`);
}
