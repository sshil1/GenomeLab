const fs=require('fs'),mlMatrix=require('../dist/matrix.js')
const dir=process.argv[2]||'/tmp/glcompare'
const data=k=>fs.readFileSync(dir+'/'+k,'utf8').trim().split('\n').slice(1).map(s=>s.trim().split(/\s+/))
eval(['math','bench','io','advanced'].map(k=>fs.readFileSync('dist/'+k+'.js','utf8')).join('\n')+`
let tests=[]
function compareOutput(t,field,obs,target,ref,tol=1e-8){
let delta=Math.abs(obs-target)
tests.push([t.name,field,obs,+target,ref,tol,delta,delta<=tol?'PASS':'CHECK'])
}
for(let [i,value] of data('reference.tsv')){
let t=+i<30?tools[i]:bench[i-30],o=+i<30?run(t,t.data):advanced(t,t.data).o
compareOutput(t,o[0][0],o[0][1],value,[12,13,14,15,16,17,39,42,43,44].includes(+i)?'R / vegan':'R stats')
}
const mat=decodeBed(fs.readFileSync(dir+'/cohort.bed'),96,3),qc=analyze(bench[0],mat).o
data('qc.hwe').filter(r=>r[2]==='ALL').forEach((r,i)=>{
compareOutput(bench[6],r[1]+' exact P',exactHW(...r[5].split('/').map(Number)),r[8],'PLINK 1.9',5.01e-5)
for(let [label,v] of [['Ho',r[6]],['He',r[7]],['MAF',data('qc.frq')[i][4]]])compareOutput(bench[0],r[1]+' '+label,qc.find(z=>z[0]==='SNP '+(i+1)+' · '+label)[1],v,'PLINK 1.9',5.01e-5)
})
console.log(tests.length,tests.filter(x=>x.at(-1)!=='PASS'))
if(tests.length!==32||tests.some(row=>row.at(-1)!=="PASS"))throw Error("Reference comparison failed")
fs.writeFileSync('dist/evidence/comparison.tsv',[['Analysis','Output','GenomeLab','Reference','Engine','Tolerance','Absolute error','Result'],...tests].map(x=>x.join('\\t')).join('\\n'))
`)
