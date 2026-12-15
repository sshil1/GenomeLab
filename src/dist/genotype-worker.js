// GenomeLab 1.4.1. BED is read in blocks of <= 256 variants. Count copies of BIM A2.
async function scan(files,threshold,maf,progress,prior=null){
 const fail=(ok,msg)=>{if(!ok)throw Error(msg)}
 const [bed,bim,fam]=['bed','bim','fam'].map(t=>files.find(f=>f.name.toLowerCase().endsWith('.'+t)))
 fail(files.length===3&&bed&&bim&&fam&&new Set(files.map(f=>f.name.slice(0,-4))).size===1,'Select a matching BED, BIM and FAM trio.')
 fail(threshold>=0&&threshold<=100&&maf>=0&&maf<=.5,'Check thresholds.')
 const parse=async(f,max,id)=>{
  fail(f.size<=16e6,'Metadata file over 16 MB.')
  const a=(await f.text()).trim().split(/\r?\n/).map(r=>r.trim().split(/\s+/))
  fail(a.length<=max&&a.every(r=>r.length===6),'Check row limit and six columns in '+f.name)
  fail(new Set(a.map(id)).size===a.length,'Duplicated identifiers in '+f.name)
  return a
 }
 let people=await parse(fam,10000,r=>r[0]+' '+r[1]),sites=await parse(bim,100000,r=>r[1])
 sites.forEach(([chr,id,cm,pos,a,b],i)=>{
  const label='BIM row '+(i+1)+' ('+id+'). '
  fail(/^(?:chr)?(?:[1-9]|1[0-9]|2[0-9])$/i.test(chr),label+'Use cattle or goat autosomes 1–29 only.')
  fail(id!=='.' && /^[1-9]\d*$/.test(pos) && Number.isSafeInteger(+pos) && Number.isFinite(Number(cm)),label+'Check marker ID, genetic distance and positive base position.')
  fail(/^[ACGT]$/i.test(a)&&/^[ACGT]$/i.test(b)&&a.toUpperCase()!==b.toUpperCase(),label+'Require two distinct A/C/G/T SNP alleles.')
 })
 const n=people.length,m=sites.length,stride=Math.ceil(n/4)
 fail(n*m<=1e8&&bed.size===3+stride*m,'Check dimensions. Limit 100 million genotypes.')
 let head=new Uint8Array(await bed.slice(0,3).arrayBuffer())
 fail(head.join(',')==='108,27,1','Use SNP-major PLINK 1 binary files.')
 fail(globalThis.crypto?.subtle,'Use HTTPS or localhost to compute file digests.')
 const hashes={}
 for(const f of [bed,bim,fam]){
  const digest=await crypto.subtle.digest('SHA-256',await f.arrayBuffer())
  hashes[f.name.slice(-3).toLowerCase()]=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
 }
 if(prior!==null){
  const entries=prior.trim().split(/\r?\n/)
  fail(entries.length===3,'Select the GenomeLab trio SHA-256 file.')
  const expected=new Map(entries.map(x=>x.split('  ')))
  for(const k of Object.keys(hashes))fail(expected.get(k)===hashes[k],k.toUpperCase()+' checksum mismatch. Check file identity and order.')
 }
 const manifest=Object.entries(hashes).map(([k,v])=>k+'  '+v).join('\n')+'\n'
 let calls=new Uint32Array(n),rows=['Chr\tMarker\tPosition\tA1\tA2\tCalled\tCall_pct\tA2_frequency\tMAF\tHo\tHe\tReview'],flag=0,total=0
 const safe=x=>/^[=+@-]/.test(x)?"'"+x:x
 for(let from=0;from<m;from+=256){
  let end=Math.min(from+256,m),buf=new Uint8Array(await bed.slice(3+from*stride,3+end*stride).arrayBuffer())
  for(let j=from;j<end;j++){
   let k=0,c=0,h=0
   for(let i=0;i<n;i++){
    const code=(buf[(j-from)*stride+(i>>2)]>>((i%4)*2))&3
    if(code===1)continue
    k++;calls[i]++;if(code===2)h++;if(code>1)c+=code-1
   }
   const [chr,id,_,pos,a1,a2]=sites[j],p=c/(2*k),minor=Math.min(p,1-p),rate=100*k/n
   const reason=!k?'No calls':[rate<threshold?'Call rate':'',minor<maf?'MAF':''].filter(Boolean).join(' + ')
   total+=k;if(reason)flag++
   rows.push([chr,id,pos,a1,a2].map(safe).concat([k,rate],k?[p,minor,h/k,2*p*(1-p)]:['NA','NA','NA','NA'],[reason||'Pass']).join('\t'))
  }
  progress(end,m)
 }
 let low=0
 let samples=people.map(([f,id],i)=>{let r=100*calls[i]/m;if(r<threshold)low++;return [safe(f),safe(id),calls[i],r,r<threshold?'Call rate':'Pass'].join('\t')})
 return {manifest,n,m,total,low,flag,variants:rows.join('\n'),samples:['FID\tIID\tCalled\tCall_pct\tReview',...samples].join('\n')}
}
if(typeof module!=='undefined')module.exports=scan
else if(typeof document==="undefined") self.onmessage=async({data})=>{try{postMessage(await scan(...data.slice(0,3),(done,max)=>postMessage({done,max}),data[3]))}catch(e){postMessage({error:e.message})}}
