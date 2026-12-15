// Use Playwright Chromium on localhost, with no confidential data.
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const app=fs.readFileSync(__dirname+'/index.html')
async function run(){
 const browser=await chromium.launch({headless:true})
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end(app)})
 try{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const page=await browser.newPage({acceptDownloads:true})
 page.on('dialog',d=>d.accept())
 page.on('pageerror',e=>console.error(e.message))
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.getByText('Load fictional protocol').click()
 await page.getByText('03  CCSEA forms').click()
 fs.mkdirSync('review',{recursive:true})
 async function download(selector,name){
 const [file]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.locator(selector).click()])
 await file.saveAs('review/'+name)
 }
 for(let d=0;d<6;d++){
 await page.selectOption('#which',{index:d})
 if(d<5){
 const url=await page.locator('#original').getAttribute('href')
 assert.ok(url.startsWith('https://ccsea.gov.in/WriteReadData/'))
 const response=await page.request.get(url,{timeout:45000})
 assert.ok(response.ok(),String(response.status()))
 const buffer=await response.body()
 console.log(d,url,crypto.createHash('sha256').update(buffer).digest('hex'))
 await page.setInputFiles('#upload',{name:'original.pdf',mimeType:'application/pdf',buffer})
 await page.waitForFunction(()=>document.querySelector('#sheet canvas')&&document.querySelector('#pdfmsg').textContent.includes('Check every page'))
 if(d===0){await page.click('#next');await page.waitForFunction(()=>document.querySelector('#page').textContent==='2 / 7');await page.click('#next');await page.waitForFunction(()=>document.querySelector('#page').textContent==='3 / 7')}
 if(d<3)assert.ok((await page.locator('#sheet').innerText()).includes('38'))
 await page.locator('#sheet').screenshot({path:'review/form-'+d+'.png'})
 }
 await page.check('#confirm')
 await download('#export','review-'+d+'.pdf')
 if(d===5){
 for(let k of ['docx','xlsx','zip'])await download('button[onclick="report(\''+k+'\')"]','review.'+k)
 }
 }
 } finally {await browser.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
