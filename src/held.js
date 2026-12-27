// Pictures kept ready in memory on a phone. A picture is otherwise opened from its file each
// time its view comes up, so it shows a moment after the page: the beads came in after the
// thread. One that is held is there with the first frame. Browser: see warm.js.
import { useMemo } from "react";
import { Platform } from "react-native";
import { Image } from "expo-image";

const kept = new Map();
const WEB = Platform.OS === "web";
export const FLOWERS = require("../assets/ui/flowers.webp");
export const GLOW = require("../assets/ui/glow.webp");

export async function hold(sources) {
  if (WEB) return;
  for (const s of sources) {
    if (!s || kept.has(s)) continue;
    kept.set(s, null);
    try {
      kept.set(s, await Image.loadAsync(s));
    } catch {
      kept.delete(s); // it will load the usual way
    }
  }
}
export const held = (s) => kept.get(s) || s;
// The same one for as long as a view shows it, so a picture never blinks when it arrives here.
export const useHeld = (s) => useMemo(() => held(s), [s]);
