// Where the phone is, found on the first try. Asking Android once is not
// enough: just after "Allow", a phone that has not looked for a while (older
// ones above all) answers "no location" and only then starts looking. So this
// keeps asking, listens at the same time, and takes the first good answer.
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const good = (p) => !!(p && p.coords && Number.isFinite(p.coords.latitude) && Number.isFinite(p.coords.longitude));
const at = (p) => ({ lat: p.coords.latitude, lon: p.coords.longitude });

// Gives { lat, lon } or { why: "denied" | "off" | "none" }.
export async function findMe(Location, { timeout = 30000, gap = 1200, fresh = 10 * 60 * 1000 } = {}) {
  let perm = await Location.getForegroundPermissionsAsync().catch(() => null);
  if (!perm || perm.status !== "granted") perm = await Location.requestForegroundPermissionsAsync();
  if (perm.status !== "granted") return { why: "denied" };

  const isOn = () => (Location.hasServicesEnabledAsync ? Location.hasServicesEnabledAsync().catch(() => true) : Promise.resolve(true));
  if (!(await isOn())) {
    // Android can offer its own "turn on location" box; other phones cannot.
    await Location.enableNetworkProviderAsync?.().catch(() => {});
    if (!(await isOn())) return { why: "off" };
  }

  // Prayer times change by seconds over a few kilometres: a recent, rough spot is right.
  const last = (maxAge, requiredAccuracy) => (Location.getLastKnownPositionAsync ? Location.getLastKnownPositionAsync({ maxAge, requiredAccuracy }).catch(() => null) : Promise.resolve(null));
  const recent = await last(fresh, 5000);
  if (good(recent)) return at(recent);

  const A = Location.Accuracy;
  let over = false;
  let sub = null;
  const found = await new Promise((resolve) => {
    const take = (p) => {
      if (over || !good(p)) return;
      over = true;
      resolve(at(p));
    };
    const stop = setTimeout(() => {
      over = true;
      resolve(null);
    }, timeout);
    const finish = (p) => {
      take(p);
      if (over) clearTimeout(stop);
    };
    Promise.resolve(Location.watchPositionAsync?.({ accuracy: A.Balanced, timeInterval: 1000, distanceInterval: 0, mayShowUserSettingsDialog: false }, finish))
      .then((s) => {
        if (over) s?.remove?.();
        else sub = s;
      })
      .catch(() => {});
    (async () => {
      for (let i = 0; !over; i++) {
        const accuracy = [A.Balanced, A.Low, A.High][i % 3];
        // A request can also hang: after 10 seconds the next one goes out.
        const p = await Promise.race([Location.getCurrentPositionAsync({ accuracy, mayShowUserSettingsDialog: false }).catch(() => null), pause(10000)]);
        finish(p);
        if (!over) await pause(gap);
      }
    })();
  });
  sub?.remove?.();
  if (found) return found;
  const older = await last(24 * 60 * 60 * 1000, 20000);
  return good(older) ? at(older) : { why: "none" };
}
