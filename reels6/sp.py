import subprocess,time
from playwright.sync_api import sync_playwright
s=subprocess.Popen(['python3','-m','http.server','9099','-d','/home/claude/g1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.6)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for n,cs in(('day','light'),('night','dark')):
        c=b.new_context(viewport={'width':390,'height':693},device_scale_factor=1080/390,color_scheme=cs);p=c.new_page();p.goto('http://localhost:9099/',wait_until='commit')
        best=0
        for k in range(12):
            p.wait_for_timeout(70);p.screenshot(path=f'spl_{n}_{k}.png')
        c.close()
    b.close()
s.terminate()
