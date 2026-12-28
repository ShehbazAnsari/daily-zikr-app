import json,datetime,re
src=open('plan.py').read();exec(src[:src.index('O=[') if 'O=[' in src else src.index("HD=[")])
def cp(n,t,c,h):P[n]=(t,c,h)
# captions, second look: a hook first, one idea, one easy question
cp(1,'Zahra ka introduction',"",'a')
cp(2,'Kitni apps?',"Quran app. Namaz app. Qibla app. Tasbeeh app. Dua app... 😅\n\nBe honest, how many are on your phone right now? Drop the number 👇\n\nZahra is all of them, in one.",'a')
cp(3,'Subah aur raat',"Left side: your phone after Fajr.\nRight side: your phone before sleep.\n\nSame app. You touched nothing.\n\nTeam day ☀️ or team night 🌙? 👇",'a')
cp(4,'Al-Kahf bhool gaye?',"Thursday night: \"I will read Al-Kahf tomorrow, Insha Allah.\"\nFriday 11 PM: 😶\n\nZahra puts it on your home screen the whole Friday.\n\nTag the friend who needs this more than you 😄",'j')
cp(5,'Jumme ka page',"Jumu'ah Mubarak 🤍\n\nGhusl ✔️ Al-Kahf ✔️ Salawat ✔️\n\nHow many have you ticked today? Tell us honestly 👇",'j')
cp(9,'Quiz: 4 page roz',"Four pages. About as long as one chai ☕\n\nDid you guess it?\n\nThe answer is B: about 212 days for the whole Quran.\n\nZahra lets you set your own small goal, and keeps you on it. What would yours be: 1, 2, 4 or 7 pages? 👇",'a')
cp(12,'Kaunsi tasbeeh aapki?',"1 Amber 🧡\n2 Feroza 💙\n3 Jade 💚\n4 Murano glass 💜\n\nPick one, no thinking 👇\n\n12 kinds of beads in Zahra, and all of them are free.",'t')
cp(13,'Aankhein band karke gino',"Close your eyes. Tap. Breathe.\n\nYou hear every bead and feel it in your hand. Zahra remembers the number, so you can remember Allah.\n\nWhen do you do your zikr: after namaz, or before sleep? 👇",'t')
cp(25,'Quiz: Bismillah do baar',"Think first, then scroll 👀\n.\n.\n.\nAnswer: C, An-Naml. Once at the beginning, and once inside, in verse 30, in the letter of Sulaiman (peace be upon him).\n\nWho got it right? Send this to someone who thinks they know everything 😄",'a')
cp(28,'Quiz: kitne ads',"If you picked D, you already know us 😄\n\nZero. No ad in the middle of a dua. No sign-up before you begin.\n\nWhere was the worst place an ad ever popped up on you? 👇",'a')
cp(31,'12 daane, 12 duniya',"Pearl. Amber. Ruby. Jade. Diamond...\n\nEach one moves like a real bead, and each one opens a different world behind it.\n\nWhich one would you gift to your mother? 👇",'t')
P[19]=('7 baje raat ka theme',"6:59 PM ☀️\n7:00 PM 🌙\n\nYou never touch a setting. Even the sky behind your tasbeeh changes.\n\nWhich one is prettier? 👇",'a')
P[23]=('Ramadan ke 30 din',P[23][1],'r')
def r(n,t,c,h):R[n]=(t,c,h)
r(13,'Zahra reel 13 - Tasbeeh sounds',"Sound on 🔊\n\n1 Sukoon\n2 Olive wood\n3 Aqeeq\n4 Steel\n5 Crystal\n\nWhich one could you listen to all night? Comment the number 👇",'t')
r(14,'Zahra reel 14 - Qibla',"Abhi, jahan baithe ho, wahin se batao: Qibla kis taraf hai? 😄\n\nPhir compass khol kar check karo.\n\nSabse mushkil jagah kaun si thi jahan Qibla dhoondhna pada? 👇",'n')
r(15,'Zahra reel 15 - Qaza',"The hardest part is not praying them. It is starting.\n\nAdd the time you missed once, and Zahra counts down with you.\n\nSave this for the day you are ready 🤍",'n')
r(16,'Zahra reel 16 - Rest Days',"For every sister who ever felt guilty seeing a broken streak 🤍\n\nRest Days: alerts go quiet, your streak stays safe.\n\nSend this to her.",'w')
r(17,'Zahra reel 17 - Hospital bag',"Charger! Sab charger bhool jaate hain 😅\n\nZahra me 17 cheezon ki tayyar list hai.\n\nMothers, aap kya bhool gayi thi? 👇",'m')
r(18,'Zahra reel 18 - How to pray',"Nobody will know you looked it up 🤍\n\nEvery position, what to say, and what it means.\n\nSend this to someone who is just beginning.",'n')
r(19,'Zahra reel 19 - Letters to baby',"Imagine your child reading a letter you wrote before you ever met.\n\nWhat would your first line be? 👇",'m')
r(20,'Zahra reel 20 - Al-Kahf',"Consider this your reminder 🤍\n\nHave you read Al-Kahf today? Type \"done\" when you finish 👇",'j')
r(21,'Zahra reel 21 - 99 Names',"Bina dekhe, aapko Allah ke kitne naam yaad hain? Sach sach 👇\n\nRoz teen padho, qareeb ek mahine me poore, Insha Allah.",'d')
r(22,'Zahra reel 22 - Heavy heart',"For the nights when you cannot explain it to anyone 🤍\n\nOpen Zahra, choose what you feel, and read.\n\nSend this to someone who has been quiet lately.",'d')
r(23,'Zahra reel 23 - Your week',"Fajr? It is Fajr, isn't it 😅\n\nEvery Sunday, Zahra shows you your whole week in one look.\n\nWhich prayer is the hardest for you? 👇",'n')
r(24,'Zahra reel 24 - Zakat',"Most of us guess. Let's not, this year.\n\nCash, gold, silver: add it, and Zahra works it out. For your own case, please also ask a scholar.\n\nSave this before Ramadan.",'r')
r(25,'Zahra reel 25 - 15 zabanein',"Apni nani ko yeh reel dikhao 😄\n\nWoh kaun si zabaan chunengi? 👇",'a')
r(26,'Zahra reel 26 - 12 worlds',"12 beads. 12 worlds. All free.\n\nAmber, Feroza, Jade or Murano? Choose one 👇",'t')
r(27,'Zahra reel 27 - Before sleep',"Three minutes. Then put the phone down.\n\nSurah Mulk, the duas before sleep, and goodnight 🌙\n\nSave this for tonight.",'d')
r(28,'Zahra reel 28 - Ammi',"Ammi ko chashma nahi mil raha? 😄\n\nEk tap, aur dua badi.\n\nAbhi Ammi ko bhej do 🤍",'a')
r(29,'Zahra reel 29 - 33 33 34',"32... wait, or was it 31? 😅\n\nZahra keeps the count. You keep your heart in it.\n\nHow often does this happen to you? 👇",'t')
r(30,'Zahra reel 30 - What should we add',"You are early, so you get a say 🤍\n\nWhat is the one thing every Islamic app is missing? Tell us 👇 We read every comment.",'a')
RS=[(10,3),(2,6),(12,4),(9,5),(8,1),(7,13),(14,15),(16,17),(18,19),(20,21),(22,23),(24,11),(25,26),(28,27),(29,30)]
SWAP={3,10};HD=['Buddh','Guruwar','Jumma','Shanivar','Itwaar','Somvaar','Mangal'];days=[]
for i in range(15):
    d=datetime.date(2026,12,30)+datetime.timedelta(i);x=dict(n=i+1,iso=d.isoformat(),date=f"{HD[i%7]}, {d.day} {d.strftime('%B')}",items=[])
    ps=[2*i+1,2*i+2];ps=ps[::-1] if i+1 in SWAP else ps
    if i==0:ps[0]=31
    for t,k,q in zip(('11:00 AM','7:00 PM'),ps,RS[i]):
        x['items'].append(dict(id=f'p{k:02d}',kind='Post',no=k,time=t,title=P[k][0],cap=P[k][1]+'\n\n'+H[P[k][2]]));x['items'].append(dict(id=f'r{q:02d}',kind='Reel',no=q,time=t,title=R[q][0],cap=R[q][1]+'\n\n'+H[R[q][2]]))
    days.append(x)
assert len({y['id'] for d in days for y in d['items']})==60
json.dump(days,open('days.json','w'),ensure_ascii=False)
