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
npm run build     # writes dist/app.js, dist/app.css and KaTeX fonts
```

Then open `index.html` in a browser, or serve it:

```sh
npm run serve     # http://localhost:4173
```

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
build.mjs             esbuild bundler
```

## Deployment

Pushing to `main` builds the bundle and publishes it to GitHub Pages via
`.github/workflows/pages.yml`. Enable it once under **Settings → Pages → Source:
GitHub Actions**.

## License

Licensed under the [Apache License 2.0](LICENSE). You are free to use,
modify and distribute this software, including commercially, provided you
preserve the licence and attribution notices. Copyright 2026 Jacob Mostert.
