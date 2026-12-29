// The order in which the phone holds the pages: a page keeps its place from the day it is made,
// open or waiting. Moving it would take it off the screen and put it back.
export function keepOrder(before, ...lists) {
  const all = new Map(lists.flat().map((r) => [r.key, r]));
  const keys = before.filter((k) => all.has(k));
  all.forEach((_, k) => { if (!keys.includes(k)) keys.push(k); });
  return keys.map((k) => all.get(k));
}
