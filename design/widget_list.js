// The three pictures Android shows in its list of widgets (each widget by day, in English).
// WIDGET_DUMP=DIR/dump.json npx jest widgets; node design/widget_list.js DIR > DIR/list.html
const { draw } = require("./widget_look.js");
const fs = require("fs"), path = require("path");
const D = JSON.parse(fs.readFileSync(path.join(process.argv[2], "dump.json"))).en;
const at = new Date(2026, 11, 24, 9);
const one = (id, name, w, h) => `<div id="${id}" style="width:${w}px">${draw(name, D[name], at, w, h)}</div>`;
console.log(`<meta charset=utf-8><body style="margin:0;background:transparent">${one("namaz", "TodayWidget", 360, 172)}${one("quran", "QuranWidget", 360, 172)}${one("mothers", "MothersWidget", 172, 172)}`);
