# Zahra logo: the word زهراء in gold calligraphy, held in a jewelled
# medallion (two eight-pointed stars, a rosette, a ring of tasbeeh beads),
# or under a mihrab arch.
import math, sys
BG = {
  "emerald": ("#2A7A5F", "#0F4536", "#041712"),
  "plum":    ("#8A55AE", "#3E2258", "#12081D"),
  "night":   ("#2B3A78", "#151D44", "#070A1C"),
}
def defs(t):
    a, b, c = BG[t]
    return f'''<defs>
<radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="{a}"/><stop offset="0.5" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3CC"/><stop offset="0.28" stop-color="#F0CF7A"/><stop offset="0.55" stop-color="#C8973C"/><stop offset="0.78" stop-color="#F6DC92"/><stop offset="1" stop-color="#B07E2A"/></linearGradient>
<linearGradient id="goldv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6D8"/><stop offset="0.45" stop-color="#EDC66C"/><stop offset="1" stop-color="#A97827"/></linearGradient>
<radialGradient id="bead" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#FFF8DE"/><stop offset="0.5" stop-color="#E4BA5E"/><stop offset="1" stop-color="#8E6220"/></radialGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FCE3A0" stop-opacity="0.42"/><stop offset="0.6" stop-color="#FCE3A0" stop-opacity="0.08"/><stop offset="1" stop-color="#FCE3A0" stop-opacity="0"/></radialGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000" flood-opacity="0.45"/></filter>
</defs>'''

def poly(cx, cy, r, n, rot=0):
    return "M" + " L".join(f"{cx+r*math.cos(rot+2*math.pi*k/n):.1f},{cy+r*math.sin(rot+2*math.pi*k/n):.1f}" for k in range(n)) + " Z"
def star8(cx, cy, r):   # two overlapping squares, outline of the union
    pts = []
    ri = r * math.cos(math.pi/4) / math.cos(math.pi/8)
    for k in range(16):
        a = -math.pi/2 + math.pi/8*k
        rr = r if k % 2 == 0 else ri
        pts.append(f"{cx+rr*math.cos(a):.1f},{cy+rr*math.sin(a):.1f}")
    return "M" + " L".join(pts) + " Z"

def calli(cx, cy, size):
    # Amiri, gold, with a soft dark shadow so it lifts off the medallion
    return (f'<text x="{cx}" y="{cy:.1f}" text-anchor="middle" font-family="Amiri Quran, Amiri" font-size="{size:.1f}" '
            f'fill="url(#goldv)" filter="url(#sh)">زَهْرَاء</text>')

def sparkle(x, y, r):
    pts = []
    for k in range(8):
        a = math.pi/4*k - math.pi/2; rr = r if k % 2 == 0 else r*0.28
        pts.append(f"{x+rr*math.cos(a):.1f},{y+rr*math.sin(a):.1f}")
    return f'<path d="M{" L".join(pts)} Z" fill="#FFF3CC"/>'

def lattice(w, h, step, op=0.06):
    o = []
    for j in range(-1, int(h/step)+2):
        for i in range(-1, int(w/step)+2):
            x = i*step + (step/2 if j % 2 else 0); y = j*step
            o.append(f'<path d="{star8(x, y, step*0.22)}" fill="none" stroke="#F0CF7A" stroke-opacity="{op}" stroke-width="{step*0.012:.1f}"/>')
    return "".join(o)

def medallion(cx, cy, R, beads=True):
    o = [f'<circle cx="{cx}" cy="{cy}" r="{R*1.3:.1f}" fill="url(#glow)"/>']
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{R*1.15:.1f}" fill="none" stroke="url(#gold)" stroke-opacity="0.45" stroke-width="{R*0.008:.1f}"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{R*1.01:.1f}" fill="none" stroke="url(#gold)" stroke-opacity="0.3" stroke-width="{R*0.006:.1f}"/>')
    if beads:  # 99 tiny beads: the full tasbeeh, quiet
        for k in range(99):
            a = 2*math.pi*k/99
            o.append(f'<circle cx="{cx+R*1.08*math.cos(a):.1f}" cy="{cy+R*1.08*math.sin(a):.1f}" r="{R*0.021:.1f}" fill="url(#bead)"/>')
    sw = R*0.028
    o.append(f'<path d="{star8(cx,cy,R)}" fill="#000" fill-opacity="0.18" stroke="url(#gold)" stroke-width="{sw*1.5:.1f}" stroke-linejoin="round"/>')
    # fine inner echo of the star
    o.append(f'<path d="{star8(cx,cy,R*0.9)}" fill="none" stroke="url(#gold)" stroke-opacity="0.5" stroke-width="{sw*0.4:.1f}" stroke-linejoin="round"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{R*0.70:.1f}" fill="none" stroke="url(#gold)" stroke-width="{sw*0.8:.1f}"/>')
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{R*0.66:.1f}" fill="none" stroke="url(#gold)" stroke-opacity="0.5" stroke-width="{sw*0.35:.1f}"/>')
    # tiny dots on the eight outer points
    for k in range(8):
        a = -math.pi/2 + math.pi/4*k
        o.append(f'<circle cx="{cx+R*0.84*math.cos(a):.1f}" cy="{cy+R*0.84*math.sin(a):.1f}" r="{R*0.025:.1f}" fill="url(#gold)"/>')
    for k in range(8):
        a = -math.pi/2 + math.pi/4*k
        o.append(sparkle(cx+R*1.15*math.cos(a+math.pi/8), cy+R*1.15*math.sin(a+math.pi/8), R*0.045))
    o.append(calli(cx, cy + R*0.17, R*0.62))
    return "".join(o)

def arch(cx, cy, R):
    # mihrab: a pointed arch with an inner line, lamp-star at the top, calligraphy inside
    w = R*0.78; base = cy + R*0.95; spring = cy - R*0.05; apex = cy - R*1.05
    def path(w, base, spring, apex):
        return (f'M{cx-w:.1f},{base:.1f} L{cx-w:.1f},{spring:.1f} '
                f'C{cx-w:.1f},{spring-(spring-apex)*0.55:.1f} {cx-w*0.35:.1f},{apex+(spring-apex)*0.15:.1f} {cx:.1f},{apex:.1f} '
                f'C{cx+w*0.35:.1f},{apex+(spring-apex)*0.15:.1f} {cx+w:.1f},{spring-(spring-apex)*0.55:.1f} {cx+w:.1f},{spring:.1f} '
                f'L{cx+w:.1f},{base:.1f}')
    o = [f'<ellipse cx="{cx}" cy="{cy}" rx="{R*1.1:.1f}" ry="{R*1.25:.1f}" fill="url(#glow)"/>']
    o.append(f'<path d="{path(w,base,spring,apex)} Z" fill="#000" fill-opacity="0.2" stroke="url(#gold)" stroke-width="{R*0.045:.1f}" stroke-linejoin="round"/>')
    o.append(f'<path d="{path(w*0.88,base-R*0.06,spring+R*0.02,apex+R*0.14)}" fill="none" stroke="url(#gold)" stroke-opacity="0.55" stroke-width="{R*0.015:.1f}"/>')
    o.append(f'<line x1="{cx-w*1.12:.1f}" y1="{base:.1f}" x2="{cx+w*1.12:.1f}" y2="{base:.1f}" stroke="url(#gold)" stroke-width="{R*0.045:.1f}" stroke-linecap="round"/>')
    # hanging lamp star
    o.append(f'<line x1="{cx}" y1="{apex+R*0.14:.1f}" x2="{cx}" y2="{cy-R*0.42:.1f}" stroke="url(#gold)" stroke-opacity="0.7" stroke-width="{R*0.012:.1f}"/>')
    o.append(f'<path d="{star8(cx, cy-R*0.34, R*0.1)}" fill="url(#goldv)"/>')
    o.append(calli(cx, cy + R*0.42, R*0.52))
    return "".join(o)

def word(cx, y, size):
    return (f'<text x="{cx}" y="{y:.1f}" text-anchor="middle" font-family="Cormorant Garamond" font-weight="600" '
            f'font-size="{size:.1f}" letter-spacing="{size*0.12:.1f}" fill="url(#goldv)">ZAHRA</text>')

def svg(w, h, t, body, bg=True):
    back = f'<rect width="{w}" height="{h}" fill="url(#bg)"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{defs(t)}{back}{body}</svg>'

def icon(t, kind="medallion", s=1024):
    c = s/2
    body = lattice(s, s, s/6) + (medallion(c, c, s*0.33) if kind == "medallion" else arch(c, c*1.02, s*0.34))
    return svg(s, s, t, body)
def adaptive(t, kind="medallion", s=1024):
    c = s/2
    body = medallion(c, c, s*0.235) if kind == "medallion" else arch(c, c*1.02, s*0.25)
    return svg(s, s, t, body, bg=False)
def splash(t, kind="medallion", s=1024):
    c = s/2; h = int(s*1.3)
    body = (medallion(c, s*0.55, s*0.34) if kind == "medallion" else arch(c, s*0.55, s*0.36)) + word(c, s*1.15, s*0.1)
    return svg(s, h, t, body, bg=False)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "."
    for t in BG:
        for k in ("medallion", "arch"):
            open(f"{out}/icon-{k}-{t}.svg", "w").write(icon(t, k))

def mark(t, s=1024):
    """Medallion alone, sized for the Android 12+ splash circle; the app's
    welcome screen shows the same picture at the same place, then adds the name."""
    c = s/2
    return svg(s, s, t, medallion(c, c, s*0.27), bg=False)

def badge(t, s=1024):
    """Splash mark: the medallion on a round jewel of its own colour, with a
    gold rim, so it sits as well on the cream day splash as on the night one."""
    c = s/2; R = s*0.25
    body = (f'<circle cx="{c}" cy="{c}" r="{R*1.42:.1f}" fill="url(#bg)"/>'
            f'<circle cx="{c}" cy="{c}" r="{R*1.42:.1f}" fill="none" stroke="url(#gold)" stroke-width="{s*0.012:.1f}"/>'
            f'<circle cx="{c}" cy="{c}" r="{R*1.36:.1f}" fill="none" stroke="url(#gold)" stroke-opacity="0.4" stroke-width="{s*0.004:.1f}"/>'
            + medallion(c, c, R))
    return svg(s, s, t, body, bg=False)
