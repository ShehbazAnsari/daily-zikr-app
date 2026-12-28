import { t } from "./i18n";

// Plain numbers behind the Home tile pictures (kept apart from the drawing
// so they can be tested).

// Where a time falls across the drawn day, 4 AM (0) to 10 PM (1).
export const dayFrac = (d) => {
  const hrs = d.getHours() + d.getMinutes() / 60;
  return Math.max(0, Math.min(1, (hrs - 4) / 18));
};

// Usual prayer hours, used on the arc until the person sets a city.
const USUAL = [5.2, 12.6, 16.2, 18.6, 20.1].map((x) => (x - 4) / 18);

// The first letter of a word in any script; a dot that belongs to it (फ़) stays.
export const firstLetter = (w) => (/^.[\u093c\u09bc]?/u.exec(w.trim()) || [""])[0].toUpperCase();

// The five prayers for the Namaz tile: letter, place on the arc, prayed or
// not, and which one comes next. `status` is prayerStatus(), or null.
export function prayerMarks(status, prayed, friday) {
  const letters = ["Fajr", friday ? "Jumu'ah" : "Dhuhr", "Asr", "Maghrib", "Isha"].map((p) => firstLetter(t(p)));
  const todays = status ? status.today.filter((p) => !p.notPrayer) : null;
  const nextI = todays ? todays.findIndex((p) => p.time.getTime() === status.next.time.getTime()) : -1;
  return letters.map((letter, i) => ({
    letter,
    at: todays && todays[i] ? dayFrac(todays[i].time) : USUAL[i],
    done: !!prayed[i],
    next: i === nextI && !prayed[i],
  }));
}

// Where the sun sits on the arc now, or null between Maghrib and sunrise.
export function sunOnArc(status, now) {
  if (status) {
    const todays = status.today.filter((p) => !p.notPrayer);
    const rise = status.today.find((p) => p.notPrayer);
    const up = rise ? rise.time : todays[0].time;
    if (now < up || now >= todays[3].time) return null;
    return dayFrac(now);
  }
  const h = now.getHours();
  return h < 6 || h >= 19 ? null : dayFrac(now);
}

// A short adhkar set still shows a full string of beads, filled in proportion.
export const beadCount = (total) => (total < 8 ? 12 : total);
export const beadsLit = (done, total) => (total > 0 ? Math.round((Math.min(done, total) / total) * beadCount(total)) : 0);

// The Namaz tile's arc: the prayers stand at equal steps, so Asr, Maghrib and
// Isha never sit on top of each other, and the sun moves between them in step.
export function evenArc(marks, sun) {
  const n = marks.length;
  const even = marks.map((m, i) => ({ ...m, at: n < 2 ? 0.5 : 0.04 + (0.92 * i) / (n - 1) }));
  if (sun == null) return { marks: even, sun: null };
  const i = marks.findIndex((m) => m.at >= sun);
  if (i === 0) return { marks: even, sun: even[0].at };
  if (i < 0) return { marks: even, sun: even[n - 1].at };
  const k = (sun - marks[i - 1].at) / (marks[i].at - marks[i - 1].at || 1);
  return { marks: even, sun: even[i - 1].at + k * (even[i].at - even[i - 1].at) };
}

// Where everything on the arc goes in a tile of w x h. The compass sits in the
// window under the arc, above the words; tiles too short for it go without.
export function arcLayout(w, h, short, n = 5) {
  const grow = Math.max(1, Math.min(w, h) / 175);
  const r = Math.max(6.5, Math.min(9.5 * grow, (w - 20) / (n * 2.5), h / 13.5));
  const left = r + 6;
  const right = w - r - 6;
  const peak = Math.max(r + 5, h * 0.1);
  const base = h * 0.4;
  const room = (h * 0.585 - (peak + r + 6)) / 2;
  const c = Math.min(room, w * 0.16);
  const compass = !short && c >= 15 ? { x: w / 2, y: h * 0.585 - c, r: c } : null;
  return { r, left, right, peak, base, compass };
}
