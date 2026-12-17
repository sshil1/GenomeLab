const fs=require('fs'), assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/dist/index.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
const els={},el=k=>els[k]??={style:{},children:Array.from({length:6},()=>({})),firstChild:{},matches:()=>true,selectedOptions:[{text:'Test'}],focus(){},scrollIntoView(){},addEventListener(){},options:[{},{}],value:''}
const document={documentElement:{outerHTML:html},getElementById:el}
const get=k=>el('quick-'+k)
let blob
const status=Function('document','window','confirm','capture',js+';download=capture;return ()=>[R,x]')(document,{scrollTo(){},addEventListener(){}},()=>true,b=>blob=b)
async function run(mode,opts={}){
 for(let [key,v] of Object.entries({design:mode,endpoint:'Response (s)',unit:'Animal',goal:'check',source:'Synthetic',n1:6,n2:6,tests:1,target:80,alpha:.05,span:20,diff:5,sd:5,means:'0,5,10',...opts}))get(key).value=String(v)
 get('form').onsubmit({preventDefault(){}})
 assert.equal(get('downloads').hidden,false,get('result').textContent)
 get('zip').onclick()
 if(process.argv[2])fs.writeFileSync(process.argv[2]+'/'+mode+get('goal').value+'.zip',Buffer.from(await blob.arrayBuffer()))
 if(!get('transfer').hidden){get('transfer').onclick();assert.ok(status()[0]);assert.equal(status()[1].endpoint,'Response (s)')}
}
;(async()=>{
await run('two');assert.match(get('result').innerHTML,/34.74%/);assert.equal(status()[0].total,12)
await run('two',{goal:'plan'});assert.equal(status()[0].total,34);assert.match(get('result').innerHTML,/65.40%/)
await run('two',{goal:'detect',n2:8})
await run('paired');await run('anova')
for(let [key,v] of Object.entries({design:'two',spread:'SEM',m1:10,m2:15,s1:1,s2:1,c1:25,c2:25}))get(key).value=String(v)
get('convert').onclick();get('apply').onclick();assert.equal(+get('sd').value,5)
console.log('Quick checks, transfers and SEM passed')
})()
