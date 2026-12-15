import pathlib
f=pathlib.Path
with open('test.ped','w') as o:
 for i in range(96):
  print('f','a'+str(i),0,0,1,1,*['A A' if i<a else 'A C' if i<a+b else 'C C' for a,b in [(32,44),(50,34),(21,52)]],file=o)
f('test.map').write_text('1 m1 0 100\n1 m2 0 200\n1 m3 0 300\n')
