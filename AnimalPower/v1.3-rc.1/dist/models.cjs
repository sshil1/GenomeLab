const fs=require('fs'),path=require('path'),s=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
const fn=Function(s.slice(s.indexOf('function lg'),s.indexOf('const $=id'))+s.slice(s.indexOf('function specialPlan'),s.indexOf("$('extraForm').oninput"))+';return specialPlan')()
const rows=['kind,effect,m,slope,residual,alpha,target,n,events,power']
for(let a of [.01,.05,.1])for(let p of [.8,.9]){
for(let hr of [.5,.7,1.25,2])for(let frac of [.3,.65,1]){
let r=fn('survival',hr,frac,0,0,a,p);rows.push(['survival',hr,frac,0,0,a,p,r.n,r.events,'NA'].join(','))}
for(let m of [3,5,8])for(let sd of [0,.2])for(let d of [.1,.4]){
let r=fn('trend',d,m,sd,1,a,p);rows.push(['trend',d,m,sd,1,a,p,r.n,'NA',r.p].join(','))}
}
fs.writeFileSync(path.join(__dirname,'models.csv'),rows.join('\n')+'\n')
