// A page can be made before anyone asks for it (see components/Ready.js). Until it is opened its
// door is shut: it must not colour the status bar, count reading time or draw what lies below the
// fold. A page opened the usual way, a tab or a sheet has no door, or one that stands open.
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { StatusBar } from "expo-status-bar";

export function makeDoor(open) {
  const waiting = new Set();
  return {
    open,
    watch: (f) => { waiting.add(f); return () => waiting.delete(f); },
    go() {
      if (this.open) return;
      this.open = true;
      const all = [...waiting];
      waiting.clear();
      all.forEach((f) => f());
    },
  };
}
export const Door = createContext(null);

// Runs `run` once the page is open (at once if it already is); what it returns tidies up.
export function useOnOpen(run) {
  const door = useContext(Door);
  const latest = useRef(run);
  latest.current = run;
  useEffect(() => {
    let end;
    const go = () => { end = latest.current(); };
    let off;
    if (!door || door.open) go();
    else off = door.watch(go);
    return () => { off?.(); end?.(); };
  }, [door]);
}
export function useOpened() {
  const door = useContext(Door);
  const [on, setOn] = useState(!door || door.open);
  useOnOpen(() => { setOn(true); });
  return on;
}
// The status bar of a page: the last one drawn wins, so a page not opened yet has none.
export const Bar = (props) => (useOpened() ? <StatusBar {...props} /> : null);
