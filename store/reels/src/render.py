import sys, subprocess
from playwright.sync_api import sync_playwright
name=sys.argv[1]; FPS=30
with sync_playwright() as pw:
    b=pw.chromium.launch(); p=b.new_page(viewport={"width":1080,"height":1920})
    p.goto(f"file:///home/claude/reelwork/{name}.html"); p.wait_for_timeout(2000)
    dur=p.evaluate("DUR"); n=int(round(dur*FPS))
    ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(FPS),"-c:v","mjpeg","-i","-",
        "-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart",f"/home/claude/reelwork/{name}.tmp.mp4"],stdin=subprocess.PIPE)
    for i in range(n):
        p.evaluate(f"render({i/FPS})")
        ff.stdin.write(p.screenshot(type="jpeg",quality=92))
    ff.stdin.close(); rc=ff.wait(); b.close()
import os
if rc==0: os.replace(f"/home/claude/reelwork/{name}.tmp.mp4", f"/home/claude/reelwork/{name}.mp4")
print(name, rc, n)
