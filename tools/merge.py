import json,glob,re,sys,os,collections
b=sys.argv[1]; out=[];bad=[]
def norm(s): return re.sub(r'[^a-zçğıöşü0-9 ]','',s.lower().replace('i̇','i')).split()
txt={}
for f in glob.glob(b+'/txt/*.txt'):
    v=os.path.basename(f)[:-4]; txt[v]={int(m[1]):m[2] for m in (re.match(r'\[(\d+)\] (.*)',l) for l in open(f)) if m}
for f in sorted(glob.glob(b+'/batch/*/o.json')):
    s=open(f).read(); i=s.find('{'); j=s.rfind('}')
    try: cl=json.loads(s[i:j+1])['claims']
    except Exception as e: bad.append((f,str(e)[:60])); continue
    for c in cl:
        v=c.get('video'); t=c.get('t',0); q=norm(c.get('quote','')); ok=False
        if v in txt:
            for d in (0,-30,30,-60,60):
                w=set(norm(txt[v].get(t+d,'')))
                if q and sum(x in w for x in q)/len(q)>=.7: ok=True; c['t']=t+d; break
        c['ok']=ok; out.append(c)
json.dump(out,open(b+'/claims.json','w'),ensure_ascii=False,indent=0)
print('toplam',len(out),'dogrulanan',sum(c['ok'] for c in out),'video',len({c['video'] for c in out}),'bozuk',bad)
print(collections.Counter(c['topic'] for c in out).most_common())
print(collections.Counter(c['video'] for c in out).most_common(100))
