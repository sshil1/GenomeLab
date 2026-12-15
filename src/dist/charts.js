const formats={
 Manhattan:'Chromosome, position in bp, p-value. Chromosomes follow first appearance. The dashed line marks the chosen family-wise α divided by the total number of tests.',
 'Q–Q':'Raw p-values, one per row. The diagonal indicates the uniform expectation.',
 Box:'Group, measurement. Whiskers reach the last data within 1.5 IQR.',
 Violin:'Group, measurement. Gaussian density with bandwidth 1.06 × SD × n⁻⁰·². The dot marks the median.',
 PCA:'Sample rows × feature columns. PCA uses centered and scaled data. Dots mark missing values.'
}
function extras(){
let groupData=['Goat A','Goat B','Goat C'].flatMap((k,j)=>[3,5,6,7,9,9,11,13,14,20].map((v,i)=>k+','+(v+j*4+(i*j)%4))).join('\n')
let gwas=Array.from({length:180},(_,i)=>[1+Math.floor(i/30),10000+(i%30)*2070,[52,73,110].includes(i)?1e-7:((i*47)%181+1)/182].join(',')).join('\n')
Object.assign(samples,{Manhattan:['Synthetic goat association study',gwas],'Q–Q':['Association p-values',gwas.split('\n').map(x=>x.split(',')[2]).join('\n')],Box:['Marker depth by animal',groupData],Violin:['Marker depth by animal',groupData],PCA:['Sample structure',matrixDemo]})
}
function special(k,r,col,txt,emit){
let line=(x,y,u,v,st='#ccd9ed',w=1,d='')=>emit('<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+st+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>')
let point=(x,y,z,c=col)=>emit('<circle cx="'+x+'" cy="'+y+'" r="4.3" fill="'+c+'" opacity=".86"><title>'+esc(z)+'</title></circle>')
let X,Y
function axes(l,u,b,t,cats=false){
check(u>l&&t>b,'Use variable data across the selected axes.')
X=x=>105+650*(x-l)/(u-l);Y=y=>435-345*(y-b)/(t-b)
for(let i=0;i<=5;i++){line(105,435-69*i,755,435-69*i);txt(64,440-69*i,+(b+(t-b)*i/5).toPrecision(3),14);if(!cats)txt(105+130*i,460,+(l+(u-l)*i/5).toPrecision(3),14)}
}
function log(x){let p=number(x);check(p>0&&p<=1,'Require 0 < p ≤ 1.');return -Math.log10(p)}
if(k==='PCA'){
let {plot,labels}=analyze(bench[3],r.map(x=>x.join(',')).join('\n'))
let bounds=d=>{let a=plot.map(z=>z[d]),m=Math.max(...a.map(Math.abs))*1.08;return [-m,m]}
axes(...bounds(0),...bounds(1));line(X(0),90,X(0),435);line(105,Y(0),755,Y(0))
txt(430,72,labels.join('    /    '));plot.forEach(([x,y],i)=>{point(X(x),Y(y),'Sample '+(i+1)+' · '+fmt(x)+', '+fmt(y));if(plot.length<=20)txt(X(x),Y(y)-8,i+1,14)})
}else if(k==='Q–Q'){
check(r.every(x=>x.length===1),'Use one p-value per row.')
let a=r.map(x=>log(x[0])).sort((x,y)=>y-x),n=a.length,top=Math.max(a[0],Math.log10(2*n))*1.04
axes(0,top,0,top);line(105,435,755,90,'#e4753d',2,'6 4')
a.forEach((y,i)=>point(X(Math.log10(n/(i+.5))),Y(y),'Rank '+(i+1)+' · '+fmt(y)))
}else if(k==='Manhattan'){
let alpha=Number($('#alpha').value);check(alpha>0&&alpha<1,'Use a family-wise α between zero and one, excluding endpoints.')
let groups=new Map(),cut=Math.log10(r.length/alpha),top=cut
txt(425,70,'Bonferroni threshold · p = '+fmt(alpha/r.length)+'   ·   '+r.length+' tests',15)
for(let a of r){check(a.length===3&&a[0]&&Number.isSafeInteger(number(a[1]))&&+a[1]>0,'Use chromosome, positive integer position and p-value.')
let y=log(a[2]);top=Math.max(top,y);if(!groups.has(a[0]))groups.set(a[0],[]);groups.get(a[0]).push([+a[1],y])}
let offset=0,bands=[]
for(let [chr,z] of groups){let len=Math.max(...z.map(x=>x[0]));bands.push({chr,offset,len,z});offset+=len}
axes(0,offset,0,top*1.12,true);line(105,Y(cut),755,Y(cut),'#c45520',2,'6 4')
bands.forEach(({chr,offset,len,z},j)=>{if(j%Math.ceil(bands.length/25)===0)txt(X(offset+len/2),463,chr.slice(0,6),13)
z.forEach(([x,y])=>point(X(x+offset),Y(y),chr+' · '+x+' · '+fmt(y),j%2?'#576081':col))})
}else{
let g=new Map()
for(let a of r){check(a.length===2&&a[0],'Enter group and measurement pairs.');if(!g.has(a[0]))g.set(a[0],[]);g.get(a[0]).push(number(a[1]))}
check(g.size<=10,'Use at most ten groups.')
let all=[...g.values()].flat(),min=Math.min(...all),max=Math.max(...all),pad=(max-min)*.09||1
axes(0,g.size,min-pad,max+pad,true)
let j=0
for(let [name,z] of g){
let x=X(j+++.5),w=Math.min(82,235/g.size),n=z.length
check(n>=2,'Each group needs at least two observations.')
z.sort((a,b)=>a-b)
let q=p=>{let h=p*(n-1);return z[Math.floor(h)]+(h%1)*(z[Math.ceil(h)]-z[Math.floor(h)])}
let l=q(.25),m=q(.5),u=q(.75),iq=u-l
txt(x,459,name.slice(0,Math.min(22,Math.floor(70/g.size))),14);txt(x,478,'n = '+n,13)
if(k==='Box'){
let a=z.find(v=>v>=l-1.5*iq),b=z.filter(v=>v<=u+1.5*iq).at(-1)
line(x,Y(a),x,Y(b),col,2);for(let v of [a,b])line(x-w/2,Y(v),x+w/2,Y(v),col,2)
emit('<rect x="'+(x-w)+'" width="'+2*w+'" y="'+Y(u)+'" height="'+(Y(l)-Y(u))+'" fill="white" stroke="'+col+'" stroke-width="2"/>')
line(x-w,Y(m),x+w,Y(m),col,4);z.filter(v=>v<a||v>b).forEach(v=>point(x,Y(v),v))
}else{
let h=1.06*stats(z)[1]*n**(-.2);check(h>0,'Each violin requires variation.')
let a=Array.from({length:101},(_,i)=>{let v=z[0]+i*(z.at(-1)-z[0])/100;return [Y(v),sum(z.map(t=>Math.exp(-.5*sq((v-t)/h))))]}),mx=Math.max(...a.map(v=>v[1]))
let path=[...a.map(([y,d])=>[x+w*d/mx,y]),...a.reverse().map(([y,d])=>[x-w*d/mx,y])]
emit('<polygon points="'+path.join(' ')+'" fill="'+col+'" fill-opacity=".32" stroke="'+col+'"/>');point(x,Y(m),m)
}
}}
}
function newCharts(){
for(let [id,hint] of [[42,'Depth followed by expected richness for each sample.'],[44,'Sample rows of taxon percentages totaling 100.'],[47,'Term, fold enrichment, adjusted p-value.']]){
let t=bench[id-30],z=advanced(t,t.data);formats[z.chart]=hint;samples[z.chart]=[t.name,z.plot.map(x=>x.join(',')).join('\n')]
}}
function extraChart(k,r,col,txt,emit){
let n=r.length,m=r[0].length,pal=i=>'hsl('+((i*137+186)%360)+',58%,'+(38+12*(i%2))+'%)'
check(r.every(x=>x.length===m),'Use equal-width rows.')
if(k==='Enrichment'){
check(n<=30&&m===3,'Enter up to 30 terms with fold enrichment and adjusted p.')
let data=r.map(([name,v,p])=>[name,number(v),number(p)]),max=Math.max(1,...data.map(z=>z[1]))
txt(405,72,'Teal indicates adjusted p ≤ 0.05 · dashed line marks 1×',15)
let x=v=>270+450*v/max
emit('<path d="M'+x(1)+' 88v364" stroke="#788ba0" stroke-dasharray="4 4"/>')
data.forEach(([name,v,p],j)=>{check(v>=0&&p>=0&&p<=1);let y=90+350*(j+.5)/n
txt(140,y+4,name.slice(0,30),Math.min(14,330/n));emit('<line x1="270" x2="'+x(v)+'" y1="'+y+'" y2="'+y+'" stroke="#b6c6da"/><circle cx="'+x(v)+'" cy="'+y+'" r="5" fill="'+(p<=.05?'#008473':'#94a3b8')+'"><title>'+esc(name)+' · '+fmt(v)+'× · adjusted p '+p+'</title></circle>')})
for(let j=0;j<=5;j++)txt(x(max*j/5),475,fmt(max*j/5),14)
return}
let a=r.map(x=>x.map(number)),stack=k==='Composition',count=stack?m:m-1
check(count>0&&count<=20&&a.flat().every(x=>x>=0),'Use 1–20 nonnegative series.')
let max=stack?100:Math.max(1,...a.flatMap(z=>z.slice(1))),Y=y=>430-335*y/max
for(let i=0;i<=5;i++){let y=Y(i*max/5);txt(68,y+5,+(max*i/5).toFixed(2),14);emit('<path d="M105 '+y+'h540" stroke="#dce4eb"/>')}
for(let j=0;j<count;j++){emit('<rect x="662" y="'+(92+18*j)+'" width="12" height="12" fill="'+pal(j)+'"/>');txt(726,103+j*18,(stack?'Taxon ':'Sample ')+(j+1),14)}
if(stack){check(n<=30&&a.every(z=>Math.abs(sum(z)-100)<.05),'Each sample must total 100% (up to 30 samples).')
a.forEach((z,i)=>{let b=0;txt(105+(i+.5)*540/n,456,i+1,13);z.forEach((v,j)=>{b+=v;emit('<rect x="'+(105+(i+.1)*540/n)+'" y="'+Y(b)+'" width="'+432/n+'" height="'+335*v/100+'" fill="'+pal(j)+'"><title>Sample '+(i+1)+' · taxon '+(j+1)+' · '+fmt(v)+'%</title></rect>')})})}
else{let top=Math.max(...a.map(z=>z[0]));check(top>0,'Provide positive depths.');for(let i=0;i<=5;i++)txt(105+i*108,458,fmt(top*i/5),14)
for(let j=1;j<m;j++)emit('<polyline points="105,430 '+a.map(z=>(105+540*z[0]/top)+','+Y(z[j])).join(' ')+'" stroke="'+pal(j-1)+'" fill="none" stroke-width="3"/>')}
}
function inspectChart(k){
if(k!=='Manhattan')return
let box=$('#plot'),p=document.createElement('p')
let data=rows($('#chart').value),hits=data.filter(x=>+x[2]<=+$('#alpha').value/data.length).sort((a,b)=>a[2]-b[2])
let msg=document.createElement('details');msg.innerHTML='<summary>'+hits.length+' markers at or below threshold</summary><div class=scroll><table><tr><th>Chr</th><th>Position</th><th>p</th></tr>'+hits.map(z=>'<tr>'+z.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</table></div>';box.append(msg)
p.textContent='Select a marker to inspect its chromosome, position and −log₁₀(p).';box.append(p)
box.querySelectorAll('circle').forEach(c=>{c.tabIndex=0;c.style.cursor='pointer';c.onclick=c.onfocus=()=>{box.querySelectorAll('circle').forEach(b=>b.setAttribute('r',4));c.setAttribute('r',9);p.textContent='Chromosome · position · −log₁₀(p)   '+c.textContent}})}
function gwasPage(){extras();custom={title:samples.Manhattan[0],data:samples.Manhattan[1],type:'Manhattan',labels:['Chromosome','−log₁₀(p)']};studio();$('#plot').parentNode.insertAdjacentHTML('beforeend','<br><a class=button href="#lab41">Calculate genomic inflation from χ² statistics</a>')}
