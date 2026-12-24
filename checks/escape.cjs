// Regression test: report() must HTML-escape result labels, string values and the source note.
// Run from the repository root: node checks/escape.cjs
const fs=require('fs'),assert=require('assert')
const app=fs.readFileSync('dist/app.js','utf8')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt=x=>typeof x==='number'?String(+x.toPrecision(7)):x
const src=app.slice(app.indexOf('function report('),app.indexOf('function download('))
const methodsText=()=>'m',summary=()=>'s',ref=()=>'',draftText=()=>['a','b','c','d']
const report=new Function('esc','fmt','methodsText','summary','ref','draftText',src+';return report')(esc,fmt,methodsText,summary,ref,draftText)
const P='<img src=x onerror=alert(1)>'
for(const full of [false,true]){
  const html=report({t:{name:'T',fields:'f'},o:[[P,P],['k',3]],input:P,source:P,when:P},full)
  assert(!html.includes(P),'unescaped payload in report(full='+full+')')
  assert(html.includes('&lt;img'),'payload not shown as text (full='+full+')')
}
console.log('report() escapes labels, string values, source and date')
