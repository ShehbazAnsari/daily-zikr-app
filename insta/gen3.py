import sys,html
from playwright.sync_api import sync_playwright
from posts3 import P
R='file:///home/claude/daily-zikr-app/';AS=R+'assets/';F=R+'node_modules/@expo-google-fonts/';UI='file:///home/claude/reels6/ui/'
LOGO='file:///home/claude/out/Zahra%20Instagram%20profile%20photo.png'
e=lambda s:html.escape(s).replace('Al-Kahf','<nobr>Al-Kahf</nobr>').replace('\n','<br>')
TON=dict(green=('20,80,63','9,38,30'),maroon=('104,24,36','42,8,16'),navy=('32,48,112','10,16,46'),violet=('74,42,108','26,13,46'),purple=('80,54,136','24,14,50'),rose=('130,62,84','52,18,34'),teal=('18,66,78','9,24,46'))
DAY=('#0E2F28','#2F4F47','#8A5F12','255,252,244');NIGHT=('#FFF9EA','#E8E2D2','#F0CF86','8,12,26')
CSS=f'''@font-face{{font-family:C;src:url({F}cormorant-garamond/700Bold/CormorantGaramond_700Bold.ttf)}}@font-face{{font-family:M;font-weight:500;src:url({F}manrope/500Medium/Manrope_500Medium.ttf)}}@font-face{{font-family:M;font-weight:700;src:url({F}manrope/700Bold/Manrope_700Bold.ttf)}}@font-face{{font-family:B;src:url({F}alex-brush/400Regular/AlexBrush_400Regular.ttf)}}
*{{box-sizing:border-box;margin:0}}body{{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:M,'Noto Sans Devanagari','Noto Sans Bengali','Noto Sans Tamil','Noto Naskh Arabic';font-weight:500;color:var(--i);background:#000}}
.bg{{position:absolute;inset:0;background-size:cover;filter:saturate(1.12) contrast(1.05)}}.bg.r{{clip-path:polygon(56% 0,100% 0,100% 100%,44% 100%)}}
.tint{{position:absolute;inset:0;background:rgb(var(--t1));mix-blend-mode:color;opacity:.66}}
.veil{{position:absolute;inset:0;background:linear-gradient(rgba(var(--t1),.95) 0,rgba(var(--t1),.86) 25%,rgba(var(--t1),.30) 47%,rgba(var(--t2),.18) 66%,rgba(var(--t2),.8) 100%),radial-gradient(120% 90% at 50% 46%,transparent 58%,rgba(var(--t2),.55))}}
.pat{{position:absolute;inset:0;background:#E9C877;opacity:.13;-webkit-mask:url({AS}ui/flowers.webp) 0 0/760px auto}}
.fr{{position:absolute;inset:22px;border-radius:58px;border:3px solid rgba(233,200,119,.95);z-index:8;box-shadow:0 0 0 60px rgb(var(--t2))}}.fr:after{{content:"";position:absolute;inset:9px;border-radius:47px;border:1.5px solid rgba(233,200,119,.55)}}
.foot{{position:absolute;left:0;right:0;bottom:0;height:250px;z-index:6}}.foot svg{{position:absolute;inset:0;width:100%;height:100%}}
.orn{{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:22px}}.orn i{{width:120px;height:2px;background:linear-gradient(90deg,transparent,#E9C877)}}.orn i:last-child{{transform:scaleX(-1)}}.orn b{{width:13px;height:13px;background:#E9C877;transform:rotate(45deg)}}
.mark{{position:absolute;left:60px;right:60px;bottom:62px;z-index:7;font:70px/1 B;color:#EFCF87;text-shadow:0 2px 10px rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;gap:22px}}.mark i{{width:130px;height:2px;background:linear-gradient(90deg,transparent,#E9C877)}}.mark i:last-child{{transform:scaleX(-1)}}.mark b{{width:14px;height:14px;background:#E9C877;transform:rotate(45deg)}}
.c{{position:absolute;left:88px;right:88px;top:78px;z-index:4;text-align:center}}h1{{font:700 92px/1 C;letter-spacing:-.8px;text-wrap:balance;font-feature-settings:"lnum"}}.c p{{font-size:36px;line-height:1.36;color:var(--s);margin-top:20px;text-wrap:balance}}
.q,.g3,.bd{{z-index:5}}
.n h1,.n p{{text-shadow:0 2px 22px rgba(0,0,0,.55)}}
.st{{position:absolute;left:0;right:0;top:0;bottom:0;perspective:2300px}}
.ph{{position:absolute;left:50%;width:576px;height:1206px;margin-left:-288px;border-radius:66px;padding:11px;background:linear-gradient(115deg,#6d7278,#1b1d20 12%,#0d0e10 50%,#2a2d31 88%,#8b9197);box-shadow:-2px 0 0 1px #3a3d41,0 70px 90px -18px rgba(0,0,0,.62),0 18px 34px rgba(0,0,0,.4)}}
.ph:before{{content:"";position:absolute;right:-7px;top:250px;width:7px;height:96px;border-radius:0 5px 5px 0;background:#26292c;box-shadow:0 -150px 0 0 #26292c,0 -96px 0 0 #26292c}}
.ph>div{{height:100%;border-radius:56px;overflow:hidden;background:#000;border:7px solid #050506;position:relative}}.ph img{{width:100%;display:block}}
.ph>div:before{{content:"";position:absolute;z-index:2;left:50%;top:13px;width:19px;height:19px;margin-left:-9px;border-radius:50%;background:radial-gradient(circle at 40% 38%,#33405a,#050506 58%);box-shadow:0 0 0 3px #050506}}
.ph>div:after{{content:"";position:absolute;inset:0;z-index:3;background:linear-gradient(118deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 21%,transparent 21.3%)}}
.lh>div:before{{left:44px!important;top:20px!important}}.zo{{position:absolute;z-index:5;left:92px;width:896px;border-radius:50px;overflow:hidden;border:4px solid #EBCB85;box-shadow:0 50px 90px -10px rgba(0,0,0,.6),0 0 0 12px rgba(255,255,255,.14)}}.zo img{{position:absolute}}
.tl{{border-radius:40px;border:2px solid rgba(233,200,119,.6);position:relative;overflow:hidden;box-shadow:0 26px 50px -14px rgba(0,0,0,.6)}}.tl:after{{content:"";position:absolute;inset:9px;border-radius:31px;border:1.5px solid rgba(233,200,119,.5)}}.tl .im{{position:absolute;inset:0;background-size:cover;background-position:50% 30%}}.tl .gr{{position:absolute;inset:0}}.tl span{{position:relative;z-index:2;color:#FFF9EA;text-shadow:0 2px 8px rgba(0,0,0,.6)}}.q{{display:grid;grid-template-columns:1fr 1fr;gap:26px;position:absolute;left:92px;right:92px;bottom:262px;z-index:5}}.q .tl{{height:214px;display:flex;align-items:flex-end;padding:0 30px 26px;font:700 52px/1 C;font-feature-settings:"lnum"}}.q .tl u{{position:absolute;z-index:2;left:26px;top:24px;width:66px;height:66px;border-radius:50%;background:linear-gradient(140deg,#FBE5AE,#D9AE58);color:#1d1606;display:grid;place-items:center;font:700 40px/1 C;padding-bottom:4px;text-decoration:none}}
.chip{{display:inline-block;padding:17px 42px 19px;border-radius:50px;background:linear-gradient(140deg,#FBE5AE,#D9AE58);color:#1d1606;font-weight:700;font-size:35px;box-shadow:0 18px 40px -8px rgba(0,0,0,.5)}}
.g3{{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;position:absolute;left:92px;right:92px;bottom:262px;z-index:5}}.g3 .tl{{height:214px;display:flex;align-items:flex-end;padding:0 24px 24px;font:700 39px/1 C}}.g3.s .tl{{height:126px;align-items:center;justify-content:center;padding:0;font:700 36px/1 M,'Noto Sans Devanagari','Noto Sans Bengali','Noto Sans Tamil','Noto Naskh Arabic';border-radius:32px}}.g3.s .tl:after{{border-radius:23px;inset:8px}}
.bd{{position:absolute;left:92px;right:92px;top:292px;display:grid;grid-template-columns:1fr 1fr;gap:24px}}.bd div{{height:386px;border-radius:46px;overflow:hidden;position:relative;border:4px solid #EBCB85;box-shadow:0 30px 60px -12px rgba(0,0,0,.65)}}.bd img{{position:absolute;width:152%;left:-26%;top:-570px}}.bd b{{position:absolute;left:20px;top:20px;width:76px;height:76px;border-radius:50%;background:linear-gradient(140deg,#FBE5AE,#D9AE58);color:#1d1606;display:grid;place-items:center;font:700 48px/1 C;font-feature-settings:"lnum";padding-bottom:4px}}
'''
def ph(ui,f,x=0,top=470,w=1,ry=0,rz=0,rx=4,y=0):return f'<div class="ph {"lh" if ui[0] in "tb" else ""}" style="top:{top}px;transform:translateX({x}px) rotateX({rx}deg) rotateY({ry}deg) rotateZ({rz}deg) scale({w});transform-origin:50% 0"><div><img src="{UI}{ui}/{f:04d}.jpg" style="margin-top:-{y*.6:.0f}px"></div></div>'
CY=['green','navy','maroon','violet','purple','rose','teal']
def tile(t,ton,im=None,pre=''):
    a,b=TON[ton];return f'<div class=tl style="background:linear-gradient(135deg,rgb({a}),rgb({b}))">'+(f'<div class=im style="background-image:url({AS}tiles/{im}.jpg)"></div><div class=gr style="background:linear-gradient(150deg,rgba({a},.05),rgba({b},.28) 45%,rgba({b},.93))"></div>' if im else '')+f'{pre}<span>{t}</span></div>'
def body(n,k,sc,d):
    a,b=TON[d.get('ton','green')];i,s,g,v=NIGHT
    B=lambda f,c='':f'<div class="bg {c}" style="background-image:url({AS}{f});background-position:{d.get("pos","50% 40%")}"></div>'
    o=f'<style>{CSS}:root{{--i:{i};--s:{s};--g:{g};--v:{v};--t1:{a};--t2:{b}}}</style>'
    if isinstance(sc,tuple):o+=B(sc[0])+B(sc[1],'r')
    else:o+=B(sc)
    o+='<div class=tint></div><div class=veil></div><div class=pat></div>'
    H=f'<div class="c n">'+(f'<img src="{LOGO}" style="width:{d["logo"]}px;border-radius:50%;margin-bottom:16px;box-shadow:0 0 0 3px #EBCB85,0 20px 50px rgba(0,0,0,.6)"><br>' if d.get('logo') else '')+f'<h1 style="font-size:{d.get("fs",90)}px">{e(d["h"])}</h1>'+(f'<p>{e(d["s"])}</p>' if d.get('s') else '')+(f'<div class=chip style="margin-top:26px">{d["chip"]}</div>' if d.get('chip') else '<div class=orn><i></i><b></b><i></i></div>')+'</div>'
    M=f'<div class=foot><svg viewBox="0 0 1080 250" preserveAspectRatio=none><defs><linearGradient id=fg x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color="rgb({a})"/><stop offset=1 stop-color="rgb({b})"/></linearGradient></defs><path d="M0 96Q540 -46 1080 96V250H0Z" fill="url(#fg)"/><path d="M0 96Q540 -46 1080 96" fill=none stroke="#E9C877" stroke-width=4 /><path d="M0 112Q540 -30 1080 112" fill=none stroke="#E9C877" stroke-opacity=.4 stroke-width=1.6 /></svg><div class=pat style="-webkit-mask:url({AS}ui/flowers.webp) 0 -900px/760px auto;clip-path:path(\'M0 96Q540 -46 1080 96V250H0Z\')"></div></div><div class=mark><i></i><b></b><span>Zahra</span><b></b><i></i></div><div class=fr></div>'
    if k=='phone':o+='<div class=st>'+ph(*d['ui'],top=d.get('top',470),ry=d.get('ry',-15),rz=d.get('rz',3),y=d.get('y',0),x=d.get('x',0),w=d.get('w',1))+'</div>'
    if k=='duo':a,b=d['ui'];o+='<div class=st>'+ph(*a,x=-228,top=d.get('top',440),w=.86,ry=13,rz=-3)+ph(*b,x=228,top=d.get('top',440)+60,w=.86,ry=-13,rz=3)+'</div>'
    if k=='zoom':
        x,y,w,h=d['crop'];z=888/w;o+=f'<div class=zo data-h={h*z:.0f}><img src="{UI}{d["ui"][0]}/{d["ui"][1]:04d}.jpg" style="width:{936*z:.0f}px;left:{-x*z:.0f}px;top:{-y*z:.0f}px"></div>'
    if k=='quiz':o+='<div class=q>'+''.join(tile(e(t),CY[j],['quran_night','tasbeeh_x','namaz_night','sleep_night'][j] if 0 else None,f'<u>{"ABCD"[j]}</u>') for j,t in enumerate(d['q']))+'</div>'
    if k=='grid':o+=f'<div class="g3 {"s" if len(d["L"])>9 else ""}">'+''.join(tile(f'<span style="{"font-size:26px" if len(t)>11 and len(d["L"])>9 else ""}">{t}</span>',c,im) for t,c,im in d['L'])+'</div>'
    if k=='beads':o+='<div class=bd>'+''.join(f'<div><img src="{UI}{u}/0030.jpg"><b>{j}</b></div>' for j,u in enumerate(d['L'],1))+'</div>'
    if k=='twelve':o+='<div style="position:absolute;left:92px;right:92px;top:392px;z-index:5;display:grid;grid-template-columns:repeat(4,1fr);gap:20px">'+''.join(f'<div style="height:220px;border-radius:38px;background:linear-gradient(135deg,rgb({TON[CY[(j*3+j//4)%6]][0]}),rgb({TON[CY[(j*3+j//4)%6]][1]}));border:2px solid rgba(243,212,142,.7);box-shadow:inset 0 0 0 7px transparent,0 20px 40px -12px rgba(0,0,0,.6);display:grid;place-items:center;align-content:center;gap:12px;font-weight:700;font-size:26px;color:#FFF9EA"><img src="{AS}beads/b_{b}.webp" style="width:124px;height:124px;object-fit:contain;filter:drop-shadow(0 14px 14px rgba(0,0,0,.6))">{t}</div>' for j,(b,t) in enumerate((('pearl','Pearl'),('amber','Amber'),('feroza','Feroza'),('ruby','Ruby'),('jade','Jade'),('topaz','Topaz'),('olivewood','Olive wood'),('murano','Murano'),('diamond','Diamond'),('aqeeq','Aqeeq'),('marble','Marble'),('crystal','Crystal'))))+'</div>'
    if k=='big':o+=f'<div style="position:absolute;left:0;right:0;top:{d["t"]}px;text-align:center;font:700 400px/.8 C;color:#F3D48E;font-feature-settings:\'lnum\';text-shadow:0 20px 70px rgba(0,0,0,.7)">{d["big"]}</div>'
    if k=='size':
        z=888/590;o+=''.join(f'<div class=zo style="top:{t}px;height:300px" data-k=1><img src="{UI}s2/{f}.jpg" style="width:{936*z:.0f}px;left:{-172*z:.0f}px;top:{-590*z:.0f}px"></div>' for t,f in((430,'0010'),(765,'0085')))
    return o+M+H
FIX='''()=>{const c=document.querySelector('.c').getBoundingClientRect().bottom;const z=document.querySelector('.zo:not([data-k])');if(z){const t=c+44;z.style.top=t+'px';z.style.height=Math.min(+z.dataset.h,1104-t)+'px'}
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
            pg.screenshot(path=f'v3/{n:02d}.jpg',type='jpeg',quality=93)
        b.close()
