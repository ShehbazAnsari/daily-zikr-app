// A small popup in the middle of the screen: a gold-framed card that
// gently zooms in. For short notes (not for choices or long content).
import React from "react";
import { Modal, StyleSheet, View } from "react-native";
import Pressable from "./Press";
import Text from "./Text";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { fonts } from "../theme/fonts";
import { gold } from "../theme/colors";
import { t } from "../i18n";
import PressableScale from "./PressableScale";

export default function Popup({ visible, onClose, over, big, bigSub, title, body, arabic, button, link, onLink }) {
  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(180)} style={st.scrim}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t("Close")} />
        <Animated.View entering={ZoomIn.duration(260)} style={st.card} accessibilityViewIsModal>
          <LinearGradient colors={["#134A3D", "#0C2F35", "#161A3C"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={["rgba(233,200,119,0.25)", "rgba(233,200,119,0)"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 0.7 }} style={StyleSheet.absoluteFill} />
          <View style={st.frame} pointerEvents="none" />
          {arabic ? <Text style={st.ar}>{arabic}</Text> : null}
          {over ? <Text style={st.over}>{over}</Text> : null}
          {big != null ? (
            <Text style={st.big}>{big}{bigSub ? <Text style={st.bigSub}> {bigSub}</Text> : null}</Text>
          ) : null}
          {title ? <Text style={st.title}>{title}</Text> : null}
          {body ? <Text style={st.body}>{body}</Text> : null}
          <PressableScale onPress={onClose} accessibilityLabel={button || t("OK")} style={st.btn}>
            <Text style={st.btnText}>{button || t("OK")}</Text>
          </PressableScale>
          {link ? (
            <PressableScale onPress={onLink} accessibilityLabel={link} style={st.link}>
              <Text style={st.linkText}>{link} ›</Text>
            </PressableScale>
          ) : null}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const st = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: "rgba(8,10,20,0.55)", alignItems: "center", justifyContent: "center", padding: 32 },
  card: { width: "100%", maxWidth: 320, borderRadius: 28, overflow: "hidden", paddingHorizontal: 22, paddingTop: 20, paddingBottom: 18, alignItems: "center", borderWidth: 1, borderColor: "rgba(233,200,119,0.75)", shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 12 },
  frame: { position: "absolute", top: 6, left: 6, right: 6, bottom: 6, borderRadius: 22, borderWidth: 1, borderColor: "rgba(233,200,119,0.28)" },
  ar: { fontFamily: fonts.quran, fontSize: 26, lineHeight: 65, color: gold.bright },
  over: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: gold.soft },
  big: { fontFamily: fonts.bodyBold, fontSize: 46, color: "#F7F3E8", marginTop: 2 },
  bigSub: { fontFamily: fonts.display, fontSize: 20, color: gold.bright },
  title: { fontFamily: fonts.display, fontSize: 21, color: "#F7F3E8", textAlign: "center", marginTop: 2 },
  body: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: "#CFE0D8", textAlign: "center", marginTop: 8 },
  btn: { alignSelf: "stretch", height: 46, borderRadius: 16, backgroundColor: gold.bright, alignItems: "center", justifyContent: "center", marginTop: 16 },
  link: { marginTop: 10, paddingVertical: 4 },
  linkText: { fontFamily: fonts.bodySemi, fontSize: 13.5, color: gold.soft },
  btnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: "#0B2230", textAlign: "center" },
});
