"""Pictures for the Android widgets: cut from the app's own photos, faded to nothing on
the side where the words are, so they lie on any size of card. Run from the repo root."""
from PIL import Image
import numpy as np
A, OUT = "assets/", "plugins/widget-art/"

def smooth(v):
    v = np.clip(v, 0, 1)
    return v * v * (3 - 2 * v)

def make(name, src, box, size, side=0, bottom=0):
    im = Image.open(A + src).convert("RGB")
    W, H = im.size
    im = im.crop((round(box[0] * W), round(box[1] * H), round(box[2] * W), round(box[3] * H))).resize(size, Image.LANCZOS)
    w, h = size
    x, y = np.linspace(0, 1, w)[None, :], np.linspace(0, 1, h)[:, None]
    down = smooth((1 - y) / bottom) if bottom else np.ones((h, 1))
    # On a phone in Arabic or Urdu, Android puts the picture on the left by itself:
    # there it must fade on its right. The photo itself is never mirrored.
    for folder, across in (("drawable-nodpi", x), ("drawable-ldrtl-nodpi", 1 - x)):
        a = (smooth(across / side) if side else np.ones((1, w))) * down
        out = im.copy()
        out.putalpha(Image.fromarray((a * 255).astype("uint8")))
        if folder == "drawable-nodpi" or side:
            out.save(f"{OUT}{folder}/{name}.webp", quality=84, method=6)

if __name__ == "__main__":
    import os
    for f in ("drawable-nodpi", "drawable-ldrtl-nodpi"):
        os.makedirs(OUT + f, exist_ok=True)
    make("zahra_w_namaz_day", "headers/hdr_day.jpg", (0.40, 0.06, 1, 0.76), (600, 394), side=0.6, bottom=0.45)
    make("zahra_w_namaz_night", "tiles/evening_night.jpg", (0.05, 0.27, 1, 0.89), (600, 392), side=0.6, bottom=0.45)
    make("zahra_w_quran_day", "headers/hdr_week_day.jpg", (0.10, 0.04, 1, 1), (720, 549), side=0.5)
    make("zahra_w_quran_night", "headers/hdr_week_night.jpg", (0.10, 0.04, 1, 1), (720, 549), side=0.5)
    make("zahra_w_mothers_day", "tiles/m_week_day.jpg", (0, 0.04, 1, 0.82), (520, 376), bottom=0.5)
    make("zahra_w_mothers_night", "tiles/m_week_night.jpg", (0, 0.04, 1, 0.82), (520, 376), bottom=0.5)
