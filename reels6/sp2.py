import subprocess,time,io,numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
s=subprocess.Popen(['python3','-m','http.server','9098','-d','/home/claude/g1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
with sync_playwright() as pw:
    b=pw.chromium.launch();best=(0,None)
    for wait in range(500,1500,60):
        c=b.new_context(viewport={'width':390,'height':693},device_scale_factor=1080/390,color_scheme='light');p=c.new_page();p.goto('http://localhost:9098/');p.wait_for_timeout(wait-300);im=Image.open(io.BytesIO(p.screenshot())).convert('RGB');c.close()
        a=np.asarray(im).astype(int);cream=a[20,20].tolist();v=a[150:1200].std() if cream[0]>235 and a[1880,540,0]>235 else 0
        g=np.asarray(im.convert('L'))[150:1200].std() if v else 0;print(wait,cream,round(float(v),2))
        if v>best[0]:best=(v,im)
    best[1].save('splash.png');b.close()
s.terminate()
