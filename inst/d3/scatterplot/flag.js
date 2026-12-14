// create_flag() and create_bundesland_flag() -- a flag, still or waving in the wind.
// Uses playkit.js and flagdata.js, and bundeslandflags.js for the German Laender
// (prepended by flag_widget() in R/create_flag.R).

const o = options || {};
const W = width, H = height;
const font = o.font || "Verdana, Geneva, Tahoma, sans-serif";
const bgcol = o.bgcol || "white";
const titleColor = o.titleColor || "#333333";
const send = pkShiny(svg);
const uid = pkUid("flag");
const spec = ddFlags[String(o.code || "").toLowerCase()];

svg.style("background-color", bgcol).style("font-family", font)
  .attr("role", "img").attr("aria-label", "Flag of " + (o.name || o.code || ""));

if (!spec) {
  svg.append("text").attr("x", W / 2).attr("y", H / 2).attr("text-anchor", "middle")
    .style("font-size", "14px").style("fill", titleColor).text("No flag for '" + (o.code || "") + "'");
} else {
  flRender();
}

// ---- drawing the ops of flagdata.js ------------------------------------------------------
function flApply(sel, op) {
  if (!op) return sel;
  if (op.s) sel.attr("stroke", op.s);
  if (op.w !== undefined) sel.attr("stroke-width", op.w);
  if (op.dash) sel.attr("stroke-dasharray", op.dash);
  if (op.lj) sel.attr("stroke-linejoin", op.lj);
  if (op.lc) sel.attr("stroke-linecap", op.lc);
  if (op.t) sel.attr("transform", op.t);
  if (op.r) sel.attr("fill-rule", op.r);
  if (op.po) sel.style("paint-order", "stroke");
  if (op.op !== undefined) sel.attr("opacity", op.op);
  return sel;
}

function flStripes(g, cols, weights, horizontal, vw, vh) {
  const tot = weights.reduce((a, b) => a + b, 0);
  const L = horizontal ? vh : vw;
  let at = 0;
  cols.forEach((c, i) => {
    const len = weights[i] / tot * L;
    // a hair of overlap hides the seams between stripes
    const extra = i < cols.length - 1 ? L * 0.003 : 0;
    if (horizontal) g.append("rect").attr("x", 0).attr("y", at).attr("width", vw).attr("height", len + extra).attr("fill", c);
    else g.append("rect").attr("x", at).attr("y", 0).attr("width", len + extra).attr("height", vh).attr("fill", c);
    at += len;
  });
}

function flUnion(g, x, y, w, h) {
  const id = pkUid("uj");
  const u = g.append("g").attr("transform", `translate(${x},${y}) scale(${w / 60},${h / 30})`);
  const defs = u.append("defs");
  defs.append("clipPath").attr("id", id + "s").append("path").attr("d", "M0,0v30h60v-30z");
  defs.append("clipPath").attr("id", id + "t").append("path").attr("d", "M30,15h30v15zv15h-30zh-30v-15zv-15h30z");
  const c = u.append("g").attr("clip-path", `url(#${id}s)`);
  c.append("path").attr("d", "M0,0v30h60v-30z").attr("fill", "#012169");
  c.append("path").attr("d", "M0,0L60,30M60,0L0,30").attr("stroke", "#fff").attr("stroke-width", 6);
  c.append("path").attr("d", "M0,0L60,30M60,0L0,30").attr("clip-path", `url(#${id}t)`)
    .attr("stroke", "#c8102e").attr("stroke-width", 4);
  c.append("path").attr("d", "M30,0v30M0,15h60").attr("stroke", "#fff").attr("stroke-width", 10);
  c.append("path").attr("d", "M30,0v30M0,15h60").attr("stroke", "#c8102e").attr("stroke-width", 6);
}

function flSun(cx, cy, r, R, n, hw) {
  const half = Math.PI / n * (hw || 1);
  const r0 = r * 0.9;
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / n;
    const p = (rad, ang) => fl2(cx + rad * Math.cos(ang)) + "," + fl2(cy + rad * Math.sin(ang));
    d += "M" + p(r0, a - half) + "L" + p(R, a) + "L" + p(r0, a + half) + "Z";
  }
  return d;
}

function flDrawOps(g, ops, vw, vh) {
  ops.forEach(op => {
    const t = op[0];
    if (t === "h" || t === "v") {
      const cols = op.slice(1);
      flStripes(g, cols, cols.map(() => 1), t === "h", vw, vh);
    } else if (t === "hw" || t === "vw") {
      flStripes(g, op[1], op[2], t === "hw", vw, vh);
    } else if (t === "r") {
      flApply(g.append("rect").attr("x", op[1]).attr("y", op[2]).attr("width", op[3]).attr("height", op[4])
        .attr("fill", op[5]), op[6]);
    } else if (t === "p") {
      flApply(g.append("polygon").attr("points", op[1]).attr("fill", op[2]), op[3]);
    } else if (t === "c") {
      flApply(g.append("circle").attr("cx", op[1]).attr("cy", op[2]).attr("r", op[3]).attr("fill", op[4]), op[5]);
    } else if (t === "cs") {
      flApply(g.append("circle").attr("cx", op[1]).attr("cy", op[2]).attr("r", op[3]).attr("fill", "none")
        .attr("stroke", op[4]).attr("stroke-width", op[5]), op[6]);
    } else if (t === "e") {
      flApply(g.append("ellipse").attr("cx", op[1]).attr("cy", op[2]).attr("rx", op[3]).attr("ry", op[4])
        .attr("fill", op[5]), op[6]);
    } else if (t === "s") {
      flApply(g.append("path").attr("d", flStar(op[1], op[2], op[3], op[5], op[6], op[7])).attr("fill", op[4]), op[8]);
    } else if (t === "m") {
      // crescent: a disc with a second disc cut out of it
      const id = pkUid("cr"), R = op[3];
      const mk = g.append("mask").attr("id", id).attr("maskUnits", "userSpaceOnUse")
        .attr("x", op[1] - R - 2).attr("y", op[2] - R - 2).attr("width", 2 * R + 4).attr("height", 2 * R + 4);
      mk.append("rect").attr("x", op[1] - R - 2).attr("y", op[2] - R - 2).attr("width", 2 * R + 4)
        .attr("height", 2 * R + 4).attr("fill", "#fff");
      mk.append("circle").attr("cx", op[4]).attr("cy", op[5]).attr("r", op[6]).attr("fill", "#000");
      g.append("circle").attr("cx", op[1]).attr("cy", op[2]).attr("r", R).attr("fill", op[7])
        .attr("mask", `url(#${id})`);
    } else if (t === "l") {
      flApply(g.append("line").attr("x1", op[1]).attr("y1", op[2]).attr("x2", op[3]).attr("y2", op[4])
        .attr("stroke", op[5]).attr("stroke-width", op[6]), op[7]);
    } else if (t === "d") {
      flApply(g.append("path").attr("d", op[1]).attr("fill", op[2] || "none"), op[3]);
    } else if (t === "t") {
      const x = op[6] || {};
      const tx = g.append("text").attr("x", op[1]).attr("y", op[2]).attr("text-anchor", "middle")
        .attr("dominant-baseline", "central").attr("fill", op[4]).style("font-size", op[5] + "px")
        .style("font-family", x.ff || "'Noto Naskh Arabic', 'Geeza Pro', 'Arial', sans-serif")
        .style("font-weight", x.fw || "normal").text(op[3]);
      if (x.tl) tx.attr("textLength", x.tl).attr("lengthAdjust", "spacingAndGlyphs");
    } else if (t === "g") {
      flDrawOps(g.append("g").attr("transform", op[1]), op[2], vw, vh);
    } else if (t === "k") {
      const id = pkUid("fk");
      g.append("clipPath").attr("id", id).append("path").attr("d", op[1]);
      flDrawOps(g.append("g").attr("clip-path", `url(#${id})`), op[2], vw, vh);
    } else if (t === "uj") {
      flUnion(g, op[1], op[2], op[3], op[4]);
    } else if (t === "sun") {
      const x = op[7] || {};
      flApply(g.append("path").attr("d", flSun(op[1], op[2], op[3], op[4], op[5], x.hw)).attr("fill", op[6]), x);
      flApply(g.append("circle").attr("cx", op[1]).attr("cy", op[2]).attr("r", op[3]).attr("fill", op[6]), x);
    } else if (t === "ring") {
      for (let i = 0; i < op[4]; i++) {
        const a = -Math.PI / 2 + i * 2 * Math.PI / op[4];
        g.append("path").attr("d", flStar(op[1] + op[3] * Math.cos(a), op[2] + op[3] * Math.sin(a), op[5]))
          .attr("fill", op[6]);
      }
    }
  });
}

// ---- the chart ---------------------------------------------------------------------------
function flRender() {
  const vw = spec[0], vh = spec[1], outline = spec[3];
  const aspect = vh / vw;
  const hasPole = !!o.pole;
  const calm = pkCalm;
  const waving = o.wave !== false && !calm;
  const strength = Math.max(0, pkNum(o.waveStrength, 1));
  const speed = Math.max(0, pkNum(o.waveSpeed, 1));
  const titleFs = pkPx(o.titleFontSize, 16);
  const hasTitle = o.titleText !== null && o.titleText !== undefined && o.titleText !== "";
  const bottomSpace = hasTitle ? titleFs + 24 : 10;
  const poleW = hasPole ? 8 : 0, poleGap = hasPole ? 2 : 0;
  const topSpace = hasPole ? 26 : 14;

  // size of the flag
  const availW = Math.max(30, W - 28 - poleW - poleGap);
  const availH = Math.max(20, H - bottomSpace - topSpace - (hasPole ? 40 : 14));
  let fw = Math.min(availW, availH / aspect / (waving ? 1.1 : 1));
  if (o.flagWidth) fw = Math.min(pkPx(o.flagWidth, fw), availW);
  else fw = Math.min(fw, 640);
  const fh = fw * aspect;
  const amp = waving ? fh * 0.045 * strength : 0;

  const blockW = poleW + poleGap + fw;
  // whole pixels: the strips of a waving flag must start on pixel boundaries,
  // or the layers of the flag bleed through their anti-aliased edges
  const fx = Math.round((W - blockW) / 2 + poleW + poleGap);
  const blockH = hasPole ? fh + 40 : fh;
  const fy = Math.max(topSpace, (H - bottomSpace - blockH) / 2 + (hasPole ? 6 : 0));
  const poleTop = fy - 12, poleBottom = hasPole ? Math.min(H - bottomSpace - 4, fy + fh + 140) : 0;

  const radius = Math.max(0, pkNum(o.cornerRadius, 0));
  const bw = Math.max(0, pkNum(o.borderWidth, 1));
  const borderColor = o.borderColor || null;

  // the flag itself, drawn once in <defs> and shown through <use>
  const defs = svg.append("defs");
  const flagG = defs.append("g").attr("id", uid + "f");
  const body = flagG.append("g").attr("transform", `scale(${fw / vw},${fh / vh})`);
  if (!outline) {
    body.append("clipPath").attr("id", uid + "c").append("rect").attr("width", vw).attr("height", vh)
      .attr("rx", radius * vw / fw).attr("ry", radius * vh / fh);
    flDrawOps(body.append("g").attr("clip-path", `url(#${uid}c)`), spec[2], vw, vh);
    if (borderColor && bw > 0) {
      flagG.append("rect").attr("x", bw / 2).attr("y", bw / 2).attr("width", fw - bw).attr("height", fh - bw)
        .attr("rx", Math.max(0, radius - bw / 2)).attr("fill", "none").attr("stroke", borderColor).attr("stroke-width", bw);
    }
  } else {
    flDrawOps(body, spec[2], vw, vh);
  }
  // the shape of the flag, for the shading of the folds
  let shapeMask = null;
  if (outline || radius > 0) {
    shapeMask = uid + "m";
    const mk = defs.append("mask").attr("id", shapeMask).attr("maskUnits", "userSpaceOnUse")
      .attr("x", -10).attr("y", -10).attr("width", fw + 20).attr("height", fh + 20);
    if (outline) {
      mk.append("g").attr("transform", `scale(${fw / vw},${fh / vh})`).append("path").attr("d", outline.d)
        .attr("transform", outline.t || null).attr("fill", "#fff").attr("stroke", "#fff")
        .attr("stroke-width", outline.w || 0).attr("stroke-linejoin", "miter");
    } else {
      mk.append("rect").attr("width", fw).attr("height", fh).attr("rx", radius).attr("fill", "#fff");
    }
  }

  const shadow = o.shadow !== false;
  if (shadow) {
    defs.append("filter").attr("id", uid + "sh").attr("x", "-10%").attr("y", "-15%").attr("width", "125%").attr("height", "140%")
      .append("feDropShadow").attr("dx", 0).attr("dy", Math.max(2, fh * 0.02)).attr("stdDeviation", Math.max(2, fh * 0.025))
      .attr("flood-color", "#000").attr("flood-opacity", 0.22);
  }

  // ---- pole --------------------------------------------------------------------------------
  if (hasPole) {
    const pc = o.poleColor || "#8a8f98";
    const lg = defs.append("linearGradient").attr("id", uid + "pg").attr("x1", 0).attr("x2", 1);
    lg.append("stop").attr("offset", "0%").attr("stop-color", d3.color(pc).darker(0.6));
    lg.append("stop").attr("offset", "45%").attr("stop-color", d3.color(pc).brighter(0.9));
    lg.append("stop").attr("offset", "100%").attr("stop-color", d3.color(pc).darker(0.9));
    const px = fx - poleGap - poleW;
    svg.append("rect").attr("x", px).attr("y", poleTop).attr("width", poleW).attr("height", poleBottom - poleTop)
      .attr("rx", 2).attr("fill", `url(#${uid}pg)`);
    svg.append("circle").attr("cx", px + poleW / 2).attr("cy", poleTop - 4).attr("r", poleW * 0.9).attr("fill", "#d4af37")
      .attr("stroke", d3.color("#d4af37").darker(0.8)).attr("stroke-width", 1);
    svg.append("rect").attr("x", px - 8).attr("y", poleBottom - 6).attr("width", poleW + 16).attr("height", 6)
      .attr("rx", 2).attr("fill", d3.color(pc).darker(0.5));
  }

  // ---- the flag on screen ------------------------------------------------------------------
  const outer = svg.append("g").attr("transform", `translate(${fx},${fy})`);
  const holder = outer.append("g").attr("filter", shadow ? `url(#${uid}sh)` : null);
  // Waving: the flag is cut into narrow vertical strips, each one sheared so
  // that its edges follow the wave; a gradient across the flag lights the folds.
  const strips = [];
  let shadeStops = null, edges = null;
  if (waving) {
    const sw = fw < 240 ? 2 : fw < 480 ? 3 : 4;
    const n = Math.ceil(fw / sw - 1e-6);
    edges = d3.range(n + 1).map(i => Math.min(fw, i * sw));
    const grad = defs.append("linearGradient").attr("id", uid + "lg").attr("gradientUnits", "userSpaceOnUse")
      .attr("x1", 0).attr("x2", fw).attr("y1", 0).attr("y2", 0);
    shadeStops = edges.map(x => grad.append("stop").attr("offset", x / fw).attr("stop-color", "#000").attr("stop-opacity", 0));
    for (let i = 0; i < n; i++) {
      const x0 = edges[i];
      // strips overlap their right neighbour by half a pixel to hide the seams
      defs.append("clipPath").attr("id", uid + "s" + i).append("rect")
        .attr("x", x0).attr("y", -fh).attr("width", edges[i + 1] - x0 + (i < n - 1 ? 1 : 0)).attr("height", fh * 3);
      const g = holder.append("g").attr("clip-path", `url(#${uid}s${i})`);
      g.append("use").attr("href", `#${uid}f`);
      strips.push({ g, x0, x1: edges[i + 1] });
    }
    // the shading is part of the flag, so overlapping strips show the same pixels
    const shade = flagG.append("rect").attr("width", fw).attr("height", fh).attr("fill", `url(#${uid}lg)`);
    if (shapeMask) shade.attr("mask", `url(#${shapeMask})`);
  } else {
    holder.append("use").attr("href", `#${uid}f`);
  }

  const hit = outer.append("rect").attr("x", 0).attr("y", -amp).attr("width", fw).attr("height", fh + 2 * amp)
    .attr("fill", "transparent").style("cursor", "pointer");
  hit.append("title").text(o.name || "");

  if (hasTitle) {
    const ty = (hasPole ? poleBottom : fy + fh + amp) + 18 + titleFs * 0.8;
    svg.append("text").attr("x", W / 2).attr("y", Math.min(H - 6, ty)).attr("text-anchor", "middle")
      .style("font-size", titleFs + "px").style("font-weight", 600).style("fill", titleColor).text(o.titleText);
  }

  // ---- motion ------------------------------------------------------------------------------
  const animate = o.animate !== false && !calm;
  const enter = pkTween(animate ? 0 : 1);
  const gust = pkTween(1);
  const k = 2 * Math.PI / (fw * 0.8);
  const omega = 3.2 * speed;
  const hoistDrop = hasPole ? Math.max(0, poleBottom - 10 - fh - fy) : 0;
  let last = null;

  function frame(now) {
    const e = enter.get(now);
    const g = gust.get(now);
    const key = waving ? null : e.toFixed(4);
    if (key !== null && key === last) return;
    last = key;
    if (hasPole) {
      outer.attr("transform", `translate(${fx},${fy + (1 - e) * hoistDrop})`);
    } else {
      const sx = 0.06 + 0.94 * e;
      outer.attr("transform", `translate(${fx},${fy}) scale(${sx},1)`).attr("opacity", Math.min(1, e * 3));
    }
    if (!waving) return;
    const t = now / 1000;
    const a = amp * g * (hasPole ? (0.25 + 0.75 * e) : e);
    const lit = Math.min(1, a / Math.max(1, amp)) * Math.min(1.4, strength);
    // height of the cloth and its slope at x (the hoist stays still)
    const wave = x => {
      const ramp = Math.pow(x / fw, 0.85), ph = k * x - omega * t;
      return [a * ramp * (Math.sin(ph) + 0.25 * Math.sin(0.6 * ph + 1.3)), Math.cos(ph) * ramp];
    };
    const at = edges.map(wave);
    strips.forEach((s, i) => {
      const y0 = at[i][0], y1 = at[i + 1][0];
      const b = (y1 - y0) / (s.x1 - s.x0);
      s.g.attr("transform", `matrix(1,${b.toFixed(5)},0,1,0,${(y0 - b * s.x0).toFixed(2)})`);
    });
    shadeStops.forEach((st, i) => {
      const sl = at[i][1] * lit;
      if (sl >= 0) st.attr("stop-color", "#000").attr("stop-opacity", (0.2 * sl).toFixed(3));
      else st.attr("stop-color", "#fff").attr("stop-opacity", (-0.17 * sl).toFixed(3));
    });
  }

  const loop = pkLoop(svg, frame);
  loop.onVisible(() => { if (animate) enter.set(1, hasPole ? 1800 : 1100, d3.easeCubicOut); });

  let hovering = false;
  hit.on("mouseenter", () => { hovering = true; gust.set(1.8, 500); })
    .on("mouseleave", () => { hovering = false; gust.set(1, 900); })
    .on("click", () => {
      gust.set(2.4, 150);
      ddplotTrack(d3.timeout(() => gust.set(hovering ? 1.8 : 1, 700), 250));
      send("clicked", o.clicked || null);
    });
}
