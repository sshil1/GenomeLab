const fs=require('node:fs'),path=require('node:path')
const app=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
const plan=Function(app.slice(app.indexOf('function lg'),app.indexOf('const $=id'))+';return plan')()
const records=['design,n,alpha,e,AnimalPower']
for (const design of ['One sample','Interaction','Regression','Proportions','Correlation','Two groups','Paired','ANOVA'])
 for(const available of [4,5,6,8,10,12,16,20,30,50,80,100])
 for(const alpha of [.001,.01,.025,.05,.1])
 for(const e of [.05,.1,.25,.5,.75]){
 let input={design,available,mode:'Find power',unit:'Animal',tests:1,alpha,loss:0,visits:1,types:0,replicates:1,SD:1,difference:e,predictors:2,rsquared:e/2,rho:e,control:.25,treated:.25+e/2,means:[-e,0,e].join(',')}
 records.push([design,available,alpha,e,plan(input).p].join(','))
}
fs.writeFileSync(path.join(__dirname,'extended.csv'),records.join('\n')+'\n')
