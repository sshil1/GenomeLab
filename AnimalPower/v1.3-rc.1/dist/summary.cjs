const fs=require('fs'),path=require('path'),s=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
const fn=Function(s.slice(s.indexOf('function lg'),s.indexOf('const $=id'))+s.slice(s.indexOf('function summaryPower'),s.indexOf("$('advForm').oninput"))+';return summaryPower')()
let out=['type,m,rho,sd,d,n,p,proposedPowerAt8']
for(let t of ['cluster','slope'])for(let m of [2,3,5,8])for(let r of [0,.2,.5,.8])for(let d of [.2,.5,1]){
 let a=fn(t,m,2,d,r,.05,80,8)
 out.push([t,m,r,2,d,a.required,a.p,a.proposed].join(','))
}
fs.writeFileSync(path.join(__dirname,'summary.csv'),out.join('\n')+'\n')
