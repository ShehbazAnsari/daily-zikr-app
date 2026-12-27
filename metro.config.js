// Only on this preview branch: an Expo Go update may hold 1000 files, and the Mushaf alone is 849.
// So the small pictures of the app itself travel inside the code. The Quran's pages stay files, untouched.
const { getDefaultConfig } = require("expo/metro-config");
const fs = require("fs");
const path = require("path");
const SIZES = require("./packed-sizes.json");

const config = getDefaultConfig(__dirname);
const OUT = path.join(__dirname, ".packed");
const TYPE = { ".webp": "webp", ".jpg": "jpeg", ".png": "png" };
// Headers, scenes and sounds stay files. Tiles and beads are small, and the app keeps them open in memory (src/held.js).
const ALL = ["next", "weather"];
const SOME = require("./packed-some.json");
const pack = (dir, f) => {
  const type = TYPE[path.extname(f)];
  if (!type) return;
  const b = fs.readFileSync(path.join(__dirname, "assets", dir, f));
  const [width, height] = SIZES[`${dir}/${f}`];
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  fs.writeFileSync(path.join(OUT, dir, `${f}.js`), `module.exports={uri:"data:image/${type};base64,${b.toString("base64")}",width:${width},height:${height}};`);
};
fs.rmSync(OUT, { recursive: true, force: true });
ALL.forEach((dir) => fs.readdirSync(path.join(__dirname, "assets", dir)).forEach((f) => pack(dir, f)));
SOME.forEach((k) => pack(...k.split("/")));
// The navigation library's own icons are never shown: one stands for all.
const NAV = /@react-navigation[\\/]elements/;
config.resolver.resolveRequest = (ctx, name, platform) => {
  const m = platform !== "web" && name.match(/(?:^|\/)assets\/([a-z]+)\/([^/]+)$/);
  if (platform !== "web" && NAV.test(ctx.originModulePath) && name.endsWith(".png")) {
    return ctx.resolveRequest({ ...ctx, originModulePath: path.join(__dirname, "App.js") }, "./assets/favicon.png", platform);
  }
  const file = m && path.join(OUT, m[1], `${m[2]}.js`);
  return file && fs.existsSync(file) ? { type: "sourceFile", filePath: file } : ctx.resolveRequest(ctx, name, platform);
};
module.exports = config;
