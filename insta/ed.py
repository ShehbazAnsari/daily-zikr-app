s=open('plan.py').read()
a=s.index('O=[10,3');b=s.index("json.dump(days")
s=s[:a]+'''HD=['Buddh','Guruwar','Jumma','Shanivar','Itwaar','Somvaar','Mangal'];days=[]
# two slots a day, 11 AM and 7 PM; each has one post and one reel while reels last
RS=[(10,3),(2,6),(12,4),(9,5),(8,1),(7,None)]+[(None,None)]*5+[(None,11)]+[(None,None)]*3
SWAP={3,10}  # post for the evening goes second
for i in range(15):
    d=datetime.date(2026,12,30)+datetime.timedelta(i);x=dict(n=i+1,iso=d.isoformat(),date=f"{HD[i%7]}, {d.day} {d.strftime('%B')}",items=[])
    ps=(2*i+2,2*i+1) if i+1 in SWAP else (2*i+1,2*i+2)
    for t,k,r in zip(('11:00 AM','7:00 PM'),ps,RS[i]):
        x['items'].append(dict(id=f'p{k:02d}',kind='Post',no=k,time=t,title=P[k][0],cap=P[k][1]+'\\n\\n'+H[P[k][2]]))
        if r:x['items'].append(dict(id=f'r{r:02d}',kind='Reel',no=r,time=t,title=R[r][0],cap=R[r][1]+'\\n\\n'+H[R[r][2]]))
    if None in RS[i]:x['gap']=1
    days.append(x)
assert sorted(x['no'] for d in days for x in d['items'] if x['kind']=='Post')==list(range(1,31));assert len({x['no'] for d in days for x in d['items'] if x['kind']=='Reel'})==12
'''+s[b:]
open('plan.py','w').write(s)
