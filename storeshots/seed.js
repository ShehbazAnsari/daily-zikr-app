(args) => {
  const [lang, theme, lat, lon, place] = args;
  const d = new Date(); const iso = (x) => x.toISOString().slice(0,10);
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).toISOString().slice(0,10);
  const back = (n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - n, 12); return iso(x); };
  const tdays = {}; [0,1,2,3,4,5].forEach((n,i)=>{ tdays[back(n)] = { n: 100 + i*33, r: 1 + (i%2) }; });
  const due = back(-120);
  const surahs = {}; [0,1,2,3,5].forEach((n)=>{ surahs[back(n)] = ["maryam","yusuf","muhammad","rahman","yaseen"].slice(0, 3 + (n%3)); });
  const now = Date.now();
  const st = {
    v: 1, theme, lang,
    lastRead: { kind: "quran", surah: "yaseen", page: 0 }, lastReadAt: now - 3600e3,
    quran: { page: 114, far: 140, mark: null, bookmarks: [], khatams: 0,
      history: [ { from: 108, to: 114, at: now - 3600e3 }, { from: 98, to: 107, at: now - 26*3600e3 }, { from: 440, to: 446, at: now - 50*3600e3 } ] },
    habit: { date: today, seconds: 420, hasanat: 0, pages: [] }, readGoal: 10,
    readLog: { [back(0)]: 420, [back(1)]: 700, [back(2)]: 650, [back(3)]: 300, [back(4)]: 800 },
    prayed: { date: today, done: [true, true, false, false, false] },
    mothers: { due, practices: { date: today, done: {} }, bag: null, names: [], letters: [], surahs },
    tasbeeh: { mode: "fatima", phase: 1, count: 21, zikr: "subhanallah", freeCount: 0, target: 100 },
    today: { date: today, rounds: 2, read: true },
    streak: { count: 12, lastDate: today, freezeMonth: null, freezesUsed: 0 },
    tasbeehDays: tdays,
    prayer: { lat, lon, place, method: "Karachi", asr: "Hanafi", auto: true, notify: [true,true,true,true,true] },
  };
  localStorage.setItem("dailyzikr:state:v1", JSON.stringify(st));
  return today;
}
