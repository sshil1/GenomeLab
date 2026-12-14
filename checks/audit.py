import json,hashlib,glob,sys,csv,pathlib
P=pathlib.Path
out=P('dist/evidence')
with (out/'counts-check.tsv').open('w') as f:
 print('Layout','Gene','Sample','Expected','Observed',sep='\t',file=f)
 for layout,folder in zip(['Single','Paired'],sys.argv[1:3]):
  d=P(folder)
  expect={(int(i),int(j)):int(v) for i,j,v in csv.reader(open(d/'expected.tsv'),delimiter='\t')}
  rows=list(csv.reader(open(d/'work/counts.tsv'),delimiter='\t'))
  seen={}
  for g,*vals in rows[1:]:
   for s,v in zip(rows[0][1:],vals):
    k=(int(s[1:]),int(g[1:]))
    seen[k]=int(v)
    print(layout,g,s,expect[k],v,sep='\t',file=f)
  assert expect==seen and len(seen)==720
  print(layout,sum(seen.values()))
if len(sys.argv)<4:quit()
seq={}
for path in P(sys.argv[3]).glob('*.fa'):
 for record in path.read_text().split('>')[1:]:
  name,*lines=record.splitlines()
  seq[name.split()[0]]=''.join(lines)
with (out/'transcripts.tsv').open('w') as f:
 print('Species','Gene','Accession','nt','SHA256','SYBR','TaqMan',sep='\t',file=f)
 totals=[0,0]
 for r in json.load(open('dist/qpcr/panel.json')):
  s=seq[r['accession']]
  assert len(s)==r['length'] and hashlib.sha256(s.encode()).hexdigest()==r['sha256']
  for i,t in enumerate(['sybr','taq']):
   totals[i]+=len(r[t])
   for x in r[t]:
    assert x['right']['end']-x['left']['start']+1==x['size']
    if i:assert x['left']['end']<x['probe']['start']<=x['probe']['end']<x['right']['start']
    for role in ['left','right']+(['probe'] if i else []):
     z=x[role];v=z['seq']
     if role=='right':v=v.translate(str.maketrans('ACGT','TGCA'))[::-1]
     assert s[z['start']-1:z['end']]==v and s.find(v)==s.rfind(v)
  print(*(r[k] for k in ['species','gene','accession','length','sha256']),len(r['sybr']),len(r['taq']),sep='\t',file=f)
 print(totals)
