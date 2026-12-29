import React, { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { FlatList, Platform, ScrollView } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { Easing, runOnJS, useAnimatedScrollHandler, useSharedValue, withTiming } from "react-native-reanimated";

// Pull a panel down to close it, from anywhere on it, as in other apps. A list
// inside scrolls as usual; once it is at its top, pulling down moves the panel. A pull that
// starts above the list (handle, title, tabs, search) always moves the panel, wherever the
// list stands: "Go to" opens at the surah being read, and could not be pulled shut at all.
// Lists inside must be SheetScroll or SheetList, so the panel knows where they are.
const web = Platform.OS === "web";
const Pull = createContext(null);
export const CLOSE_AT = 90; // px: let go beyond this and it closes
export const FLICK = 650; // px a second: a quick flick closes it sooner

export const shouldClose = (moved, speed) => {
  "worklet";
  return moved > CLOSE_AT || (moved > 18 && speed > FLICK);
};
const BACK = { duration: 220, easing: Easing.out(Easing.cubic) };

export default function PullDown({ y, onClose, style, children }) {
  const scrollY = useSharedValue(0);
  const base = useSharedValue(-1); // where the finger was when the list reached its top
  const touched = useSharedValue(false); // a finger is on the list
  const held = useSharedValue(false); // this pull began on the list
  const list = useMemo(() => Gesture.Native()
    .onBegin(() => {
      touched.value = true;
    })
    .onFinalize(() => {
      touched.value = false;
    }), [touched]);
  const ctx = useMemo(() => ({ scrollY, list }), [scrollY, list]);
  const close = useRef(onClose);
  close.current = onClose;
  const node = useRef(null);

  const pan = useMemo(() => {
    const shut = () => close.current();
    return Gesture.Pan()
      .activeOffsetY(8)
      .failOffsetX([-16, 16])
      .simultaneousWithExternalGesture(list)
      .onStart(() => {
        base.value = -1;
        held.value = touched.value;
      })
      .onUpdate((e) => {
        if (held.value && scrollY.value > 1) {
          base.value = -1;
          y.value = 0;
          return;
        }
        if (base.value < 0) base.value = Math.max(0, e.translationY);
        y.value = Math.max(0, e.translationY - base.value);
      })
      .onEnd((e) => {
        if (!(held.value && scrollY.value > 1) && shouldClose(y.value, e.velocityY)) runOnJS(shut)();
        else y.value = withTiming(0, BACK);
      });
  }, [list, scrollY, base, held, touched, y]);

  // In a browser the page itself takes a finger that scrolls, so the touches
  // are read directly and claimed only when the list is at its top.
  useEffect(() => {
    const el = web ? node.current : null;
    if (!el || !el.addEventListener) return undefined;
    let g = null;
    const start = (e) => {
      if (e.touches.length !== 1) return (g = null);
      let box = e.target;
      while (box && box !== el && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
      const p = e.touches[0];
      g = { x: p.clientX, y: p.clientY, box: box === el ? null : box, on: false, off: false, path: [[e.timeStamp, p.clientY]] };
    };
    // The finger is pulling, not pressing: whatever is under it lets go, so a
    // pull that starts on a bead never picks that bead.
    const letGo = (target, finger) => {
      try {
        const off = new Event("touchcancel", { bubbles: true });
        off.touches = off.targetTouches = [];
        off.changedTouches = [finger];
        target.dispatchEvent(off);
      } catch {}
    };
    let quiet = 0;
    const click = (e) => {
      if (e.timeStamp > quiet) return;
      e.stopPropagation();
      e.preventDefault();
    };
    const move = (e) => {
      if (!g || g.off) return;
      const p = e.touches[0];
      const dy = p.clientY - g.y;
      if (!g.on) {
        const dx = Math.abs(p.clientX - g.x);
        if (dy < -3 || dx > Math.max(6, dy) || (g.box && g.box.scrollTop > 0) || !e.cancelable) {
          if (Math.abs(dy) > 3 || dx > 6) g.off = true;
          return;
        }
        if (dy < 3) return;
        g.on = true;
        letGo(e.target, p);
      }
      e.preventDefault();
      g.path.push([e.timeStamp, p.clientY]);
      if (g.path.length > 6) g.path.shift();
      y.value = Math.max(0, dy - 3);
    };
    const end = (e) => {
      if (!e.isTrusted && e.type === "touchcancel") return; // our own, from letGo
      if (g && g.on) {
        quiet = e.timeStamp + 500;
        const [t0, y0] = g.path[0];
        const [t1, y1] = g.path[g.path.length - 1];
        if (shouldClose(y1 - g.y, ((y1 - y0) / Math.max(1, t1 - t0)) * 1000)) close.current();
        else y.value = withTiming(0, BACK);
      }
      g = null;
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
      el.removeEventListener("click", click, true);
    };
  }, [y]);

  const body = <Animated.View ref={node} style={style}>{children}</Animated.View>;
  return <Pull.Provider value={ctx}>{web ? body : <GestureDetector gesture={pan}>{body}</GestureDetector>}</Pull.Provider>;
}

function useList() {
  const c = useContext(Pull);
  const spare = useSharedValue(0);
  const at = c ? c.scrollY : spare;
  const onScroll = useAnimatedScrollHandler((e) => {
    at.value = e.contentOffset.y;
  });
  useEffect(() => {
    at.value = 0; // a new list starts at its top
  }, [at]);
  return { c, onScroll };
}
// bounces off: at the top the pull belongs to the panel, not to the list.
const STILL = { bounces: false, overScrollMode: "never", scrollEventThrottle: 16 };

export function SheetScroll(props) {
  const { c, onScroll } = useList();
  if (web || !c) return <ScrollView {...props} />;
  return <GestureDetector gesture={c.list}><Animated.ScrollView {...props} {...STILL} onScroll={onScroll} /></GestureDetector>;
}
export function SheetList(props) {
  const { c, onScroll } = useList();
  if (web || !c) return <FlatList {...props} />;
  return <GestureDetector gesture={c.list}><Animated.FlatList {...props} {...STILL} onScroll={onScroll} /></GestureDetector>;
}
