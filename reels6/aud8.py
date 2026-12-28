from comp8 import *
import soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
Q=48000
def load(p):
    a,sr=sf.read(p);a=a.mean(1) if a.ndim>1 else a;g=math.gcd(Q,sr);return resample_poly(a,Q//g,sr//g)
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=Q,output='sos'),x)
AS='/home/claude/daily-zikr-app/assets/sounds/';S3=lambda n:[load(f'{AS}{n}{i}.wav') for i in(1,2,3)]
mis=S3('misbaha');SND={'Sukoon':mis,'Zaytoon':S3('wood'),'Aqeeq':S3('stone'),'Steel':S3('steel'),'Billor':S3('crystal')};tap=load(AS+'soft.wav');chime=load(AS+'chime.wav')
def voice(k):
    o=f'/tmp/vx_{k}.wav';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'v/{k}.wav','-af','highpass=f=85,equalizer=f=260:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.1:g=3,equalizer=f=9500:t=h:w=4000:g=2,acompressor=threshold=-20dB:ratio=3:attack=6:release=120:makeup=2,loudnorm=I=-16:TP=-2:LRA=7','-ar',str(Q),'-ac','1',o],check=True);return load(o)
def build(name):
    pl,te,T=plan(name);n=int(T*Q);rng=np.random.default_rng(5);v=np.zeros(n+3*Q);fx=np.zeros(n+3*Q)
    def add(b,x,at,g):i=max(0,int(at*Q));k=min(len(x),len(b)-i);b[i:i+k]+=x[:k]*g
    for i,(b,t0,d) in enumerate(pl):
        add(v,voice(b[0]),t0+LEAD,1)
        if i:m=int(.55*Q);x=np.arange(m)/m;w=bp(rng.normal(0,1,m),300,1400)*(1-x)+bp(rng.normal(0,1,m),1200,6000)*x;add(fx,w*np.sin(np.pi*x**1.5)**2,t0-.33,.11);add(fx,np.sin(2*np.pi*(95*x-32*x*x)*.55)*np.exp(-x*6),t0+.02,.10)
        else:m=int(.9*Q);x=np.arange(m)/m;add(fx,bp(rng.normal(0,1,m),250,4000)*np.sin(np.pi*x**.6)**2,0,.09)
        for j,(c,at,sk) in enumerate(b[2]):
            a0=t0+at;a1=t0+(b[2][j+1][1] if j+1<len(b[2]) else d)
            for q,e in enumerate(json.load(open(f'ui/{c}/ev.json'))['ev']):
                tm=a0-sk+e[1]/F
                if a0-.02<=tm<a1-.05:
                    if e[4].startswith('^Sound: '):x=SND[e[4][8:]][0];add(fx,x/np.abs(x).max(),tm,.55);x=SND[e[4][8:]][1];add(fx,x/np.abs(x).max(),tm+.3,.5)
                    elif e[4].startswith('^Count'):x=mis[q%3];add(fx,x/np.abs(x).max(),tm,.34)
                    else:add(fx,tap/np.abs(tap).max(),tm,.16)
    add(v,voice(END(name)),te+.35,1);add(fx,chime/np.abs(chime).max(),te+.05,.12)
    nb=rng.normal(0,1,n);lf=1+.35*np.sin(2*np.pi*.13*np.arange(n)/Q)+.2*np.sin(2*np.pi*.31*np.arange(n)/Q);add(fx,(bp(nb,180,900)*.7+bp(nb,2000,5200)*.25)*lf*np.clip(np.arange(n)/Q/.8,0,1),0,.011)  # quiet water behind it all
    o=v[:n]+fx[:n];t=np.arange(n)/Q;o*=np.clip((T-t)/.3,0,1);sf.write(f'{name}.wav',np.stack([o,o],1)*.8,Q,subtype='FLOAT')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{name}.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',f'{name}.n.wav'],check=True)
for k in (sys.argv[1].split(',') if len(sys.argv)>1 else SCN):build(k)
print('audio ok')
