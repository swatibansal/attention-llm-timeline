/* Static / lightly-animated SVG visuals — one renderer per mechanism id.
   Interactive heavyweights (scaled-dot-product, rope, gqa, linear-attention,
   delta-rule) live in their own modules and register into the same map. */

window.Visuals = window.Visuals || {};

/* ---------- shared helpers ---------- */

const V = (function () {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs, children) {
    const e = document.createElementNS(SVG_NS, tag);
    for (const k in (attrs || {})) e.setAttribute(k, attrs[k]);
    (children || []).forEach(c => e.appendChild(c));
    return e;
  }
  function htmlEl(tag, attrs, text) {
    const e = document.createElement(tag);
    for (const k in (attrs || {})) {
      if (k === "class") e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (text) e.textContent = text;
    return e;
  }
  function text(x, y, str, attrs) {
    const t = svgEl("text", Object.assign({ x, y, fill: "#9aa7b4", "font-size": 11 }, attrs || {}));
    t.textContent = str;
    return t;
  }
  function caption(container, str) {
    container.appendChild(htmlEl("p", { class: "visual-caption" }, str));
  }
  function controls(container) {
    const c = htmlEl("div", { class: "visual-controls" });
    container.appendChild(c);
    return c;
  }
  // deterministic pseudo-random in [0,1) — stable across loads
  function prand(i, j, seed) {
    const x = Math.sin((i + 1) * 127.1 + (j + 1) * 311.7 + (seed || 0) * 74.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function heatColor(v) { // v in [0,1] -> dark blue -> bright warm
    const r = Math.round(20 + v * 235);
    const g = Math.round(30 + v * 130);
    const b = Math.round(60 + (1 - v) * 120);
    return `rgb(${r},${g},${b})`;
  }
  function bar(x, y, w, h, fill, label, labelStr) {
    const g = svgEl("g");
    g.appendChild(svgEl("rect", { x, y, width: w, height: h, fill, rx: 3 }));
    if (labelStr) g.appendChild(text(x + w + 6, y + h / 2 + 4, labelStr));
    if (label) g.appendChild(text(x, y - 5, label));
    return g;
  }
  return { svgEl, htmlEl, text, caption, controls, prand, heatColor, bar, SVG_NS };
})();
window.VisualHelpers = V;

/* ---------- 1. Bahdanau: animated alignment lines ---------- */

window.Visuals["bahdanau-attention"] = function (container) {
  const src = ["Der", "Hund", "jagt", "die", "Katze"];
  const tgt = ["The", "dog", "chases", "the", "cat"];
  // plausible soft alignments (row = target step, col = source token)
  const align = [
    [0.7, 0.1, 0.05, 0.1, 0.05],
    [0.1, 0.75, 0.05, 0.05, 0.05],
    [0.05, 0.1, 0.75, 0.05, 0.05],
    [0.05, 0.05, 0.1, 0.7, 0.1],
    [0.05, 0.05, 0.05, 0.1, 0.75]
  ];
  const W = 460, H = 170, xStep = 84, x0 = 60;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  const lines = V.svgEl("g");
  svg.appendChild(lines);
  src.forEach((w, i) => {
    svg.appendChild(V.svgEl("rect", { x: x0 + i * xStep - 26, y: 18, width: 52, height: 24, rx: 5, fill: "#1c2330", stroke: "#2d3646" }));
    svg.appendChild(V.text(x0 + i * xStep, 34, w, { "text-anchor": "middle", fill: "#e6edf3" }));
  });
  const tgtEls = tgt.map((w, i) => {
    svg.appendChild(V.svgEl("rect", { x: x0 + i * xStep - 26, y: 128, width: 52, height: 24, rx: 5, fill: "#1c2330", stroke: "#2d3646" }));
    const t = V.text(x0 + i * xStep, 144, w, { "text-anchor": "middle", fill: "#6e7b8a" });
    svg.appendChild(t);
    return t;
  });
  V.text(8, 34, "source", { "font-size": 9 }).setAttribute("fill", "#6e7b8a");
  svg.appendChild(V.text(6, 34, "source", { "font-size": 9 }));
  svg.appendChild(V.text(6, 144, "target", { "font-size": 9 }));
  let step = 0;
  function draw() {
    lines.textContent = "";
    align[step].forEach((wgt, i) => {
      lines.appendChild(V.svgEl("line", {
        x1: x0 + i * xStep, y1: 42, x2: x0 + step * xStep, y2: 128,
        stroke: "#4ecdc4", "stroke-width": (wgt * 9).toFixed(1), opacity: 0.25 + wgt
      }));
    });
    tgtEls.forEach((t, i) => t.setAttribute("fill", i === step ? "#e6edf3" : "#6e7b8a"));
    step = (step + 1) % tgt.length;
  }
  draw();
  setInterval(draw, 1400);
  container.appendChild(svg);
  V.caption(container, "As the decoder writes each target word, line thickness = softmax attention weight over the source. The decoder learned where to look — nobody drew these alignments by hand.");
};

/* ---------- 2. Learned absolute PE: the table that ends ---------- */

window.Visuals["learned-absolute-pe"] = function (container) {
  const W = 460, H = 180;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  // token + position addition
  svg.appendChild(V.svgEl("rect", { x: 20, y: 20, width: 90, height: 26, rx: 5, fill: "#1c2330", stroke: "#ff6b6b" }));
  svg.appendChild(V.text(65, 37, "token emb", { "text-anchor": "middle", fill: "#e6edf3" }));
  svg.appendChild(V.text(122, 37, "+", { "font-size": 16, fill: "#e6edf3" }));
  svg.appendChild(V.svgEl("rect", { x: 138, y: 20, width: 100, height: 26, rx: 5, fill: "#1c2330", stroke: "#4ecdc4" }));
  svg.appendChild(V.text(188, 37, "pos emb [17]", { "text-anchor": "middle", fill: "#e6edf3" }));
  svg.appendChild(V.text(250, 37, "=", { "font-size": 16, fill: "#e6edf3" }));
  svg.appendChild(V.svgEl("rect", { x: 266, y: 20, width: 80, height: 26, rx: 5, fill: "#1c2330", stroke: "#9aa7b4" }));
  svg.appendChild(V.text(306, 37, "input", { "text-anchor": "middle", fill: "#e6edf3" }));
  // the lookup table
  const rows = 8, ty = 66;
  for (let i = 0; i < rows; i++) {
    const y = ty + i * 11;
    svg.appendChild(V.svgEl("rect", { x: 60, y, width: 130, height: 9, rx: 2, fill: V.heatColor(V.prand(i, 3)) , opacity: 0.75 }));
  }
  svg.appendChild(V.text(60, 62, "learned position table"));
  svg.appendChild(V.text(196, ty + 9, "0", { "font-size": 9 }));
  svg.appendChild(V.text(196, ty + rows * 11, "1,023", { "font-size": 9 }));
  svg.appendChild(V.svgEl("line", { x1: 56, y1: ty + rows * 11 + 6, x2: 194, y2: ty + rows * 11 + 6, stroke: "#ff6b6b", "stroke-dasharray": "4 3" }));
  svg.appendChild(V.text(60, ty + rows * 11 + 20, "table ends here", { fill: "#ff6b6b" }));
  // position 20,000 falling off
  svg.appendChild(V.svgEl("rect", { x: 290, y: ty + 30, width: 120, height: 26, rx: 5, fill: "none", stroke: "#ff6b6b", "stroke-dasharray": "5 4" }));
  svg.appendChild(V.text(350, ty + 47, "position 20,000?", { "text-anchor": "middle", fill: "#ff6b6b" }));
  svg.appendChild(V.text(290, ty + 74, "no row exists — an untrained", { "font-size": 10 }));
  svg.appendChild(V.text(290, ty + 87, "random vector. Hard ceiling.", { "font-size": 10 }));
  container.appendChild(svg);
  V.caption(container, "A vocabulary of positions: each position index has its own learned vector, added to the token embedding. Ask for a position past the table and there is simply nothing there.");
};

/* ---------- 4. Sinusoidal PE: wave stack + position cursor ---------- */

window.Visuals["sinusoidal-pe"] = function (container) {
  const W = 460, H = 190, waves = 4, trainLen = 60, maxPos = 100;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  const plotW = 330, x0 = 14;
  const colors = ["#ff9f43", "#4ecdc4", "#a78bfa", "#6bcb77"];
  for (let w = 0; w < waves; w++) {
    const wavelength = 8 * Math.pow(3, w);
    const yMid = 26 + w * 34;
    let d = "";
    for (let px = 0; px <= plotW; px += 2) {
      const pos = (px / plotW) * maxPos;
      const y = yMid - Math.sin((2 * Math.PI * pos) / wavelength) * 12;
      d += (px === 0 ? "M" : "L") + (x0 + px) + " " + y.toFixed(1) + " ";
    }
    svg.appendChild(V.svgEl("path", { d, fill: "none", stroke: colors[w], "stroke-width": 1.5, opacity: 0.9 }));
  }
  // trained-region shading
  const trainX = x0 + (trainLen / maxPos) * plotW;
  svg.appendChild(V.svgEl("rect", { x: trainX, y: 8, width: x0 + plotW - trainX, height: 150, fill: "#ff6b6b", opacity: 0.08 }));
  svg.appendChild(V.svgEl("line", { x1: trainX, y1: 8, x2: trainX, y2: 158, stroke: "#ff6b6b", "stroke-dasharray": "4 3" }));
  svg.appendChild(V.text(trainX + 4, 170, "past training length: encoding exists, model never trained there", { "font-size": 9, fill: "#ff6b6b" }));
  const cursor = V.svgEl("line", { x1: x0, y1: 8, x2: x0, y2: 158, stroke: "#e6edf3", "stroke-width": 1 });
  svg.appendChild(cursor);
  // fingerprint bars
  const fpX = 372;
  svg.appendChild(V.text(fpX, 18, "fingerprint", { "font-size": 9 }));
  const fpBars = [];
  for (let w = 0; w < waves; w++) {
    const b = V.svgEl("rect", { x: fpX, y: 26 + w * 34 - 6, width: 10, height: 12, fill: colors[w] });
    svg.appendChild(b);
    fpBars.push(b);
  }
  container.appendChild(svg);
  const c = V.controls(container);
  const lbl = V.htmlEl("span", {}, "position: 0");
  const slider = V.htmlEl("input", { type: "range", min: 0, max: maxPos, value: 0 });
  slider.addEventListener("input", () => {
    const pos = +slider.value;
    lbl.textContent = "position: " + pos + (pos > trainLen ? "  (beyond training!)" : "");
    cursor.setAttribute("x1", x0 + (pos / maxPos) * plotW);
    cursor.setAttribute("x2", x0 + (pos / maxPos) * plotW);
    fpBars.forEach((b, w) => {
      const wavelength = 8 * Math.pow(3, w);
      const v = Math.sin((2 * Math.PI * pos) / wavelength);
      b.setAttribute("width", 6 + Math.abs(v) * 34);
      b.setAttribute("opacity", 0.4 + Math.abs(v) * 0.6);
    });
  });
  c.appendChild(slider); c.appendChild(lbl);
  V.caption(container, "Fast and slow waves together give every position a unique fingerprint — defined at any length. Slide past the shaded region: the fingerprint still exists, but the model never learned to use it.");
};

/* ---------- Transformer-XL: cached segment + relative ruler ---------- */

window.Visuals["transformer-xl"] = function (container) {
  const W = 470, H = 190, tokW = 24, y0 = 46;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  // segment 1 (cached, frozen)
  svg.appendChild(V.text(24, 30, "segment 1 — cached, frozen (no gradients)", { "font-size": 9, fill: "#4ecdc4" }));
  for (let i = 0; i < 8; i++) {
    svg.appendChild(V.svgEl("rect", { x: 24 + i * tokW, y: y0, width: tokW - 3, height: 22, rx: 3, fill: "#12303a", stroke: "#4ecdc4", "stroke-dasharray": "3 2" }));
  }
  // segment 2 (live)
  svg.appendChild(V.text(250, 30, "segment 2 — being processed", { "font-size": 9, fill: "#e6edf3" }));
  for (let i = 0; i < 8; i++) {
    svg.appendChild(V.svgEl("rect", { x: 250 + i * tokW, y: y0, width: tokW - 3, height: 22, rx: 3, fill: "#1c2330", stroke: "#9aa7b4" }));
  }
  // attention arcs from a live token back into the cache
  const qx = 250 + 5 * tokW + 10;
  [[1, 0.9], [3, 0.6], [6, 0.4]].forEach(([i, op]) => {
    const tx = 24 + i * tokW + 10;
    svg.appendChild(V.svgEl("path", {
      d: `M ${qx} ${y0} C ${qx} ${y0 - 34}, ${tx} ${y0 - 34}, ${tx} ${y0}`,
      fill: "none", stroke: "#4ecdc4", "stroke-width": 1.6, opacity: op
    }));
  });
  svg.appendChild(V.svgEl("circle", { cx: qx, cy: y0 + 11, r: 3, fill: "#ff9f43" }));
  svg.appendChild(V.text(24, y0 + 44, "attention reaches across the boundary into the cached past", { "font-size": 9 }));
  // relative ruler
  const ry = y0 + 66;
  svg.appendChild(V.text(24, ry, "absolute positions (restart each segment):", { "font-size": 9, fill: "#ff6b6b" }));
  svg.appendChild(V.text(280, ry, "0 1 2 3 …   0 1 2 3 …  ✗", { "font-size": 9, fill: "#ff6b6b", "font-family": "monospace" }));
  svg.appendChild(V.text(24, ry + 20, "relative distances (valid across segments):", { "font-size": 9, fill: "#6bcb77" }));
  svg.appendChild(V.text(280, ry + 20, "…  −3 −2 −1  me  ✓", { "font-size": 9, fill: "#6bcb77", "font-family": "monospace" }));
  svg.appendChild(V.text(24, ry + 44, "Jan 2019: position goes relative, the past becomes a cache — both ideas outlive the model.", { "font-size": 9, fill: "#9aa7b4" }));
  container.appendChild(svg);
  V.caption(container, "The previous segment stays visible as frozen memory, and attention scores depend on how far back a token is — not on coordinates that reset every segment. Extends context; doesn't shrink the bill.");
};

/* ---------- 5. Sparse Transformer: strided vs fixed masks ---------- */

window.Visuals["sparse-transformer"] = function (container) {
  const n = 16, cell = 13, pad = 30;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${n * cell + pad + 10} ${n * cell + 42}`, width: n * cell + pad + 10 });
  const g = V.svgEl("g");
  svg.appendChild(g);
  svg.appendChild(V.text(pad, n * cell + 26, "query position ↓  ·  key position →", { "font-size": 9 }));
  function draw(mode) {
    g.textContent = "";
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let lit = (i - j) < 3; // local band
      if (mode === "strided") lit = lit || (j % 4 === 0);
      else lit = lit || (Math.floor(j / 4) === Math.floor(i / 4) - 1 && j % 4 >= 2) || (j % 4 === 3);
      g.appendChild(V.svgEl("rect", {
        x: pad + j * cell, y: 6 + i * cell, width: cell - 1, height: cell - 1,
        fill: lit ? "#a78bfa" : "#161b22", opacity: lit ? 0.9 : 1, stroke: "#0d1117"
      }));
    }
  }
  draw("strided");
  container.appendChild(svg);
  const c = V.controls(container);
  ["strided", "fixed"].forEach(mode => {
    const b = V.htmlEl("button", {}, mode + " pattern");
    b.addEventListener("click", () => draw(mode));
    c.appendChild(b);
  });
  V.caption(container, "Only the lit cells are computed — a local band plus a hand-drawn stencil, O(n·√n) instead of O(n²). Any pair still connects within a few layers, but the stencil is a guess, not a learned choice.");
};

/* ---------- 6. MQA: shared K/V ---------- */

window.Visuals["mqa"] = function (container) {
  const W = 470, H = 210;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  function heads(x0, title, kvCount, color) {
    svg.appendChild(V.text(x0, 16, title, { fill: "#e6edf3", "font-weight": "bold" }));
    for (let i = 0; i < 8; i++) {
      const x = x0 + (i % 4) * 46, y = 28 + Math.floor(i / 4) * 30;
      svg.appendChild(V.svgEl("rect", { x, y, width: 38, height: 20, rx: 4, fill: "#1c2330", stroke: "#9aa7b4" }));
      svg.appendChild(V.text(x + 19, y + 14, "Q" + (i + 1), { "text-anchor": "middle", "font-size": 9 }));
    }
    for (let k = 0; k < kvCount; k++) {
      const kvw = kvCount === 1 ? 170 : 38, x = kvCount === 1 ? x0 + 6 : x0 + k * 46 - (k > 3 ? 184 : 0);
      const y = kvCount === 1 ? 106 : 106 + (k > 3 ? 30 : 0);
      svg.appendChild(V.svgEl("rect", { x, y, width: kvw, height: 22, rx: 4, fill: "#1c2330", stroke: color, "stroke-width": 2 }));
      svg.appendChild(V.text(x + kvw / 2, y + 15, kvCount === 1 ? "one shared K, V" : "K,V " + (k + 1), { "text-anchor": "middle", "font-size": 9, fill: color }));
    }
    // wires
    for (let i = 0; i < 8; i++) {
      const x = x0 + (i % 4) * 46 + 19, y = 48 + Math.floor(i / 4) * 30;
      const tx = kvCount === 1 ? x0 + 91 : x0 + (i % 4) * 46 + 19;
      const ty = kvCount === 1 ? 106 : 106 + (i > 3 ? 30 : 0);
      svg.appendChild(V.svgEl("line", { x1: x, y1: y, x2: tx, y2: ty, stroke: color, opacity: 0.45 }));
    }
  }
  heads(18, "MHA: 8 private K/V", 8, "#9aa7b4");
  heads(268, "MQA: 1 shared K/V", 1, "#ffd166");
  // cache bars
  svg.appendChild(V.text(18, 178, "KV cache:"));
  svg.appendChild(V.svgEl("rect", { x: 85, y: 168, width: 160, height: 12, rx: 3, fill: "#9aa7b4" }));
  svg.appendChild(V.text(250, 178, "8×", { "font-size": 10 }));
  svg.appendChild(V.svgEl("rect", { x: 85, y: 186, width: 20, height: 12, rx: 3, fill: "#ffd166" }));
  svg.appendChild(V.text(110, 196, "1× — an 8× shrink", { "font-size": 10, fill: "#ffd166" }));
  container.appendChild(svg);
  V.caption(container, "Eight query heads keep asking different questions, but they now all consult the same single K/V notebook. The cache shrinks by the head count — and the heads lose the ability to remember differently.");
};

/* ---------- 7. Sliding window: band + receptive-field cone ---------- */

window.Visuals["sliding-window"] = function (container) {
  const n = 16, cell = 12, pad = 24;
  const svg = V.svgEl("svg", { viewBox: `0 0 460 ${n * cell + 30}`, width: 460 });
  const g = V.svgEl("g");
  svg.appendChild(g);
  function draw(w) {
    g.textContent = "";
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      const lit = (i - j) < w;
      g.appendChild(V.svgEl("rect", {
        x: pad + j * cell, y: 8 + i * cell, width: cell - 1, height: cell - 1,
        fill: lit ? "#a78bfa" : "#161b22", stroke: "#0d1117"
      }));
    }
  }
  draw(4);
  // receptive field cone
  const cx = 300;
  svg.appendChild(V.text(cx, 20, "receptive field across layers", { "font-size": 10 }));
  for (let L = 0; L < 4; L++) {
    const y = 36 + L * 38;
    const reach = (L + 1) * 32;
    svg.appendChild(V.svgEl("polygon", {
      points: `${cx + 70},${y} ${cx + 70 - reach},${y + 30} ${cx + 70 + 8},${y + 30}`,
      fill: "#4ecdc4", opacity: 0.12 + L * 0.08
    }));
    svg.appendChild(V.text(cx + 84, y + 22, "layer " + (L + 1) + " sees ~" + ((L + 1)) + "·w back", { "font-size": 9 }));
  }
  container.appendChild(svg);
  const c = V.controls(container);
  const lbl = V.htmlEl("span", {}, "window w = 4");
  const slider = V.htmlEl("input", { type: "range", min: 2, max: 12, value: 4 });
  slider.addEventListener("input", () => { lbl.textContent = "window w = " + slider.value; draw(+slider.value); });
  c.appendChild(slider); c.appendChild(lbl);
  V.caption(container, "Each token attends only inside the band — O(n·w). Distant information arrives only by relaying through layers (the cone): possible, but lossy, like a game of telephone.");
};

/* ---------- 9. Top-k: zeroing the tail ---------- */

window.Visuals["topk-attention"] = function (container) {
  const n = 24, W = 460, bw = 15;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} 160`, width: W });
  // deterministic softmax-ish row: few winners, long tail
  const raw = [];
  for (let i = 0; i < n; i++) raw.push(Math.exp(4 * V.prand(i, 7) * V.prand(i, 13)));
  const sorted = raw.slice().sort((a, b) => b - a);
  const sum = sorted.reduce((a, b) => a + b, 0);
  const probs = sorted.map(v => v / sum);
  const bars = [];
  probs.forEach((p, i) => {
    const b = V.svgEl("rect", { x: 16 + i * bw + 1, y: 110 - p * 340, width: bw - 3, height: p * 340, fill: "#a78bfa", rx: 2 });
    svg.appendChild(b);
    bars.push(b);
  });
  svg.appendChild(V.svgEl("line", { x1: 14, y1: 110, x2: 16 + n * bw, y2: 110, stroke: "#2d3646" }));
  svg.appendChild(V.text(16, 126, "softmax weights, sorted — mass concentrates in a few winners", { "font-size": 10 }));
  const keptLbl = V.text(16, 148, "", { fill: "#e6edf3" });
  svg.appendChild(keptLbl);
  container.appendChild(svg);
  const c = V.controls(container);
  const lbl = V.htmlEl("span", {}, "");
  const slider = V.htmlEl("input", { type: "range", min: 1, max: n, value: n });
  function update() {
    const k = +slider.value;
    let kept = 0;
    bars.forEach((b, i) => {
      const drop = i >= k;
      b.setAttribute("fill", drop ? "#2d3646" : "#a78bfa");
      if (!drop) kept += probs[i];
    });
    lbl.textContent = "k = " + k;
    keptLbl.textContent = "attention mass kept: " + (kept * 100).toFixed(1) + "% — the output barely moves until k gets tiny";
  }
  slider.addEventListener("input", update);
  update();
  c.appendChild(slider); c.appendChild(lbl);
  V.caption(container, "Keep only the k largest scores and renormalize. The tail carried almost nothing — the empirical fact behind every learned-sparsity method after 2021. (You still computed every score to find the winners: memory saved, FLOPs not.)");
};

/* ---------- 12. ALiBi: distance penalty + extrapolation chart ---------- */

window.Visuals["alibi"] = function (container) {
  const n = 14, cell = 13, pad = 20;
  const svg = V.svgEl("svg", { viewBox: `0 0 470 ${n * cell + 40}`, width: 470 });
  const g = V.svgEl("g");
  svg.appendChild(g);
  function draw(slope) {
    g.textContent = "";
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      const penalty = Math.min(1, (i - j) * slope);
      g.appendChild(V.svgEl("rect", {
        x: pad + j * cell, y: 8 + i * cell, width: cell - 1, height: cell - 1,
        fill: "#4ecdc4", opacity: Math.max(0.06, 1 - penalty), stroke: "#0d1117"
      }));
    }
  }
  draw(0.15);
  // perplexity vs length chart
  const cx = 236, cw = 210, cy = 10, ch = 130;
  svg.appendChild(V.svgEl("rect", { x: cx, y: cy, width: cw, height: ch, fill: "none", stroke: "#2d3646" }));
  svg.appendChild(V.text(cx + 4, cy + 12, "perplexity vs length", { "font-size": 9 }));
  const trainX = cx + cw * 0.4;
  svg.appendChild(V.svgEl("line", { x1: trainX, y1: cy, x2: trainX, y2: cy + ch, stroke: "#9aa7b4", "stroke-dasharray": "3 3" }));
  svg.appendChild(V.text(trainX - 28, cy + ch + 12, "train length", { "font-size": 8 }));
  // sinusoidal/RoPE blow up past train length
  let dBlow = `M ${cx + 8} ${cy + ch - 24}`;
  for (let px = 8; px <= cw - 8; px += 4) {
    const frac = px / cw;
    const y = frac < 0.4 ? cy + ch - 24 : cy + ch - 24 - Math.pow((frac - 0.4) * 3.2, 2.4) * 90;
    dBlow += ` L ${cx + px} ${Math.max(cy + 6, y)}`;
  }
  svg.appendChild(V.svgEl("path", { d: dBlow, fill: "none", stroke: "#ff6b6b", "stroke-width": 1.6 }));
  svg.appendChild(V.text(cx + cw - 96, cy + 24, "sinusoidal / RoPE", { "font-size": 8, fill: "#ff6b6b" }));
  svg.appendChild(V.svgEl("line", { x1: cx + 8, y1: cy + ch - 20, x2: cx + cw - 8, y2: cy + ch - 16, stroke: "#4ecdc4", "stroke-width": 1.6 }));
  svg.appendChild(V.text(cx + cw - 60, cy + ch - 24, "ALiBi: flat", { "font-size": 8, fill: "#4ecdc4" }));
  container.appendChild(svg);
  const c = V.controls(container);
  const lbl = V.htmlEl("span", {}, "head slope: 0.15 (mid-sighted)");
  const slider = V.htmlEl("input", { type: "range", min: 2, max: 40, value: 15 });
  slider.addEventListener("input", () => {
    const s = +slider.value / 100;
    lbl.textContent = "head slope: " + s.toFixed(2) + (s < 0.08 ? " (far-sighted)" : s > 0.25 ? " (near-sighted)" : " (mid-sighted)");
    draw(s);
  });
  c.appendChild(slider); c.appendChild(lbl);
  V.caption(container, "No position vectors at all — scores just fade with distance, a different fixed slope per head. Perplexity stays flat past training length (the paper's title is the result), but distant tokens are structurally muffled.");
};

/* ---------- 13. FlashAttention: memory hierarchy ---------- */

window.Visuals["flash-attention"] = function (container) {
  const W = 470, H = 200;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  // HBM
  svg.appendChild(V.svgEl("rect", { x: 16, y: 20, width: 150, height: 150, rx: 8, fill: "#1c2330", stroke: "#9aa7b4" }));
  svg.appendChild(V.text(91, 40, "HBM (big, slow)", { "text-anchor": "middle", fill: "#e6edf3" }));
  ["Q", "K", "V"].forEach((m, i) => {
    svg.appendChild(V.svgEl("rect", { x: 32 + i * 44, y: 56, width: 36, height: 36, rx: 4, fill: "#0a0e14", stroke: "#4ecdc4" }));
    svg.appendChild(V.text(50 + i * 44, 78, m, { "text-anchor": "middle", fill: "#4ecdc4" }));
  });
  svg.appendChild(V.svgEl("rect", { x: 32, y: 104, width: 124, height: 50, rx: 4, fill: "none", stroke: "#ff6b6b", "stroke-dasharray": "5 4" }));
  svg.appendChild(V.text(94, 126, "n×n matrix", { "text-anchor": "middle", fill: "#ff6b6b", "font-size": 10 }));
  svg.appendChild(V.text(94, 142, "never written!", { "text-anchor": "middle", fill: "#ff6b6b", "font-size": 10 }));
  // SRAM
  svg.appendChild(V.svgEl("rect", { x: 230, y: 48, width: 96, height: 70, rx: 8, fill: "#1c2330", stroke: "#ff9f43", "stroke-width": 2 }));
  svg.appendChild(V.text(278, 68, "SRAM", { "text-anchor": "middle", fill: "#ff9f43" }));
  svg.appendChild(V.text(278, 82, "(tiny, fast)", { "text-anchor": "middle", "font-size": 9 }));
  const tile = V.svgEl("rect", { x: 246, y: 92, width: 18, height: 14, rx: 2, fill: "#ff9f43" });
  svg.appendChild(tile);
  const anim = V.svgEl("animate", { attributeName: "x", values: "246;290;246", dur: "2s", repeatCount: "indefinite" });
  tile.appendChild(anim);
  svg.appendChild(V.svgEl("path", { d: "M 170 80 C 200 80 200 80 226 80", fill: "none", stroke: "#ff9f43", "marker-end": "", "stroke-width": 1.5 }));
  svg.appendChild(V.text(176, 72, "tiles stream", { "font-size": 9, fill: "#ff9f43" }));
  // wall-clock bars
  svg.appendChild(V.text(352, 56, "wall-clock", { "font-size": 10 }));
  svg.appendChild(V.svgEl("rect", { x: 352, y: 64, width: 104, height: 13, rx: 3, fill: "#9aa7b4" }));
  svg.appendChild(V.text(352, 92, "standard", { "font-size": 9 }));
  svg.appendChild(V.svgEl("rect", { x: 352, y: 98, width: 32, height: 13, rx: 3, fill: "#ff9f43" }));
  svg.appendChild(V.text(352, 126, "Flash: 2–4× faster,", { "font-size": 9, fill: "#ff9f43" }));
  svg.appendChild(V.text(352, 138, "same exact output", { "font-size": 9, fill: "#ff9f43" }));
  container.appendChild(svg);
  V.caption(container, "The slowness was never the arithmetic — it was hauling an n×n matrix to and from big slow memory. Compute in small tiles inside fast on-chip memory, keep a running softmax, and never write the matrix at all. Exact result, radically cheaper.");
};

/* ---------- 15. Position Interpolation: squeeze the number line ---------- */

window.Visuals["position-interpolation"] = function (container) {
  const W = 460, H = 150, x0 = 20, lineW = 420;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  svg.appendChild(V.text(x0, 20, "trained range: positions 0 … 2048", { fill: "#4ecdc4" }));
  svg.appendChild(V.svgEl("line", { x1: x0, y1: 34, x2: x0 + lineW * 0.5, y2: 34, stroke: "#4ecdc4", "stroke-width": 3 }));
  svg.appendChild(V.svgEl("line", { x1: x0 + lineW * 0.5, y1: 34, x2: x0 + lineW, y2: 34, stroke: "#ff6b6b", "stroke-width": 3, "stroke-dasharray": "5 4" }));
  svg.appendChild(V.text(x0 + lineW * 0.5 + 6, 26, "2049 … 4096: never seen — extrapolation explodes", { "font-size": 9, fill: "#ff6b6b" }));
  const dotsG = V.svgEl("g");
  svg.appendChild(dotsG);
  svg.appendChild(V.text(x0, 84, "PI: relabel so everything fits inside the trained range", { fill: "#e6edf3" }));
  svg.appendChild(V.svgEl("line", { x1: x0, y1: 100, x2: x0 + lineW * 0.5, y2: 100, stroke: "#4ecdc4", "stroke-width": 3 }));
  const N = 16;
  const dots = [];
  for (let i = 0; i < N; i++) {
    const d = V.svgEl("circle", { cx: x0 + (i / (N - 1)) * lineW, cy: 34, r: 4, fill: "#e6edf3" });
    dotsG.appendChild(d);
    dots.push(d);
  }
  svg.appendChild(V.text(x0, 130, "position 4096 now presents itself as “position 2048” — dense spacing, then a short fine-tune", { "font-size": 9 }));
  let squeezed = false;
  container.appendChild(svg);
  const c = V.controls(container);
  const btn = V.htmlEl("button", {}, "squeeze ↓");
  btn.addEventListener("click", () => {
    squeezed = !squeezed;
    dots.forEach((d, i) => {
      d.setAttribute("cx", x0 + (i / (N - 1)) * lineW * (squeezed ? 0.5 : 1));
      d.setAttribute("cy", squeezed ? 100 : 34);
    });
    btn.textContent = squeezed ? "restore ↑" : "squeeze ↓";
  });
  c.appendChild(btn);
  V.caption(container, "Don't visit unknown positions — shrink the map. The cost of squeezing: neighboring positions get positionally closer, blurring the fine local distinctions the model relied on.");
};

/* ---------- 16. NTK-aware: selective stretching ---------- */

window.Visuals["ntk-aware"] = function (container) {
  const W = 460, H = 170, nBars = 10;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  svg.appendChild(V.text(20, 16, "PI: squeeze everything", { fill: "#ff6b6b" }));
  svg.appendChild(V.text(250, 16, "NTK: stretch only the slow", { fill: "#4ecdc4" }));
  const ntkBars = [];
  for (let i = 0; i < nBars; i++) {
    const baseH = 90 * Math.pow(0.78, i); // fast (tall) -> slow (short)
    svg.appendChild(V.svgEl("rect", { x: 20 + i * 20, y: 120 - baseH * 0.5, width: 15, height: baseH * 0.5, fill: "#ff6b6b", opacity: 0.8, rx: 2 }));
    const b = V.svgEl("rect", { x: 250 + i * 20, y: 120 - baseH, width: 15, height: baseH, fill: "#4ecdc4", opacity: 0.85, rx: 2 });
    svg.appendChild(b);
    ntkBars.push({ el: b, baseH, i });
  }
  svg.appendChild(V.text(20, 136, "all bands halved — detail lost", { "font-size": 9, fill: "#ff6b6b" }));
  const noteLbl = V.text(250, 136, "fast bands intact, slow bands stretched", { "font-size": 9, fill: "#4ecdc4" });
  svg.appendChild(noteLbl);
  svg.appendChild(V.text(20, 158, "← high frequency (fine local detail)      low frequency (coarse global position) →", { "font-size": 9 }));
  container.appendChild(svg);
  const c = V.controls(container);
  const lbl = V.htmlEl("span", {}, "rope_theta: 10,000 (original)");
  const slider = V.htmlEl("input", { type: "range", min: 0, max: 100, value: 0 });
  slider.addEventListener("input", () => {
    const t = +slider.value / 100;
    const theta = Math.round(10000 * Math.pow(50, t));
    lbl.textContent = "rope_theta: " + theta.toLocaleString() + (t > 0.8 ? " (the LLaMA-3 lineage)" : "");
    ntkBars.forEach(({ el, baseH, i }) => {
      const lowFreqFactor = i / (nBars - 1); // 0 for fastest, 1 for slowest
      const h = baseH * (1 - 0.55 * t * lowFreqFactor);
      el.setAttribute("height", h);
      el.setAttribute("y", 120 - h);
    });
  });
  c.appendChild(slider); c.appendChild(lbl);
  V.caption(container, "One line of code: grow RoPE's base so slow frequencies stretch to cover more context while fast ones — the model's fine-detail ruler — stay nearly intact. Zero fine-tuning. Posted on Reddit, four days after PI hit arXiv.");
};

/* ---------- 17. YaRN: three bands + ppl curves ---------- */

window.Visuals["yarn"] = function (container) {
  const W = 470, H = 180;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  // band spectrum
  const bands = [
    { label: "keep", color: "#6bcb77", x: 20, w: 60 },
    { label: "ramp", color: "#ffd166", x: 80, w: 60 },
    { label: "stretch", color: "#4ecdc4", x: 140, w: 80 }
  ];
  svg.appendChild(V.text(20, 16, "RoPE dimensions by rotation count", { "font-size": 10 }));
  bands.forEach(b => {
    svg.appendChild(V.svgEl("rect", { x: b.x, y: 26, width: b.w, height: 30, fill: b.color, opacity: 0.7, rx: 3 }));
    svg.appendChild(V.text(b.x + b.w / 2, 46, b.label, { "text-anchor": "middle", fill: "#0d1117", "font-weight": "bold", "font-size": 10 }));
  });
  svg.appendChild(V.text(20, 72, "fast (many rotations): untouched · slow: interpolated · smooth ramp between", { "font-size": 9 }));
  svg.appendChild(V.text(20, 86, "+ attention temperature correction for long sequences", { "font-size": 9 }));
  // ppl curves
  const cx = 250, cw = 200, cy = 96, ch = 70;
  svg.appendChild(V.svgEl("rect", { x: cx, y: cy, width: cw, height: ch, fill: "none", stroke: "#2d3646" }));
  svg.appendChild(V.text(cx + 4, cy - 4, "perplexity vs context length", { "font-size": 9 }));
  const curves = [
    { name: "PI", color: "#ff6b6b", bend: 0.45 },
    { name: "NTK", color: "#ffd166", bend: 0.62 },
    { name: "YaRN", color: "#4ecdc4", bend: 0.85 }
  ];
  curves.forEach((cv, ci) => {
    let d = `M ${cx + 6} ${cy + ch - 12}`;
    for (let px = 6; px <= cw - 6; px += 4) {
      const frac = px / cw;
      const rise = frac > cv.bend ? Math.pow((frac - cv.bend) * 4, 2) * 55 : 0;
      d += ` L ${cx + px} ${Math.max(cy + 6, cy + ch - 12 - rise)}`;
    }
    svg.appendChild(V.svgEl("path", { d, fill: "none", stroke: cv.color, "stroke-width": 1.6 }));
    svg.appendChild(V.text(cx + cw + 2 - 34, cy + 14 + ci * 12, cv.name, { "font-size": 9, fill: cv.color }));
  });
  container.appendChild(svg);
  V.caption(container, "NTK-by-parts: decide per frequency band — the fast bands that finished many rotations are left alone, the slow ones are interpolated, with a smooth ramp between. YaRN's curve stays low the longest; the price is more knobs to misconfigure.");
};

/* ---------- 18. Attention sinks: the blazing first column ---------- */

window.Visuals["attention-sinks"] = function (container) {
  const n = 14, cell = 12, pad = 20;
  const svg = V.svgEl("svg", { viewBox: `0 0 470 ${n * cell + 66}`, width: 470 });
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let v = V.prand(i, j, 2) * 0.35;
    if (j === 0) v = 0.95; // the sink
    if (j === 1 && i > 3) v = 0.5;
    if (i - j < 2) v = Math.max(v, 0.45);
    svg.appendChild(V.svgEl("rect", {
      x: pad + j * cell, y: 8 + i * cell, width: cell - 1, height: cell - 1,
      fill: V.heatColor(v), stroke: "#0d1117"
    }));
  }
  svg.appendChild(V.text(pad, n * cell + 22, "↑ first column blazing: surplus softmax mass dumped on always-visible tokens", { "font-size": 9 }));
  // streaming diagram
  const sy = 30, sx = 230;
  svg.appendChild(V.text(sx, sy - 10, "streaming: 4 pinned sinks + sliding window", { "font-size": 10 }));
  for (let i = 0; i < 4; i++) svg.appendChild(V.svgEl("rect", { x: sx + i * 13, y: sy, width: 11, height: 14, fill: "#ffd166", rx: 2 }));
  for (let i = 0; i < 6; i++) svg.appendChild(V.svgEl("rect", { x: sx + 70 + i * 13, y: sy, width: 11, height: 14, fill: "#2d3646", rx: 2 }));
  for (let i = 0; i < 8; i++) svg.appendChild(V.svgEl("rect", { x: sx + 155 + i * 13, y: sy, width: 11, height: 14, fill: "#4ecdc4", rx: 2 }));
  svg.appendChild(V.text(sx, sy + 28, "pinned", { "font-size": 8, fill: "#ffd166" }));
  svg.appendChild(V.text(sx + 70, sy + 28, "evicted — gone forever", { "font-size": 8, fill: "#6e7b8a" }));
  svg.appendChild(V.text(sx + 155, sy + 28, "live window", { "font-size": 8, fill: "#4ecdc4" }));
  // ppl trace
  const cy2 = sy + 44, cw = 220;
  svg.appendChild(V.svgEl("rect", { x: sx, y: cy2, width: cw, height: 64, fill: "none", stroke: "#2d3646" }));
  svg.appendChild(V.text(sx + 4, cy2 + 12, "perplexity over millions of tokens", { "font-size": 8 }));
  const flat = V.svgEl("line", { x1: sx + 8, y1: cy2 + 48, x2: sx + cw - 8, y2: cy2 + 46, stroke: "#4ecdc4", "stroke-width": 1.6 });
  svg.appendChild(flat);
  const spikePath = V.svgEl("path", {
    d: `M ${sx + 8} ${cy2 + 48} L ${sx + 60} ${cy2 + 48} L ${sx + 78} ${cy2 + 12} L ${sx + 96} ${cy2 + 20} L ${sx + cw - 8} ${cy2 + 10}`,
    fill: "none", stroke: "#ff6b6b", "stroke-width": 1.6, opacity: 0
  });
  svg.appendChild(spikePath);
  const spikeLbl = V.text(sx + 100, cy2 + 30, "sinks evicted → collapse", { "font-size": 8, fill: "#ff6b6b", opacity: 0 });
  svg.appendChild(spikeLbl);
  container.appendChild(svg);
  const c = V.controls(container);
  const cb = V.htmlEl("input", { type: "checkbox" });
  const label = V.htmlEl("label", {});
  label.appendChild(cb);
  label.appendChild(document.createTextNode(" ablation: evict the first tokens too"));
  cb.addEventListener("change", () => {
    spikePath.setAttribute("opacity", cb.checked ? 1 : 0);
    spikeLbl.setAttribute("opacity", cb.checked ? 1 : 0);
    flat.setAttribute("opacity", cb.checked ? 0.25 : 1);
  });
  c.appendChild(label);
  V.caption(container, "Softmax must spend 100% of its budget, so models dump the surplus on the first tokens — content irrelevant. Pin those ~4 tokens forever next to the window and streaming is stable for millions of tokens. Note the gray cells: the evicted middle is not remembered, it's gone.");
};

/* ---------- Mamba: selectivity dials ---------- */

window.Visuals["mamba"] = function (container) {
  const W = 470, H = 200;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  const tokens = ["the", "code", "is", "40", "…", "ok"];
  // token stream
  tokens.forEach((t, i) => {
    svg.appendChild(V.svgEl("rect", { x: 20 + i * 44, y: 16, width: 38, height: 20, rx: 4, fill: "#1c2330", stroke: "#2d3646" }));
    svg.appendChild(V.text(39 + i * 44, 30, t, { "text-anchor": "middle", "font-size": 9 }));
  });
  const cursor = V.svgEl("rect", { x: 20, y: 16, width: 38, height: 20, rx: 4, fill: "none", stroke: "#6bcb77", "stroke-width": 2 });
  svg.appendChild(cursor);
  // dials
  function dial(x, label) {
    const g = V.svgEl("g");
    g.appendChild(V.svgEl("circle", { cx: x, cy: 78, r: 16, fill: "none", stroke: "#9aa7b4" }));
    const needle = V.svgEl("line", { x1: x, y1: 78, x2: x, y2: 64, stroke: "#6bcb77", "stroke-width": 2.5 });
    g.appendChild(needle);
    g.appendChild(V.text(x, 108, label, { "text-anchor": "middle", "font-size": 8.5 }));
    svg.appendChild(g);
    return needle;
  }
  const writeNeedle = dial(60, "write strength");
  const forgetNeedle = dial(140, "forget rate");
  svg.appendChild(V.text(30, 130, "each token sets the dials itself (selectivity)", { "font-size": 9, fill: "#6bcb77" }));
  // fixed SSM comparison
  svg.appendChild(V.svgEl("circle", { cx: 250, cy: 78, r: 16, fill: "none", stroke: "#2d3646" }));
  svg.appendChild(V.svgEl("line", { x1: 250, y1: 78, x2: 250, y2: 64, stroke: "#6e7b8a", "stroke-width": 2.5 }));
  svg.appendChild(V.text(250, 108, "older SSMs: dials welded", { "text-anchor": "middle", "font-size": 8.5, fill: "#6e7b8a" }));
  // state + throughput
  svg.appendChild(V.svgEl("rect", { x: 330, y: 58, width: 40, height: 40, rx: 5, fill: "#12303a", stroke: "#4ecdc4" }));
  svg.appendChild(V.text(350, 82, "state", { "text-anchor": "middle", "font-size": 9, fill: "#4ecdc4" }));
  svg.appendChild(V.text(330, 112, "fixed size, forever", { "font-size": 8, fill: "#4ecdc4" }));
  svg.appendChild(V.text(20, 156, "generation throughput:", { "font-size": 9 }));
  svg.appendChild(V.svgEl("rect", { x: 160, y: 148, width: 40, height: 11, rx: 2, fill: "#9aa7b4" }));
  svg.appendChild(V.text(204, 157, "Transformer", { "font-size": 8 }));
  svg.appendChild(V.svgEl("rect", { x: 160, y: 166, width: 200, height: 11, rx: 2, fill: "#6bcb77" }));
  svg.appendChild(V.text(364, 175, "Mamba ~5×", { "font-size": 8, fill: "#6bcb77" }));
  // animate dials per token
  let step = 0;
  setInterval(() => {
    step = (step + 1) % tokens.length;
    cursor.setAttribute("x", 20 + step * 44);
    const w = (V.prand(step, 1, 21) - 0.5) * 1.6, f = (V.prand(step, 2, 22) - 0.5) * 1.6;
    writeNeedle.setAttribute("x2", 60 + Math.sin(w) * 14);
    writeNeedle.setAttribute("y2", 78 - Math.cos(w) * 14);
    forgetNeedle.setAttribute("x2", 140 + Math.sin(f) * 14);
    forgetNeedle.setAttribute("y2", 78 - Math.cos(f) * 14);
  }, 900);
  container.appendChild(svg);
  V.caption(container, "No attention anywhere: a fixed-size recurrent state flows forward, and — the new part — every token adjusts its own write and forget dials. Content-dependent memory without ever looking back. Its ceiling is the same as linear attention's: nothing can be retrieved verbatim.");
};

/* ---------- 19. MLA: the latent funnel ---------- */

window.Visuals["mla"] = function (container) {
  const W = 470, H = 210;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  // fat KV in
  for (let i = 0; i < 4; i++) {
    svg.appendChild(V.svgEl("rect", { x: 20, y: 16 + i * 26, width: 90, height: 20, rx: 3, fill: "#1c2330", stroke: "#ffd166" }));
    svg.appendChild(V.text(65, 30 + i * 26, "K,V head " + (i + 1), { "text-anchor": "middle", "font-size": 9 }));
  }
  // funnel
  svg.appendChild(V.svgEl("polygon", { points: "112,16 112,120 175,80 175,56", fill: "#ffd166", opacity: 0.2 }));
  svg.appendChild(V.text(118, 132, "compress (learned)", { "font-size": 9, fill: "#ffd166" }));
  // latent
  svg.appendChild(V.svgEl("rect", { x: 176, y: 56, width: 26, height: 26, rx: 4, fill: "#ffd166" }));
  svg.appendChild(V.text(189, 96, "latent", { "text-anchor": "middle", "font-size": 9, fill: "#ffd166" }));
  svg.appendChild(V.text(189, 108, "(cached)", { "text-anchor": "middle", "font-size": 8, fill: "#ffd166" }));
  // fan out
  svg.appendChild(V.svgEl("polygon", { points: "204,56 204,82 268,16 268,120 ", fill: "#4ecdc4", opacity: 0.15 }));
  for (let i = 0; i < 4; i++) {
    svg.appendChild(V.svgEl("rect", { x: 270, y: 16 + i * 26, width: 96, height: 20, rx: 3, fill: "#1c2330", stroke: "#4ecdc4" }));
    svg.appendChild(V.text(318, 30 + i * 26, "head " + (i + 1) + " (read)", { "text-anchor": "middle", "font-size": 9 }));
  }
  svg.appendChild(V.text(216, 132, "decompress on the fly — matrices absorbed, nearly free", { "font-size": 8, fill: "#4ecdc4" }));
  // RoPE side pipe
  svg.appendChild(V.svgEl("path", { d: "M 65 120 C 65 160 318 160 318 120", fill: "none", stroke: "#a78bfa", "stroke-width": 2, "stroke-dasharray": "6 4" }));
  svg.appendChild(V.text(150, 156, "decoupled RoPE pipe (position bypasses the funnel)", { "font-size": 8, fill: "#a78bfa" }));
  // cache bars
  const bx = 380;
  svg.appendChild(V.text(bx, 16, "KV cache", { "font-size": 10 }));
  svg.appendChild(V.svgEl("rect", { x: bx, y: 24, width: 80, height: 11, rx: 2, fill: "#9aa7b4" }));
  svg.appendChild(V.text(bx, 48, "MHA", { "font-size": 8 }));
  svg.appendChild(V.svgEl("rect", { x: bx, y: 54, width: 24, height: 11, rx: 2, fill: "#e6edf3" }));
  svg.appendChild(V.text(bx, 78, "GQA", { "font-size": 8 }));
  svg.appendChild(V.svgEl("rect", { x: bx, y: 84, width: 6, height: 11, rx: 2, fill: "#ffd166" }));
  svg.appendChild(V.text(bx, 108, "MLA ~7%", { "font-size": 8, fill: "#ffd166" }));
  container.appendChild(svg);
  V.caption(container, "All heads' K and V are jointly squeezed into one small latent vector — only that is cached (~93% smaller) — then fanned back out per head at read time. RoPE refuses to commute with the compression, so position travels through its own small bypass pipe.");
};

/* ---------- 20. Parallelized DeltaNet: folding the chain ---------- */

window.Visuals["parallel-deltanet"] = function (container) {
  const W = 470, H = 190;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  svg.appendChild(V.text(20, 18, "2021: strictly sequential — each state edit waits for the previous", { "font-size": 10, fill: "#ff6b6b" }));
  for (let i = 0; i < 9; i++) {
    svg.appendChild(V.svgEl("rect", { x: 20 + i * 48, y: 26, width: 34, height: 22, rx: 4, fill: "#1c2330", stroke: "#ff6b6b" }));
    svg.appendChild(V.text(37 + i * 48, 41, "S" + (i + 1), { "text-anchor": "middle", "font-size": 9 }));
    if (i < 8) svg.appendChild(V.svgEl("path", { d: `M ${56 + i * 48} 37 L ${66 + i * 48} 37`, stroke: "#ff6b6b", "marker-end": "" }));
  }
  svg.appendChild(V.text(20, 78, "2024: same math, reorganized (Householder/WY) into parallel chunks", { "font-size": 10, fill: "#6bcb77" }));
  for (let chunk = 0; chunk < 3; chunk++) {
    svg.appendChild(V.svgEl("rect", { x: 20 + chunk * 150, y: 86, width: 138, height: 36, rx: 6, fill: "#6bcb77", opacity: 0.14, stroke: "#6bcb77" }));
    for (let i = 0; i < 3; i++) {
      svg.appendChild(V.svgEl("rect", { x: 28 + chunk * 150 + i * 42, y: 93, width: 34, height: 22, rx: 4, fill: "#1c2330", stroke: "#6bcb77" }));
      svg.appendChild(V.text(45 + chunk * 150 + i * 42, 108, "S" + (chunk * 3 + i + 1), { "text-anchor": "middle", "font-size": 9 }));
    }
    svg.appendChild(V.text(24 + chunk * 150, 136, "chunk " + (chunk + 1) + " — computed together", { "font-size": 8, fill: "#6bcb77" }));
  }
  svg.appendChild(V.text(20, 162, "training throughput at 1.3B scale:", { "font-size": 10 }));
  svg.appendChild(V.svgEl("rect", { x: 220, y: 152, width: 18, height: 12, rx: 2, fill: "#ff6b6b" }));
  svg.appendChild(V.text(242, 162, "sequential (unusable)", { "font-size": 8 }));
  svg.appendChild(V.svgEl("rect", { x: 220, y: 170, width: 170, height: 12, rx: 2, fill: "#6bcb77" }));
  svg.appendChild(V.text(394, 180, "parallel", { "font-size": 8 }));
  container.appendChild(svg);
  V.caption(container, "The delta rule's edits looked inherently one-at-a-time — which kept the 2021 idea unusable for three years. Reformulated as chunked Householder products, the identical math trains in parallel. The idea waited for a trainability trick, not for correctness.");
};

/* ---------- 21. Gated DeltaNet: fade knob + precision pen ---------- */

window.Visuals["gated-deltanet"] = function (container) {
  const W = 470, H = 190, gs = 6, cell = 22;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  svg.appendChild(V.text(20, 16, "the state (fixed-size memory grid)", { "font-size": 10 }));
  const cells = [];
  for (let i = 0; i < gs; i++) for (let j = 0; j < gs; j++) {
    const r = V.svgEl("rect", { x: 20 + j * cell, y: 24 + i * cell, width: cell - 2, height: cell - 2, rx: 3, fill: V.heatColor(V.prand(i, j, 5) * 0.6) });
    svg.appendChild(r);
    cells.push({ el: r, age: V.prand(i, j, 9) });
  }
  const cursor = V.svgEl("rect", { x: 20 + 2 * cell, y: 24 + 3 * cell, width: cell - 2, height: cell - 2, rx: 3, fill: "none", stroke: "#6bcb77", "stroke-width": 2.5 });
  svg.appendChild(cursor);
  const cAnim = V.svgEl("animate", { attributeName: "x", values: `${20 + 2 * cell};${20 + 4 * cell};${20 + 1 * cell};${20 + 2 * cell}`, dur: "4s", repeatCount: "indefinite" });
  cursor.appendChild(cAnim);
  const msg = V.text(200, 60, "", { fill: "#e6edf3", "font-size": 11 });
  svg.appendChild(msg);
  const msg2 = V.text(200, 78, "", { "font-size": 10 });
  svg.appendChild(msg2);
  svg.appendChild(V.text(200, 116, "gate = fade knob: stale entries dim away", { "font-size": 9, fill: "#ffd166" }));
  svg.appendChild(V.text(200, 130, "delta = precision pen: edit one specific slot", { "font-size": 9, fill: "#6bcb77" }));
  container.appendChild(svg);
  const c = V.controls(container);
  const gateCb = V.htmlEl("input", { type: "checkbox", checked: "" });
  const deltaCb = V.htmlEl("input", { type: "checkbox", checked: "" });
  gateCb.checked = deltaCb.checked = true;
  const l1 = V.htmlEl("label", {}); l1.appendChild(gateCb); l1.appendChild(document.createTextNode(" gate (forgetting)"));
  const l2 = V.htmlEl("label", {}); l2.appendChild(deltaCb); l2.appendChild(document.createTextNode(" delta (precise writes)"));
  function update() {
    cells.forEach(({ el, age }) => {
      el.setAttribute("opacity", gateCb.checked ? (0.25 + (1 - age) * 0.75).toFixed(2) : 1);
    });
    cursor.setAttribute("opacity", deltaCb.checked ? 1 : 0);
    if (gateCb.checked && deltaCb.checked) { msg.textContent = "both on: forget the stale, edit the specific"; msg2.textContent = "beats both parents (Mamba2, DeltaNet)"; msg2.setAttribute("fill", "#6bcb77"); }
    else if (!gateCb.checked && deltaCb.checked) { msg.textContent = "no gate: nothing ever fades"; msg2.textContent = "failure: the board clutters with stale facts"; msg2.setAttribute("fill", "#ff6b6b"); }
    else if (gateCb.checked && !deltaCb.checked) { msg.textContent = "no delta: writes are blunt"; msg2.textContent = "failure: corrections blur instead of landing"; msg2.setAttribute("fill", "#ff6b6b"); }
    else { msg.textContent = "neither: plain linear attention"; msg2.textContent = "back to the smudgy whiteboard of 2020"; msg2.setAttribute("fill", "#ff6b6b"); }
  }
  gateCb.addEventListener("change", update);
  deltaCb.addEventListener("change", update);
  update();
  c.appendChild(l1); c.appendChild(l2);
  V.caption(container, "Two controls a memory always needed: a learned fade (Mamba2's gift) and error-correcting writes (the delta rule's gift). Toggle either off to see its failure mode. Still a fixed-size lossy state — which is why it ships interleaved with exact attention layers.");
};

/* ---------- 22. NSA: three branches merging ---------- */

window.Visuals["nsa"] = function (container) {
  const n = 12, cell = 10, W = 470;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} 200`, width: W });
  const panels = [
    { x: 16, label: "compressed (gist)", draw: (i, j) => (i % 3 === 1 && j % 3 === 1) },
    { x: 156, label: "selected blocks (learned)", draw: (i, j) => (j >= 3 && j < 6 && i >= 6) || (j < 2 && i >= 4) },
    { x: 296, label: "sliding window (local)", draw: (i, j) => (i - j) < 3 && j <= i }
  ];
  panels.forEach(p => {
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      svg.appendChild(V.svgEl("rect", {
        x: p.x + j * cell, y: 10 + i * cell, width: cell - 1, height: cell - 1,
        fill: p.draw(i, j) ? "#a78bfa" : "#161b22", stroke: "#0d1117"
      }));
    }
    svg.appendChild(V.text(p.x, 142, p.label, { "font-size": 8 }));
  });
  svg.appendChild(V.text(150, 60, "+", { "font-size": 16, fill: "#e6edf3" }));
  svg.appendChild(V.text(290, 60, "+", { "font-size": 16, fill: "#e6edf3" }));
  svg.appendChild(V.text(16, 162, "combined by a learned gate, trained end-to-end from token one", { "font-size": 9, fill: "#a78bfa" }));
  svg.appendChild(V.text(16, 184, "decode at 64K:", { "font-size": 9 }));
  svg.appendChild(V.svgEl("rect", { x: 100, y: 176, width: 16, height: 10, rx: 2, fill: "#9aa7b4" }));
  svg.appendChild(V.text(120, 184, "full", { "font-size": 8 }));
  svg.appendChild(V.svgEl("rect", { x: 150, y: 176, width: 176, height: 10, rx: 2, fill: "#a78bfa" }));
  svg.appendChild(V.text(330, 184, "NSA ~11× faster", { "font-size": 8, fill: "#a78bfa" }));
  container.appendChild(svg);
  V.caption(container, "Three reading habits trained together — chapter summaries, learned page selection (GPU-friendly whole blocks, not scattered tokens), and the current page — merged by a learned gate. Sparsity as a trained skill, not a bolted-on rule.");
};

/* ---------- Qwen3-Next: the hybrid layer stack ---------- */

window.Visuals["qwen3-next"] = function (container) {
  const W = 470, H = 200;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  svg.appendChild(V.text(20, 16, "the 48-layer stack: 12 × [ 3 linear + 1 exact ]", { "font-size": 10, fill: "#e6edf3" }));
  // 4 visible blocks of the repeating pattern + ellipsis
  for (let b = 0; b < 4; b++) {
    const x = 20 + b * 88;
    for (let i = 0; i < 4; i++) {
      const exact = i === 3;
      svg.appendChild(V.svgEl("rect", {
        x: x + i * 20, y: 28, width: 17, height: 44, rx: 3,
        fill: exact ? "#ff6b6b" : "#6bcb77", opacity: exact ? 0.95 : 0.7
      }));
    }
  }
  svg.appendChild(V.text(376, 54, "… ×12", { "font-size": 12, fill: "#9aa7b4" }));
  svg.appendChild(V.svgEl("rect", { x: 20, y: 86, width: 12, height: 12, rx: 2, fill: "#6bcb77", opacity: 0.7 }));
  svg.appendChild(V.text(38, 96, "Gated DeltaNet — flat memory, no KV cache growth", { "font-size": 9 }));
  svg.appendChild(V.svgEl("rect", { x: 20, y: 104, width: 12, height: 12, rx: 2, fill: "#ff6b6b" }));
  svg.appendChild(V.text(38, 114, "gated full attention — exact retrieval, pays the bill", { "font-size": 9 }));
  // comparison bars
  const bx = 20, by = 140;
  svg.appendChild(V.text(bx, by - 4, "KV cache at 262K context (illustrative):", { "font-size": 9 }));
  svg.appendChild(V.svgEl("rect", { x: bx + 150, y: by - 12, width: 220, height: 10, rx: 2, fill: "#9aa7b4" }));
  svg.appendChild(V.text(bx + 374, by - 3, "all exact", { "font-size": 8 }));
  svg.appendChild(V.svgEl("rect", { x: bx + 150, y: by + 4, width: 55, height: 10, rx: 2, fill: "#ffd166" }));
  svg.appendChild(V.text(bx + 210, by + 13, "hybrid: only ¼ of layers cache", { "font-size": 8, fill: "#ffd166" }));
  svg.appendChild(V.svgEl("rect", { x: bx + 150, y: by + 20, width: 4, height: 10, rx: 1, fill: "#6bcb77" }));
  svg.appendChild(V.text(bx + 160, by + 29, "all linear — cheapest, but nothing retrieves verbatim", { "font-size": 8, fill: "#6bcb77" }));
  svg.appendChild(V.text(bx, by + 52, "attention is no longer an identity — it's a per-layer budget line.", { "font-size": 9.5, fill: "#e6edf3" }));
  container.appendChild(svg);
  V.caption(container, "Three cheap linear layers for every exact one: most of the stack runs on flat memory, and the few full-attention layers supply the verbatim recall linear memories can't. The trade-off every card above wrestled with, resolved as an allocation.");
};

/* ---------- 23. DSA: the lightning indexer ---------- */

window.Visuals["dsa"] = function (container) {
  const W = 470, H = 170, stripW = 430, stripX = 20;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  svg.appendChild(V.text(stripX, 16, "128K-token context", { "font-size": 10 }));
  svg.appendChild(V.svgEl("rect", { x: stripX, y: 24, width: stripW, height: 18, rx: 3, fill: "#161b22", stroke: "#2d3646" }));
  // lit winners
  for (let i = 0; i < 40; i++) {
    const px = stripX + V.prand(i, 3, 11) * stripW;
    svg.appendChild(V.svgEl("rect", { x: px, y: 25, width: 2.5, height: 16, fill: "#a78bfa" }));
  }
  svg.appendChild(V.text(stripX, 56, "lightning indexer (tiny, FP8, distilled from the dense teacher) lights the top ~2,048", { "font-size": 9, fill: "#a78bfa" }));
  // indexer scanning animation
  const scanner = V.svgEl("rect", { x: stripX, y: 22, width: 26, height: 22, rx: 3, fill: "none", stroke: "#4ecdc4", "stroke-width": 1.5 });
  svg.appendChild(scanner);
  scanner.appendChild(V.svgEl("animate", { attributeName: "x", values: `${stripX};${stripX + stripW - 26};${stripX}`, dur: "5s", repeatCount: "indefinite" }));
  svg.appendChild(V.text(stripX, 84, "full attention then runs over only the lit set: ~O(n·k), not O(n²)", { "font-size": 10, fill: "#e6edf3" }));
  // price tag
  svg.appendChild(V.svgEl("rect", { x: stripX, y: 100, width: 200, height: 44, rx: 6, fill: "#1c2330", stroke: "#6bcb77" }));
  svg.appendChild(V.text(stripX + 12, 118, "DeepSeek API price", { "font-size": 9 }));
  const price = V.text(stripX + 12, 136, "100%", { "font-size": 14, fill: "#6bcb77", "font-weight": "bold" });
  svg.appendChild(price);
  let p = 100;
  const iv = setInterval(() => {
    p -= 2;
    if (p <= 50) { p = 50; clearInterval(iv); price.textContent = "50% — the bill, on an actual invoice"; }
    else price.textContent = p + "%";
  }, 60);
  svg.appendChild(V.text(240, 126, "retrofit: continued training on dense V3.1 —", { "font-size": 9 }));
  svg.appendChild(V.text(240, 140, "the expensive teacher must exist first", { "font-size": 9 }));
  container.appendChild(svg);
  V.caption(container, "NSA needs pretraining from scratch; DSA retrofits. A tiny scorer, distilled from the dense model's own attention, picks ~2,048 tokens out of 128K — and full attention touches only those. Overnight, API prices halved.");
};

/* ---------- 24. DroPE: take the training wheels off ---------- */

window.Visuals["drope"] = function (container) {
  const W = 470, H = 200;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  // dial removed
  svg.appendChild(V.svgEl("circle", { cx: 60, cy: 50, r: 30, fill: "none", stroke: "#4ecdc4", "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0.5 }));
  svg.appendChild(V.svgEl("line", { x1: 60, y1: 50, x2: 78, y2: 32, stroke: "#4ecdc4", "stroke-width": 2, opacity: 0.5 }));
  svg.appendChild(V.svgEl("line", { x1: 30, y1: 20, x2: 90, y2: 80, stroke: "#ff6b6b", "stroke-width": 3 }));
  svg.appendChild(V.text(20, 100, "RoPE: removed after training", { "font-size": 9, fill: "#ff6b6b" }));
  // loss curve: spike then recover
  const cx = 150, cw = 180, cy = 16, ch = 90;
  svg.appendChild(V.svgEl("rect", { x: cx, y: cy, width: cw, height: ch, fill: "none", stroke: "#2d3646" }));
  svg.appendChild(V.text(cx + 4, cy + 12, "training loss", { "font-size": 9 }));
  const d = `M ${cx + 8} ${cy + ch - 20} L ${cx + 60} ${cy + ch - 22} L ${cx + 66} ${cy + 14} L ${cx + 84} ${cy + ch - 34} L ${cx + 110} ${cy + ch - 24} L ${cx + cw - 8} ${cy + ch - 22}`;
  svg.appendChild(V.svgEl("path", { d, fill: "none", stroke: "#4ecdc4", "stroke-width": 1.6 }));
  svg.appendChild(V.text(cx + 52, cy + 10, "drop RoPE", { "font-size": 8, fill: "#ff6b6b" }));
  svg.appendChild(V.text(cx + 88, cy + ch - 8, "low-LR recalibration → recovers", { "font-size": 8 }));
  // context ruler
  const ry = 130;
  svg.appendChild(V.text(20, ry - 6, "usable context after extension:", { "font-size": 10 }));
  svg.appendChild(V.svgEl("rect", { x: 20, y: ry, width: 12, height: 12, rx: 2, fill: "#9aa7b4" }));
  svg.appendChild(V.text(38, ry + 10, "trained (~8K)", { "font-size": 8 }));
  svg.appendChild(V.svgEl("rect", { x: 20, y: ry + 20, width: 130, height: 12, rx: 2, fill: "#ffd166" }));
  svg.appendChild(V.text(156, ry + 30, "YaRN", { "font-size": 8, fill: "#ffd166" }));
  const droBar = V.svgEl("rect", { x: 20, y: ry + 40, width: 12, height: 12, rx: 2, fill: "#4ecdc4" });
  svg.appendChild(droBar);
  droBar.appendChild(V.svgEl("animate", { attributeName: "width", values: "12;384", dur: "2.5s", fill: "freeze" }));
  svg.appendChild(V.text(20, ry + 66, "DroPE: ~32× and counting — if it holds", { "font-size": 8, fill: "#4ecdc4" }));
  container.appendChild(svg);
  V.caption(container, "Train normally with RoPE, then remove it entirely — the loss spikes, then anneals flat under gentle retraining. The causal mask plus learned geometry carry position implicitly. If this holds, explicit positional encoding was scaffolding all along.");
};
