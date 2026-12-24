const $=s=>document.querySelector(s),main=$('main'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const links={'':'Tools',rna:'Pipelines',lab30:'Workbench',studio:'Charts',learn:'Learn',quiz:'Practice',cases:'Case studies',reports:'Reports',validation:'Validation',resources:'Resources'}
let historyList=[],custom=null,category=-1,query='',drafts={},figure=null
function dna(){
let el=$('canvas');if(!el)return
let w=el.clientWidth,h=el.clientHeight,c=el.getContext('2d');el.width=w*2;el.height=h*2;c.scale(2,2)
let size=Math.min(w*.54,800),cx=w>950?w*.765:w*.89
c.translate(cx,h*.5);c.rotate(-.37)
let seed=1,rand=()=>((seed=seed*16807%2147483647)/2147483647)
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
for(let i=0;i<850;i++)dot((rand()-.5)*size*1.4,(rand()-.5)*h*1.8,rand()*1.5,'#8de9ff55')
for(let j=0;j<18;j++){c.beginPath();for(let x=-size*.7;x<size*.8;x+=4)c.lineTo(x,120+j*5+Math.sin(x/117+j*.1)*55);c.strokeStyle='#6ceaf520';c.stroke()}
for(let x=-size*.56;x<size*.75;x+=2){
let a=x/68+.55,fade=Math.min(1,(x+size*.56)/180),y=98*Math.sin(a)
c.globalAlpha=fade
if(Math.round(x+size*.56)%14===0){let grad=c.createLinearGradient(x,y,x,-y);grad.addColorStop(0,'#75fbe7');grad.addColorStop(.5,'#3f9ee1');grad.addColorStop(1,'#b6dcff');c.lineWidth=3;c.strokeStyle=grad;c.beginPath();c.moveTo(x,y);c.lineTo(x,-y);c.stroke();for(let j=1;j<8;j++)dot(x,y*(1-j/4),1.7,'#d7ffffaa')}
for(let k of [-1,1]){let z=(1+k*Math.cos(a))/2,col=k===1?'#41edda':'#6fb8ff';c.globalAlpha=fade*(.5+.5*z);dot(x,y*k,7+z*6,col+'22');dot(x,y*k,3+z*4,col);for(let b=0;b<10;b++)dot(x+rand()*8,y*k+(rand()-.5)*34,rand()*1.7,'#ceffff');dot(x,y*k-2,1+z,'#e0ffff')}
}}
window.onresize=dna
const paths=['M3 6h12M7 10h14M3 14h10M9 18h12','M6 3c0 9 12 9 12 18M18 3C18 12 6 12 6 21M7 6h10M7 18h10','M4 10a5 5 0 1 0 10 0a5 5 0 1 0-10 0M13 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0M18 4v2M5 18v1','M2 13h5l3-9 4 16 3-9 2 2h3','M4 20V11M10 20V4M16 20V8M22 20V2']
const svg=d=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
function card(t,demo=false){let c=['#175fc4','#087e76','#794ac2','#b84e24','#3654ae'][t.g]
return '<a class=card style="--c:'+c+';--bg:'+c+'12" href="#'+(demo?'demo':'tool')+t.id+'"><div class=flex><span class=icon>'+svg(paths[t.g])+'</span>'+groups[t.g]+'</div><h3>'+t.name+'</h3><p>'+(demo?t.fields.replaceAll('|',' · '):t.method)+'</p></a>'}
function directory(demo=false){
main.innerHTML=(demo?'':'<div class=hero><canvas aria-hidden=true></canvas><div class=wrap><div class=eyebrow>HelixLab &nbsp; / &nbsp; Version 1.4.2</div><h1>Genome<span>Lab</span></h1><p>Explore livestock genotypes, review RNA-seq results and create research reports.</p><div class=search>'+svg('M20 20l-5-5M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0')+'<input aria-label="Search tools" type=search placeholder="Search tools, e.g. N50, Shannon, correlation" value="'+esc(query)+'"><kbd>/</kbd></div><div class="flex launch"><a href="#studies">Livestock studies</a><a href="#cite">Cite GenomeLab</a><a href="#rna">RNA-seq</a><a href="#sybr">SYBR Green</a><a href="#taq">TaqMan</a><a href="#validation">Validation</a><a href="#lab30">SNP workbench</a><a href="#qc">PLINK QC</a><a href="#lab32">VCF</a><a href="#lab33">PCA</a><a href="#gwas">GWAS</a></div></div></div>')+'<div class="wrap section">'+(demo?'<h1>Example datasets</h1><p>Choose an example and select Load example if you previously changed the data. Some tools share a dataset for comparison.</p>':'<div class=flex><h2 id="analysis">Analysis tools</h2><small class=right id=count></small></div>')+'<div class=tabs></div><div class=grid></div></div>'
bench.forEach(t=>t.g=topicOf(t.id))
function labCard(t){return '<a class=card style="--c:#087e76;--bg:#e4f7f6" href="#lab'+t.id+'"><div class=flex><span class=icon>'+svg([paths[1],paths[0],paths[3],paths[4] ] [(t.id-30)%4])+'</span>Genomics workbench</div><h3>'+t.name+'</h3><p>'+(t.id>=34?t.fields:['Check marker quality and genetic diversity across animals.','Measure sequence lengths, GC content and ambiguous calls.','Count variants and extract a diploid SNP matrix.','Explore sample structure with standardized PCA.'][t.id-30])+'</p></a>'}
dna();function filter(){let list=([...bench,...tools]).filter(t=>(category<0||(category===5?t.id>=30:category===t.g))&&(demo||[t.name,t.method,t.fields,groups[t.g],['WGS','SNP','16S','RNA-seq','biostatistics'][t.g]].join(' ').toLowerCase().includes(query.toLowerCase().trim())))
$('.grid').innerHTML=list.map(t=>t.id>=30?labCard(t):card(t,demo)).join('')||'<p>No tools match. Try another term or category.</p>'
if(!demo)$('#count').textContent=list.length+' of 51 tools'
$('.tabs').innerHTML=['All tools',...groups,'Workbench'].map((g,i)=>'<button class="'+(category===i-1?'active':'')+'" onclick="choose('+(i-1)+')">'+g+'</button>').join('')}
window.choose=i=>{category=i;filter();$('.tabs .active').scrollIntoView({block:'nearest',inline:'nearest'})};filter()
if(!demo){$('.search input').oninput=e=>{query=e.target.value;filter()};$('.search input').onkeydown=e=>{if(e.key==='Enter')$('.card')?.click()}}}
document.onkeydown=e=>{if(e.key==='/'&&$('.search input')&&e.target.tagName!=='INPUT'){e.preventDefault();$('.search input').focus()}}
function page(title,content){main.innerHTML='<div class="wrap section"><a href="#">GenomeLab</a> &nbsp; / &nbsp; HelixLab 1.4.2<h1>'+title+'</h1>'+content+'</div>'}
function save(name,data,type='text/plain'){let a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const file='<button onclick="document.getElementById(\'file\').click()">Open file</button><input id=file type=file accept=".txt,.csv,.tsv,.xlsx,.vcf,.fa,.fasta,.fna">'
function bindFile(){ $('#file').onchange=async e=>{let f=e.target.files[0];if(!f)return;e.target.value=''
let a=$('textarea'),err=$('.error')
try{check(f.size<=2000000,'File exceeds 2 MB.');let x=/[.]xlsx$/i.test(f.name)?await excel(f):await f.text();check(!x.includes(String.fromCharCode(0)),'Choose a plain text file or .xlsx workbook.');if(a.isConnected){a.value=x;a.dispatchEvent(new Event('input',{bubbles:true}))}}catch(ex){a.value='';a.dispatchEvent(new Event('input',{bubbles:true}));err.textContent=ex.message}}}
function interpret(t,raw){let o=raw.slice();while(o.length<3)o.push(["",NaN]);let [key,x]=o[0],n=fmt(x),text=[
'Mean yield corresponds to '+n+'× coverage.',
'The design requires at least '+n+' individual reads.',
'Half the assembly lies in contigs of at least '+fmt(o[1][1])+' bp across '+o[2][1]+' contigs.',
'The mean predicted error probability is '+n+'%.',
n+'% of positions have at least one read.',
'The density is '+n+' SNPs per callable kb.',
'The minor allele accounts for '+fmt(o[2][1]*100)+'% of called copies.',
'Observed heterozygosity is '+(Math.abs(o[2][1])<1e-12?'equal to':o[2][1]>0?'above':'below')+' the random-mating expectation.',
'PIC is '+n+', or '+fmt(x/.375*100)+'% of the theoretical maximum.',
'Random mating predicts '+fmt(o[1][1])+' heterozygotes.',
'F = '+n+' indicates '+(Math.abs(x)<1e-12?'no departure':x>0?'a deficit':'an excess')+' of heterozygotes.',
n+'% of comparable pairs agree.',
'The observed entropy corresponds to '+fmt(o[1][1])+' equally abundant taxa.',
'The probability of drawing different taxa is '+fmt(x*100)+'%.',
'Estimated richness exceeds observed richness by '+fmt(x-o[1][1])+' taxa.',
'Entropy reaches '+fmt(x*100)+'% of the maximum at this richness.',
'Abundance dissimilarity is '+n+' on a zero-to-one scale.',
'The samples share '+fmt((1-x)*100)+'% of taxa in the union.',
'The comparison value is '+fmt(2**x)+' times the reference.',
'The most abundant feature contributes '+fmt(Math.max(...raw.map(y=>y[1]))/10000)+'% of counts.',
'The highest length-normalized share is '+fmt(Math.max(...raw.map(y=>y[1]))/10000)+'%.',
'The normalized abundance is '+n+' FPKM.',
...Array(2).fill(raw.filter(y=>y[1]<=.05).length+' of '+raw.length+' adjusted p-values are at or below 0.05.'),
'The sample mean is '+n+' with SD '+fmt(o[2]?.[1])+'.',
raw.filter(y=>y[1]>0).length+' of '+raw.length+' observations lie above the mean.',
...Array(2).fill('The coefficient is '+n+', indicating '+(Math.abs(x)<1e-12?'no measured':x>0?'positive':'negative')+' association.'),
'The estimated change per unit of X is '+n+'. The model accounts for '+fmt(o[2]?.[1]*100)+'% of sample variation.',
'Root mean square prediction error is '+n+' in outcome units.'
][t.id];return (o[0][0].startsWith('Row ')?'First row · '+text+' See the table for all rows.':text)+' '+t.note}
function report(r,full=false){let {t,o,input,source,when}=r;if(full){let [method,result,reference,legend]=draftText(r).map(esc);return report(r).split('<div class=draft>')[0].replace('class=scroll','class=full').split('<table>')[0]+'<table>'+o.map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+esc(fmt(v))+'</td></tr>').join('')+'</table></div><h3>Methods</h3>'+method+'<h3>Interpretation</h3>'+result+'<h3>Reference</h3>'+reference+'<h3>Figure legend</h3>'+legend+'<h3>Input</h3><pre>'+esc(input)+'</pre>Draft for review · GenomeLab developer Dr Sharadindu Shil'}return '<h2>'+esc(t.name)+'</h2><small>'+esc(source)+' · '+esc(when)+'</small><div class=scroll><table>'+o.slice(0,full?o.length:200).map(([k,v])=>'<tr><td>'+esc(k)+'</td><td>'+esc(fmt(v))+'</td></tr>').join('')+'</table></div>'+(!full&&o.length>200?'<p>Preview of 200 results. Download for all '+o.length+'.</p>':'')+'<div class=draft><h3>Research methods</h3><p>'+methodsText(r)+'</p><h3>Interpretation</h3><p>'+summary(r)+'</p>'+ref(t.id)+'</div><small>Automatically drafted for review. Verify study design, assumptions and units before publication.</small>'+(full?'<h3>Inputs · '+t.fields+'</h3><pre>'+esc(input)+'</pre>':'')}
function download(i){let r=historyList[i];save('GenomeLab-'+r.t.id+'.html','<!doctype html><meta charset=utf-8><title>GenomeLab report</title><style>body{max-width:800px;margin:5% auto;font:16px/1.6 Arial;color:#103154}table{width:100%}td{border-bottom:1px solid #ccc}pre{white-space:pre-wrap}h3{color:teal}</style><b>GenomeLab / Research report</b>'+report(r,true),'text/html')}
function csv(i){save('results.csv','Measure,Value\n'+historyList[i].o.map(([k,v])=>'"'+k+'",'+v).join('\n'),'text/csv')}
function plotResult(i){let r=historyList[i];custom={title:r.t.name,data:(r.plot||r.o).map(x=>x.join(',')).join('\n'),type:r.chart||(r.t.id===33?'Scatter':'Bar'),labels:r.labels?.length?r.labels:({30:['Marker','MAF'],31:['Record','Length (bp)']}[r.t.id])};location.hash='studio'}
function actions(i){let r=historyList[i],btn=(label,fn,p='')=>'<button class="'+p+'" onclick="'+fn+'">'+label+'</button>'
return '<div class="flex actions">'+btn('Word report','word('+i+')','primary')+btn('HTML report','download('+i+')')+btn('Results CSV','csv('+i+')')+((r.plot||r.o).length&& (r.plot||r.o).length<=1000?btn('Visualize','plotResult('+i+')'):'')+(r.transfer?btn(r.t.id===48?'Open SNP matrix':['Open PCA','Open N50','Open SNP matrix'][r.t.id-30],'sendTo('+i+')'):'')+'</div>'+editor(i)+(r.t.id>=34?'':'<details><summary>Reproduce in R or Python</summary><p>Scripts include the input values. Python uses NumPy and Spearman requires SciPy. FASTA and VCF use derived record fields. VCF scripts summarize variants only.</p><div class=flex>'+btn('Download R','codeFile('+i+',false)')+btn('Download Python','codeFile('+i+',true)')+'</div></details>')}
function tool(t,demo){
let a=t.fields.split('|')
page(t.name,'<p>'+t.method+'</p><div class=split><div class="panel input"><h3>Input data</h3><div class=flex>'+file+'<button id=load>Load example</button><button id=clear>Clear</button></div><label for=data>'+a.join(' &nbsp; / &nbsp; ')+'</label><small>'+(a.length>1?'One '+a.length+'-column record per line. ':'Enter a numeric list. ')+'Use commas, tabs or spaces without headers.</small><textarea id=data rows=7 placeholder="'+esc(t.data)+'">'+esc(demo?t.data:drafts[t.id]??t.data)+'</textarea><small id=source></small><div role=alert class=error></div><button id=run class="primary wide">Run analysis</button><button id=export>Save input CSV</button><br><small>Local processing · XLSX first sheet (values only), CSV, TSV or TXT up to 2 MB</small></div><div class=panel id=result aria-live=polite></div></div>')
let area=$('#data'),res=$('#result')
area.oninput=()=>{drafts[t.id]=area.value;$('#source').textContent=area.value.trim()===t.data?'Synthetic example':'Custom input';$('.error').textContent='';res.innerHTML='<h3>Results & report</h3><p>Run the analysis to calculate results and generate a methods draft.</p><p>'+t.note+'</p>'+ref(t.id)}
$('#run').onclick=()=>{area.oninput();try{let o=run(t,area.value),r={t,o,input:area.value,source:$('#source').textContent,when:new Date().toLocaleString()};historyList.unshift(r);historyList.length=Math.min(historyList.length,10);res.innerHTML=report(r)+actions(0);if(innerWidth<950)res.scrollIntoView()}catch(e){$('.error').textContent=e.message}}
$('#clear').onclick=()=>{area.value='';area.oninput();area.focus()}
$('#load').onclick=()=>{area.value=t.data;area.oninput()}
$('#export').onclick=()=>{try{run(t,area.value);save('input.csv',rows(area.value).map(x=>x.join(',')).join('\n'),'text/csv')}catch(e){$('.error').textContent=e.message}}
bindFile();area.oninput();if(demo)$('#run').click()}
const samples={Bar:['Rumen taxon counts','Taxon A,82\nTaxon B,45\nTaxon C,67\nTaxon D,31\nTaxon E,58'],Line:['Coverage breadth (%)','1,99\n5,86\n10,72\n15,54\n20,30\n25,19\n30,7'],Scatter:['Depth vs call rate','2,68\n4,81\n6,82\n7,91\n9,90\n10,97\n14,96'],Volcano:['Expression changes','-2.2,0.001\n-1.7,0.04\n-1.3,0.021\n-0.8,0.11\n-0.4,0.6\n0,0.96\n0.4,0.32\n0.8,0.12\n1.2,0.008\n1.7,0.02\n2.1,0.0003'],Heatmap:['Expression by sample','2,6,3,4,8\n1,2,4,8,6\n5,3,4,2,3\n8,9,6,2,1']}
function studio(){extras();newCharts();
page('Visualization studio','<p>Plot a table or send results here from any tool. Each chart starts with a synthetic example unless you brought results.</p><div class=split><div class="panel input"><label>Chart type<select id=type>'+Object.keys(samples).map(k=>'<option>'+k+'</option>').join('')+'</select></label><label id="threshold" hidden>Family-wise α for Manhattan plot<input type=number step="0.01" min="0.0000001" max="1" value="0.05" id="alpha"></label><label>Figure title<input id=title maxlength=65></label><div class=flex><label>Horizontal axis<input id=x maxlength=40></label><label>Vertical axis<input id=y maxlength=40></label></div><label>Palette<select id=color><option value="#195dc6">Cobalt</option><option value="#008479">Teal</option><option value="#7442bf">Violet</option><option value="#b74b14">Copper</option></select></label><label id=hint for=chart></label><textarea id=chart rows=6></textarea><div class=flex>'+file+'<button id=sample>Load example</button></div><small>XLSX first sheet or text. No headers. Up to 1,000 rows or a 60 × 40 matrix.</small><div class=error role=alert></div></div><div class=panel><div id=plot></div><div class=flex id=downloads><button class=primary id=svg>Download SVG</button><button id=pin>Pin to figure</button><a href="#panels">Figure builder</a><button id=png>PNG · 2400 px</button><button onclick="print()">Print / PDF</button></div></div></div>')
let type=$('#type'),a=$('#chart'),title=$('#title')
function example(){let [name,data]=samples[type.value];a.value=data;title.value=name;$('#x').value=type.value==='Volcano'?'log₂ fold change':'';$('#y').value=type.value==='Volcano'?'−log₁₀(p)':'';let l={Manhattan:['Chromosome','−log₁₀(p)'],'Q–Q':['Expected −log₁₀(p)','Observed −log₁₀(p)'],PCA:['PC1','PC2']}[type.value];if(l){$('#x').value=l[0];$('#y').value=l[1]}draw()}
function draw(){
let k=type.value,bar=k==='Bar',heat=k==='Heatmap',v=k==='Volcano',col=$('#color').value
$('#threshold').hidden=k!=='Manhattan';$('#hint').textContent=formats[k]||(heat?'Numeric matrix · global min to max':bar?'Label, value':v?'log₂ fold change, p-value (0 < p ≤ 1)':'X, Y · numeric pairs')
$('#downloads').style.display='none';$('.error').textContent='';$('#plot').innerHTML=''
try{
let r=rows(a.value),n=r.length,m=r[0].length
check(heat?n<=60&&m<=40:n<=1000,'Reduce the number of rows or columns to the displayed limit.')
check(formats[k]||r.every(z=>z.length===(heat?m:2)),'Check the column count. Use commas or tabs for labels with spaces.')
let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540" width="800" height="540" font-family="Arial" font-size="16" fill="#183451"><rect width="800" height="540" fill="white"/>'
function txt(x,y,t,size=16,attr=''){s+='<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" '+attr+'>'+esc(t)+'</text>'}
function rect(x,y,w,h,opacity,label){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+col+'" opacity="'+opacity+'"><title>'+esc(label)+'</title></rect>'}
txt(400,40,title.value,Math.min(26,1150/title.value.length),'font-weight="bold"')
txt(430,522,$('#x').value);txt(18,264,$('#y').value,16,'transform="rotate(-90 18 264)"')
if(['Composition','Rarefaction','Enrichment'].includes(k))extraChart(k,r,col,txt,x=>s+=x)
else if(formats[k])special(k,r,col,txt,x=>s+=x)
else if(heat){
let b=r.map(z=>z.map(number)),lo=Math.min(...b.flat()),hi=Math.max(...b.flat())
b.forEach((row,i)=>{txt(80,80+(i+.55)*360/n,i+1,Math.min(16,340/n));row.forEach((z,j)=>{rect(100+j*660/m,80+i*360/n,660/m-1,360/n-1,.08+.92*(z-lo)/(hi-lo||1),z);if(i===0)txt(100+(j+.5)*660/m,462,j+1,Math.min(16,590/m))})})
for(let i=0;i<100;i++)rect(300+i*2.5,478,2.6,10,.08+.92*i/99,'')
txt(236,490,fmt(lo));txt(610,490,fmt(hi))
}else{
let b=r.map(([x,y],i)=>{let z=number(y);if(v)check(z>0&&z<=1,'Use positive p-values no greater than one.');return [bar?i:number(x),v?-Math.log10(z):z]})
let xs=b.map(z=>z[0]),ys=b.map(z=>z[1]),l=bar?-.5:Math.min(...xs),u=bar?n-.5:Math.max(...xs),low=Math.min(0,...ys),high=Math.max(0,...ys)
if(l===u){l--;u++}if(low===high)high++
let X=x=>108+(x-l)/(u-l)*650,Y=y=>440-(y-low)/(high-low)*350
for(let i=0;i<=5;i++){let z=low+(high-low)*i/5;txt(65,Y(z)+5,+z.toPrecision(4),14);s+='<path d="M108 '+Y(z)+'h650" stroke="#d4e1f0"/>';if(!bar)txt(108+130*i,470,+(l+(u-l)*i/5).toPrecision(4),14)}
if(k==='Line')s+='<polyline fill="none" stroke="'+col+'" stroke-width="3" points="'+b.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'"/>'
b.forEach(([x,y],i)=>{if(bar){rect(X(x)-238/n,Math.min(Y(0),Y(y)),476/n,Math.abs(Y(0)-Y(y)),.93,r[i].join(' · '));if(i%Math.ceil(n/6)===0)txt(X(x),470,r[i][0].slice(0,Math.min(18,Math.floor(80/Math.min(n,6)))),13)}
else s+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="5" fill="'+(v&&x<0?'#c45620':col)+'"><title>'+esc(r[i].join(', '))+'</title></circle>'})
}
figure=s+'</svg>';$('#plot').innerHTML=figure;inspectChart(k);$('#downloads').style.display='flex'
}catch(e){$('.error').textContent=e.message}}
$('.input').oninput=e=>{if(e.target===type){$('#x').value='';$('#y').value='';if(Object.values(samples).some(z=>z[1]===a.value))return example()}draw()};$('#sample').onclick=example;bindFile()
if(custom){type.value=custom.type;title.value=custom.title;a.value=custom.data;if(custom.labels){$('#x').value=custom.labels[0];$('#y').value=custom.labels[1]}custom=null;draw()}else example()
$('#pin').onclick=()=>{if(pinned.length<6)pinned.push(figure);location.hash='panels'}
$('#svg').onclick=()=>save('GenomeLab.svg',figure,'image/svg+xml')
$('#png').onclick=()=>{let img=new Image(),c=document.createElement('canvas');c.width=2400;c.height=1620;img.onload=()=>{c.getContext('2d').drawImage(img,0,0,2400,1620);c.toBlob(b=>save('GenomeLab.png',b))};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(figure)}
}
function route(){
let key=location.hash.slice(1),match=key.match(/^(tool|demo)(\d+)$/)
$('nav').innerHTML=Object.entries(links).map(([k,v])=>'<a href="#'+k+'" class="'+(key===k||k==='rna'&&key in v13||k==='lab30'&&key.startsWith('lab')||match&&k===''?'active':'')+'">'+v+'</a>').join('')
scrollTo(0,0)
clearInterval(clock)
rnaThread?.terminate();genoThread?.terminate()
if(Object.hasOwn(publicationPages,key))publicationPage(key)
else if(key==='rna')beginRNA()
else if(key==='sybr'||key==='taq')primerPage(key)
else if(key==='validation')validationPage()
else if(key==='qc')studyQC()
else if(key==='panels')panelPage()
else if(key==='gwas')gwasPage()
else if(/^lab(3[0-9]|4[0-9]|50)$/.test(key))work(+key.slice(3))
else if(['learn','quiz','cases','contact','about'].includes(key))academy(key)
else if(match&&tools[+match[2]])tool(tools[+match[2]],match[1]==='demo')
else if(key==='studio')studio()
else if(key==='datasets'){category=-1;directory(true)}
else if(key==='reports'){page('Session reports','<p>The last ten runs are held in this tab until you clear them, reload or close the page. Download a report to keep its inputs, results and interpretation.</p>'+(historyList.length?'<button id=reset>Clear reports and inputs</button>'+historyList.map((r,i)=>'<details class=panel><summary>'+r.t.name+' · '+r.source+' · '+r.when+'</summary>'+report(r)+actions(i)+'</details>').join(''):'<div class=panel><h3>No analyses yet</h3><a href="#datasets">Run an example dataset</a></div>'));if($('#reset'))$('#reset').onclick=()=>{historyList=[];drafts={};figure=null;route()}}
else if(key==='methods'){page('Formula sheet','<div class=flex><input type=search placeholder="Find a method" aria-label="Find a method"><button onclick="print()">Print / PDF</button></div><br><div class=grid>'+[...tools,...bench].map(t=>'<article class=panel><h3><a href="#'+(t.id>=30?'lab':'tool')+t.id+'">'+t.name+'</a></h3><p>'+t.method+'</p><small>'+(t.note||t.fields)+'</small>'+ref(t.id)+'</article>').join('')+'</div>');$('input').oninput=e=>document.querySelectorAll('article').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(e.target.value.toLowerCase()))}
else if(key==='guide')page('Using GenomeLab','<div class=panel><h3>Start with a dataset</h3><p>Choose an <a href="#datasets">example</a> or replace the tool’s example with your own numbers. Use the first sheet of a values-only XLSX workbook, or plain UTF-8 XLSX first sheet (values only), CSV, TSV or TXT without headers, quotes, thousands separators or blank cells. Enter decimal points. Single lists are pooled. For genotype counts each line represents one biallelic diploid locus. For distances, regression and correlation each row is a matched pair.</p><h3>Review the output</h3><p>Methods and interpretations use fixed templates with calculated values. For multi-row calculations, the narrative illustrates the first row. Inspect every row in the CSV. Review formulas and validate independently for research use. Synthetic data are for teaching. This release is for exploratory work. Script downloads cover the original 34 analyses. New specialist analyses include methods, references, CSV results and editable reports.</p><h3>Files and privacy</h3><p>Calculations run locally in this page. Inputs stay in tab memory until cleared or reloaded. Downloaded HTML reports include input data. Word reports summarize outputs. Open HTML reports in a browser to print or save as PDF. Use summary tables of up to 10,000 rows, 50,000 numbers and 2 MB. Charts support up to 1,000 points. Genotype matrices accept 200 markers and 50,000 cells. Raw sequencing files and large cohorts require external processing. Select comparable measures on the same scale before plotting.</p><h3>Further learning</h3><a href="#methods">Formula sheet</a> · <a href="https://helix-atlas-genomics-guide.wildboat2.chatgpt.site">Helix Atlas field guide</a></div>')
else directory()
}
window.onhashchange=route;route()
