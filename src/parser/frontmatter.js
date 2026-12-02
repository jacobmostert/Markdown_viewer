import { load as parseYaml } from 'js-yaml';

/**
 * Extracts YAML frontmatter (`--- ... ---`) at the very start of a document.
 * Returns { frontmatter: object|null, rawFrontmatter: string|null, body: string }.
 */
export function extractFrontmatter(markdown) {
  if (typeof markdown !== 'string') {
    return { frontmatter: null, rawFrontmatter: null, body: '' };
  }

  // Strip UTF-8 BOM if present and normalize CRLF -> LF
  const normalized = markdown.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);

  if (!match) {
    return { frontmatter: null, rawFrontmatter: null, body: normalized };
  }

  const rawFrontmatter = match[1];
  const body = normalized.slice(match[0].length);

  try {
    const parsed = parseYaml(rawFrontmatter);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { frontmatter: parsed, rawFrontmatter, body };
    }
    return { frontmatter: null, rawFrontmatter, body: normalized };
  } catch {
    // If YAML fails to parse, leave document untouched so --- renders normally
    return { frontmatter: null, rawFrontmatter: null, body: normalized };
  }
}
