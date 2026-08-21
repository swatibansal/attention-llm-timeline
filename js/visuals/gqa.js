/* Interactive: GQA - the MHA ↔ MQA dial. Turn the KV-head dial and watch
   the cache bar shrink while the quality bar barely moves until the far end. */

window.Visuals["gqa"] = function (container) {
  const V = window.VisualHelpers;
  const W = 470, H = 250, H_HEADS = 8;
  const kvOptions = [8, 4, 2, 1];
  // illustrative quality curve: barely moves until the far end (shape per the GQA paper's finding)
  const quality = { 8: 100, 4: 99.5, 2: 98.8, 1: 95.5 };
  const state = { kv: 4 };

  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  const g = V.svgEl("g");
  svg.appendChild(g);

  function draw() {
    g.textContent = "";
    const kv = state.kv, groupSize = H_HEADS / kv;
    const famColor = kv === 8 ? "#9aa7b4" : kv === 1 ? "#ff6b6b" : "#ffd166";
    // query heads
    for (let i = 0; i < H_HEADS; i++) {
      const x = 24 + i * 52;
      g.appendChild(V.svgEl("rect", { x, y: 20, width: 44, height: 24, rx: 5, fill: "#1c2330", stroke: "#9aa7b4" }));
      g.appendChild(V.text(x + 22, 36, "Q" + (i + 1), { "text-anchor": "middle", "font-size": 10 }));
    }
    // KV heads
    for (let k = 0; k < kv; k++) {
      const gw = groupSize * 52 - 8;
      const x = 24 + k * groupSize * 52;
      g.appendChild(V.svgEl("rect", { x, y: 92, width: gw, height: 26, rx: 5, fill: "#1c2330", stroke: famColor, "stroke-width": 2 }));
      g.appendChild(V.text(x + gw / 2, 109, "K,V " + (k + 1), { "text-anchor": "middle", "font-size": 10, fill: famColor }));
      // wires
      for (let i = k * groupSize; i < (k + 1) * groupSize; i++) {
        g.appendChild(V.svgEl("line", { x1: 24 + i * 52 + 22, y1: 44, x2: x + gw / 2, y2: 92, stroke: famColor, opacity: 0.5 }));
      }
    }
    const name = kv === 8 ? "MHA (8 KV heads - all private)" : kv === 1 ? "MQA (1 shared KV head)" : `GQA (${kv} KV heads, groups of ${groupSize})`;
    g.appendChild(V.text(24, 142, name, { fill: "#e6edf3", "font-weight": "bold" }));
    // bars
    const cacheW = (kv / 8) * 300;
    g.appendChild(V.text(24, 172, "KV cache", { "font-size": 10 }));
    g.appendChild(V.svgEl("rect", { x: 100, y: 162, width: cacheW, height: 14, rx: 3, fill: famColor }));
    g.appendChild(V.text(106 + cacheW, 173, (kv / 8 * 100).toFixed(1) + "%", { "font-size": 10, fill: famColor }));
    const q = quality[kv];
    g.appendChild(V.text(24, 200, "quality", { "font-size": 10 }));
    g.appendChild(V.svgEl("rect", { x: 100, y: 190, width: q * 3, height: 14, rx: 3, fill: "#6bcb77" }));
    g.appendChild(V.text(106 + q * 3, 201, q.toFixed(1) + " (illustrative)", { "font-size": 10, fill: "#6bcb77" }));
    const verdict = kv === 8 ? "full quality, full bill" : kv === 1 ? "cheapest - and you finally feel the haircut" : "the sweet spot the industry standardized on";
    g.appendChild(V.text(24, 228, verdict, { "font-size": 10, fill: famColor }));
  }

  container.appendChild(svg);
  const c = V.controls(container);
  c.appendChild(V.htmlEl("span", {}, "KV heads:"));
  kvOptions.forEach(kv => {
    const b = V.htmlEl("button", {}, String(kv));
    b.addEventListener("click", () => { state.kv = kv; draw(); });
    c.appendChild(b);
  });
  draw();
  V.caption(container, "One dial from MHA (8 private K/V notebooks) through GQA to MQA (1 shared). The cache bar halves at every step - the quality bar barely moves until the last one. That asymmetry is why GQA, not MQA, became the default. Quality bar is illustrative of the paper's finding, not a benchmark.");
};
