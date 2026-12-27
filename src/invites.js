// Reminder words written as an invitation, never a scolding: a kind line,
// a reason from the Quran or authentic hadith where there is one, and an easy
// first step. Each reminder has a few versions that take turns day by day,
// so they never feel repeated. All hadith references are for the Alim's review.
// In India, Pakistan and Bangladesh the words are in Hinglish (data/dawat.js); anywhere
// else they are in the language chosen in the app.
import { t } from "./i18n";
import { countryOf } from "./data/cities";
import { DAWAT, HINGLISH_COUNTRIES } from "./data/dawat";
import { toHijri } from "./hijri";

export const INVITES = {
  prayer: [
    { title: "{name} · {arabic}", body: "Allah is calling you to success. It's time for {name}." },
    { title: "{name} · {arabic}", body: "Leave the world for a few minutes and stand before your Lord. {name} has begun." },
    { title: "{name} · {arabic}", body: "The first deed we will be asked about is the prayer (Abu Dawud 864). {name} is here." },
    { title: "{name} · {arabic}", body: "Allahu Akbar. Turn to your Lord, He is near. It's time for {name}." },
  ],
  yaseen: [
    { title: "Good morning ☀️", body: "Begin your day with the words of Allah. Surah Yaseen is open where you left it." },
    { title: "A fresh start", body: "A new day from Allah. A few pages of Surah Yaseen will fill it with barakah." },
    { title: "Before the rush begins", body: "Give your heart a few quiet minutes with Surah Yaseen." },
  ],
  mulk: [
    { title: "Before you sleep 🌙", body: "Surah Al-Mulk intercedes for the one who reads it until he is forgiven (Tirmidhi 2891). Only 4 pages." },
    { title: "End the day with light", body: "The Prophet ﷺ would not sleep until he had read Surah Al-Mulk (Tirmidhi 2892). Follow his Sunnah tonight." },
    { title: "Let Allah's words be your last today", body: "Surah Al-Mulk is ready, just 4 pages before sleep." },
  ],
  tasbeeh: [
    { title: "Tasbeeh-e-Fatima", body: "SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 34. Better than a servant, said the Prophet ﷺ (Bukhari 3705)." },
    { title: "Two light words, heavy on the scale", body: "SubhanAllahi wa bihamdihi, SubhanAllahil Azim (Bukhari 6406). A minute is all it takes." },
    { title: "A minute for your heart", body: "Hearts find rest in the remembrance of Allah (Ar-Ra'd 13:28). Your tasbeeh is waiting." },
  ],
  waqiah: [
    { title: "After Maghrib 🌅", body: "Sit with Surah Al-Waqiah for a few minutes. 6 pages, and your place is saved." },
    { title: "A calm evening", body: "The day is done. Let Surah Al-Waqiah soften your heart before the night." },
    { title: "Surah Al-Waqiah", body: "Read it with trust: Allah is the Provider. Your page is saved where you left it." },
  ],
  friday: [
    { title: "Jumu'ah Mubarak ✨", body: "Whoever reads Surah Al-Kahf on Friday, a light shines for him until the next Friday (Al-Hakim 3392)." },
    { title: "Jumu'ah Mubarak", body: "Send many blessings on the Prophet ﷺ today; they are shown to him (Abu Dawud 1047)." },
    { title: "The best day of the week", body: "The best day the sun rises on is Friday (Muslim 854). Make it shine with Surah Al-Kahf." },
  ],
  quran: [
    { title: "Your Quran is waiting 📖", body: "It has been {n} days. Even one page tonight brings you back: {where}." },
    { title: "Come back to the Quran", body: "The Quran will come as an intercessor for its companions (Muslim 804). Open it for a few minutes today." },
    { title: "Just one page", body: "Pick up where you left off: {where}. One page is enough to begin again." },
  ],
  week: [
    { title: "Your week is ready", body: "See your Quran, namaz and tasbeeh of the past week, and begin the new one fresh." },
    { title: "A look back, MashaAllah", body: "Seven days of Quran, prayers and tasbeeh in one picture. See how your week went." },
    { title: "A new week begins", body: "Look back at the last one, thank Allah for every good deed, and set out again." },
  ],
  nudge: [
    { title: "Your day isn't over yet", body: "Two minutes of Surah Al-Mulk will light it up." },
    { title: "A small deed, loved by Allah", body: "The most beloved deeds are the most consistent, even if small (Bukhari 6464). Two minutes tonight?" },
    { title: "Keep your {n}-day streak", body: "You've come so far. A few minutes of reading keeps it going, InshaAllah." },
  ],
};

// More words, each for its own prayer or day. The titles are ones the app already has.
const P = "{name} · {arabic}";
const M = "Good morning ☀️";
export const MORE = {
  fajr: [{ title: P, body: "The two rak'ahs before Fajr are better than the world and all that is in it (Muslim 725). A gift is waiting for you." }],
  dhuhr: [{ title: P, body: "The deed Allah loves most is prayer on its time (Bukhari 527). A calm pause in your day." }],
  asr: [{ title: P, body: "Whoever prays the two cool prayers, Fajr and Asr, will enter Paradise (Bukhari 574). Come, it is time for Asr." }],
  maghrib: [{ title: P, body: "The day is ending. Three rak'ahs to thank Allah for everything it gave you." }],
  isha: [{ title: P, body: "Put down the weight of the day. Isha, then a peaceful sleep." }],
  jumuah: [{ title: P, body: "The dearest prayer of the week is here. Come with a clean heart and many duas." }],
  day0: [{ title: M, body: "Whoever trusts in Allah, He is enough for him (At-Talaq 65:3). Begin the week with a page of Yaseen." }],
  day1: [{ title: M, body: "Monday: the Prophet ﷺ was born on this day and used to fast on it (Muslim 1162). Send him your salawat." }],
  day2: [{ title: M, body: "With hardship comes ease (Ash-Sharh 94:6). Carry this promise with you today." }],
  day3: [{ title: M, body: "Your Lord has not left you (Ad-Duha 93:3). A quiet page of Yaseen, just for your heart." }],
  day4: [{ title: M, body: "The gates of Paradise are opened on Monday and Thursday (Muslim 2565). Forgive someone today and feel lighter." }],
  day5: [{ title: "Jumu'ah Mubarak", body: "Send many blessings on the Prophet ﷺ today; they are shown to him (Abu Dawud 1047)." }],
  day6: [{ title: M, body: "The best of you learn the Quran and teach it (Bukhari 5027). Learn the meaning of one ayah today." }],
  sehri: [
    { title: "Sehri", body: "In the last part of the night Allah asks: who is calling on Me? (Bukhari 1145) Make a dua with your sehri." },
    { title: "Sehri", body: "One gate of Paradise is only for those who fast (Bukhari 1896). May Allah accept your day." },
  ],
  iftar: [
    { title: "Iftar", body: "May Allah accept your fast. Take a date and say:" },
    { title: "Iftar", body: "The fasting person has two joys, and one of them is now (Bukhari 1904)." },
  ],
  ramadanDay: [{ title: "Ramadan", body: "Ramadan is the month of the Quran (Al-Baqarah 2:185). Your para for today is ready." }],
  qadr: [
    { title: "Laylatul Qadr may be tonight", body: "A night better than a thousand months (Al-Qadr 97:3). Stay a little longer with Allah tonight." },
    { title: "Laylatul Qadr may be tonight", body: "The Prophet ﷺ stayed awake in these last ten nights and woke his family (Bukhari 2024). Even a little counts." },
  ],
  ramadanEve: [{ title: "Ramadan", body: "The month of mercy is here. The first fast is tomorrow, InshaAllah. Make your intention." }],
  eidFitr: [{ title: "Eid Mubarak", body: "May Allah accept it from us and from you. Share your joy with everyone around you today." }],
  eidAdha: [{ title: "Eid Mubarak", body: "It is your taqwa that reaches Allah (Al-Hajj 22:37). Share the joy with your neighbours too." }],
  dhulHijjah: [{ title: "Dhu al-Hijjah", body: "No days are dearer to Allah for good deeds than these ten (Bukhari 969). Begin with a small one today." }],
  arafahEve: [{ title: "Dhu al-Hijjah", body: "Tomorrow is the day of Arafah. Its fast wipes away the sins of two years (Muslim 1162)." }],
  ashuraEve: [{ title: "Muharram", body: "Tomorrow is Ashura. Its fast is hoped to wipe away the sins of the past year (Muslim 1162)." }],
  whiteEve: [{ title: "A small deed, loved by Allah", body: "The 13th, 14th and 15th of the month begin tomorrow: three fasts like fasting the whole month (Tirmidhi 761)." }],
};

// Set when the reminders are planned, from the saved city, or the phone's own clock
// before a city is chosen.
let hinglish = false;
export const speakFor = (prayer) => { hinglish = HINGLISH_COUNTRIES.includes(countryOf(prayer)); return hinglish; };
export const inHinglish = () => hinglish;

// Days since 1 Jan 1970 in local time, so the turn changes at midnight.
const dayNo = (d) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

// The version for this kind on this day. `salt` spreads the five prayers of
// one day over different versions.
export function pickInvite(kind, date = new Date(), salt = 0, pool = INVITES[kind]) {
  return pool[(((dayNo(date) + salt) % pool.length) + pool.length) % pool.length];
}

// The invite in the chosen language, with its blanks filled in.
export function invite(kind, date = new Date(), vars = {}, salt = 0) {
  if (hinglish) return dawat(kind, date, vars, salt);
  let pool = INVITES[kind] || MORE[kind];
  if (kind === "prayer" && vars.key) pool = [...MORE[prayerKind(vars.key, date)], ...pool];
  if (/^day/.test(kind)) pool = [...pool, INVITES.yaseen[(dayNo(date) % 3 + 3) % 3]];
  // The streak version only when there is a streak to keep.
  if (kind === "nudge" && !(vars.n > 0)) pool = pool.slice(0, 2);
  const it = pickInvite(kind, date, salt, pool);
  return { title: t(it.title, vars), body: t(it.body, vars) };
}

const prayerKind = (key, date) => (key === "dhuhr" && date.getDay() === 5 ? "jumuah" : key);
const fill = (x, vars) => x.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k])));

// The same in Hinglish. A pool for one weekday moves on week by week, the others day by day.
function dawat(kind, date, vars, salt) {
  const k = kind === "prayer" ? prayerKind(vars.key, date) : kind === "yaseen" ? `day${date.getDay()}` : kind;
  let pool = DAWAT[k] || DAWAT.fajr;
  if (k === "nudge") pool = pool.filter(([a]) => (vars.n > 0 ? true : !a.includes("{n}")));
  const weekly = /^(day|friday|jumuah|week)/.test(k);
  const n = weekly ? Math.floor((dayNo(date) + 3) / 7) : dayNo(date);
  const [title, body] = pool[(((n + salt) % pool.length) + pool.length) % pool.length];
  return { title: fill(title, vars), body: fill(body, vars) };
}

// What the morning, tasbeeh and night reminders say on a date: words of the weekday, or of
// a special day of the Hijri year. `once` marks the special ones: they must not come again
// a week later.
export function wordsFor(kind, date, offset = 0) {
  const day = (plus) => toHijri(new Date(date.getFullYear(), date.getMonth(), date.getDate() + plus, 12), offset);
  const h = day(0);
  const next = day(1);
  const say = (k, vars) => ({ once: true, kind: k, ...invite(k, date, vars) });
  if (kind === "yaseen") {
    if (h.month === 10 && h.day === 1) return say("eidFitr");
    if (h.month === 12 && h.day === 10) return say("eidAdha");
    if (h.month === 12 && h.day === 1) return say("dhulHijjah");
    if (h.month === 9) return say("ramadanDay", { day: h.day });
    const k = `day${date.getDay()}`;
    return { once: false, kind: k, ...(hinglish ? invite(k, date) : invite(k, date, {}, Math.floor((dayNo(date) + 3) / 7) - dayNo(date))) };
  }
  if (kind === "mulk") {
    if (next.month === 9 && next.day === 1) return say("ramadanEve");
    if (h.month === 9 && next.month === 9 && next.day >= 21) return say("qadr");
    if (next.month === 12 && next.day === 9) return say("arafahEve");
    if (next.month === 1 && next.day === 10) return say("ashuraEve");
    // Not in Ramadan, when every day is a fast, and not on 13 Dhul-Hijjah, a day of Eid.
    if (next.day === 13 && ![9, 12].includes(next.month)) return say("whiteEve");
  }
  if (kind === "tasbeeh" && h.month === 9 && hinglish) return say("ramadanNight");
  return { once: false, kind, ...invite(kind, date) };
}

// When to invite someone back to the Quran: two days after they last read
// it, at 7:30 PM (or tomorrow evening if that has passed). Null if they
// have never opened the full Quran, or read it today.
export const QURAN_HOUR = { hour: 19, minute: 30 };
export function quranInviteAt(lastAt, now = new Date()) {
  if (!lastAt) return null;
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const at = day(new Date(lastAt));
  at.setDate(at.getDate() + 2);
  at.setHours(QURAN_HOUR.hour, QURAN_HOUR.minute, 0, 0);
  if (at > now) return at;
  // Already more than a day away: this evening, or tomorrow if it has passed.
  const next = day(now);
  next.setHours(QURAN_HOUR.hour, QURAN_HOUR.minute, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next;
}

// Whole days between the last reading and a moment.
export const daysSince = (lastAt, at) => {
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  return Math.max(1, Math.round((day(at) - day(new Date(lastAt))) / 86400000));
};
