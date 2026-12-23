// Counting by touch, for the tasbeeh. A button normally counts when the finger
// lifts, and forgets the tap if the finger slid or if a second thumb came down
// before the first one lifted. Quick tasbeeh does both all the time. So here each
// finger counts once, the moment it lands.
//
// `down` returns the fingers that have just landed. The same landing may be
// reported twice (by the circle and by the screen behind it), so ids are kept
// until the finger lifts. `press` is the ordinary button press: it still counts
// for a mouse, a keyboard or a screen reader, which send no touch.
export const AFTER_TOUCH_MS = 700;

export function makeFingers(now = Date.now) {
  const held = new Set();
  let last = -Infinity;
  const list = (t) => Array.from(t || []);
  return {
    down(e) {
      // A lift we never heard of (a call came in, the app was left) must not block an id for ever.
      if (e.touches) {
        const there = new Set(list(e.touches).map((t) => t.identifier));
        [...held].forEach((id) => there.has(id) || held.delete(id));
      }
      const fresh = list(e.changedTouches).filter((t) => !held.has(t.identifier));
      fresh.forEach((t) => held.add(t.identifier));
      last = now();
      return fresh;
    },
    up(e) {
      list(e.changedTouches).forEach((t) => held.delete(t.identifier));
      last = now();
    },
    press: () => held.size === 0 && now() - last > AFTER_TOUCH_MS,
  };
}
