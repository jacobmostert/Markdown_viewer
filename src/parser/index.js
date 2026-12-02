import MarkdownIt from 'markdown-it';
import footnote from 'markdown-it-footnote';
import taskLists from 'markdown-it-task-lists';
import deflist from 'markdown-it-deflist';
import abbr from 'markdown-it-abbr';
import mark from 'markdown-it-mark';
import sub from 'markdown-it-sub';
import sup from 'markdown-it-sup';
import ins from 'markdown-it-ins';
import { full as emoji } from 'markdown-it-emoji';
import anchor from 'markdown-it-anchor';
import hljs from 'highlight.js/lib/common';
import latexLang from 'highlight.js/lib/languages/latex';
import createDOMPurify from 'dompurify';

import { extractFrontmatter } from './frontmatter.js';
import { latexPlugin, renderKatex } from './latex.js';
import { obsidianPlugin } from './obsidian.js';
import { slugify } from './slugify.js';

hljs.registerLanguage('latex', latexLang);

let cachedPurifier = null;

function getPurifier() {
  if (cachedPurifier) return cachedPurifier;
  if (typeof createDOMPurify === 'function' && typeof window !== 'undefined') {
    cachedPurifier = createDOMPurify.sanitize ? createDOMPurify : createDOMPurify(window);
  } else {
    cachedPurifier = createDOMPurify;
  }
  return cachedPurifier;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createMarkdownInstance(options = {}) {
  const { breaks = false, typographer = true } = options;

  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer,
    breaks,
    highlight(str, lang) {
      if (lang && hljs.getLanguage(lang)) {
        try {
          const highlighted = hljs.highlight(str, {
            language: lang,
            ignoreIllegals: true,
          }).value;
          return `<pre class="hljs" data-lang="${escapeHtml(lang)}"><code class="language-${escapeHtml(lang)}">${highlighted}</code></pre>`;
        } catch {
          // Fallback to escaped text
        }
      }
      const langClass = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      const langAttr = lang ? ` data-lang="${escapeHtml(lang)}"` : '';
      return `<pre class="hljs"${langAttr}><code${langClass}>${escapeHtml(str)}</code></pre>`;
    },
  });

  // Override fence rule to support ```math blocks and ```mermaid diagrams cleanly
  const defaultFence =
    md.renderer.rules.fence ||
    ((tokens, idx, opts, _env, self) => self.renderToken(tokens, idx, opts));

  md.renderer.rules.fence = (tokens, idx, opts, env, self) => {
    const token = tokens[idx];
    const info = token.info ? token.info.trim().split(/\s+/)[0].toLowerCase() : '';

    if (info === 'math') {
      return `<div class="math-block">${renderKatex(token.content.trim(), true)}</div>\n`;
    }

    if (info === 'mermaid') {
      return `<div class="mermaid-block"><div class="mermaid">${escapeHtml(token.content)}</div></div>\n`;
    }

    return defaultFence(tokens, idx, opts, env, self);
  };

  md.use(latexPlugin);
  md.use(obsidianPlugin);
  md.use(footnote);
  md.use(taskLists, { enabled: false, label: true, labelAfter: true });
  md.use(deflist);
  md.use(abbr);
  md.use(mark);
  md.use(sub);
  md.use(sup);
  md.use(ins);
  md.use(emoji);
  md.use(anchor, {
    slugify,
    permalink: anchor.permalink.ariaHidden({
      symbol: '#',
      placement: 'after',
      class: 'header-anchor',
    }),
  });

  // Ensure external links open safely in a new tab while preserving #anchors
  const defaultLinkOpen =
    md.renderer.rules.link_open ||
    ((tokens, idx, opts, _env, self) => self.renderToken(tokens, idx, opts));

  md.renderer.rules.link_open = (tokens, idx, opts, env, self) => {
    const href = tokens[idx].attrGet('href') || '';
    if (/^https?:\/\//i.test(href)) {
      tokens[idx].attrSet('target', '_blank');
      tokens[idx].attrSet('rel', 'noopener noreferrer');
    }
    return defaultLinkOpen(tokens, idx, opts, env, self);
  };

  return md;
}

/**
 * Extracts heading outline from markdown-it tokens before HTML rendering.
 */
function extractHeadings(tokens) {
  const headings = [];
  const slugCounts = new Map();

  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type === 'heading_open') {
      const level = Number(tokens[i].tag.slice(1));
      const inlineToken = tokens[i + 1];
      let text = '';

      if (inlineToken && inlineToken.children) {
        text = inlineToken.children
          .filter((t) => t.type === 'text' || t.type === 'code_inline' || t.type === 'math_inline')
          .map((t) => t.content)
          .join('')
          .trim();
      } else if (inlineToken) {
        text = inlineToken.content.trim();
      }

      const idAttr = tokens[i].attrGet('id');
      let id = idAttr || slugify(text);

      // Deduplicate if no id was attached yet
      if (!idAttr) {
        const count = slugCounts.get(id) || 0;
        slugCounts.set(id, count + 1);
        if (count > 0) id = `${id}-${count}`;
      }

      headings.push({ level, id, text: text || 'Untitled' });
    }
  }

  return headings;
}

function computeStats(body) {
  const trimmed = body.trim();
  if (!trimmed) {
    return { words: 0, chars: 0, readingMinutes: 0 };
  }
  const words = trimmed.split(/\s+/).length;
  const readingMinutes = Math.max(1, Math.ceil(words / 220));
  return {
    words,
    chars: body.length,
    readingMinutes,
  };
}

export function sanitizeHtml(rawHtml) {
  const purifier = getPurifier();
  return purifier.sanitize(rawHtml, {
    USE_PROFILES: { html: true, svg: true, mathMl: true },
    ADD_TAGS: ['details', 'summary', 'input', 'kbd', 'mark', 'ins', 'sub', 'sup'],
    ADD_ATTR: [
      'open',
      'type',
      'checked',
      'disabled',
      'data-lang',
      'data-wikilink',
      'target',
      'rel',
      'aria-hidden',
      'aria-label',
      'loading',
      'width',
      'height',
      'xmlns',
    ],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
  });
}

/**
 * Parses a markdown document across dialects (CommonMark, GFM, LaTeX, Obsidian, Pandoc)
 * and returns sanitized HTML, frontmatter metadata, TOC headings, and reading stats.
 */
export function renderMarkdown(source, options = {}) {
  const { frontmatter, rawFrontmatter, body } = extractFrontmatter(source);
  const md = createMarkdownInstance(options);
  const env = {};
  const tokens = md.parse(body, env);
  const headings = extractHeadings(tokens);
  const rawHtml = md.renderer.render(tokens, md.options, env);
  const html = sanitizeHtml(rawHtml);
  const stats = computeStats(body);

  return {
    html,
    frontmatter,
    rawFrontmatter,
    headings,
    stats,
  };
}
