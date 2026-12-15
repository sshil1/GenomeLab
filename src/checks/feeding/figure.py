import matplotlib as mpl
mpl.use('Agg')
import matplotlib.pyplot as plt
import pandas as pd,numpy as np
mpl.rcParams.update({'font.size':9,'font.family':'DejaVu Sans','axes.spines.top':False,'axes.spines.right':False,'axes.edgecolor':'#8496a5','svg.fonttype':'none','pdf.fonttype':42})
a=pd.read_csv('results/crosswalk.tsv',sep='\t')
fig,axes=plt.subplots(1,2,figsize=(8.6,3.5),layout='constrained')
p,q=axes
p.plot([-26,26],[-26,26],'--',color='#9eaeba',lw=.8)
for sparse,col,label in [(False,'#136989','2–4 libraries'),(True,'#ce6418','1 library')]:
 s=a[(a.positive_libraries==1)==sparse]
 p.scatter(s.DESeq2_lfc,s.edgeR_lfc,s=5,c=col,linewidths=0,alpha=.56,label=label,rasterized=True)
p.set(xlabel='DESeq2 log₂ fold change',ylabel='edgeR log₂ fold change',xlim=(-26,26),ylim=(-26,26))
p.legend(title='Nonzero counts',loc='upper left',frameon=False,fontsize=8,title_fontsize=8)
p.set_title('A   Effect estimates',loc='left',weight='bold',pad=9)
q.set_title('B   Genes passing the cutoff',loc='left',weight='bold',pad=9)
cols=['DESeq2_padj','DESeq2_full_BH','edgeR_fdr','deposit_FDR']
for i,(c,label,color) in enumerate(zip(cols,['GenomeLab / DESeq2','DESeq2, all tests BH','edgeR QL','GEO edgeR list'],['#136989','#64b6b2','#ce6418','#604990'])):
 y=[(a[c]<=v).sum() for v in [.01,.05,.1]]
 x=np.arange(3)+.19*(i-1.5)
 q.bar(x,y,.17,color=color,label=label)
 for k,v in zip(x,y):q.text(k,v+5,str(v),ha='center',size=7)
q.set(xticks=range(3),xticklabels=['0.01','0.05','0.10'],xlabel='Adjusted p-value cutoff',ylabel='Genes',ylim=(0,410))
q.legend(frameon=False,loc='upper left',fontsize=8)
for ext in ['pdf','png','svg']:fig.savefig('results/Figure1.'+ext,dpi=450)
