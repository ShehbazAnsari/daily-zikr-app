import { useCallback } from "react";
import * as Haptics from "expo-haptics";
import { Gesture } from "react-native-gesture-handler";
import { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";

export const TURN_MS = 460;

// The page turn shared by the surah reader and the full Quran: drag right to
// turn forward (a right-to-left book), tap the left third for the next page
// and the right third for the one before, pinch to zoom. `pos` drives the
// curl of each CurlPage; `setCur` is told the page once a turn has settled.
export function usePageTurn({ total, initial, setCur, pageW, pageH, onMiddleTap }) {
  const pos = useSharedValue(initial);
  const start = useSharedValue(initial);
  const zoom = useSharedValue(1);
  const panX = useSharedValue(0);
  const panY = useSharedValue(0);
  const panStartX = useSharedValue(0);
  const panStartY = useSharedValue(0);
  const zoomStart = useSharedValue(1);

  const settle = useCallback((i) => setCur(i), [setCur]);
  const tick = useCallback(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}), []);
  const middle = useCallback(() => onMiddleTap && onMiddleTap(), [onMiddleTap]);

  const goTo = useCallback(
    (i) => {
      const target = Math.max(0, Math.min(total - 1, i));
      if (Math.abs(target - pos.value) > 1.01) {
        pos.value = target; // a jump of several pages: no curl
        setCur(target);
        return;
      }
      pos.value = withTiming(target, { duration: TURN_MS }, (done) => done && runOnJS(settle)(target));
      tick();
    },
    [total, pos, settle, setCur, tick]
  );

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-24, 24])
    .onBegin(() => {
      start.value = pos.value;
      panStartX.value = panX.value;
      panStartY.value = panY.value;
    })
    .onUpdate((e) => {
      if (zoom.value > 1.01) {
        // Zoomed in: move the page around instead of turning it.
        const maxX = (pageW * (zoom.value - 1)) / 2;
        const maxY = (pageH * (zoom.value - 1)) / 2;
        panX.value = Math.max(-maxX, Math.min(maxX, panStartX.value + e.translationX));
        panY.value = Math.max(-maxY, Math.min(maxY, panStartY.value + e.translationY));
        return;
      }
      let p = start.value + e.translationX / pageW;
      const min = Math.max(0, Math.round(start.value) - 1);
      const max = Math.min(total - 1, Math.round(start.value) + 1);
      if (p < min) p = min - (min - p) * 0.15;
      if (p > max) p = max + (p - max) * 0.15;
      pos.value = p;
    })
    .onEnd((e) => {
      if (zoom.value > 1.01) return;
      const base = Math.round(start.value);
      let target = base;
      const moved = pos.value - base;
      if (moved > 0.3 || e.velocityX > 700) target = base + 1;
      else if (moved < -0.3 || e.velocityX < -700) target = base - 1;
      target = Math.max(0, Math.min(total - 1, target));
      pos.value = withSpring(target, { damping: 22, stiffness: 180, overshootClamping: true }, (done) => {
        if (done) runOnJS(settle)(target);
      });
      if (target !== base) runOnJS(tick)();
    });

  // Fires at once (no waiting for a double tap), and never after a swipe.
  const tapTurn = Gesture.Tap()
    .maxDistance(10)
    .onEnd((e) => {
      if (zoom.value > 1.01) return;
      if (e.x < pageW * 0.33) runOnJS(goTo)(Math.round(pos.value) + 1);
      else if (e.x > pageW * 0.67) runOnJS(goTo)(Math.round(pos.value) - 1);
      else runOnJS(middle)();
    });

  // Two fingers to zoom in on the text; let go near 1x to snap back.
  const pinch = Gesture.Pinch()
    .onBegin(() => {
      zoomStart.value = zoom.value;
    })
    .onUpdate((e) => {
      zoom.value = Math.max(1, Math.min(3, zoomStart.value * e.scale));
    })
    .onEnd(() => {
      if (zoom.value < 1.15) {
        zoom.value = withTiming(1, { duration: 200 });
        panX.value = withTiming(0, { duration: 200 });
        panY.value = withTiming(0, { duration: 200 });
      }
    });

  const gestures = Gesture.Simultaneous(pinch, Gesture.Exclusive(pan, tapTurn));
  const zoomStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: panX.value }, { translateY: panY.value }, { scale: zoom.value }],
  }));

  return { pos, goTo, gestures, zoomStyle };
}

export { pageWindow } from "../pageWindow";
