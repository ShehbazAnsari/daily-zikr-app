import sys,html
from playwright.sync_api import sync_playwright
from posts2 import P
R='file:///home/claude/daily-zikr-app/';AS=R+'assets/';F=R+'node_modules/@expo-google-fonts/';UI='file:///home/claude/reels6/ui/'
LOGO='file:///home/claude/out/Zahra%20Instagram%20profile%20photo.png'
e=lambda s:html.escape(s).replace('Al-Kahf','<nobr>Al-Kahf</nobr>').replace('\n','<br>')
DAY=('#0E2F28','#2F4F47','#8A5F12','255,252,244');NIGHT=('#FFF9EA','#E8E2D2','#F0CF86','8,12,26')
CSS=f'''@font-face{{font-family:C;src:url({F}cormorant-garamond/700Bold/CormorantGaramond_700Bold.ttf)}}@font-face{{font-family:M;font-weight:500;src:url({F}manrope/500Medium/Manrope_500Medium.ttf)}}@font-face{{font-family:M;font-weight:700;src:url({F}manrope/700Bold/Manrope_700Bold.ttf)}}@font-face{{font-family:B;src:url({F}alex-brush/400Regular/AlexBrush_400Regular.ttf)}}
*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:M,'Noto Sans Devanagari','Noto Sans Bengali','Noto Sans Tamil','Noto Naskh Arabic';font-weight:500;color:var(--i);background:#000}}
.bg{{position:absolute;inset:0;background-size:cover;filter:saturate(1.12) contrast(1.05)}}.bg.r{{clip-path:polygon(56% 0,100% 0,100% 100%,44% 100%)}}
.veil{{position:absolute;inset:0;background:linear-gradient(rgba(var(--v),var(--o)) 0,rgba(var(--v),calc(var(--o)*.75)) 24%,rgba(var(--v),0) 46%),radial-gradient(130% 95% at 50% 45%,transparent 62%,rgba(0,0,0,.34))}}
.foot{{position:absolute;left:0;right:0;bottom:0;height:330px;background:linear-gradient(transparent,rgba(4,8,16,.9) 56%,rgba(4,8,16,.97))}}
.mark{{position:absolute;left:0;right:0;bottom:44px;text-align:center;font:66px/1 B;color:#F3D48E;text-shadow:0 2px 14px rgba(0,0,0,.7)}}
.c{{position:absolute;left:76px;right:76px;top:76px;text-align:center}}h1{{font:700 92px/1 C;letter-spacing:-.8px;text-wrap:balance;font-feature-settings:"lnum"}}.c p{{font-size:36px;line-height:1.36;color:var(--s);margin-top:20px;text-wrap:balance}}
.q,.g3,.bd{{z-index:5}}
.n h1,.n p{{text-shadow:0 2px 22px rgba(0,0,0,.55)}}
.st{{position:absolute;left:0;right:0;top:0;bottom:0;perspective:2300px}}
.ph{{position:absolute;left:50%;width:576px;height:1206px;margin-left:-288px;border-radius:66px;padding:11px;background:linear-gradient(115deg,#6d7278,#1b1d20 12%,#0d0e10 50%,#2a2d31 88%,#8b9197);box-shadow:-2px 0 0 1px #3a3d41,0 70px 90px -18px rgba(0,0,0,.62),0 18px 34px rgba(0,0,0,.4)}}
.ph:before{{content:"";position:absolute;right:-7px;top:250px;width:7px;height:96px;border-radius:0 5px 5px 0;background:#26292c;box-shadow:0 -150px 0 0 #26292c,0 -96px 0 0 #26292c}}
.ph>div{{height:100%;border-radius:56px;overflow:hidden;background:#000;border:7px solid #050506;position:relative}}.ph img{{width:100%;display:block}}
.ph>div:before{{content:"";position:absolute;z-index:2;left:50%;top:13px;width:19px;height:19px;margin-left:-9px;border-radius:50%;background:radial-gradient(circle at 40% 38%,#33405a,#050506 58%);box-shadow:0 0 0 3px #050506}}
.ph>div:after{{content:"";position:absolute;inset:0;z-index:3;background:linear-gradient(118deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 21%,transparent 21.3%)}}
.lh>div:before{{left:44px!important;top:20px!important}}.zo{{position:absolute;left:76px;width:928px;border-radius:50px;overflow:hidden;border:4px solid #EBCB85;box-shadow:0 50px 90px -10px rgba(0,0,0,.6),0 0 0 12px rgba(255,255,255,.14)}}.zo img{{position:absolute}}
.q{{display:grid;grid-template-columns:1fr 1fr;gap:24px;position:absolute;left:76px;right:76px;bottom:180px}}.q div{{height:176px;border-radius:44px;background:rgba(8,14,30,.6);border:2.5px solid rgba(243,212,142,.85);display:flex;align-items:center;gap:22px;padding:0 24px;color:#FFF9EA;font:700 50px/1.05 C;font-feature-settings:"lnum";backdrop-filter:blur(16px);box-shadow:0 24px 50px -12px rgba(0,0,0,.55);text-align:left}}.q b{{flex:none;width:78px;height:78px;border-radius:50%;background:linear-gradient(140deg,#FBE5AE,#D9AE58);color:#1d1606;display:grid;place-items:center;font:700 46px/1 C;padding-bottom:4px}}
.chip{{display:inline-block;padding:17px 42px 19px;border-radius:50px;background:linear-gradient(140deg,#FBE5AE,#D9AE58);color:#1d1606;font-weight:700;font-size:35px;box-shadow:0 18px 40px -8px rgba(0,0,0,.5)}}
.g3{{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;position:absolute;left:76px;right:76px;bottom:180px}}.g3 div{{height:142px;border-radius:38px;display:grid;place-items:center;font-size:41px;font-weight:700;color:#FFF9EA;background:rgba(8,14,30,.56);border:2.5px solid rgba(243,212,142,.8);backdrop-filter:blur(16px)}}
.bd{{position:absolute;left:76px;right:76px;top:296px;display:grid;grid-template-columns:1fr 1fr;gap:24px}}.bd div{{height:434px;border-radius:46px;overflow:hidden;position:relative;border:4px solid #EBCB85;box-shadow:0 30px 60px -12px rgba(0,0,0,.65)}}.bd img{{position:absolute;width:152%;left:-26%;top:-590px}}.bd b{{position:absolute;left:20px;top:20px;width:76px;height:76px;border-radius:50%;background:linear-gradient(140deg,#FBE5AE,#D9AE58);color:#1d1606;display:grid;place-items:center;font:700 48px/1 C;font-feature-settings:"lnum";padding-bottom:4px}}
'''
def ph(ui,f,x=0,top=470,w=1,ry=0,rz=0,rx=4,y=0):return f'<div class="ph {"lh" if ui[0] in "tb" else ""}" style="top:{top}px;transform:translateX({x}px) rotateX({rx}deg) rotateY({ry}deg) rotateZ({rz}deg) scale({w});transform-origin:50% 0"><div><img src="{UI}{ui}/{f:04d}.jpg" style="margin-top:-{y*.6:.0f}px"></div></div>'
def body(n,k,sc,d):
    day=d.get('day');i,s,g,v=DAY if day else NIGHT
    B=lambda f,c='':f'<div class="bg {c}" style="background-image:url({AS}{f});background-position:{d.get("pos","50% 40%")}"></div>'
    o=f'<style>{CSS}:root{{--i:{i};--s:{s};--g:{g};--v:{v};--o:{d.get("o",.5 if day else .5)}}}</style>'
    if isinstance(sc,tuple):o+=B(sc[0])+B(sc[1],'r')
    else:o+=B(sc)
    o+='<div class=veil></div>'
    H=f'<div class="c {"" if day else "n"}">'+(f'<img src="{LOGO}" style="width:{d["logo"]}px;border-radius:50%;margin-bottom:20px;box-shadow:0 0 0 4px #EBCB85,0 20px 50px rgba(0,0,0,.6)"><br>' if d.get('logo') else '')+f'<h1 style="font-size:{d.get("fs",92)}px">{e(d["h"])}</h1>'+(f'<p>{e(d["s"])}</p>' if d.get('s') else '')+(f'<div class=chip style="margin-top:28px">{d["chip"]}</div>' if d.get('chip') else '')+'</div>'
    M='<div class=foot></div><div class=mark>Zahra</div>'
    if k=='phone':o+='<div class=st>'+ph(*d['ui'],top=d.get('top',470),ry=d.get('ry',-15),rz=d.get('rz',3),y=d.get('y',0),x=d.get('x',0),w=d.get('w',1))+'</div>'
    if k=='duo':a,b=d['ui'];o+='<div class=st>'+ph(*a,x=-228,top=d.get('top',440),w=.86,ry=13,rz=-3)+ph(*b,x=228,top=d.get('top',440)+60,w=.86,ry=-13,rz=3)+'</div>'
    if k=='zoom':
        x,y,w,h=d['crop'];z=920/w;o+=f'<div class=zo data-h={h*z:.0f}><img src="{UI}{d["ui"][0]}/{d["ui"][1]:04d}.jpg" style="width:{936*z:.0f}px;left:{-x*z:.0f}px;top:{-y*z:.0f}px"></div>'
    if k=='quiz':o+='<div class=q>'+''.join(f'<div><b>{"ABCD"[j]}</b>{e(t)}</div>' for j,t in enumerate(d['q']))+'</div>'
    if k=='grid':o+='<div class=g3>'+''.join(f'<div style="{"font-size:29px" if len(t)>11 else ""}">{t}</div>' for t in d['L'])+'</div>'
    if k=='beads':o+='<div class=bd>'+''.join(f'<div><img src="{UI}{u}/0030.jpg"><b>{j}</b></div>' for j,u in enumerate(d['L'],1))+'</div>'
    if k=='twelve':o+='<style>.foot{height:190px}</style><div style="position:absolute;left:76px;right:76px;top:372px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px">'+''.join(f'<div style="height:252px;border-radius:38px;background:rgba(8,14,30,.55);border:2.5px solid rgba(243,212,142,.8);backdrop-filter:blur(14px);display:grid;place-items:center;align-content:center;gap:16px;font-weight:700;font-size:27px;color:#FFF9EA"><img src="{AS}beads/b_{b}.webp" style="width:142px;height:142px;object-fit:contain;filter:drop-shadow(0 14px 14px rgba(0,0,0,.6))">{t}</div>' for b,t in (('pearl','Pearl'),('amber','Amber'),('feroza','Feroza'),('ruby','Ruby'),('jade','Jade'),('topaz','Topaz'),('olivewood','Olive wood'),('murano','Murano'),('diamond','Diamond'),('aqeeq','Aqeeq'),('marble','Marble'),('crystal','Crystal')))+'</div>'
    if k=='big':o+=f'<div style="position:absolute;left:0;right:0;top:{d["t"]}px;text-align:center;font:700 400px/.8 C;color:#F3D48E;font-feature-settings:\'lnum\';text-shadow:0 20px 70px rgba(0,0,0,.7)">{d["big"]}</div>'
    if k=='size':
        z=920/590;o+=''.join(f'<div class=zo style="top:{t}px;height:300px" data-k=1><img src="{UI}s2/{f}.jpg" style="width:{936*z:.0f}px;left:{-172*z:.0f}px;top:{-590*z:.0f}px"></div>' for t,f in((470,'0010'),(820,'0085')))
    return o+M+H
FIX='''()=>{const c=document.querySelector('.c').getBoundingClientRect().bottom;const z=document.querySelector('.zo:not([data-k])');if(z){const t=c+44;z.style.top=t+'px';z.style.height=Math.min(+z.dataset.h,1206-t)+'px'}
const r=[];const o=document.querySelector('.q,.g3,.bd');if(o&&o.getBoundingClientRect().top<c+20)r.push('list over text');const p=[...document.querySelectorAll('.ph')].map(e=>e.getBoundingClientRect().top);if(p.length&&Math.min(...p)<c+16)r.push('phone '+Math.min(...p)+' text '+c);for(const h of document.querySelectorAll('.q div,.g3 div'))if(h.scrollWidth>h.clientWidth+1)r.push('wide '+h.textContent);return r}'''
if __name__=='__main__':
    want=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else None
    with sync_playwright() as pw:
        b=pw.chromium.launch();pg=b.new_page(viewport={'width':1080,'height':1350})
        for n,k,sc,d in P:
            if want and n not in want:continue
            open('t.html','w').write('<!doctype html><meta charset=utf-8>'+body(n,k,sc,d));pg.goto('file:///home/claude/insta/t.html');pg.evaluate('document.fonts.ready');pg.wait_for_timeout(150)
            x=pg.evaluate(FIX)
            if x:print(n,k,x)
            pg.screenshot(path=f'v2/{n:02d}.jpg',type='jpeg',quality=93)
        b.close()
