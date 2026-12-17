const fs=require('fs'),assert=require('assert/strict'),s=fs.readFileSync(__dirname+'/dist/index.html','utf8')
const {scoreRecords,wilson}=Function(s.slice(s.indexOf('function codedRows'),s.indexOf('function initEvaluation'))+';return {scoreRecords,wilson}')()
const h='case_id,total,conflict\n',a=h+'C01-P001,10,0\nC01-P002,12,1\nC02-P001,NA,NA\nC02-P002,5,1',b=h+'C01-P001,10,0\nC01-P002,16,1'
let r=scoreRecords(a,[b]),v=r.summary.get('All')
assert.deepEqual(v,{cases:4,eligible:3,hits:1,missing:1,unresolved:1,pos:2,neg:1,tp:1,tn:1,absent:2})
assert.equal(wilson(1,1),'20.7% – 100.0%')
assert.equal(wilson(0,0),'Unavailable')
for(let t of [[b,b],[h+'C03-P001,1,0'],[h+'C01-P001,0,1'],[h+'C01-P001,2,0,private'],[h+'filename,2,1'],[h+'C01-P001,1,=2']])assert.throws(()=>scoreRecords(a,t))
console.log('Multicentre checks passed')
