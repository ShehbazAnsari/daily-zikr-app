# Cuts the twelve tassels out cleanly: the outline is traced once by hand on the
# amber one and moved onto the others (they are the same drawing, stretched).
# Reads the first pictures from git, writes assets/beads/t_*.webp.
import io, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
R = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], text=True).strip()
OUT = sys.argv[1] if len(sys.argv) > 1 else R + "/assets/beads"
G = {"amber": ["amber", "crystal", "pearl"], "aqeeq": ["aqeeq", "feroza", "topaz"], "ruby": ["ruby", "diamond"], "jade": ["jade", "marble", "murano", "olivewood"]}
old = lambda n: np.asarray(Image.open(io.BytesIO(subprocess.check_output(["git", "-C", R, "show", f"5d27837:assets/beads/t_{n}.png"]))).convert("RGBA")).astype(np.float32)
A = lambda pts: [(155 + x / 10, 40 + y / 10) for x, y in pts]          # right loose thread, as traced
B = lambda pts: [(8 + (x - 720) / 10, 40 + y / 10) for x, y in pts]    # left loose thread
SKIRT = (B([(1262, 1080), (1245, 1000), (1230, 930), (1205, 850), (1180, 780), (1150, 690), (1110, 610), (1060, 525), (1015, 455), (960, 395), (905, 330), (850, 295), (790, 245)])
  + [(10, 60), (6, 50), (20, 30), (60, 8), (130, 0), (190, 15), (226, 45), (225, 58)]
  + A([(650, 205), (600, 262), (530, 350), (460, 430), (390, 520), (330, 600), (290, 670), (240, 750), (210, 810), (200, 880), (190, 950), (180, 1010), (165, 1085)])
  + [(168, 160), (164, 169), (159, 180), (151, 190), (142, 200), (141, 206), (92.5, 206), (91, 201), (82.5, 190), (76, 180), (70, 170), (65.5, 160), (62.8, 150)])
GAPS = [B([(840, 60), (840, 150), (860, 185), (900, 235), (950, 290), (1000, 350), (1050, 415), (1095, 490), (1140, 570), (1175, 640), (1212, 698), (1190, 600), (1150, 510), (1110, 420), (1060, 350), (1010, 280), (960, 205), (880, 115), (868, 60)]),
        A([(590, 60), (590, 135), (560, 180), (480, 290), (400, 400), (330, 490), (270, 585), (235, 655), (260, 590), (300, 500), (330, 420), (380, 310), (410, 240), (470, 185), (550, 122), (560, 60)])]
SLIT = A([(290, 370), (255, 410), (225, 500), (190, 620), (160, 720), (112, 885), (135, 885), (175, 740), (205, 620), (240, 510), (270, 420)])
LOW = [(92.3, 202), (92, 236.5), (93.5, 239), (89.3, 246), (87.3, 256), (87.7, 264), (91, 272), (97, 278), (104, 282.5), (102, 288), (101.8, 294), (103, 299), (104.5, 304), (100, 308), (95, 312), (92.8, 316), (95, 318.5), (90, 322), (88, 320.7), (85, 321.3),
  (80, 327), (77, 333), (75, 338), (72, 338.3), (70.3, 341), (69.8, 348), (70.8, 356), (73.3, 362), (76.3, 366), (81, 373), (86, 378), (91, 380.7), (95, 381.2), (102, 384.7), (109, 386.7), (116, 387.3), (123, 387), (130, 385.4), (136, 383), (140, 380.8), (144, 381.5),
  (149, 378.6), (154, 373.6), (158, 368.6), (160.8, 365.6), (163.2, 360), (164.6, 352), (164.2, 344), (161.7, 338.4), (159, 338.4), (157, 332), (153, 326), (149, 321.8), (146, 320.9), (144.5, 323), (140.3, 318.3), (141.3, 314), (138.7, 310), (134, 306.3), (128.8, 304), (130.5, 299), (131.5, 294), (131.3, 288), (129.5, 282.5),
  (137, 278), (143, 272), (146.6, 264), (147.2, 256), (145.2, 246), (140.8, 239), (141.4, 236.5), (141.2, 202)]
Z = 8
def paint(shape, polys, M, minus=()):
    h, w = shape; im = Image.new("L", (w * Z, h * Z), 0); d = ImageDraw.Draw(im)
    f = lambda p: [tuple((M @ np.array([x, y, 1.0]))[:2] * Z) for x, y in p]
    for p in polys: d.polygon(f(p), fill=255)
    for p in minus: d.polygon(f(p), fill=0)
    return np.asarray(im.resize((w, h), Image.BOX)).astype(np.float32) / 255
grey = lambda a: cv2.GaussianBlur(cv2.cvtColor(a[..., :3].astype(np.uint8), cv2.COLOR_RGB2GRAY), (3, 3), 0).astype(np.float32)
amber = old("amber"); show = []
START = {"amber": ([[1, 0, 0], [0, 1, 0]], (0, 0)), "aqeeq": ([[.882, 0, 13.2], [0, 1.263, -0.4]], (0, 54)), "ruby": ([[.788, 0, 24.1], [0, 1.1, -1]], (0, 20)), "jade": ([[1.1, 0, 0], [0, .83, 0]], (11.5, -33))}
def best(a, M0, box, free):
    # small search on the numbers themselves: scale and shift, thread edges against thread edges
    x0, y0, x1, y1 = box; e = lambda g: cv2.GaussianBlur(np.abs(cv2.Laplacian(g, cv2.CV_32F)), (3, 3), 0)
    T = e(grey(amber))[y0:y1, x0:x1]; I = e(grey(a)); T = (T - T.mean()) / T.std()
    def score(v):
        W = np.float32([[v[0], 0, v[1]], [0, v[2], v[3]]]) @ np.float32([[1, 0, x0], [0, 1, y0], [0, 0, 1]])
        J = cv2.warpAffine(I, W, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP); return float((T * (J - J.mean()) / (J.std() + 1e-6)).mean())
    v = [M0[0][0], M0[0][2], M0[1][1], M0[1][2]]; s = score(v); step = [.02, 2, .02, 2]
    while max(step[1], step[3]) > .05:
        moved = False
        for i in ([0, 1, 2, 3] if free else [1, 3]):
            for sg in (1, -1):
                u = list(v); u[i] += sg * step[i]
                if i == 0: u[1] -= sg * step[0] * (x0 + x1) / 2
                if i == 2: u[3] -= sg * step[2] * (y0 + y1) / 2
                q = score(u)
                if q > s: v, s, moved = u, q, True
        if not moved: step = [x / 2 for x in step]
    return s, np.array([[v[0], 0, v[1]], [0, v[2], v[3]]])
for ref, names in G.items():
    a = old(ref); H, W = a.shape[:2]; M0, sh = START[ref]
    if ref == "amber": S = L = np.array(M0, float)
    else:
        q, S = best(a, M0, (62, 60, 165, 190), True); q2, L = best(a, [[1, 0, sh[0]], [0, 1, sh[1]]], (72, 300, 162, 385), False); print(ref, round(q, 2), S.round(3).tolist(), round(q2, 2), L.round(2).tolist())
    skirt = paint((H, W), [SKIRT], S, GAPS); low = paint((H, W), [LOW], L); slit = cv2.GaussianBlur(paint((H, W), [SLIT], S), (3, 3), 0)
    al = a[..., 3] / 255; edge = int((S @ [0, 62, 1])[1])
    sil = nd.binary_fill_holes(al > .5); inner = nd.binary_erosion(sil, iterations=2)
    tips = np.where(inner, 1, al); tips[edge:] = 1
    m = np.maximum(skirt * tips, low)
    for n in names:
        o = old(n); rgb = o[..., :3]
        # where the first cut was almost clear its colour is noise: borrow the thread around it
        lost = ((o[..., 3] < 70) & (m > 0)).astype(np.uint8)
        rgb = cv2.inpaint(rgb.astype(np.uint8), lost, 3, cv2.INPAINT_TELEA).astype(np.float32)
        if n in ("crystal", "feroza"):  # stray green left by the recolouring
            hsv = cv2.cvtColor(rgb / 255, cv2.COLOR_RGB2HSV); hsv[..., 1] *= np.where((hsv[..., 0] > 65) & (hsv[..., 0] < 162), .22, 1); rgb = cv2.cvtColor(hsv, cv2.COLOR_HSV2RGB) * 255
        pale = (rgb.min(2) > 120)[..., None] * slit[..., None]
        rgb = rgb * (1 - .55 * pale)
        # the edge keeps the colour of the thread beside it, not the paper it was drawn on
        core = (m > .97).astype(np.float32); core = nd.binary_erosion(core > 0, iterations=1).astype(np.float32)
        near = np.stack([cv2.GaussianBlur(rgb[..., i] * core, (0, 0), 1.6) for i in range(3)], -1) / np.maximum(cv2.GaussianBlur(core, (0, 0), 1.6), 1e-3)[..., None]
        k = ((1 - core) * (m > 0) * (cv2.GaussianBlur(core, (0, 0), 1.6) > .02))[..., None] * .7
        rgb = rgb * (1 - k) + near * k
        im = Image.fromarray(np.dstack([rgb, m * 255]).clip(0, 255).round().astype("uint8")); im.save(f"{OUT}/t_{n}.webp", quality=92, alpha_quality=100, method=6); show.append((n, im))
if len(sys.argv) > 1:
    o = Image.new("RGB", (12 * 300, 1200))
    for i, (n, t) in enumerate(show):
        for j, c in enumerate([(14, 18, 48, 255), (236, 228, 210, 255)]):
            z = Image.alpha_composite(Image.new("RGBA", t.size, c), t).convert("RGB"); z = z.resize((int(z.width * 1.28), int(z.height * 1.28)), Image.LANCZOS); o.paste(z, (i * 300, j * 600))
    o.crop((0, 0, 1800, 1200)).save(OUT + "/a.png"); o.crop((1800, 0, 3600, 1200)).save(OUT + "/b.png")
