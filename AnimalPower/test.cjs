// Run with node AnimalPower/test.cjs from the repository root.
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/index.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
const els={}
const document={documentElement:{outerHTML:html},getElementById:k=>els[k]??={style:{},children:Array.from({length:4},()=>({})),firstChild:{},matches:()=>true,selectedOptions:[{text:'Test'}]}}
const {plan,mapped}=Function('document','window',js+';return {plan,mapped}')(document,{scrollTo(){},addEventListener(){}})
const base={"design":"Two groups","SD":5,"difference":5,"alpha":0.05,"tests":1,"mode":"Find sample size","target":80,"loss":10,"unit":"Animal","visits":2,"types":1,"replicates":2}
for(const [opts,n,total] of [[{},17,38],[{SD:10},64,144],[{SD:10,design:'Paired'},34,38],[{design:'ANOVA',SD:1,means:'-0.306186218,0,0.306186218'},53,177],[{unit:'Cage',members:4},17,152],[{mode:'Find power',available:12},12,28]]){
const x={...base,...opts,recommended:'5',sanction:'6',years:'2027='+total},r=plan(x)
assert.equal(r.n,n);assert.equal(r.total,total)
if(r.goal){assert.ok(r.p>=r.goal);assert.ok(r.P(n-1)<r.goal)}
for(let i=0;i<6;i++){
const m=mapped(x,r,i)
assert.ok(m.valid)
const get=k=>m.rows.find(row=>row[0]===k)?.[2]
assert.equal(get('count'),[3,4].includes(i)?undefined:String(total))
if(i===0)assert.equal(get('sanction'),'6')
if(i===2)assert.equal(get('recommended'),'5')
}
assert.equal(mapped({...x,years:'2027=1'},r,0).valid,false)
}
assert.throws(()=>plan({...base,SD:0}))
assert.throws(()=>plan({...base,loss:100}))
console.log('Numerical, allocation and field mapping checks passed. PDF and browser checks are separate.')
