import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { JSDOM } from 'jsdom';
import { jsxText } from './localization-source.mjs';

const out=new Set(), templates=new Set();
const normalize=s=>s.replace(/\s+/g,' ').trim();
const valid=s=> /[A-Za-z]{2}/.test(s)&&s.length<=14000&&!/^https?:|^mailto:|^data:image|^[./][\w./?%#-]+$|^[\w._-]+\.(?:png|svg|webp|jpg|jpeg|json|pdf|html|tsx?|css|mjs)$/.test(s)
 && !/^#|^--|^\.[\w]/.test(s) && !/^#[\da-f]{3,8}$/i.test(s) && !/^\w+:\/\//.test(s) && !/^\s*<\w/.test(s) && !/^[a-z]+(?:-[a-z]+){2,}$/.test(s)
 && !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_]+\.[A-Za-z0-9_.-]+$/.test(s) && !/^@\//.test(s) && !/^[\w-]+\(.*\)$/.test(s) && !/^\([a-z-]+:\s/.test(s) && !/^[a-z][A-Za-z0-9]*[A-Z][A-Za-z0-9]*$/.test(s) && !/^[a-z][\w-]*__[\w-]+$/.test(s);
const add=(s)=>{s=normalize(s);if(valid(s))out.add(s);};
function visitFile(file){
 const source=fs.readFileSync(file,'utf8'), sf=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,file.endsWith('.tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS);
 function visit(n){
  if(ts.isJsxText(n))add(jsxText(n.getFullText(sf)));
  if(ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n)){
    const p=n.parent;
    if(!ts.isImportDeclaration(p)&&!ts.isExportDeclaration(p)&&!ts.isImportTypeNode(p)&&!ts.isLiteralTypeNode(p)&&!ts.isExternalModuleReference(p))add(n.text);
  }
  if(ts.isTemplateExpression(n)){
    let value=n.head.text;
    n.templateSpans.forEach((part,i)=>{value+='__VAR_'+i+'__'+part.literal.text;});
    if(value.replace(/__VAR_\d+__/g,'').match(/[A-Za-z]{2,}/)&&!value.includes('<')&&valid(normalize(value))&&(value.includes(' ')||/[A-Z]{2}/.test(value))) {
      add(value);templates.add(normalize(value));
      // Include individual surrounding literal fragments used in JSX.
      add(n.head.text); n.templateSpans.forEach(s=>add(s.literal.text));
    }
  }
  ts.forEachChild(n,visit);
 }
 visit(sf);
}
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){let p=path.join(dir,entry.name); if(entry.isDirectory()&&!['assets','tests','styles','i18n'].includes(entry.name))walk(p);else if(entry.isFile()&&/\.tsx?$/.test(p)&&!/(?:\.test\.|\.spec\.|vite-env)/.test(p))visitFile(p);}}
walk('src');
for(const file of ['index','research','partners','terms','patch-notes']){
 const doc=new JSDOM(fs.readFileSync('legacy/'+file+'.html','utf8')).window.document;
 const main=doc.querySelector('main'); if(!main)continue;
 const w=doc.createTreeWalker(main,4);while(w.nextNode()){let n=w.currentNode;if(n.parentElement?.closest('script,style,code,pre'))continue;add(n.nodeValue??'');}
 for(const el of main.querySelectorAll('*'))for(const a of ['title','aria-label','aria-description','placeholder','alt','data-chapter','data-tooltip','data-label'])if(el.hasAttribute(a))add(el.getAttribute(a));
}
for(const v of ['Switch language','Chinese','English','Page chapters','Back to top','Chinese edition','English edition','Download Chinese PDF','Download English PDF','Loading report…','Report unavailable'])add(v);
// Output outside repository during localization generation.
fs.writeFileSync(process.argv[2]??'../translation/site-strings.json',JSON.stringify([...out].sort(),null,2));
fs.writeFileSync(process.argv[3]??'../translation/site-templates.json',JSON.stringify([...templates].sort(),null,2));
console.log(out.size,'source strings,',templates.size,'template patterns');
