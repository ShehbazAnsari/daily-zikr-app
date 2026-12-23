// Finishes what expo-widgets leaves open on Android. Runs at prebuild, after it
// (so it stands BEFORE expo-widgets in app.json: the last one listed runs first).
//  - the widgets' pictures, kept from the shrinker, and a picture for the widget list
//  - a widget wakes every half hour, so the date, the day/night look and the week
//    move on by themselves when the app is not opened
//  - three small changes in expo-widgets itself: a tap can open the app at a place,
//    the layout knows its size, and a font family is used
// Every change must find its place: if expo-widgets changes, the build stops here with
// a clear message instead of making widgets that do nothing.
const fs = require("fs");
const path = require("path");
const { withDangerousMod } = require("expo/config-plugins");

const WAKE_MS = 30 * 60 * 1000; // the shortest Android allows
const PREVIEWS = { today_widget: "zahra_w_list_namaz", quran_widget: "zahra_w_list_quran", mothers_widget: "zahra_w_list_mothers" };

const PATCHES = [
  ["ExpoWidgetsPeekWidget.kt", [[
    "val environment = getWidgetEnvironment(appContext)\n",
    'val environment = getWidgetEnvironment(appContext) + mapOf(\n      "width" to size.width.value.toDouble(),\n      "height" to size.height.value.toDouble()\n    )\n',
  ]]],
  ["ExpoWidgetEmittableTree.kt", [[
    "import androidx.glance.text.FontStyle\n",
    "import androidx.glance.text.FontFamily\nimport androidx.glance.text.FontStyle\n",
  ], [
    "      textAlign = props.textAlign?.toGlanceTextAlign(),\n",
    "      fontFamily = props.fontFamily?.let { family -> FontFamily(family) },\n      textAlign = props.textAlign?.toGlanceTextAlign(),\n",
  ]]],
  ["WidgetInteractionAction.kt", [[
    "import androidx.glance.appwidget.action.actionSendBroadcast\n",
    "import androidx.glance.action.actionParametersOf\nimport androidx.glance.appwidget.action.actionSendBroadcast\nimport androidx.glance.appwidget.action.actionStartActivity\n",
  ], [
    "internal fun WidgetInteraction.toGlanceAction(context: Context): Action {\n",
    `internal fun WidgetInteraction.toGlanceAction(context: Context): Action {
  // Zahra: "open:quran" opens the app there, with the address zahra://open/quran.
  if (target.startsWith("open:")) {
    val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
    if (launch != null) {
      launch.action = Intent.ACTION_VIEW
      launch.data = Uri.parse("zahra://open/" + target.removePrefix("open:"))
      launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      return actionStartActivity(launch, actionParametersOf())
    }
  }
`,
  ]]],
];

function patchText(name, text, changes) {
  for (const [from, to] of changes) {
    if (text.includes(to)) continue; // already done
    if (text.split(from).length !== 2) throw new Error(`with-zahra-widgets: expo-widgets has changed (${name}). Check plugins/with-zahra-widgets.js.`);
    text = text.replace(from, () => to);
  }
  return text;
}

function patchLibrary(root) {
  const dir = path.join(path.dirname(require.resolve("expo-widgets/package.json", { paths: [root] })), "android/src/main/java/expo/modules/widgets");
  for (const [name, changes] of PATCHES) {
    const file = path.join(dir, name);
    fs.writeFileSync(file, patchText(name, fs.readFileSync(file, "utf8"), changes));
  }
}

function patchInfo(name, xml, preview) {
  if (!xml.includes('android:updatePeriodMillis="0"')) throw new Error(`with-zahra-widgets: ${name} has no update period to change.`);
  return xml.replace('android:updatePeriodMillis="0"', `android:updatePeriodMillis="${WAKE_MS}"\n  android:previewImage="@drawable/${preview}"`);
}

const withZahraWidgets = (config) => withDangerousMod(config, ["android", (c) => {
  const res = path.join(c.modRequest.platformProjectRoot, "app/src/main/res");
  const art = path.join(__dirname, "widget-art");
  for (const folder of fs.readdirSync(art)) {
    fs.mkdirSync(path.join(res, folder), { recursive: true });
    for (const f of fs.readdirSync(path.join(art, folder))) fs.copyFileSync(path.join(art, folder, f), path.join(res, folder, f));
  }
  fs.mkdirSync(path.join(res, "raw"), { recursive: true });
  fs.writeFileSync(path.join(res, "raw/zahra_keep.xml"), '<?xml version="1.0" encoding="utf-8"?>\n<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="@drawable/zahra_w_*" />\n');
  const xmlDir = path.join(res, "xml");
  const infos = fs.readdirSync(xmlDir).filter((f) => f.includes("widget") && fs.readFileSync(path.join(xmlDir, f), "utf8").includes("<appwidget-provider"));
  for (const [key, preview] of Object.entries(PREVIEWS)) {
    const f = infos.find((x) => x.includes(key));
    if (!f) throw new Error(`with-zahra-widgets: no settings file for ${key} (found: ${infos.join(", ")}).`);
    const file = path.join(xmlDir, f);
    fs.writeFileSync(file, patchInfo(f, fs.readFileSync(file, "utf8"), preview));
  }
  patchLibrary(c.modRequest.projectRoot);
  return c;
}]);

module.exports = withZahraWidgets;
module.exports.PATCHES = PATCHES;
module.exports.patchText = patchText;
module.exports.patchInfo = patchInfo;
module.exports.WAKE_MS = WAKE_MS;
