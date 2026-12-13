# Packs the Quran pages ten to a picture for the web preview (assets/mushaf-web, not committed).
from PIL import Image
from multiprocessing import Pool
N=10
def mk(k):
    idx=list(range(1+k*N, min(850,1+(k+1)*N)))
    st=Image.new('RGB',(720,1057*N),'white')
    for j,i in enumerate(idx):
        st.paste(Image.open(f'/home/claude/daily-zikr-app/assets/mushaf/{i:03d}.webp').convert('RGB'),(0,j*1057))
    st.quantize(32,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB').save(f'/home/claude/daily-zikr-app/assets/mushaf-web/{k:02d}.webp','WEBP',lossless=True,method=4,quality=100)
    return k
if __name__=='__main__':
    with Pool(2) as p: list(p.imap_unordered(mk,range(85)))
    print('ok')
    lines=["// Web preview only (not in the app): ten pages per picture, so the preview",
    "// stays within the number of files a page can serve. Made by scripts/mushaf_web.py.",
    "const STRIPS = ["]
    lines+=[f'  require("../../assets/mushaf-web/{k:02d}.webp"),' for k in range(85)]
    lines+=["];","","export const pageSource = (i) => ({ source: STRIPS[Math.floor(i / 10)], slot: i % 10, count: 10 });",""]
    open('/home/claude/daily-zikr-app/src/data/mushafSource.web.js','w').write("\n".join(lines))
