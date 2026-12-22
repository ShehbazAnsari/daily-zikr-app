# The backgrounds of Home's Ramadan and Eid cards: each picture is set at the
# top right of a wide canvas and its own sky is carried on to the left, right
# and bottom, so one image fills the card on any phone or tablet with no seam.
# usage: feast_cards.py OUTDIR ramadan_day=file ...
import sys
from PIL import Image, ImageEnhance, ImageFilter
W, H = 1500, 620
ART = {"ramadan": (.65, 60), "eid": (.80, 22)}  # share of the height, space on the right
for a in sys.argv[2:]:
    name, f = a.split("=", 1)
    i = Image.open(f).convert("RGB")
    if name.endswith("day"):
        i = ImageEnhance.Contrast(ImageEnhance.Color(i).enhance(1.35)).enhance(1.1)
    k, right = ART[name.split("_")[0]]
    h = round(H * k); w = round(i.width * h / i.height)
    i = i.resize((w, h), Image.LANCZOS); x = W - right - w
    c = Image.new("RGB", (W, H))
    # carry the edges on: a thin band, softened, stretched outward
    row = Image.new("RGB", (W, h))
    if x > 0:  # the empty sky, mirrored, so clouds and light run on without a seam
        sky = i.crop((0, 0, round(w * .45), h)).transpose(Image.FLIP_LEFT_RIGHT)
        row.paste(sky.resize((x, h), Image.BICUBIC), (0, 0))
    row.paste(i.crop((w - 24, 0, w, h)).filter(ImageFilter.GaussianBlur(9)).crop((16, 0, 18, h)).resize((right + 40, h), Image.BICUBIC), (W - right - 40, 0))
    m = Image.linear_gradient("L").rotate(90).resize((60, h)); mask = Image.new("L", (w, h), 255)
    mask.paste(m.transpose(Image.FLIP_LEFT_RIGHT).resize((26, h)), (w - 26, 0))
    row.paste(i, (x, 0), mask)
    c.paste(row, (0, 0))
    low = row.crop((0, h - 30, W, h)).filter(ImageFilter.GaussianBlur(12)).crop((0, 14, W, 16)).resize((W, H - h + 50), Image.BICUBIC).filter(ImageFilter.GaussianBlur(10))
    v = Image.linear_gradient("L").resize((W, 50)); vm = Image.new("L", (W, H - h + 50), 255); vm.paste(v, (0, 0))
    c.paste(low, (0, h - 50), vm)
    c.save(f"{sys.argv[1]}/card_{name}.jpg", quality=86)
