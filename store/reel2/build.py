import json
D=31.6
VO="https://cdn.creativeclaw.co/u/c980e5de/audio/6280f5ad-6815-4d46-84d8-1dd27174642e.mp3"
CAPS=[[7.78,11.3,"Karz ki fikr… dil bhaari hai. Kisse kahun?"],
      [11.84,14.5,"Phir usne <b>Barakah</b> khola…"],
      [14.5,17.72,"…aur wo dua padhi jo humare Nabi ne karz se chhutkare ke liye sikhayi."],
      [17.76,20.9,"Har tasbeeh ke saath, dil halka hota gaya."],
      [21.38,23.9,"Fajr hui… aur yaqeen aa gaya."],
      [26.54,30.5,"<b>Barakah</b> · Dua, Tasbeeh aur Namaz, ek jagah."]]
def make(base,fonts,gsap,audio):
    s=open('reel.template.html').read()
    return (s.replace('__BASE__',base).replace('__FONTS__',fonts).replace('__GSAP__',gsap).replace('__DUR__',str(D))
             .replace('__CAPS__',json.dumps(CAPS,ensure_ascii=False))
             .replace('__AUDIO__',f'<audio id="vo" src="{VO}" data-start="0" data-duration="30.6"></audio>' if audio else ''))
open('preview.html','w').write(make('assets','../reel/assets','file:///home/claude/reel/node_modules/gsap/dist/gsap.min.js',False))
R='https://raw.githubusercontent.com/ShehbazAnsari/daily-zikr-app/master/store'
open('final.html','w').write(make(R+'/reel2/assets',R+'/reel/assets','https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',True))
