import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('mermaid', () => ({
  default: {
    initialize: vi.fn(),
    run: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('Reader UI integration', () => {
  beforeEach(async () => {
    vi.resetModules();
    localStorage.clear();
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
    document.documentElement.innerHTML = html;
    Element.prototype.scrollIntoView = vi.fn();
    await import('../src/app.js');
    document.dispatchEvent(new Event('DOMContentLoaded'));
  });

  it('starts on welcome screen and loads showcase on click', () => {
    const welcome = document.getElementById('welcomeCard');
    const article = document.getElementById('markdownBody');
    expect(welcome.hidden).toBe(false);
    expect(article.hidden).toBe(true);

    document.getElementById('welcomeSampleBtn').click();

    expect(welcome.hidden).toBe(true);
    expect(article.hidden).toBe(false);
    expect(article.querySelector('.katex')).not.toBeNull();
    expect(document.getElementById('frontmatterCard').hidden).toBe(false);
    expect(document.getElementById('outlineList').children.length).toBeGreaterThan(3);
  });

  it('switches themes and persists reading preferences', () => {
    document.querySelector('[data-pref-theme="dark"]').click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    document.getElementById('fontIncBtn').click();
    expect(document.getElementById('fontSizeValue').textContent).toBe('18px');

    const saved = JSON.parse(localStorage.getItem('minimalist-md-reader-prefs-v1'));
    expect(saved.theme).toBe('dark');
    expect(saved.size).toBe(18);
  });

  it('supports in-document find highlighting', () => {
    document.getElementById('welcomeSampleBtn').click();
    document.getElementById('findBtn').click();
    const input = document.getElementById('findInput');
    input.value = 'CommonMark';
    input.dispatchEvent(new Event('input'));

    expect(document.querySelectorAll('mark.find-hit').length).toBeGreaterThan(0);
    expect(document.getElementById('findCount').textContent).toMatch(/^1 \/ \d+$/);

    document.getElementById('findCloseBtn').click();
    expect(document.querySelectorAll('mark.find-hit').length).toBe(0);
  });

  it('downloads markdown when Save is clicked on pasted or edited content', () => {
    const saveBtn = document.getElementById('saveFileBtn');
    expect(saveBtn.disabled).toBe(true);

    document.getElementById('welcomeSourceBtn').click();
    expect(saveBtn.disabled).toBe(false);

    const textarea = document.getElementById('sourceTextarea');
    textarea.value = '# My Draft\n\nHello world.';
    textarea.dispatchEvent(new Event('input'));

    const createObjectURL = vi.fn(() => 'blob:mock-url');
    const revokeObjectURL = vi.fn();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    saveBtn.click();

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(document.getElementById('toast').textContent).toBe('Downloaded notes.md');

    clickSpy.mockRestore();
  });

  it('increases, decreases, slides, and toggles full page width', () => {
    const valEl = document.getElementById('pageWidthValue');
    const slider = document.getElementById('widthSlider');
    const incBtn = document.getElementById('widthIncBtn');
    const decBtn = document.getElementById('widthDecBtn');
    const fullBtn = document.getElementById('widthFullBtn');

    expect(valEl.textContent).toBe('760px');
    expect(document.documentElement.style.getPropertyValue('--reader-measure')).toBe('760px');

    incBtn.click();
    expect(valEl.textContent).toBe('820px');
    expect(document.documentElement.style.getPropertyValue('--reader-measure')).toBe('820px');

    decBtn.click();
    decBtn.click();
    expect(valEl.textContent).toBe('700px');

    slider.value = '1040';
    slider.dispatchEvent(new Event('input'));
    expect(valEl.textContent).toBe('1040px');
    expect(document.documentElement.style.getPropertyValue('--reader-measure')).toBe('1040px');

    fullBtn.click();
    expect(valEl.textContent).toBe('Full');
    expect(document.documentElement.style.getPropertyValue('--reader-measure')).toBe('100%');
    expect(incBtn.disabled).toBe(true);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: '[' }));
    expect(valEl.textContent).toBe('1600px');
    expect(document.documentElement.style.getPropertyValue('--reader-measure')).toBe('1600px');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: ']' }));
    expect(valEl.textContent).toBe('Full');

    const saved = JSON.parse(localStorage.getItem('minimalist-md-reader-prefs-v1'));
    expect(saved.fullWidth).toBe(true);
    expect(saved.width).toBe(1600);
  });
});
