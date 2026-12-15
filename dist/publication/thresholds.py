"""Run with the two DESeq2 tables as arguments, feeding first, matched second."""
import sys,numpy as np,pandas as pd,matplotlib.pyplot as plt
from pathlib import Path
out=Path(__file__).parent
fig,axs=plt.subplots(1,2,figsize=(7.4,2.36))
rows=[]
for ax,path,label,color,n,h in zip(axs,sys.argv[1:],['A    GSE70248','B    GSE344020'],['#17667d','#85432f'],[247,7685],[247,1646]):
 d=pd.read_table(path);assert d.gene.is_unique
 x=d.loc[d.padj.le(.05),'log2FoldChange'].abs()
 assert x.notna().all() and len(x)==n and x.ge(1).sum()==h
 grid=np.arange(0,4.001,.025)
 counts=[int(x.ge(k).sum()) for k in grid]
 rows.extend((label[5:],round(k,3),c,n,100*c/n) for k,c in zip(grid,counts))
 ax.set_title(label,loc='left',fontsize=10,fontweight='bold')
 ax.plot(grid,100*np.array(counts)/n,color=color,lw=2)
 ax.axvline(1,ls=':',color='#7e94a4');ax.scatter([1],[100*h/n],c=color,zorder=5,s=22)
 ax.text(1.14,40 if n==247 else 38,f'{h:,} of {n:,}',fontsize=9,color=color)
 ax.set(xlim=(0,4),ylim=(-3,107),xticks=range(5),yticks=range(0,101,25))
 ax.tick_params(labelsize=8);ax.spines[['right','top']].set_visible(False);ax.grid(axis='y',alpha=.18)
 ax.set_xlabel('Minimum |log₂ fold change|',fontsize=9)
assert len(rows)==322
axs[0].set_ylabel('Calls retained (%)',fontsize=9)
fig.tight_layout(pad=.65)
for ext in ['pdf','png']:fig.savefig(out/('Figure2.'+ext),dpi=450)
pd.DataFrame(rows,columns=['GEO','minimum_abs_log2FC','retained','adjusted_only','percent_retained']).to_csv(out/'Table_S1.tsv',sep='\t',index=False)
