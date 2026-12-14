// Runs fn once the screen has settled: after the next frames are drawn and a
// short pause, so heavy work never competes with an opening animation.
// React Native 0.88 removed InteractionManager (it now throws on native), so
// this small helper takes its place. Returns { cancel }.
export function afterSettle(fn, delay = 250) {
  let done = false;
  let id = null;
  const raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (cb) => setTimeout(cb, 16);
  const caf = typeof cancelAnimationFrame === "function" ? cancelAnimationFrame : clearTimeout;
  const frame = raf(() => {
    id = setTimeout(() => {
      if (!done) {
        done = true;
        fn();
      }
    }, delay);
  });
  return {
    cancel() {
      done = true;
      caf(frame);
      if (id) clearTimeout(id);
    },
  };
}
