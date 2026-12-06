import json,sys,os,glob
src,dst,sel=sys.argv[1:4]
meta={l.split('\t')[0]:l.rstrip('\n').split('\t') for l in open(sel)}
n=0
for vid,m in meta.items():
    f=None
    for s in ('tr-orig','tr'):
        p=f'{src}/{vid}.{s}.json3'
        if os.path.exists(p): f=p;break
    if not f: print('YOK',vid,m[3]);continue
    ev=json.load(open(f)).get('events',[])
    buckets={}
    for e in ev:
        t=''.join(s.get('utf8','') for s in e.get('segs',[])).replace('\n',' ').strip()
        if t: buckets.setdefault(int(e['tStartMs']/1000)//30*30,[]).append(t)
    with open(f'{dst}/{vid}.txt','w') as o:
        o.write(f'VIDEO_ID={vid} | BASLIK={m[3]}\n')
        for k in sorted(buckets): o.write(f'[{k}] '+' '.join(buckets[k])+'\n')
    n+=1
print(n)
