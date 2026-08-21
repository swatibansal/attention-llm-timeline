/* Interactive: linear attention — the re-association trick and the flat memory bar.
   Play the token stream: full attention's memory grows, the linear state doesn't,
   and old exact content visibly smudges. */

window.Visuals["linear-attention"] = function (container) {
  const V = window.VisualHelpers;
  const W = 470, H = 240, gs = 5, cell = 20;
  const MAXTOK = 40;
  const state = { t: 0, playing: null };

  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });

  // the re-association headline
  const assoc = V.svgEl("g");
  svg.appendChild(assoc);
  function drawAssoc(linear) {
    assoc.textContent = "";
    const str1 = linear ? "Q ( Kᵀ V )" : "( Q Kᵀ ) V";
    const note = linear ? "d×d first: tiny fixed state, O(n)" : "n×n first: the quadratic matrix, O(n²)";
    assoc.appendChild(V.text(24, 26, str1, { "font-size": 16, fill: "#e6edf3", "font-family": "monospace" }));
    assoc.appendChild(V.text(130, 26, "← " + note, { "font-size": 10, fill: linear ? "#6bcb77" : "#ff6b6b" }));
  }
  drawAssoc(false);

  // state grid
  svg.appendChild(V.text(24, 56, "the whole memory: one d×d state", { "font-size": 10 }));
  const cells = [];
  for (let i = 0; i < gs; i++) for (let j = 0; j < gs; j++) {
    const r = V.svgEl("rect", { x: 24 + j * cell, y: 64 + i * cell, width: cell - 2, height: cell - 2, rx: 3, fill: "#161b22" });
    svg.appendChild(r);
    cells.push(r);
  }
  // counters and bars
  const tokLbl = V.text(200, 76, "tokens seen: 0", { fill: "#e6edf3", "font-size": 12 });
  svg.appendChild(tokLbl);
  svg.appendChild(V.text(200, 104, "full-attention KV cache:", { "font-size": 10 }));
  const fullBar = V.svgEl("rect", { x: 200, y: 110, width: 1, height: 13, rx: 3, fill: "#ff6b6b" });
  svg.appendChild(fullBar);
  svg.appendChild(V.text(200, 144, "linear-attention state:", { "font-size": 10 }));
  const linBar = V.svgEl("rect", { x: 200, y: 150, width: 30, height: 13, rx: 3, fill: "#6bcb77" });
  svg.appendChild(linBar);
  svg.appendChild(V.text(236, 161, "flat, forever", { "font-size": 9, fill: "#6bcb77" }));
  const smudgeLbl = V.text(24, 190, "", { "font-size": 10, fill: "#9aa7b4" });
  svg.appendChild(smudgeLbl);
  const recallLbl = V.text(24, 210, "", { "font-size": 10 });
  svg.appendChild(recallLbl);

  function step() {
    if (state.t >= MAXTOK) { stop(); return; }
    state.t++;
    drawAssoc(true);
    tokLbl.textContent = "tokens seen: " + state.t;
    fullBar.setAttribute("width", Math.min(250, state.t * 6.2));
    // pulse cells: new writes overwrite; older content fades toward mush
    cells.forEach((r, idx) => {
      const heat = V.prand(idx, state.t, 3);
      const blur = Math.min(0.85, state.t / MAXTOK);
      r.setAttribute("fill", V.heatColor(0.15 + heat * (1 - blur * 0.4) * 0.7));
    });
    if (state.t > 12) smudgeLbl.textContent = "every token is squashed into the same 25 numbers — early exact content is smudging";
    if (state.t > 26) { recallLbl.textContent = "“what was token #2, exactly?” → a smudge. Retrieval is the casualty."; recallLbl.setAttribute("fill", "#ff6b6b"); }
  }
  function stop() {
    if (state.playing) { clearInterval(state.playing); state.playing = null; btn.textContent = "▶ stream tokens"; }
  }

  container.appendChild(svg);
  const c = V.controls(container);
  const btn = V.htmlEl("button", {}, "▶ stream tokens");
  btn.addEventListener("click", () => {
    if (state.playing) { stop(); return; }
    if (state.t >= MAXTOK) { // reset
      state.t = 0;
      drawAssoc(false);
      fullBar.setAttribute("width", 1);
      smudgeLbl.textContent = ""; recallLbl.textContent = "";
      cells.forEach(r => r.setAttribute("fill", "#161b22"));
    }
    btn.textContent = "⏸ pause";
    state.playing = setInterval(step, 180);
  });
  c.appendChild(btn);
  V.caption(container, "Remove softmax and the parentheses move: instead of an n×n comparison table, keep a d×d running summary updated per token. Press play — the red cache grows with every token, the green state never does. The fine print plays out in the grid: one fixed-size board absorbing everything, smudging as it goes.");
};
