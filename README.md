# Markdown Reader

A calm, single-page Markdown reading surface. Drop a `.md` file on the window and
read it — with math, diagrams, callouts and code highlighting rendered properly.

Everything runs in the browser. No server, no uploads, no telemetry: your file
never leaves the machine.

## Features

- **CommonMark + GFM** — tables, task lists, strikethrough, autolinks, footnotes
- **LaTeX math** via KaTeX — `$inline$`, `$$display$$`, `\[...\]`, `````` ```math ``` ```` fences and raw `\begin{...}` environments. Currency like `$19.99` is left alone
- **Mermaid** diagrams in ````` ```mermaid ````` blocks
- **Obsidian dialect** — callouts (`> [!NOTE]`), `[[wikilinks]]`, `==highlight==`, `%%comments%%`, embedded notes
- **Pandoc extras** — YAML frontmatter (rendered as a metadata panel), definition lists, abbreviations, sub/superscript
- **Code highlighting** with highlight.js
- **Reader chrome** — outline sidebar, find-in-document, reading preferences (theme, measure, font size), source view for live editing, save/download
- **Local file watching** — reload the view when the file on disk changes (needs the dev server)
- Sanitised HTML output via DOMPurify

## Getting started

```sh
npm install
npm run build     # writes the ESM bundle + chunks, dist/app.css and KaTeX fonts
```

Then serve it:

```sh
npm run serve     # http://localhost:4173
```

The bundle is ES modules, which browsers refuse to load over `file://` — opening
`index.html` directly shows an explanation instead of the app. Use the dev
server, or the hosted build at
<https://jacobmostert.github.io/Markdown_viewer/>.

### Windows shortcut

`scripts/launch.sh` starts the server if it is not already running and opens the
default browser, falling back to the hosted build if it cannot. The desktop
shortcut *Markdown Reader* invokes it through WSL:

```
C:\Windows\System32\wsl.exe -d Ubuntu -u jaco \
  --exec bash /home/jaco/Projects/Markdown_viewer/scripts/launch.sh
```

Running it again with the server already up just opens another browser tab. The
server listens on `127.0.0.1:4173` only, and WSL forwards `localhost` to Windows,
so it is not reachable from other machines. `npm run serve` remains the
foreground server for development.

For development, `npm run dev` rebuilds on change.

```sh
npm test          # vitest (jsdom): parser + UI tests
```

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Ctrl/Cmd + O` | Open a file |
| `Ctrl/Cmd + S` | Save (add `Shift` for Save As) |
| `m` | Toggle outline |
| `e` | Toggle source editor |
| `/` | Find in document |
| `t` | Cycle theme |

## Layout

```
index.html            app shell
src/app.js            entry point, UI wiring, preferences, find, outline
src/parser/           markdown-it pipeline
  index.js              plugin assembly, highlighting, sanitising
  latex.js              math pre/post-processing for KaTeX
  obsidian.js           callouts, wikilinks, highlights, comments
  frontmatter.js        YAML frontmatter extraction
  slugify.js            heading anchors
src/styles/reader.css reading surface and reader chrome
src/sample.js         demo document shown on first load
tests/                vitest suites
scripts/gen-notices.mjs  generates THIRD-PARTY-NOTICES.md from the real bundle
LICENSES/             full text of every third-party licence
build.mjs             esbuild bundler
```

## Deployment

Pushing to `main` builds the bundle and publishes it to GitHub Pages via
`.github/workflows/pages.yml`. Enable it once under **Settings → Pages → Source:
GitHub Actions**.

## Licence and third-party components

This project is licensed under the [Apache License 2.0](LICENSE).

It bundles third-party packages, 60 web font files and two icon sets. Their
licences are permissive (MIT, ISC, Apache-2.0, BSD, EPL-2.0, Unlicense) — nothing
copyleft beyond the file-level EPL obligation described below, and no
non-commercial or research-only terms. All attributions required by those
licences are reproduced in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md),
with full texts in [LICENSES/](LICENSES/).

Three points worth knowing:

- **The KaTeX fonts are SIL OFL 1.1, not MIT.** KaTeX's own README only states the
  MIT licence, which covers the JavaScript. The font files carry their own
  notice. The OFL requires the licence to travel with the fonts, so it is copied
  to `dist/fonts/OFL.txt` at build time. `KaTeX` is a Reserved Font Name — the
  files are redistributed unmodified.
- **`elkjs` is `EPL-2.0 OR GPL-3.0-or-later`; this project elects EPL-2.0.** The
  ELK layout engine is pulled in by Mermaid. EPL-2.0 is file-based copyleft, so
  the build keeps ELK in **its own chunk** (`dist/elk-*.js`) instead of merging
  it into the Apache-2.0 application bundle — Mermaid only fetches that chunk
  when a diagram asks for the `elk` layout. `build.mjs` fails the build if ELK
  leaks into `dist/app.js`. The component is unmodified, and its source is
  available upstream at <https://github.com/kieler/elkjs>.
- **The icons are Feather Icons (MIT) and Lucide (ISC).** The toolbar and callout
  icons are inline SVG whose path data is taken verbatim from those sets; both
  are credited in the notices.

The notices file is generated from the production build, so it lists what
actually ships rather than everything in `node_modules`. Regenerate after a
dependency change — CI fails if it is stale:

```sh
npm run notices          # regenerate THIRD-PARTY-NOTICES.md
npm run notices:check    # verify it is current
```

The app's own licence links live in the reading-preferences popover (`Aa`).
