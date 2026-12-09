# Barakah logo v2: an open Quran on a rehal, held inside a ring of 33 tasbeeh
# beads (with the imam bead and tassel), and the word "Barakah" beneath.
import math, sys
THEMES = {
  "plum":    dict(bg=("#6A3F8C", "#3A2152", "#1E0F2E"), page="#FBF3DF", page2="#EAD9B4"),
  "emerald": dict(bg=("#1F6E55", "#0F4536", "#062019"), page="#FBF3DF", page2="#EAD9B4"),
}
def defs(t):
    a,b,c = THEMES[t]["bg"]
    return f'''<defs>
<radialGradient id="bg" cx="50%" cy="40%" r="72%"><stop offset="0" stop-color="{a}"/><stop offset="0.55" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0C2"/><stop offset="0.35" stop-color="#EBC76E"/><stop offset="0.7" stop-color="#C2923A"/><stop offset="1" stop-color="#F4D78C"/></linearGradient>
<linearGradient id="goldv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2C9"/><stop offset="0.5" stop-color="#E8C066"/><stop offset="1" stop-color="#B4842C"/></linearGradient>
<radialGradient id="bead" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#FFF6D6"/><stop offset="0.45" stop-color="#E6BD62"/><stop offset="1" stop-color="#9C6E22"/></radialGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F6D98B" stop-opacity="0.35"/><stop offset="1" stop-color="#F6D98B" stop-opacity="0"/></radialGradient>
<linearGradient id="pageL" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#D9C291"/><stop offset="0.25" stop-color="{THEMES[t]["page"]}"/><stop offset="1" stop-color="{THEMES[t]["page2"]}"/></linearGradient>
<linearGradient id="pageR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D9C291"/><stop offset="0.25" stop-color="{THEMES[t]["page"]}"/><stop offset="1" stop-color="{THEMES[t]["page2"]}"/></linearGradient>
</defs>'''

def emblem(cx, cy, R):
    """Bead ring of radius R around an open Quran on a rehal."""
    out = [f'<circle cx="{cx}" cy="{cy}" r="{R*1.15:.1f}" fill="url(#glow)"/>']
    # thread
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R:.1f}" fill="none" stroke="#C99A45" stroke-opacity="0.55" stroke-width="{R*0.012:.1f}"/>')
    # 33 beads, a gap at the bottom for the imam bead
    n = 33; gap = math.radians(34); br = R*0.062
    for k in range(n):
        ang = math.pi/2 + gap/2 + (2*math.pi - gap) * k/(n-1)
        x = cx + R*math.cos(ang); y = cy + R*math.sin(ang)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{br:.1f}" fill="url(#bead)"/>')
    # imam bead + tassel
    iy = cy + R
    out.append(f'<ellipse cx="{cx}" cy="{iy+br*0.3:.1f}" rx="{br*1.05:.1f}" ry="{br*1.5:.1f}" fill="url(#bead)"/>')
    ty = iy + br*1.8
    out.append(f'<path d="M{cx-br*0.35:.1f},{ty:.1f} L{cx+br*0.35:.1f},{ty:.1f} L{cx+br*0.9:.1f},{ty+br*2.3:.1f} L{cx-br*0.9:.1f},{ty+br*2.3:.1f} Z" fill="url(#goldv)"/>')
    for d in (-0.5, 0, 0.5):
        out.append(f'<line x1="{cx+d*br:.1f}" y1="{ty+br*0.6:.1f}" x2="{cx+d*br*1.6:.1f}" y2="{ty+br*2.2:.1f}" stroke="#9C6E22" stroke-opacity="0.6" stroke-width="{br*0.12:.1f}"/>')
    # rehal: two crossing boards
    w = R*0.62; by = cy + R*0.30; sw = R*0.075
    out.append(f'<path d="M{cx-w:.1f},{by-R*0.05:.1f} L{cx+w*0.72:.1f},{by+R*0.38:.1f}" stroke="url(#gold)" stroke-width="{sw:.1f}" stroke-linecap="round"/>')
    out.append(f'<path d="M{cx+w:.1f},{by-R*0.05:.1f} L{cx-w*0.72:.1f},{by+R*0.38:.1f}" stroke="url(#gold)" stroke-width="{sw:.1f}" stroke-linecap="round"/>')
    # open book: cover (gold) behind, then two curved pages
    bw = R*0.66; top = cy - R*0.42; bot = cy + R*0.26; sag = R*0.07
    cov = (f'M{cx:.1f},{bot+sag*1.6:.1f} C{cx-bw*0.4:.1f},{bot+sag*0.2:.1f} {cx-bw*0.8:.1f},{bot+sag*0.6:.1f} {cx-bw-R*0.04:.1f},{bot+R*0.03:.1f} '
           f'L{cx-bw-R*0.04:.1f},{top+R*0.02:.1f} C{cx-bw*0.6:.1f},{top-sag*0.5:.1f} {cx-bw*0.25:.1f},{top-sag*0.2:.1f} {cx:.1f},{top+sag*1.2:.1f} '
           f'C{cx+bw*0.25:.1f},{top-sag*0.2:.1f} {cx+bw*0.6:.1f},{top-sag*0.5:.1f} {cx+bw+R*0.04:.1f},{top+R*0.02:.1f} '
           f'L{cx+bw+R*0.04:.1f},{bot+R*0.03:.1f} C{cx+bw*0.8:.1f},{bot+sag*0.6:.1f} {cx+bw*0.4:.1f},{bot+sag*0.2:.1f} {cx:.1f},{bot+sag*1.6:.1f} Z')
    out.append(f'<path d="{cov}" fill="url(#gold)"/>')
    def page(sign, grad):
        s = sign
        return (f'<path fill="url(#{grad})" d="M{cx:.1f},{top+sag:.1f} C{cx+s*bw*0.25:.1f},{top-sag*0.6:.1f} {cx+s*bw*0.6:.1f},{top-sag*0.9:.1f} {cx+s*bw:.1f},{top-sag*0.2:.1f} '
                f'L{cx+s*bw:.1f},{bot-sag*0.2:.1f} C{cx+s*bw*0.6:.1f},{bot-sag*0.6:.1f} {cx+s*bw*0.25:.1f},{bot-sag*0.4:.1f} {cx:.1f},{bot+sag:.1f} Z"/>')
    out.append(page(-1, "pageL")); out.append(page(1, "pageR"))
    # text lines on the pages (gold hairlines) and a small star medallion at top of each page
    for s in (-1, 1):
        for i in range(5):
            y = top + R*0.12 + i*R*0.085
            x1 = cx + s*bw*0.18; x2 = cx + s*bw*0.84
            out.append(f'<path d="M{x1:.1f},{y+sag*0.15:.1f} Q{(x1+x2)/2:.1f},{y-sag*0.5:.1f} {x2:.1f},{y:.1f}" fill="none" stroke="#B88A3A" stroke-opacity="0.55" stroke-width="{R*0.014:.1f}" stroke-linecap="round"/>')
    out.append(f'<line x1="{cx}" y1="{top+sag:.1f}" x2="{cx}" y2="{bot+sag:.1f}" stroke="#B88A3A" stroke-opacity="0.7" stroke-width="{R*0.012:.1f}"/>')
    # little sparkle of light above the book
    sx, sy, sr = cx, top - R*0.18, R*0.1
    pts = []
    for k in range(8):
        a = math.pi/4*k - math.pi/2; rr = sr if k%2==0 else sr*0.3
        pts.append(f'{sx+rr*math.cos(a):.1f},{sy+rr*math.sin(a):.1f}')
    out.append(f'<path d="M{" L".join(pts)} Z" fill="url(#goldv)"/>')
    return "".join(out)

def word(cx, y, size):
    return (f'<text x="{cx}" y="{y:.1f}" text-anchor="middle" font-family="Cormorant Garamond" font-weight="600" '
            f'font-size="{size:.1f}" letter-spacing="{size*0.04:.1f}" fill="url(#goldv)">Barakah</text>')

def frame(s):
    # thin inset gold border for the icon
    m = s*0.045
    return f'<rect x="{m}" y="{m}" width="{s-2*m}" height="{s-2*m}" rx="{s*0.17}" fill="none" stroke="#E9C877" stroke-opacity="0.35" stroke-width="{s*0.006}"/>'

def icon(t, s=1024):
    c = s/2
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{s}" viewBox="0 0 {s} {s}">{defs(t)}'
            f'<rect width="{s}" height="{s}" fill="url(#bg)"/>{frame(s)}{emblem(c, s*0.405, s*0.265)}{word(c, s*0.885, s*0.13)}</svg>')

def adaptive(t, s=1024):
    # foreground only; safe zone is the centre 61% circle
    c = s/2
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{s}" viewBox="0 0 {s} {s}">{defs(t)}'
            f'{emblem(c, s*0.43, s*0.16)}{word(c, s*0.705, s*0.075)}</svg>')

def splash(t, s=1024):
    c = s/2; h = int(s*1.25)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{h}" viewBox="0 0 {s} {h}">{defs(t)}'
            f'{emblem(c, s*0.47, s*0.36)}{word(c, s*1.12, s*0.15)}</svg>')

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    for t in THEMES:
        open(f"{out}/icon-{t}.svg", "w").write(icon(t))
        open(f"{out}/adaptive-{t}.svg", "w").write(adaptive(t))
        open(f"{out}/splash-{t}.svg", "w").write(splash(t))
