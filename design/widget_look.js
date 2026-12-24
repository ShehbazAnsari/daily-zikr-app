// Draws the Android widgets as a phone does, from the very files the build makes
// (expo-widgets' bundle and layout registry), with only the parts Android widgets know.
// node design/widget_look.js DIR   (DIR holds widgets.bundle, registry.json, dump.json)
const fs = require("fs"), vm = require("vm"), path = require("path");
const dir = process.argv[2];
const reg = JSON.parse(fs.readFileSync(path.join(dir, "registry.json"))).widgets;
const bundle = fs.readFileSync(path.join(dir, "widgets.bundle"), "utf8");
const ctx = vm.createContext({ console });
vm.runInContext("globalThis.global=globalThis;globalThis.window=globalThis;", ctx);
vm.runInContext(bundle, ctx);
vm.runInContext("globalThis.__D=Date;globalThis.__at=0;globalThis.Date=class extends __D{constructor(...a){a.length?super(...a):super(__at)}static now(){return __at}};", ctx);
const cache = {};
function tree(name, props, at, w, h) {
  ctx.__at = +at;
  cache[name] = cache[name] || vm.runInContext(`(${reg[name].layout})`, ctx);
  ctx.__expoWidgetLayout = cache[name];
  ctx.__p = JSON.stringify(props === undefined ? reg[name].initialProps : props);
  ctx.__e = JSON.stringify({ colorScheme: "light", width: w, height: h });
  return JSON.parse(vm.runInContext("JSON.stringify(__expoWidgetRender(JSON.parse(__p),JSON.parse(__e)))", ctx));
}
const A = { topStart: "flex-start,flex-start", topCenter: "center,flex-start", topEnd: "flex-end,flex-start", centerStart: "flex-start,center", center: "center,center", centerEnd: "flex-end,center", bottomStart: "flex-start,flex-end", bottomCenter: "center,flex-end", bottomEnd: "flex-end,flex-end" };
const problems = [];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function mods(list) {
  let s = "";
  for (const m of [].concat(list || [])) {
    const t = m.$type;
    if (t === "size") s += `width:${m.width}px;height:${m.height}px;`;
    else if (t === "width") s += `width:${m.width}px;`;
    else if (t === "height") s += `height:${m.height}px;`;
    else if (t === "fillMaxSize") s += "width:100%;height:100%;";
    else if (t === "fillMaxWidth") s += "width:100%;";
    else if (t === "paddingAll") s += `padding:${m.all}px;`;
    else if (t === "padding") s += `padding:${m.top}px ${m.end}px ${m.bottom}px ${m.start}px;`;
    else if (t === "background") s += `background:${m.color};`;
    else if (t === "cornerRadius") s += `border-radius:${m.radius}px;overflow:hidden;`;
    else problems.push(`modifier ${t}`);
  }
  return s;
}
const kids = (n) => [].concat(n.props.children ?? []).flat(9).filter((c) => c && typeof c === "object");
function html(n, art) {
  if (n.type === "react.fragment") return kids(n).map((c) => html(c, art)).join("");
  const p = n.props, m = mods(p.modifiers);
  const box = (al, inner, extra = "") => `<div style="position:relative;display:grid;box-sizing:border-box;flex:none;${m}${extra}">${inner.map((x) => `<div style="grid-area:1/1;position:relative;display:flex;min-width:0;min-height:0;justify-content:${al.split(",")[0]};align-items:${al.split(",")[1]}">${x}</div>`).join("")}</div>`;
  switch (n.type) {
    case "BoxView": return box(A[p.contentAlignment || "topStart"], kids(n).map((c) => html(c, art)));
    case "Button": { const q = p.contentPadding || {}; return box("center,center", kids(n).map((c) => html(c, art)), `background:${p.colors.containerColor};padding:${q.top || 0}px ${q.end || 0}px ${q.bottom || 0}px ${q.start || 0}px;`); }
    case "ColumnView": return `<div style="display:flex;flex-direction:column;box-sizing:border-box;flex:none;min-width:0;max-width:100%;overflow:hidden;align-items:${{ center: "center", end: "flex-end" }[p.horizontalAlignment] || "flex-start"};${m}">${kids(n).map((c) => html(c, art)).join("")}</div>`;
    case "RowView": return `<div style="display:flex;box-sizing:border-box;flex:none;${m}">${kids(n).map((c) => html(c, art)).join("")}</div>`;
    case "SpacerView": return `<div style="flex:none;${m}"></div>`;
    case "ImageView": return `<img src="file://${art}/${p.source.uri}.webp" style="flex:none;opacity:${p.alpha ?? 1};object-fit:${p.contentScale === "crop" ? "cover" : "contain"};${m}">`;
    case "TextView": {
      const f = p.style || p, txt = p.text ?? [].concat(p.children ?? p.spans ?? "").map((x) => (typeof x === "object" ? x.text : x)).join("");
      const fam = f.fontFamily === "serif" ? "'Noto Serif','Noto Naskh Arabic',serif" : "Roboto,'Noto Sans','Noto Naskh Arabic',sans-serif";
      return `<div class="t" style="flex:none;max-width:100%;font-family:${fam};font-size:calc(${f.fontSize || 14}px*var(--fs,1));font-weight:${Number(f.fontWeight) >= 700 ? 700 : 400};color:${p.color};overflow:hidden;text-overflow:ellipsis;${p.maxLines === 1 ? "white-space:nowrap" : `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${p.maxLines || 9}`};${m}">${esc(txt)}</div>`;
    }
    default: problems.push(`part ${n.type}`); return "";
  }
}
const draw = (name, props, at, w, h, art = path.resolve(__dirname, "../plugins/widget-art/drawable-nodpi")) => `<div style="width:${w}px;height:${h}px;flex:none">${html(tree(name, props, at, w, h), art)}</div>`;
module.exports = { tree, draw, problems, reg };
