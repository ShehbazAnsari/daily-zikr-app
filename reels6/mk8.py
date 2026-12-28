import sys,os;sys.path.insert(0,'/home/claude/vt')
import eng;from eng import *;from lines8 import E;import soundfile as sf
_e=s.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='en',num_threads=2)
def hr(a,sr):
    st=_e.create_stream();st.accept_waveform(sr,np.concatenate([np.zeros(sr//4,np.float32),np.asarray(a,np.float32),np.zeros(sr*14,np.float32)]));_e.decode_stream(st);return st.result.text
N={'0':'zero'}
def nm(t):return re.sub('[^a-z0-9 ]','',t.lower().replace('99','ninety nine').replace('12 ','twelve ').replace('15 ','fifteen ').replace('5 ','five ').replace('8 ','eight ')).split()
def wer(a,b):
    a,b=nm(a),nm(b);d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1):p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]/len(a)
SP=float(os.environ.get('SP','1.0'));tot=0
for k in (sys.argv[1].split(',') if len(sys.argv)>1 else E):
    best=None
    for r in range(3):
        a,sr=sup(E[k],2,SP,12+4*r,'en');x=hr(a,sr);c=wer(E[k],x)
        if best is None or c<best[0]:best=(c,a,sr,x)
        if c==0:break
    c,a,sr,x=best;i=np.where(np.abs(a)>.012)[0];a=a[max(0,i[0]-int(.03*sr)):i[-1]+int(.08*sr)];sf.write(f'v/{k}.wav',a,sr)
    w=int(.02*sr);e=np.array([np.abs(a[i:i+w]).max() for i in range(0,len(a)-w,w)]);q=e<.05*e.max();g=[];z=None
    for i,y in enumerate(q):
        if y and z is None:z=i
        if not y and z is not None:
            if i-z>=6:g.append(round(i*.02,2))
            z=None
    print(k,round(c,2),round(len(a)/sr,2),g,x,flush=True)
