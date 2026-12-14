import csv,xlrd,gzip,glob
for tag,out in [('CountRaw','counts'),('Sigensembl','published')]:
 s=xlrd.open_workbook(file_contents=gzip.open(glob.glob('raw/*'+tag+'*')[0]).read()).sheet_by_index(0)
 with open(out+'.tsv','w') as f:
  w=csv.writer(f,delimiter='\t',lineterminator='\n')
  w.writerow(['gene']+s.row_values(0)[1:])
  for i in range(1,s.nrows):
   x=s.row_values(i)
   if out=='counts':
    assert all(v==int(v) and v>=0 for v in x[1:])
    x=[x[0]]+list(map(int,x[1:]))
   w.writerow(x)
assert list(csv.reader(open('counts.tsv'),delimiter='\t'))[0]==['gene','Grain184','Grain224','Grass104','Grass222']
open('samples.tsv','w').write('sample\tcondition\nGrain184\tGrain\nGrain224\tGrain\nGrass104\tGrass\nGrass222\tGrass\n')
