import React, { useEffect, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import Pressable from "./Press";
import Text from "./Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { Easing, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { StarMark } from "./Icons";
import { t } from "../i18n";
import PullDown, { shouldClose } from "./PullDown";

export { SheetList, SheetScroll } from "./PullDown";

// Each part of the app has its own sheet colours.
const TONES = {
  quran: { bg: ["#17473C", "#0F3329", "#0A241D"], sub: "#B7CFC6", border: "#C9A24D" },
  mushaf: { bg: ["#5A1420", "#3A0B14", "#22060B"], sub: "#E8D6B0", border: "#C9A24D" },
  tasbeeh: { bg: ["#232C5E", "#161D44", "#0D122E"], sub: "#C3C0E0", border: "#C9A24D" },
  duas: { bg: ["#43275E", "#2E1B45", "#1D1031"], sub: "#CDBEDC", border: "#C9A24D" },
  restDay: { bg: ["#FFF9F6", "#FDEBE8", "#F8D9D8"], sub: "#6B434A", border: "#E3B98C", ink: "#4E2A31", handle: "#D9A9A6", rule: "#EFCFCE" },
  restNight: { bg: ["#5E2A3A", "#3A1824", "#2A1019"], sub: "#E9CACC", border: "#C9A24D", ink: "#FFF3EC" },
  mothers: { bg: ["#6A3D4B", "#4A2935", "#311A23"], sub: "#EBC9CF", border: "#E0B3BB" },
};

// Smooth, calm motion: a quick ease-out to open, a softer ease-in to close,
// no bounce.
const OPEN = { duration: 280, easing: Easing.bezier(0.22, 1, 0.36, 1) };
const CLOSE = { duration: 190, easing: Easing.bezier(0.4, 0, 1, 1) };

// A bottom sheet that slides up, and closes when you pull it down (from
// anywhere on it), tap outside it, or press back. Lists inside are SheetScroll
// or SheetList.
export default function Sheet({ visible, onClose, title, subtitle, children, maxHeight = 0.86, tone = "quran", icon }) {
  const tn = TONES[tone] || TONES.quran;
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const y = useSharedValue(height);
  const fade = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      y.value = height;
      y.value = withTiming(0, OPEN);
      fade.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) });
    } else if (mounted) {
      fade.value = withTiming(0, CLOSE);
      y.value = withTiming(height, CLOSE, (done) => done && runOnJS(setMounted)(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // With a mouse (web), the panel is dragged by its top; fingers can pull it
  // from anywhere (see PullDown).
  const drag = Gesture.Pan()
    .enabled(Platform.OS === "web")
    .activeOffsetY(6)
    .onUpdate((e) => {
      y.value = Math.max(0, e.translationY);
    })
    .onEnd((e) => {
      if (shouldClose(e.translationY, e.velocityY)) runOnJS(onClose)();
      else y.value = withTiming(0, { duration: 220, easing: Easing.out(Easing.cubic) });
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
    opacity: interpolate(y.value, [0, height * 0.6], [1, 0.85], "clamp"),
  }));
  const contentStyle = useAnimatedStyle(() => ({ opacity: fade.value, transform: [{ translateY: (1 - fade.value) * 10 }] }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: fade.value }));

  if (!mounted) return null;
  const head = (
    <View style={styles.head} accessibilityHint={t("Drag down to close")}>
      <View style={[styles.handle, tn.handle && { backgroundColor: tn.handle, opacity: 1 }]} />
      <View style={styles.titleRow}>
        {icon || <StarMark size={26} color={gold.bright} />}
        <View style={styles.flex}>
          <Text style={[styles.title, tn.ink && { color: tn.ink }]}>{title}</Text>
          {subtitle ? <Text style={[styles.subtitle, { color: tn.sub }]}>{subtitle}</Text> : null}
        </View>
      </View>
      <View style={[styles.rule, tn.rule && { backgroundColor: tn.rule }]} />
    </View>
  );
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <GestureHandlerRootView style={styles.flex}>
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
            <Pressable accessibilityRole="button" accessibilityLabel={t("Close")} style={StyleSheet.absoluteFill} onPress={onClose} />
          </Animated.View>
          <View style={styles.bottom} pointerEvents="box-none">
            <PullDown y={y} onClose={onClose} style={[styles.sheet, { maxHeight: height * maxHeight, paddingBottom: insets.bottom + 14, borderColor: tn.border }, sheetStyle]}>
              <LinearGradient colors={tn.bg} style={StyleSheet.absoluteFill} />
              {Platform.OS === "web" ? <GestureDetector gesture={drag}>{head}</GestureDetector> : head}
              <Animated.View style={[styles.content, contentStyle]}>{children}</Animated.View>
            </PullDown>
          </View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { backgroundColor: "rgba(3,10,16,0.66)" },
  bottom: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    width: "100%",
    maxWidth: 620,
    alignSelf: "center",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderColor: gold.base,
    overflow: "hidden",
    paddingHorizontal: 18,
  },
  content: { flexShrink: 1 },
  head: { paddingTop: 10, paddingBottom: 6 },
  handle: { width: 52, height: 5, borderRadius: 3, backgroundColor: gold.soft, opacity: 0.7, alignSelf: "center", marginBottom: 14 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { fontFamily: fonts.display, fontSize: 26, color: "#F7F3E8" },
  subtitle: { fontFamily: fonts.body, fontSize: 12.5, color: "#B9CBD3", marginTop: 1 },
  rule: { height: 1, backgroundColor: "rgba(201,162,77,0.35)", marginTop: 12, marginBottom: 10 },
});
