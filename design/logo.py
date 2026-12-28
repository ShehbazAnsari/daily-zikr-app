# Zahra logo: the word زَهْرَاء in gold, set in a round emerald disc inside a
# bevelled eight-pointed gold star, ringed by a tasbeeh of 99 beads, with the
# start screen's flower drawn very quietly behind the name.
# Run from the repo root: python3 design/logo.py <AmiriQuran.ttf>
# It writes the app icon, both layers of the Android icon, the favicons, the
# store icon and the profile photo, and puts the icon on the 15 store banners.
import base64, glob, io, math, sys
ZAHRA = "زَهْرَاء"
def petal(r0,r1,w):
    a=lambda f:-(r0+(r1-r0)*f)
    L=f"M0 {-r0}C{-w} {a(.28)} {-w*.62} {a(.74)} 0 {-r1}"      # left side, foot to tip
    Rr=f"M0 {-r0}C{w} {a(.28)} {w*.62} {a(.74)} 0 {-r1}"
    return L+f"L0 {-r0}Z",Rr+f"L0 {-r0}Z",f"M0 {-r0}C{w} {a(.28)} {w*.62} {a(.74)} 0 {-r1}C{-w*.62} {a(.74)} {-w} {a(.28)} 0 {-r0}Z"
def lin(i,st,x2=0,y2=1,x1=0,y1=0):return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{p}"/>' for o,c,p in[(s+(1,))[:3] for s in st])+'</linearGradient>'
def rad(i,st,r=.5):return f'<radialGradient id="{i}" cx=".5" cy=".5" r="{r}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{p}"/>' for o,c,p in[(s+(1,))[:3] for s in st])+'</radialGradient>'
def wrap(defs,body,scale=1):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-512 -512 1024 1024" width="1024" height="1024"><defs>{defs}</defs>{body}</svg>'
def star8(s):
    t=s*math.sqrt(2);n=t-s
    P=[(0,-t),(n,-s),(s,-s),(s,-n),(t,0),(s,n),(s,s),(n,s),(0,t),(-n,s),(-s,s),(-s,n),(-t,0),(-s,-n),(-s,-s),(-n,-s)]
    return P
def path(P):return 'M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in P)+'Z'
def mix(a,b,t):return tuple(int(p+(q-p)*t) for p,q in zip(a,b))
STOPS=[(0,(92,55,12)),(.25,(150,98,28)),(.5,(208,155,60)),(.72,(244,209,125)),(.9,(255,241,196)),(1,(255,251,232))]
def gold(v):
    v=max(0,min(1,v))
    for (a,c),(b,d) in zip(STOPS,STOPS[1:]):
        if v<=b:return '#%02x%02x%02x'%mix(c,d,(v-a)/(b-a))
def bevel(s0,s1,inv=1):
    A,B=star8(s0),star8(s1);o='';L=(-.55,-.83)
    for i in range(16):
        j=(i+1)%16;dx,dy=A[j][0]-A[i][0],A[j][1]-A[i][1];l=math.hypot(dx,dy);nx,ny=dy/l*inv,-dx/l*inv;v=.5+.46*(nx*L[0]+ny*L[1]);c=gold(v)
        g=f'f{int(s0)}_{int(s1)}_{i}'
        o+=f'<linearGradient id="{g}" gradientUnits="userSpaceOnUse" x1="{A[i][0]}" y1="{A[i][1]}" x2="{A[j][0]}" y2="{A[j][1]}"><stop offset="0" stop-color="{gold(v-.07)}"/><stop offset=".45" stop-color="{gold(v+.13)}"/><stop offset="1" stop-color="{gold(v-.07)}"/></linearGradient><path d="M{A[i][0]} {A[i][1]}L{A[j][0]} {A[j][1]}L{B[j][0]} {B[j][1]}L{B[i][0]} {B[i][1]}Z" fill="url(#{g})" stroke="url(#{g})" stroke-width=".8"/>'
    return o
def emblem_defs_and_art():
    d=rad('bg',[(0,'#23806A'),(.42,'#0F5242'),(.8,'#07332A'),(1,'#03201A')],.74)
    d+=rad('en',[(0,'#14705A'),(.6,'#0C4B3C'),(1,'#072E25')],.62)+rad('ds',[(0,'#177A62'),(.55,'#0B4B3C'),(1,'#042620')],.55)
    d+=lin('up',[(0,'#FFFBE6'),(.35,'#F4D07C'),(.7,'#B77D28'),(1,'#6E430E')],1,1)+lin('dn',[(0,'#6E430E'),(.35,'#B77D28'),(.7,'#F4D07C'),(1,'#FFFBE6')],1,1)
    d+=lin('tx',[(0,'#FFFDF0'),(.3,'#FCE7A6'),(.62,'#EDBE5C'),(1,'#D79A38')])+rad('pe',[(0,'#FFFDF0'),(.42,'#FAE3A2'),(.8,'#D9A441'),(1,'#8A5A18')],.62)+rad('gb',[(0,'#FFFBE2'),(.45,'#F3CC72'),(1,'#8E5C16')],.62)+rad('gm',[(0,'#C9FFE9'),(.35,'#2FB58B'),(1,'#05382B')],.62)
    d+=rad('gw',[(0,'#FFE9AE',.6),(.55,'#FFE6A0',.22),(1,'#FFE6A0',0)])+lin('ln',[(0,'#FFF1BF'),(1,'#C08A35')])
    d+='<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="9" stdDeviation="12" flood-color="#010F0B" flood-opacity=".7"/></filter><filter id="s2" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#010F0B" flood-opacity=".75"/></filter><filter id="in" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter><clipPath id="cd"><circle r="243"/></clipPath>'
    b='<rect x="-512" y="-512" width="1024" height="1024" fill="url(#bg)"/>'
    # the quiet pattern stays, in finer lines
    pt=path(star8(26));b+='<g fill="none" stroke="#E9C877" stroke-opacity=".10" stroke-width="2">'+''.join(f'<path transform="translate({x} {y})" d="{pt}"/>' for i,x in enumerate(range(-510,520,85)) for y in range(-510+(85 if i%2 else 0),520,170))+'</g>'
    ground=b;b='<circle r="500" fill="url(#gw)"/>'
    b+='<circle r="444" fill="none" stroke="url(#ln)" stroke-width="3" stroke-opacity=".8"/><circle r="389" fill="none" stroke="url(#ln)" stroke-width="2.4" stroke-opacity=".6"/>'
    n=99;b+='<g filter="url(#s2)">'
    for k in range(99):  # the full tasbeeh
        a=2*math.pi*k/n;x,y=416*math.sin(a),-416*math.cos(a);r=10.8;b+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="url(#pe)"/><ellipse cx="{x-3.6:.1f}" cy="{y-4.6:.1f}" rx="3.7" ry="2.5" fill="#fff" fill-opacity=".95"/>'
    b+='</g>'
    for k in range(8):
        a=math.pi/8+k*math.pi/4;b+=f'<path transform="translate({444*math.sin(a):.1f} {-444*math.cos(a):.1f}) scale(1.25)" d="M0 -19Q2.6 -2.6 19 0Q2.6 2.6 0 19Q-2.6 2.6 -19 0Q-2.6 -2.6 0 -19Z" fill="#FFFBE8"/>'
    # the star: enamel, then a gold frame with a ridge
    b+=f'<g filter="url(#sh)"><path d="{path(star8(272))}" fill="#6E430E"/></g><path d="{path(star8(262))}" fill="url(#en)"/>'+bevel(272,261)+bevel(261,247,-1)
    b+=f'<path d="{path(star8(272))}" fill="none" stroke="#FFF6D2" stroke-opacity=".55" stroke-width="1.6"/>'
    b+=f'<path d="{path(star8(231))}" fill="none" stroke="url(#ln)" stroke-width="3" stroke-opacity=".9"/>'
    pl=petal(0,56,15)[2];ps=petal(0,38,12)[2]
    for k in range(8):
        # a small opening bud in each point, its stone where the stud was
        b+=f'<g transform="rotate({k*45}) translate(0 -262)"><g transform="translate(0 -4)" fill="none" stroke="url(#ln)" stroke-width="2.4"><path d="{ps}" transform="translate(0 6) rotate(-58)"/><path d="{ps}" transform="translate(0 6) rotate(58)"/></g><g filter="url(#s2)"><circle cy="-8" r="13.5" fill="url(#gb)"/><circle cy="-8" r="9" fill="url(#gm)"/><ellipse cx="-3" cy="-11.5" rx="3" ry="2" fill="#fff" fill-opacity=".9"/></g></g>'
    # the disc
    b+='<g filter="url(#sh)"><circle r="256" fill="url(#up)"/></g><circle r="248" fill="url(#dn)"/><circle r="240" fill="url(#ds)"/>'
    b+='<g clip-path="url(#cd)"><circle r="250" fill="none" stroke="#010F0B" stroke-opacity=".75" stroke-width="26" filter="url(#in)"/></g><circle r="227" fill="none" stroke="url(#ln)" stroke-width="2.6" stroke-opacity=".75"/>'
    f=petal(22,212,34)[2];b+='<g fill="none" stroke="#F3CF7A" stroke-opacity=".13" stroke-width="2.4">'+''.join(f'<path d="{f}" transform="rotate({k*22.5})"/>' for k in range(16))+'</g><circle r="190" fill="url(#gw)" opacity=".5"/>'
    t=lambda fill,dx,dy,ex='':f'<text x="{dx}" y="{57+dy}" text-anchor="middle" direction="rtl" font-family="AQ" font-size="204" fill="{fill}" stroke="{fill}" stroke-width="4.5" stroke-linejoin="round" {ex}>{ZAHRA}</text>'
    b+=f'<g filter="url(#s2)">{t("#6B420E",0,3.4)}</g>{t("#FFFDF0",-1.2,-2)}{t("url(#tx)",0,0)}'
    return d,ground,b

def pages(font):
    from playwright.sync_api import sync_playwright
    d, ground, art = emblem_defs_and_art()
    aq = base64.b64encode(open(font, "rb").read()).decode()
    out = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = b.new_page(viewport={"width": 1024, "height": 1024})
        # Android trims an icon to the middle two thirds of its layer
        for name, body in (("icon", ground + art), ("front", f'<g transform="scale(.68)">{art}</g>'), ("back", ground)):
            p.set_content(f"<style>@font-face{{font-family:AQ;src:url(data:font/ttf;base64,{aq})}}body{{margin:0;background:transparent}}</style>{wrap(d, body)}")
            p.evaluate("document.fonts.ready"); p.wait_for_timeout(500)
            out[name] = p.screenshot(omit_background=name == "front")
        b.close()
    return out

if __name__ == "__main__":
    from PIL import Image, ImageDraw
    im = {k: Image.open(io.BytesIO(v)) for k, v in pages(sys.argv[1]).items()}
    icon = im["icon"].convert("RGB"); at = lambda n: icon.resize((n, n), Image.LANCZOS)
    def light(i):  # steps of 3 in 255: the eye sees no difference, the file is a third smaller
        import numpy as np
        a = np.asarray(i).astype(int); b = np.clip((a + 1) // 3 * 3, 0, 255)
        return Image.fromarray(b.astype("uint8"))
    light(icon).save("assets/icon.png", optimize=True)
    light(im["front"]).save("assets/adaptive-icon.png", optimize=True)
    im["back"].convert("RGB").resize((432, 432), Image.LANCZOS).save("assets/adaptive-back.png", optimize=True)
    for f in ("assets/favicon.png", "website/favicon.png"): at(192).save(f, optimize=True)
    at(512).save("store/graphics/icon-512.png", optimize=True)
    # the icon's place on every store banner: 150 px at (56, 70), inside its gold line
    m = Image.new("L", (1184, 1184), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 1183, 1183), 272, fill=255); m = m.resize((148, 148), Image.LANCZOS)
    for f in sorted(glob.glob("store/graphics/feature-*.png")):
        b = Image.open(f).convert("RGB"); b.paste(at(148), (57, 71), m); b.save(f, optimize=True)
