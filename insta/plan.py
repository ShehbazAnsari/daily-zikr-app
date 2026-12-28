import json,datetime
H=dict(q='#quran #ayahoftheday #islamicreminder #muslim #zahraapp',d='#dua #dailydua #islamicreminder #muslim #zahraapp',j='#jumuah #jummahmubarak #surahkahf #salawat #zahraapp',s='#sunnah #islamicreminder #muslimlife #dailysunnah #zahraapp',a='#muslimapp #quranapp #islamicapp #muslimlife #zahraapp',n='#namaz #salah #prayertimes #muslimapp #zahraapp',t='#tasbeeh #zikr #dhikr #muslimapp #zahraapp',m='#muslimmom #muslimah #pregnancydua #newmuslimmom #zahraapp',r='#ramadan2027 #ramadanprep #ramadan #muslimapp #zahraapp',w='#muslimah #muslimwomen #namaz #muslimapp #zahraapp')
P={1:('Zahra ka introduction',"Assalamu alaikum 🌙 This is Zahra.\n\nQuran, namaz times, tasbeeh and duas, together in one calm app. Free, with No Ads.\n\nComing soon, Insha Allah. Follow so you don't miss it.",'a'),
2:('4 apps ya 1?',"Be honest: how many Islamic apps are on your phone right now? 👇\n\nWe put all of them into one.",'a'),
3:('Subah aur raat ki Home screen',"Surah Yaseen in the morning. Surah Mulk at night. You don't set anything, it just knows.\n\nWhich look do you like more: day or night?",'a'),
4:('Guruwar: Al-Kahf bhool gaye?',"Tomorrow is Friday, and most of us remember Al-Kahf at 10 PM 😅\n\nZahra puts it on your home screen, so you don't have to remember.\n\nTag the friend who always forgets.",'j'),
5:('Jumme ka apna page',"Jumu'ah Mubarak 🤍\n\nEverything for today is on one page in Zahra. Tick it off as you go.\n\nHow many have you done so far?",'j'),
6:("Jumme ka waqt","Set your city once, and Zahra shows when Jumu'ah time begins, every single week.\n\nWhich city are you in? 👇\n\n(Your masjid may start the khutbah a little later, so check with them too.)",'j'),
7:('Kahan tak padha tha?',"You open the Quran and think: where was I?\n\nZahra opens on your exact page, and keeps your last five readings too.\n\nWhich para are you on? 👇",'a'),
8:('Neele akshar kyun?',"Blue, red, green. In a Tajweed Quran, every colour is a small instruction for your voice.\n\nZahra has the full Quran like this, with a colour guide inside.\n\nDid you know this before today? Yes or no 👇",'a'),
9:('4 page roz',"4 pages a day finishes the whole Quran in about 212 days.\n\n1, 2, 4 or 7 pages: which one could you really keep up? 👇",'a'),
10:('Itwaar: hafte ki report',"It's Sunday. Zahra shows which prayer was hardest for you this week, and which day was your best.\n\nWhich one is hardest for you? Fajr? 👇",'n'),
11:('8 awaazein',"Crystal, olive wood, steel, a soft water drop...\n\nEight tasbeeh sounds, and you choose yours. Listen to them in our tasbeeh reel.",'t'),
12:('Kaunsi tasbeeh aapki?',"1. Amber\n2. Feroza\n3. Jade\n4. Murano glass\n\nTell us your number 👇 12 kinds of beads, all free.",'t'),
13:('Aankhein band karke gino',"No looking at the screen. No losing count.\n\nYou hear each bead and feel it in your hand, and Zahra keeps the number.",'t'),
14:('Dhuhr padhi?',"Quick question before you scroll on: how many of today's prayers have you done so far?\n\nIn Zahra, one tap writes each one down 🤍",'n'),
15:('Sofa se Qibla',"At home, at a hotel, at a friend's place.\n\nOpen the compass, turn a little, and you're facing the Qibla.\n\nWhere was the hardest place you ever had to find it?",'n'),
16:('Week 23',"Add your due date, and Zahra shows your week, your days to go, and a gentle note for each stage.\n\nTag a mother-to-be 🤍",'m'),
17:('Bachche ke naam khat',"Imagine your child reading a letter you wrote before you ever met.\n\nWhat would your first line be? 👇",'m'),
18:('Hospital bag',"Phone charger. Everyone forgets the phone charger.\n\nZahra has a ready list of 17 things to pack.\n\nMothers, what did you forget? 👇",'m'),
19:('7 baje raat ka theme',"Bright in the morning, soft on your eyes at night. You never touch a setting.\n\nDay or night: which one is prettier? 👇",'a'),
20:('Rest Days',"On those days, no app should make you feel guilty.\n\nTurn on Rest Days: namaz alerts go quiet, and your streak stays safe.\n\nShare this with your sisters 🤍",'w'),
21:('Purani qaza namazein',"The hardest part is not praying them. It is starting.\n\nAdd the time you missed, and Zahra counts down with you, one prayer at a time.\n\nSave this for the day you are ready.",'n'),
22:('Namaz seekhna shuru',"You can ask nobody and still learn.\n\nEvery position, what to say and what it means, for men and for women.\n\nSend this to someone who is just beginning 🤍",'n'),
23:('Ramadan mein lagbhag 30 din',"About 30 days to Ramadan, Insha Allah.\n\nWhat is the one thing you want to do better this year? 👇\n\nThe exact date depends on the moon where you live.",'r'),
24:('Iftar mein kitna waqt?',"The most asked question in every house, every day of Ramadan 😄\n\nZahra keeps the answer on your home screen.\n\nSave this for Ramadan.",'r'),
25:('Paare peeche reh gaye?',"Missed two days? It happens.\n\nZahra tells you how many paras to read to catch up, and never makes you feel bad about it.\n\nHow many paras do you read in Ramadan?",'r'),
26:('Nani bhi chala sakti hain',"English, Hindi, Urdu, Bangla, Tamil, Arabic and nine more.\n\nWhich language would your nani pick? 👇",'a'),
27:('Ammi bina chashme padh sakti hain?',"Show this to your mother and ask which one she can read 😄\n\nIn Zahra, one tap makes the duas bigger.",'a'),
28:('Ads gino',"0.\n\nNo ad in the middle of a dua. No sign-up before you can begin.\n\nWhat was the worst place an ad ever popped up on you? 👇",'a'),
29:('Zakat kitni banti hai?',"Cash, gold, silver, savings. Fill in what you have, and Zahra works it out.\n\nFor your own case, please also ask a scholar.\n\nSave this for Ramadan.",'r'),
30:('Aur kya chahiye?',"We are getting Zahra ready for you.\n\nWhat is the one thing you wish your Islamic app had? Tell us below 👇",'a')}
R={10:('Zahra reel 10 - Full tour 2 minute',"How many Islamic apps are on your phone? What if one did it all?\n\nQuran, namaz, tasbeeh, duas, and a space for mothers. Free, with No Ads.\n\nFollow for the launch 🌙",'a'),
3:('Zahra reel 3 - Tasbeeh',"Phone mein itni khoobsurat tasbeeh dekhi hai kabhi?\n\n12 tarah ke dane, 8 awaazein. Aapko kaunsi pasand aayi? 👇",'t'),
12:('Zahra reel 12 - English Jumuah',"Jumu'ah Mubarak 🤍\n\nHave you read Surah Al-Kahf today? Send this to someone who might forget.",'j'),
2:('Zahra reel 2 - Quran',"Quran kahan tak padha tha, bhool jaate hain?\n\nZahra yaad rakhta hai. Save kar lijiye.",'a'),
6:('Zahra reel 6 - Namaz',"Namaz ka poora hisaab, bas ek tap par.\n\nAaj kitni namazein padhi? 👇",'n'),
4:('Zahra reel 4 - Duas',"Dil pareshan hai? Har dua hawale aur matlab ke saath.\n\nJisko zaroorat ho, use bhej dijiye.",'d'),
9:('Zahra reel 9 - English A day with Zahra',"One day with Zahra, from Fajr until you sleep.\n\nWhich part of your day needs this the most?",'a'),
5:('Zahra reel 5 - Mothers',"Yeh hissa sirf maa banne wali behnon ke liye hai 🤍\n\nKisi hone wali maa ko tag kijiye.",'m'),
8:('Zahra reel 8 - Namaz city setup',"Namaz ka sahi waqt, bas ek baar sheher set karke.\n\nAap kis sheher se hain? 👇",'n'),
1:('Zahra reel 1 - Home',"Home screen jo waqt ke saath khud badalti hai.\n\nSubah Yaseen, raat ko Mulk. Aapko kaunsi screen pasand aayi?",'a'),
11:('Zahra reel 11 - English Ramadan and Eid',"About 30 days to Ramadan, Insha Allah 🌙\n\nSave this, and send it to your family group.",'r'),
7:('Zahra reel 7 - Settings',"15 bhashayein, bada text, aur theme jo khud badle.\n\nAapki zabaan kaunsi hai? 👇",'a')}
HD=['Buddh','Guruwar','Jumma','Shanivar','Itwaar','Somvaar','Mangal'];days=[]
# two slots a day, 11 AM and 7 PM; each has one post and one reel while reels last
RS=[(10,3),(2,6),(12,4),(9,5),(8,1),(7,None)]+[(None,None)]*5+[(None,11)]+[(None,None)]*3
SWAP={3,10}  # post for the evening goes second
for i in range(15):
    d=datetime.date(2026,12,30)+datetime.timedelta(i);x=dict(n=i+1,iso=d.isoformat(),date=f"{HD[i%7]}, {d.day} {d.strftime('%B')}",items=[])
    ps=(2*i+2,2*i+1) if i+1 in SWAP else (2*i+1,2*i+2)
    for t,k,r in zip(('11:00 AM','7:00 PM'),ps,RS[i]):
        x['items'].append(dict(id=f'p{k:02d}',kind='Post',no=k,time=t,title=P[k][0],cap=P[k][1]+'\n\n'+H[P[k][2]]))
        if r:x['items'].append(dict(id=f'r{r:02d}',kind='Reel',no=r,time=t,title=R[r][0],cap=R[r][1]+'\n\n'+H[R[r][2]]))
    if None in RS[i]:x['gap']=1
    days.append(x)
assert sorted(x['no'] for d in days for x in d['items'] if x['kind']=='Post')==list(range(1,31));assert len({x['no'] for d in days for x in d['items'] if x['kind']=='Reel'})==12
json.dump(days,open('days.json','w'),ensure_ascii=False)
for d in days:print(d['n'],d['date'],[(x['time'],x['kind'],x['no']) for x in d['items']])
