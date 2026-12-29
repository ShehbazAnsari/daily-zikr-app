# lines: file postId uploadId time expires signature
import sys,subprocess
from concurrent.futures import ThreadPoolExecutor
def go(l):
    f,p,u,t,x,s=l.split();url=f"https://f8474874d8a5b2e849238c47048ce59f.r2.cloudflarestorage.com/cosmofeed-private/ig-schedule/677d7bcb1e8b9b00139c282a/{p}/{u}?Content-Type=application%2Foctet-stream&X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=a96a2e1154a0ec2b74792a32ad8115fa%2F20261229%2Fauto%2Fs3%2Faws4_request&X-Amz-Date=20261229T{t}Z&X-Amz-Expires={x}&X-Amz-SignedHeaders=content-length%3Bhost%3Bif-none-match&X-Amz-Signature={s}"
    r=subprocess.run(['curl','-sS','-m','400','-o','/dev/null','-w','%{http_code}','-X','PUT','-H','Content-Type: application/octet-stream','-H','If-None-Match: *','--data-binary','@'+f,url],capture_output=True,text=True);return f,r.stdout,r.stderr[:100]
with ThreadPoolExecutor(4) as x:
    for r in x.map(go,[l for l in sys.stdin.read().splitlines() if l.strip()]):print(*r)
