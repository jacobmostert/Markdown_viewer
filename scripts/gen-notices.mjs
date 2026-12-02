#!/usr/bin/env node
/**
 * Generates THIRD-PARTY-NOTICES.md from the code that actually ships.
 *
 * The app is distributed as one minified bundle, which strips the licence
 * headers out of almost every upstream package. MIT, ISC and BSD all require
 * those notices to travel with the binary form, so they are reproduced here.
 *
 * This walks the esbuild metafile for a production build rather than
 * node_modules, so dev-only packages (vitest, jsdom, lightningcss, ...) are
 * excluded and the file lists exactly what a reader downloads.
 *
 * Deterministic output: no timestamps, no absolute paths. If the tree is dirty
 * after `npm run notices`, the generated file was stale.
 *
 * Usage: node scripts/gen-notices.mjs [--check]
 *   --check  exit 1 if THIRD-PARTY-NOTICES.md is out of date
 */

import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_FILE = path.join(ROOT, 'THIRD-PARTY-NOTICES.md');
const LICENSE_DIR = path.join(ROOT, 'LICENSES');

/** Dual-licensed components: the licence we elect, and why. */
const ELECTED = {
  dompurify: { spdx: 'Apache-2.0', from: 'MPL-2.0 OR Apache-2.0' },
  elkjs: { spdx: 'EPL-2.0', from: 'EPL-2.0 OR GPL-3.0-or-later' },
};

/** Order in which licence sections appear. */
const LICENSE_ORDER = [
  'MIT',
  'ISC',
  'Apache-2.0',
  'BSD-3-Clause',
  'BSD-2-Clause',
  'EPL-2.0',
  'Unlicense',
];

const LICENSE_FILE_NAMES = [
  'LICENSE',
  'LICENSE.md',
  'LICENSE.txt',
  'LICENCE',
  'LICENCE.md',
  'license',
  'license.md',
  'license.txt',
  'COPYING',
  'COPYING.md',
  'COPYRIGHT',
  'UNLICENSE',
];

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

function licenceFilePath(pkgDir) {
  for (const name of LICENSE_FILE_NAMES) {
    const candidate = path.join(pkgDir, name);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  // Fall back to prefixed variants such as LICENSE-MIT.txt or LICENSE.APACHE2.
  const entries = fs
    .readdirSync(pkgDir)
    .filter((f) => /^(LICEN[SC]E|COPYING|UNLICENSE|COPYRIGHT)/i.test(f))
    .sort();
  for (const entry of entries) {
    const candidate = path.join(pkgDir, entry);
    if (fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

/** Pull the copyright/attribution lines out of a licence file. */
function copyrightLines(pkgDir) {
  const file = licenceFilePath(pkgDir);
  if (!file) return [];
  const text = fs.readFileSync(file, 'utf8');
  const out = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim().replace(/^[*#>\s]+/, '').replace(/[*\s]+$/, '');
    if (!/^copyright\b/i.test(line)) continue;
    if (out.includes(line)) continue;
    out.push(line);
    if (out.length === 3) break;
  }
  return out;
}

/** Normalise the licence field: string | array | {type} -> SPDX id. */
function declaredLicence(pkg) {
  const raw = pkg.license || (pkg.licenses || []).map((l) => l.type).join(' OR ');
  if (!raw) return null;
  return Array.isArray(raw) ? raw.join(' OR ') : String(raw);
}

/**
 * Infer a licence from the text of the package's licence file. Needed because a
 * few packages ship a licence file but leave the package.json `license` field
 * empty (khroma). The text governs either way — this just names it.
 */
function inferredLicence(pkgDir) {
  const file = licenceFilePath(pkgDir);
  if (!file) return null;
  const t = fs.readFileSync(file, 'utf8');
  if (/Eclipse Public License/i.test(t)) return 'EPL-2.0';
  if (/Apache License/i.test(t) && /Version 2\.0/i.test(t)) return 'Apache-2.0';
  if (/Permission is hereby granted, free of charge/i.test(t) && /above copyright notice/i.test(t)) return 'MIT';
  if (/Permission to use, copy, modify, and\/or distribute/i.test(t)) return 'ISC';
  if (/Redistribution and use in source and binary forms/i.test(t)) {
    return /Neither the name/i.test(t) ? 'BSD-3-Clause' : 'BSD-2-Clause';
  }
  if (/This is free and unencumbered software released into the public domain/i.test(t)) return 'Unlicense';
  return null;
}

function spdxId(pkgName, declared) {
  if (ELECTED[pkgName]) return ELECTED[pkgName].spdx;
  if (!declared) return 'undeclared';
  // Strip a surrounding paren pair from compound ids such as "(MIT OR Apache-2.0)".
  return declared.replace(/^\((.*)\)$/, '$1');
}

async function collect() {
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, 'src/app.js')],
    bundle: true,
    outdir: path.join(ROOT, '.notices-tmp'),
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    minify: true,
    metafile: true,
    write: false,
    assetNames: 'fonts/[name]', // match build.mjs so asset names are the real ones
    loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file' },
    logLevel: 'silent',
  });

  const meta = result.metafile;
  const pkgDirs = new Map();
  for (const input of Object.keys(meta.inputs)) {
    const m = input.match(/(?:^|\/)node_modules\/((?:@[^/]+\/)?[^/]+)\//);
    if (!m) continue;
    const name = m[1];
    if (!pkgDirs.has(name)) pkgDirs.set(name, path.join(ROOT, 'node_modules', name));
  }

  const packages = [...pkgDirs.entries()]
    .map(([name, dir]) => {
      const pkg = readJson(path.join(dir, 'package.json'));
      const declared = declaredLicence(pkg);
      const inferred = declared ? null : inferredLicence(dir);
      return {
        name,
        version: pkg.version,
        declared: declared || (inferred ? `(no \`license\` field; inferred ${inferred} from LICENCE file)` : 'none declared'),
        spdx: spdxId(name, declared || inferred),
        inferred: Boolean(inferred),
        elected: Boolean(ELECTED[name]),
        copyright: copyrightLines(dir),
        homepage: (pkg.repository && (pkg.repository.url || pkg.repository)) || pkg.homepage || '',
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const assets = Object.keys(meta.outputs)
    .map((p) => path.basename(p))
    .filter((p) => /\.(woff2?|ttf|otf)$/i.test(p))
    .sort();

  return { packages, assets };
}

function licenceText(spdx) {
  const file = path.join(LICENSE_DIR, `${spdx}.txt`);
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8').trim();
}

/** Join a list into a wrapped paragraph (markdown reflows it back to one line). */
function wrapList(items, width) {
  const lines = [];
  let line = '';
  for (const item of items) {
    const piece = line ? `, ${item}` : item;
    if (line.length + piece.length > width) {
      lines.push(line + ',');
      line = item;
    } else {
      line += piece;
    }
  }
  if (line) lines.push(line);
  return lines.join('\n');
}

function render({ packages, assets }) {
  const byLicence = new Map();
  for (const p of packages) {
    if (!byLicence.has(p.spdx)) byLicence.set(p.spdx, []);
    byLicence.get(p.spdx).push(p);
  }

  const order = [
    ...LICENSE_ORDER.filter((l) => byLicence.has(l)),
    ...[...byLicence.keys()].filter((l) => !LICENSE_ORDER.includes(l)).sort(),
  ];

  const lines = [];
  const push = (...xs) => lines.push(...xs);

  push(
    '# Third-party notices',
    '',
    'This application ships as a single bundled JavaScript file (`dist/app.js`), a',
    'stylesheet, and 60 web font files. Bundling and minification strip the licence',
    'headers out of almost every upstream project, and the MIT, ISC and BSD',
    'licences all require their notices to accompany binary redistribution — so',
    'they are reproduced here in full.',
    '',
    'The file is generated from the **production bundle** (esbuild metafile), not',
    'from `node_modules`, so it lists exactly the code a reader downloads. Build-',
    'only dependencies (test runner, DOM shim, CSS minifier) are correctly absent.',
    '',
    `- **Application code** © 2026 Jacob Mostert — [Apache License 2.0](LICENSE)`,
    `- **Bundled third-party packages**: ${packages.length}`,
    `- **Web fonts**: ${assets.length} files — SIL Open Font License 1.1 (see below)`,
    '',
    'Regenerate with `npm run notices`.',
    '',
    '## Summary',
    '',
    '| Licence | Packages |',
    '| --- | --- |',
  );

  for (const lic of order) {
    const names = byLicence.get(lic).map((p) => '`' + p.name + '`');
    push(`| ${lic} | ${names.length} — ${names.join(', ')} |`);
  }

  // Elected licences
  const elected = packages.filter((p) => p.elected);
  if (elected.length) {
    push(
      '',
      '## Elected licences',
      '',
      'These components offer a choice of licence. The elected licence is the one',
      'this distribution relies on, and the one whose obligations are met below.',
      '',
      '| Package | Version | Offered as | Elected |',
      '| --- | --- | --- | --- |',
    );
    for (const p of elected) {
      push(`| \`${p.name}\` | ${p.version} | ${p.declared} | **${p.spdx}** |`);
    }
  }

  const elk = packages.find((p) => p.name === 'elkjs');
  if (elk) {
    push(
      '',
      '### `elkjs` — EPL-2.0 source availability',
      '',
      `\`elkjs\` ${elk.version} is included unmodified as a dependency of Mermaid's ELK`,
      'layout engine. It is used under the Eclipse Public License 2.0, not the',
      'GPL-3.0-or-later alternative. In accordance with EPL-2.0 §3.1, the source',
      'code of the EPL-covered component is available from the upstream project:',
      '',
      `- Upstream: <https://github.com/kieler/elkjs>`,
      `- Version used: ${elk.version} (\`node_modules/elkjs\`, byte-identical to upstream)`,
      `- Licence: [LICENSES/EPL-2.0.txt](LICENSES/EPL-2.0.txt)`,
      '',
      'No modifications have been made to this component. EPL-2.0 is a weak',
      'copyleft licence: it applies to the EPL-covered files and does not extend to',
      'the application that bundles them.',
    );
  }

  // Packages that ship a licence file but no `license` field
  const inferred = packages.filter((p) => p.inferred);
  if (inferred.length) {
    push(
      '',
      '### Packages without a `license` field',
      '',
      'These packages publish a licence file but leave the `license` field out of',
      'their `package.json`, so machine-readable metadata reports them as',
      'unlicensed. The licence text in the package governs, and is reproduced in',
      'full below.',
      '',
      '| Package | Version | Licence file says |',
      '| --- | --- | --- |',
    );
    for (const p of inferred) push(`| \`${p.name}\` | ${p.version} | ${p.spdx} |`);
  }

  // Per-licence notices
  push('', '## Notices', '');
  for (const lic of order) {
    push(`### ${lic}`, '', `Full text: [LICENSES/${lic}.txt](LICENSES/${lic}.txt)`, '');
    for (const p of byLicence.get(lic)) {
      push(`**${p.name}** ${p.version}`);
      if (p.copyright.length) {
        for (const c of p.copyright) push(`> ${c}`);
      } else if (p.spdx === 'Unlicense') {
        push(
          '> Released into the public domain under the Unlicense. The Unlicense waives',
          '> copyright and related rights, so no attribution is required; it is named',
          '> here for completeness and to record the waiver.',
        );
      } else {
        push(
          `> The package publishes no copyright line. See [LICENSES/${lic}.txt](LICENSES/${lic}.txt)`,
          `> and <https://www.npmjs.com/package/${p.name}>.`,
        );
      }
      push('');
    }
  }

  // Fonts
  push(
    '## Bundled fonts',
    '',
    `The ${assets.length} font files in \`dist/fonts/\` are the KaTeX web fonts, used to typeset`,
    'mathematical notation. They are **not** covered by KaTeX\'s MIT licence:',
    '',
    '> Copyright (c) 2009-2010, Design Science, Inc.',
    '> Copyright (c) 2014-2018 Khan Academy',
    '>',
    '> This Font Software is licensed under the SIL Open Font License, Version 1.1.',
    '',
    '"KaTeX" is a Reserved Font Name under that licence. The files are redistributed',
    'unmodified — their names and internal font data are unchanged — which the OFL',
    'permits. The licence text is reproduced at [LICENSES/OFL-1.1.txt](LICENSES/OFL-1.1.txt)',
    'and is copied to `dist/fonts/OFL.txt` so that it always travels with the fonts.',
    '',
    `Font files: ${wrapList(assets, 76)}`,
    '',
    'No other font files are redistributed. The UI requests `Inter`, `Newsreader` and',
    '`JetBrains Mono` by name with system fallbacks; those files are not part of this',
    'distribution.',
    '',
  );

  // Full texts
  push('## Full licence texts', '');
  for (const lic of order) {
    const text = licenceText(lic);
    if (!text) {
      push(`### ${lic}`, '', `_See <https://spdx.org/licenses/${lic}.html>._`, '');
      continue;
    }
    push(`### ${lic}`, '', '```text', text, '```', '');
  }

  // The fonts are not npm packages, so their licence is appended by hand.
  const ofl = licenceText('OFL-1.1');
  if (ofl) push('### OFL-1.1 (bundled fonts)', '', '```text', ofl, '```', '');

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

const check = process.argv.includes('--check');
const generated = render(await collect());

if (check) {
  const existing = fs.existsSync(OUT_FILE) ? fs.readFileSync(OUT_FILE, 'utf8') : '';
  if (existing !== generated) {
    console.error('THIRD-PARTY-NOTICES.md is out of date — run: npm run notices');
    process.exit(1);
  }
  console.log('THIRD-PARTY-NOTICES.md is up to date.');
} else {
  fs.writeFileSync(OUT_FILE, generated);
  console.log(`Wrote ${path.relative(ROOT, OUT_FILE)} (${(generated.length / 1024).toFixed(1)} KiB)`);
}
