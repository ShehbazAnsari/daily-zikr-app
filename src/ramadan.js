// Ramadan mode: what Home shows depends on where today falls in the Hijri
// year. Everything here is pure so it can be tested without a phone.
import { moonVersion, toHijri } from "./hijri";
import { placeTime, prayerDay } from "./prayer";
import { t } from "./i18n";
import { inHinglish, invite } from "./invites";

// Show the "get ready" line this many days before 1 Ramadan.
export const PRE_DAYS = 14;
// Sehri reminder goes this many minutes before Fajr.
export const SEHRI_MINUTES = 30;

export const RAMADAN_DUAS = {
  iftar: {
    title: "Dua at iftar",
    arabic: "ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ",
    translit: "Dhahabaz-zama'u wabtallatil-'uruqu wa thabatal-ajru in sha' Allah.",
    meaning: "The thirst is gone, the veins are moistened, and the reward is certain, if Allah wills.",
    ref: "Abu Dawud 2357",
  },
  qadr: {
    title: "Dua for Laylatul Qadr",
    arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
    translit: "Allahumma innaka 'afuwwun tuhibbul-'afwa fa'fu 'anni.",
    meaning: "O Allah, You are Pardoning and love to pardon, so pardon me.",
    ref: "Tirmidhi 3513",
  },
  sehri: {
    title: "Intention for the fast",
    arabic: "وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ",
    translit: "Wa bi sawmi ghadin nawaytu min shahri Ramadan.",
    meaning: "I intend to keep tomorrow's fast of the month of Ramadan. The intention is in the heart; these words are a common way to say it.",
    ref: "Common wording of the niyyah",
  },
  zikr: {
    title: "Zikr while fasting",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ",
    translit: "Subhanallahi wa bihamdihi, subhanallahil-'Azim.",
    meaning: "Glory be to Allah and praise be to Him; glory be to Allah, the Most Great. Two words light on the tongue, heavy on the scale.",
    ref: "Bukhari 6406",
  },
  takbeer: {
    title: "Takbeer of Eid",
    arabic: "اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَٰهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ",
    translit: "Allahu akbar, Allahu akbar, la ilaha illallah, wallahu akbar, Allahu akbar, wa lillahil-hamd.",
    meaning: "Allah is the Greatest, Allah is the Greatest, there is no god but Allah. Allah is the Greatest, Allah is the Greatest, and all praise is for Allah.",
    ref: "Musannaf Ibn Abi Shaybah, from Ibn Mas‘ud",
  },
};

const noon = (d, plus = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + plus, 12);

// Days from today until 1 Ramadan, by the app's own Hijri calculation.
export function untilRamadan(now, offset = 0) {
  for (let i = 0; i < 400; i++) {
    const d = noon(now, i);
    const h = toHijri(d, offset);
    if (h.month === 9 && h.day === 1) return { days: i, year: h.year, date: d };
  }
  return null;
}

// "pre" (up to PRE_DAYS before), "ramadan", "eid" (1–3 Shawwal) or "none".
export function ramadanPhase(now = new Date(), offset = 0) {
  const h = toHijri(now, offset);
  if (h.month === 9) {
    return { phase: "ramadan", day: h.day, year: h.year, last10: h.day >= 21, odd: h.day >= 21 && h.day % 2 === 1, hijri: h };
  }
  if (h.month === 10 && h.day <= 3) return { phase: "eid", day: h.day, year: h.year, hijri: h };
  if (h.month === 8 && h.day >= 15) {
    const u = untilRamadan(now, offset);
    if (u && u.days >= 1 && u.days <= PRE_DAYS) return { phase: "pre", days: u.days, year: u.year, hijri: h };
  }
  return { phase: "none", hijri: h };
}

// Where the fasting day stands right now: before sehri ends, fasting, or
// after iftar. Needs a city for prayer times.
export function fastClock(prayer, now = new Date()) {
  const local = placeTime(prayer, now);
  const today = prayerDay(prayer, local);
  if (!today) return null;
  const fajr = today.find((t) => t.key === "fajr");
  const maghrib = today.find((t) => t.key === "maghrib");
  if (!fajr || !maghrib) return null;
  const mins = (t) => Math.max(0, Math.round((t - now) / 60000));
  if (now < fajr.time) return { stage: "sehri", at: fajr.time, minutesLeft: mins(fajr.time), sehri: fajr.time, iftar: maghrib.time };
  if (now < maghrib.time) return { stage: "fasting", at: maghrib.time, minutesLeft: mins(maghrib.time), sehri: fajr.time, iftar: maghrib.time };
  const next = prayerDay(prayer, noon(local, 1));
  const nf = next && next.find((t) => t.key === "fajr");
  return { stage: "night", at: nf ? nf.time : null, minutesLeft: nf ? mins(nf.time) : null, sehri: nf ? nf.time : fajr.time, iftar: maghrib.time };
}

// What the Home card needs, in one place.
export function ramadanHome(state, now = new Date()) {
  const p = ramadanPhase(now, state.hijriOffset);
  if (p.phase !== "ramadan") return p;
  const fasts = state.fasts[p.year] || [];
  const juz = state.khatam[p.year] || [];
  const clock = fastClock(state.prayer, now);
  // The Islamic night begins at Maghrib: after iftar it is already the
  // next night (after iftar on the 20th, the 21st night has begun).
  const nightNo = clock && clock.stage === "night" ? p.day + 1 : p.day;
  const qadrNight = nightNo >= 21 && nightNo <= 30;
  return {
    ...p,
    nightNo,
    qadrNight,
    oddNight: qadrNight && nightNo % 2 === 1,
    fasting: fasts[p.day - 1] === "f",
    juzRead: !!juz[p.day - 1], // older name, kept: is para N ticked
    paras: juz.filter(Boolean).length, // paras read so far (of 30)
    parasToday: juz.filter((v) => v === p.day).length,
    fasted: fasts.filter((f) => f === "f").length,
    clock,
  };
}

export const ramadanOn = (state) => state.reminders.ramadan !== false;

// Sehri and iftar alerts for the Ramadan days in the coming week. They take
// the place of the Maghrib alert on those days (see prayerAlerts).
export function ramadanAlerts(state, from = new Date(), days = 7) {
  const p = state.prayer;
  if (p.lat === null || p.lon === null || !ramadanOn(state)) return [];
  const out = [];
  for (let d = 0; d < days; d++) {
    const date = noon(placeTime(p, from), d);
    const h = toHijri(date, state.hijriOffset);
    if (h.month !== 9) continue;
    const day = prayerDay(p, date);
    if (!day) continue;
    const fajr = day.find((t) => t.key === "fajr");
    const maghrib = day.find((t) => t.key === "maghrib");
    const sehriAt = fajr && new Date(fajr.time.getTime() - SEHRI_MINUTES * 60000);
    if (sehriAt && sehriAt > from) {
      const m = SEHRI_MINUTES;
      const w = invite("sehri", date, { m, day: h.day });
      out.push({ at: sehriAt, kind: "sehri", title: inHinglish() ? w.title : `${t("Sehri")} · ${t("{m} min left", { m })}`,
        body: inHinglish() || h.day % 3 !== 1 ? w.body : t("Ramadan {n}: there is barakah in sehri (Bukhari 1923). Eat, drink and make your intention before Fajr.", { n: h.day }) });
    }
    if (maghrib && maghrib.time > from) {
      const w = invite("iftar", date, { day: h.day });
      const dua = `${RAMADAN_DUAS.iftar.arabic}${inHinglish() ? `\n${RAMADAN_DUAS.iftar.translit}` : `\n${t(RAMADAN_DUAS.iftar.meaning)}`}`;
      out.push({ at: maghrib.time, kind: "iftar", title: inHinglish() ? w.title : `${t("Iftar")} · ${t("Ramadan")} ${h.day}`, body: `${w.body}\n${dua}` });
    }
  }
  return out;
}

export const isRamadanDate = (date, offset = 0) => toHijri(date, offset).month === 9;

// The Gregorian dates of each day of Ramadan in a Hijri year (29 or 30).
const startCache = new Map();
export function ramadanDates(year, offset = 0, around = new Date()) {
  const key = `${year}:${offset}:${moonVersion()}`;
  let start = startCache.get(key);
  if (!start) {
    for (let i = -400; i <= 400 && !start; i++) {
      const d = noon(around, i);
      const h = toHijri(d, offset);
      if (h.year === year && h.month === 9 && h.day === 1) start = d;
    }
    if (!start) return [];
    startCache.set(key, start);
  }
  const out = [];
  for (let i = 0; i < 30; i++) {
    const d = noon(start, i);
    const h = toHijri(d, offset);
    if (h.month !== 9) break;
    out.push({ day: h.day, date: isoOf(d) });
  }
  return out;
}
const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Ramadan at a glance: prayers, fast, taraweeh and juz for every day.
export function ramadanTracker(state, year, now = new Date()) {
  const today = isoOf(now);
  const fasts = state.fasts[year] || [];
  const tar = state.taraweeh[year] || [];
  const juz = state.khatam[year] || [];
  const days = ramadanDates(year, state.hijriOffset, now).map(({ day, date }) => {
    const future = date > today;
    const mask = future ? 0 : date === today && state.prayed.date === today
      ? state.prayed.done.reduce((m, v, i) => (v ? m | (1 << i) : m), 0)
      : state.prayLog[date] || 0;
    const count = [0, 1, 2, 3, 4].filter((i) => mask & (1 << i)).length;
    const paras = juz.filter((v) => v === day).length;
    return { day, date, mask, count, future, isToday: date === today, fast: fasts[day - 1] || "", taraweeh: !!tar[day - 1], juz: paras > 0, paras };
  });
  const past = days.filter((d) => !d.future);
  return {
    year,
    days,
    prayed: past.reduce((n, d) => n + d.count, 0),
    possible: past.length * 5,
    fasts: days.filter((d) => d.fast === "f").length,
    taraweeh: days.filter((d) => d.taraweeh).length,
    juz: juz.filter(Boolean).length, // paras read, whatever the day
    total: days.length,
  };
}
