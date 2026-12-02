import katex from 'katex';
import 'katex/contrib/mhchem';

/**
 * Checks whether a delimiter position is a valid Pandoc-style `$` boundary.
 * Mirrors Pandoc / texmath rules so currency like `$5 and $10` isn't treated as math.
 */
function isValidInlineDollarOpen(src, pos, max) {
  if (pos + 1 >= max) return false;
  const nextChar = src.charCodeAt(pos + 1);
  // Opening `$` cannot be followed by whitespace or another `$`
  if (nextChar === 0x20 || nextChar === 0x09 || nextChar === 0x0a || nextChar === 0x24) {
    return false;
  }
  // If preceded by a digit (e.g. 5$foo), not math
  if (pos > 0) {
    const prev = src.charCodeAt(pos - 1);
    if (prev >= 0x30 && prev <= 0x39) return false;
  }
  return true;
}

function isValidInlineDollarClose(src, pos, max) {
  const prevChar = src.charCodeAt(pos - 1);
  // Closing `$` cannot be preceded by whitespace
  if (prevChar === 0x20 || prevChar === 0x09 || prevChar === 0x0a) {
    return false;
  }
  // Closing `$` cannot be immediately followed by a digit (e.g. `$5` or `$3.50`)
  if (pos + 1 < max) {
    const nextChar = src.charCodeAt(pos + 1);
    if (nextChar >= 0x30 && nextChar <= 0x39) return false;
  }
  return true;
}

function findUnescapedDelimiter(src, start, max, delim) {
  let pos = start;
  while (pos < max) {
    const ch = src.charCodeAt(pos);
    if (ch === 0x5c /* \ */) {
      pos += 2;
      continue;
    }
    if (src.startsWith(delim, pos)) {
      return pos;
    }
    pos++;
  }
  return -1;
}

/**
 * Inline LaTeX math rule supporting:
 * - `$...$` (Pandoc/GFM/Obsidian style, respecting currency heuristics)
 * - `$$...$$` inline display math
 * - `\(...\)` (standard LaTeX inline)
 * - `\[...\]` (standard LaTeX display inside a paragraph)
 */
function mathInline(state, silent) {
  const src = state.src;
  const start = state.pos;
  const max = state.posMax;

  // 1) Handle \( ... \) and \[ ... \]
  if (src.charCodeAt(start) === 0x5c /* \ */ && start + 1 < max) {
    const next = src.charCodeAt(start + 1);
    if (next === 0x28 /* ( */ || next === 0x5b /* [ */) {
      const isDisplay = next === 0x5b;
      const closeDelim = isDisplay ? '\\]' : '\\)';
      const closePos = findUnescapedDelimiter(src, start + 2, max, closeDelim);
      if (closePos === -1) return false;

      const content = src.slice(start + 2, closePos);
      if (!content.trim()) return false;

      if (!silent) {
        const token = state.push(isDisplay ? 'math_inline_display' : 'math_inline', 'math', 0);
        token.markup = isDisplay ? '\\[' : '\\(';
        token.content = content;
      }
      state.pos = closePos + 2;
      return true;
    }
    return false;
  }

  // 2) Handle $$ ... $$ or $ ... $
  if (src.charCodeAt(start) !== 0x24 /* $ */) return false;

  // Ignore escaped \$
  if (start > 0 && src.charCodeAt(start - 1) === 0x5c) return false;

  const isDouble = start + 1 < max && src.charCodeAt(start + 1) === 0x24;

  if (isDouble) {
    const closePos = findUnescapedDelimiter(src, start + 2, max, '$$');
    if (closePos === -1) return false;
    const content = src.slice(start + 2, closePos);
    if (!content.trim()) return false;

    if (!silent) {
      const token = state.push('math_inline_display', 'math', 0);
      token.markup = '$$';
      token.content = content;
    }
    state.pos = closePos + 2;
    return true;
  }

  if (!isValidInlineDollarOpen(src, start, max)) return false;

  let searchFrom = start + 1;
  while (searchFrom < max) {
    const closePos = findUnescapedDelimiter(src, searchFrom, max, '$');
    if (closePos === -1) return false;
    // Don't match `$$` as closing single `$`
    if (closePos + 1 < max && src.charCodeAt(closePos + 1) === 0x24) {
      searchFrom = closePos + 2;
      continue;
    }
    if (isValidInlineDollarClose(src, closePos, max)) {
      const content = src.slice(start + 1, closePos);
      if (!content.trim()) return false;
      if (!silent) {
        const token = state.push('math_inline', 'math', 0);
        token.markup = '$';
        token.content = content;
      }
      state.pos = closePos + 1;
      return true;
    }
    searchFrom = closePos + 1;
  }

  return false;
}

/**
 * Block LaTeX math rule supporting:
 * - `$$ ... $$` (single-line or multi-line)
 * - `\[ ... \]` (single-line or multi-line)
 * - `\begin{env} ... \end{env}` (equation, align, gather, cases, matrix, etc.)
 */
function mathBlock(state, startLine, endLine, silent) {
  const startPos = state.bMarks[startLine] + state.tShift[startLine];
  const maxPos = state.eMarks[startLine];

  if (startPos + 2 > maxPos) return false;
  // Don't trigger on heavily indented code blocks (4+ spaces)
  if (state.sCount[startLine] - state.blkIndent >= 4) return false;

  const firstLine = state.src.slice(startPos, maxPos);

  let openDelim = null;
  let closeDelim = null;

  if (firstLine.startsWith('$$')) {
    openDelim = '$$';
    closeDelim = '$$';
  } else if (firstLine.startsWith('\\[')) {
    openDelim = '\\[';
    closeDelim = '\\]';
  } else {
    const envMatch = firstLine.match(/^\\begin\{([a-zA-Z*]+)\}/);
    if (envMatch) {
      openDelim = '';
      closeDelim = `\\end{${envMatch[1]}}`;
    }
  }

  if (openDelim === null) return false;

  // Single-line block: e.g. `$$ E = mc^2 $$` or `\[ E = mc^2 \]` or `\begin{equation}x=1\end{equation}`
  const afterOpen = firstLine.slice(openDelim.length);
  const singleLineCloseIdx = openDelim
    ? findUnescapedDelimiter(afterOpen, 0, afterOpen.length, closeDelim)
    : afterOpen.indexOf(closeDelim);

  if (singleLineCloseIdx !== -1) {
    const trailing = afterOpen.slice(singleLineCloseIdx + closeDelim.length).trim();
    if (trailing === '') {
      if (silent) return true;
      const content = openDelim
        ? afterOpen.slice(0, singleLineCloseIdx)
        : firstLine;

      const token = state.push('math_block', 'math', 0);
      token.block = true;
      token.content = content.trim();
      token.map = [startLine, startLine + 1];
      token.markup = openDelim || '\\begin';
      state.line = startLine + 1;
      return true;
    }
  }

  // Multi-line block
  let nextLine = startLine;
  let foundClose = false;
  let lastLineContent = '';

  while (++nextLine < endLine) {
    const lineStart = state.bMarks[nextLine] + state.tShift[nextLine];
    const lineMax = state.eMarks[nextLine];
    const lineText = state.src.slice(lineStart, lineMax);

    if (lineStart < lineMax && state.sCount[nextLine] < state.blkIndent) {
      break;
    }

    const trimmed = lineText.trim();
    if (openDelim) {
      if (trimmed === closeDelim || trimmed.endsWith(closeDelim)) {
        const idx = lineText.lastIndexOf(closeDelim);
        if (lineText.slice(idx + closeDelim.length).trim() === '') {
          lastLineContent = lineText.slice(0, idx);
          foundClose = true;
          break;
        }
      }
    } else if (trimmed.endsWith(closeDelim)) {
      lastLineContent = lineText;
      foundClose = true;
      break;
    }
  }

  if (!foundClose) return false;
  if (silent) return true;

  const lines = [];
  if (openDelim) {
    if (afterOpen.trim()) lines.push(afterOpen);
  } else {
    lines.push(firstLine);
  }

  for (let i = startLine + 1; i < nextLine; i++) {
    const lStart = state.bMarks[i] + state.tShift[i];
    const lMax = state.eMarks[i];
    lines.push(state.src.slice(lStart, lMax));
  }

  if (lastLineContent.trim()) {
    lines.push(lastLineContent);
  }

  const token = state.push('math_block', 'math', 0);
  token.block = true;
  token.content = lines.join('\n').trim();
  token.map = [startLine, nextLine + 1];
  token.markup = openDelim || '\\begin';
  state.line = nextLine + 1;
  return true;
}

export function renderKatex(tex, displayMode) {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
      macros: {
        '\\R': '\\mathbb{R}',
        '\\N': '\\mathbb{N}',
        '\\Z': '\\mathbb{Z}',
        '\\Q': '\\mathbb{Q}',
        '\\C': '\\mathbb{C}',
      },
    });
  } catch (err) {
    const escaped = tex
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const msg = err && err.message ? err.message : 'LaTeX error';
    return `<span class="katex-error" title="${msg.replace(/"/g, '&quot;')}">${escaped}</span>`;
  }
}

export function latexPlugin(md) {
  md.inline.ruler.before('escape', 'math_inline', mathInline);
  md.block.ruler.before('fence', 'math_block', mathBlock, {
    alt: ['paragraph', 'reference', 'blockquote', 'list'],
  });

  md.renderer.rules.math_inline = (tokens, idx) => {
    return `<span class="math-inline">${renderKatex(tokens[idx].content, false)}</span>`;
  };

  md.renderer.rules.math_inline_display = (tokens, idx) => {
    return `<span class="math-display-inline">${renderKatex(tokens[idx].content, true)}</span>`;
  };

  md.renderer.rules.math_block = (tokens, idx) => {
    return `<div class="math-block">${renderKatex(tokens[idx].content, true)}</div>\n`;
  };
}
