function scriptData(r){
let id=r.t.id
if(id===31)return r.input.trim().split(/^>/m).slice(1).map(z=>{let s=z.split(/\r?\n/).slice(1).join('').replace(/\s/g,'').toUpperCase();return [s.length,s.replace(/[ACGT]/g,'').length,s.replace(/[^GC]/g,'').length]})
if(id===32)return r.input.trim().split(/\r?\n/).filter(x=>x.trim()&&!x.startsWith('#')).map(x=>{let a=x.split(/\s+/);return [a[3],a[4],+(a[6]==='PASS')]})
let d=rows(r.input).map(x=>x.map(v=>v==='.'?null:number(v)))
return id<30&&!r.t.fields.includes('|')?d.flat().map(x=>[x]):d
}
function generate(r,py){
let {t}=r,i=t.id,d=scriptData(r)
let h='# GenomeLab 1.4.2 | '+t.name+' | '+r.source+'\n# '+t.method+'\n# '+cite(i)[1]+'\n'
if(i===31)h+='# Derived input per record: length, ambiguous, GC count.\n'
if(i===32)h+='# Derived REF, ALT and PASS indicator. Reproduces variant counts, without GT transfer.\n'
if(i===33)h+='# PCA axis signs may reverse across implementations.\n'
if(py){
let data=JSON.stringify(d).replaceAll('null','np.nan')
let body=[
'[a*b/(c*1e6),a*b/1e9]',
'[math.ceil(a*b*1e8/c/e),math.ceil(math.ceil(a*b*1e8/c/e)/2)]',
'x=np.sort(x)[::-1]\nprint(x.sum())\nfor p in [.5,.9]:\n j=np.searchsorted(x.cumsum(),x.sum()*p)\n print(x[j],j+1)',
'print(100*np.mean(10**(-x/10)),100*np.mean(x>=30))',
'print([100*np.mean(x>=k) for k in [1,5,10,20,30]])',
'1000*a/b','[p,q,min(p,q)]','[b/n,2*p*q,b/n-2*p*q]','2*p*q*(1-p*q)','[n*p*p,2*n*p*q,n*q*q]','1-b/n/(2*p*q)','[100*a/(a+b),100*(a+b)/(a+b+c)]',
'H=-np.sum(p*np.log(p))\nprint(H,np.exp(H))','print(1-sum(p*p),1/sum(p*p))','f=sum(x==1)\nprint(len(p)+f*(f-1)/(2*(sum(x==2)+1)),len(p))','print(-sum(p*np.log(p))/np.log(len(p)))',
'print(sum(abs(a-b))/D.sum())','print(1-sum((a>0)&(b>0))/sum((a+b)>0))','np.log2(b/a)','print(x*1e6/x.sum())','print((a/b)*1e6/sum(a/b))','a*1e9/b/c',
'j=np.argsort(x)\nz=np.minimum.accumulate((x[j]*len(x)/np.arange(1,len(x)+1))[::-1])[::-1]\nprint(np.minimum(1,z[np.argsort(j)]))','print(np.minimum(1,x*len(x)))',
'print(x.mean(),np.median(x),x.std(ddof=1),min(x),max(x))','print((x-x.mean())/x.std(ddof=1))','print(np.corrcoef(a,b)[0,1])','from scipy.stats import spearmanr\nprint(spearmanr(a,b)[0])','print(*np.polyfit(a,b,1),np.corrcoef(a,b)[0,1]**2)','print(np.sqrt(np.mean((a-b)**2)))',
'print("Overall %",100*np.isfinite(D).mean())\nfor col in D.T:\n v=col[np.isfinite(col)]\n if not len(v): print("No calls"); continue\n p=v.mean()/2; H=2*p*(1-p)\n print(100*len(v)/len(col),p,min(p,1-p),np.mean(v==1),H,H*(1-H/2))\nprint(100*np.isfinite(D).mean(axis=1))',
'print(len(D),a.sum(),b.sum(),100*c.sum()/sum(a-b) if sum(a-b) else None)\nfor l,m,g in D: print(l,m,100*g/(l-m) if l>m else None)',
'import re\ns=[a+b for a,b,_ in D if re.fullmatch("[ACGT]",a) and re.fullmatch("[ACGT]",b)]\nti=sum(z in ("AG","GA","CT","TC") for z in s)\ntv=len(s)-ti\nind=sum(len(a)!=len(b) and bool(re.fullmatch("[ACGT]+",a+b)) for a,b,_ in D)\nprint(len(D),sum(z[2] for z in D),ti,tv,ind,len(D)-len(s)-ind,ti/tv if tv else None)',
'D=D[:,np.isfinite(D).any(axis=0)]\nD=np.where(np.isnan(D),np.nanmean(D,axis=0),D)\nD=D[:,np.ptp(D,axis=0)>0]\nU,s,V=np.linalg.svd((D-D.mean(0))/D.std(0,ddof=1),full_matrices=False)\nprint(100*s[:2]**2/sum(s**2),U[:,:2]*s[:2])'][i]
if(i===32)return h+'D='+data+'\n'+body+'\n'
return h+'import numpy as np, math\nD=np.array('+data+',dtype=float)\nx=D.ravel()\n'+(t.fields.includes('|')||i===31?['a','b','c','e'].slice(0,d[0].length).join(',')+'=D.T\n':'')+(i>=12&&i<=15?'p=x[x>0]/x.sum()\n':'')+(i<30&&t.fields.includes('|')&&!t.pair?'for '+['a','b','c','e'].slice(0,d[0].length).join(',')+' in D:\n '+(i>=6&&i<=10?'n=a+b+c; p=(2*a+b)/(2*n); q=1-p\n ':'')+'print('+body+')':body)+'\n'
}
let data=d.flat().map(x=>x===null?'NA':JSON.stringify(x)).join(',')
let body=[
'c(a*b/(c*1e6),a*b/1e9)','c(ceiling(a*b*1e8/c/e),ceiling(ceiling(a*b*1e8/c/e)/2))',
'x=sort(x,decreasing=TRUE); print(sum(x)); for(p in c(.5,.9)){j=which(cumsum(x)>=p*sum(x))[1]; print(c(x[j],j))}',
'100*c(mean(10^(-x/10)),mean(x>=30))','sapply(c(1,5,10,20,30),function(k)100*mean(x>=k))','1000*a/b','c(p,q,min(p,q))','c(b/n,2*p*q,b/n-2*p*q)','2*p*q*(1-p*q)','c(n*p^2,2*n*p*q,n*q^2)','1-b/n/(2*p*q)','100*c(a/(a+b),(a+b)/(a+b+c))',
'{H=-sum(p*log(p));c(H,exp(H))}','c(1-sum(p^2),1/sum(p^2))','{f=sum(x==1);c(length(p)+f*(f-1)/(2*(sum(x==2)+1)),length(p))}','-sum(p*log(p))/log(length(p))','sum(abs(a-b))/sum(D)','1-sum(a>0&b>0)/sum(a+b>0)','log2(b/a)','x*1e6/sum(x)','(a/b)*1e6/sum(a/b)','a*1e9/b/c','p.adjust(x,"BH")','p.adjust(x,"bonferroni")','c(mean(x),median(x),sd(x),min(x),max(x))','scale(x)','cor(a,b)','cor(a,b,method="spearman")','c(rev(coef(lm(b~a))),cor(a,b)^2)','sqrt(mean((a-b)^2))',
'list(overall=100*mean(!is.na(D)),markers=apply(D,2,function(z){v=na.omit(z);p=mean(v)/2;H=2*p*(1-p);c(100*length(v)/length(z),p,min(p,1-p),mean(v==1),H,H*(1-H/2))}),sampleRate=100*rowMeans(!is.na(D)))',
'list(total=c(nrow(D),sum(a),sum(b),100*sum(c)/sum(a-b)),records=cbind(a,b,100*c/(a-b)))',
'{z=paste0(a,b);sn=grepl("^[ACGT]$",a)&grepl("^[ACGT]$",b);ti=sum(z %in% c("AG","GA","CT","TC"));tv=sum(sn)-ti;ind=sum(nchar(a)!=nchar(b)&grepl("^[ACGT]+$",z));c(nrow(D),sum(as.numeric(c)),ti,tv,ind,nrow(D)-sum(sn)-ind,if(tv>0)ti/tv else NA)}',
'{M=apply(D,2,function(z){z[is.na(z)]=mean(z,na.rm=TRUE);z});M=M[,which(apply(M,2,sd)>0)];fit=prcomp(M,scale.=TRUE);list(variance=100*fit$sdev[1:2]^2/sum(fit$sdev^2),scores=fit$x[,1:2])}'][i]
let vars=['a','b','c','e'].slice(0,d[0].length)
return h+'D=matrix(c('+data+'),ncol='+d[0].length+',byrow=TRUE)\nx=as.vector(t(D))\n'+(i>=12&&i<=15?'p=x[x>0]/sum(x)\n':'')+(i<30&&t.fields.includes('|')&&!t.pair?'print(apply(D,1,function(z){'+vars.map((k,j)=>k+'=z['+(j+1)+'];').join('')+(i>=6&&i<=10?'n=a+b+c;p=(2*a+b)/(2*n);q=1-p;':'')+body+'}))':vars.map((k,j)=>k+'=D[,'+(j+1)+']').join('\n')+'\nprint({'+body+'})')+'\n'
}
function codeFile(i,py){let r=historyList[i];save('GenomeLab-'+r.t.id+(py?'.py':'.R'),generate(r,py))}
