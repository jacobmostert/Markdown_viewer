#!/usr/bin/env node
/**
 * Generates THIRD-PARTY-NOTICES.md from the code that actually ships.
 *
 * The app is distributed as ES modules, which strip the licence headers out of
 * almost every upstream package. MIT, ISC, BSD, Apache-2.0 and EPL-2.0 all
 * require those notices to travel with the redistributed form, so they are
 * reproduced here.
 *
 * This walks the esbuild metafile for a production build rather than
 * node_modules, so build-only packages (vitest, jsdom, lightningcss, ...) are
 * excluded and the file lists exactly what a reader downloads — including
 * nested copies at versions that differ from the top-level one.
 *
 * Attribution is gathered from three places, because no single one is enough:
 *   1. the package's LICENCE file and any NOTICE / THIRD_PARTY_NOTICES file;
 *   2. comment headers of the specific source files that end up in the bundle
 *      (this is where elkjs, dompurify and KaTeX's mhchem keep their copyright);
 *   3. an explicit map for assets that are not npm packages (the icon sets).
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

/** Dual-licensed components: the licence we elect, and the alternative we do not. */
const ELECTED = {
  dompurify: { spdx: 'Apache-2.0', from: 'MPL-2.0 OR Apache-2.0' },
  elkjs: { spdx: 'EPL-2.0', from: 'EPL-2.0 OR GPL-3.0-or-later' },
};

/**
 * Non-package assets. Provenance verified by comparing the SVG geometry in
 * index.html and src/parser/obsidian.js byte-for-byte against upstream:
 * feathericons/feather@main and lucide-icons/lucide@0.400.0.
 */
const ICON_SETS = [
  {
    name: 'Feather Icons',
    spdx: 'MIT',
    url: 'https://github.com/feathericons/feather',
    copyright: ['Copyright (c) 2013-2023 Cole Bemis'],
    used: [
      'list', 'folder', 'code', 'download', 'search', 'printer',
      'info', 'check-circle', 'file-text', 'message-square', 'check',
      'help-circle', 'alert-triangle', 'x-circle', 'zap',
    ],
  },
  {
    name: 'Lucide',
    spdx: 'ISC',
    url: 'https://github.com/lucide-icons/lucide',
    copyright: [
      'Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT).',
      'All other copyright (c) for Lucide are held by Lucide Contributors 2022.',
    ],
    used: ['flame', 'quote', 'bug'],
  },
];

/** Order in which licence sections appear. */
const LICENSE_ORDER = [
  'MIT',
  'ISC',
  'Apache-2.0',
  'BSD-3-Clause',
  'BSD-2-Clause',
  'EPL-2.0',
  'MPL-2.0',
  'CC0-1.0',
  'Unlicense',
];

const LICENSE_FILE_NAMES = [
  'LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENCE', 'LICENCE.md',
  'license', 'license.md', 'license.txt', 'COPYING', 'COPYING.md',
  'COPYRIGHT', 'UNLICENSE',
];

const NOTICE_FILE_PATTERN = /^(NOTICE|THIRD[_-]?PARTY[_-]?NOTICES?|THIRD_PARTY_NOTICES)\b/i;

/** Licence detection from licence text. Order matters: most specific first. */
const LICENCE_MARKERS = [
  ['EPL-2.0', /Eclipse Public License/i],
  ['MPL-2.0', /Mozilla Public License/i],
  ['Apache-2.0', /Apache License,?\s*Version 2\.0/i],
  ['BSD-3-Clause', /Neither the name|neither the name of/i],
  ['BSD-2-Clause', /Redistribution and use in source and binary forms/i],
  // superseded by the BSD-3 marker above; pruned after detection
  ['Unlicense', /This is free and unencumbered software released into the public domain/i],
  ['CC0-1.0', /CC0 1\.0 Universal/i],
  ['MIT', /Permission is hereby granted, free of charge/i],
  ['ISC', /Permission to use, copy, modify, and\/or distribute/i],
];

/**
 * A line counts as a copyright statement only if it carries a year or a named
 * holder. This is what keeps Apache/EPL/MIT licence prose ("copyright notice
 * that is included in", "COPYRIGHT HOLDERS LIABLE ...") out of the notice list.
 */
const COPYRIGHT_LINE = /(?:^|[:,\s])[Cc]opyright\s*(?:\(c\)|©)?\s*(?:\d{4}|[A-Z][\w.&'-]+)/;
const BOILERPLATE = [
  /\[yyyy\]/i,
  /\[name of copyright owner\]/i,
  /\bcopyright notice\b/i,
  /\bcopyright license\b/i,
  /\bcopyright rights\b/i,
  /\bcopyright owner\b/i,
  /\bCOPYRIGHT HOLDERS\b/,
  /\bcopyright and related rights\b/i,
  /\bcopyright law\b/i,
  /HOLDERS\s+LIABLE/i,
  /ANY CLAIM, DAMAGES/i,
  /MERCHANTABILITY/i,
  /NONINFRINGEMENT/i,
  /WARRANT(?:Y|IES)\b/i,
];

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

function licenceFilePath(pkgDir) {
  for (const name of LICENSE_FILE_NAMES) {
    const candidate = path.join(pkgDir, name);
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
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

function noticeFiles(pkgDir) {
  const out = [];
  for (const entry of fs.readdirSync(pkgDir).sort()) {
    if (!NOTICE_FILE_PATTERN.test(entry)) continue;
    const full = path.join(pkgDir, entry);
    if (!fs.statSync(full).isFile()) continue;
    const text = fs.readFileSync(full, 'utf8');
    if (text.trim().length < 20) continue;
    out.push({ name: entry, text: text.trim() });
  }
  return out;
}

function collectCopyright(text, into) {
  for (const raw of text.split('\n')) {
    const line = raw
      .trim()
      .replace(/^[(*!/#>*\s]+/, '')
      .replace(/\s*\*\/$/, '')
      .replace(/[*\s]+$/, '');
    if (!line) continue;
    const isBanner = /@license|--\s*license/i.test(line) && /\(c\)\s*\S|\d{4}/.test(line);
    if (/^https?:\/\//.test(line)) continue; // UMD banner URLs duplicate the lines above
    if (!COPYRIGHT_LINE.test(line) && !isBanner) continue;
    if (BOILERPLATE.some((re) => re.test(line))) continue;
    if (line.length > 220) continue;
    if (!into.includes(line)) into.push(line);
  }
  return into;
}

function detectLicences(text, into = new Set()) {
  for (const [spdx, re] of LICENCE_MARKERS) if (re.test(text)) into.add(spdx);
  return into;
}

/** Comment headers of a source file — where embedded third-party notices live. */
function headerComments(file) {
  let text;
  try {
    const stat = fs.statSync(file);
    const fd = fs.openSync(file, 'r');
    const head = Buffer.alloc(Math.min(8000, stat.size));
    const readHead = fs.readSync(fd, head, 0, head.length, 0);
    const tailLen = Math.min(4000, Math.max(0, stat.size - head.length));
    const tail = Buffer.alloc(tailLen);
    const readTail = tailLen ? fs.readSync(fd, tail, 0, tailLen, stat.size - tailLen) : 0;
    fs.closeSync(fd);
    text = head.subarray(0, readHead).toString('utf8') + '\n' + tail.subarray(0, readTail).toString('utf8');
  } catch {
    return '';
  }
  if (!/^\s*(?:\/\*|\/\/|\*)/m.test(text)) return '';
  const blocks = [];
  for (const m of text.matchAll(/\/\*[\s\S]{0,4000}?\*\//g)) blocks.push(m[0]);
  for (const m of text.matchAll(/^\s*\/\/[^\n]{0,400}$/gm)) blocks.push(m[0]);
  return blocks.join('\n');
}

function declaredLicence(pkg) {
  const raw = pkg.license || (pkg.licenses || []).map((l) => l.type).join(' OR ');
  if (!raw) return null;
  return Array.isArray(raw) ? raw.join(' OR ') : String(raw);
}

function primarySpdx(name, declared, detected) {
  if (ELECTED[name]) return ELECTED[name].spdx;
  if (declared) return declared.replace(/^\((.*)\)$/, '$1');
  // No metadata: take the first detected licence in canonical order.
  for (const spdx of LICENSE_ORDER) if (detected.has(spdx)) return spdx;
  return 'undeclared';
}

async function collect() {
  const result = await esbuild.build({
    entryPoints: [path.join(ROOT, 'src/app.js')],
    bundle: true,
    outdir: path.join(ROOT, '.notices-tmp'),
    format: 'esm',
    splitting: true,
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

  // Resolve the *innermost* node_modules segment: nested copies (e.g.
  // d3-sankey's d3-array@2, which is BSD-3 while the top-level one is ISC)
  // must be attributed at their own version, not the parent's.
  const pkgDirs = new Map();
  for (const input of Object.keys(meta.inputs)) {
    const abs = path.resolve(ROOT, input);
    const sep = path.sep;
    const idx = abs.lastIndexOf(`${sep}node_modules${sep}`);
    if (idx === -1) continue;
    const after = abs.slice(idx + `${sep}node_modules${sep}`.length);
    const m = after.match(/^((?:@[^/\\]+[/\\])?[^/\\]+)[/\\]/);
    if (!m) continue;
    const pkgDir = abs.slice(0, idx + `${sep}node_modules${sep}`.length) + m[1];
    if (!pkgDirs.has(pkgDir)) pkgDirs.set(pkgDir, { name: m[1].replace(/\\/g, '/'), files: [] });
    pkgDirs.get(pkgDir).files.push(abs);
  }

  const packages = [...pkgDirs.entries()].map(([dir, { name, files }]) => {
    const pkg = readJson(path.join(dir, 'package.json'));
    const declared = declaredLicence(pkg);
    const licenceFile = licenceFilePath(dir);
    const licenceText = licenceFile ? fs.readFileSync(licenceFile, 'utf8') : '';
    const notices = noticeFiles(dir);

    const detected = detectLicences(licenceText);
    for (const n of notices) detectLicences(n.text, detected);

    const copyright = [];
    if (licenceText) collectCopyright(licenceText, copyright);

    // Headers of the bundled files themselves: elkjs, dompurify, mhchem.
    for (const file of files) {
      if (!/\.(m|c)?js$/i.test(file)) continue;
      const header = headerComments(file);
      if (!header) continue;
      if (!/copyright/i.test(header) && !/licensed under/i.test(header)) continue;
      detectLicences(header, detected);
      collectCopyright(header, copyright);
    }

    const primary = primarySpdx(name, declared, detected);
    if (detected.has('BSD-3-Clause')) detected.delete('BSD-2-Clause');

  const alternatives = ELECTED[name]
      ? ELECTED[name].from.split(/\s+OR\s+/).map((s) => s.replace(/[()]/g, '').trim())
      : [];
    const extras = [...detected]
      .filter((spdx) => spdx !== primary && !alternatives.includes(spdx));

    return {
      name,
      version: pkg.version,
      declared: declared || (detected.size ? 'inferred from LICENCE file' : 'none declared'),
      primary,
      extras: sortLicences(extras),
      copyright: copyright.slice(0, 8),
      notices,
      author: typeof pkg.author === 'string' ? pkg.author : (pkg.author && pkg.author.name) || '',
      elected: Boolean(ELECTED[name]),
    };
  });

  // One entry per name@version: two copies of the same package collapse, but
  // two different versions keep separate attribution.
  const unique = new Map();
  for (const p of packages) {
    const key = `${p.name}@${p.version}`;
    if (!unique.has(key)) unique.set(key, p);
  }

  const sorted = [...unique.values()].sort(
    (a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version),
  );

  const assets = Object.keys(meta.outputs)
    .map((p) => path.basename(p))
    .filter((p) => /\.(woff2?|ttf|otf)$/i.test(p))
    .sort();

  return { packages: sorted, assets, chunks: Object.keys(meta.outputs).filter((p) => p.endsWith('.js')) };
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

const sortLicences = (ids) =>
  [...ids].sort((a, b) => {
    const ia = LICENSE_ORDER.indexOf(a);
    const ib = LICENSE_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
  });

function render({ packages, assets }) {

  const byPrimary = new Map();
  for (const p of packages) {
    if (!byPrimary.has(p.primary)) byPrimary.set(p.primary, []);
    byPrimary.get(p.primary).push(p);
  }
  const primaryOrder = sortLicences([...byPrimary.keys()]);
  const nameCount = new Map();
  for (const p of packages) nameCount.set(p.name, (nameCount.get(p.name) || 0) + 1);
  const withExtras = packages.filter((p) => p.extras.length);
  const allLicences = new Set([...primaryOrder]);
  for (const p of withExtras) for (const e of p.extras) allLicences.add(e);

  const lines = [];
  const push = (...xs) => lines.push(...xs);

  push(
    '# Third-party notices',
    '',
    'This application ships as ES modules (an entry chunk plus lazily fetched',
    'chunks), a stylesheet, and 60 web font files. Bundling and minification strip',
    'the licence headers out of almost every upstream project, and the MIT, ISC,',
    'BSD, Apache-2.0 and EPL-2.0 licences all require their notices to accompany',
    'redistribution — so they are reproduced here in full.',
    '',
    'The file is generated from the **production bundle** (esbuild metafile), not',
    'from `node_modules`, so it lists exactly the code a reader downloads,',
    'including nested copies of a package at a different version. Build-only',
    'dependencies (test runner, DOM shim, CSS minifier) are correctly absent.',
    '',
    `- **Application code** © 2026 Jacob Mostert — [Apache License 2.0](LICENSE)`,
    `- **Bundled third-party packages**: ${packages.length} (name@version)`,
    `- **Web fonts**: ${assets.length} files — SIL Open Font License 1.1 (see below)`,
    `- **Icons**: Feather Icons (MIT) and Lucide (ISC) — see below`,
    '',
    'Regenerate with `npm run notices`.',
    '',
    '## Summary',
    '',
    '| Licence | Packages |',
    '| --- | --- |',
  );

  for (const lic of primaryOrder) {
    const names = [
      ...new Set(byPrimary.get(lic).map((p) => (nameCount.get(p.name) > 1 ? `\`${p.name}@${p.version}\`` : `\`${p.name}\``))),
    ];
    push(`| ${lic} | ${names.length} — ${names.join(', ')} |`);
  }

  const elected = packages.filter((p) => p.elected);
  if (elected.length) {
    push(
      '',
      '## Elected licences',
      '',
      'These components offer a choice of licence. The elected licence is the one',
      'this distribution relies on; the alternative does not apply.',
      '',
      '| Package | Version | Offered as | Elected |',
      '| --- | --- | --- | --- |',
    );
    for (const p of elected) {
      push(`| \`${p.name}\` | ${p.version} | ${ELECTED[p.name].from} | **${p.primary}** |`);
    }
  }

  const elk = packages.find((p) => p.name === 'elkjs');
  if (elk) {
    push(
      '',
      '### `elkjs` — how the EPL-2.0 component is kept separate',
      '',
      `\`elkjs\` ${elk.version} is included unmodified as a dependency of Mermaid's ELK`,
      'layout engine, used under the **Eclipse Public License 2.0**, not the',
      'GPL-3.0-or-later alternative.',
      '',
      'EPL-2.0 is file-based: obligations attach to the files that contain the',
      'EPL-covered code. This build therefore emits ELK in **its own chunk**',
      '(`dist/elk-*.js`), never merged into the Apache-2.0 application bundle',
      '(`dist/app.js`), and Mermaid only fetches that chunk when a diagram actually',
      'requests the `elk` layout. `build.mjs` fails the build if ELK ends up in the',
      'application chunk.',
      '',
      'In accordance with EPL-2.0 §3.1, the source code of the EPL-covered',
      'component is available upstream, unmodified:',
      '',
      '- Upstream: <https://github.com/kieler/elkjs>',
      `- Version used: ${elk.version} (byte-identical to upstream \`lib/elk.bundled.js\`)`,
      '- Licence: [LICENSES/EPL-2.0.txt](LICENSES/EPL-2.0.txt)',
      '',
      'EPL-2.0 does not extend to the application that loads the chunk.',
    );
  }

  if (withExtras.length) {
    push(
      '',
      '## Additional licences inside packages',
      '',
      'These packages carry code under a second licence in addition to their own.',
      'Each is reproduced below.',
      '',
      '| Package | Version | Primary | Also contains |',
      '| --- | --- | --- | --- |',
    );
    for (const p of withExtras) {
      push(`| \`${p.name}\` | ${p.version} | ${p.primary} | ${p.extras.join(', ')} |`);
    }
  }

  // Per-package notices
  push('', '## Notices', '');
  for (const lic of primaryOrder) {
    push(`### ${lic}`, '', `Full text: [LICENSES/${lic}.txt](LICENSES/${lic}.txt)`, '');
    for (const p of byPrimary.get(lic)) {
      push(`**${p.name}** ${p.version}`);
      if (p.extras.length) {
        push(`_Also contains ${p.extras.join(', ')} — see [Additional licences](#additional-licences-inside-packages)._`);
      }
      if (p.copyright.length) {
        for (const c of p.copyright) push(`> ${c}`);
      } else if (p.primary === 'Unlicense') {
        push(
          '> Released into the public domain under the Unlicense. The Unlicense waives',
          '> copyright and related rights, so no attribution is required; it is named',
          '> here for completeness and to record the waiver.',
        );
      } else if (p.author) {
        push(
          `> No copyright statement is published in the package. Upstream author: ${p.author}.`,
          `> See [LICENSES/${p.primary}.txt](LICENSES/${p.primary}.txt) and <https://www.npmjs.com/package/${p.name}>.`,
        );
      } else {
        push(
          `> The package publishes no copyright line. See [LICENSES/${p.primary}.txt](LICENSES/${p.primary}.txt)`,
          `> and <https://www.npmjs.com/package/${p.name}>.`,
        );
      }
      for (const n of p.notices) {
        push('', `Notices shipped with this package (\`${n.name}\`), reproduced verbatim:`, '', '```text', n.text, '```');
      }
      push('');
    }
  }

  // Fonts
  push(
    '## Bundled fonts',
    '',
    `The ${assets.length} font files in \`dist/fonts/\` are the KaTeX web fonts, used to typeset`,
    "mathematical notation. They are **not** covered by KaTeX's MIT licence:",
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

  // Icons
  push(
    '## Bundled icons',
    '',
    'The toolbar and callout icons are inline SVG whose path data is taken',
    'verbatim from two open icon sets. Both require their notices to be retained:',
    '',
    '| Icon set | Licence | Used for |',
    '| --- | --- | --- |',
  );
  for (const s of ICON_SETS) {
    push(`| [${s.name}](${s.url}) | ${s.spdx} — [LICENSES/${s.spdx}.txt](LICENSES/${s.spdx}.txt) | ${s.used.join(', ')} |`);
  }
  push('');
  for (const s of ICON_SETS) {
    push(`**${s.name}** (${s.spdx})`, '');
    for (const c of s.copyright) push(`> ${c}`);
    push('');
  }
  push(
    'Feather Icons is the origin of both sets; Lucide is a fork of Feather, which is',
    'why its notice covers the Feather-era copyright as well.',
    '',
  );

  // Full texts
  push('## Full licence texts', '');
  for (const lic of sortLicences([...allLicences])) {
    const text = licenceText(lic);
    if (!text) {
      push(`### ${lic}`, '', `_See <https://spdx.org/licenses/${lic}.html>._`, '');
      continue;
    }
    push(`### ${lic}`, '', '```text', text, '```', '');
  }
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
