// crowdchart.js -- crowd_chart(): one little figure per row of the data,
// regrouped by a column picked from a toggle; the figures walk to their new
// group. Prepended with ddplotreset.js, playkit.js and chartkit.js by
// chart_script() (R/chart_utils.R). Works with D3 v5 and v6.

const o = options;
const ck = ckInit(o, "crowd_chart");
const font = ck.font, textCol = ck.textCol, bgcol = ck.bgcol;
const accent = o.accentCol || "#4269d0";
const lfs = pkPx(o.labelFontSize, 12);
const animDur = ck.animate ? pkNum(o.animationDuration, 1000) : 0;
const showCounts = o.showCounts || "both";
const st = pkState("crowd");

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------
const rowsIn = Array.isArray(data) ? data : [];
const groupViews = pkArr(o.views).map(v => ({
  label: String(v.label), column: v.column, key: v.key, levels: pkArr(v.levels).map(String)
}));

if (!rowsIn.length || !groupViews.length) {
  ck.empty();
  return;
}

// a stable pseudo-random number in [0, 1) for each person and purpose
function rnd(i, salt) {
  let h = (i + 1) * 374761393 + (salt || 0) * 668265263;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return ((h >>> 0) % 100000) / 100000;
}

const vary = o.varyFigures !== false;
const colorBy = o.colorBy ? { label: String(o.colorBy.label), levels: pkArr(o.colorBy.levels).map(String) } : null;

const people = rowsIn.map((d, i) => ({
  i,
  row: d.row == null ? i + 1 : +d.row,
  label: d.label == null || d.label === "" ? null : String(d.label),
  g: groupViews.map(v => String(d[v.key])),
  colorLevel: colorBy ? String(d.color) : null,
  variant: vary ? rnd(i, 1) : 0,     // which figure: picked once FIGURES exists
  stretch: vary ? 0.92 + rnd(i, 2) * 0.12 : 1,
  x: 0, y: 0
}));
const N = people.length;

const views = groupViews.map((v, k) => Object.assign(v, {
  groupOf: p => p.g[k]
}));
if (o.allLabel) {
  views.unshift({ label: String(o.allLabel), all: true, levels: [String(o.allLabel)],
                  groupOf: () => String(o.allLabel) });
}

// ---------------------------------------------------------------------------
// Colours
// ---------------------------------------------------------------------------
const userCols = pkArr(o.colors);
const userNames = pkArr(o.colorNames);
const naLabel = o.naLabel == null ? null : String(o.naLabel);
function colorFor(level, idx) {
  if (level === naLabel && userNames.indexOf(level) < 0 && userCols.length !== 1) return "#a3a7ae";
  if (userNames.length) {
    const k = userNames.indexOf(level);
    if (k >= 0 && userCols[k]) return userCols[k];
    return CK_PALETTE[idx % CK_PALETTE.length];
  }
  if (userCols.length) return userCols[idx % userCols.length];
  return CK_PALETTE[idx % CK_PALETTE.length];
}
const colorByMap = {};
if (colorBy) colorBy.levels.forEach((l, k) => { colorByMap[l] = colorFor(l, k); });
const colorRank = {};
if (colorBy) colorBy.levels.forEach((l, k) => { colorRank[l] = k; });

// ---------------------------------------------------------------------------
// Groups of each view
// ---------------------------------------------------------------------------
views.forEach(v => {
  const byLevel = {};
  people.forEach(p => {
    const l = v.groupOf(p);
    (byLevel[l] || (byLevel[l] = [])).push(p);
  });
  let levels = v.levels.filter(l => byLevel[l]);
  Object.keys(byLevel).forEach(l => { if (levels.indexOf(l) < 0) levels.push(l); });
  const levelIdx = {};
  v.levels.forEach((l, k) => { levelIdx[l] = k; });
  if (o.sortGroups && !v.all) {
    levels = levels.slice().sort((a, b) => byLevel[b].length - byLevel[a].length);
  }
  v.groups = levels.map((l, k) => {
    const members = byLevel[l].slice().sort((a, b) =>
      colorBy ? (colorRank[a.colorLevel] - colorRank[b.colorLevel]) || (a.i - b.i) : a.i - b.i);
    const idx = levelIdx[l] !== undefined ? levelIdx[l] : k;
    return {
      level: l, members, n: members.length, pct: members.length / N * 100,
      color: v.all ? colorFor(l, 0) : colorFor(l, idx)
    };
  });
  v.maxN = d3.max(v.groups, gr => gr.n);
  v.groupOfPerson = {};
  v.groups.forEach(gr => gr.members.forEach(p => { v.groupOfPerson[p.i] = gr; }));
});

function personColor(p, v) {
  return colorBy ? colorByMap[p.colorLevel] : v.groupOfPerson[p.i].color;
}

// ---------------------------------------------------------------------------
// Figures: neutral people (short hair, trousers), in a 20 x 40 box with the
// feet at (0, 0). They differ by pose or by what they carry or wear, never by
// gender cues. Every piece is drawn clockwise, so overlapping pieces add up
// under the nonzero fill rule instead of cutting holes in each other.
// ---------------------------------------------------------------------------
function circ(cx, cy, r) {
  return `M${cx - r},${cy}a${r},${r} 0 1,1 ${2 * r},0a${r},${r} 0 1,1 ${-2 * r},0Z`;
}
function rr(x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  return `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}` +
    `h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}Z`;
}
// a limb through the points pts ([[x, y], ...]), r thick on each side
function limb(pts, r) {
  let d = "";
  for (let k = 0; k < pts.length - 1; k++) {
    const [x1, y1] = pts[k], [x2, y2] = pts[k + 1];
    const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len * r, ny = (x2 - x1) / len * r;
    let q = [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]];
    const area = d3.sum(q, (p, i) => p[0] * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * p[1]);
    if (area < 0) q = q.reverse();
    d += "M" + q.map(p => p.map(v => +v.toFixed(2)).join(",")).join("L") + "Z" + circ(x1, y1, r) + circ(x2, y2, r);
  }
  return d;
}
const FIG_BODY = circ(0, -35, 4.2) + rr(-6, -29.6, 12, 14.5, 3.2);
const FIG_LEGS = rr(-5.3, -17, 4.7, 17, 1.6) + rr(0.6, -17, 4.7, 17, 1.6);
const ARM_L = limb([[-7.6, -27.6], [-7.9, -17.4]], 1.3);
const ARM_R = limb([[7.6, -27.6], [7.9, -17.4]], 1.3);
const FIG_PLAIN = FIG_BODY + FIG_LEGS + ARM_L + ARM_R;
const FIGURES = [
  // arms down
  FIG_PLAIN,
  // waving
  FIG_BODY + FIG_LEGS + ARM_L + limb([[7.4, -27.6], [10.6, -33], [11.4, -39.2]], 1.3),
  // hands on hips
  FIG_BODY + FIG_LEGS + limb([[-7.4, -27.6], [-10.6, -22.4], [-6.2, -18]], 1.3) +
    limb([[7.4, -27.6], [10.6, -22.4], [6.2, -18]], 1.3),
  // open arms
  FIG_BODY + FIG_LEGS + limb([[-7.4, -27.6], [-11.2, -17.6]], 1.3) + limb([[7.4, -27.6], [11.2, -17.6]], 1.3),
  // walking
  FIG_BODY + "M-5.8,-16.6L-0.6,-16.6L-3.4,0L-8.4,0Z" + "M0.6,-16.6L5.8,-16.6L8.4,0L3.4,0Z" +
    limb([[-7.4, -27.6], [-10.4, -18.6]], 1.3) + limb([[7.4, -27.6], [8.6, -18]], 1.3),
  // cap
  FIG_PLAIN + "M-4.6,-36A4.6,4.6 0 0 1 4.6,-36L8,-36L8,-34.6L-4.6,-34.6Z",
  // headphones
  FIG_PLAIN + rr(-5.8, -37.2, 2.3, 4.8, 1) + rr(3.5, -37.2, 2.3, 4.8, 1) +
    "M-5.4,-35.4A5.4,5.4 0 0 1 5.4,-35.4L4.2,-35.4A4.2,4.2 0 0 0 -4.2,-35.4Z",
  // bag
  FIG_PLAIN + rr(6.4, -18.8, 7.4, 6.4, 1.2) + rr(8.6, -20.4, 3, 2, 0.8),
  // coffee cup
  FIG_BODY + FIG_LEGS + ARM_L + limb([[7.4, -27.6], [9.6, -21.4], [6.4, -18.6]], 1.3) + rr(5.6, -21.8, 3.4, 4.2, 0.7)

];

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------
let top = ck.top;
if (o.subtitle) {
  svg.append("text").attr("x", width / 2).attr("y", top + 2).attr("text-anchor", "middle")
    .style("font-size", (lfs + 1) + "px").style("fill", textCol).style("fill-opacity", 0.72).text(o.subtitle);
  top += lfs + 12;
}
if (!o.title && !o.subtitle) top = 10;

// toggle
const showToggle = views.length > 1;
let tfs = lfs + 0.5;
const tH = Math.round(tfs * 2.4);
const toggleY = top + (o.title || o.subtitle ? 4 : 0);
if (showToggle) top = toggleY + tH + 14;

// legend (only with color_by)
let legendH = 0, legend = null;
if (colorBy && o.legend !== false) {
  legend = ckLegend(ck, colorBy.levels, colorBy.levels.map(l => colorByMap[l]), 0, lfs - 0.5,
    i => toggleColorHighlight(colorBy.levels[i]));
  legendH = legend.height + 8;
  d3.select(legend.nodes[0].node().parentNode)
    .attr("transform", `translate(0,${height - legendH - 2 + (lfs + 7.5) / 2})`);
}

const px0 = 16, px1 = width - 16;
const py0 = top, py1 = height - 8 - legendH;
const countH = showCounts === "none" ? 2 : lfs + 10;
const gap = 14;

function countText(gr, mode) {
  mode = mode || showCounts;
  const n = d3.format(",")(gr.n);
  const pct = (gr.pct < 10 ? d3.format(".1f")(gr.pct) : d3.format(".0f")(gr.pct)) + "%";
  if (mode === "count") return n;
  if (mode === "percent") return pct;
  if (mode === "both") return n + " \u00b7 " + pct;
  return "";
}

// cell size for a figure of height h
const cwOf = h => h * 0.6;
const chOf = h => h * 1.16;

function verticalFit(v, h) {
  const cw = cwOf(h), ch = chOf(h);
  const nG = v.groups.length;
  const W = px1 - px0, H = (py1 - lfs - 12) - (py0 + countH);
  const colW = (W - gap * (nG - 1)) / nG;
  const maxPer = Math.floor(colW / cw), rowsMax = Math.floor(H / ch);
  if (maxPer < 1 || rowsMax < 1) return false;
  return Math.ceil(v.maxN / rowsMax) <= maxPer;
}
function labelW(v) {
  return Math.min((px1 - px0) * 0.3, d3.max(v.groups, gr => ck.measure(gr.level, lfs)) + 12);
}
function countW(v) {
  return showCounts === "none" ? 0 : d3.max(v.groups, gr => ck.measure(countText(gr), lfs, 700)) + 14;
}
function horizontalFit(v, h) {
  const cw = cwOf(h), ch = chOf(h);
  const nG = v.groups.length;
  const bandH = (py1 - py0 - 10 * (nG - 1)) / nG;
  const k = Math.floor(bandH / ch);
  if (k < 1) return false;
  const W = px1 - px0 - labelW(v) - countW(v);
  return Math.ceil(v.maxN / k) * cw <= W;
}
function bestH(v, fit) {
  const hMax = pkPx(o.maxFigureSize, 44);
  for (let h = hMax; h >= 4; h -= 0.25) if (fit(v, h)) return h;
  return 4;
}

const fixedH = o.figureSize ? pkPx(o.figureSize, 24) : null;
views.forEach(v => {
  let dir = o.direction === "horizontal" || o.direction === "vertical" ? o.direction : "auto";
  if (v.all) dir = "vertical";
  if (fixedH) {
    if (dir === "auto") dir = verticalFit(v, fixedH) || !horizontalFit(v, fixedH) ? "vertical" : "horizontal";
    v.dir = dir; v.h = fixedH;
  } else {
    const hv = dir === "horizontal" ? 0 : bestH(v, verticalFit);
    const hh = dir === "vertical" ? 0 : bestH(v, horizontalFit);
    // many groups read better as rows (their labels and counts have room)
    if (dir === "auto") dir = v.groups.length > 7 ? (hh >= hv * 0.6 ? "horizontal" : "vertical")
                                                  : (hv >= hh * 0.8 ? "vertical" : "horizontal");
    v.dir = dir;
    v.h = v.dir === "vertical" ? hv : hh;
  }
});
const FH = fixedH || d3.min(views, v => v.h);
const CW = cwOf(FH), CH = chOf(FH);
const scale = FH / 40;

views.forEach(v => {
  v.pos = {};
  const nG = v.groups.length;
  if (v.dir === "vertical") {
    const sy0 = py0 + countH;
    let base = py1 - lfs - 12;
    const W = px1 - px0, H = base - sy0;
    const colW = (W - gap * (nG - 1)) / nG;
    const maxPer = Math.max(1, Math.floor(colW / CW));
    const rowsMax = Math.max(1, Math.floor(H / CH));
    const need = Math.ceil(v.maxN / rowsMax);
    const nice = v.all ? Math.ceil(Math.sqrt(v.maxN * 2.4)) : Math.ceil(Math.sqrt(v.maxN) / 2);
    const perRow = Math.max(1, Math.min(maxPer, Math.max(need, nice)));
    const maxLab = d3.max(v.groups, gr => ck.measure(gr.level, lfs));
    const slotW = Math.min(colW, Math.max(perRow * CW + 24, Math.min(maxLab + 14, colW)));
    const x0 = px0 + (W - (slotW * nG + gap * (nG - 1))) / 2;
    // short stacks sit nearer the middle of the chart
    const tallest = Math.ceil(v.maxN / perRow) * CH;
    base -= Math.max(0, H - tallest) * 0.4;
    v.groups.forEach((gr, gi) => {
      gr.countMode = showCounts;
      if (showCounts === "both" && ck.measure(countText(gr), lfs, 700) > slotW + gap - 4) gr.countMode = "count";
      const sx = x0 + gi * (slotW + gap);
      const rows = Math.ceil(gr.n / perRow);
      const lastN = gr.n - (rows - 1) * perRow;
      gr.members.forEach((p, j) => {
        const r = Math.floor(j / perRow), c = j % perRow;
        const inRow = r === rows - 1 ? lastN : perRow;
        const bx = sx + (slotW - inRow * CW) / 2;
        v.pos[p.i] = [bx + c * CW + CW / 2, base - r * CH - (CH - FH) / 2];
      });
      const stackTop = base - rows * CH;
      gr.box = { x: sx, y: stackTop - countH, w: slotW, h: base - stackTop + countH + lfs + 12 };
      gr.labelAt = { x: sx + slotW / 2, y: base + lfs + 4, anchor: "middle", maxW: slotW + gap - 4 };
      gr.countAt = { x: sx + slotW / 2, y: stackTop - 7, anchor: "middle" };
    });
  } else {
    const lw = labelW(v), cwid = countW(v);
    const bx = px0 + lw;
    const W = px1 - px0 - lw - cwid;
    const bandH = (py1 - py0 - 10 * (nG - 1)) / nG;
    const kMax = Math.max(1, Math.floor(bandH / CH));
    const colsMax = Math.max(1, Math.floor(W / CW));
    const need = Math.ceil(v.maxN / colsMax);
    const k = Math.max(1, Math.min(kMax, Math.max(need, Math.ceil(Math.sqrt(v.maxN) / 3))));
    const slotH = Math.min(bandH, k * CH + 10);
    const y0 = py0 + (py1 - py0 - (slotH * nG + 10 * (nG - 1))) / 2;
    v.groups.forEach((gr, gi) => {
      const sy = y0 + gi * (slotH + 10);
      const cy = sy + slotH / 2;
      const kk = Math.min(k, gr.n);
      const barTop = cy - kk * CH / 2;
      const cols = Math.ceil(gr.n / k);
      gr.members.forEach((p, j) => {
        const c = Math.floor(j / k), r = j % k;
        v.pos[p.i] = [bx + c * CW + CW / 2, barTop + (r + 1) * CH - (CH - FH) / 2];
      });
      gr.box = { x: px0, y: sy, w: lw + cols * CW + cwid, h: slotH };
      gr.labelAt = { x: bx - 10, y: cy, anchor: "end", maxW: lw - 12, mid: true };
      gr.countAt = { x: bx + cols * CW + 8, y: cy, anchor: "start", mid: true };
    });
  }
});

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------
const hitLayer = svg.append("g").attr("class", "cc-hits");
const labelLayer = svg.append("g").attr("class", "cc-labels").style("font-family", font);
const crowdLayer = svg.append("g").attr("class", "cc-crowd");

const follow = new Set(st.n === N && st.follow ? st.follow : []);
let current = null;
let highlight = null;   // {kind: "group", gr} or {kind: "color", level}

function tr(p, lean) {
  return `translate(${p.x},${p.y})` + (lean ? ` rotate(${lean})` : "");
}

const figs = crowdLayer.selectAll("g.cc-person").data(people).enter().append("g")
  .attr("class", "cc-person");
const halos = figs.append("ellipse").attr("class", "cc-halo")
  .attr("cx", 0).attr("cy", -FH * 0.5).attr("rx", FH * 0.42).attr("ry", FH * 0.62)
  .attr("fill", accent).attr("fill-opacity", 0.12)
  .attr("stroke", accent).attr("stroke-width", Math.max(1.2, FH * 0.05))
  .style("display", p => follow.has(p.i) ? null : "none");
const bodies = figs.append("g").attr("class", "cc-body");
const paths = bodies.append("path")
  .attr("d", p => FIGURES[Math.floor(p.variant * FIGURES.length)])
  .attr("transform", p => `scale(${scale},${scale * p.stretch})`);
const tags = figs.append("text").attr("class", "cc-tag")
  .attr("y", -FH * 1.18).attr("text-anchor", "middle")
  .style("font-family", font).style("font-size", Math.max(9, lfs - 1) + "px").style("font-weight", 700)
  .style("fill", textCol).style("paint-order", "stroke").style("stroke", bgcol).style("stroke-width", 3)
  .style("pointer-events", "none")
  .style("display", p => follow.has(p.i) ? null : "none")
  .text(p => p.label || "#" + p.row);

function applyEmphasis(ms) {
  figs.interrupt("emph").transition("emph").duration(ms == null ? 180 : ms)
    .style("opacity", p => {
      if (!highlight) return 1;
      if (highlight.kind === "group") return current.groupOfPerson[p.i] === highlight.gr ? 1 : 0.16;
      return p.colorLevel === highlight.level ? 1 : 0.16;
    });
  if (legend) legend.nodes.forEach((n, k) =>
    n.style("opacity", highlight && highlight.kind === "color" && highlight.level !== colorBy.levels[k] ? 0.4 : 1));
}
function toggleColorHighlight(level) {
  highlight = highlight && highlight.kind === "color" && highlight.level === level ? null : { kind: "color", level };
  persistent = highlight;
  applyEmphasis();
}
let persistent = null;

// labels of the current view
function drawLabels(v, delay) {
  labelLayer.selectAll("g.cc-lab").interrupt().transition().duration(delay ? 200 : 0)
    .style("opacity", 0).remove();
  const lab = labelLayer.selectAll("g.cc-lab-new").data(v.groups).enter().append("g")
    .attr("class", "cc-lab").style("opacity", 0);
  lab.append("text")
    .attr("x", gr => gr.labelAt.x).attr("y", gr => gr.labelAt.y)
    .attr("dy", gr => gr.labelAt.mid ? "0.35em" : 0)
    .attr("text-anchor", gr => gr.labelAt.anchor)
    .style("font-size", lfs + "px").style("fill", textCol)
    .text(gr => ckFit(ck, gr.level, lfs, gr.labelAt.maxW));
  if (showCounts !== "none") {
    const ct = lab.append("text")
      .attr("x", gr => gr.countAt.x).attr("y", gr => gr.countAt.y)
      .attr("dy", gr => gr.countAt.mid ? "0.35em" : 0)
      .attr("text-anchor", gr => gr.countAt.anchor)
      .style("font-size", lfs + "px").style("font-weight", 700)
      .style("fill", gr => colorBy || userCols.length === 1 ? textCol : d3.color(gr.color).darker(0.4).toString())
      .text(gr => countText(gr, gr.countMode));
    if (delay) {
      ct.transition().delay(delay * 0.35).duration(animDur * 0.9).tween("count", function (gr) {
        const el = d3.select(this), f = d3.interpolateNumber(0, gr.n);
        return t => el.text(countText({ n: Math.round(f(t)), pct: Math.round(f(t)) / N * 100 }, gr.countMode));
      }).on("end", function (gr) { d3.select(this).text(countText(gr, gr.countMode)); });
    }
  }
  lab.transition().delay(delay ? delay * 0.3 : 0).duration(delay ? 300 : 0).style("opacity", 1);

  // hover areas of the groups
  hitLayer.selectAll("rect").remove();
  const hits = hitLayer.selectAll("rect").data(v.groups).enter().append("rect")
    .attr("x", gr => gr.box.x).attr("y", gr => gr.box.y)
    .attr("width", gr => Math.max(0, gr.box.w)).attr("height", gr => Math.max(0, gr.box.h))
    .attr("fill", "transparent");
  if (ck.hover) {
    ckOn(hits, {
      over: (a, gr) => { highlight = { kind: "group", gr }; applyEmphasis(); },
      move: (a, gr) => ckTipAt(ck, a, gr.level, groupRows(gr), colorBy || v.all ? null : gr.color),
      out: () => { highlight = persistent; applyEmphasis(); ck.tip.hide(); }
    });
  }
}

function groupRows(gr) {
  const rows = [
    { name: "People", value: d3.format(",")(gr.n) },
    { name: "Share", value: d3.format(".1f")(gr.pct) + "%" }
  ];
  if (colorBy && current && (current.all || current.column !== colorBy.label)) {
    const cnt = {};
    gr.members.forEach(p => { cnt[p.colorLevel] = (cnt[p.colorLevel] || 0) + 1; });
    colorBy.levels.filter(l => cnt[l]).slice(0, 8).forEach(l => rows.push({
      name: l, value: cnt[l] + " (" + Math.round(cnt[l] / gr.n * 100) + "%)", color: colorByMap[l]
    }));
  }
  return rows;
}

// moves everyone to view v
function go(vi, animated, fromUser) {
  const v = views[vi];
  if (!v) return;
  const prev = current;
  current = v;
  st.view = v.label;
  if (highlight && highlight.kind === "group") highlight = persistent;
  ck.tip.hide();
  updateToggle(vi, animated);

  const spread = animated ? Math.min(650, 160 + N * 3) : 0;
  const dur = animated ? animDur : 0;
  figs.each(function (p) {
    const to = v.pos[p.i];
    const col = personColor(p, v);
    const el = d3.select(this);
    if (!dur) {
      el.interrupt("walk");
      p.x = to[0]; p.y = to[1];
      el.attr("transform", tr(p));
      el.select("path").interrupt("paint").attr("fill", col);
      return;
    }
    const delay = rnd(p.i, 3 + vi) * spread;
    const x0 = p.x, y0 = p.y, x1 = to[0], y1 = to[1];
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const hop = Math.min(FH * 1.4, 4 + dist * 0.14);
    const lean = (x1 > x0 ? 1 : -1) * Math.min(9, dist * 0.06);
    const steps = Math.max(2, Math.round(dist / (FH * 0.9)));
    el.interrupt("walk").transition("walk").delay(delay).duration(dur).ease(d3.easeCubicInOut)
      .tween("walk", function () {
        return t => {
          const arc = Math.sin(Math.PI * t);
          const bob = Math.abs(Math.sin(Math.PI * steps * t)) * FH * 0.08 * arc;
          p.x = x0 + (x1 - x0) * t;
          p.y = y0 + (y1 - y0) * t - hop * arc - bob;
          el.attr("transform", tr(p, lean * arc));
        };
      })
      .on("interrupt", () => { el.attr("transform", tr(p)); });
    el.select("path").interrupt("paint").transition("paint").delay(delay + dur * 0.25)
      .duration(dur * 0.5).attr("fill", col);
  });
  drawLabels(v, dur ? spread + dur * 0.5 : 0);
  applyEmphasis(0);
  st.n = N;
  if (fromUser || prev) ck.send("view", v.label);
  savePositionsSoon(spread + dur + 50);
}

let saveTimer = null;
function savePositionsSoon(ms) {
  if (saveTimer) saveTimer.stop();
  saveTimer = ddplotTrack(d3.timeout(() => {
    st.pos = people.map(p => [p.x, p.y]);
  }, ms));
}

// ---------------------------------------------------------------------------
// Toggle
// ---------------------------------------------------------------------------
let updateToggle = () => {};
if (showToggle) {
  const padX = 16;
  let labels = views.map(v => v.label);
  let ws = labels.map(l => ck.measure(l, tfs, 600) + 2 * padX);
  const avail = width - 24;
  while (d3.sum(ws) > avail && tfs > 9.5) {
    tfs -= 0.5;
    ws = labels.map(l => ck.measure(l, tfs, 600) + 2 * padX);
  }
  if (d3.sum(ws) > avail) {
    const each = avail / views.length;
    labels = labels.map(l => ckFit(ck, l, tfs, each - 2 * padX + 4, 600));
    ws = labels.map(() => each);
  }
  const totalW = d3.sum(ws);
  const xs = ws.map((w, k) => d3.sum(ws.slice(0, k)));
  const bar = svg.append("g").attr("class", "cc-toggle")
    .attr("transform", `translate(${(width - totalW) / 2},${toggleY})`)
    .attr("role", "tablist");
  bar.append("rect").attr("width", totalW).attr("height", tH).attr("rx", tH / 2)
    .attr("fill", d3.color(textCol) ? pkMix(bgcol, textCol, 0.06) : "#f2f2f2")
    .attr("stroke", textCol).attr("stroke-opacity", 0.14);
  const knob = bar.append("rect").attr("y", 3).attr("height", tH - 6).attr("rx", (tH - 6) / 2)
    .attr("fill", accent);
  const ac = d3.rgb(accent);
  const onAccent = (0.299 * ac.r + 0.587 * ac.g + 0.114 * ac.b) / 255 > 0.62 ? "#1f2433" : "#ffffff";
  const btns = bar.selectAll("g.cc-btn").data(views).enter().append("g")
    .attr("class", "cc-btn").attr("role", "tab").style("cursor", "pointer")
    .attr("transform", (v, k) => `translate(${xs[k]},0)`);
  btns.append("rect").attr("width", (v, k) => ws[k]).attr("height", tH).attr("fill", "transparent");
  const btnText = btns.append("text").attr("x", (v, k) => ws[k] / 2).attr("y", tH / 2).attr("dy", "0.35em")
    .attr("text-anchor", "middle").style("font-size", tfs + "px").style("font-weight", 600)
    .style("font-family", font).text((v, k) => labels[k]);
  btns.append("title").text(v => v.label);
  btns.on("click", function () {
    const v = d3.select(this).datum();
    stopAutoplay();
    go(views.indexOf(v), ck.animate, true);
  });
  updateToggle = (vi, animated) => {
    knob.interrupt().transition().duration(animated ? 380 : 0).ease(d3.easeBackOut.overshoot(1.1))
      .attr("x", xs[vi] + 3).attr("width", Math.max(0, ws[vi] - 6));
    btnText.interrupt().transition().duration(animated ? 250 : 0)
      .style("fill", (v, k) => k === vi ? onAccent : textCol)
      .style("fill-opacity", (v, k) => k === vi ? 1 : 0.78);
    btns.attr("aria-selected", (v, k) => k === vi ? "true" : "false");
  };
}

// ---------------------------------------------------------------------------
// People: hover and follow
// ---------------------------------------------------------------------------
if (ck.hover) {
  ckOn(figs, {
    over: (a, p, el) => {
      highlight = { kind: "group", gr: current.groupOfPerson[p.i] };
      applyEmphasis();
      d3.select(el).raise().select(".cc-body").interrupt().transition().duration(140)
        .attr("transform", `translate(0,${-FH * 0.06}) scale(1.18)`);
    },
    move: (a, p) => {
      const rows = views.filter(v => !v.all).map((v, k) => ({ name: v.label, value: p.g[k] }));
      if (colorBy && !groupViews.some(v => v.column === colorBy.label)) {
        rows.push({ name: colorBy.label, value: p.colorLevel, color: colorByMap[p.colorLevel] });
      }
      rows.push({ name: follow.has(p.i) ? "Click to let go" : "Click to follow", value: "" });
      ckTipAt(ck, a, p.label || ("Person #" + p.row), rows, personColor(p, current));
    },
    out: (a, p, el) => {
      highlight = persistent;
      applyEmphasis();
      d3.select(el).select(".cc-body").interrupt().transition().duration(200).attr("transform", null);
      ck.tip.hide();
    }
  });
}
ckOn(figs, {
  click: (a, p, el) => {
    if (follow.has(p.i)) follow.delete(p.i); else follow.add(p.i);
    st.follow = Array.from(follow);
    st.n = N;
    const on = follow.has(p.i);
    const sel = d3.select(el);
    sel.select(".cc-halo").style("display", on ? null : "none");
    sel.select(".cc-tag").style("display", on ? null : "none");
    if (on && ck.animate) {
      sel.select(".cc-halo").attr("transform", "scale(1.8)").style("opacity", 0)
        .transition().duration(350).ease(d3.easeBackOut).attr("transform", null).style("opacity", 1);
    }
    ck.send("clicked", { row: p.row, label: p.label, following: on });
  }
});

// keyboard: arrows switch the grouping, Escape clears
svg.attr("tabindex", 0).style("outline", "none").on("keydown", function (a) {
  const ev = pkEvOf(a);
  const vi = views.indexOf(current);
  if (ev.key === "ArrowRight" || ev.key === "ArrowLeft") {
    ev.preventDefault();
    stopAutoplay();
    const n = views.length;
    go((vi + (ev.key === "ArrowRight" ? 1 : n - 1)) % n, ck.animate, true);
  } else if (ev.key === "Escape") {
    highlight = persistent = null;
    follow.clear(); st.follow = [];
    halos.style("display", "none"); tags.style("display", "none");
    applyEmphasis();
  }
});

// ---------------------------------------------------------------------------
// Autoplay
// ---------------------------------------------------------------------------
let autoTimer = null;
function stopAutoplay() { if (autoTimer) { autoTimer.stop(); autoTimer = null; } }
function startAutoplay() {
  const secs = pkNum(o.autoplay, 0);
  if (!(secs > 0) || views.length < 2) return;
  autoTimer = ddplotTrack(d3.interval(() => {
    go((views.indexOf(current) + 1) % views.length, ck.animate, false);
  }, Math.max(secs * 1000, animDur + 800)));
}

// ---------------------------------------------------------------------------
// First draw
// ---------------------------------------------------------------------------
let startIdx = pkClamp(Math.round(pkNum(o.start, 0)), 0, views.length - 1);
if (st.view) {
  const k = views.findIndex(v => v.label === st.view);
  if (k >= 0) startIdx = k;
}
const allIdx = views.findIndex(v => v.all);

if (st.pos && st.pos.length === N) {
  // a Shiny update: walk from where everyone stood
  people.forEach((p, k) => { p.x = st.pos[k][0]; p.y = st.pos[k][1]; });
  figs.attr("transform", p => tr(p));
  paths.attr("fill", p => personColor(p, views[startIdx]));
  go(startIdx, ck.animate, false);
  startAutoplay();
} else if (!ck.animate) {
  go(startIdx, false, false);
  startAutoplay();
} else {
  const introIdx = allIdx >= 0 ? allIdx : startIdx;
  go(introIdx, false, false);
  bodies.attr("transform", "scale(0)");
  labelLayer.style("opacity", 0);
  const intro = () => {
    const spread = Math.min(700, 200 + N * 4);
    bodies.transition("pop").delay(p => rnd(p.i, 9) * spread).duration(420).ease(d3.easeBackOut)
      .attr("transform", null);
    labelLayer.transition().delay(spread * 0.5).duration(300).style("opacity", 1);
    if (introIdx !== startIdx) {
      ddplotTrack(d3.timeout(() => go(startIdx, true, false), spread + 650));
    }
    ddplotTrack(d3.timeout(startAutoplay, spread + 650 + animDur));
  };
  if (typeof IntersectionObserver === "function") {
    let done = false;
    const obs = new IntersectionObserver(entries => {
      if (!done && entries.some(e => e.isIntersecting)) { done = true; obs.disconnect(); intro(); }
    }, { threshold: 0.2 });
    obs.observe(svg.node());
    ddplotTrack({ stop() { obs.disconnect(); } });
  } else {
    intro();
  }
}
