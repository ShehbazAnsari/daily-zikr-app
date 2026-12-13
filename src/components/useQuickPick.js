import { useEffect, useRef, useState } from "react";

// A choice that lights up the moment it is tapped. The real change, which can
// redraw the whole app (a new language, night mode), waits one frame so the tap
// never feels slow.
export function nextFrame(fn) {
  const raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (cb) => setTimeout(cb, 16);
  raf(() => setTimeout(fn, 0));
}

export default function useQuickPick(value, commit) {
  const [shown, setShown] = useState(value);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
    setShown(value);
  }, [value]);
  const pick = (v) => {
    if (v === latest.current && v === shown) return;
    setShown(v);
    nextFrame(() => commit(v));
  };
  return [shown, pick];
}
