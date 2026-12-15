const fs=require('fs'),G=process.env.G+'/dist/',read=f=>fs.readFileSync(f,'utf8').trim(),lines=f=>read(f).split('\n').map(r=>r.trim().split(/\s+/))
const qc=require(G+'rna/worker.js')(read('counts.tsv'),read('samples.tsv'),'Grain','Grass')
console.log(qc)
const bed=fs.readFileSync('bov.bed'),bim=lines('bov.bim'),cowMat=lines('matrix.tsv'),names=cowMat.shift(),nCow=cowMat.length
let hweMap=new Map(lines('cmp.hwe').filter(t=>t[2]=='ALL').map(t=>[t[1],t])),freqMap=new Map(lines('cmp.frq').slice(1).map(t=>[t[1],t]))
eval(['math','bench','io','advanced'].map(k=>read(G+k+'.js')).join('\n')+'\n'+`
const observed=[['marker','metric','GenomeLab','reference','error','tolerance','pass']]
let mismatch=0
for(let j=0;j<bim.length;j+=70){
let block=bim.slice(j,j+70),stride=nCow/4
let mat=decodeBed(Buffer.concat([bed.subarray(0,3),bed.subarray(3+j*stride,3+(j+block.length)*stride)]),nCow,block.length),out=new Map(analyze(bench[0],mat).o)
let rows2=mat.split('\u005cn').map(r=>r.split(','))
block.forEach((b,i)=>{
let id=b[1],h=hweMap.get(id),col=names.indexOf(id),prefix='SNP '+(i+1)+' · '
if(col<0)throw Error(id)
let d=cowMat.map(r=>r[col]);d.forEach((v,k)=>{if(rows2[k][i]!==String(v==='.'?v:b[5]==='C'?+v:2-v))mismatch++})
let cmp=(key,value,num,tol=5.01e-5)=>observed.push([id,key,value,+num,Math.abs(value-num),tol,Math.abs(value-num)<=tol])
cmp('MAF',out.get(prefix+'MAF'),freqMap.get(id)[4]);cmp('Ho',out.get(prefix+'Ho'),h[6]);cmp('He',out.get(prefix+'He'),h[7]);cmp('HWE',exactHW(...h[5].split('/').map(Number)),h[8]);cmp('call_pct',out.get(prefix+'call (%)'),100*d.filter(x=>x!=='.').length/nCow,1e-10)
})
}
console.log('mismatch',mismatch,'failed',observed.slice(1).filter(t=>!t[6]).length)
fs.writeFileSync('results/genotypes.tsv',observed.map(r=>r.join('\\t')).join('\\n')+'\\n')
`)
