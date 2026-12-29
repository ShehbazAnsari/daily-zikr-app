// The order in which the phone holds the pages. The library lists the open pages first and the
// ones made ready after them, so every opening moved all the waiting pages to another place: on
// Android each of them was taken out and put back as if it were being closed. Here a page keeps
// its place from the day it is made; only what is open or waiting changes.
export function keepOrder(before, open, waiting) {
  const all = new Map([...open, ...waiting].map((r) => [r.key, r]));
  const keys = before.filter((k) => all.has(k));
  all.forEach((_, k) => { if (!keys.includes(k)) keys.push(k); });
  // An open page lies over the ones opened before it. (openable() sees to it that this never moves one.)
  let last = -1;
  open.forEach(({ key }) => {
    let i = keys.indexOf(key);
    if (i < last) { keys.splice(i, 1); keys.push(key); i = keys.length - 1; }
    last = i;
  });
  return keys.map((k) => all.get(k));
}

let order = []; // the keys, as they are on the phone now
export const setOrder = (list) => { order = list.map((r) => r.key); };
export const getOrder = () => order;
// May this waiting page be laid over the one that is open now? Only if it lies after it.
export const openable = (key, over) => order.indexOf(key) > order.indexOf(over);
