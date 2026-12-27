# The app's quiet background and the soft light behind the headers' words, as pictures: the
# phone draws them at once, where a drawing (SVG) had to be painted again on every page.
# Run: python3 design/flowers.py
import cairocffi as cairo, numpy as np, os
from PIL import Image
os.makedirs('assets/ui', exist_ok=True)
S, COLS, ROWS, K = 60, 7, 16, 2   # 420 x 960 points at twice the size
def petal(g, x0, y0):
    c = S / 2
    for x, y in ((0, 0), (S, 0), (S, S), (0, S)):
        a = (x + (c - x) * .82, y + (c - y) * .18); b = (x + (c - x) * .18, y + (c - y) * .82)
        g.move_to(x0 + x, y0 + y)
        q(g, x0 + x, y0 + y, x0 + a[0], y0 + a[1], x0 + c, y0 + c); q(g, x0 + c, y0 + c, x0 + b[0], y0 + b[1], x0 + x, y0 + y)
def q(g, x0, y0, x1, y1, x2, y2): g.curve_to(x0 + 2 / 3 * (x1 - x0), y0 + 2 / 3 * (y1 - y0), x2 + 2 / 3 * (x1 - x2), y2 + 2 / 3 * (y1 - y2), x2, y2)
im = cairo.ImageSurface(cairo.FORMAT_A8, S * COLS * K, S * ROWS * K); g = cairo.Context(im); g.scale(K, K); g.set_line_width(.9)
for r in range(ROWS):
    strong = .75 + .25 * r / (ROWS - 1)
    for i in range(COLS):
        g.push_group(); petal(g, i * S, r * S); g.set_source_rgba(1, 1, 1, .8 * strong); g.stroke(); g.pop_group_to_source(); g.paint()
        for x, y in ((S / 2, 0), (0, S / 2)): g.arc(i * S + x, r * S + y, 1.1, 0, 7); g.set_source_rgba(1, 1, 1, strong); g.fill()
a = np.frombuffer(im.get_data(), 'u1').reshape(im.get_height(), im.get_stride())[:, :im.get_width()]
Image.fromarray(np.dstack([np.full_like(a, 255)] * 3 + [a]), 'RGBA').save('assets/ui/flowers.webp', lossless=True, exact=True)
n = 192; y, x = np.mgrid[-1:1:n * 1j, -1:1:n * 1j]; d = np.hypot(x, y); v = np.interp(d, [0, .58, 1], [255, 150, 0]).astype('u1')
Image.fromarray(np.dstack([np.full_like(v, 255)] * 3 + [v]), 'RGBA').save('assets/ui/glow.webp', lossless=True, exact=True)
