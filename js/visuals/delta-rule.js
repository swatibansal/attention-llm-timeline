/* Interactive: the delta rule - additive vs error-correcting memory.
   The classic example: "the code is 40 ... actually the code is 55."
   Additive memory drifts to 95; delta memory retrieves 40, computes +15, lands 55. */

window.Visuals["delta-rule"] = function (container) {
  const V = window.VisualHelpers;
  const W = 470, H = 230;
  const svg = V.svgEl("svg", { viewBox: `0 0 ${W} ${H}`, width: W });

  // script of animation steps: [additiveVal, deltaVal, narration, deltaNarration]
  const script = [
    { add: null, del: null, say: "input: “the code is 40”", addSay: "", delSay: "" },
    { add: 40, del: 40, say: "both memories store 40", addSay: "write +40", delSay: "write +40" },
    { add: 40, del: 40, say: "input: “actually, the code is 55”", addSay: "", delSay: "" },
    { add: 40, del: 40, say: "delta memory first RETRIEVES what it has…", addSay: "(doesn't look)", delSay: "reads: 40" },
    { add: 40, del: 40, say: "…and computes the error: 55 − 40 = +15", addSay: "", delSay: "Δ = +15" },
    { add: 95, del: 55, say: "write!", addSay: "40 + 55 = 95 ✗", delSay: "40 + 15 = 55 ✓" }
  ];
  let stepIdx = 0, timer = null;

  function memoryBox(x, title, color) {
    const g = V.svgEl("g");
    g.appendChild(V.text(x + 70, 34, title, { "text-anchor": "middle", fill: color, "font-weight": "bold", "font-size": 11 }));
    g.appendChild(V.svgEl("rect", { x, y: 44, width: 140, height: 64, rx: 8, fill: "#1c2330", stroke: color, "stroke-width": 2 }));
    g.appendChild(V.text(x + 12, 62, "slot: “the code”", { "font-size": 9 }));
    const val = V.text(x + 70, 94, "-", { "text-anchor": "middle", "font-size": 22, fill: "#e6edf3", "font-weight": "bold" });
    g.appendChild(val);
    const op = V.text(x + 70, 126, "", { "text-anchor": "middle", "font-size": 10, fill: color });
    g.appendChild(op);
    svg.appendChild(g);
    return { val, op };
  }
  const addBox = memoryBox(40, "additive (2020 linear attn)", "#ff6b6b");
  const delBox = memoryBox(280, "delta rule (2021)", "#6bcb77");
  const narration = V.text(235, 160, "", { "text-anchor": "middle", "font-size": 12, fill: "#e6edf3" });
  svg.appendChild(narration);
  const verdict = V.text(235, 190, "", { "text-anchor": "middle", "font-size": 11 });
  svg.appendChild(verdict);

  function render() {
    const s = script[stepIdx];
    addBox.val.textContent = s.add === null ? "-" : s.add;
    delBox.val.textContent = s.del === null ? "-" : s.del;
    addBox.op.textContent = s.addSay;
    delBox.op.textContent = s.delSay;
    narration.textContent = s.say;
    if (stepIdx === script.length - 1) {
      addBox.val.setAttribute("fill", "#ff6b6b");
      delBox.val.setAttribute("fill", "#6bcb77");
      verdict.textContent = "blind accumulation corrupts; targeted correction edits. Same memory size - very different memory.";
      verdict.setAttribute("fill", "#9aa7b4");
    } else {
      addBox.val.setAttribute("fill", "#e6edf3");
      delBox.val.setAttribute("fill", "#e6edf3");
      verdict.textContent = "";
    }
  }

  function play() {
    if (timer) { clearInterval(timer); timer = null; }
    stepIdx = 0;
    render();
    timer = setInterval(() => {
      stepIdx++;
      if (stepIdx >= script.length) { clearInterval(timer); timer = null; return; }
      render();
    }, 1300);
  }

  container.appendChild(svg);
  const c = V.controls(container);
  const btn = V.htmlEl("button", {}, "▶ replay: “the code is 40 … actually 55”");
  btn.addEventListener("click", play);
  c.appendChild(btn);
  render();
  play();
  V.caption(container, "Linear attention's additive write can only pile on: 40 then 55 gives 95 - the memory corrupts itself. The delta rule looks first, computes the correction (+15), and lands on 55. This one edit-instead-of-append idea is what the entire 2024 linear revival is built on.");
};
