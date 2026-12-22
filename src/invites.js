// Reminder words written as an invitation, never a scolding: a kind line,
// a reason from the Quran or authentic hadith where there is one, and an easy
// first step. Each reminder has a few versions that take turns day by day,
// so they never feel repeated. All hadith references are for the Alim's review.
import { t } from "./i18n";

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

// Days since 1 Jan 1970 in local time, so the turn changes at midnight.
const dayNo = (d) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

// The version for this kind on this day. `salt` spreads the five prayers of
// one day over different versions.
export function pickInvite(kind, date = new Date(), salt = 0, pool = INVITES[kind]) {
  return pool[(((dayNo(date) + salt) % pool.length) + pool.length) % pool.length];
}

// The invite in the chosen language, with its blanks filled in.
export function invite(kind, date = new Date(), vars = {}, salt = 0) {
  let pool = INVITES[kind];
  // The streak version only when there is a streak to keep.
  if (kind === "nudge" && !(vars.n > 0)) pool = pool.slice(0, 2);
  const it = pickInvite(kind, date, salt, pool);
  return { title: t(it.title, vars), body: t(it.body, vars) };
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
