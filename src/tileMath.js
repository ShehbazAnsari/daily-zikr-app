// Plain numbers behind the Home tile pictures (kept apart from the drawing
// so they can be tested).

// Where a time falls across the drawn day, 4 AM (0) to 10 PM (1).
export const dayFrac = (d) => {
  const hrs = d.getHours() + d.getMinutes() / 60;
  return Math.max(0, Math.min(1, (hrs - 4) / 18));
};

// Usual prayer hours, used on the arc until the person sets a city.
const USUAL = [5.2, 12.6, 16.2, 18.6, 20.1].map((x) => (x - 4) / 18);

// The five prayers for the Namaz tile: letter, place on the arc, prayed or
// not, and which one comes next. `status` is prayerStatus(), or null.
export function prayerMarks(status, prayed, friday) {
  const letters = ["F", friday ? "J" : "D", "A", "M", "I"];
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
