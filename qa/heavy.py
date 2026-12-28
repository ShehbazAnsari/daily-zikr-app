# the same phone with little saved, 20 days saved, and as much as the app will ever keep
D20='''const day=n=>{const x=new Date();x.setDate(x.getDate()-n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const k='dailyzikr:state:v1',s=JSON.parse(localStorage[k]);s.placeAsked=true;s.tapHint=1;const N=%d,B=%d,L=%d;
s.prayLog={};for(let i=0;i<N;i++)s.prayLog[day(i)]=[31,31,30,31,15,31,23][i%%7];
s.tasbeehDays={};s.readLog={};s.pageLog={};for(let i=0;i<Math.min(N,42);i++){s.tasbeehDays[day(i)]={n:100+i*37%%900,r:1+i%%9};s.readLog[day(i)]=300+i*77%%1500;s.pageLog[day(i)]=1+i%%14}
s.streak={count:N,lastDate:day(0),freezeMonth:null,freezesUsed:0};s.tasbeehTotal=N*400;s.totals={subhanallah:N*200,alhamdulillah:N*200};
s.quran=s.quran||{};s.quran.bookmarks=[];for(let i=0;i<B;i++)s.quran.bookmarks.push({surah:1+i%%114,ayah:1+(i>113?1:0),page:i*4%%840});
s.quran.read=[];for(let i=0;i<B;i++)s.quran.read.push([i*4,i*4+2]);
s.quran.history=[];for(let i=0;i<5;i++)s.quran.history.push({from:i*50,to:i*50+20,at:Date.now()-i*9e7});
s.favQuran=[];for(let i=1;i<=30;i++)s.favQuran.push('p'+i);for(let i=1;i<=Math.min(114,B);i++)s.favQuran.push('s'+i);
s.mothers=s.mothers||{};s.mothers.letters=[];for(let i=0;i<L;i++)s.mothers.letters.push({at:Date.now()-i*8e7,text:'Dear little one, today I made dua for you and read Surah Maryam. '.repeat(12)});
s.mothers.surahs={};for(let i=0;i<Math.min(N,280);i++)s.mothers.surahs[day(i)]=['maryam','yusuf','rahman'];
s.customZikrs=[];for(let i=0;i<20;i++)s.customZikrs.push({id:'c_abcd'+i,title:'My dua '+i,label:'Your dua',arabic:'\\u0633\\u064f\\u0628\\u062d\\u064e\\u0627\\u0646\\u064e \\u0627\\u0644\\u0644\\u0651\\u0647\\u0650',meaning:'Glory be to Allah'});
s.deeds=s.deeds||{};s.deeds.log={};for(let i=0;i<Math.min(N,60);i++)s.deeds.log[day(i)]=50+i%%50;
localStorage[k]=JSON.stringify(s);'''
P={'light':'','20 days':D20%(20,20,10),'full':D20%(400,200,100)}
import sys;sys.path.insert(0,'/home/claude/qa')
from lib import *
import statistics as S
RAF='''()=>{window.__fr=[];let l=performance.now();const t0=l;const f=()=>{const n=performance.now();__fr.push(n-l);l=n;if(n-t0<750)requestAnimationFrame(f);else window.__fdone=1};window.__fdone=0;requestAnimationFrame(f)}'''
def lost(a):
    a.p.wait_for_function('()=>window.__fdone===1',timeout=20000);f=a.ev('()=>__fr');return round(sum(x-17 for x in f if x>34)),round(max(f))
if __name__=='__main__':
  B=sys.argv[1];cpu=int(sys.argv[2])
  with sync_playwright() as pw:
    for nm in (sys.argv[3].split(',') if len(sys.argv)>3 else P):
        a=App(pw,B,9700+len(nm),'en','day',390,844,cpu,patch=(P[nm] or "const k='dailyzikr:state:v1',s=JSON.parse(localStorage[k]);s.placeAsked=true;s.tapHint=1;localStorage[k]=JSON.stringify(s);"));a.w8(6000);a.cd.send('Performance.enable')
        print('==',nm,'saved KB',a.ev("()=>localStorage['dailyzikr:state:v1'].length/1024|0"),flush=True)
        M=lambda:{m['name']:m['value'] for m in a.cd.send('Performance.getMetrics')['metrics']}
        T=[]
        for r in range(2):
            for i in (1,2,3,4,0,2,1,0,4,3,0):
                a.ev(RAF);x=M();a.ev('i=>__tab(i)',i);o=lost(a);y=M();T.append(o+((y['TaskDuration']-x['TaskDuration'])*1e3,));a.w8(250)
        print('  tabs   lost avg %d, worst frame %d, work %d ms'%(S.mean(t[0] for t in T),max(t[1] for t in T),S.mean(t[2] for t in T)),flush=True)
        for tab,rx,n in ((0,'^Namaz|^Dhuhr|^Fajr|^Asr|^Maghrib|^Isha|Next prayer','Namaz'),(0,'streak','Your week'),(0,'^Surah Yaseen|^Surah Mulk|^Surah Al-W','Surah'),(0,'^Settings','Settings'),(0,'^Continue reading','Quran page'),(3,'^99','99 Names'),(3,'^Sunnah','Sunnah'),(3,'^Before sleep','Before sleep'),(3,'^Good Deeds','Good Deeds'),(3,'^Zakat','Zakat'),(4,'Letters to baby','Letters'),(4,'^Hospital','Hospital bag'),(1,'^Favourites$','Favourites')):
            a.tab(tab,1100)
            if tab==4:a.click('^Duas & Tools',900)
            c=a.ev("rx=>{const e=[...document.querySelectorAll(__sel)].filter(e=>__vis(e)&&__onscreen(e)&&new RegExp(rx).test(__name(e)))[0];if(!e)return null;e.scrollIntoView({block:'center'});return 1}",rx)
            if not c:print('  -- no',n);continue
            a.w8(500);R=[]
            for _ in range(2):
                a.ev(RAF);x=M();a.ev("rx=>{const e=[...document.querySelectorAll(__sel)].filter(e=>__vis(e)&&__onscreen(e)&&new RegExp(rx).test(__name(e)))[0];if(e)e.click()}",rx);o=lost(a);y=M();a.w8(900);a.ev(RAF);z=M();k=a.back(0)
                if not k:a.p.keyboard.press('Escape')
                b=lost(a);w=M();a.w8(800);R.append(o+b+((y['TaskDuration']-x['TaskDuration'])*1e3,(w['TaskDuration']-z['TaskDuration'])*1e3))
                if n=='Favourites':break
            if n in('Your week',):a.p.keyboard.press('Escape')
            q=R[-1];f=R[0];print(f"  {n:13} first open lost {f[0]} worst {f[1]} | again {q[0]}/{q[1]} work {q[4]:.0f} | back {q[2]}/{q[3]} work {q[5]:.0f}",flush=True)
        a.tab(2,1500);x=M();c0=a.st()['tasbeehTotal'] or 0
        for i in range(100):a.p.touchscreen.tap(195,575);a.w8(45)
        y=M();a.w8(900);print('  tasbeeh work per tap %.1f ms, counted %d of 100'%((y['TaskDuration']-x['TaskDuration'])*10,(a.st()['tasbeehTotal'] or 0)-c0),'errors',a.err[:2],flush=True);a.close()
