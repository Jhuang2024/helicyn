import { useSyncExternalStore } from 'react';

export type Locale = 'en' | 'zh-CN';
const STORAGE_KEY = 'helicyn-language';
let dictionary: Record<string,string> = {};
let compiled: ReturnType<typeof compileTemplates> = [];
function readLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  const param = new URLSearchParams(window.location.search).get('lang');
  if (param === 'zh-CN' || param === 'zh' || param === 'en') {
    const lang = param === 'en' ? 'en' : 'zh-CN';
    try { window.localStorage.setItem(STORAGE_KEY,lang); } catch { /* unavailable */ }
    return lang;
  }
  try { return window.localStorage.getItem(STORAGE_KEY) === 'zh-CN' ? 'zh-CN' : 'en'; }
  catch { return 'en'; }
}
export let locale: Locale = readLocale();
export let isChinese = locale === 'zh-CN';
if (typeof document !== 'undefined') document.documentElement.lang = locale;

const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function getLocale() { return locale; }
export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, getLocale, getLocale);
}

export async function switchLocale(): Promise<void> {
  const next: Locale = isChinese ? 'en' : 'zh-CN';
  // Finish loading translations before changing the visible language.
  if (next === 'zh-CN') await loadChineseDictionary();
  if (next === locale) return;
  const url = new URL(window.location.href);
  url.searchParams.set('lang', next);
  // Preserve the active router entry, including its key, anchor and state.
  // A full navigation would briefly display Netlify's prerendered homepage.
  window.history.replaceState(window.history.state, '', url.href);
  try { window.localStorage.setItem(STORAGE_KEY, next); } catch { /* URL still works */ }
  locale = next;
  isChinese = next === 'zh-CN';
  document.documentElement.lang = next;
  listeners.forEach(listener => listener());
}

const norm = (value: string) => value.replace(/\s+/gu,' ').trim();
const escapeRegex = (value: string) => value.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
const variable = /__VAR_(\d+)__/g;
function compileTemplates(templates: readonly string[]) { return templates.filter(key=>dictionary[key]).map(key=>{
  const ids:number[]=[];
  const chunks=key.split(/(__VAR_\d+__)/g);
  const pattern=chunks.map(chunk=>{
    const m=/^__VAR_(\d+)__$/.exec(chunk);
    if (m) { ids.push(Number(m[1])); return '(.+?)'; }
    return escapeRegex(chunk);
  }).join('');
  return { regex:new RegExp('^'+pattern+'$','u'), ids, translated:dictionary[key]! };
}); }
let loading: Promise<void> | undefined;
/** The default English experience never downloads the Chinese dictionary. */
export function initializeLocale(): Promise<void> {
  return isChinese ? loadChineseDictionary() : Promise.resolve();
}
function loadChineseDictionary(): Promise<void> {
  return loading ??= Promise.all([import('./zh-CN.json'), import('./zh-CN-templates.json')])
    .then(([words, patterns]) => {
      dictionary = words.default;
      compiled = compileTemplates(patterns.default);
    }).catch(error => { loading = undefined; throw error; });
}
/** Pure presentation-layer lookup. Non-text React values pass through unchanged. */
export function translate<T>(value: T): T {
  if (!isChinese || typeof value !== 'string' || !/[A-Za-z]{2}/.test(value)) return value;
  const key=norm(value);
  if (!key) return value;
  let result=Object.prototype.hasOwnProperty.call(dictionary,key)?dictionary[key]:undefined;
  if (result===undefined) for (const {regex,ids,translated} of compiled) {
    const match=regex.exec(key);
    if (!match) continue;
    const args=new Map(ids.map((id,i)=>[id,match[i+1]??'']));
    result=translated.replace(variable,(token,index)=>args.get(Number(index))??token);
    break;
  }
  if (result===undefined) return value;
  const leading=value.match(/^\s*/u)?.[0]??'';
  const trailing=value.match(/\s*$/u)?.[0]??'';
  return (leading+result+trailing) as T;
}

/** Localize trusted, bundled legacy fragments without changing markup or IDs. */
export function localizeHtml(source: string): string {
  if (!isChinese || typeof DOMParser === 'undefined') return source;
  const doc=new DOMParser().parseFromString(source,'text/html');
  // Capture values before translating the visible label.
  for (const el of doc.body.querySelectorAll('option:not([value]),.patchtag')) {
    if (el.tagName==='OPTION') el.setAttribute('value',el.textContent??'');
    if (el.classList.contains('patchtag')) el.setAttribute('data-original-label',el.textContent??'');
  }
  const walker=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node=walker.nextNode())) {
    if (node.parentElement?.closest('script,style,code,pre,[translate=no],.notranslate')) continue;
    if (node.nodeValue) node.nodeValue=translate(node.nodeValue);
  }
  for (const el of doc.body.querySelectorAll('*')) {
    if (el.closest('[translate=no],.notranslate')) continue;
    // Preserve original filter tags, and option values when HTML derives value
    // from visible text. Translation must not alter submission/routing logic.
    for (const name of ['title','aria-label','aria-description','placeholder','alt','data-chapter','data-tooltip']) {
      const value=el.getAttribute(name);
      if (value!==null) el.setAttribute(name,translate(value));
    }
  }
  return doc.body.innerHTML;
}
