# Run python verify.py beside index.html with Node.js and SciPy installed.
import subprocess, pathlib, json, scipy, csv
from scipy.stats import ncf,f
p=pathlib.Path(__file__).parent
js=(p/'index.html').read_text().split('<script>')[1]
js=js[js.index('function lg'):js.index('function cdf')]+js[js.index('function quickPower'):js.index('function initQuickCheck')]
rows=[]
for mode in ['two','paired','anova','unequal']:
 for n in [2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22,24,25,30,40,50,60,80,100,150,200]:
  for alpha in [.00001,.001,.005,.01,.025,.05,.1,.2]:
   for d in [.01,.1,.2,.3,.4,.5,.75,1,1.2,1.466,2,3]:
    m=n+3 if mode=='unequal' else n
    a,b,l=(2,3*(n-1),2*n*d*d) if mode=='anova' else (1,n-1,n*d*d) if mode=='paired' else (1,n+m-2,n*m/(n+m)*d*d)
    rows.append([mode,n,m,alpha,d,a,b,l])
v=json.loads(subprocess.check_output(['node','-e',js+"""
console.log(JSON.stringify(JSON.parse(require('fs').readFileSync(0)).map(([mode,n,m,a,d])=>quickPower(mode==='unequal'?'two':mode,n,m,a,d,[-d,0,d],1))))
"""],input=json.dumps(rows).encode()))
a,b,l=map(list,zip(*(r[5:] for r in rows)))
ref=ncf.sf(f.isf([r[3] for r in rows],a,b),a,b,l)
with (p/'verification.csv').open('w') as out:
 w=csv.writer(out);w.writerow('design n m alpha effect df1 df2 ncp AnimalPower SciPy abs_error'.split())
 for r,x,y in zip(rows,v,ref):w.writerow(r+[x,y,abs(x-y)])
print(scipy.__version__,len(rows),max(abs(ref-v)))
assert (abs(ref-v)<1e-5).all()
