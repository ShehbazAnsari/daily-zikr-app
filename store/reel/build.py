import sys, json
T=[0,4.7,8.0,11.3,16.5,21.4]
CAPS=[[0.2,4.55],[4.8,7.9],[8.1,11.2],[11.4,16.3],[16.6,21.25]]
VO="https://cdn.creativeclaw.co/u/c980e5de/audio/b29117fc-398b-44a2-96f2-11d2288b9ec1.mp3"
def make(base, gsap, audio):
    s=open('reel.template.html').read()
    return (s.replace('__BASE__',base).replace('__GSAP__',gsap).replace('__DUR__',str(T[-1]))
             .replace('__TIMES__',json.dumps(T)).replace('__CAPS__',json.dumps(CAPS))
             .replace('__AUDIO__', f'<audio id="vo" src="{VO}" data-start="0" data-duration="20.1"></audio>' if audio else ''))
open('preview.html','w').write(make('file:///home/claude/reel/a','file:///home/claude/reel/node_modules/gsap/dist/gsap.min.js',False))
open('final.html','w').write(make('https://raw.githubusercontent.com/ShehbazAnsari/daily-zikr-app/master/store/reel/assets','https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',True))
