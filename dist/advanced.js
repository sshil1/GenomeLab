const pop='18,20,10,20\n6,20,12,20\n8,20,4,20',comm='20,10,2,1,0\n19,11,2,0,2\n2,6,15,10,2\n1,5,16,12,1',mapDemo='1,100,0,0,1,1,2,2\n1,200,0,0,1,2,2,2\n1,500,0,1,1,1,0,2\n1,800,0,2,1,0,1,2\n1,1300,1,2,0,0,1,1'
function module12(name,fields,data,method,refTitle,url){bench.push({id:30+bench.length,name,fields,data,method,reference:[refTitle,url]})}
const plinkURL='https://www.cog-genomics.org/plink/1.9/',veganURL='https://stat.ethz.ch/CRAN/web/packages/vegan/vegan.pdf'
module12('Hudson FST','Each locus has ALT copies A, total called copies A, ALT copies B, total called copies B.',pop,'Hudson FST was estimated as the ratio of summed sampling-corrected squared frequency differences to summed between-population mismatch probabilities. Negative estimates were retained.','Bhatia et al. · Estimating FST',pm(23861382))
module12('Nei genetic distance',bench[4].fields,pop,'For two populations, matched biallelic frequency vectors were concatenated over loci. Standard distance was −ln of their cosine similarity without small-sample correction.','Nei (1972) · Genetic distance','https://doi.org/10.1086/282771')
module12('Hardy–Weinberg exact test','AA, AB, BB counts per locus. Up to 20,000 animals per row.',gd,'Conditional genotype probabilities were enumerated at fixed allele counts. The two-sided exact p-value sums probabilities no larger than the observed probability. No mid-p adjustment was used.','Wigginton et al. (2005)',pm(15789306))
module12('LD decay','First row gives bin width in bp. Each subsequent row contains numeric chromosome, position in bp and animal dosages (0, 1, 2 or dot). Up to 500 sites.', '300\n'+mapDemo,'Within each chromosome, squared Pearson correlations of unphased dosages were averaged in distance bins using at least three pairwise complete animals and variable genotypes.','PLINK · Linkage disequilibrium',plinkURL+'ld')
module12('Runs of homozygosity','First row gives minimum markers, minimum span bp, maximum gap bp, assessed autosomal length bp. Then one row per marker with numeric chromosome, position and animal dosages.', '3,300,600,1500\n'+mapDemo,'Uninterrupted homozygous runs were split at missing or heterozygous calls, chromosome boundaries and gaps above the specified limit. FROH was the summed endpoint span divided by assessed length.','McQuillan et al. · Genomic homozygosity',pm(18760389))
module12('Allelic richness','First line gives the number of allele copies to draw. Then list allele counts per locus, one allele per column. Pad rows with zeros.','6\n5,4,2,1\n9,1,1,1\n3,3,3,3','Expected allele richness was the sum of hypergeometric inclusion probabilities under sampling without replacement at a common copy count.','Vegan · Rarefaction',veganURL)
module12('Trio compatibility','One locus per row. Enter two offspring alleles, two dam alleles and two candidate sire alleles as integers. Use a dot for a missing allele.','116,122,116,120,122,128\n124,130,124,128,132,134\n110,118,110,118,.,120','At each complete autosomal locus both maternal and paternal transmission orders were checked. Incompatible trios were counted under an error-free diploid model.','PLINK · Mendelian errors',plinkURL+'basic_stats#Mendel')
module12('Genomic inflation','Enter unadjusted 1 df chi-square statistics, one per test.','0.02,0.15,0.32,0.48,0.86,1.15,4.2','The median one-degree-of-freedom chi-square statistic was divided by the null median 0.4549364231.','Yang et al. · Genomic inflation',pm(21407268))
module12('Rarefaction curves','Sample rows and taxon count columns. Use integer counts and include zeros.',comm,'Expected observed taxa were summed from hypergeometric inclusion probabilities at up to 20 common depths without replacement.','Vegan · Rarefaction',veganURL)
module12('Bray–Curtis PCoA','3–100 sample rows and matching taxon count columns.',comm,'Classical scaling was applied to the double-centered squared Bray–Curtis dissimilarities. Axis percentages use the sum of positive eigenvalues. No correction was applied.','R · Classical scaling',rs('cmdscale'))
module12('Taxonomic composition','Sample rows and matched taxon columns, up to 30 samples and 20 taxa.',comm,'Each count was divided by its sample total and expressed as a percentage. Rows and taxa follow input order.','Vegan · Community data',veganURL)
module12('MA plot','One feature per row with positive normalized abundance in reference and comparison.','10,20\n30,15\n50,55\n150,170\n200,110\n1200,1300','M was log₂(comparison/reference) and A was the average of both log₂ abundances. No significance test or shrinkage was applied.','Bioconductor · Expression visualization','https://bioconductor.org/packages/release/bioc/html/limma.html')
module12('Expression clustering','2–60 feature rows and at least two sample columns. Use transformed expression values.','2,3,6,7\n3,5,10,11\n8,6,2,1\n9,9,3,2\n2,7,5,1','Features were standardized across samples and clustered by Euclidean distance with average linkage. The heatmap follows the resulting leaf order.','R · Hierarchical clustering',rs('hclust'))
module12('Enrichment plot','Term ID or label, overlap, list size, term size, universe size and adjusted p-value per row. Use commas or tabs. Maximum 30 terms.','Lipid metabolism,12,100,300,10000,0.003\nCell cycle,8,100,400,10000,0.04\nHeat response,6,100,150,10000,0.012','Fold enrichment was the observed hit fraction divided by the term fraction in the background. Supplied adjusted p-values were used without retesting.','Bioconductor · Enrichment plots','https://bioconductor.org/packages/release/bioc/html/enrichplot.html')
module12('PLINK import','Select matching SNP-major BED, BIM and FAM files together or enter a dosage matrix below. Up to 200 markers and 50,000 cells.','0,1,2\n1,.,2\n2,1,0\n1,0,1','PLINK SNP-major calls were represented as allele-two copy counts. Missing genotypes were excluded from called totals. Input order was preserved.','PLINK 1.9 · Binary format',plinkURL+'formats#bed')
module12('Multiallelic diversity','One locus per row. Enter counts for each allele, padding with zeros.','8,5,4,3\n12,6,2,0\n5,5,5,5','From allele frequencies, gene diversity was 1 − Σp², effective allele number was 1/Σp² and PIC subtracted the sum of 2pᵢ²pⱼ² over distinct unordered allele pairs from diversity.','Botstein et al. (1980)',pm(6247908))
function exactHW(a,b,c){
let n=a+b+c,k=2*Math.min(a,c)+b,weights=[],z=0
for(let h=k%2;h<=k;h+=2){let x=(k-h)/2,y=n-h-x;weights.push(z);if(h<k)z+=Math.log(4*x*y/((h+2)*(h+1)))}
let top=Math.max(...weights),pr=weights.map(x=>Math.exp(x-top))
return sum(pr.filter(x=>x<=pr[Math.floor(b/2)]*(1+1e-10)))/sum(pr)}
function rich(a,d){
let n=sum(a)
return sum(a.filter(Boolean).map(x=>{
if(n-x<d)return 1
let z=0
for(let j=0;j<Math.min(d,x);j++)z+=Math.log1p(-Math.max(d,x)/(n-j))
return -Math.expm1(z)}))}
function decodeBed(bytes,n,m){
let stride=Math.ceil(n/4)
check(n>0&&m>0&&n<=10000&&m<=200&&n*m<=50000,'Subset to 10,000 animals, 200 markers and 50,000 cells.')
check(bytes[0]===108&&bytes[1]===27&&bytes[2]===1&&bytes.length===3+stride*m,'Expect a SNP-major PLINK BED matching the BIM and FAM dimensions.')
return Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>[0,'.',1,2][(bytes[3+j*stride+(i>>2)]>>(2*(i%4)))&3]).join(',')).join('\n')}
function advanced(t,input){
let id=t.id,o=[],plot=[],labels=[],chart='Bar',description='',transfer,put=(k,x)=>o.push([k,x]),r=rows(input)
check(sum(r.map(z=>z.length))<=50000,'Maximum 50,000 cells.')
let opt=[37,38,39].includes(id)?r.shift().map(number):[]
let names=id===47?r.map(x=>x.shift()):[]
let a=r.map(x=>x.map(v=>v==='.'&&[37,38,40,48].includes(id)?null:number(v))),n=a.length,m=a[0]?.length
check(n&&m&&a.every(x=>x.length===m),'Enter equal-length data rows.')
let list=a.flat(),int=x=>Number.isSafeInteger(x)&&x>=0,dose=x=>[0,1,2,null].includes(x)
if(id<=35){
check(m===4&&a.every(([p,x,q,y])=>[p,x,q,y].every(int)&&x>=2&&y>=2&&p<=x&&q<=y),'Use valid copy counts with totals ≥2.')
let num=0,den=0,xy=0,xx=0,yy=0
for(let [u,x,v,y] of a){let p=u/x,q=v/y;num+=sq(p-q)-p*(1-p)/(x-1)-q*(1-q)/(y-1);den+=p*(1-q)+q*(1-p);xy+=p*q+(1-p)*(1-q);xx+=p*p+sq(1-p);yy+=q*q+sq(1-q)}
if(id===34){check(den>0,'No between-group mismatches.');put('Hudson FST',num/den);description='Across '+n+' loci the estimate was '+fmt(num/den)+'. Negative estimates can arise from sampling. Use independent population samples.'}
else{check(xy>0,'Zero identity gives infinite distance.');let I=Math.min(1,xy/Math.sqrt(xx*yy));put('Distance',-Math.log(I));put('Identity',I);description='Genetic identity was '+fmt(I)+' across '+n+' loci. Use harmonized allele orientations.'}
}else if(id===36){
check(m===3&&n<=500&&a.every(x=>counts(x)&&sum(x)<=20000),'Use up to 500 nonempty genotype count rows, each with ≤20,000 animals.')
a.forEach((x,i)=>put('Locus '+(i+1)+' exact p',exactHW(...x)))
description=o.filter(x=>x[1]<.05).length+' of '+n+' loci have unadjusted p < 0.05. Account for multiple testing and population structure.'
}else if(id===37||id===38){
check(opt.length===(id===37?1:4)&&opt.every(x=>int(x)&&x>0)&&m>=3&&n<=500&&a.every(([c,p,...x])=>int(c)&&c&&int(p)&&p&&x.every(dose)),'Check settings and use at most 500 mapped marker rows.')
a.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);check(a.every((x,i)=>!i||x[0]!==a[i-1][0]||x[1]!==a[i-1][1]),'Duplicate chromosome positions.')
if(id===37){
let bins=new Map()
for(let i=0;i<n;i++)for(let j=i+1;j<n&&a[j][0]===a[i][0];j++){
let x=[],y=[]
for(let k=2;k<m;k++)if(a[i][k]!=null&&a[j][k]!=null){x.push(a[i][k]);y.push(a[j][k])}
if(x.length<3||new Set(x).size<2||new Set(y).size<2)continue
let key=Math.floor((a[j][1]-a[i][1])/opt[0])*opt[0],b=bins.get(key)||[],u=mean(x),v=mean(y)
b.push(sq(sum(x.map((z,k)=>(z-u)*(y[k]-v))))/(sum(x.map(z=>sq(z-u)))*sum(y.map(z=>sq(z-v)))))
bins.set(key,b)}
check(bins.size,'No informative marker pairs.')
for(let [l,b] of [...bins].sort((x,y)=>x[0]-y[0])){put(l+' bp · mean r²',mean(b));put(l+' bp · pairs',b.length);plot.push([l,mean(b)])}
chart='Line';labels=['Bin start (bp)','Mean dosage r²'];description='Bin width is '+opt[0]+' bp. Upper limits are exclusive. Sparse bins can be unstable.'
}else{
let [min,bp,gap,total]=opt;check(min>=2,'Use at least two markers per run.')
for(let k=2;k<m;k++){let start=null,last=null,len=0,h=0
function finish(){if(start!==null&&last-start+1>=min&&a[last][1]-a[start][1]>=bp){let span=a[last][1]-a[start][1];len+=span;h++;put('Animal '+(k-1)+' · chr '+a[start][0]+' · '+a[start][1]+'–'+a[last][1]+' bp',span)}start=null}
a.forEach(([c,p],i)=>{if(start!==null&&(c!==a[last][0]||p-a[last][1]>gap))finish();if([0,2].includes(a[i][k])){if(start===null)start=i;last=i}else finish()});finish()
check(len<=total,'Runs exceed assessed length.');put('Animal '+(k-1)+' · runs',h);put('Animal '+(k-1)+' · FROH',len/total);plot.push([k-1,len/total])}
labels=['Animal','FROH'];description='Minimum '+min+' markers and '+bp+' bp, maximum gap '+gap+' bp, denominator '+total+' bp. Sparse arrays can miss short runs.'}
}else if([39,42,44,49].includes(id)){
check(a.every(counts),'Use nonnegative integer counts with positive row totals.')
let limit=Math.min(...a.map(sum))
if(id===39||id===42){
check(sum(list)<=2000000,'Use ≤2 million counts for exact rarefaction.')
if(id===39){check(opt.length===1&&int(opt[0])&&opt[0]>0&&opt[0]<=limit,'Draw size must be positive and no larger than the smallest total.');a.forEach((x,i)=>put('Locus '+(i+1),rich(x,opt[0])));description='Expected distinct alleles at '+opt[0]+' copies. Fractional results are expectations.'}
else{check(n<=12,'Use at most 12 samples.');chart='Rarefaction';labels=['Reads','Expected taxa'];let steps=Math.min(20,limit)
for(let j=1;j<=steps;j++){let d=Math.round(limit*j/steps),v=a.map(x=>rich(x,d));plot.push([d,...v]);v.forEach((x,i)=>put('Sample '+(i+1)+' · '+d+' reads',x))}
description='Curves end at the smallest library size of '+limit+' reads. A plateau alone cannot establish complete sampling.'}
}else if(id===44){check(n<=30&&m<=20,'Up to 30 samples × 20 taxa.');chart='Composition';labels=['Sample','Relative abundance (%)'];plot=a.map((x,i)=>x.map((v,j)=>{let p=100*v/sum(x);put('Sample '+(i+1)+' · taxon '+(j+1)+' (%)',p);return p}));description='Each sample sums to 100%. Relative shifts do not measure absolute abundance.'}
else{a.forEach((x,i)=>{let s=sum(x),p=x.map(z=>z/s),h=sum(p.map(sq)),k='Locus '+(i+1)+' · ';put(k+'alleles',p.filter(Boolean).length);put(k+'effective alleles',1/h);put(k+'He',1-h);put(k+'PIC',Math.max(0,1-h-h*h+sum(p.map(z=>z**4))));plot.push([i+1,1-h])});labels=['Locus','Gene diversity'];description='Effective allele numbers downweight rare alleles. Sampling affects rare-allele detection.'}
}else if(id===40){
check(m===6&&list.every(x=>x===null||int(x)),'Enter six integer alleles or dots per row.')
let complete=0,fail=0
a.forEach((x,i)=>{if(x.includes(null))return;complete++;let [u,v,c,d,e,f]=x,ok=[c,d].includes(u)&&[e,f].includes(v)||[c,d].includes(v)&&[e,f].includes(u);if(!ok)fail++;put('Locus '+(i+1)+' · incompatible',+!ok)})
check(complete,'No complete trio genotypes.');o.unshift(['Incompatible',fail],['Evaluated',complete],['Missing',n-complete]);plot=[['Compatible',complete-fail],['Incompatible',fail],['Missing',n-complete]];description=fail+' incompatible loci among '+complete+' complete trios. Confirm allele bins, dropout and mutation before excluding a parent. Compatibility does not establish parentage.'
}else if(id===41){check(list.every(x=>x>=0));let b=list.sort((x,y)=>x-y),med=(b[Math.floor(b.length/2)]+b[Math.floor((b.length-1)/2)])/2
put('Lambda GC',med/.4549364231195727);put('Tests',list.length);plot=[['λGC',med/.4549364231195727],['Null',1]];description='λGC = '+fmt(o[0][1])+'. Values above one may reflect structure, relatedness or polygenic signal. Use a genome-wide test set.'
}else if(id===43){
check(n>=3&&n<=100&&a.every(counts),'Use 3–100 nonempty count rows.')
let d=a.map(x=>a.map(y=>sq(sum(x.map((v,k)=>Math.abs(v-y[k])))/(sum(x)+sum(y))))),mu=d.map(mean),grand=mean(mu)
let ev=new mlMatrix.EVD(new mlMatrix.Matrix(d.map((x,i)=>x.map((v,j)=>-.5*(v-mu[i]-mu[j]+grand)))),{assumeSymmetric:true}),s=ev.realEigenvalues,V=ev.eigenvectorMatrix
check(s[n-2]>1e-12,'A second positive axis is required.')
plot=a.map((x,i)=>[n-1,n-2].map(k=>V.get(i,k)*Math.sqrt(s[k])))
labels=[n-1,n-2].map((k,j)=>{let v=100*s[k]/sum(s.filter(x=>x>0));put('Axis '+(j+1)+' (%)',v);return 'PCo'+(j+1)+' ('+v.toFixed(1)+'%)'})
plot.forEach(([x,y],i)=>{put('Sample '+(i+1)+' axis 1',x);put('Sample '+(i+1)+' axis 2',y)})
chart='Scatter';description=s.filter(x=>x< -1e-10).length+' negative eigenvalues. Distances may be distorted in two dimensions. Check library sizes before comparing groups.'
}else if(id===45){
check(m===2&&positive(list),'Both normalized values must be positive.')
plot=a.map(([x,y],i)=>{let l=Math.log2(x),h=Math.log2(y);put('Feature '+(i+1)+' · A',(l+h)/2);put('Feature '+(i+1)+' · M',h-l);return [(l+h)/2,h-l]})
chart='Scatter';labels=['Mean log₂ abundance','Log₂ fold change'];description=plot.filter(x=>x[1]>0).length+' of '+n+' features increased. Use independent statistical testing for inference.'
}else if(id===46){
check(n>=2&&n<=60&&m>=2&&m<=40,'Use 2–60 features and 2–40 samples.')
let z=a.map(x=>{let [mu,s]=stats(x);check(s>0,'Remove constant rows.');return x.map(y=>(y-mu)/s)}),dist=z.map(x=>z.map(y=>Math.sqrt(sum(x.map((v,i)=>sq(v-y[i])))))),c=z.map((_,i)=>[i])
while(c.length>1){let best=Infinity,h,k
for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){let v=mean(c[i].map(u=>mean(c[j].map(w=>dist[u][w]))));if(v<best){best=v;h=i;k=j}}
put('Merge '+(n-c.length+1)+' · distance',best);c[h]=c[h].concat(c[k]);c.splice(k,1)}
plot=c[0].map((j,i)=>{put('Heatmap row '+(i+1)+' · input feature',j+1);return z[j]});chart='Heatmap';labels=['Sample','Clustered feature'];description='Leaf order by input row is '+c[0].map(x=>x+1).join(', ')+'. Colors show within-feature standardized expression.'
}else if(id===47){
check(m===5&&n<=30&&names.every(x=>/^[\p{L}\d][\p{L}\d ._()+-]{0,65}$/u.test(x)),'Use short alphanumeric term names without commas, then five numeric fields.')
chart='Enrichment';labels=['Fold enrichment',''];plot=a.map(([h,l,k,N,p],i)=>{check([h,l,k,N].every(int)&&k*l>0&&h<=Math.min(l,k)&&l+k-h<=N&&p>=0&&p<=1,'Check overlap, term size, universe and adjusted p-values.');let f=h*N/(l*k);put(names[i]+' · fold',f);put(names[i]+' · adjusted p',p);return [names[i],f,p]})
description=plot.filter(x=>x[2]<=.05&&x[1]>1).length+' terms have fold enrichment above one and adjusted p ≤ 0.05. Check the background and multiple-testing family.'
}else if(id===50){check(m===1&&list.every(x=>x>=0&&x<=1),'One frequency from 0 to 1 per row.');let q=1;list.forEach((p,i)=>{q*=1-sq(1-p);put('Locus '+(i+1),sq(1-p))});o.unshift(['Combined probability',1-q]);description='The estimated probability of excluding a random unrelated male is '+fmt(100*(1-q))+'%. This is not the probability that a candidate is the sire.'}
else if(id===48){check(list.every(dose),'Use PLINK files or 0, 1, 2 and dot.');plot=a.map((x,i)=>[i+1,100*x.filter(v=>v!==null).length/m]);labels=['Animal','Call rate (%)'];put('Animals',n);put('Variants',m);put('Called genotypes',list.filter(x=>x!==null).length);transfer=input;description='Rows follow FAM order and columns follow BIM order. The second BIM allele need not be the alternate allele. Check the coding before interpretation.'}
check(o.length&&o.every(x=>Number.isFinite(x[1])),'Undefined estimate. Check inputs.')
return {o,plot:plot.length?plot:null,description,transfer,chart,labels}}
module12('Conditional paternity exclusion','Each row is an independent locus. Enter the summed reference frequency of all possible paternal alleles given the offspring and known dam (0–1).','0.20\n0.35\n0.15','At each locus the probability that a random unrelated male lacks every possible paternal allele was calculated as (1−p)² under Hardy–Weinberg equilibrium. Independent non-exclusion probabilities were multiplied across loci.','Paternity exclusion · Background',pm(16566769))
function plinkInput(){
let f=$('#file');f.multiple=true;f.accept='.bed,.bim,.fam,.txt,.csv,.tsv,.xlsx'
f.insertAdjacentHTML('beforebegin','<label><input type=checkbox id=verifiedDiploid> PLINK import only · I verified diploid cattle or goat autosomes 1–29 and matching file order.</label>')
let old=f.onchange
f.onchange=async e=>{
let files=[...f.files];if(!files.some(x=>/\.(bed|fam|bim)$/i.test(x.name)))return old(e)
let a=$('textarea');f.value=''
try{
let [b,m,s]=['bed','bim','fam'].map(k=>files.find(x=>x.name.toLowerCase().endsWith('.'+k)))
check(files.length===3&&b&&m&&s&&new Set(files.map(x=>x.name.slice(0,-4))).size===1&&files.every(x=>x.size<=2e6),'Select matching .bed, .bim and .fam files together, each ≤2 MB.')
check($('#verifiedDiploid').checked,'Confirm the PLINK data scope and order before loading files.')
let meta=async f=>{let lines=(await f.text()).trim().split(/\r?\n/);check(lines.every(x=>x.trim().split(/\s+/).length===6),'Each BIM and FAM row must have six fields.');return lines.length}
const n=await meta(s),k=await meta(m)
check(n*k<=50000&&k<=200,'Use Study dashboards for larger trios.')
await scan(files,0,0,()=>{})
a.value=decodeBed(new Uint8Array(await b.arrayBuffer()),n,k);a.oninput();$('#source').textContent='PLINK 1 · allele-two dosage'
}catch(err){a.value='';a.oninput();$('.error').textContent=err.message}
}}
function draftText(r){return r.edits||[methodsText(r),summary(r),cite(r.t.id).join(' · '),r.t.name+' for '+r.source.toLowerCase()+'. '+(r.labels?.filter(Boolean).length?'Axes show '+r.labels.filter(Boolean).join(' and ')+'. ':'')+(r.t.id>=34?r.description:r.t.note||r.t.method)]}
function editor(i){let r=historyList[i];return '<details><summary>Edit methods, interpretation, reference and legend</summary><p>Changes apply to Word and HTML exports for this run. Review the legend against your final figure.</p>'+draftText(r).map((v,j)=>'<label>'+['Methods','Interpretation','Reference','Figure legend'][j]+'<textarea rows="4" oninput="editRun('+i+','+j+',this.value)">'+esc(v)+'</textarea></label>').join('')+'</details>'}
function editRun(i,j,v){let r=historyList[i];r.edits=draftText(r);r.edits[j]=v}
const developer='Dr Sharadindu Shil',affiliation='Centre for Laboratory Animal Research and Training',org='West Bengal Livestock Development Corporation Limited'
function profile(){
page('Developer & affiliation','<div class="split identity"><article class=panel><h2>'+developer+'</h2><p>BVSc &amp; AH (Gold Medalist)<br>MVSc (Gold Medalist)</p><h3>Independent developer · GenomeLab</h3><p>Molecular Biologist and Associate Project Director<br>'+affiliation+' (CLART)<br>'+org+'</p><p>Research interests include Black Bengal goat genomics, SNP genotyping, animal breeding and rumen microbiome analysis.</p><a class=button href="#contact">Contact the developer</a></article><article class=panel><h2>CLART · CG-SPARK</h2><p>CLART Genomics – Sequencing, Precision, Analysis, Research &amp; Knowledge</p><p>'+org+'<br>A Government of West Bengal undertaking<br>Animal Resources Development Department</p><p>B-14, Block B, Buddha Park, Kalyani, West Bengal 741235, India</p><h3>GenomeLab 1.4.2</h3><p>Teaching and exploratory analysis for livestock researchers. Review assumptions and verify outputs independently before publication. Dr Sharadindu Shil independently developed GenomeLab as open-source scientific software. CLART is his professional affiliation. No institutional endorsement is implied.</p><p>Interactive analyses run locally. Downloaded Linux workflows run separately. Quiz scores use local storage. JSZip handles workbooks and Word reports. Matrix operations use ml-matrix.</p><a href="#guide">Data and methods</a> · <a href="https://wbldc.in/">WBLDCL</a></article></div>')}
