import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '../src/parser/index.js';
import { extractFrontmatter } from '../src/parser/frontmatter.js';
import { SAMPLE_MARKDOWN } from '../src/sample.js';

describe('YAML Frontmatter', () => {
  it('extracts structured YAML frontmatter and preserves body', () => {
    const md = `---
title: Notes
tags: [math, md]
---

# Heading`;
    const res = extractFrontmatter(md);
    expect(res.frontmatter).toEqual({ title: 'Notes', tags: ['math', 'md'] });
    expect(res.body.trim()).toBe('# Heading');
  });

  it('leaves document intact if YAML is invalid', () => {
    const md = `---
title: [unclosed
---

Body`;
    const res = extractFrontmatter(md);
    expect(res.frontmatter).toBeNull();
    expect(res.body).toContain('Body');
  });
});

describe('CommonMark & GFM', () => {
  it('renders tables, task lists, strikethrough, footnotes, emoji, and heading outline', () => {
    const md = `# Main Title

## Sub Section

| A | B |
| :--- | ---: |
| 1 | 2 |

- [x] Done
- [ ] Todo

~~old~~ and :rocket: and ref[^1]

[^1]: Footnote text
`;
    const res = renderMarkdown(md);
    expect(res.headings).toEqual([
      { level: 1, id: 'main-title', text: 'Main Title' },
      { level: 2, id: 'sub-section', text: 'Sub Section' },
    ]);
    expect(res.html).toContain('<table>');
    expect(res.html).toContain('text-align:right');
    expect(res.html).toContain('task-list-item-checkbox');
    expect(res.html).toContain('<s>old</s>');
    expect(res.html).toContain('🚀');
    expect(res.html).toContain('class="footnotes"');
    expect(res.html).toContain('Footnote text');
  });

  it('adds target="_blank" and rel="noopener noreferrer" to external links', () => {
    const res = renderMarkdown('[Example](https://example.com)');
    expect(res.html).toContain('target="_blank"');
    expect(res.html).toContain('rel="noopener noreferrer"');
  });

  it('highlights fenced code blocks including LaTeX source', () => {
    const res = renderMarkdown('```latex\n\\frac{1}{2}\n```');
    expect(res.html).toContain('<pre class="hljs" data-lang="latex">');
    expect(res.html).toContain('language-latex');
  });
});

describe('LaTeX Math (KaTeX + mhchem)', () => {
  it('renders inline $...$ and \\(...\\) without mangling underscores', () => {
    const res = renderMarkdown('Inline $a_1 + b_2 = c_3$ and \\(x_i^2 + y_j^2\\).');
    expect(res.html).toContain('class="math-inline"');
    expect(res.html).toContain('class="katex"');
    expect(res.html).not.toContain('<em>');
  });

  it('renders display $$...$$, \\[...\\], ```math```, and \\begin{aligned}', () => {
    const md = `$$
\\int_0^1 x^2\\,dx = \\frac{1}{3}
$$

\\[
\\ce{H2O + CO2 -> H2CO3}
\\]

\`\`\`math
E = mc^2
\`\`\`

\\begin{aligned}
a &= b + c \\\\
d &= e + f
\\end{aligned}
`;
    const res = renderMarkdown(md);
    const mathBlocks = res.html.match(/class="math-block"/g) || [];
    expect(mathBlocks.length).toBe(4);
    expect(res.html).toContain('katex-display');
  });

  it('does not treat currency values as inline math', () => {
    const res = renderMarkdown('The book costs $5 and the pen costs $10 or $3.50.');
    expect(res.html).not.toContain('class="katex"');
    expect(res.html).toContain('$5 and the pen costs $10 or $3.50.');
  });

  it('keeps escaped \\$ literal', () => {
    const res = renderMarkdown('Literal \\$x\\$ not math.');
    expect(res.html).not.toContain('class="katex"');
  });

  it('supports display math inside blockquotes', () => {
    const md = `> $$
> a^2 + b^2 = c^2
> $$`;
    const res = renderMarkdown(md);
    expect(res.html).toContain('<blockquote>');
    expect(res.html).toContain('class="math-block"');
  });
});

describe('Obsidian & Pandoc Dialects', () => {
  it('renders GitHub alerts and collapsible Obsidian callouts', () => {
    const md = `> [!NOTE]
> Standard note body.

> [!TIP]+ Expanded Tip
> Visible body.

> [!WARNING]- Collapsed Warning
> Hidden body by default.`;
    const res = renderMarkdown(md);
    const doc = new DOMParser().parseFromString(res.html, 'text/html');
    expect(doc.querySelector('.callout-note')?.textContent).toContain('Standard note body.');
    expect(res.html.match(/Standard note body\./g)?.length).toBe(1);
    const tipDetails = doc.querySelector('details.callout-tip');
    expect(tipDetails).not.toBeNull();
    expect(tipDetails.hasAttribute('open')).toBe(true);
    const warnDetails = doc.querySelector('details.callout-warning');
    expect(warnDetails).not.toBeNull();
    expect(warnDetails.hasAttribute('open')).toBe(false);
    expect(res.html).toContain('Expanded Tip');
    expect(res.html).toContain('Collapsed Warning');
  });

  it('renders wikilinks, embeds, highlights, and strips comments outside code', () => {
    const md = `See [[Design Doc|the spec]], [[#Local Heading]], ![[diagram.png|400]], ==important==, %%secret%%, and \`%%kept%%\`.`;
    const res = renderMarkdown(md);
    expect(res.html).toContain('data-wikilink="Design Doc"');
    expect(res.html).toContain('the spec');
    expect(res.html).toContain('href="#local-heading"');
    expect(res.html).toContain('<img class="obsidian-embed-img" src="diagram.png"');
    expect(res.html).toContain('width="400"');
    expect(res.html).toContain('<mark>important</mark>');
    expect(res.html).not.toContain('secret');
    expect(res.html).toContain('<code>%%kept%%</code>');
  });

  it('renders Pandoc definition lists, sub/sup, ins, and abbreviations', () => {
    const md = `Term
: Definition here

H~2~O, x^2^, ++added++, and HTML.

*[HTML]: HyperText Markup Language`;
    const res = renderMarkdown(md);
    expect(res.html).toContain('<dl>');
    expect(res.html).toContain('<dt>Term</dt>');
    expect(res.html).toContain('<dd>');
    expect(res.html).toContain('H<sub>2</sub>O');
    expect(res.html).toContain('x<sup>2</sup>');
    expect(res.html).toContain('<ins>added</ins>');
    expect(res.html).toContain('<abbr title="HyperText Markup Language">HTML</abbr>');
  });
});

describe('Mermaid, Sanitization, and Showcase', () => {
  it('emits mermaid block container', () => {
    const res = renderMarkdown('```mermaid\ngraph TD\nA-->B\n```');
    expect(res.html).toContain('<div class="mermaid-block"><div class="mermaid">');
  });

  it('strips XSS payloads while preserving safe reader tags', () => {
    const md = `<script>alert(1)</script>
<img src="x" onerror="alert(1)">
<a href="javascript:alert(1)">bad</a>
<kbd>Ctrl</kbd>`;
    const res = renderMarkdown(md);
    expect(res.html).not.toContain('<script');
    expect(res.html).not.toContain('onerror');
    expect(res.html).not.toContain('javascript:');
    expect(res.html).toContain('<kbd>Ctrl</kbd>');
  });

  it('renders the built-in showcase document completely', () => {
    const res = renderMarkdown(SAMPLE_MARKDOWN);
    expect(res.frontmatter?.title).toBe('Minimalist Markdown & LaTeX Showcase');
    expect(res.headings.length).toBeGreaterThanOrEqual(5);
    expect(res.html).toContain('class="katex"');
    expect(res.html).toContain('class="callout');
    expect(res.html).toContain('class="mermaid"');
    expect(res.stats.words).toBeGreaterThan(100);
  });
});
