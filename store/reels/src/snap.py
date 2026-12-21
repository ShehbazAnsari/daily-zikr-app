import sys
from playwright.sync_api import sync_playwright
name=sys.argv[1]; ts=[float(x) for x in sys.argv[2].split(",")]
with sync_playwright() as pw:
    b=pw.chromium.launch(); p=b.new_page(viewport={"width":1080,"height":1920})
    p.goto(f"file:///home/claude/reelwork/{name}.html"); p.wait_for_timeout(1500)
    for t in ts:
        p.evaluate(f"render({t})"); p.wait_for_timeout(50); p.screenshot(path=f"/tmp/snap_{name}_{t:g}.jpg",type="jpeg",quality=85)
    b.close()
