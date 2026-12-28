src=open('mk10.py').read().split("for k in (sys.argv")[0];import sys;sys.argv=['x'];exec(src)
T={'kahf':["Do you ever forget {} on a Friday?",['Surah Al Kahf','Soorah al Kahaf','Soorah Kahaf','Sura tul Kahf','Soorah Kuh-hf']],
'qadr':["In the last ten nights, the dua for {}.",['Laylatul Qadar','Lailatul Qadr','Laylat al Qadr','Lay-latul Kadr']],
'tar':["Tick off your {}, your prayers and your Quran as you go.",['Taraaweeh','Tarawih','Tarah weeh','Taraveeh']],
'suh':["At night it counts down to {}, and it reminds you for both.",['suhoor','suhur','sehri','su hoor']]}
for k,(c,v) in T.items():
    for x in v:
        o=[]
        for r in range(2):
            a,sr=sup(c.format(x),2,.98,16,'en');o.append(hr(a,sr))
        print('>>',x,'|',o,flush=True)
