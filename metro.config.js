// Only on this preview branch: an Expo Go update may hold 1000 files, and the Mushaf alone is 849.
// So the small pictures of the app itself travel inside the code. The Quran's pages stay files, untouched.
const { getDefaultConfig } = require("expo/metro-config");
const fs = require("fs");
const path = require("path");
const SIZES = require("./packed-sizes.json");

const config = getDefaultConfig(__dirname);
const OUT = path.join(__dirname, ".packed");
const TYPE = { ".webp": "webp", ".jpg": "jpeg", ".png": "png" };
for (const dir of ["tiles", "next", "weather", "beads", "headers", "scenes"]) {
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  for (const f of fs.readdirSync(path.join(__dirname, "assets", dir))) {
    const type = TYPE[path.extname(f)];
    if (!type) continue;
    const b = fs.readFileSync(path.join(__dirname, "assets", dir, f));
    const [width, height] = SIZES[`${dir}/${f}`];
    fs.writeFileSync(path.join(OUT, dir, `${f}.js`), `module.exports={uri:"data:image/${type};base64,${b.toString("base64")}",width:${width},height:${height}};`);
  }
}
config.resolver.resolveRequest = (ctx, name, platform) => {
  const m = platform !== "web" && name.match(/(?:^|\/)assets\/([a-z]+)\/([^/]+)$/);
  const file = m && path.join(OUT, m[1], `${m[2]}.js`);
  return file && fs.existsSync(file) ? { type: "sourceFile", filePath: file } : ctx.resolveRequest(ctx, name, platform);
};
module.exports = config;
