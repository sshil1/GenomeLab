function readQC(text,meta,baseline,comparison){
const requireValue=(c,m)=>{if(!c)throw Error(m)}
let parts=s=>s.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()),data=parts(text),info=parts(meta)
let header=data.shift()?.split('\t'),fields=info.shift()?.split('\t')
requireValue(header?.[0]==='gene'&&fields?.slice(0,2).join(',')==='sample,condition','Use the TSV headers in the example files.')
let names=header.slice(1),n=names.length
requireValue(n>=4&&n<=500&&new Set(names).size===n&&data.length>0&&data.length<=200000&&data.length*n<=5000000,'Use 4–500 unique samples, up to 200,000 genes and 5 million counts.')
requireValue(info.length===n&&baseline&&comparison&&baseline!==comparison,'Check metadata size and choose two different groups.')
requireValue(['sample,condition','sample,condition,subject','sample,condition,batch','sample,condition,subject,batch','sample,condition,batch,subject'].includes(fields.join(',')),'Optional columns are subject and batch.')
let map=new Map(),valid=x=>/^[a-zA-Z0-9_][a-zA-Z0-9_.:-]*$/.test(x)&&x!=='NA'
for(let x of info){let r=x.split('\t');requireValue(r.length===fields.length&&r.every(valid)&&[baseline,comparison].includes(r[1])&&!map.has(r[0]),'Check IDs, missing metadata, duplicate samples and condition labels.');map.set(r[0],r)}
requireValue(names.every(x=>map.has(x)),'Sample names do not match metadata.')
let sizes=[baseline,comparison].map(g=>names.filter(x=>map.get(x)[1]===g).length)
requireValue(Math.min(...sizes)>=2,'At least two biological replicates per group are required.')
if(fields.includes('subject')){
let s=new Map()
for(let row of map.values()){let k=row[fields.indexOf('subject')];if(!s.has(k))s.set(k,[]);s.get(k).push(row[1])}
requireValue([...s.values()].every(x=>x.length===2&&new Set(x).size===2),'Use exactly one sample per condition per subject.')
}
// Treatment contrasts, one intercept. Retain the R model-matrix check as well.
const columns=[Array(n).fill(1)]
for(const key of ['subject','batch','condition'].filter(k=>fields.includes(k))){
 const values=names.map(id=>map.get(id)[fields.indexOf(key)])
 const levels=[...new Set(values)]
 requireValue(levels.length>1,'Remove constant '+key+' from the sample sheet.')
 for(const level of levels.slice(1)) columns.push(values.map(v=>Number(v===level)))
}
requireValue(columns.length<n,'No residual degrees of freedom. Simplify the design or add biological replicates.')
const pivots=[]
for(const col of columns){
 for(const [i,row] of pivots){
  const factor=col[i]
  if(factor)for(let j=0;j<n;j++)col[j]-=factor*row[j]
 }
 let i=0
 for(let j=1;j<n;j++)if(Math.abs(col[j])>Math.abs(col[i]))i=j
 requireValue(Math.abs(col[i])>1e-9,'Confounded design. Check condition, subject and batch before export.')
 const value=col[i]
 pivots.push([i,col.map(x=>x/value)])
}
let totals=names.map(()=>0),detected=totals.slice(),seen=new Set(),kept=0,sparse=0
for(let i=0;i<data.length;i++){
let r=data[i].split('\t'),g=r[0];requireValue(r.length===n+1&&valid(g)&&!seen.has(g),'Check gene identifier, duplicates and width on row '+(i+2))
seen.add(g);let count=0
for(let j=0;j<n;j++){let v=r[j+1];requireValue(/^\d+$/.test(v)&&+v<=2147483647,'Require raw nonnegative integers. Check row '+(i+2));count+=+v;totals[j]+=+v;if(+v)detected[j]++}
if(count>=10){kept++;if(r.slice(1).filter(x=>+x>0).length===1)sparse++}
}
requireValue(kept>0&&Math.min(...totals)>0,'Empty library or no genes with at least ten counts in total.')
return {residualDF:n-columns.length,genes:data.length,sparse,kept,sizes,names,totals,detected,groups:names.map(x=>map.get(x)[1]),design:'~ '+[...['subject','batch'].filter(x=>fields.includes(x)),'condition'].join(' + ')}
}
if(typeof self!=='undefined')self.onmessage=e=>{try{self.postMessage(readQC(...e.data))}catch(x){self.postMessage({error:x.message})}}
if(typeof module!=='undefined')module.exports=readQC
