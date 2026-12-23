import re,base64
from playwright.sync_api import sync_playwright
s=open('/home/claude/mzt/design/mausam/index.html').read()
cap=re.search(r"function snowCap\(.*",s).group(0)
top=re.search(r"const y0=-q\[3\]\*k\+2,a=capT;(.*?)x\.fill\(\)\}",s,re.S).group(1)+"x.fill();"
print(top[:120])
A='/home/claude/daily-zikr-app/assets/weather/'
H='''<canvas id=c></canvas><script>
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));let x;const S={night:0};const c=document.getElementById('c');
function mk(w,h){c.width=w*4;c.height=h*4;x=c.getContext('2d');x.scale(4,4)}
'''+cap+'''
function bead(n){mk(64,64);S.night=n;snowCap(32,32,25,.92);return c.toDataURL('image/webp',.85)}
function tassel(n){mk(110,40);const ni=n,y0=20,a=.92;x.translate(55,0);'''+top+'''return c.toDataURL('image/webp',.85)}
function wet(){mk(64,64);for(let k=0;k<8;k++){const a=(47+k*61)%360*.01745,r=6+(13+k*29)%15,px=32+Math.cos(a)*r,py=32+Math.sin(a)*r,s=.9+(k*7+3)%4*.42;x.fillStyle='rgba(20,30,50,.28)';x.beginPath();x.arc(px+.5,py+.7,s,0,7);x.fill();x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(px,py,s*.72,0,7);x.fill()}return c.toDataURL('image/webp',.85)}
</script>'''
with sync_playwright() as pw:
  b=pw.chromium.launch();p=b.new_page();p.set_content(H)
  for n,j in(('cap_day','bead(0)'),('cap_night','bead(1)'),('top_day','tassel(0)'),('top_night','tassel(1)'),('wet','wet()')):
    open(A+n+'.webp','wb').write(base64.b64decode(p.evaluate(j).split(',')[1]))
  b.close()
from PIL import Image
O=Image.new('RGB',(900,260),'#667')
X=0
for n in('cap_day','top_day','wet'):
  i=Image.open(A+n+'.webp').convert('RGBA');O.paste(i,(X,0),i);X+=i.width+10
O.save('/tmp/caps.jpg')
