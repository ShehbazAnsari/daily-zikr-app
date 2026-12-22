// Long pages: the part you can see is drawn first, so the page opens at once,
// and what lies below the fold is added a moment later, once it has arrived.
import { startTransition, useEffect, useState } from "react";
import { RISE } from "./motion";

// How many items of a list to draw now: `first`, then all of them.
export function useShown(first, ms = RISE + 60) {
  const [all, setAll] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => startTransition(() => setAll(true)), ms);
    return () => clearTimeout(id);
  }, [ms]);
  return all ? Infinity : first;
}
