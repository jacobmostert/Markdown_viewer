import { slugify } from './slugify.js';

const CALLOUT_MAP = {
  note: { group: 'note', label: 'Note', icon: 'info' },
  info: { group: 'info', label: 'Info', icon: 'info' },
  todo: { group: 'info', label: 'Todo', icon: 'check-circle' },
  abstract: { group: 'abstract', label: 'Abstract', icon: 'file-text' },
  summary: { group: 'abstract', label: 'Summary', icon: 'file-text' },
  tldr: { group: 'abstract', label: 'TL;DR', icon: 'file-text' },
  tip: { group: 'tip', label: 'Tip', icon: 'flame' },
  hint: { group: 'tip', label: 'Hint', icon: 'flame' },
  important: { group: 'important', label: 'Important', icon: 'message-square' },
  success: { group: 'success', label: 'Success', icon: 'check' },
  check: { group: 'success', label: 'Check', icon: 'check' },
  done: { group: 'success', label: 'Done', icon: 'check' },
  question: { group: 'question', label: 'Question', icon: 'help-circle' },
  help: { group: 'question', label: 'Help', icon: 'help-circle' },
  faq: { group: 'question', label: 'FAQ', icon: 'help-circle' },
  warning: { group: 'warning', label: 'Warning', icon: 'alert-triangle' },
  caution: { group: 'caution', label: 'Caution', icon: 'alert-triangle' },
  attention: { group: 'warning', label: 'Attention', icon: 'alert-triangle' },
  failure: { group: 'danger', label: 'Failure', icon: 'x-circle' },
  fail: { group: 'danger', label: 'Fail', icon: 'x-circle' },
  missing: { group: 'danger', label: 'Missing', icon: 'x-circle' },
  danger: { group: 'danger', label: 'Danger', icon: 'zap' },
  error: { group: 'danger', label: 'Error', icon: 'zap' },
  bug: { group: 'bug', label: 'Bug', icon: 'bug' },
  example: { group: 'example', label: 'Example', icon: 'list' },
  quote: { group: 'quote', label: 'Quote', icon: 'quote' },
  cite: { group: 'quote', label: 'Cite', icon: 'quote' },
};

const CALLOUT_ICONS = {
  info: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  'check-circle': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
  'file-text': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
  flame: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
  'message-square': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
  'help-circle': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  'alert-triangle': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  'x-circle': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
  zap: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  bug: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="6" width="8" height="14" rx="4"/><path d="M19 7l-3 2"/><path d="M5 7l3 2"/><path d="M19 19l-3-2"/><path d="M5 19l3-2"/><path d="M20 13h-4"/><path d="M4 13h4"/><path d="M10 4l1 2"/><path d="M14 4l-1 2"/></svg>',
  list: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
  quote: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg>',
};

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function findMatchingBlockquoteClose(tokens, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < tokens.length; i++) {
    if (tokens[i].type === 'blockquote_open') depth++;
    else if (tokens[i].type === 'blockquote_close') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Transforms GitHub Alerts (`> [!NOTE]`) and Obsidian Callouts (`> [!tip]+ Title`)
 * into structured callout tokens.
 */
function calloutCoreRule(state) {
  const tokens = state.tokens;

  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== 'blockquote_open') continue;

    const closeIdx = findMatchingBlockquoteClose(tokens, i);
    if (closeIdx === -1) continue;

    // Expect `paragraph_open` then `inline` immediately after `blockquote_open`
    if (
      i + 2 >= closeIdx ||
      tokens[i + 1].type !== 'paragraph_open' ||
      tokens[i + 2].type !== 'inline'
    ) {
      continue;
    }

    const inlineToken = tokens[i + 2];
    const firstNewline = inlineToken.content.indexOf('\n');
    const firstLine =
      firstNewline === -1
        ? inlineToken.content
        : inlineToken.content.slice(0, firstNewline);

    const match = firstLine.match(/^\[!([a-zA-Z0-9_-]+)\]([+-])?(?:\s+(.*))?$/);
    if (!match) continue;

    const rawType = match[1].toLowerCase();
    const fold = match[2] || '';
    const customTitle = (match[3] || '').trim();
    const meta = CALLOUT_MAP[rawType] || {
      group: 'note',
      label: rawType.charAt(0).toUpperCase() + rawType.slice(1),
      icon: 'info',
    };
    const title = customTitle || meta.label;

    const openToken = new state.Token('callout_open', fold ? 'details' : 'div', 1);
    openToken.meta = {
      group: meta.group,
      icon: meta.icon,
      title,
      fold,
    };

    const contentOpenToken = new state.Token('callout_body_open', 'div', 1);
    contentOpenToken.attrSet('class', 'callout-content');
    const contentCloseToken = new state.Token('callout_body_close', 'div', -1);

    const closeToken = new state.Token('callout_close', fold ? 'details' : 'div', -1);

    // Replace blockquote open/close tokens
    tokens[i] = openToken;
    tokens[closeIdx] = closeToken;

    // Strip the `[!TYPE]...` header line from the first paragraph
    if (firstNewline === -1) {
      // The first paragraph only contained the callout marker; remove paragraph_open, inline, paragraph_close
      tokens.splice(i + 1, 3, contentOpenToken);
      // Insert contentCloseToken before closeToken (index shifted by -2)
      tokens.splice(closeIdx - 2, 0, contentCloseToken);
    } else {
      inlineToken.content = inlineToken.content.slice(firstNewline + 1);
      tokens.splice(i + 1, 0, contentOpenToken);
      tokens.splice(closeIdx + 1, 0, contentCloseToken);
    }
  }
}

/**
 * Obsidian block comments: `%% ... %%` spanning multiple lines.
 */
function obsidianCommentBlock(state, startLine, endLine, silent) {
  const startPos = state.bMarks[startLine] + state.tShift[startLine];
  const maxPos = state.eMarks[startLine];
  if (state.sCount[startLine] - state.blkIndent >= 4) return false;

  const firstLine = state.src.slice(startPos, maxPos);
  if (!firstLine.startsWith('%%')) return false;

  // Single-line `%% comment %%`
  if (firstLine.length >= 4 && firstLine.endsWith('%%') && firstLine.indexOf('%%', 2) === firstLine.length - 2) {
    if (silent) return true;
    state.line = startLine + 1;
    return true;
  }

  let nextLine = startLine;
  while (++nextLine < endLine) {
    const lStart = state.bMarks[nextLine] + state.tShift[nextLine];
    const lMax = state.eMarks[nextLine];
    const lineText = state.src.slice(lStart, lMax);
    if (lineText.trimEnd().endsWith('%%')) {
      if (silent) return true;
      state.line = nextLine + 1;
      return true;
    }
  }

  return false;
}

/**
 * Obsidian inline comments: `%% ... %%`.
 */
function obsidianCommentInline(state, silent) {
  const src = state.src;
  const start = state.pos;
  const max = state.posMax;

  if (src.charCodeAt(start) !== 0x25 /* % */ || src.charCodeAt(start + 1) !== 0x25) {
    return false;
  }

  const closePos = src.indexOf('%%', start + 2);
  if (closePos === -1 || closePos >= max) return false;

  if (!silent) {
    // Emit nothing — Obsidian comments are stripped in reader output
  }
  state.pos = closePos + 2;
  return true;
}

const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i;

/**
 * Obsidian wikilinks (`[[Page|Alias]]`, `[[Page#Heading]]`) and embeds (`![[...]]`).
 */
function wikilinkInline(state, silent) {
  const src = state.src;
  const start = state.pos;
  const max = state.posMax;

  const isEmbed = src.charCodeAt(start) === 0x21 /* ! */;
  const bracketStart = isEmbed ? start + 1 : start;

  if (
    bracketStart + 3 >= max ||
    src.charCodeAt(bracketStart) !== 0x5b /* [ */ ||
    src.charCodeAt(bracketStart + 1) !== 0x5b
  ) {
    return false;
  }

  // Avoid matching `[[[...` or `[[` inside newlines
  const closePos = src.indexOf(']]', bracketStart + 2);
  if (closePos === -1 || closePos >= max) return false;

  const raw = src.slice(bracketStart + 2, closePos);
  if (!raw.trim() || raw.includes('\n') || raw.includes('[')) return false;

  if (!silent) {
    const token = state.push(isEmbed ? 'obsidian_embed' : 'obsidian_wikilink', '', 0);
    token.content = raw;
  }

  state.pos = closePos + 2;
  return true;
}

export function obsidianPlugin(md) {
  md.core.ruler.after('block', 'obsidian_callout', calloutCoreRule);

  md.block.ruler.before('fence', 'obsidian_comment_block', obsidianCommentBlock, {
    alt: ['paragraph', 'reference', 'blockquote', 'list'],
  });

  md.inline.ruler.after('backticks', 'obsidian_comment_inline', obsidianCommentInline);
  md.inline.ruler.after('link', 'obsidian_wikilink', wikilinkInline);

  md.renderer.rules.callout_open = (tokens, idx) => {
    const { group, icon, title, fold } = tokens[idx].meta;
    const svg = CALLOUT_ICONS[icon] || CALLOUT_ICONS.info;
    const escapedTitle = escapeHtml(title);

    if (fold) {
      const openAttr = fold === '+' ? ' open' : '';
      return (
        `<details class="callout callout-${group} is-collapsible"${openAttr}>` +
        `<summary class="callout-title">` +
        `<span class="callout-icon">${svg}</span>` +
        `<span class="callout-title-text">${escapedTitle}</span>` +
        `<span class="callout-fold-chevron" aria-hidden="true"></span>` +
        `</summary>`
      );
    }

    return (
      `<div class="callout callout-${group}">` +
      `<div class="callout-title">` +
      `<span class="callout-icon">${svg}</span>` +
      `<span class="callout-title-text">${escapedTitle}</span>` +
      `</div>`
    );
  };

  md.renderer.rules.callout_close = (tokens, idx) => {
    return tokens[idx].tag === 'details' ? '</details>\n' : '</div>\n';
  };

  md.renderer.rules.obsidian_wikilink = (tokens, idx) => {
    const raw = tokens[idx].content;
    const pipeIdx = raw.indexOf('|');
    const targetPart = (pipeIdx === -1 ? raw : raw.slice(0, pipeIdx)).trim();
    const aliasPart = (pipeIdx === -1 ? '' : raw.slice(pipeIdx + 1)).trim();

    const hashIdx = targetPart.indexOf('#');
    const page = (hashIdx === -1 ? targetPart : targetPart.slice(0, hashIdx)).trim();
    const section = (hashIdx === -1 ? '' : targetPart.slice(hashIdx + 1)).trim();

    const label = aliasPart || (page ? (section ? `${page} › ${section}` : page) : section);

    // Same-document heading link `[[#Heading]]`
    if (!page && section) {
      const slug = slugify(section);
      return `<a class="wikilink wikilink-local" href="#${escapeHtml(slug)}">${escapeHtml(label)}</a>`;
    }

    const encodedTarget = escapeHtml(targetPart);
    return (
      `<a class="wikilink" href="#wikilink" data-wikilink="${encodedTarget}" title="Wikilink: ${encodedTarget}">` +
      `${escapeHtml(label)}` +
      `</a>`
    );
  };

  md.renderer.rules.obsidian_embed = (tokens, idx) => {
    const raw = tokens[idx].content;
    const pipeIdx = raw.indexOf('|');
    const target = (pipeIdx === -1 ? raw : raw.slice(0, pipeIdx)).trim();
    const param = (pipeIdx === -1 ? '' : raw.slice(pipeIdx + 1)).trim();

    if (IMAGE_EXT_RE.test(target)) {
      const widthMatch = param.match(/^(\d+)(?:x\d+)?$/);
      const widthAttr = widthMatch ? ` width="${widthMatch[1]}"` : '';
      const alt = widthMatch ? target : (param || target);
      return `<img class="obsidian-embed-img" src="${escapeHtml(target)}" alt="${escapeHtml(alt)}"${widthAttr} loading="lazy">`;
    }

    return `<div class="obsidian-embed"><span class="obsidian-embed-badge">Embed</span> <span class="obsidian-embed-target">${escapeHtml(target)}</span></div>`;
  };
}
