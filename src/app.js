import 'katex/dist/katex.min.css';
import './styles/reader.css';

import mermaid from 'mermaid';
import { renderMarkdown } from './parser/index.js';
import { slugify } from './parser/slugify.js';
import { SAMPLE_MARKDOWN } from './sample.js';

const STORAGE_KEY = 'minimalist-md-reader-prefs-v1';

const WIDTH_MIN = 480;
const WIDTH_MAX = 1600;
const WIDTH_STEP = 60;
const WIDTH_DEFAULT = 760;

const LEGACY_MEASURE_PX = {
  narrow: 620,
  balanced: WIDTH_DEFAULT,
  wide: 980,
};

const DEFAULT_PREFS = {
  theme: null, // null => detect prefers-color-scheme on first load
  font: 'sans',
  size: 17,
  width: WIDTH_DEFAULT,
  fullWidth: false,
  breaks: false,
};

const FONT_MAP = {
  sans: 'var(--font-sans)',
  serif: 'var(--font-serif)',
  mono: 'var(--font-mono)',
};

const state = {
  source: '',
  filename: '',
  docTitle: '',
  hasDocument: false,
  fileHandle: null,
  lastModified: 0,
  watching: false,
  watchTimer: null,
  outlineOpen: false,
  sourceOpen: false,
  prefsOpen: false,
  findHits: [],
  findIndex: -1,
  prefs: loadPrefs(),
};

function clampWidth(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return WIDTH_DEFAULT;
  return Math.max(WIDTH_MIN, Math.min(WIDTH_MAX, Math.round(num)));
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const systemDark =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const migratedWidth =
      parsed.width !== undefined
        ? clampWidth(parsed.width)
        : LEGACY_MEASURE_PX[parsed.measure] || WIDTH_DEFAULT;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      width: migratedWidth,
      fullWidth: Boolean(parsed.fullWidth),
      theme: parsed.theme || (systemDark ? 'dark' : 'light'),
    };
  } catch {
    return { ...DEFAULT_PREFS, theme: 'light' };
  }
}

function savePrefs() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.prefs));
  } catch {
    // Ignore storage quota errors
  }
}

function $(id) {
  return document.getElementById(id);
}

let toastTimer = null;
function showToast(message) {
  const el = $('toast');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function applyPrefs() {
  const { theme, font, size, width, fullWidth, breaks } = state.prefs;
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.setProperty('--reader-font', FONT_MAP[font] || FONT_MAP.sans);
  document.documentElement.style.setProperty('--reader-size', `${size}px`);
  document.documentElement.style.setProperty(
    '--reader-measure',
    fullWidth ? '100%' : `${width}px`
  );

  $('fontSizeValue').textContent = `${size}px`;
  $('pageWidthValue').textContent = fullWidth ? 'Full' : `${width}px`;
  $('widthSlider').value = String(fullWidth ? WIDTH_MAX : width);
  $('widthFullBtn').classList.toggle('is-active', Boolean(fullWidth));
  $('widthDecBtn').disabled = !fullWidth && width <= WIDTH_MIN;
  $('widthIncBtn').disabled = Boolean(fullWidth);
  $('hardBreaksToggle').checked = Boolean(breaks);

  document.querySelectorAll('[data-pref-theme]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.prefTheme === theme);
  });
  document.querySelectorAll('[data-pref-font]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.prefFont === font);
  });
}

function stepPageWidth(delta, announce = false) {
  if (delta < 0) {
    if (state.prefs.fullWidth) {
      state.prefs.fullWidth = false;
      state.prefs.width = WIDTH_MAX;
    } else {
      state.prefs.width = clampWidth(state.prefs.width + delta);
    }
  } else if (delta > 0) {
    if (!state.prefs.fullWidth && state.prefs.width >= WIDTH_MAX) {
      state.prefs.fullWidth = true;
    } else if (!state.prefs.fullWidth) {
      state.prefs.width = clampWidth(state.prefs.width + delta);
    }
  }
  savePrefs();
  applyPrefs();
  if (announce) {
    showToast(`Page width: ${state.prefs.fullWidth ? 'Full' : `${state.prefs.width}px`}`);
  }
}

function renderFrontmatter(frontmatter) {
  const card = $('frontmatterCard');
  const tagsEl = $('frontmatterTags');
  const tableEl = $('frontmatterTable');
  tagsEl.replaceChildren();
  tableEl.replaceChildren();

  if (!frontmatter || Object.keys(frontmatter).length === 0) {
    card.hidden = true;
    return;
  }

  const tags = Array.isArray(frontmatter.tags)
    ? frontmatter.tags
    : typeof frontmatter.tags === 'string'
      ? frontmatter.tags.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  tags.slice(0, 8).forEach((tag) => {
    const pill = document.createElement('span');
    pill.className = 'fm-tag';
    pill.textContent = `#${tag}`;
    tagsEl.appendChild(pill);
  });

  Object.entries(frontmatter).forEach(([key, val]) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = key;
    const td = document.createElement('td');
    if (Array.isArray(val)) {
      td.textContent = val.join(', ');
    } else if (val instanceof Date) {
      td.textContent = val.toISOString().slice(0, 10);
    } else if (val && typeof val === 'object') {
      td.textContent = JSON.stringify(val);
    } else {
      td.textContent = String(val ?? '');
    }
    tr.append(th, td);
    tableEl.appendChild(tr);
  });

  card.hidden = false;
}

function renderOutline(headings) {
  const list = $('outlineList');
  list.replaceChildren();

  const toggleBtn = $('outlineToggleBtn');
  toggleBtn.disabled = headings.length === 0;
  toggleBtn.style.opacity = headings.length === 0 ? '0.4' : '1';

  if (headings.length === 0) {
    $('outlineSidebar').hidden = true;
    return;
  }

  headings.forEach((h) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'outline-link';
    a.href = `#${h.id}`;
    a.dataset.level = String(h.level);
    a.dataset.targetId = h.id;
    a.textContent = h.text;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById(h.id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.replaceState(null, '', `#${h.id}`);
      }
      if (window.innerWidth <= 900) {
        state.outlineOpen = false;
        syncPanels();
      }
    });
    li.appendChild(a);
    list.appendChild(li);
  });

  $('outlineSidebar').hidden = !state.outlineOpen;
}

function hydrateTables(container) {
  container.querySelectorAll('table').forEach((table) => {
    if (table.parentElement && table.parentElement.classList.contains('table-wrap')) return;
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    table.parentNode.insertBefore(wrap, table);
    wrap.appendChild(table);
  });
}

function hydrateCodeBlocks(container) {
  container.querySelectorAll('pre.hljs').forEach((pre) => {
    if (pre.parentElement && pre.parentElement.classList.contains('code-block')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';

    const header = document.createElement('div');
    header.className = 'code-header';

    const langSpan = document.createElement('span');
    langSpan.className = 'code-lang';
    langSpan.textContent = pre.dataset.lang || 'text';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'code-copy';
    copyBtn.textContent = 'Copy';
    copyBtn.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.textContent || pre.textContent || '';
      try {
        await navigator.clipboard.writeText(code);
        copyBtn.textContent = 'Copied';
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 1400);
      } catch {
        showToast('Clipboard copy unavailable');
      }
    });

    header.append(langSpan, copyBtn);
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.append(header, pre);
  });
}

async function renderMermaidDiagrams(container) {
  const nodes = Array.from(container.querySelectorAll('.mermaid'));
  if (nodes.length === 0) return;

  // Store original source so theme switches can re-render cleanly
  nodes.forEach((node) => {
    if (!node.dataset.mermaidSrc) {
      node.dataset.mermaidSrc = node.textContent;
    } else {
      node.removeAttribute('data-processed');
      node.textContent = node.dataset.mermaidSrc;
    }
  });

  try {
    mermaid.initialize({
      startOnLoad: false,
      theme: state.prefs.theme === 'dark' ? 'dark' : 'neutral',
      securityLevel: 'strict',
    });
    await mermaid.run({ nodes });
  } catch {
    // Keep raw text fallback inside .mermaid block on syntax error
  }
}

function renderDocument() {
  const welcome = $('welcomeCard');
  const article = $('markdownBody');
  const saveBtn = $('saveFileBtn');

  if (!state.hasDocument) {
    welcome.hidden = false;
    article.hidden = true;
    $('frontmatterCard').hidden = true;
    $('docName').textContent = 'Markdown Reader';
    $('docMeta').textContent = '';
    saveBtn.disabled = true;
    saveBtn.style.opacity = '0.4';
    renderOutline([]);
    return;
  }

  welcome.hidden = true;
  article.hidden = false;
  saveBtn.disabled = false;
  saveBtn.style.opacity = '1';

  const result = renderMarkdown(state.source, {
    breaks: state.prefs.breaks,
    typographer: true,
  });

  article.innerHTML = result.html;
  hydrateTables(article);
  hydrateCodeBlocks(article);
  renderFrontmatter(result.frontmatter);
  renderOutline(result.headings);

  const docTitle =
    (result.frontmatter && result.frontmatter.title) ||
    result.headings[0]?.text ||
    state.filename ||
    'Untitled';
  state.docTitle = docTitle;

  $('docName').textContent = state.filename || docTitle;
  document.title = `${docTitle} — Markdown Reader`;
  $('docMeta').textContent = `${result.stats.readingMinutes} min · ${result.stats.words.toLocaleString()} words`;

  renderMermaidDiagrams(article);

  if (!$('findBar').hidden && $('findInput').value.trim()) {
    runFind($('findInput').value);
  }
}

function loadMarkdownContent(text, filename = 'Untitled.md') {
  state.source = text;
  state.filename = filename;
  state.hasDocument = true;
  $('sourceTextarea').value = text;
  renderDocument();
}

function syncPanels() {
  $('outlineSidebar').hidden = !state.outlineOpen || $('outlineList').children.length === 0;
  $('outlineToggleBtn').classList.toggle('is-active', state.outlineOpen);

  $('sourcePane').hidden = !state.sourceOpen;
  $('sourceToggleBtn').classList.toggle('is-active', state.sourceOpen);
}

async function openFileFromPicker() {
  if (typeof window.showOpenFilePicker === 'function') {
    try {
      const [handle] = await window.showOpenFilePicker({
        multiple: false,
        types: [
          {
            description: 'Markdown & Text Files',
            accept: {
              'text/markdown': ['.md', '.markdown', '.mdown', '.mkd', '.mdx'],
              'text/plain': ['.txt'],
            },
          },
        ],
      });
      if (!handle) return;
      const file = await handle.getFile();
      const text = await file.text();
      state.fileHandle = handle;
      state.lastModified = file.lastModified;
      $('watchBtn').hidden = false;
      loadMarkdownContent(text, file.name);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      // Fall through to standard file input if picker is restricted
    }
  }

  $('fileInput').click();
}

async function readRegularFile(file) {
  if (!file) return;
  stopWatching();
  state.fileHandle = null;
  $('watchBtn').hidden = true;
  const text = await file.text();
  loadMarkdownContent(text, file.name);
}

function getSuggestedFilename() {
  const name = (state.filename || '').trim();
  if (/\.(md|markdown|mdown|mkd|mdx|txt)$/i.test(name)) {
    return name;
  }
  const titleSlug = state.docTitle ? slugify(state.docTitle) : '';
  if (titleSlug && titleSlug !== 'untitled' && titleSlug !== 'section') {
    return `${titleSlug}.md`;
  }
  return 'notes.md';
}

function downloadMarkdownBlob(filename) {
  const blob = new Blob([state.source], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Downloaded ${filename}`);
}

async function writeToHandle(handle) {
  const writable = await handle.createWritable();
  await writable.write(state.source);
  await writable.close();
  const file = await handle.getFile();
  state.lastModified = file.lastModified;
  state.filename = file.name;
  $('docName').textContent = file.name;
  showToast(`Saved ${file.name}`);
}

async function saveDocument(saveAs = false) {
  if (!state.hasDocument) return;

  if (!saveAs && state.fileHandle && typeof state.fileHandle.createWritable === 'function') {
    try {
      await writeToHandle(state.fileHandle);
      return;
    } catch {
      // Fall through to Save As / download if write permission was revoked
    }
  }

  const suggestedName = getSuggestedFilename();

  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName,
        types: [
          {
            description: 'Markdown File',
            accept: {
              'text/markdown': ['.md', '.markdown'],
              'text/plain': ['.txt'],
            },
          },
        ],
      });
      if (!handle) return;
      state.fileHandle = handle;
      $('watchBtn').hidden = false;
      await writeToHandle(handle);
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      // Fall through to blob download on file:// or unsupported contexts
    }
  }

  downloadMarkdownBlob(suggestedName);
}

function stopWatching() {
  state.watching = false;
  clearInterval(state.watchTimer);
  state.watchTimer = null;
  $('watchBtn').classList.remove('is-active');
}

function toggleWatching() {
  if (!state.fileHandle) return;
  if (state.watching) {
    stopWatching();
    return;
  }
  state.watching = true;
  $('watchBtn').classList.add('is-active');
  state.watchTimer = setInterval(async () => {
    if (!state.fileHandle) {
      stopWatching();
      return;
    }
    try {
      const file = await state.fileHandle.getFile();
      if (file.lastModified !== state.lastModified) {
        state.lastModified = file.lastModified;
        const text = await file.text();
        loadMarkdownContent(text, file.name);
        showToast('Reloaded updated file');
      }
    } catch {
      stopWatching();
    }
  }, 1000);
}

/* ==========================================================================
   In-document Find (skips KaTeX & code copy UI to keep math intact)
   ========================================================================== */

function clearFindMarks() {
  const article = $('markdownBody');
  article.querySelectorAll('mark.find-hit').forEach((mark) => {
    const parent = mark.parentNode;
    if (!parent) return;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
  state.findHits = [];
  state.findIndex = -1;
  $('findCount').textContent = '0 / 0';
}

function runFind(query) {
  clearFindMarks();
  const needle = query.trim().toLowerCase();
  if (!needle) return;

  const article = $('markdownBody');
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest('.katex, .mermaid, .code-header, script, style')) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const matches = [];
  let node;
  while ((node = walker.nextNode())) {
    const text = node.nodeValue;
    const lower = text.toLowerCase();
    let idx = lower.indexOf(needle);
    if (idx !== -1) {
      matches.push(node);
    }
  }

  matches.forEach((textNode) => {
    const text = textNode.nodeValue;
    const lower = text.toLowerCase();
    const frag = document.createDocumentFragment();
    let last = 0;
    let idx = lower.indexOf(needle, last);

    while (idx !== -1) {
      if (idx > last) {
        frag.appendChild(document.createTextNode(text.slice(last, idx)));
      }
      const mark = document.createElement('mark');
      mark.className = 'find-hit';
      mark.textContent = text.slice(idx, idx + needle.length);
      frag.appendChild(mark);
      state.findHits.push(mark);
      last = idx + needle.length;
      idx = lower.indexOf(needle, last);
    }

    if (last < text.length) {
      frag.appendChild(document.createTextNode(text.slice(last)));
    }
    textNode.parentNode.replaceChild(frag, textNode);
  });

  if (state.findHits.length > 0) {
    stepFind(1);
  }
}

function stepFind(delta) {
  if (state.findHits.length === 0) {
    $('findCount').textContent = '0 / 0';
    return;
  }
  if (state.findIndex >= 0 && state.findHits[state.findIndex]) {
    state.findHits[state.findIndex].classList.remove('is-current');
  }
  state.findIndex =
    (state.findIndex + delta + state.findHits.length) % state.findHits.length;
  const current = state.findHits[state.findIndex];
  current.classList.add('is-current');
  current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('findCount').textContent = `${state.findIndex + 1} / ${state.findHits.length}`;
}

function openFindBar() {
  if (!state.hasDocument) return;
  $('findBar').hidden = false;
  $('findInput').focus();
  $('findInput').select();
}

function closeFindBar() {
  $('findBar').hidden = true;
  clearFindMarks();
}

/* ==========================================================================
   Active Outline Tracking on Scroll
   ========================================================================== */

function updateActiveOutlineOnScroll() {
  const links = Array.from(document.querySelectorAll('.outline-link'));
  if (links.length === 0) return;

  let activeId = links[0].dataset.targetId;
  for (const link of links) {
    const el = document.getElementById(link.dataset.targetId);
    if (el && el.getBoundingClientRect().top <= 104) {
      activeId = link.dataset.targetId;
    }
  }

  links.forEach((link) => {
    link.classList.toggle('is-active', link.dataset.targetId === activeId);
  });
}

/* ==========================================================================
   Event Wiring
   ========================================================================== */

function init() {
  applyPrefs();
  renderDocument();

  // Welcome & Open buttons
  $('openFileBtn').addEventListener('click', openFileFromPicker);
  $('welcomeOpenBtn').addEventListener('click', openFileFromPicker);
  $('welcomeSampleBtn').addEventListener('click', () => {
    stopWatching();
    state.fileHandle = null;
    $('watchBtn').hidden = true;
    loadMarkdownContent(SAMPLE_MARKDOWN, 'showcase.md');
  });
  $('welcomeSourceBtn').addEventListener('click', () => {
    if (!state.hasDocument) {
      loadMarkdownContent('# Untitled\n\nStart typing or paste Markdown here...', 'notes.md');
    }
    state.sourceOpen = true;
    syncPanels();
    $('sourceTextarea').focus();
  });

  $('fileInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) readRegularFile(file);
    e.target.value = '';
  });

  $('watchBtn').addEventListener('click', toggleWatching);

  // Outline toggle
  $('outlineToggleBtn').addEventListener('click', () => {
    state.outlineOpen = !state.outlineOpen;
    syncPanels();
  });

  // Source live-edit toggle
  $('sourceToggleBtn').addEventListener('click', () => {
    if (!state.hasDocument) {
      loadMarkdownContent('# Untitled\n\nStart typing or paste Markdown here...', 'notes.md');
    }
    state.sourceOpen = !state.sourceOpen;
    syncPanels();
    if (state.sourceOpen) $('sourceTextarea').focus();
  });

  // Save / Download
  $('saveFileBtn').addEventListener('click', (e) => {
    saveDocument(e.shiftKey);
  });

  let sourceDebounce = null;
  $('sourceTextarea').addEventListener('input', (e) => {
    state.source = e.target.value;
    state.hasDocument = true;
    clearTimeout(sourceDebounce);
    sourceDebounce = setTimeout(() => {
      renderDocument();
    }, 120);
  });

  // Find bar
  $('findBtn').addEventListener('click', openFindBar);
  $('findCloseBtn').addEventListener('click', closeFindBar);
  $('findNextBtn').addEventListener('click', () => stepFind(1));
  $('findPrevBtn').addEventListener('click', () => stepFind(-1));
  $('findInput').addEventListener('input', (e) => runFind(e.target.value));
  $('findInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      stepFind(e.shiftKey ? -1 : 1);
    } else if (e.key === 'Escape') {
      closeFindBar();
    }
  });

  // Preferences Popover
  $('prefsBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    state.prefsOpen = !state.prefsOpen;
    $('prefsPopover').hidden = !state.prefsOpen;
    $('prefsBtn').classList.toggle('is-active', state.prefsOpen);
  });

  document.addEventListener('click', (e) => {
    if (
      state.prefsOpen &&
      !$('prefsPopover').contains(e.target) &&
      !$('prefsBtn').contains(e.target)
    ) {
      state.prefsOpen = false;
      $('prefsPopover').hidden = true;
      $('prefsBtn').classList.remove('is-active');
    }
  });

  document.querySelectorAll('[data-pref-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.prefs.theme = btn.dataset.prefTheme;
      savePrefs();
      applyPrefs();
      if (state.hasDocument) renderMermaidDiagrams($('markdownBody'));
    });
  });

  document.querySelectorAll('[data-pref-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.prefs.font = btn.dataset.prefFont;
      savePrefs();
      applyPrefs();
    });
  });

  $('widthDecBtn').addEventListener('click', () => stepPageWidth(-WIDTH_STEP));
  $('widthIncBtn').addEventListener('click', () => stepPageWidth(WIDTH_STEP));

  $('widthSlider').addEventListener('input', (e) => {
    state.prefs.fullWidth = false;
    state.prefs.width = clampWidth(e.target.value);
    savePrefs();
    applyPrefs();
  });

  $('widthFullBtn').addEventListener('click', () => {
    state.prefs.fullWidth = !state.prefs.fullWidth;
    savePrefs();
    applyPrefs();
  });

  $('fontDecBtn').addEventListener('click', () => {
    state.prefs.size = Math.max(13, state.prefs.size - 1);
    savePrefs();
    applyPrefs();
  });

  $('fontIncBtn').addEventListener('click', () => {
    state.prefs.size = Math.min(24, state.prefs.size + 1);
    savePrefs();
    applyPrefs();
  });

  $('hardBreaksToggle').addEventListener('change', (e) => {
    state.prefs.breaks = e.target.checked;
    savePrefs();
    if (state.hasDocument) renderDocument();
  });

  // Print
  $('printBtn').addEventListener('click', () => window.print());

  // Wikilinks click handling
  $('markdownBody').addEventListener('click', (e) => {
    const link = e.target.closest('a.wikilink');
    if (!link) return;
    if (link.classList.contains('wikilink-local')) {
      return; // Normal #slug navigation
    }
    e.preventDefault();
    const target = link.dataset.wikilink || link.textContent;
    showToast(`Wikilink: "${target}" — drop ${target}.md to open`);
  });

  // Drag & Drop anywhere
  let dragDepth = 0;
  window.addEventListener('dragenter', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      dragDepth++;
      $('dropOverlay').hidden = false;
    }
  });

  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      e.preventDefault();
    }
  });

  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) $('dropOverlay').hidden = true;
  });

  window.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    $('dropOverlay').hidden = true;
    const file = e.dataTransfer?.files?.[0];
    if (file) readRegularFile(file);
  });

  // Paste Markdown anywhere outside editable fields
  window.addEventListener('paste', (e) => {
    const active = document.activeElement;
    if (active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT')) {
      return;
    }
    const text = e.clipboardData?.getData('text/plain');
    if (text && text.trim()) {
      stopWatching();
      state.fileHandle = null;
      $('watchBtn').hidden = true;
      loadMarkdownContent(text, 'Pasted Markdown');
      showToast('Rendered pasted Markdown');
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const inInput =
      document.activeElement &&
      (document.activeElement.tagName === 'TEXTAREA' ||
        document.activeElement.tagName === 'INPUT');

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      openFileFromPicker();
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveDocument(e.shiftKey);
      return;
    }

    if (e.key === 'Escape') {
      if (!$('findBar').hidden) closeFindBar();
      if (state.prefsOpen) {
        state.prefsOpen = false;
        $('prefsPopover').hidden = true;
        $('prefsBtn').classList.remove('is-active');
      }
      return;
    }

    if (inInput) return;

    if (e.key === '/') {
      e.preventDefault();
      openFindBar();
    } else if (e.key === 't') {
      const order = ['light', 'sepia', 'dark'];
      const next = order[(order.indexOf(state.prefs.theme) + 1) % order.length];
      state.prefs.theme = next;
      savePrefs();
      applyPrefs();
      if (state.hasDocument) renderMermaidDiagrams($('markdownBody'));
    } else if (e.key === 'e') {
      $('sourceToggleBtn').click();
    } else if (e.key === '[') {
      stepPageWidth(-WIDTH_STEP, true);
    } else if (e.key === ']') {
      stepPageWidth(WIDTH_STEP, true);
    } else if (e.key === '\\' || e.key === 'm') {
      if (state.hasDocument && $('outlineList').children.length > 0) {
        state.outlineOpen = !state.outlineOpen;
        syncPanels();
      }
    }
  });

  window.addEventListener('scroll', updateActiveOutlineOnScroll, { passive: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
