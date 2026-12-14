import random,os,gzip,csv
random.seed(42)
gen=''.join(random.choices('ACGT',k=120000))
open('ref.fa','w').write('>chr1\n'+gen+'\n')
with open('a.gtf','w') as f:
 for i in range(120):print('chr1','synthetic','exon',i*1000+1,i*1000+800,'.','+','.',f'gene_id "g{i}"; transcript_id "t{i}";',sep='\t',file=f)
with open('reads.tsv','w') as s,open('expected.tsv','w') as e:
 print('sample','condition','read1','read2',sep='\t',file=s)
 for i in range(6):
  print('s'+str(i),'Control' if i<3 else 'Heat',str(i)+'.fq.gz',str(i)+'_2.fq.gz',sep='\t',file=s)
  with gzip.open(str(i)+'.fq.gz','wt') as f,gzip.open(str(i)+'_2.fq.gz','wt') as g:
   for j in range(120):
    n=random.randint(12,52)*(4 if j<12 and i>=3 else 1)
    print(i,j,n,sep='\t',file=e)
    for z in range(n):
     p=j*1000+random.randint(0,520)
     print('@s%d_%d_%d'%(i,j,z),gen[p:p+100],'+','I'*100,sep='\n',file=f)
     print('@s%d_%d_%d'%(i,j,z),gen[p+140:p+240].translate(str.maketrans('ACGT','TGCA'))[::-1],'+','I'*100,sep='\n',file=g)
