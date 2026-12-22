# The native splash picture: the welcome screen's flower, closed to the size at
# which it starts opening there, so the phone's splash grows into the app's own.
# One picture per background (cream by day, emerald at night).
import math
from playwright.sync_api import sync_playwright
RINGS = [(16, 60, 190, 17, 11.25, 1.5, .6), (8, 54, 160, 40, 22.5, 2.2, .85), (8, 50, 120, 38, 0, 2.4, 1)]  # as in Welcome.js, lines bolder for the small size
def petal(r0, r1, w):
    a = lambda f: -(r0 + (r1 - r0) * f)
    return f"M0 {-r0}C{w} {a(.28)} {w*.62} {a(.74)} 0 {-r1}C{-w*.62} {a(.74)} {-w} {a(.28)} 0 {-r0}Z"
def star(r, q=.72):
    return "M" + "L".join(f"{r*(1 if k%2==0 else q)*math.sin(math.pi*k/8):.2f} {-r*(1 if k%2==0 else q)*math.cos(math.pi*k/8):.2f}" for k in range(16)) + "Z"
def svg(line, bg, deep, tip):
    o = f"<defs><linearGradient id=p x1=0 y1=0 x2=0 y2=1><stop stop-color='{tip}' stop-opacity=.6 /><stop offset=1 stop-color='{deep}' stop-opacity=.12 /></linearGradient><linearGradient id=s x1=0 y1=0 x2=1 y2=1><stop stop-color='{tip}' /><stop offset=1 stop-color='{deep}' /></linearGradient></defs>"
    for n, r0, r1, w, off, lw, op in RINGS:
        for k in range(n):
            o += f"<g opacity={op} transform='rotate({off + k*360/n - 26:.2f})'><path d='{petal(r0, r1, w)}' fill=url(#p) stroke='{line}' stroke-width={lw} /></g>"
    o += f"<circle r=48 fill='{bg}' stroke='{line}' stroke-width=2.4 /><circle r=40 fill=none stroke='{line}' stroke-opacity=.55 stroke-width=2.6 stroke-dasharray='.1 9.87' stroke-linecap=round />"
    o += f"<path d='{star(28)}' fill=url(#s) /><path d='{star(16)}' fill='{bg}' /><circle r=6 fill='{line}' />"
    return f"<svg xmlns='http://www.w3.org/2000/svg' width=800 height=800 viewBox='-205 -205 410 410'>{o}</svg>"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 800, "height": 800})
    for name, c in (("splash-icon", ("#B8892F", "#FFF2D5", "#A97827", "#E3B95C")), ("splash-icon-dark", ("#E9C877", "#0B2A23", "#C9A24D", "#F6DE9A"))):
        g.set_content(f"<body style='margin:0'>{svg(*c)}"); g.screenshot(path=f"assets/{name}.png", omit_background=True)
