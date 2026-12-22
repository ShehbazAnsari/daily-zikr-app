import json, sys
S = "shots/"
EM = ["#1E6B53", "#0F3D33", "#04140F"]      # emerald
NI = ["#2A3470", "#141B45", "#060818"]      # night blue
WI = ["#6E2333", "#3A0F1C", "#14050A"]      # wine
PL = ["#5B3A86", "#2C1B4A", "#0E0818"]      # plum
RO = ["#8A4A5C", "#4A2030", "#1A0A10"]      # rose


def scene_text(t0, t1, kick, head, sub, y=230):
    out = []
    if kick: out.append(dict(kind="kick", text=kick, t0=t0, t1=t1, x=540, y=y, anchor="top", dy=30))
    out.append(dict(kind="head", text=head, t0=t0 + 0.12, t1=t1, x=540, y=y + 62, anchor="top", dy=50))
    if sub: out.append(dict(kind="sub", text=sub, t0=t0 + 0.3, t1=t1, x=540, y=y + 300, anchor="top", dy=40))
    return out


def phone(src, t0, t1, x=540, y=1330, **k):
    d = dict(kind="phone", src=S + src, t0=t0, t1=t1, x=x, y=y, dy=260, s0=0.94, drift=14, din=0.9)
    d.update(k)
    return d


def endcard(t0, t1, line, small, extra=None):
    it = [dict(kind="icon", size=300, t0=t0, t1=t1, x=540, y=640, dy=0, s0=0.6, din=0.8, dout=0.01),
          dict(kind="word", text="Zahra", style="font-size:230px", t0=t0 + 0.35, t1=t1, x=540, y=820, anchor="top", dy=40, dout=0.01),
          dict(kind="rule", w=520, t0=t0 + 0.6, t1=t1, x=540, y=1110, anchor="top", dy=0, dout=0.01),
          dict(kind="sub", text=line, style="font-family:CG;font-size:60px;color:#FFF6E2", t0=t0 + 0.75, t1=t1, x=540, y=1150, anchor="top", dy=30, dout=0.01),
          dict(kind="kick", text=small, style="font-size:30px;letter-spacing:4px", t0=t0 + 1.0, t1=t1, x=540, y=1260, anchor="top", dy=20, dout=0.01)]
    if extra: it += extra
    return it


def reel_hi():
    it, tints = [], []
    # 0 - 3.4  hook
    tints.append([0, EM])
    it += [dict(kind="icon", size=210, t0=0.1, t1=3.4, x=540, y=560, dy=0, s0=0.5, din=0.9),
           dict(kind="head", text="Aapka roz ka deen,", style="font-size:104px", t0=0.5, t1=3.4, x=540, y=760, anchor="top", dy=50),
           dict(kind="head", text="ek khoobsurat app mein", style="font-size:104px;color:#EDC66C", t0=0.9, t1=3.4, x=540, y=880, anchor="top", dy=50),
           dict(kind="sub", text="Quran · Tasbeeh · Namaz · Duas", t0=1.4, t1=3.4, x=540, y=1080, anchor="top", dy=30)]
    # 3.4 - 7.2  Quran
    tints.append([3.4, EM])
    it += scene_text(3.4, 7.2, "Quran Majeed", "Poora Quran,<br>tajweed rangon mein", "Jahan chhoda, wahin se shuru")
    it += [phone("day_mushaf.png", 3.5, 7.2)]
    # 7.2 - 11  Tasbeeh
    tints.append([7.2, NI])
    it += scene_text(7.2, 11, "Tasbeeh", "Asli motiyon jaisi<br>tasbeeh", "Tap karein, ginti apne aap · Tasbeeh-e-Fatima")
    it += [phone("night_tasbeeh_tap.png", 7.3, 11)]
    # 11 - 14.8  Namaz
    tints.append([11, WI])
    it += scene_text(11, 14.8, "Namaz", "Har shehar mein<br>namaz ke sahi waqt", "Internet ke bina · tracker aur qaza")
    it += [phone("day_prayer.png", 11.1, 14.8)]
    # 14.8 - 19.5  Duas
    tints.append([14.8, PL])
    it += scene_text(14.8, 19.5, "Duas & Azkaar", "Subah-shaam ke azkaar<br>aur Sunnah", "Allah ke 99 naam · har mauqe ki dua")
    it += [phone("day_duas.png", 14.9, 19.5, x=400, y=1320, rot=-4, sc=0.86),
           phone("day_sunnah.png", 15.15, 19.5, x=690, y=1360, rot=5, sc=0.86)]
    # 18.6 - 22.4  Mothers
    tints.append([19.5, RO])
    it += scene_text(19.5, 22.6, "Hone wali maa ke liye", "Har hafte ke saath<br>duaon ka saath", "Labour duas · baby names · hospital bag")
    it += [phone("day_mothers.png", 19.6, 22.6)]
    # 22.4 - 26.4  Day & night
    tints.append([22.6, EM])
    it += scene_text(22.6, 25.6, "Din aur raat", "Waqt ke saath<br>badalta roop", "Ramzan aur Jumu'ah mein khaas rang")
    it += [phone("day_home.png", 22.7, 25.6, x=390, y=1330, rot=-5, sc=0.84),
           phone("night_home.png", 22.95, 25.6, x=690, y=1370, rot=5, sc=0.84)]
    # 26.4 - 30 end
    tints.append([25.6, EM])
    it += endcard(25.6, 31.0, "Quran · Tasbeeh · Namaz · Duas", "Bilkul free · Offline bhi chale")
    return dict(dur=31.0, items=it, tints=tints)


def reel_en():
    it, tints = [], []
    tints.append([0, NI])
    it += [dict(kind="head", text="You spend hours<br>on your phone.", style="font-size:112px", t0=0.1, t1=4.3, x=540, y=620, anchor="top", dy=50, din=0.5),
           dict(kind="head", text="Give a few minutes<br>back to Allah.", style="font-size:112px;color:#EDC66C", t0=1.6, t1=4.3, x=540, y=900, anchor="top", dy=50, din=0.5)]
    # quick montage 2.9 - 9.4
    shots = [("day_mushaf.png", "Read the Quran", EM), ("night_tasbeeh_tap.png", "Count your dhikr", NI),
             ("day_prayer.png", "Never miss a prayer", WI), ("night_duas.png", "A dua for every moment", PL),
             ("day_mothers.png", "Made for mothers too", RO)]
    t = 4.3
    for k, (src, cap, tint) in enumerate(shots):
        d = 1.4 if k < 4 else 1.0
        tints.append([t, tint])
        it += [dict(kind="head", text=cap, style="font-size:92px", t0=t, t1=t + d, x=540, y=250, anchor="top", dy=40, din=0.35, dout=0.25),
               phone(src, t, t + d, y=1240, din=0.4, dout=0.25, dy=200, drift=30)]
        t += d
    # 9.4 - 15 coming soon with all tabs
    tints.append([10.9, EM])
    grid = [("day_home.png", "Home"), ("day_mushaf.png", "Quran"), ("night_tasbeeh_tap.png", "Tasbeeh"),
            ("day_prayer.png", "Namaz"), ("night_duas.png", "Duas"), ("day_mothers.png", "Mothers")]
    for i, (src, lab) in enumerate(grid):
        x = [210, 540, 870][i % 3]; y = [1040, 1560][i // 3]
        t0 = 11.4 + 0.12 * i
        it.append(phone(src, t0, 15.0, x=x, y=y, sc=0.32, dy=160, drift=0, dout=0.01, din=0.6))
        it.append(dict(kind="kick", text=lab, style="font-size:30px;letter-spacing:3px;width:300px", t0=t0 + 0.2, t1=15.0, x=x, y=y + 222, anchor="top", dy=20, dout=0.01))
    it += [dict(kind="icon", size=150, t0=10.9, t1=15, x=540, y=330, dy=0, s0=0.6, din=0.6, dout=0.01),
           dict(kind="word", text="Zahra", style="font-size:170px", t0=11.1, t1=15, x=540, y=400, anchor="top", dy=30, dout=0.01),
           dict(kind="sub", text="Quran · Tasbeeh · Namaz · Duas", style="font-family:CG;font-size:50px;color:#FFF6E2", t0=11.4, t1=15, x=540, y=625, anchor="top", dy=20, dout=0.01),
           dict(kind="chip", text="Coming soon", t0=11.6, t1=15, x=540, y=715, anchor="top", dy=20, s0=0.8, dout=0.01)]
    return dict(dur=15.0, items=it, tints=tints)


tpl = open("reel.html").read()
for name, spec in [("reel_hi", reel_hi()), ("reel_en", reel_en())]:
    html = tpl.replace("<script>\nconst W=1080", "<script>window.SPEC=" + json.dumps(spec) + ";</script>\n<script>\nconst W=1080", 1)
    open(name + ".html", "w").write(html)
print("ok")
