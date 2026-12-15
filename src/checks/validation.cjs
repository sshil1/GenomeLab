// Node 24. Run from repository root. Optional arguments are archived DESeq2 tables.
const assert=require('node:assert/strict'),fs=require('node:fs')
const qc=require('../dist/rna/worker.js'),scan=require('../dist/genotype-worker.js')
const data='gene\ta\tb\tc\td\ng\t2\t3\t4\t5'
const meta='sample\tcondition\tbatch\na\tA\t1\nb\tA\t1\nc\tB\t2\nd\tB\t2'
const good=meta.replace('b\tA\t1','b\tA\t2').replace('c\tB\t2','c\tB\t1')
const paired=good.replace('batch','subject')
const run=m=>qc(data,m,'A','B')
assert.throws(()=>run(meta),/Confounded/)
assert.throws(()=>run(meta.replaceAll('2','1')),/constant/)
assert.throws(()=>run(meta.replace('batch','subject')),/exactly one/)
assert.throws(()=>run(good.replace('d\tB\t2','d\tB\t3')),/degrees/)
assert.equal(run(good).residualDF,1)
assert.equal(run(paired).residualDF,1)
for(const x of [data.replace('a','c'),data.replace('2','0.5'),data.replace('2','-1'),data+'\ng\t1\t2\t3\t4'])assert.throws(()=>qc(x,good,'A','B'))
const fam='1 a 0 0 1 1\n1 b 0 0 1 1\n1 c 0 0 1 1\n1 d 0 0 1 1'
const trio=(bim='1 id 0 1 A C',prior=null,people=fam,bed=[108,27,1,248])=>
 scan([Buffer.from(bed),bim,people].map((x,i)=>new File([x],'p.'+['bed','bim','fam'][i])),95,.05,()=>{},prior)
async function genotype(){
 for(const bad of ['X id 0 1 A C','30 id 0 1 A C','1 id 0 invalid A C','1 id 0 1 A A','1 id 0 1 A 0','1 id 0 0 A G'])await assert.rejects(trio(bad),/BIM row/)
 await assert.rejects(trio(undefined,null,fam,[1,2,3,4]),/SNP-major/)
 await assert.rejects(trio(undefined,null,fam.replace('1 b','1 a')),/Duplicated/)
 const z=await trio()
 assert.equal(+z.variants.split('\n')[1].split('\t')[7],.625)
 assert.deepEqual(await trio(undefined,z.manifest),z)
 await assert.rejects(trio(undefined,z.manifest,fam.split('\n').reverse().join('\n')),/FAM checksum/)
 await assert.rejects(trio('1 id 0 1 C A',z.manifest),/BIM checksum/)
 await assert.rejects(trio(undefined,z.manifest,fam,[108,27,1,85]),/BED checksum/)
 assert.match((await trio(undefined,null,fam,[108,27,1,85])).variants,/No calls/)
 console.log('Design, counts, marker validation and trio integrity passed')
}
async function exportsTest(){
 const JSZip=require('../dist/jszip.js'),read=k=>fs.readFileSync('dist/'+k+'.js','utf8')
 const s=read('pipelines'),io=read('io'),el={},$=k=>el[k]??={},esc=String,infoTable=()=>'',draftText=r=>r.edits,files={},save=(n,v)=>files[n]=v
 const review=eval(read('math')+'\n'+io.slice(io.indexOf('async function wordBlob'),io.indexOf('async function word('))+'\n'+s.slice(s.indexOf('function parseDE'),s.indexOf('async function primerPage'))+'\nreviewDE')
 const cases=[['dist/rna/deseq2.tsv',87,80]]
 if(process.argv.length>2)cases.push([process.argv[2],247,247],[process.argv[3],7685,1646])
 for(const [name,p,h] of cases){
  $('#fold').value='1';$('#fdr').value='.05'
  review({},fs.readFileSync(name,'utf8'),'Test')
  $('#primaryHits').onclick();$('#hit').onclick();await $('#summary').onclick()
  assert.equal(files['adjusted-only.tsv'].split('\n').length,p+1)
  assert.equal(files['hits.tsv'].split('\n').length,h+1)
  const zip=await JSZip.loadAsync(await files['GenomeLab-study.docx'].arrayBuffer())
  const xml=await zip.file('word/document.xml').async('string')
  assert(xml.includes(p+' pass adjusted')&&xml.includes(h+' also pass'))
  $('#fold').value='0';$('#fold').oninput();$('#hit').onclick()
  assert.equal(files['hits.tsv'].split('\n').length,p+1)
  console.log(name,'TSV and Word',p,h,'zero threshold',p)
 }
}
genotype().then(exportsTest).catch(e=>{console.error(e);process.exitCode=1})
