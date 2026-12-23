// Zakat calculator. Type what you own once; it is kept on this phone only.
// The total at the top updates as you type, and a bar at the bottom keeps it
// in sight while you fill in the rest.
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import Animated from "react-native-reanimated";
import { rise } from "../motion";
import { LinearGradient } from "expo-linear-gradient";
import { useApp } from "../state/AppState";
import { setZakat } from "../state/logic";
import { CURRENCIES, KARATS, NISAB_G, RECIPIENTS, ZAKAT_DEFAULT, fmtMoney, parseAmount, zakatCalc } from "../zakat";
import { DISMISS } from "../keys";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { Ornament } from "../components/Pattern";
import ScreenHeader from "../components/ScreenHeader";
import { duasHeader } from "../data/photos";
import PressableScale from "../components/PressableScale";
import { CoinsIcon } from "../components/Icons";
import { t } from "../i18n";
import FitText from "../components/FitText";

function Seg({ options, value, onChange, colors }) {
  return (
    <View style={[styles.seg, { backgroundColor: colors.track }]}>
      {options.map(([key, label]) => {
        const on = key === value;
        return (
          <PressableScale key={key} onPress={() => onChange(key)} accessibilityLabel={label} accessibilityState={{ selected: on }} style={[styles.segBtn, on && { backgroundColor: colors.hero }]}>
            <FitText style={[styles.segText, { color: on ? "#F7F3E8" : colors.sub }]} numberOfLines={1}>{label}</FitText>
          </PressableScale>
        );
      })}
    </View>
  );
}

// A number box. It keeps what is being typed ("12." etc.) and saves the number.
function Field({ label, hint, value, onChange, prefix, suffix, colors }) {
  const [text, setText] = useState(value ? String(value) : "");
  useEffect(() => {
    if (parseAmount(text) !== value) setText(value ? String(value) : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <View style={styles.field}>
      <View style={styles.flex}>
        <Text style={[styles.fieldLabel, { color: colors.ink }]}>{label}</Text>
        {hint ? <Text style={[styles.fieldHint, { color: colors.sub }]}>{hint}</Text> : null}
      </View>
      <View style={[styles.inputWrap, { borderColor: text ? gold.base : colors.cardBorder, backgroundColor: colors.tile }]}>
        {prefix ? <Text style={[styles.affix, { color: colors.goldText }]}>{prefix}</Text> : null}
        <TextInput
          value={text}
          onChangeText={(t) => {
            const clean = t.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 14);
            setText(clean);
            onChange(parseAmount(clean));
          }}
          placeholder="0"
          placeholderTextColor={colors.sub + "99"}
          keyboardType="decimal-pad"
          inputMode="decimal"
          returnKeyType="done"
          accessibilityLabel={label}
          style={[styles.input, { color: colors.ink }]}
        />
        {suffix ? <Text style={[styles.affix, { color: colors.sub }]}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

function Section({ title, sub, children, colors, delay = 0, total }) {
  return (
    <Animated.View entering={rise(delay)} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <View style={styles.cardHead}>
        <View style={styles.flex}>
          <Text style={[styles.h, { color: colors.ink }]}>{title}</Text>
          {sub ? <Text style={[styles.small, { color: colors.sub }]}>{sub}</Text> : null}
        </View>
        {total ? <Text style={[styles.cardTotal, { color: colors.goldText }]}>{total}</Text> : null}
      </View>
      {children}
    </Animated.View>
  );
}

export default function ZakatScreen({ navigation }) {
  const { state, update, duas: colors, night } = useApp();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const z = state.zakat;
  const r = zakatCalc(z);
  const cur = z.currency;
  const money = (n) => fmtMoney(n, cur);
  const set = (patch) => update((s) => setZakat(s, patch));
  const unit = z.unit === "tola" ? t("tola") : "g";
  const per = z.unit === "tola" ? t("per tola") : t("per gram");
  const nisabWt = z.unit === "tola" ? `${(NISAB_G[z.nisab] / 11.6638).toFixed(1)} ${t("tola")}` : `${NISAB_G[z.nisab]} g`;
  const metal = z.nisab === "gold" ? t("gold") : t("silver");
  const anything = r.assets > 0 || z.debts > 0;
  // Advanced fields stay folded unless something is already filled in there.
  const [more, setMore] = useState(!!(z.business || z.investments || z.owed || z.other));

  let status;
  if (r.nisabNeedsPrice) status = t("Add today's {metal} price to check the nisab", { metal });
  else if (!anything) status = t("Nisab today: {amount} ({weight} of {metal})", { amount: money(r.nisab), weight: nisabWt, metal });
  else if (r.due) status = t("2.5% of {net} · above the nisab of {nisab}", { net: money(r.net), nisab: money(r.nisab) });
  else status = t("{net} is below the nisab of {nisab}: no zakat due", { net: money(r.net), nisab: money(r.nisab) });

  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <StatusBar style="light" />
      <Ornament color={colors.pattern} opacity={colors.patternOpacity} />
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 110, alignItems: "center" }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={DISMISS}
        automaticallyAdjustKeyboardInsets
      >
        <ScreenHeader title={t("Zakat")} sub={t("2.5% of savings held for a year")} arabic="زَكَاة" onBack={() => navigation.goBack()} color={colors.band} bg={colors.bg} id="zakat" photo={duasHeader(night)} />
        <View style={{ width: w, paddingHorizontal: 20, gap: 12, marginTop: 14 }}>
          <Animated.View entering={rise()} style={styles.heroWrap}>
            <LinearGradient colors={["#4A2A66", "#2E1A44", "#1B1030"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={["rgba(233,200,119,0.22)", "rgba(233,200,119,0)"]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 0.6 }} style={StyleSheet.absoluteFill} />
            <View style={styles.heroTop}>
              <View style={styles.heroIcon}><CoinsIcon color={gold.bright} size={20} /></View>
              <Text style={styles.heroOver}>{r.due ? t("Your zakat this year") : t("Zakat due")}</Text>
            </View>
            <FitText style={styles.heroBig} numberOfLines={1} minimumFontScale={0.4} accessibilityLiveRegion="polite">{money(r.zakat)}</FitText>
            <Text style={styles.heroSub}>{status}</Text>
            {r.nisab ? (
              <View style={styles.nisabBar} accessibilityLabel={t("{n} percent of the nisab", { n: Math.round(r.progress * 100) })}>
                <View style={[styles.nisabFill, { width: `${Math.round(r.progress * 100)}%` }]} />
              </View>
            ) : null}
            {anything ? (
              <View style={styles.heroStats}>
                <View style={styles.stat}><Text style={styles.statLabel}>{t("You own")}</Text><FitText style={styles.statValue} numberOfLines={1} minimumFontScale={0.5}>{money(r.assets)}</FitText></View>
                <View style={styles.statRule} />
                <View style={styles.stat}><Text style={styles.statLabel}>{t("Debts due")}</Text><FitText style={styles.statValue} numberOfLines={1} minimumFontScale={0.5}>{money(r.debts)}</FitText></View>
                <View style={styles.statRule} />
                <View style={styles.stat}><Text style={styles.statLabel}>{t("Zakatable")}</Text><FitText style={styles.statValue} numberOfLines={1} minimumFontScale={0.5}>{money(r.net)}</FitText></View>
              </View>
            ) : null}
            {r.missingPrice ? <Text style={styles.heroWarn}>{t("Add the gold or silver price below so your metal is counted.")}</Text> : null}
          </Animated.View>

          <Section title={`1 · ${t("What you have")}`} sub={t("Fill in only what you have; leave the rest empty.")} colors={colors} delay={1} total={r.cash + r.goldValue + r.silverValue ? money(r.cash + r.goldValue + r.silverValue) : null}>
            <Field colors={colors} label={t("Cash at home")} prefix={cur} value={z.cash} onChange={(v) => set({ cash: v })} />
            <Field colors={colors} label={t("Bank, UPI & wallets")} hint={t("Savings, current and fixed deposits")} prefix={cur} value={z.bank} onChange={(v) => set({ bank: v })} />
            <Field colors={colors} label={t("Gold")} hint={t("Total weight, jewellery too")} suffix={unit} value={z.goldWt} onChange={(v) => set({ goldWt: v })} />
            <Field colors={colors} label={t("Silver")} hint={t("Total weight")} suffix={unit} value={z.silverWt} onChange={(v) => set({ silverWt: v })} />
          </Section>

          <Section title={`2 · ${t("Today's price")}`} sub={t("Ask your jeweller, or check online")} colors={colors} delay={1}>
            <View style={styles.chips}>
              {CURRENCIES.map((c) => (
                <PressableScale key={c} onPress={() => set({ currency: c })} accessibilityLabel={`${t("Currency")} ${c}`} accessibilityState={{ selected: c === cur }}
                  style={[styles.chip, { borderColor: c === cur ? gold.base : colors.cardBorder, backgroundColor: c === cur ? colors.hero : "transparent" }]}>
                  <Text style={[styles.chipText, { color: c === cur ? "#F7F3E8" : colors.ink }]}>{c}</Text>
                </PressableScale>
              ))}
            </View>
            <Seg colors={colors} value={z.unit} onChange={(v) => set({ unit: v })} options={[["g", t("Grams")], ["tola", t("Tola")]]} />
            <Field colors={colors} label={t("Gold price (24K)")} hint={per} prefix={cur} value={z.goldPrice} onChange={(v) => set({ goldPrice: v })} />
            <Field colors={colors} label={t("Silver price")} hint={per} prefix={cur} value={z.silverPrice} onChange={(v) => set({ silverPrice: v })} />
          </Section>

          <Section title={`3 · ${t("What you owe")}`} sub={t("Only what you must pay now")} colors={colors} delay={2} total={z.debts ? `− ${money(z.debts)}` : null}>
            <Field colors={colors} label={t("Debts & bills due")} hint={t("Loan instalments, rent and bills due now")} prefix={cur} value={z.debts} onChange={(v) => set({ debts: v })} />
            <Text style={[styles.small, { color: colors.sub }]}>{t("Your home, car, clothes and things you use are not counted.")}</Text>
          </Section>

          {/* Business, shares, gold purity and the nisab rule: folded away until needed. */}
          <PressableScale onPress={() => setMore((x) => !x)} accessibilityState={{ expanded: more }}
            accessibilityLabel={more ? t("Fewer options") : t("More options")}
            style={[styles.moreBtn, { borderColor: colors.cardBorder, backgroundColor: colors.card }]}>
            <View style={styles.flex}>
              <Text style={[styles.h, { color: colors.ink }]}>{more ? t("Fewer options") : t("More options")}</Text>
              <Text style={[styles.small, { color: colors.sub }]}>{t("Business, shares, gold purity and nisab")}</Text>
            </View>
            <Text style={[styles.moreArrow, { color: colors.goldText }]}>{more ? "−" : "+"}</Text>
          </PressableScale>

          {more ? (
            <>
              <Section title={t("Gold purity & nisab")} colors={colors} delay={0}>
                <View style={styles.karatRow}>
                  <Text style={[styles.fieldHint, { color: colors.sub }]}>{t("Purity")}</Text>
                  {KARATS.map((k) => (
                    <PressableScale key={k} onPress={() => set({ karat: k })} accessibilityLabel={`${k}K`} accessibilityState={{ selected: z.karat === k }}
                      style={[styles.karat, { borderColor: z.karat === k ? gold.base : colors.cardBorder, backgroundColor: z.karat === k ? gold.bright : "transparent" }]}>
                      <Text style={[styles.chipText, { color: z.karat === k ? "#1D1031" : colors.ink }]}>{k}K</Text>
                    </PressableScale>
                  ))}
                </View>
                <Text style={[styles.label, { color: colors.ink }]}>{t("Nisab measured by")}</Text>
                <Seg colors={colors} value={z.nisab} onChange={(v) => set({ nisab: v })} options={[["silver", `${t("Silver")} · 612 g`], ["gold", `${t("Gold")} · 87.5 g`]]} />
                <Text style={[styles.small, { color: colors.sub }]}>
                  {t("Most scholars in South Asia advise silver when your wealth is a mix of cash, gold and other things: it is lower, so more people pay and the poor gain more.")}
                </Text>
              </Section>

              <Section title={t("Business & investments")} colors={colors} delay={0} total={r.trade ? money(r.trade) : null}>
                <Field colors={colors} label={t("Stock for sale")} hint={t("Goods in your shop, at selling price")} prefix={cur} value={z.business} onChange={(v) => set({ business: v })} />
                <Field colors={colors} label={t("Shares, funds & crypto")} hint={t("Today's market value")} prefix={cur} value={z.investments} onChange={(v) => set({ investments: v })} />
                <Field colors={colors} label={t("Money owed to you")} hint={t("Loans you expect to get back")} prefix={cur} value={z.owed} onChange={(v) => set({ owed: v })} />
                <Field colors={colors} label={t("Other")} hint={t("Property or plots bought to resell")} prefix={cur} value={z.other} onChange={(v) => set({ other: v })} />
              </Section>
            </>
          ) : null}

          <Section title={t("Who receives zakat")} sub={t("Surah At-Tawbah 9:60")} colors={colors} delay={4}>
            {RECIPIENTS.map((rc, i) => (
              <View key={rc} style={styles.recipient}>
                <View style={[styles.recNum, { borderColor: gold.base }]}><Text style={[styles.recNumText, { color: colors.goldText }]}>{i + 1}</Text></View>
                <Text style={[styles.recText, { color: colors.ink }]}>{t(rc)}</Text>
              </View>
            ))}
            <Text style={[styles.small, { color: colors.sub }]}>
              {t("Zakat is due once a full Islamic year has passed on wealth above the nisab. Many pay it in Ramadan. For a business, shared property or anything unusual, ask a scholar you trust.")}
            </Text>
          </Section>

          <PressableScale onPress={() => set({ ...ZAKAT_DEFAULT, currency: z.currency, unit: z.unit, nisab: z.nisab, goldPrice: z.goldPrice, silverPrice: z.silverPrice })} accessibilityLabel={t("Clear my amounts")}
            style={[styles.clear, { borderColor: colors.cardBorder }]}>
            <Text style={[styles.clearText, { color: colors.sub }]}>{t("Clear my amounts")}</Text>
          </PressableScale>
          <Text style={[styles.small, { color: colors.sub, textAlign: "center" }]}>{t("Saved on this phone only. Nothing is sent anywhere.")}</Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]} pointerEvents="none">
        <View style={styles.footerInner}>
          <FitText style={styles.footerLabel} numberOfLines={2} minimumFontScale={0.7}>{r.due ? t("Zakat to pay") : r.nisabNeedsPrice ? t("Add a price to check") : t("No zakat due yet")}</FitText>
          <FitText style={styles.footerValue} numberOfLines={1} minimumFontScale={0.5}>{money(r.zakat)}</FitText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  moreBtn: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  moreArrow: { fontFamily: fonts.display, fontSize: 28, lineHeight: 30 },
  flex: { flex: 1 },
  heroWrap: { borderRadius: 26, borderWidth: 1, borderColor: "rgba(233,200,119,0.65)", padding: 18, gap: 6, overflow: "hidden", shadowColor: "#1B1030", shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 8, backgroundColor: "#2E1A44" },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  heroIcon: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: "rgba(233,200,119,0.6)", alignItems: "center", justifyContent: "center" },
  heroOver: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1.1, textTransform: "uppercase", color: gold.soft, flexShrink: 1 },
  heroBig: { fontFamily: fonts.displaySemi, fontSize: 44, color: "#F7F3E8", marginTop: 4 },
  heroSub: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 19, color: "#DCCDE8" },
  heroWarn: { fontFamily: fonts.bodySemi, fontSize: 12.5, color: gold.bright, marginTop: 4 },
  nisabBar: { height: 4, borderRadius: 2, backgroundColor: "rgba(233,200,119,0.18)", overflow: "hidden", marginTop: 6 },
  nisabFill: { height: 4, borderRadius: 2, backgroundColor: gold.bright },
  heroStats: { flexDirection: "row", marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.12)" },
  stat: { minWidth: 46, flex: 1, alignItems: "center", paddingHorizontal: 4 },
  statRule: { width: 1, backgroundColor: "rgba(255,255,255,0.14)" },
  statLabel: { fontFamily: fonts.bodySemi, fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase", color: gold.soft },
  statValue: { fontFamily: fonts.bodyBold, fontSize: 14, color: "#F7F3E8", marginTop: 2 },
  card: { borderRadius: 22, borderWidth: 1, padding: 16, gap: 12 },
  cardHead: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardTotal: { fontFamily: fonts.bodyBold, fontSize: 14, marginTop: 4 },
  h: { fontFamily: fonts.display, fontSize: 22 },
  label: { fontFamily: fonts.bodySemi, fontSize: 13 },
  small: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18 },
  seg: { flexDirection: "row", borderRadius: 14, padding: 3, gap: 3 },
  segBtn: { flex: 1, minHeight: 36, paddingHorizontal: 6, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13, textAlign: "center" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: { minWidth: 44, height: 32, paddingHorizontal: 10, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 13, textAlign: "center" },
  field: { flexDirection: "row", alignItems: "center", gap: 12 },
  fieldLabel: { fontFamily: fonts.bodySemi, fontSize: 14 },
  fieldHint: { fontFamily: fonts.body, fontSize: 11.5, marginTop: 1 },
  inputWrap: { width: "43%", maxWidth: 160, height: 46, borderRadius: 14, borderWidth: 1.2, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, gap: 6 },
  input: { flex: 1, height: 46, fontFamily: fonts.bodyBold, fontSize: 16, textAlign: "right", padding: 0, minWidth: 0 },
  affix: { fontFamily: fonts.bodySemi, fontSize: 13 },
  karatRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  karat: { flex: 1, height: 32, borderRadius: 16, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  recipient: { flexDirection: "row", alignItems: "center", gap: 12 },
  recNum: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  recNumText: { fontFamily: fonts.bodyBold, fontSize: 12 },
  recText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 14 },
  clear: { height: 46, borderRadius: 23, borderWidth: 1, alignItems: "center", justifyContent: "center", marginTop: 4 },
  clearText: { fontFamily: fonts.bodySemi, fontSize: 14 },
  footer: { position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center", paddingHorizontal: 16 },
  footerInner: { width: "100%", maxWidth: 528, height: 58, borderRadius: 29, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 22, backgroundColor: "#1D1031", borderWidth: 1, borderColor: "rgba(233,200,119,0.7)", shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 10 },
  footerLabel: { fontFamily: fonts.bodySemi, fontSize: 12, letterSpacing: 0.8, textTransform: "uppercase", color: gold.soft },
  footerValue: { fontFamily: fonts.displaySemi, fontSize: 24, color: "#F7F3E8", flexGrow: 1, minWidth: 60, textAlign: "right", marginLeft: 12 },
});
