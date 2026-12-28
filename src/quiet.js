// Is the phone left alone right now? What is made ready ahead of time (the other tabs)
// waits for a quiet moment, so it never competes with a finger or with a page that opens.
let last = 0;
export const touched = () => { last = Date.now(); };
export const QUIET_MS = 900;
export const isQuiet = (now = Date.now()) => now - last >= QUIET_MS;
