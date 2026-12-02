export const SAMPLE_MARKDOWN = `---
title: Minimalist Markdown & LaTeX Showcase
author: Reader Guide
date: 2026-11-30
tags: [commonmark, gfm, latex, obsidian, pandoc]
dialect_coverage: Full
---

# Minimalist Markdown Reader

A calm, distraction-free reading surface supporting **CommonMark**, **GitHub Flavored Markdown**, **LaTeX math**, **Obsidian**, **Pandoc**, and **Mermaid** diagrams.

> [!NOTE]
> Drop any \`.md\`, \`.markdown\`, or \`.txt\` file anywhere on this window, open a file with **Ctrl/Cmd + O**, or click **Source** to paste and edit Markdown live.

---

## 1. LaTeX & Scientific Notation

Inline math works with both \`$...$\` and \`\\(...\\)\`: Euler's identity $e^{i\\pi} + 1 = 0$, the Gaussian integral \\(\\int_{-\\infty}^{\\infty} e^{-x^2}\\,dx = \\sqrt{\\pi}\\), and currency like $19.99 or $5 and $10 stay plain text.

Display blocks support \`$$...$$\`, \`\\[...\\]\`, fenced \`\`\`math\`\`\` blocks, and raw LaTeX environments:

$$
\\nabla \\times \\mathbf{E} = -\\frac{\\partial \\mathbf{B}}{\\partial t}, \\qquad
\\nabla \\times \\mathbf{B} = \\mu_0 \\mathbf{J} + \\mu_0 \\varepsilon_0 \\frac{\\partial \\mathbf{E}}{\\partial t}
$$

\\begin{aligned}
f(x) &= \\int_{-\\infty}^{\\infty} \\hat{f}(\\xi)\\, e^{2\\pi i \\xi x}\\, d\\xi \\\\
\\mathcal{L}\\{y''(t)\\} &= s^2 Y(s) - s y(0) - y'(0)
\\end{aligned}

Piecewise functions and chemistry (via \`mhchem\`):

\\[
\\operatorname{ReLU}(x) = \\begin{cases} x & \\text{if } x > 0 \\\\ 0 & \\text{otherwise} \\end{cases}
\\qquad \\text{and} \\qquad
\\ce{6CO2 + 6H2O ->[h\\nu] C6H12O6 + 6O2}
\\]

---

## 2. GitHub Flavored Markdown (GFM)

### Tables & Alignment

| Dialect | Key Features | Support |
| :--- | :--- | :---: |
| **CommonMark** | Headings, lists, blockquotes, links, emphasis | :white_check_mark: |
| **GFM** | Tables, task lists, \`~~strike~~\`, footnotes, alerts | :white_check_mark: |
| **LaTeX** | \`$...$\`, \`$$...$$\`, \`\\(...\\)\`, \`\\[...\\]\`, \`mhchem\` | :white_check_mark: |
| **Obsidian** | Callouts, \`[[wikilinks]]\`, \`==highlights==\`, \`%%comments%%\` | :white_check_mark: |
| **Pandoc** | Definition lists, \`~sub~\`, \`^sup^\`, \`*[abbr]\` | :white_check_mark: |

### Task Lists & Inline Formatting

- [x] Zero-clutter editorial typography with Light, Sepia, and Dark themes
- [x] Automatic Outline / Table of Contents with scroll tracking
- [x] Safe HTML sanitization via DOMPurify
- [ ] Drop your own \`.md\` file to start reading

Includes ~~strikethrough~~, ==Obsidian highlights==, ++inserted text++, chemical formulas like H~2~O and CO~2~, exponents like E = mc^2^, keyboard shortcuts like <kbd>⌘</kbd> + <kbd>O</kbd>, and abbreviations like HTML and KaTeX.

*[HTML]: HyperText Markup Language
*[KaTeX]: Fast math typesetting library for the web

---

## 3. Obsidian Callouts & Wikilinks

> [!TIP]+ Collapsible Obsidian Callout (Expanded)
> Callouts support \`+\` (expanded) and \`-\` (collapsed) fold states, custom titles, nested math ($a^2 + b^2 = c^2$), and local jumps like [[#1. LaTeX & Scientific Notation|Jump to LaTeX]].

> [!WARNING]- Collapsed Warning Callout
> Click the title bar to expand or collapse this callout. Comments like %%this hidden note%% are automatically stripped in reader mode.

> [!CAUTION]
> Always sanitize user-provided HTML when rendering rich Markdown documents.

Cross-note links render cleanly as wikilink pills: [[Architecture Notes]] or [[Design System|UI Tokens]].

---

## 4. Pandoc Definition Lists & Footnotes

CommonMark
: The strict, unambiguous Markdown specification.[^cm]

Pandoc Markdown
: Extends Markdown with academic features such as footnotes, definition lists, subscripts, superscripts, and TeX math.

[^cm]: See the [CommonMark specification](https://spec.commonmark.org/) for full parsing rules.

---

## 5. Code Highlighting & Mermaid Diagrams

\`\`\`typescript
interface DocumentMeta {
  title: string;
  words: number;
  dialects: ('commonmark' | 'gfm' | 'latex' | 'obsidian' | 'pandoc')[];
}

export function estimateReadingTime(words: number, wpm = 220): number {
  return Math.max(1, Math.ceil(words / wpm));
}
\`\`\`

\`\`\`mermaid
flowchart LR
    A[Markdown Input] --> B[Frontmatter & Dialects]
    B --> C[KaTeX Math]
    B --> D[Obsidian & GFM]
    C --> E[DOMPurify Sanitizer]
    D --> E
    E --> F[Minimalist Reader + Mermaid]
\`\`\`
`;
