import sys;sys.path.insert(0,'/home/claude/qa')
from lib import *
Z='2026-12-28T13:05:00+05:30'
with sync_playwright() as pw:
    a=App(pw,'/home/claude/g1',9071,'en','day',390,844,when=Z,scale=1)
    a.click('^Settings',1500)
    H=a.ev("()=>{const l=[...document.querySelectorAll('div')].filter(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&__vis(e)&&__onscreen(e)).filter(e=>document.elementsFromPoint(195,420).includes(e)).sort((a,b)=>b.clientHeight-a.clientHeight)[0];window.__l=l;return l.scrollHeight}");print('H',H)
    print([x[1][:60] for x in a.ev('()=>__list()')][16:])
    for i in range(5):a.ev('y=>{__l.scrollTop=y}',i*690);a.w8(400);a.p.screenshot(path=f'/tmp/k_s{i}.jpg',type='jpeg')
    a.close()
    b=App(pw,'/home/claude/g1',9072,'en','day',390,844,when=Z,scale=1,place=False)
    def show(n):print('##',n,[x[1][:50] for x in b.ev('()=>__list()')][-28:],flush=True);b.p.screenshot(path=f'/tmp/k_{n}.jpg',type='jpeg')
    show('p0');b.click('^Pick my city',1300);show('p1')
    b.p.keyboard.type('Luck');b.w8(700);show('p2');print(b.click('^Lucknow',1500));show('p3')
    b.click('^Namaz',1500);b.click('^Settings$',900,True);b.click('^Calculation',1200);show('p4')
    print(b.err[:3]);b.close()
