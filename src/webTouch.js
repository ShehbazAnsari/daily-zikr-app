// Only for the browser preview. A browser treats a long or quick double press as
// "select this word" or "zoom in"; the app on a phone never does. Switch both off,
// except where the user really types.
//
// And an iPhone's browser sometimes swallows the click after a tap, when the page
// was still changing under the finger: the button looks dead and works on the
// second try. The app on a phone has no such thing. So if a clean tap brings no
// click, it is sent here; a real one that comes late after that is dropped.
import { Platform } from "react-native";
import { lift } from "./lift";

export const WEB_TOUCH_CSS = `
*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
input,textarea,[contenteditable=true]{-webkit-user-select:text;user-select:text}
input:focus,textarea:focus{outline:none!important}
html{touch-action:manipulation}`;

if (Platform.OS === "web" && typeof document !== "undefined" && !document.getElementById("zahra-touch")) {
  const el = document.createElement("style");
  el.id = "zahra-touch";
  el.textContent = WEB_TOUCH_CSS;
  document.head.appendChild(el);
}

export const CLICK_WAIT_MS = 90;
export function mendTaps(doc, win) {
  let tap = null;
  let scrolled = -1e9;
  let sent = null;
  const now = () => win.performance.now();
  const opts = { capture: true, passive: true };
  doc.addEventListener("scroll", () => { scrolled = now(); if (tap) tap.off = true; }, opts);
  doc.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    // A touch that only stops a moving page is not a tap.
    tap = { x: t.clientX, y: t.clientY, at: now(), off: e.touches.length > 1 || now() - scrolled < 150 };
  }, opts);
  doc.addEventListener("touchmove", (e) => {
    const t = e.touches[0];
    if (tap && Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 10) tap.off = true;
  }, opts);
  doc.addEventListener("touchcancel", () => { tap = null; }, opts);
  doc.addEventListener("touchend", (e) => {
    const mine = tap;
    const el = e.target;
    tap = null;
    if (!mine || mine.off || e.defaultPrevented || now() - mine.at > 600 || !el || !el.closest) return;
    const field = el.closest("input,textarea");
    if (field) {
      // The keyboard opens on the first tap: an iPhone allows it only right here, in the touch.
      if (doc.activeElement !== field && !field.disabled && !field.readOnly) {
        // The page has moved under the finger: this tap must not also press what is there now.
        if (lift(field)) e.preventDefault();
        field.focus();
      }
      return;
    }
    let came = false;
    const heard = () => { came = true; };
    win.addEventListener("click", heard, true);
    win.setTimeout(() => {
      win.removeEventListener("click", heard, true);
      if (came || !el.isConnected) return;
      sent = { x: mine.x, y: mine.y, at: now() };
      el.dispatchEvent(new win.MouseEvent("click", { bubbles: true, cancelable: true, view: win, clientX: mine.x, clientY: mine.y, detail: 1 }));
    }, CLICK_WAIT_MS);
  }, { capture: true, passive: false });
  win.addEventListener("click", (e) => {
    if (!sent || !e.isTrusted || now() - sent.at > 600 || Math.hypot(e.clientX - sent.x, e.clientY - sent.y) > 12) return;
    sent = null;
    e.stopImmediatePropagation();
    e.preventDefault();
  }, true);
}
if (Platform.OS === "web" && typeof window !== "undefined" && "ontouchstart" in window && !window.__zahraTaps) {
  window.__zahraTaps = true;
  mendTaps(document, window);
}
