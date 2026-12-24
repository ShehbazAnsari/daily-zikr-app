// Only for the browser preview. When a field gets the keyboard, an iPhone looks where
// the field is at that moment and slides the whole page so that it can be seen. A field
// that goes to the top by itself after that is slid out of sight. So such a field says
// here how to get to its place, and webTouch.js moves it there before the keyboard comes.
const lifts = new WeakMap();

export function liftBeforeKeys(node, lift) {
  if (!node || typeof node !== "object") return () => {};
  lifts.set(node, lift);
  return () => { lifts.delete(node); };
}
export function lift(node) {
  const go = lifts.get(node);
  go?.();
  return !!go;
}
