import React from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Text from "./Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HeaderBand } from "./Pattern";
import PressableScale from "./PressableScale";
import { BackIcon } from "./Icons";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { isRTL, t } from "../i18n";
import FitText from "./FitText";

// Emerald header band with a title, its Arabic, and an optional back button.
export default function ScreenHeader({ title, arabic, sub, onBack, color, height = 128, photo, id, bg }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const h = height + insets.top;
  const small = width < 350;
  // A narrow phone with a long name: a little smaller, so the words stay clear of the curve.
  const tight = !!onBack && ((width < 380 && title.length > 12) || (width < 430 && title.length > 15));
  return (
    <View style={{ width, height: h }}>
      <HeaderBand width={width} height={h} color={color} photo={photo} bg={bg} />
      <View style={[styles.row, { paddingTop: insets.top + 12, maxWidth: 560, alignSelf: "center", width: "100%" }]}>
        {onBack ? (
          <PressableScale onPress={onBack} accessibilityLabel={t("Back")} style={styles.back}>
            <BackIcon color={gold.soft} />
          </PressableScale>
        ) : null}
        <View style={styles.flex}>
          <FitText style={[styles.title, isRTL() && styles.right, title.length > 12 && { fontSize: tight ? (title.length > 15 ? 18 : 20) : title.length > 15 ? 21 : 24 }]} accessibilityRole="header" numberOfLines={title.length > 12 ? 2 : 1} minimumFontScale={0.6}>{title}</FitText>
          {sub ? <FitText style={[styles.sub, isRTL() && styles.right, tight && { fontSize: 11 }]} numberOfLines={tight ? 2 : 3} minimumFontScale={0.62}>{sub}</FitText> : null}
        </View>
        {arabic ? <FitText style={[styles.arabic, (small || tight) && { fontSize: 18, lineHeight: 45, maxWidth: small ? "34%" : "36%" }]} numberOfLines={1} minimumFontScale={0.6}>{arabic}</FitText> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20 },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: "rgba(201,162,77,0.55)", alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.display, fontSize: 30, color: "#F7F3E8" },
  right: { textAlign: "right" }, // "Mumbai" too, under an Urdu name
  sub: { fontFamily: fonts.body, fontSize: 12.5, color: "#CFE0D8", marginTop: 1 },
  arabic: { fontFamily: fonts.quran, fontSize: 22, lineHeight: 55, color: "#F6DE9A", maxWidth: "45%", textShadowColor: "rgba(0,0,0,0.75)", textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
});
