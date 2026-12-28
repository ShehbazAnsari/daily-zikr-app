import sys;sys.argv=[sys.argv[0]]+sys.argv[1:]
src=open('mk7.py').read().replace('from lines7 import E','from lines10 import E').split("SP=float")[0];exec(src)
def squeeze(a,sr,mx=.2):
    # a breath between two parts, never a stop: pauses longer than mx become mx
    w=int(.01*sr);e=np.array([np.abs(a[i:i+w]).max() for i in range(0,len(a),w)]);q=e<.035*e.max();out=[];i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]==q[i]:j+=1
        s=a[i*w:j*w].copy();m=int(mx*sr)
        if q[i] and len(s)>m:
            h=m//2;f=np.linspace(0,1,int(.008*sr));x=s[:h].copy();y=s[-h:].copy();x[-len(f):]*=1-f;y[:len(f)]*=f;s=np.concatenate([x,y])
        out.append(s);i=j
    return np.concatenate(out)
for k in (sys.argv[1].split(',') if len(sys.argv)>1 else E):
    best=None
    for r in range(5):
        a,sr=sup(E[k],2,.98,14+3*r,'en');x=hr(a,sr);c=wer(E[k],x)
        if best is None or c<best[0]:best=(c,a,sr,x)
        if c==0:break
    c,a,sr,x=best;i=np.where(np.abs(a)>.012)[0];a=squeeze(a[max(0,i[0]-int(.02*sr)):i[-1]+int(.06*sr)],sr);sf.write(f'v/{k}.wav',a,sr);print('##',k,round(c,2),round(len(a)/sr,2),x,flush=True)
