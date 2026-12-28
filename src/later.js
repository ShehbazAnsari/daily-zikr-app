// Long pages: the part you can see is drawn first, so the page opens at once,
// and what lies below the fold is added a moment later, once it has arrived.
import { startTransition, useEffect, useState } from "react";
import { RISE } from "./motion";

const EVERY = 60; // ms between two handfuls: the phone answers a finger in between

// How many items of a list to draw now: `first`, then all of them. With `step`, a handful
// at a time until `total`: all at once they held the phone just when someone wants to swipe back.
export function useShown(first, ms = RISE + 60, step = 0, total = 200) {
  const [n, setN] = useState(first);
  useEffect(() => {
    let id;
    const more = () => {
      startTransition(() => setN((x) => (step && x + step < total ? x + step : Infinity)));
      if (step) id = setTimeout(again, EVERY);
    };
    let left = step ? Math.ceil((total - first) / step) : 0;
    const again = () => { if (left-- > 0) more(); };
    id = setTimeout(more, ms);
    return () => clearTimeout(id);
  }, [first, ms, step, total]);
  return n;
}
