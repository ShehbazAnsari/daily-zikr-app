// Opens the weekly report from anywhere: the streak on Home, or a tap on the
// Sunday notification (which can also be what started the app).
let listener = null;
let waiting = false;
export function openWeek() {
  if (listener) listener();
  else waiting = true;
}
export function onOpenWeek(fn) {
  listener = fn;
  if (waiting) {
    waiting = false;
    fn();
  }
  return () => {
    if (listener === fn) listener = null;
  };
}
