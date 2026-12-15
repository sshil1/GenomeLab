from pathlib import Path
import sys,pandas as pd
out=Path(__file__).parent
qc=[];rn=[]
for k,path in enumerate(map(Path,sys.argv[1:])):
 g=pd.read_table(path/'genotypes.tsv')
 assert len(g)==[1865,36250][k] and (g.error<=g.tolerance).all()
 for key,s in g.groupby('metric'):
  qc.append([['microbov','synbreedData'][k],key,len(s),s.error.max(),s.tolerance.max()])
 directory=path/(["grass","paired"][k])
 if not directory.exists():directory=path
 d=pd.read_table(directory/'deseq2.tsv').set_index('gene',verify_integrity=True)
 e=pd.read_table(path/'edge.tsv').set_index('gene',verify_integrity=True)
 assert set(e.index)==set(d.index)
 e=e.reindex(d.index)
 a=d.padj.le(.05);b=e.FDR.le(.05);x=d.log2FoldChange
 rn.append([['GSE70248','GSE344020'][k],len(d),d.padj.count(),a.sum(),b.sum(),(a&b).sum(),(a&b&(x*e.logFC>0)).sum(),(a&x.abs().ge(1)).sum(),(a&x.abs().ge(2)).sum(),x.corr(e.logFC,method='spearman')])
assert len(rn)==2
for i,t,h in [(3,qc,'panel metric comparisons max_error tolerance'),(4,rn,'study fitted adjusted_available DESeq2 edgeR shared concordant_shared abs1 abs2 rho')]:
 pd.DataFrame(t,columns=h.split()).to_csv(out/f'Table_S{i}.tsv',sep='\t',index=False)
