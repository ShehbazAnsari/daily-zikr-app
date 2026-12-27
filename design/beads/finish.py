# From the renders and the pictures we have to the files of the app: python3 design/beads/finish.py renders_dir scenes_dir
import cv2, numpy as np, sys, os
R, S = sys.argv[1:3]
B = 'assets/beads/'
rd = lambda p: cv2.imread(p, -1).astype('f')
def save(p, a, q=90): cv2.imwrite(p, np.clip(a, 0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, q])
def tint(im, hue, sat, gain, gamma=1.0):
    h = cv2.cvtColor(im[..., :3].clip(0, 255).astype('u1'), cv2.COLOR_BGR2HSV).astype('f'); h[..., 0] = hue if np.isscalar(hue) else hue(h[..., 0]); h[..., 1] = np.clip(h[..., 1] * sat, 0, 255) if sat < 5 else sat; h[..., 2] = np.clip(255 * (h[..., 2] / 255) ** gamma * gain, 0, 255)
    return cv2.cvtColor(h.astype('u1'), cv2.COLOR_HSV2BGR).astype('f')
# Neelam: the ruby's cut in sapphire blue
ru = rd(B + 'b_ruby.webp'); ne = tint(ru, lambda h: (np.where(h > 90, h - 180, h) * .8 + 111) % 180, .97, 1.02, .8); save(B + 'b_neelam.webp', np.dstack([ne, ru[..., 3]]))
# Rose gold: the render, at the same size in its picture as the others
def fit(a, like):
    ys, xs = np.where(like[..., 3] > 128); d = max(np.ptp(ys), np.ptp(xs)) + 1; ya, xa = np.where(a[..., 3] > 128); a = a[ya.min():ya.max() + 1, xa.min():xa.max() + 1]
    a[..., :3] *= a[..., 3:] / 255; a = cv2.resize(a, (d, d), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1) / 255
    o = np.zeros_like(like); y, x = (like.shape[0] - d) // 2, (like.shape[1] - d) // 2; o[y:y + d, x:x + d] = a; return o
rg = fit(rd(R + '/rosegold.png'), ru); save(B + 'b_rosegold.webp', rg)
# Oud: real wood, steeped dark, with a line of gold laid in
ol = rd(B + 'b_olivewood.webp'); w = tint(ol, 9, 1.12, .60, 1.55); L = ol[..., :3].mean(2, keepdims=True); w += np.clip((L - 205) / 50, 0, 1) * 95
o = fit(rd(R + '/oud.png'), ol); n = o.shape[0]; yy = np.arange(n)[:, None]; ring = (np.abs(yy - n / 2 + .5) < 2.6) * (o[..., 3] > 0); gold = o[..., :3].copy(); k = ring[..., None].astype('f')
g = np.interp(yy - n / 2 + .5, [-2.6, -.8, 1, 2.6], [.75, 1.25, .95, .45])[..., None] * np.array([92., 178, 236]) * np.interp(np.arange(n), [0, n * .33, n * .6, n], [.6, 1.15, .95, .6])[None, :, None]
save(B + 'b_oud.webp', np.dstack([w * (1 - k) + g * k, ol[..., 3]]))
# The tassels: thread, knot and the clear imam bead take the stone's colour, the gold stays gold
def tassel(src, dst, hue, sat, gain, gamma):
    t = rd(B + src); h = cv2.cvtColor(t[..., :3].astype('u1'), cv2.COLOR_BGR2HSV).astype('f'); thread = np.zeros(t.shape[:2], 'f')
    d = np.abs(((h[..., 0] - HU[src] + 90) % 180) - 90); thread = np.clip((22 - d) / 8, 0, 1) * np.clip((h[..., 1] - 40) / 50, 0, 1); thread = cv2.GaussianBlur(thread, (0, 0), .7)[..., None]
    save(B + dst, np.dstack([t[..., :3] * (1 - thread) + tint(t, hue, sat, gain, gamma) * thread, t[..., 3]]), 88)
HU = {'t_ruby.webp': 0}
tassel('t_ruby.webp', 't_neelam.webp', 110, 1.0, 1.05, .85)
tassel('t_ruby.webp', 't_rosegold.webp', 6, .56, 1.22, .50)
t = rd(B + 't_olivewood.webp'); save(B + 't_oud.webp', np.dstack([tint(t, lambda h: h - 2, 1.12, .74, 1.45), t[..., 3]]), 88)
# The scenes: one picture holds the day (left) and the night (right)
for name in ('blue', 'rose', 'wood', 'gold'):
    a = cv2.imread(f'{S}/{name}.jpg'); H, W = a.shape[:2]; m = W // 2
    for part, tag in ((a[:, :m - 4], 'day'), (a[:, m + 4:], 'night')):
        w9 = round(H * 9 / 16); x = max(0, (part.shape[1] - w9) // 2); part = part[:, x:x + w9]
        cv2.imwrite(f'assets/scenes/{name}_{tag}.jpg', cv2.resize(part, (756, 1344), interpolation=cv2.INTER_AREA if H > 1344 else cv2.INTER_CUBIC), [1, 84])
