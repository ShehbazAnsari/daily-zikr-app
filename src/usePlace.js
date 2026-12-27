import { useCallback, useState } from "react";
import * as Location from "expo-location";
import { useApp } from "./state/AppState";
import { setPrayerPlace } from "./state/logic";
import { regionDefaults, whereIs } from "./data/cities";
import { findMe } from "./findMe";
import { t } from "./i18n";

// Setting the city for prayer times: from the phone's location, or one picked from the
// list. Used by the Namaz page and by the card of the first launch.
export default function usePlace() {
  const { update } = useApp();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  // True when the place was found and saved.
  const locate = useCallback(async () => {
    setMsg("");
    setBusy(true);
    try {
      const me = await findMe(Location);
      if (me.why) {
        setMsg(me.why === "denied" ? t("Location is off for this app. Pick your city instead.") : me.why === "off" ? t("Location is switched off on this phone. Turn it on and try again.") : t("Couldn't get your location. Pick your city instead."));
        return false;
      }
      const { lat, lon } = me;
      // Name the place and find its country from the nearest listed city.
      // Done on the phone, so the location is never sent anywhere.
      const { near, country, area } = whereIs(lat, lon);
      const name = near ? t("Near {city}", { city: near.name }) : t("My location");
      update((s) => setPrayerPlace(s, lat, lon, name, regionDefaults(country, area), { country }));
      return true;
    } catch {
      setMsg(t("Couldn't get your location. Pick your city instead."));
      return false;
    } finally {
      setBusy(false);
    }
  }, [update]);

  const pick = useCallback((c) => {
    update((s) => setPrayerPlace(s, c.lat, c.lon, c.name, regionDefaults(c.country, c.area), { country: c.country, tz: c.tz }));
    setMsg("");
  }, [update]);

  return { busy, msg, locate, pick };
}
