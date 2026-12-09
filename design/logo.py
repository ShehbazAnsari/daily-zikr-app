# Barakah mark: a gold eight-pointed star (Rub el Hizb) framing a crescent
# that cradles a small star of light, on deep emerald.
import math, sys
def star8(cx, cy, r):
    # two overlapping squares as one outline path
    pts=[]
    for k in range(16):
        ang=math.pi/8*k - math.pi/2
        rr = r if k%2==0 else r*0.8284*0.92
        pts.append((cx+rr*math.cos(ang), cy+rr*math.sin(ang)))
    return "M"+" L".join(f"{x:.1f},{y:.1f}" for x,y in pts)+" Z"
def spark(cx, cy, r, inner=0.38):
    pts=[]
    for k in range(16):
        ang=math.pi/8*k - math.pi/2
        rr = r if k%4==0 else (r*0.62 if k%2==0 else r*inner)
        pts.append((cx+rr*math.cos(ang), cy+rr*math.sin(ang)))
    return "M"+" L".join(f"{x:.1f},{y:.1f}" for x,y in pts)+" Z"

def mark(bg=True, scale=1.0, size=1024, word=False):
    s=size; c=s/2
    g=f'''<defs>
  <radialGradient id="bg" cx="50%" cy="42%" r="70%">
    <stop offset="0" stop-color="#1F6E55"/><stop offset="0.55" stop-color="#0F4536"/><stop offset="1" stop-color="#072820"/>
  </radialGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FBE7A8"/><stop offset="0.35" stop-color="#E9C46A"/><stop offset="0.7" stop-color="#C79A3A"/><stop offset="1" stop-color="#F2D383"/>
  </linearGradient>
  <linearGradient id="gold2" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FFF1C4"/><stop offset="0.5" stop-color="#E7BE5C"/><stop offset="1" stop-color="#B8862E"/>
  </linearGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#F6D98B" stop-opacity="0.45"/><stop offset="1" stop-color="#F6D98B" stop-opacity="0"/>
  </radialGradient>
  <mask id="cres"><rect width="{s}" height="{s}" fill="white"/></mask>
</defs>'''
    body=""
    if bg:
        body+=f'<rect width="{s}" height="{s}" fill="url(#bg)"/>'
        # faint lattice of small stars
        for i in range(-1,6):
            for j in range(-1,6):
                x=i*s/5+ (s/10 if j%2 else 0); y=j*s/5
                body+=f'<path d="{star8(x,y,s*0.05)}" fill="none" stroke="#E9C46A" stroke-opacity="0.07" stroke-width="{s*0.004:.1f}"/>'
    k=scale
    R=s*0.36*k
    body+=f'<circle cx="{c}" cy="{c}" r="{R*1.05:.1f}" fill="url(#glow)"/>'
    # star frame: thick gold + fine inner line
    body+=f'<path d="{star8(c,c,R)}" fill="#0B3A2E" fill-opacity="{0.55 if bg else 0.0}" stroke="url(#gold)" stroke-width="{s*0.022*k:.1f}" stroke-linejoin="round"/>'
    body+=f'<path d="{star8(c,c,R*0.88)}" fill="none" stroke="#E9C46A" stroke-opacity="0.55" stroke-width="{s*0.006*k:.1f}" stroke-linejoin="round"/>'
    # crescent (outer circle minus offset circle)
    cr=R*0.47; ox=c-R*0.06; oy=c+R*0.02
    ir=cr*0.84; ix=ox+cr*0.36; iy=oy-cr*0.18
    body+=f'<mask id="cm"><circle cx="{ox:.1f}" cy="{oy:.1f}" r="{cr:.1f}" fill="white"/><circle cx="{ix:.1f}" cy="{iy:.1f}" r="{ir:.1f}" fill="black"/></mask>'
    body+=f'<circle cx="{ox:.1f}" cy="{oy:.1f}" r="{cr:.1f}" fill="url(#gold2)" mask="url(#cm)"/>'
    # star of light in the crescent's embrace
    body+=f'<path d="{spark(ix+ir*0.18, iy-ir*0.05, R*0.17)}" fill="url(#gold2)"/>'
    body+=f'<circle cx="{ix+ir*0.18:.1f}" cy="{iy-ir*0.05:.1f}" r="{R*0.05:.1f}" fill="#FFF6D8"/>'
    if word:
        body+=f'<text x="{c}" y="{c+R+s*0.16:.1f}" text-anchor="middle" font-family="Cormorant Garamond" font-weight="600" font-size="{s*0.13:.1f}" fill="url(#gold2)" letter-spacing="{s*0.004:.1f}">Barakah</text>'
    h = s + (s*0.3 if word else 0)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{int(h)}" viewBox="0 0 {s} {int(h)}">{g}{body}</svg>'

open('icon.svg','w').write(mark(True))
open('fg.svg','w').write(mark(False, scale=0.62))
open('splash.svg','w').write(mark(False, scale=0.9, word=True))
open('fav.svg','w').write(mark(True, scale=1.18))
