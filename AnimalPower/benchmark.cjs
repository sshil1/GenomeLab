// Independent reference computation. No production helper is reused.
const fs=require('node:fs')
const code=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('const $=')[0]
const plan=Function(code.slice(code.indexOf('function lg'))+';return plan')()
function Q(z){
let t=1/(1+.2316419*Math.abs(z)),v=.3989422804014327*Math.exp(-z*z/2)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
return z<0?1-v:v}
function critical(tail,a){let lo=0,hi=20;for(let i=0;i<45;i++){let m=(lo+hi)/2;if(tail(m,0)>a)lo=m;else hi=m}return hi}
function normal(c,d){return Q(c-d)+Q(c+d)}
let cache=new Map()
function tRef(df,a,shift){
let key=df+'/'+a
if(!cache.has(key)){
let xs=[],ws=[],total=0
// Integrate over sqrt(chi square), normalising the density numerically
for(let i=0;i<=800;i++){let z=i*(Math.sqrt(df)+11)/800,w=(i===0?0:i===800?1:i%2?4:2)*Math.exp((df-1)*Math.log(z/Math.sqrt(df))+(df-z*z)/2)
xs.push(z/Math.sqrt(df));ws.push(w);total+=w}
function tail(c,d){let s=0;for(let i=0;i<xs.length;i++)s+=ws[i]*normal(c*xs[i],d);return s/total}
let crit=critical(tail,a);cache.set(key,d=>tail(crit,d))}
return cache.get(key)(shift)}
function f2Ref(df,a,lambda){
 // Numerator df 2. Integrate the integer gamma tail using the denominator Laplace transform.
 let b=df/2,r=1-Math.pow(a,1/b),term=a,tail=a,w=Math.exp(-lambda/2),s=w*a
 for(let j=1;j<800;j++){term*=r*(b+j-1)/j;tail+=term;w*=lambda/(2*j);s+=tail*w}
 return s}
let results=['design,n,alpha,effect,calculated,reference,absolute_error'],maximum=0,by={}
for(let design of ['Two groups','One sample','Paired','Interaction','ANOVA','Regression','Proportions','Correlation'])
for(let n of [8,12,16,20,25,32,45,64,80,100])
for(let alpha of [.01,.025,.05,.1])
for(let effect of [.1,.2,.35,.5,.75]){
 let x={mode:'Find power',available:n,design,SD:1,difference:effect,means:[-effect,0,effect].join(','),rsquared:effect/2,predictors:2,rho:effect,control:.25,treated:.25+effect/2,alpha,tests:1,loss:0,unit:'Animal',visits:1,types:1,replicates:1}
 let p=plan(x).p,ref
 if(design==='ANOVA')ref=f2Ref(3*(n-1),alpha,2*n*effect**2)
 else if(design==='Regression')ref=f2Ref(n-3,alpha,n*x.rsquared/(1-x.rsquared))
 else if(design==='Correlation'||design==='Proportions'){
 let d=design==='Correlation'?Math.log((1+effect)/(1-effect))*Math.sqrt(n-3)/2:Math.sqrt(2*n)*(Math.acos(Math.sqrt(x.control))-Math.acos(Math.sqrt(x.treated)))
 ref=normal(critical(normal,alpha),d)
 }else{
 let arms=design==='Interaction'?4:design==='Two groups'?2:1
 ref=tRef(arms*(n-1),alpha,effect*Math.sqrt(n/arms))}
 let err=Math.abs(p-ref)
 if(!isFinite(err))throw Error('Nonfinite result')
 maximum=Math.max(maximum,err);by[design]=Math.max(by[design]||0,err)
 results.push([design,n,alpha,effect,p,ref,err].join(','))}
console.log({cases:results.length-1,maximum,by})
if(maximum>0.00001)throw Error('Absolute error over 1e-5')
fs.writeFileSync(__dirname+'/benchmark.csv',results.join('\n')+'\n')
