import ts from 'typescript';
import type { Plugin } from 'vite';
import { jsxText } from './localization-source.mjs';

/**
 * Treat JSX's displayed strings as translation keys while leaving internal
 * identifiers, routes, form values, API payloads and state untouched.
 * Translation happens before React renders; no DOM replacement/observer is
 * needed for React pages. The English default is still the original string.
 */
const PRESENTATION = new Set([
  'title', 'alt', 'placeholder', 'aria-label', 'aria-description', 'aria-valuetext',
  'ariaLabel', 'label', 'description', 'heading', 'hint', 'tooltip', 'subtitle',
  'caption', 'message', 'emptyText', 'emptyMessage', 'buttonLabel', 'text',
  'labelText', 'summary', 'displayLabel',
]);
const TRANSLATE = '__helicynTranslate';
type Edit = { from: number; to: number; text: string; order: number };
const NO_TEXT_TAGS = new Set(['script', 'style', 'code', 'pre']);

function skipChild(node: ts.Node) {
  const parent = node.parent;
  return ts.isJsxElement(parent)
    && NO_TEXT_TAGS.has(parent.openingElement.tagName.getText());
}
function hasWords(s: string) { return /[A-Za-z]{2}/.test(s); }

export function localizeJsx(): Plugin {
  return {
    name: 'helicyn-localize-jsx',
    enforce: 'pre',
    transform(code, id) {
      // Only our own client JSX; tests and dependency modules remain untouched.
      if (!id.includes('/src/') || !id.endsWith('.tsx') || /\.(test|spec)\.tsx$/.test(id)) return;
      const sf = ts.createSourceFile(id, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const edits: Edit[] = [];
      function replace(from: number, to: number, text: string) { edits.push({from,to,text,order:0}); }
      function wrap(node: ts.Expression) {
        edits.push({from:node.getStart(sf),to:node.getStart(sf),text:TRANSLATE+'((',order:1});
        edits.push({from:node.end,to:node.end,text:'))',order:-1});
      }
      function visit(node: ts.Node) {
        if (ts.isJsxText(node) && !skipChild(node)) {
          const value=jsxText(node.getFullText(sf));
          if (hasWords(value)) replace(node.pos,node.end,'{'+TRANSLATE+'('+JSON.stringify(value)+')}');
        } else if (ts.isJsxAttribute(node) && PRESENTATION.has(node.name.getText(sf))) {
          const init=node.initializer;
          if (init && ts.isStringLiteral(init) && hasWords(init.text)) {
            replace(init.getStart(sf),init.end,'{'+TRANSLATE+'('+JSON.stringify(init.text)+')}');
          } else if (init && ts.isJsxExpression(init) && init.expression) wrap(init.expression);
        } else if (ts.isJsxExpression(node) && node.expression && !node.dotDotDotToken
                   && (ts.isJsxElement(node.parent)||ts.isJsxFragment(node.parent)) && !skipChild(node)) {
          // The translator is identity for React nodes, numbers, arrays, etc.
          // Do not wrap expressions producing elements or iterating children.
          const expr=node.expression;
          if (!ts.isJsxElement(expr)&&!ts.isJsxSelfClosingElement(expr)&&!ts.isJsxFragment(expr)) wrap(expr);
        }
        ts.forEachChild(node,visit);
      }
      visit(sf);
      if (!edits.length) return;
      edits.sort((a,b)=>b.from-a.from || b.to-a.to || a.order-b.order);
      let result=code;
      for (const e of edits) result=result.slice(0,e.from)+e.text+result.slice(e.to);
      // Keep directives such as 'use client' if any; current SPA has none.
      return {code:`import { translate as ${TRANSLATE} } from '@/app/i18n/locale';\n`+result,map:null};
    },
  };
}
