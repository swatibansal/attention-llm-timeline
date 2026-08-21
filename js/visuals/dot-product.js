/* Interactive: scaled dot-product + multi-head attention (the anchor visual).
   n×n score heatmap with √d scaling toggle, causal mask toggle, head selector,
   and a live softmax-row readout. */

window.Visuals["scaled-dot-product"] = function (container) {
  const V = window.VisualHelpers;
  const tokens = ["The", "cat", "sat", "on", "the", "mat", "and", "purred"];
  const n = tokens.length, cell = 34, pad = 52;
  const D_K = 64;

  // deterministic raw logits per head - different heads light different pairs
  function rawScore(head, i, j) {
    let s = (V.prand(i, j, head * 17) - 0.35) * 6;
    if (head === 0 && Math.abs(i - j) === 1) s += 5;            // head 0: neighbors (syntax-ish)
    if (head === 1 && (tokens[i].toLowerCase() === "the" || tokens[j].toLowerCase() === "the")) s += 3.5; // head 1: determiners
    if (head === 2 && ((i === 7 && j === 1))) s += 7;           // head 2: coreference: purred -> cat
    if (head === 2 && i === j) s += 2;
    if (head === 3 && j === 0) s += 4;                          // head 3: first-token bias (a sink!)
    return s;
  }

  const state = { head: 0, scale: true, mask: true, row: 7 };

  const svg = V.svgEl("svg", { viewBox: `0 0 ${pad + n * cell + 130} ${pad + n * cell + 20}`, width: pad + n * cell + 130 });
  const gridG = V.svgEl("g");
  svg.appendChild(gridG);
  // labels
  tokens.forEach((t, i) => {
    svg.appendChild(V.text(pad + i * cell + cell / 2, pad - 8, t, { "text-anchor": "middle", "font-size": 9 }));
    svg.appendChild(V.text(pad - 6, pad + i * cell + cell / 2 + 3, t, { "text-anchor": "end", "font-size": 9 }));
  });
  const readout = V.svgEl("g");
  svg.appendChild(readout);

  function softmaxRow(head, i) {
    const logits = [];
    for (let j = 0; j < n; j++) {
      if (state.mask && j > i) { logits.push(-Infinity); continue; }
      let s = rawScore(head, i, j);
      s = state.scale ? s : s * Math.sqrt(D_K) / 3; // unscaled: logits blow up, softmax saturates
      logits.push(s);
    }
    const mx = Math.max(...logits.filter(x => x !== -Infinity));
    const exps = logits.map(x => x === -Infinity ? 0 : Math.exp(x - mx));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map(e => e / sum);
  }

  function draw() {
    gridG.textContent = "";
    for (let i = 0; i < n; i++) {
      const probs = softmaxRow(state.head, i);
      for (let j = 0; j < n; j++) {
        const masked = state.mask && j > i;
        const r = V.svgEl("rect", {
          x: pad + j * cell, y: pad + i * cell, width: cell - 2, height: cell - 2, rx: 3,
          fill: masked ? "#0a0e14" : V.heatColor(probs[j]),
          stroke: i === state.row ? "#e6edf3" : "#0d1117",
          "stroke-width": i === state.row ? 1.5 : 1,
          cursor: "pointer"
        });
        if (masked) {
          gridG.appendChild(r);
          const slash = V.text(pad + j * cell + cell / 2 - 1, pad + i * cell + cell / 2 + 4, "✕", { "text-anchor": "middle", "font-size": 9, fill: "#2d3646" });
          gridG.appendChild(slash);
        } else {
          gridG.appendChild(r);
        }
        r.addEventListener("click", () => { state.row = i; draw(); });
      }
    }
    // readout: softmax row bar
    readout.textContent = "";
    const rx = pad + n * cell + 14;
    readout.appendChild(V.text(rx, pad - 8, `row: “${tokens[state.row]}” attends to`, { "font-size": 9 }));
    const probs = softmaxRow(state.head, state.row);
    probs.forEach((p, j) => {
      readout.appendChild(V.svgEl("rect", { x: rx, y: pad + j * cell + 6, width: Math.max(1, p * 100), height: cell - 14, rx: 2, fill: V.heatColor(p) }));
      readout.appendChild(V.text(rx + Math.max(1, p * 100) + 4, pad + j * cell + cell / 2 + 2, tokens[j] + " " + (p * 100).toFixed(0) + "%", { "font-size": 8 }));
    });
    const rowSum = probs.reduce((a, b) => a + b, 0);
    readout.appendChild(V.text(rx, pad + n * cell + 12, "row sums to " + rowSum.toFixed(2) + " - softmax spends its whole budget", { "font-size": 8 }));
  }

  container.appendChild(svg);
  const c = V.controls(container);

  const headSel = V.htmlEl("span", {});
  headSel.appendChild(document.createTextNode("head: "));
  const headNames = ["1 (neighbors)", "2 (determiners)", "3 (coreference)", "4 (first-token)"];
  headNames.forEach((nm, h) => {
    const b = V.htmlEl("button", {}, nm);
    b.addEventListener("click", () => { state.head = h; draw(); });
    headSel.appendChild(b);
  });
  c.appendChild(headSel);

  const scaleCb = V.htmlEl("input", { type: "checkbox" }); scaleCb.checked = true;
  const l1 = V.htmlEl("label", {}); l1.appendChild(scaleCb); l1.appendChild(document.createTextNode(" ÷√d scaling (off = softmax saturates to winner-take-all)"));
  scaleCb.addEventListener("change", () => { state.scale = scaleCb.checked; draw(); });
  c.appendChild(l1);

  const maskCb = V.htmlEl("input", { type: "checkbox" }); maskCb.checked = true;
  const l2 = V.htmlEl("label", {}); l2.appendChild(maskCb); l2.appendChild(document.createTextNode(" causal mask (✕ = future hidden)"));
  maskCb.addEventListener("change", () => { state.mask = maskCb.checked; draw(); });
  c.appendChild(l2);

  draw();
  V.caption(container, "Every token scores every other token - this whole n×n grid is the O(n²) bill. Click a row to inspect its softmax. Switch heads: each one independently learned to track something different (try head 3: “purred” finds “cat”). Toggle scaling off and watch distributions collapse to spikes.");
};
