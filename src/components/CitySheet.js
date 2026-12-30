import React, { memo, useCallback, useMemo, useState } from "react";
import { StyleSheet, TextInput, View, useWindowDimensions } from "react-native";
import Pressable from "./Press";
import Text from "./Text";
import Sheet, { SheetScroll } from "./Sheet";
import PressableScale from "./PressableScale";
import { PinIcon } from "./Icons";
import { searchCities } from "../data/cities";
import { useShown } from "../later";
import { DISMISS } from "../keys";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";

// The list of cities. With `onLocate`, the phone's location is offered above it.
export default function CitySheet({ visible, tone = "duas", place, busy, onClose, onPick, onLocate }) {
  const { height } = useWindowDimensions();
  const [query, setQuery] = useState("");
  const choose = useCallback((c) => {
    setQuery("");
    onPick(c);
  }, [onPick]);
  return (
    <Sheet tone={tone} visible={visible} onClose={onClose} title={t("Pick your city")} subtitle={t("Times are shown on the city's own clock")}>
      {onLocate ? (
        <PressableScale onPress={onLocate} disabled={busy} style={styles.primary} accessibilityLabel={t("Use my location")}>
          <PinIcon color="#0B2230" />
          <Text style={styles.primaryText}>{t("Use my location")}</Text>
        </PressableScale>
      ) : null}
      <View style={styles.searchWrap}>
        <TextInput value={query} onChangeText={(x) => setQuery(x.slice(0, 40))} placeholder={t("Search your city")} placeholderTextColor="#C5BBD0"
          style={styles.search} autoCorrect={false} maxLength={40} accessibilityLabel={t("Search your city")} />
      </View>
      {/* A fixed height: the sheet must not jump while the list gets shorter as you type. */}
      <SheetScroll style={{ height: Math.min(340, Math.round(height * 0.42)), flexGrow: 0 }} contentContainerStyle={styles.cityGrid} keyboardShouldPersistTaps="handled" keyboardDismissMode={DISMISS}>
        <CityList query={query} place={place} onPick={choose} />
      </SheetScroll>
    </Sheet>
  );
}

// The cities, the first screenful at once and the rest a moment later: with all of them
// at once the sheet opened late.
const CityList = memo(function CityList({ query, place, onPick }) {
  const room = useShown(24, 320);
  const found = useMemo(() => searchCities(query), [query]);
  if (!found.length) return <Text style={styles.empty}>{t("Not in the list? Close this and tap “Use my location”.")}</Text>;
  return found.slice(0, room).map((c) => (
    <Pressable key={c.name} accessibilityRole="button" onPress={() => onPick(c)} style={({ pressed }) => [styles.city, place === c.name && styles.cityOn, pressed && { opacity: 0.6 }]}>
      <Text style={[styles.cityText, place === c.name && { color: "#0B2230" }]}>{c.name}</Text>
    </Pressable>
  ));
});

const styles = StyleSheet.create({
  primary: { height: 50, borderRadius: 16, backgroundColor: gold.base, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 12 },
  primaryText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230" },
  searchWrap: { flexShrink: 0, marginBottom: 10 },
  search: { height: 46, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.45)", paddingHorizontal: 14, color: "#F7F3E8", fontFamily: fonts.bodyMedium, fontSize: 16, backgroundColor: "rgba(255,255,255,0.06)" },
  empty: { fontFamily: fonts.body, fontSize: 13, color: "#D6CADF", paddingVertical: 8 },
  cityGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, paddingBottom: 6 },
  city: { paddingHorizontal: 14, height: 42, borderRadius: 14, borderWidth: 1, borderColor: "rgba(201,162,77,0.4)", backgroundColor: "rgba(255,255,255,0.05)", justifyContent: "center" },
  cityOn: { backgroundColor: gold.bright, borderColor: gold.bright },
  cityText: { fontFamily: fonts.bodySemi, fontSize: 13.5, color: "#F7F3E8" },
});
