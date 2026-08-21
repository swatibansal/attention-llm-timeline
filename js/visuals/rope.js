/* Interactive: RoPE - rotating vectors on circles at different frequencies.
   Drag the pair of tokens along the sequence: relative angle (and score) stays
   constant. Push the distance past training length: fast dims wrap and alias. */

window.Visuals["rope"] = function (container) {
  const V = window.VisualHelpers;
  const W = 470, H = 220;
  const TRAIN_LEN = 64;
  const freqs = [0.5, 0.12, 0.03]; // radians per position: fast, medium, slow
  const freqNames = ["fast dim", "medium dim", "slow dim"];
  const state = { start: 4, dist: 3 };

  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });
  const dial = V.svgEl("g");
  svg.appendChild(dial);

  function draw() {
    dial.textContent = "";
    const m = state.start, nPos = state.start + state.dist;
    freqs.forEach((f, k) => {
      const cx = 80 + k * 140, cy = 78, r = 44;
      dial.appendChild(V.svgEl("circle", { cx, cy, r, fill: "none", stroke: "#2d3646" }));
      dial.appendChild(V.text(cx, cy + r + 16, freqNames[k], { "text-anchor": "middle", "font-size": 9 }));
      const angM = m * f, angN = nPos * f;
      const wrapped = (nPos * f) > 2 * Math.PI * 3 && k === 0 && nPos > TRAIN_LEN;
      [[angM, "#4ecdc4", "token A"], [angN, "#ff9f43", "token B"]].forEach(([ang, color, name]) => {
        dial.appendChild(V.svgEl("line", {
          x1: cx, y1: cy,
          x2: cx + r * Math.cos(-ang), y2: cy + r * Math.sin(-ang),
          stroke: color, "stroke-width": 2.5
        }));
      });
      // relative angle arc label
      const rel = ((angN - angM) % (2 * Math.PI)) * 180 / Math.PI;
      dial.appendChild(V.text(cx, cy + r + 30, "Δ angle: " + rel.toFixed(0) + "°", { "text-anchor": "middle", "font-size": 9, fill: wrapped ? "#ff6b6b" : "#9aa7b4" }));
    });
    // legend + status
    dial.appendChild(V.svgEl("circle", { cx: 24, cy: 160, r: 4, fill: "#4ecdc4" }));
    dial.appendChild(V.text(32, 164, "token A at position " + m, { "font-size": 10 }));
    dial.appendChild(V.svgEl("circle", { cx: 190, cy: 160, r: 4, fill: "#ff9f43" }));
    dial.appendChild(V.text(198, 164, "token B at position " + nPos, { "font-size": 10 }));
    const past = nPos > TRAIN_LEN;
    const statusMsg = past
      ? "⚠ past trained length (" + TRAIN_LEN + "): fast dims have wrapped like a clock past midnight - distances misread"
      : "score between A and B depends only on the distance " + state.dist + " - slide the pair and nothing changes";
    dial.appendChild(V.text(24, 188, statusMsg, { "font-size": 9.5, fill: past ? "#ff6b6b" : "#6bcb77" }));
  }

  container.appendChild(svg);
  const c = V.controls(container);

  const lblStart = V.htmlEl("span", {}, "");
  const sStart = V.htmlEl("input", { type: "range", min: 0, max: 40, value: state.start });
  sStart.addEventListener("input", () => { state.start = +sStart.value; update(); });
  const lblDist = V.htmlEl("span", {}, "");
  const sDist = V.htmlEl("input", { type: "range", min: 1, max: 80, value: state.dist });
  sDist.addEventListener("input", () => { state.dist = +sDist.value; update(); });
  function update() {
    lblStart.textContent = "slide the pair (start = " + state.start + ")";
    lblDist.textContent = "distance = " + state.dist + (state.start + state.dist > TRAIN_LEN ? " ⚠" : "");
    draw();
  }
  c.appendChild(sStart); c.appendChild(lblStart);
  c.appendChild(sDist); c.appendChild(lblDist);
  update();

  V.caption(container, "Each dimension pair spins at its own frequency - position becomes rotation. Move both tokens together: every Δ angle is unchanged, so attention sees only relative position. Now grow the distance past the trained length and watch the fast dial wrap: that aliasing is why vanilla RoPE extrapolation is unreliable beyond training length - and why PI, NTK, YaRN, and DroPE exist.");
};
