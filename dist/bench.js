const matrixDemo='0,0,1,2,0,1\n0,1,0,2,0,1\n1,0,0,2,1,0\n0,0,1,1,0,0\n2,1,2,0,1,2\n2,2,2,0,2,1\n1,2,1,0,2,2\n2,2,.,1,2,2'
const fastaDemo='>goat_A\nACGTTGGCCAAATTNN\n>goat_B\nCCGGTTAACCGG\n>goat_C\nTTGCAAGT'
const vcfDemo='##fileformat=VCFv4.2\n##FORMAT=<ID=GT,Number=1,Type=String,Description="Genotype">\n#CHROM POS ID REF ALT QUAL FILTER INFO FORMAT G1 G2 G3 G4\n1 120 s1 A G 60 PASS . GT 0/0 0/1 1/1 0/0\n1 450 s2 T C 55 PASS . GT 0/0 0/0 1/1 0/1\n2 720 s3 G T 40 PASS . GT 1/1 0/1 0/0 ./.\n2 880 s4 AC A 44 PASS . GT 0/1 0/1 0/0 1/1'.replace(/^(?!##).+$/gm,l=>l.replaceAll(' ','\t'))
const bench=[
['SNP workbench','One animal per row and one marker per column. Use 0, 1 or 2 alternate copies and a dot for missing calls. No headers.','Marker and sample call rates used all entries. Alternate allele frequency and observed heterozygosity used called diploid genotypes. Expected heterozygosity was 2pq and PIC was 2pq(1−pq).',matrixDemo],
['FASTA summary','Nucleotide FASTA with unique identifiers and IUPAC DNA letters.','Sequence lengths included ambiguous bases. GC percentages used only A, C, G and T. Other IUPAC DNA symbols were counted as ambiguous.',fastaDemo],
['VCF summary','Plain VCF with a #CHROM header. For genotype transfer, include diploid GT calls.','All records were counted regardless of FILTER. Single alternate ACGT substitutions were classified by transition or transversion. Transfer uses only PASS biallelic SNPs with genotype columns.',vcfDemo],
['Principal component analysis','Numeric matrix without headers. Rows are samples and columns are features. A dot marks missing data.','Missing values were replaced with column means. Constant and empty columns were excluded. Retained features were centered and scaled to unit sample variance before singular value decomposition.',matrixDemo]
].map(([name,fields,method,data],i)=>({id:i+30,name,fields,method,data}))
function analyze(t,input){
check(input.trim()&&input.length<=2000000,'Enter a nonempty file up to 2 MB.')
let o=[],transfer,labels,description,plot,put=(k,v)=>o.push([k,v])
if(t.id===31){
let records=input.trim().split(/^>/m);check(!records.shift().trim()&&records.length&&records.length<=2000,'Start records with > and use up to 2,000 sequences.')
let ids=new Set(),total=0,amb=0,gc=0,lens=[]
for(let part of records){
 let [h,...lines]=part.split(/\r?\n/),id=h.trim().split(/\s+/)[0],seq=lines.join('').replace(/\s/g,'').toUpperCase()
 check(id&&!ids.has(id)&&/^[ACGTRYSWKMBDHVN]+$/.test(seq),'Check for empty sequences, invalid DNA letters or repeated IDs.')
 ids.add(id);let n=seq.length,b=seq.replace(/[ACGT]/g,'').length,g=seq.replace(/[^CG]/g,'').length
 total+=n;amb+=b;gc+=g;lens.push(n);let tag='Record '+ids.size
 put(tag+' bp',n);put(tag+' ambiguous',b);if(n>b)put(tag+' GC (%)',100*g/(n-b))
}
o.unshift(['Records',ids.size],['Total bp',total],['Ambiguous bases',amb])
if(total>amb)o.splice(3,0,['Pooled GC (%)',100*gc/(total-amb)])
description=ids.size+' records span '+total+' bases, including '+amb+' ambiguous calls. Records follow input order. GC is omitted where all bases are ambiguous.'
transfer=lens.join('\n');plot=lens.map((n,i)=>[i+1,n])
}else if(t.id===32){
 let lines=input.trim().split(/\r?\n/).filter(x=>x.trim()&&!x.startsWith('##')),head=lines.shift()?.split(/\s+/)
 check(head?.slice(0,8).join(' ')==='#CHROM POS ID REF ALT QUAL FILTER INFO'&&lines.length&&lines.length<=10000,'Expected #CHROM through INFO and 1–10,000 variants.')
 let ns=Math.max(0,head.length-9),cols=[],ti=0,tv=0,indel=0,pass=0,other=0,skip=0
 check(!ns||head[8]==='FORMAT'&&new Set(head.slice(9)).size===ns,'Check FORMAT or duplicate sample names.')
 for(let line of lines){
 let a=line.trim().split(/\s+/),[,pos,,r,b,,f,,format]=a
 check(a.length===head.length&&/^[1-9]\d*$/.test(pos)&&r&&b&&r!==b,'Check VCF row width, alleles and position.')
 if(f==='PASS')pass++
 if(!/^[ACGT]$/.test(r)||!/^[ACGT]$/.test(b)){if(/^[ACGT]+$/.test(r)&&/^[ACGT]+$/.test(b)&&r.length!==b.length)indel++;else other++;continue}
 if(['AG','GA','CT','TC'].includes(r+b))ti++;else tv++
 let i=format?.split(':').indexOf('GT')
 if(ns&&f==='PASS'&&i>=0){
 let values=a.slice(9).map(x=>x.split(':')[i]||'.')
 if(!values.every(x=>x==='.'||/^[01.][|/][01.]$/.test(x))){skip++;continue}
 cols.push(values.map(x=>x.includes('.')?'.':+x[0]+ +x[2]))
 }}
 o=[['Records',lines.length],['PASS',pass],['Samples',ns],['Transitions',ti],['Transversions',tv],['Biallelic length changes',indel],['Other records',other],['Transferable SNPs',cols.length],['Unsupported GT sites',skip]]
 if(tv)put('Ti/Tv',ti/tv)
 description=(ti+tv)+' single nucleotide substitutions were counted. '+(tv?'Ti/Tv = '+fmt(ti/tv)+'.':'Ti/Tv is undefined without transversions.')+' '+cols.length+' sites are eligible for the SNP matrix in original sample and variant order. Partial calls become missing. Check genotype quality separately.'
 if(cols.length&&cols.length<=200&&ns<=10000&&cols.length*ns<=50000)transfer=Array.from({length:ns},(_,i)=>cols.map(c=>c[i]).join(',')).join('\n')
 else if(cols.length)description+=' Subset this file to the matrix size limit to enable transfer.'
 plot=[['Transitions',ti],['Transversions',tv],['Length changes',indel],['Other',other]]
}else{
 let a=rows(input).map(row=>row.map(x=>x==='.'?null:number(x))),n=a.length,m=a[0].length
 check(n*m<=50000&&a.every(x=>x.length===m),'Use a rectangular matrix up to 50,000 cells.')
 let cols=a[0].map((_,i)=>a.map(x=>x[i])),called=x=>x.filter(y=>y!==null)
 if(t.id===30){
 check(a.flat().every(x=>[0,1,2,null].includes(x)),'SNP dosage must be 0, 1, 2 or a dot.')
 let rate=100*called(a.flat()).length/(m*n),empty=0,fixed=0
 put('Animals',n);put('Markers',m);put('Call rate (%)',rate);plot=[]
 cols.forEach((col,j)=>{let d=called(col),k='SNP '+(j+1)+' · ';put(k+'call (%)',100*d.length/n)
 if(!d.length){empty++;return}
 let p=mean(d)/2,h=2*p*(1-p);if(h===0)fixed++
 put(k+'ALT frequency',p);put(k+'MAF',Math.min(p,1-p));put(k+'Ho',d.filter(x=>x===1).length/d.length);put(k+'He',h);put(k+'PIC',h*(1-h/2));plot.push([j+1,Math.min(p,1-p)])})
 a.forEach((x,i)=>put('Animal '+(i+1)+' · call (%)',100*called(x).length/m))
 description=fmt(rate)+'% of genotypes were called. '+empty+' markers have no calls and '+fixed+' are monomorphic among called samples. Rows and markers are numbered in input order. Review low call rates before interpreting diversity.'
 transfer=input
 }else{
 check(n>=3&&m>=2&&n<=1000,'PCA requires 3–1,000 samples and at least two features.')
 let keep=[]
 for(let col of cols){let valid=called(col);if(!valid.length||Math.min(...valid)===Math.max(...valid))continue
 let mu=mean(valid),sd=Math.sqrt(sum(valid.map(x=>sq(x-mu)))/(n-1));keep.push(col.map(x=>x===null?0:(x-mu)/sd))}
 check(keep.length>=2,'At least two variable features are needed.')
 let mat=new mlMatrix.Matrix(keep).transpose(),sv=new mlMatrix.SVD(mat,{autoTranspose:true}),s=sv.diagonal,u=sv.leftSingularVectors
 check(s[1]>1e-12*s[0],'A second independent component is required.')
 let v=s.slice(0,2).map(x=>100*x*x/sum(s.map(sq)))
 put('PC1 variance (%)',v[0]);put('PC2 variance (%)',v[1]);put('Retained features',keep.length)
 plot=a.map((_,i)=>s.slice(0,2).map((z,j)=>u.get(i,j)*z))
 plot.forEach(([x,y],i)=>{put('Sample '+(i+1)+' PC1',x);put('Sample '+(i+1)+' PC2',y)})
 labels=v.map((x,i)=>'PC'+(i+1)+' ('+x.toFixed(1)+'%)')
 description='The first two components explain '+fmt(sum(v))+'% of standardized variation across '+n+' samples. '+(m-keep.length)+' columns were dropped. Separation may reflect batch, relatedness or missingness.'
 }}
 check(o.every(x=>Number.isFinite(x[1])),'Check input magnitude.')
 return {o,description,transfer,plot,labels}
}
function methodsText(r){
let id=r.t.id,z=r.input.trim().split(/\r?\n/).filter(x=>x.trim()),n=z.length,extra=''
if([37,38,39].includes(id)){let v=rows(z.shift())[0];n--;extra=id===37?' Bin width was '+v[0]+' bp.':id===38?' Minimum run length was '+v[1]+' bp with ≥'+v[0]+' markers, ≤'+v[2]+' bp gaps and an assessed length of '+v[3]+' bp.':' Draw size was '+v[0]+' allele copies.'}
if(id===31)extra=' The input contained '+r.o[0][1]+' sequences.'
else if(id===32)extra=' The input contained '+r.o[0][1]+' records.'
else if(id>=30)extra+=' The analysis used '+n+' data rows.'
return 'GenomeLab (HelixLab 1.2) was used for '+r.t.name+'. '+r.t.method+extra+(r.t.id===22||r.t.id===23?' Adjusted p-values were summarized at 0.05.':'')}
function summary(r){return r.description||interpret(r.t,r.o)}
function sendTo(i){let r=historyList[i],id=r.t.id===48?30:[33,2,30][r.t.id-30];drafts[id]=r.transfer;location.hash=id===2?'tool2':'lab'+id}
function work(id){
let t=bench[id-30]
page('Genomics workbench','<div class=flex><select aria-label="Select analysis" onchange="location.hash=this.value">'+bench.map(x=>'<option value="lab'+x.id+'" '+(x.id===id?'selected':'')+'>'+x.name+'</option>').join('')+'</select><a href="#methods">All methods</a><a href="#qc">Large PLINK files & QC</a></div><div class=split><div class="panel input"><h2>'+t.name+'</h2><p>'+t.fields+'</p><div class=flex>'+file+'<button id=sample>Load example</button><button id=clear>Clear</button></div><textarea aria-label="Data" rows=10>'+esc(drafts[id]??t.data)+'</textarea><small id=source></small><div class=error role=alert></div><button class="primary wide" id=run>Run analysis</button><button id=raw>Download input</button><p><small>2 MB · '+(id===31?'FASTA text':id===32?'Uncompressed VCF':'CSV, TSV or first XLSX sheet · values only · up to 200 columns and 50,000 cells')+'</small></p></div><div id=result class=panel aria-live=polite></div></div>')
let a=$('textarea'),res=$('#result')
a.oninput=()=>{drafts[id]=a.value;$('.error').textContent='';$('#source').textContent=a.value===t.data?'Synthetic example':'Custom or transferred input';res.innerHTML='<h3>How it works</h3><p>'+t.method+'</p>'+ref(id)}
$('#sample').onclick=()=>{a.value=t.data;a.oninput()};$('#clear').onclick=()=>{a.value='';a.oninput()};$('#raw').onclick=()=>save('GenomeLab.'+(id===31?'fa':id===32?'vcf':'txt'),a.value)
$('#run').onclick=()=>{a.oninput();try{let r={t,input:a.value,source:$('#source').textContent,when:new Date().toLocaleString(),...(id>=34?advanced:analyze)(t,a.value)}
historyList.unshift(r);historyList.length=Math.min(10,historyList.length);res.innerHTML=report(r)+actions(0);if(innerWidth<950)res.scrollIntoView()}catch(e){$('.error').textContent=e.message}}
bindFile();if(id===48)plinkInput();a.oninput()
}
