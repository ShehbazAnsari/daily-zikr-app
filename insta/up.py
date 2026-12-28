# uploads every file whose upload address this session was given; map.json: postId -> file
import re,json,glob,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
t=''.join(open(f,errors='ignore').read() for f in sorted(glob.glob('/root/.claude/projects/*/*.jsonl'),key=os.path.getmtime)[-2:])
U={}
for m in re.finditer(r'https://f8474874d8a5b2e849238c47048ce59f\.r2\.cloudflarestorage\.com/cosmofeed-private/ig-schedule/\w+/(\w{24})/([\w-]{36})\?Content-Type=[^"\\]+',t):U[m[1]]=(m[2],m[0].replace('\\u0026','&'))
M=json.load(open('map.json'));D=json.load(open('done.json')) if os.path.exists('done.json') else {}
def go(p):
    f=M[p];u,url=U[p]
    if D.get(p)==u:return
    r=subprocess.run(['curl','-sS','-m','300','-o','/dev/null','-w','%{http_code}','-X','PUT','-H','Content-Type: application/octet-stream','-H','If-None-Match: *','--data-binary','@'+f,url],capture_output=True,text=True)
    return p,f,u,r.stdout,r.stderr[:200]
with ThreadPoolExecutor(4) as x:
    for r in x.map(go,[p for p in M if p in U]):
        if r:
            print(*r)
            if r[3]=='200':D[r[0]]=r[2]
json.dump(D,open('done.json','w'))
