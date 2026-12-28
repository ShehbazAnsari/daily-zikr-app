import sys
want=sys.argv[1].split(',') if len(sys.argv)>1 else None
sys.argv=[sys.argv[0]]
src=open('mk7.py').read().replace('from lines7 import E','from lines11 import EN,HI').split("SP=float")[0];exec(src)
exec(open('mk10.py').read().split('for k in (sys.argv')[0].split('exec(src)')[1])
for k,t in {**EN,**HI}.items():
    if want and k not in want:continue
    best=None
    for r in range(5):
        if k in EN:a,sr=sup(t,2,1.0,14+3*r,'en');x=hr(a,sr);c=wer(t,x)
        else:a,sr=sup(t,2,1.04,14+3*r);x=hear(a,sr);c=cer(t,x)
        if best is None or c<best[0]:best=(c,a,sr,x)
        if c<.02:break
    c,a,sr,x=best;i=np.where(np.abs(a)>.012)[0];a=squeeze(a[max(0,i[0]-int(.02*sr)):i[-1]+int(.06*sr)],sr,.2);sf.write(f'v/{k}.wav',a,sr);print(k,round(c,2),round(len(a)/sr,2),x,flush=True)
