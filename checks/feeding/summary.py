import pandas as pd,numpy as np
from scipy.stats import spearmanr
def read(f):return pd.read_csv(f+'.tsv',sep='\t',index_col=0)
d=read('results/grass/deseq2');e=read('results/edge').loc[d.index];r=read('results/reverse/deseq2').loc[d.index];p=read('published')
print('max reversal errors',(r.log2FoldChange+d.log2FoldChange).abs().max(),(r.padj-d.padj).abs().max(),(r.padj.isna()!=d.padj.isna()).sum())
print('rho',d.log2FoldChange.corr(e.logFC,method='spearman'), 'sign',((d.log2FoldChange*e.logFC)>0).sum(),len(e))
print('publish',len(p),p.index.isin(d.index).sum(),p.logFC.corr(d.log2FoldChange,method='spearman'))
j=pd.DataFrame({'DESeq2_lfc':d.log2FoldChange,'DESeq2_padj':d.padj,'edgeR_lfc':e.logFC,'edgeR_fdr':e.FDR,'deposit_logFC':p.logFC,'deposit_FDR':p.FDR})
j.to_csv('results/crosswalk.tsv',sep='\t',na_rep='NA')
rows=[]
for q in [.01,.05,.1]:
 a=set(d.index[d.padj<=q])
 for label,y in [('edgeR QL',e),('GEO list',p)]:
  b=set(y.index[y.FDR<=q]);x=list(a&b)
  rows.append([q,label,len(a),len(b),len(x),len(a|b),len(x)/len(a|b),sum(d.loc[x].log2FoldChange*y.loc[x].logFC>0)])
print(rows)
pd.DataFrame(rows,columns=['q','comparator','DESeq2','other','both','union','Jaccard','same_sign_raw']).to_csv('results/overlap.tsv',sep='\t',index=False)
g=read('results/genotypes')
print(g.groupby('metric').agg({'pass':'sum','error':'max'}))
x=read('counts').loc[d.index];single=(x>0).sum(axis=1)==1
f=read('results/filtered/deseq2');b=read('results/filtered-edge')
a=set(d.index[d.padj<=.05]);c=set(f.index[f.padj<=.05]);h=set(b.index[b.FDR<=.05]);err=(r.log2FoldChange+d.log2FoldChange).abs()
print('sparse',single.sum(),single[d.padj<=.05].sum(),single[err>.01].sum(),'delta >.01',(err>.01).sum(),'status changes',sum((r.padj<=.05)!=(d.padj<=.05)))
print('filter n, d, ed, both, d stability, min ed, dropped',len(f),len(c),len(h),len(c&h),len(a&c),b.FDR.min(),len(a-set(f.index)))
print('min QL',e.FDR.min())
print('commonBH')
from scipy.stats import false_discovery_control
bh=false_discovery_control(d.pvalue.to_numpy())
print((bh<=.05).sum(),(bh<=.1).sum())
j['DESeq2_full_BH']=bh;j['positive_libraries']=(x>0).sum(axis=1);j['refit_abs_error']=err;j['reverse_padj']=r.padj;j['filtered_DESeq2']=f.padj;j['filtered_edgeR']=b.FDR
j.to_csv('results/crosswalk.tsv',sep='\t',na_rep='NA')
