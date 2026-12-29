// Long pages: the part you can see is drawn first, so the page opens at once,
// and what lies below the fold is added a moment later, once it has arrived.
import { startTransition, useContext, useEffect, useState } from "react";
import { AppState } from "react-native";
import { Door } from "./door";
import { RISE } from "./motion";

const EVERY = 60; // ms between two handfuls: the phone answers a finger in between

// How many items of a list to draw now: `first`, then all of them. With `step`, a handful
// at a time until `total`: all at once they held the phone just when someone wants to swipe back.
// A page made ready ahead of time has its first part (or, with none, all of it); the long rest
// waits until it is opened.
export function useShown(first, ms = RISE + 60, step = 0, total = 200) {
  const [n, setN] = useState(first);
  const door = useContext(Door);
  useEffect(() => {
    let id;
    const more = () => {
      startTransition(() => setN((x) => (step && x + step < total ? x + step : Infinity)));
      if (step) id = setTimeout(again, EVERY);
    };
    let left = step ? Math.ceil((total - first) / step) : 0;
    const again = () => { if (left-- > 0) more(); };
    const start = () => { id = setTimeout(more, ms); };
    const off = first && door && !door.open ? door.watch(start) : start();
    return () => { off?.(); clearTimeout(id); };
  }, [first, ms, step, total, door]);
  return n;
}

// What a page still has to write down when it is left. Done in the same moment, it redrew the
// tab behind just as that had to come into view: the little stop on the way back from the
// Quran. It waits until the page has gone; if the app itself is put away first, not at all.
export const GONE_MS = 300;
export function onceGone(run) {
  let done = false;
  const go = (now) => {
    if (done) return;
    done = true;
    clearTimeout(id);
    sub.remove();
    if (now) run();
    else startTransition(run);
  };
  const id = setTimeout(() => go(false), GONE_MS);
  const sub = AppState.addEventListener("change", () => go(true));
}
