import subprocess,time,json,sys,re
from playwright.sync_api import sync_playwright
SEED=open('/home/claude/storeshots/seed.js').read()
JSLIB='''
window.__sel='[role=button],[role=tab],[role=checkbox],[role=radio],[role=switch],button,[role=link]';
window.__vis=e=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&!e.closest('[aria-hidden=true]');
window.__name=e=>(e.getAttribute('aria-label')||e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,90);
window.__top=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;const x=Math.max(1,Math.min(innerWidth-2,r.x+r.width/2)),y=Math.max(1,Math.min(innerHeight-2,r.y+r.height/2));const n=document.elementFromPoint(x,y);return !!n&&(e===n||e.contains(n)||n.contains(e))};
window.__onscreen=e=>{const r=e.getBoundingClientRect();return r.right>2&&r.left<innerWidth-2};
window.__list=()=>{const out=[],seen={};for(const e of document.querySelectorAll(__sel)){if(!__vis(e)||!__onscreen(e))continue;const n=__name(e)||'(no name)';const k=e.getAttribute('role')+'|'+n;seen[k]=(seen[k]||0)+1;out.push([e.getAttribute('role')||'button',n,seen[k]-1,e.getAttribute('aria-disabled')==='true'||e.disabled===true])}return out};
window.__find=(role,name,i)=>{let k=0;for(const e of document.querySelectorAll(__sel)){if(!__vis(e)||!__onscreen(e))continue;if((e.getAttribute('role')||'button')===role&&(__name(e)||'(no name)')===name){if(k===i)return e;k++}}const f=[...document.querySelectorAll(__sel)].filter(e=>__vis(e)&&__onscreen(e)&&(e.getAttribute('role')||'button')===role);const m=name.match(/^[^.:,0-9]{4,}/);return (m&&f.find(e=>__name(e).startsWith(m[0])))||null};
window.__tab=i=>{const l=[...document.querySelectorAll('[role=tablist]')].filter(__vis).filter(e=>e.querySelectorAll('[role=tab]').length===5).sort((a,b)=>b.getBoundingClientRect().bottom-a.getBoundingClientRect().bottom)[0];if(!l)return false;const t=l.querySelectorAll('[role=tab]')[i];t.click();return true};
window.__sig=()=>{let s='';let n=0;for(const e of document.querySelectorAll('*')){const v=e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&!e.closest('[aria-hidden=true]')&&__onscreen(e);if(!v)continue;if(e.children.length===0)s+=e.textContent+'~';if(e.hasAttribute&&(e.hasAttribute('aria-checked')||e.hasAttribute('aria-selected')||e.hasAttribute('aria-label')))s+=e.getAttribute('aria-label')+e.getAttribute('aria-checked')+e.getAttribute('aria-selected');n++}const st=[...document.querySelectorAll('div')].filter(e=>e.scrollTop>0).map(e=>e.scrollTop|0).join();return s+st+JSON.stringify(localStorage).length};
window.__head=()=>{const h=[...document.querySelectorAll('[role=heading],h1,h2')].filter(e=>__vis(e)&&__top(e));return h.length?h[0].innerText.trim():''};
'''
class App:
    def __init__(s,pw,build,port,lang='en',mode='day',w=390,h=844,cpu=1,place=True,patch=None,when=None,seed=True,tz='Asia/Kolkata',scale=1):
        s.srv=subprocess.Popen(['python3','-m','http.server',str(port),'-d',build],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7)
        s.b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);s.c=s.b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=scale,timezone_id=tz)
        s.err=[];pl="19.076,72.8777,'Mumbai'" if place else "null,null,''"
        s.c.add_init_script(JSLIB)
        if seed: s.c.add_init_script("(()=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');(%s)(['%s','%s',%s]);%s})()"%(SEED,lang,mode,pl,patch or ''))
        s.p=s.c.new_page();s.p.on('pageerror',lambda e:s.err.append('ERR '+str(e)[:300]));s.p.on('console',lambda m:m.type=='error' and s.err.append('CON '+m.text[:300]))
        s.p.on('dialog',lambda d:d.dismiss())
        if when: s.p.clock.install(time=when)
        s.w,s.h,s.url=w,h,f'http://localhost:{port}/';s.p.goto(s.url);s.p.wait_for_selector('[role=tab]');s.p.wait_for_timeout(2500)
        s.cd=s.c.new_cdp_session(s.p)
        if cpu>1:s.cd.send('Emulation.setCPUThrottlingRate',{'rate':cpu})
    def close(s):s.b.close();s.srv.terminate();s.srv.wait()
    def ev(s,js,a=None):return s.p.evaluate(js,a)
    def w8(s,ms):s.p.wait_for_timeout(ms)
    def tab(s,i,ms=900):s.ev('i=>__tab(i)',i);s.w8(ms)
    def click(s,rx,ms=900,last=False):
        r=s.ev("([rx,last])=>{const l=[...document.querySelectorAll(__sel+',[aria-label]')].filter(e=>__vis(e)&&__onscreen(e)&&new RegExp(rx).test(__name(e)));const e=last?l.at(-1):l[0];if(!e)return null;e.scrollIntoView({block:'center'});e.click();return __name(e)}",[rx,last]);s.w8(ms);return r
    def has(s,x):return s.ev("x=>[...document.querySelectorAll('*')].some(e=>e.children.length==0&&e.textContent.includes(x)&&__vis(e)&&__onscreen(e))",x)
    def st(s):return s.ev("()=>{for(const k in localStorage){try{const s=JSON.parse(localStorage[k]);if(s&&s.prayer)return s}catch{}}}")
    def back(s,ms=700):return s.click('^(Back|واپس|پیچھے|वापस|پیچھے جائیں)$',ms,True)
