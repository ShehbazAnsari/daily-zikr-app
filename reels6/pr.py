import sys;sys.argv=['x','none']
src=open('mk7.py').read().split("SP=float")[0];exec(src)
T={'fajr':["One app, from {} until you sleep.",['Fajr','Fajar','Fujr','Fudger']],
'surah':["In the morning, {} is waiting for you.",['Surah Yaseen','Soorah Yaaseen','Soora Yaseen','Sura Yasin']],
'wq':["After Maghrib, {}. Before sleep, Surah Mulk.",['Surah Waqiah','Sura Waaqiah','Soora Waaqia']],
'dh':["Prayed {}? One tap, and it's marked.",['Dhuhr','Zuhr','Zohar','Zuhar']],
'tb':["A {} that feels real.",['tasbeeh','tasbih','tusbeeh','tas beeh','tussbee']],
'du':["{} for sleep, food, travel, and worry.",['Duas','Doo aas','Dua\'s','Duaas']],
'if':["In Ramadan, {}, and a fasting tracker.",['suhoor, iftar','sehri, iftaar','suhoor and iftaar']]}
for k,(c,v) in T.items():
    for x in v:
        o=[]
        for r in range(2):
            a,sr=sup(c.format(x),2,.98,16,'en');o.append(hr(a,sr))
        print('>>',k,x,'|',o,flush=True)
