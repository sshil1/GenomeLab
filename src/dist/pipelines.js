const v13={'rna':'RNA-seq','sybr':'SYBR Green','taq':'TaqMan','qc':'Study dashboards','panels':'Figure builder','validation':'Validation & citation'}
let rnaThread
function pipelineMenu(key){return '<div class="tabs nav13">'+Object.entries(v13).map(([k,n])=>'<a class="button '+(k===key?'primary':'')+'" href="#'+k+'">'+n+'</a>').join('')+'</div>'}
async function asset(path,kind='text'){let response=await fetch(path);check(response.ok,'Unable to load '+path+'. Reload to retry.');return response[kind]()}
function screen(key,title,body){page(title,pipelineMenu(key)+body)}
function infoTable(headers,body){return '<div class=scroll><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function zipButton(el,paths,name,additional={}){
el.onclick=async()=>{let old=el.textContent;el.disabled=true;el.textContent='Preparing…'
try{let z=new JSZip()
for(let f of paths)z.file(f.split('/').pop(),await asset(f,'arrayBuffer'))
for(let [k,v] of Object.entries(additional))z.file(k,v)
save(name+'.zip',await z.generateAsync({type:'blob',compression:'DEFLATE'}))}
catch(e){el.after(document.createTextNode(e.message))}finally{el.disabled=false;el.textContent=old}}}
const kit=['analyze.R','reads.sh','reads-template.tsv','README.txt'].map(x=>'rna/'+x)
function beginRNA(){
screen('rna','Bulk RNA-seq','<p>Start with livestock RNA reads or a raw gene count matrix. Check the design here, run differential expression on Linux and return with the results.</p><div class="grid steps"><article class=panel><h3>1 · Reads to counts</h3><p>fastp, STAR, samtools and featureCounts. Use one layout and matching references. For paired subjects or batches use counts-only mode and supply full metadata before fitting.</p><button id=pack class=primary>Download pipeline & demo</button><a href="rna/README.txt" target=_blank>Linux instructions</a></article><article class=panel><h3>2 · Counts to DESeq2</h3><p>Check sample IDs, groups, counts and library sizes. Export a ready-to-run analysis package.</p><button id=demo>Load 600-gene example</button></article><article class=panel><h3>3 · Review results</h3><p>Open a DESeq2 table and explore adjusted p-values, effect sizes and exportable plots.</p><button id=results>Explore example results</button><a href="rna/diagnostics.pdf" target=_blank>Example diagnostic PDF</a></article></div><div class=split><div class=panel><h2>Study design</h2><p>Tab-separated text, up to 50 MB and five million count cells. Metadata starts with sample and condition, optionally subject (paired or matched block ID) and batch.</p><label>Counts · gene then sample IDs<input class=shown id=counts type=file accept=".txt,.tsv"></label><label>Metadata · one row per animal sample<input class=shown id=meta type=file accept=".txt,.tsv"></label><div class=flex><label>Reference<input id=base value=Control></label><label>Comparison<input id=alt value=Heat></label></div><button class="primary wide" id=check>Check counts and design</button><small id=source>No files selected</small><hr><label>Import deseq2.tsv<input class=shown type=file id=de accept=".tsv,.txt"></label></div><div class=panel id=review aria-live=polite><h2>Analysis review</h2><p>Use raw integer counts and independent biological replicates. The browser checks inputs and design rank. R repeats the rank check before fitting.</p><a href="https://bioconductor.org/packages/release/bioc/html/DESeq2.html" target=_blank>DESeq2 documentation</a></div></div>')
let out=$('#review'),form=$('#check'),source=$('#source'),example=false,epoch=0
function reset(){epoch++;rnaThread?.terminate();out.textContent='Inputs changed. Run the check again.'}
function fail(e){out.textContent=e.message}
zipButton($('#pack'),kit.concat(['rna/counts.tsv','rna/samples.tsv']),'GenomeLab-RNAseq')
for(let k of ['#counts','#meta','#base','#alt'])$(k).oninput=()=>{reset();if(['#counts','#meta'].includes(k)){example=false;source.textContent='Local input'}}
$('#demo').onclick=()=>{example=true;$('#counts').value=$('#meta').value='';$('#base').value='Control';$('#alt').value='Heat';source.textContent='Synthetic · 600 genes, 8 samples';form.click()}
form.onclick=async()=>{
 reset();let task=epoch
 try{
 let f=$('#counts').files[0],g=$('#meta').files[0],b=$('#base').value.trim(),c=$('#alt').value.trim()
 check(example||f&&g&&f.size<=5e7&&g.size<=1e6,'Select both TSVs (metadata ≤1 MB) or load the example.')
 out.textContent='Checking counts in a background worker…'
 let [x,y]=await Promise.all(example?[asset('rna/counts.tsv'),asset('rna/samples.tsv')]:[f.text(),g.text()])
 if(task!==epoch||!out.isConnected)return
 let worker=rnaThread=new Worker('rna/worker.js')
 worker.onerror=()=>{out.textContent='Input check failed. Try a smaller file.';worker.terminate()}
 worker.onmessage=e=>{worker.terminate();let z=e.data;if(z.error){out.textContent=z.error;return}
 let cmd='Rscript analyze.R counts.tsv samples.tsv '+b+' '+c+' results'
 out.innerHTML='<h2>Input checks passed</h2>'+(Math.min(...z.sizes)<3?'<p class=draft>Small group. Inspect individual counts and treat discovery lists as exploratory.</p>':'')+'<p>'+z.sparse+' retained genes occur in only one library. Check sensitivity.tsv after fitting.</p><p>'+z.genes+' genes · '+z.kept+' pass the total count filter. '+esc(c)+' versus '+esc(b)+' ('+z.sizes[1]+' vs '+z.sizes[0]+').</p><b>Design '+z.design+' · residual df '+z.residualDF+'</b>'+infoTable(['Sample','Group','Reads / fragments','Detected genes'],z.names.map((s,i)=>[s,z.groups[i],z.totals[i],z.detected[i]]))+'<p>Confirm biological replication and batch balance. R will reject confounded models.</p><button id=bundle class=primary>Export checked analysis</button><pre>'+esc(cmd)+'</pre><small>Includes your two input files. Run in the extracted folder. No differential test has run in this browser.</small>'
 zipButton(out.querySelector('#bundle'),kit,'RNAseq-checked',{'counts.tsv':x,'samples.tsv':y,'run.sh':'#!/bin/bash\nset -eu\n'+cmd+'\n'})}
 worker.postMessage([x,y,b,c])
 }catch(e){fail(e)}}
$('#results').onclick=async()=>{reset();let task=epoch;try{let d=await asset('rna/deseq2.tsv');if(task===epoch)reviewDE(out,d,'Synthetic · Heat vs Control · DESeq2 1.46.0')}catch(e){fail(e)}}
$('#de').onchange=async e=>{reset();let task=epoch;try{let f=e.target.files[0];check(f&&f.size<=5e7,'Use a DESeq2 table up to 50 MB.');let d=await f.text();if(task===epoch)reviewDE(out,d,'Imported table · verify contrast in methods.txt')}catch(e){fail(e)}}
}
function parseDE(text){
let lines=text.trim().split(/\r?\n/),head=lines.shift().split('\t'),indexes=['gene','baseMean','log2FoldChange','padj'].map(x=>head.indexOf(x))
check(indexes.every(i=>i>=0)&&lines.length>0&&lines.length<=200000,'Expected 1–200,000 rows with gene, baseMean, log2FoldChange and padj.')
let ids=new Set(),all=[]
for(let l of lines){
 let row=l.split('\t'),[g,m,f,p]=indexes.map(i=>row[i])
 check(row.length===head.length&&g&&!ids.has(g),'Check duplicate gene IDs and row widths.');ids.add(g)
 if(p==='NA'||f==='NA')continue
 check(number(m)>=0&&number(p)>=0&&+p<=1,'Check baseMean and padj values.');all.push([g,+m,number(f),+p])
}
check(all.length,'No finite adjusted p-values.');return {all:all.sort((a,b)=>a[3]-b[3]),total:lines.length}}
function reviewDE(out,text,source){
let {all,total}=parseDE(text)
out.innerHTML='<h2>Expression results</h2><p>'+source+'</p><div class=flex><label>Adjusted p ≤<input type=number step=.01 value=.05 id=fdr></label><label>Absolute log₂FC ≥<input type=number step=.25 value=1 id=fold></label></div><div id=filtered></div>'
function refresh(){
let q=$('#fdr').value,h=$('#fold').value,box=$('#filtered')
if(!q||!h||+q<0||+q>1||+h<0){box.textContent='Use a probability and a nonnegative effect cutoff.';return}
let primary=all.filter(z=>z[3]<=+q),hits=primary.filter(z=>Math.abs(z[2])>=+h),up=hits.filter(z=>z[2]>0).length,down=hits.filter(z=>z[2]<0).length
let narrative=total+' rows, '+(total-all.length)+' excluded for NA. '+primary.length+' pass adjusted p ≤ '+q+'. '+hits.length+' also pass |log₂FC| ≥ '+h+' ('+up+' higher, '+down+' lower).'
box.innerHTML='<p>'+esc(narrative)+'</p>'+infoTable(['Top 100','Mean','log₂FC','Adjusted p'],hits.slice(0,100).map(x=>x.map(fmt)))+'<div class=flex><button id=primaryHits>Adjusted P only · TSV</button><button id=hit>Both filters · TSV</button><button id=vol>Volcano plot</button><button id=ma>MA plot</button><button id=summary>Word report</button></div><small>Plots preview up to 1,000 evenly spaced ranks by adjusted p. Use the full table for publication. The MA view omits zero means. Volcano values below 10⁻³⁰⁰ are clipped. An effect cutoff after testing is descriptive.</small>'
const exportHits=(file,rows)=>save(file,['gene\tbaseMean\tlog2FoldChange\tpadj',...rows.map(x=>x.map(v=>typeof v==='string'&&/^[=+@-]/.test(v)?"'"+v:v).join('\t'))].join('\n'))
$('#hit').onclick=()=>exportHits('hits.tsv',hits)
$('#primaryHits').onclick=()=>exportHits('adjusted-only.tsv',primary)
function show(ma){let pool=all.filter(z=>!ma||z[1]>0),set=pool.length<=1000?pool:Array.from({length:1000},(_,i)=>pool[Math.round(i*(pool.length-1)/999)]);if(!set.length){box.append('No positive means.');return}
custom={title:(ma?'MA':'Volcano')+' · '+set.length+' of '+pool.length+' features',labels:ma?['log₁₀ base mean','log₂ fold change']:['log₂ fold change','−log₁₀ adjusted p'],type:ma?'Scatter':'Volcano',data:set.map(z=>ma?[Math.log10(z[1]),z[2]]:[z[2],Math.max(1e-300,z[3])]).join('\n')};location.hash='studio'}
$('#vol').onclick=()=>show(false);$('#ma').onclick=()=>show(true)
$('#summary').onclick=()=>exportStudy('RNA-seq results',source,'GenomeLab 1.4.1 summarized a gene-level table using supplied adjusted p-values. Confirm the design, contrast, software version and filtering from the original run.',narrative,'Expression summary for the selected cutoffs. See the full output table for all tests.',[['Genes',total],['Retained for review',all.length],['Adjusted P only',primary.length],['Passing both filters',hits.length],['Higher',up],['Lower',down]],'Love et al. (2014) · https://doi.org/10.1186/s13059-014-0550-8')}
$('#fdr').oninput=$('#fold').oninput=refresh;refresh()
}
async function exportStudy(name,source,methods,interpretation,legend,o,ref){let r={t:{name,fields:source},source,when:new Date().toLocaleString(),o,edits:[methods,interpretation,ref,legend]};save('GenomeLab-study.docx',await wordBlob(r))}
async function primerPage(key){
let probe=key==='taq',chem=probe?'TaqMan':'SYBR Green'
screen(key,chem+' design for livestock transcripts','<p>Choose a host transcript and screen precomputed Primer3 '+(probe?'primer pairs with an internal hydrolysis probe':'primer pairs')+'. Coordinates are 1-based, inclusive and relative to the cited transcript.</p><div class=split><div class=panel id=selectors>Loading host panel…</div><div class=panel id=assay aria-live=polite></div></div>')
let box=$('#selectors'),out=$('#assay')
try{
let panel=await asset('qpcr/panel.json','json')
if(!box.isConnected)return
box.innerHTML='<h2>Design constraints</h2><label>Species<select id=species><option>Cattle</option><option>Goat</option></select></label><label>Transcript<select id=target></select></label><div class=flex><label>Min product (bp)<input id=minbp type=number min=75 max=180 value=75></label><label>Max product (bp)<input id=maxbp type=number min=75 max=180 value=180></label></div><label>Maximum primer ΔTm (°C)<input type=number step=.1 id=diff min=0 max=1.5 value=1.5></label><label>Rank by<select id=sort><option>Primer3 penalty</option><option>Shortest amplicon</option><option>Closest primer Tm</option></select></label><label>Candidate<select id=pick></select></label><button class=wide id=reset>Reset constraints</button><p>Primer3 2.6.1 · 18–24 nt · 40–60% GC · 58–62 °C. '+(probe?'Internal probe 18–30 nt, 65–71 °C, at least 5 °C above both primers, excluding 5′ G. Conventional unmodified sequence model.':'The two primers must flank a single transcript interval.')+'</p><small>Up to 40 designs were requested per transcript and chemistry. Filters narrow that pool. XM accessions are predicted transcripts. Each gene is represented by one transcript.</small>'
let rec,choices
function targets(){let rows=panel.filter(t=>t.species===$('#species').value).sort((a,b)=>a.gene.localeCompare(b.gene))
$('#target').innerHTML=rows.map(t=>'<option value="'+t.accession+'" '+(/^HSPA1A$|^HSP70.1$/.test(t.gene)?'selected':'')+'>'+esc(t.gene)+' · '+t.accession+'</option>').join('');filter()}
function delta(x){return Math.abs(x.left.tm-x.right.tm)}
function filter(){
rec=panel.find(t=>t.accession===$('#target').value)
let lo=+$('#minbp').value,hi=+$('#maxbp').value,d=+$('#diff').value,sort=$('#sort').selectedIndex
choices=rec[key].filter(x=>lo>=75&&hi<=180&&lo<=x.size&&hi>=x.size&&d>=0&&d<=1.5&&delta(x)<=d+1e-8).sort((a,b)=>sort===1?a.size-b.size:sort===2?delta(a)-delta(b):a.penalty-b.penalty)
$('#pick').innerHTML=choices.map((x,i)=>'<option value="'+i+'">Set '+x.rank+' · '+x.size+' bp · ΔTm '+delta(x).toFixed(2)+' °C</option>').join('');render()}
function render(){
let t=rec,x=choices[$('#pick').selectedIndex],link='https://www.ncbi.nlm.nih.gov/nuccore/'+t.accession
out.innerHTML='<div class=eyebrow>'+choices.length+' matching sets · '+chem+'</div><h2>'+esc(t.gene)+' · '+t.species+'</h2><p><a target=_blank href="'+link+'">'+t.accession+'</a> · '+t.length+' nt<br>'+esc(t.title)+'</p>'
if(!x){out.insertAdjacentHTML('beforeend','<p>No match. Check the allowed ranges or reset the constraints.</p>');return}
let parts=[['Forward',x.left],['Reverse',x.right],...(probe?[['Probe',x.probe]]:[])],head=['Role','Sequence 5′–3′','Start','End','Tm °C','GC %'],data=parts.map(([role,z])=>[role,z.seq,z.start,z.end,z.tm,z.gc])
let desc='Set '+x.rank+' · '+x.size+' bp · transcript '+x.left.start+'–'+x.right.end+' · Primer3 penalty '+fmt(x.penalty)
let method='Primer3 2.6.1 candidates for '+t.accession+' were ranked by '+$('#sort').value+' within '+$('#minbp').value+'–'+$('#maxbp').value+' bp and primer ΔTm ≤ '+$('#diff').value+' °C. Each oligo was matched once in its intended orientation on the selected transcript.'
let note='Computational candidate only. Whole-genome specificity, other isoforms, pseudogenes, exon boundaries, common variants and wet-lab performance remain unchecked.'
out.insertAdjacentHTML('beforeend','<h3>'+desc+'</h3>'+infoTable(head,data)+'<div class=flex><button class=primary id=oligos>Export set TSV</button><button id=assayDoc>Word design record</button></div><div class=draft><h3>Review before synthesis</h3><p>'+note+'</p><p>'+ (probe?'Review dye, quencher and modified-probe compatibility. Validate amplification efficiency and probe signal.':'Verify product identity and a single melt peak. Assess primer dimers, efficiency and linear range.')+' Include no-template and no-RT controls. Reference gene stability must be evaluated in your own tissue and study groups.</p></div><a href="https://www.ncbi.nlm.nih.gov/tools/primer-blast/" target=_blank>Primer-BLAST</a> · <a href="'+pm(40272429)+'" target=_blank>MIQE 2.0</a> · <a href="'+pm(22730293)+'" target=_blank>Primer3</a><details><summary>Sequence provenance</summary><p>'+method+'</p><p>SHA-256 of transcript bases<br>'+t.sha256+'</p></details>')
$('#oligos').onclick=()=>save(t.gene+'-'+key+'-'+x.rank+'.tsv',[['Accession','Gene','Chemistry','Set','Product bp',...head,'Status'],...data.map(row=>[t.accession,t.gene,chem,x.rank,x.size,...row,'In silico only'])].map(r=>r.join('\t')).join('\n'))
$('#assayDoc').onclick=()=>exportStudy(chem+' · '+t.gene,t.accession,method,note,desc,parts.flatMap(([role,z])=>[[role+' 5′–3′',z.seq],[role+' Tm (°C)',z.tm],[role+' GC (%)',z.gc],[role+' coordinates',z.start+'–'+z.end]]),'Primer3 · PMID 22730293 · MIQE 2.0 · PMID 40272429 · '+link)
}
$('#species').onchange=targets;$('#pick').onchange=render
for(let id of ['target','sort','minbp','maxbp','diff'])$('#'+id).oninput=filter
$('#reset').onclick=()=>{$('#minbp').value=75;$('#maxbp').value=180;$('#diff').value=1.5;$('#sort').selectedIndex=0;filter()};targets()
}catch(e){box.textContent=e.message}}

function validationPage(){
screen('validation','Validation & citation',`<div class="panel"><div class=eyebrow>GenomeLab 1.4.1 · CLART / CG-SPARK</div><h2>Scientific validation · 1.4.1</h2><p>Internal regression checks cover genotype decoding, input rejection and RNA result summaries. The matched cohort yields 7,685 calls at adjusted P ≤ 0.05 and 1,646 after the additional |log₂FC| ≥ 1 filter. Both tables are available in the RNA viewer.</p><a href="evidence/validation-141.txt" download>Download validation record</a><h2>External cattle benchmarks</h2><p>Historical 1.3 benchmarks · developer-run tests on public data. Separate laboratory review is pending.</p>
${infoTable(['Dataset','Scale','Result'],[['synbreedData cattle','500 bulls × 7,250 SNPs','All 3,625,000 entries matched'],['PLINK 1.9 and source call rates','36,250 checks','All within tolerance'],['GSE344020','15 matched pairs','20,472 genes tested'],['DESeq2 and edgeR QL','5% FDR','7,685 and 6,892 calls · 6,752 shared']])}
<p>Matched blocks represent different cows. The two fits used the same count filter. Overlap measures agreement, not biological accuracy.</p>
<div class=flex><a href="https://rdrr.io/cran/synbreedData/man/cattle.html">Cattle data</a><a href="https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE344020">GSE344020</a><a href="evidence/livestock.zip" download>Download livestock benchmark</a></div></div><div class=panel><h2>Original 1.3 checks</h2>
${infoTable(['Scope','Observed result','Limit of evidence'],[
['R and vegan','20 of 20 outputs within 10⁻⁸','Selected example outputs only'],
['PLINK 1.9','12 of 12 within 0.0000501','Printed precision, three markers'],
['RNA-seq','720/720 single-end and 720/720 paired-end count cells matched','Simulated exons, no complex splicing'],
['DESeq2','87 of 600 genes at BH ≤ 0.05','Synthetic example, no biological conclusion'],
['Count import','5 million cells checked in Node.js','Browser speed and memory vary'],
['qPCR','30 RefSeq transcripts screened','No genome-wide or experimental validation']
])}
<div class=flex><a href="evidence/comparison.tsv" download>Comparison table</a><a href="evidence/transcripts.tsv" download>Transcript manifest</a><button id=proof class=primary>Original 1.3 evidence ZIP</button></div></div>
<div class=panel><h2>Reporting your analysis</h2><p>Suggested software citation</p><p>Shil S. GenomeLab, version 1.4.1. CLART · CG-SPARK, WBLDCL, West Bengal, India (2026). Computer software.</p><p>Archive the exact scripts and inputs with your study. Record accessions, sample exclusions, model terms, contrast direction, effect estimates and uncertainty. Credit the underlying software. The private site address is unsuitable as a permanent public citation.</p><a href="evidence/manuscript.md" download>Methods and validation draft</a> · <a href="#panels">Assemble figures</a> · <a href="#about">Developer profile</a></div>`)
zipButton($('#proof'),['comparison.tsv','transcripts.tsv','manuscript.md','vegan.txt','counts-check.tsv','reproduce.zip','SHA256SUMS'].map(x=>'evidence/'+x).concat(['rna/methods.txt','rna/diagnostics.pdf','rna/deseq2.tsv','rna/counts.tsv','rna/samples.tsv','evidence/v13/analyze.R','evidence/v13/reads.sh']),'GenomeLab-1.3-evidence')
}

function studyQC(){
screen('qc','Study dashboards',`<div class=split><div class=panel><h2>PLINK cohort scan</h2><p>Load matching BED, BIM and FAM files. Up to 10,000 animals, 100,000 markers and 100 million cells. Use distinct A/C/G/T alleles, positive positions and unique IDs. Thresholds below apply to both analyses.</p><input class=shown type=file multiple accept=".bed,.bim,.fam" id=binary aria-label="PLINK files"><label><input type=checkbox id=scope> I verified diploid cattle or goat autosomes 1–29 and matching file order.</label><label>Optional previous trio SHA-256 file<input class=shown type=file id=prior></label><div class=flex><button class=primary id=scan>Scan files</button><button id=abort>Cancel</button></div><div aria-live=polite id=scanOut></div></div><div class=panel><h2>Genotype quality</h2><p>${bench[0].fields}</p><textarea id=dosage aria-label="Genotype matrix">${matrixDemo}</textarea><div class=flex><label>Minimum call %<input id=limit type=number value=95 min=0 max=100></label><label>Minimum MAF<input id=maf type=number value=0.05 min=0 max=0.5 step=.01></label></div><button class=primary id=reviewQC>Check matrix</button> <a href="#lab48">PLINK files</a></div><div class=panel><h2>Association studies</h2><p>Review population structure and missing calls before inspecting associations.</p><div class=flex><a href="#lab33">PCA</a><a href="#gwas">GWAS plots</a></div><h2>Community composition</h2><p>Compare independent groups with Bray–Curtis PERMANOVA and check dispersion separately in R. The kit includes an eight-sample demonstration and example output.</p><button id=community>Download vegan kit</button></div></div><div id=qcresult class=panel></div>`)
mountScan();zipButton($('#community'),['rna/community.R','rna/taxa.tsv','rna/groups.tsv','evidence/vegan.txt'],'Community-analysis',{'RUN.txt':'Use R with vegan installed. Run in a new folder.\nRscript community.R taxa.tsv groups.tsv output\nUse independent samples only. Inspect dispersion before interpreting group differences.'})
let out=$('#qcresult')
$('#reviewQC').onclick=()=>{try{
let c=$('#limit').valueAsNumber,m=$('#maf').valueAsNumber
check(c>=0&&c<=100&&m>=0&&m<=.5)
let {o,description}=analyze(bench[0],$('#dosage').value),dict=new Map(o),rows=[]
for(let [k,v] of o)if(k.endsWith('call (%)')){
let label=k.split(' · ')[0],p=dict.get(label+' · MAF'),marker=label.startsWith('SNP')
if(v<c||marker&&(p==null||p<m))rows.push([label,fmt(v),p==null?'—':fmt(p)])}
out.innerHTML='<h2>'+rows.length+' flagged rows or markers</h2><p>'+esc(description)+'</p>'+infoTable(['First 100 flags','Call %','MAF'],rows.slice(0,100))+'<button id=qcSave>Download flags</button>'
$('#qcSave').onclick=()=>save('QC.tsv',['ID\tCall %\tMAF',...rows.map(r=>r.join('\t'))].join('\n'))
}catch(e){out.textContent=e.message}}
$('#reviewQC').click()
for(let id of ['dosage','limit','maf'])$('#'+id).oninput=()=>out.textContent='Run again after changes.'
}
const pinned=[]
let across=2
function panelPage(){
screen('panels','Figure builder','<p>Pin up to six charts from the studio. Panels stay in this tab until you reload.</p><div class="flex panel"><a class="button primary" href="#studio">Open chart studio</a><button id=layout>Switch to '+(across===2?'one column':'two columns')+'</button></div><div class=panel id=sheet></div>')
$('#layout').onclick=()=>{across=3-across;panelPage()}
let el=$('#sheet')
if(!pinned.length){el.textContent='Choose “Pin to figure” in the studio to add your first panel.';return}
let cols=Math.min(across,pinned.length),w=cols*840,h=Math.ceil(pinned.length/cols)*590
let art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="white"/>'+pinned.map((s,i)=>'<g transform="translate('+i%cols*840+' '+Math.floor(i/cols)*590+')"><text x="10" y="32" font-family="Arial" font-size="30" font-weight="bold">'+String.fromCharCode(65+i)+'</text>'+s.replace('<svg ','<svg x="20" y="36" ')+'</g>').join('')+'</svg>'
el.innerHTML=art+'<div class=flex>'+pinned.map((_,i)=>'<button data-remove="'+i+'">Remove '+String.fromCharCode(65+i)+'</button>'+(i?'<button data-move="'+i+'">Move '+String.fromCharCode(65+i)+' earlier</button>':'')).join('')+'</div><div class=flex><button class=primary id=vector>Download SVG</button><button id=raster>PNG · '+w*3+' px wide</button></div>'
el.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{pinned.splice(+b.dataset.remove,1);panelPage()})
el.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{let i=+b.dataset.move;pinned.splice(i-1,0,pinned.splice(i,1)[0]);panelPage()})
$('#vector').onclick=()=>save('Figure.svg',art,'image/svg+xml')
$('#raster').onclick=()=>{let img=new Image(),c=document.createElement('canvas');c.width=w*3;c.height=h*3;img.onload=()=>{c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(b=>save('Figure.png',b))};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art)}
}

let genoThread
function mountScan(){
 const el=$('#scan'),out=$('#scanOut')
 function stop(){genoThread?.terminate();genoThread=null;el.disabled=false;out.textContent=''}
 for(let id of ['binary','limit','maf','scope','prior'])$('#'+id).addEventListener('input',stop)
 $('#abort').onclick=()=>{stop();out.textContent='Scan cancelled.'}
 el.onclick=async()=>{
  stop()
  if(!$('#scope').checked){out.textContent='Confirm diploid autosomes and file order first.';return}
  const rate=$('#limit').valueAsNumber,maf=$('#maf').valueAsNumber
  const worker=genoThread=new Worker('genotype-worker.js')
  el.disabled=true
  out.textContent='Checking metadata…'
  worker.onerror=()=>{stop();out.textContent='Scan failed. Check files and memory.'}
  worker.onmessage=({data:z})=>{
   if(worker!==genoThread)return
   if(z.done){out.textContent=z.done+' / '+z.max+' markers';return}
   stop()
   if(z.error){out.textContent=z.error;return}
   out.innerHTML='<h3>'+z.n+' samples · '+z.m+' markers</h3><p>'+z.total+' calls · '+z.low+' samples and '+z.flag+' variants flagged.</p><p>'+($('#prior').files.length?'Three digests match the supplied manifest.':'Archive these digests for later checks. Original order requires source verification.')+'</p><div class=flex><button id=markers>Variant TSV</button><button id=individuals>Sample TSV</button><button id=methodsQC>Methods</button><button id=digests>Trio SHA-256</button></div>'
   $('#markers').onclick=()=>save('variants.tsv',z.variants)
   $('#individuals').onclick=()=>save('samples.tsv',z.samples)
   $('#digests').onclick=()=>save('trio.sha256',z.manifest)
   $('#methodsQC').onclick=()=>save('methods.txt','GenomeLab 1.4.1 read a SNP-major PLINK trio in blocks of up to 256 sites. For '+z.n+' samples and '+z.m+' diploid markers, '+z.total+' calls were observed. Frequencies use BIM allele 2 and exclude missing genotypes. Observed heterozygosity is the heterozygote fraction among calls. Expected heterozygosity is 2p(1−p). Independent unfiltered screens used minimum call rate '+rate+'% and marker MAF '+maf+'. '+z.low+' samples and '+z.flag+' markers were flagged. No records were removed. User confirmed cattle or goat autosomes 1–29. SHA-256 by file type\n'+z.manifest)
  }
  try{
   const f=$('#prior').files[0]
   check(!f||f.size<1024,'Expected a GenomeLab trio SHA-256 file.')
   const prior=f?await f.text():null
   if(!el.disabled||worker!==genoThread)return
   worker.postMessage([[...$('#binary').files],rate,maf,prior])
  }catch(e){stop();out.textContent=e.message}
 }
}
