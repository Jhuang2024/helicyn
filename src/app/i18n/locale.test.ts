import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  window.localStorage.removeItem('helicyn-language');
  window.history.replaceState(null, '', '/');
  vi.resetModules();
});

describe('site locale', () => {
  it('defaults to original English without rewriting UI values', async () => {
    const { locale, translate, localizeHtml } = await import('./locale');
    expect(locale).toBe('en');
    expect(translate('Sign in')).toBe('Sign in');
    expect(localizeHtml('<p>Sign in</p>')).toBe('<p>Sign in</p>');
  });
  it('loads Simplified Chinese, preserves data and localizes template variables', async () => {
    window.history.replaceState(null, '', '/?lang=zh-CN');
    vi.resetModules();
    const { locale, initializeLocale, translate, localizeHtml } = await import('./locale');
    await initializeLocale();
    expect(locale).toBe('zh-CN');
    expect(window.localStorage.getItem('helicyn-language')).toBe('zh-CN');
    expect(translate('Sign in')).toBe('登录');
    expect(translate('Build 1.5.2')).toBe('构建版本 1.5.2');
    expect(translate('Axiom 1.5')).toBe('Axiom 1.5');
    expect(translate(94.5)).toBe(94.5);
    const original = { label: 'Sign in' };
    expect(translate(original)).toBe(original);
    const fragment = localizeHtml('<select><option>All</option></select><span class="patchtag">Research</span><a href="/login" aria-label="Sign in">Sign in</a><code>Sign in</code>');
    const doc = new DOMParser().parseFromString(fragment, 'text/html');
    expect(doc.querySelector('option')?.value).toBe('All');
    expect(doc.querySelector('option')?.textContent).toBe('全部');
    expect(doc.querySelector('.patchtag')?.getAttribute('data-original-label')).toBe('Research');
    expect(doc.querySelector('a')?.getAttribute('href')).toBe('/login');
    expect(doc.querySelector('a')?.textContent).toBe('登录');
    expect(doc.querySelector('code')?.textContent).toBe('Sign in');
  });
});
