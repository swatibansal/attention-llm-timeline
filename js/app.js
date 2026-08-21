/* Attention Timeline — renderer.
   Rules enforced in code, not by convention:
   - cards render in strict `date` order from data/mechanisms.json
   - a card with < 2 cons or no pickWhen refuses to render and raises an error banner
   - every DOM date is diffed back against the JSON after render (self-check)
   - dates/papers/pros/cons text comes ONLY from mechanisms.json; the plain-language
     layer is a separate, clearly-labeled unofficial file. */

(function () {
  "use strict";

  const FAMILY_COLORS = {
    core: "var(--fam-core)",
    position: "var(--fam-position)",
    kv: "var(--fam-kv)",
    sparsity: "var(--fam-sparsity)",
    linear: "var(--fam-linear)",
    "exact-fast": "var(--fam-exact-fast)"
  };
  const FAMILY_HEX = {
    core: "#ff6b6b", position: "#4ecdc4", kv: "#ffd166",
    sparsity: "#a78bfa", linear: "#6bcb77", "exact-fast": "#ff9f43"
  };
  const ERA_COLORS = {
    exactness: "#ff6b6b", "first-bill": "#ffd166", "position-wars": "#4ecdc4",
    "year-of-length": "#a78bfa", "memory-strikes-back": "#6bcb77", "learned-selection": "#ff9f43"
  };
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // UI copy only — one-liners for the header guide (the verified era stories
  // from mechanisms.json render in full at each era header).
  const ACT_BLURBS = {
    exactness: "Attention is born, then made parallel and exact. Nobody counts cost at 512 tokens.",
    "first-bill": "Sequences grow and the n² matrix plus KV cache become real money. Attend to less, cache less — or become an RNN.",
    "position-wars": "RoPE vs ALiBi on how to encode position; FlashAttention makes exact attention fast and kills a generation of approximations.",
    "year-of-length": "Context length becomes a product feature: GQA by default, and a cottage industry of RoPE stretching (PI → NTK → YaRN).",
    "memory-strikes-back": "KV cache dominates serving cost again: MLA compresses it, and the 2021 delta rule finally becomes trainable.",
    "learned-selection": "Sparsity becomes a trained component, API prices halve, and explicit position may have been scaffolding all along."
  };
  const FAMILY_BLURBS = {
    core: "The exact mechanism itself — from Bahdanau's original to multi-head attention.",
    position: "How a model knows word order — and every trick for stretching it past training length.",
    kv: "Shrinking the per-token memory cache that GPU serving bills are made of.",
    sparsity: "Attend to fewer places: hand-drawn stencils first, learned selection later.",
    linear: "Drop softmax, keep a fixed-size state — attention that behaves like an RNN.",
    "exact-fast": "Same exact math, radically faster kernels. Changes the price, not the capability."
  };

  function fatal(msg) {
    const box = document.getElementById("data-error");
    box.hidden = false;
    box.textContent = "DATA INTEGRITY ERROR: " + msg;
    console.error(msg);
  }

  function formatDate(iso) { // "2017-06-12" -> "12 Jun 2017"; approximate dates keep their day
    const [y, m, d] = iso.split("-").map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  async function loadJSON(path, fallbackGlobal) {
    try {
      const r = await fetch(path);
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (e) {
      // file:// blocks fetch — fall back to the generated .js wrapper
      if (window[fallbackGlobal]) return window[fallbackGlobal];
      throw new Error("could not load " + path + " and no fallback global " + fallbackGlobal);
    }
  }

  async function main() {
    let data, plain;
    try {
      [data, plain] = await Promise.all([
        loadJSON("data/mechanisms.json", "MECHANISMS_DATA"),
        loadJSON("data/plain-explanations.json", "PLAIN_EXPLANATIONS")
      ]);
    } catch (e) {
      fatal(e.message);
      return;
    }

    // strict date sort; stable tie-break by original array index (deterministic)
    const mechanisms = data.mechanisms
      .map((m, i) => ({ m, i }))
      .sort((a, b) => (a.m.date < b.m.date ? -1 : a.m.date > b.m.date ? 1 : a.i - b.i))
      .map(x => x.m);

    renderFilters(data);
    renderActsStrip(data);
    renderOverview(data, mechanisms);
    renderTimeline(data, mechanisms, plain);
    renderFooter(data);
    wireStoryMode();
    selfCheck(data, mechanisms);
  }

  /* ---------- header: family filter chips ---------- */

  const activeFamilies = new Set();

  function renderFilters(data) {
    const holder = document.getElementById("family-filters");
    Object.entries(data.families).forEach(([key, label]) => {
      const chip = el("button", "chip active");
      chip.title = FAMILY_BLURBS[key] || "";
      chip.style.setProperty("--chip-color", FAMILY_HEX[key]);
      const sw = el("span", "swatch");
      chip.appendChild(sw);
      chip.appendChild(document.createTextNode(label));
      chip.dataset.family = key;
      activeFamilies.add(key);
      chip.addEventListener("click", () => {
        if (activeFamilies.has(key)) { activeFamilies.delete(key); chip.classList.remove("active"); }
        else { activeFamilies.add(key); chip.classList.add("active"); }
        applyFilter();
      });
      holder.appendChild(chip);
    });
  }

  function applyFilter() {
    document.querySelectorAll(".card").forEach(card => {
      card.classList.toggle("filtered-out", !activeFamilies.has(card.dataset.family));
    });
    document.querySelectorAll(".ov-dot, .ov-stem").forEach(dot => {
      dot.classList.toggle("filtered-out", !activeFamilies.has(dot.dataset.family));
    });
    document.querySelectorAll(".era-section").forEach(sec => {
      const any = sec.querySelectorAll(".card:not(.filtered-out)").length > 0;
      sec.classList.toggle("empty", !any);
    });
  }

  /* ---------- hero: the six clickable act blocks ---------- */

  function renderActsStrip(data) {
    const strip = document.getElementById("acts-strip");
    data.eras.forEach(era => {
      // era.title is "Act I - The field wants exactness"
      const [actNo, actTitle] = era.title.split(" - ");
      const block = el("button", "act-block");
      block.style.setProperty("--g-color", ERA_COLORS[era.id]);
      const head = el("span", "act-block-head");
      head.appendChild(el("span", "act-no", actNo.toUpperCase()));
      head.appendChild(el("span", "act-years", era.years));
      block.appendChild(head);
      block.appendChild(el("strong", "act-title", actTitle));
      block.appendChild(el("span", "act-blurb", ACT_BLURBS[era.id] || ""));
      block.addEventListener("click", () => {
        const sec = document.getElementById("era-" + era.id);
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      strip.appendChild(block);
    });
  }

  /* ---------- overview strip ---------- */

  function renderOverview(data, mechanisms) {
    const NS = "http://www.w3.org/2000/svg";
    const W = 1020, H = 148, x0 = 34, x1 = W - 24;
    const bandTop = 22, bandH = 84, axisY = bandTop + bandH / 2;
    const t0 = 2014, t1 = 2026.4;
    const xOf = dateStr => {
      const [y, m, d] = dateStr.split("-").map(Number);
      const yr = y + (m - 1) / 12 + d / 365;
      return x0 + ((yr - t0) / (t1 - t0)) * (x1 - x0);
    };
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    function mk(tag, attrs, textContent) {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      if (textContent !== undefined) e.textContent = textContent;
      svg.appendChild(e);
      return e;
    }

    // year gridlines + labels (every year, label every other)
    for (let y = 2014; y <= 2026; y++) {
      const tx = x0 + ((y - t0) / (t1 - t0)) * (x1 - x0);
      mk("line", { x1: tx, y1: bandTop - 4, x2: tx, y2: bandTop + bandH + 4, stroke: "#1c2330", "stroke-width": 1 });
      if (y % 2 === 0) {
        mk("text", { x: tx, y: bandTop + bandH + 22, "font-size": 11, fill: "#6e7b8a", "text-anchor": "middle", "font-weight": 600 }, String(y));
      }
    }

    // era bands (date ranges derived from the mechanisms in each era)
    data.eras.forEach(era => {
      const eraMechs = mechanisms.filter(m => m.era === era.id);
      if (!eraMechs.length) return;
      const bx0 = xOf(eraMechs[0].date) - 10;
      const bx1 = xOf(eraMechs[eraMechs.length - 1].date) + 10;
      const color = ERA_COLORS[era.id];
      mk("rect", {
        x: bx0, y: bandTop, width: Math.max(14, bx1 - bx0), height: bandH, rx: 8,
        fill: color, opacity: 0.09, stroke: color, "stroke-opacity": 0.25
      });
      // act number from the title ("Act I - ..."), years underneath
      const act = era.title.split(" - ")[0];
      mk("text", { x: bx0 + 7, y: bandTop - 8, "font-size": 10, fill: color, "font-weight": 700, "letter-spacing": "0.08em" }, act.toUpperCase());
    });

    // central axis
    mk("line", { x1: x0 - 6, y1: axisY, x2: x1 + 6, y2: axisY, stroke: "#2d3646", "stroke-width": 1.5 });

    // dots — spread vertically when dates crowd; stem connects each dot to the axis
    const placed = [];
    mechanisms.forEach(m => {
      const cx = xOf(m.date);
      let cy = axisY;
      const clash = placed.filter(p => Math.abs(p.x - cx) < 14).length;
      cy += (clash % 2 === 0 ? -1 : 1) * Math.ceil(clash / 2) * 16;
      placed.push({ x: cx, y: cy });
      if (Math.abs(cy - axisY) > 2) {
        const stem = mk("line", { x1: cx, y1: axisY, x2: cx, y2: cy, stroke: FAMILY_HEX[m.family], "stroke-width": 1, opacity: 0.45, class: "ov-stem" });
        stem.dataset.family = m.family;
      }
      const dot = mk("circle", {
        cx, cy, r: 6.5, fill: FAMILY_HEX[m.family],
        stroke: "#0d1117", "stroke-width": 1.5, class: "ov-dot"
      });
      dot.dataset.family = m.family;
      const title = document.createElementNS(NS, "title");
      title.textContent = `${m.name} — ${formatDate(m.date)}`;
      dot.appendChild(title);
      dot.addEventListener("click", () => {
        const card = document.getElementById("card-" + m.id);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    document.getElementById("overview-strip").appendChild(svg);
  }

  /* ---------- timeline cards ---------- */

  function renderTimeline(data, mechanisms, plain) {
    const holder = document.getElementById("timeline");
    const eraById = {};
    data.eras.forEach(e => { eraById[e.id] = e; });
    let currentEraId = null, currentSection = null, currentCards = null;

    mechanisms.forEach(m => {
      if (m.era !== currentEraId) {
        currentEraId = m.era;
        const era = eraById[m.era];
        currentSection = el("section", "era-section");
        currentSection.id = "era-" + m.era;
        currentSection.style.setProperty("--era-color", ERA_COLORS[m.era]);
        const head = el("div", "era-header");
        head.appendChild(el("div", "era-years", era.years));
        const h2 = el("h2", null, era.title);
        head.appendChild(h2);
        head.appendChild(el("p", "era-story", era.story));
        currentSection.appendChild(head);
        currentCards = el("div", "era-cards");
        currentSection.appendChild(currentCards);
        holder.appendChild(currentSection);
      }
      const card = buildCard(data, m, plain);
      if (card) currentCards.appendChild(card);
    });
  }

  function buildCard(data, m, plain) {
    // hard gates — never render a card without cons and a pickWhen
    if (!Array.isArray(m.cons) || m.cons.length < 2) {
      fatal(`mechanism "${m.id}" has fewer than 2 cons — refusing to render it.`);
      return null;
    }
    if (!m.pickWhen) {
      fatal(`mechanism "${m.id}" has no pickWhen — refusing to render it.`);
      return null;
    }

    const card = el("article", "card");
    card.id = "card-" + m.id;
    card.dataset.family = m.family;
    card.style.setProperty("--fam-color", FAMILY_HEX[m.family]);

    // top row: date badge, provenance, family
    const top = el("div", "card-top");
    const time = document.createElement("time");
    time.className = "date-badge";
    time.setAttribute("datetime", m.date); // byte-for-byte from JSON — verified by selfCheck()
    time.textContent = formatDate(m.date);
    top.appendChild(time);
    if (m.dateNote) {
      const flagged = m.dateNote.startsWith("FLAG:");
      const prov = el("span", flagged ? "prov-flag" : "prov-note", flagged ? "⚑ provenance" : "ⓘ date note");
      prov.title = m.dateNote;
      top.appendChild(prov);
    }
    const famTag = el("span", "family-tag", data.families[m.family]);
    famTag.style.setProperty("--fam-color", FAMILY_HEX[m.family]);
    top.appendChild(famTag);
    card.appendChild(top);

    card.appendChild(el("h3", null, m.name));
    const paperLine = el("p", "paper-line");
    const a = document.createElement("a");
    a.href = m.link; a.target = "_blank"; a.rel = "noopener";
    a.textContent = m.paper;
    paperLine.appendChild(a);
    card.appendChild(paperLine);

    // the problem at that moment
    const year = m.date.slice(0, 4);
    const prob = el("div", "problem-block");
    const probLabel = el("span", "label", `The problem in ${year}`);
    prob.appendChild(probLabel);
    prob.appendChild(document.createTextNode(m.problem));
    card.appendChild(prob);

    // launch ≠ adoption ribbon (mqa, delta-rule)
    const lesson = plain && plain.timelineLessons && plain.timelineLessons[m.id];
    if (lesson) {
      const rib = el("div", "lesson-ribbon");
      rib.appendChild(el("span", "hourglass", "⏳"));
      rib.appendChild(el("span", null, lesson));
      card.appendChild(rib);
    }

    // plain-language layer (unofficial)
    const pl = plain && plain.explanations && plain.explanations[m.id];
    if (pl) {
      const block = el("div", "plain-block");
      block.appendChild(el("span", "label", "In plain words"));
      block.appendChild(el("p", null, pl.analogy));
      const ex = el("p", "plain-example", pl.example);
      block.appendChild(ex);
      block.appendChild(el("span", "plain-disclaimer",
        "Analogy for intuition only — not part of the verified dataset. Dates, pros/cons and quotes come from data/mechanisms.json."));
      card.appendChild(block);
    }

    // visual
    const vh = el("div", "visual-holder");
    card.appendChild(vh);
    const renderer = window.Visuals && window.Visuals[m.id];
    if (renderer) {
      try { renderer(vh, m); }
      catch (e) {
        console.error("visual failed for " + m.id, e);
        vh.appendChild(el("p", "visual-caption", "Visual: " + m.visual));
      }
    } else {
      vh.appendChild(el("p", "visual-caption", "Visual: " + m.visual));
    }

    // how it works
    const how = el("div", "how-block");
    how.appendChild(el("span", "label", "How it works"));
    how.appendChild(document.createTextNode(m.how));
    card.appendChild(how);

    // pros / cons
    const pc = el("div", "pros-cons");
    const prosCol = el("div", "pros");
    prosCol.appendChild(el("h4", null, "Pros"));
    const prosUl = el("ul");
    m.pros.forEach(p => prosUl.appendChild(el("li", null, p)));
    prosCol.appendChild(prosUl);
    const consCol = el("div", "cons");
    consCol.appendChild(el("h4", null, "Cons"));
    const consUl = el("ul");
    m.cons.forEach(cn => consUl.appendChild(el("li", null, cn)));
    consCol.appendChild(consUl);
    pc.appendChild(prosCol);
    pc.appendChild(consCol);
    card.appendChild(pc);

    // pick it when
    const pick = el("div", "pick-strip");
    pick.appendChild(el("span", "label", "Pick it when"));
    pick.appendChild(document.createTextNode(m.pickWhen));
    card.appendChild(pick);

    return card;
  }

  /* ---------- footer ---------- */

  function renderFooter(data) {
    const f = document.getElementById("what-comes-next");
    f.appendChild(el("h2", null, "What comes next"));
    const finalEra = data.eras[data.eras.length - 1];
    f.appendChild(el("p", null, finalEra.story));
    f.appendChild(el("p", null,
      "The trajectory across all six acts: attention is becoming a per-layer budget decision, not an architecture identity — " +
      "hybrid stacks mixing linear and exact layers, sparsity learned rather than drawn, and position increasingly implicit. " +
      "If DroPE holds, the next era trains position in and throws it away."));

    const also = el("div", "also-notable");
    also.appendChild(el("h3", null, "Also notable (not on the timeline)"));
    also.appendChild(el("p", "unverified-note", "⚠ " + data.alsoNotable.note));
    const ul = el("ul");
    data.alsoNotable.items.forEach(it => ul.appendChild(el("li", null, it)));
    also.appendChild(ul);
    f.appendChild(also);

    f.appendChild(el("p", "footer-credit",
      "Dates are arXiv v1 submission dates by policy (see README for the three flagged exceptions). " +
      "Full provenance: data/mechanisms.json; all primary sources are linked per card."));
  }

  /* ---------- story mode ---------- */

  function wireStoryMode() {
    const t = document.getElementById("story-mode-toggle");
    t.addEventListener("change", () => document.body.classList.toggle("story-mode", t.checked));
  }

  /* ---------- self-check: diff every DOM date against the JSON ---------- */

  function selfCheck(data, mechanisms) {
    const errors = [];
    // 1. every card's <time datetime> matches the JSON byte-for-byte
    const byId = {};
    data.mechanisms.forEach(m => { byId[m.id] = m; });
    document.querySelectorAll(".card").forEach(card => {
      const id = card.id.replace(/^card-/, "");
      const domDate = card.querySelector("time").getAttribute("datetime");
      if (!byId[id]) errors.push(`card ${id} has no JSON entry`);
      else if (domDate !== byId[id].date) errors.push(`date mismatch for ${id}: DOM "${domDate}" vs JSON "${byId[id].date}"`);
    });
    // 2. card count matches mechanism count
    const cardCount = document.querySelectorAll(".card").length;
    if (cardCount !== data.mechanisms.length) errors.push(`${cardCount} cards rendered but JSON has ${data.mechanisms.length} mechanisms`);
    // 3. cards appear in strict date order in the DOM
    const domDates = Array.from(document.querySelectorAll(".card time")).map(t => t.getAttribute("datetime"));
    for (let i = 1; i < domDates.length; i++) {
      if (domDates[i] < domDates[i - 1]) errors.push(`DOM order violation at index ${i}: ${domDates[i]} after ${domDates[i - 1]}`);
    }
    // 4. flagged entries show their caveat
    data.mechanisms.filter(m => m.dateNote && m.dateNote.startsWith("FLAG:")).forEach(m => {
      const card = document.getElementById("card-" + m.id);
      if (!card || !card.querySelector(".prov-flag")) errors.push(`flagged entry ${m.id} does not show a provenance flag`);
    });
    if (errors.length) {
      document.body.dataset.dateCheck = "FAILED";
      fatal(errors.join(" | "));
    } else {
      document.body.dataset.dateCheck = "PASSED-" + cardCount;
      console.log(`DATE-CHECK PASSED: ${cardCount}/${data.mechanisms.length} cards, all DOM dates byte-identical to mechanisms.json, strict chronological order, all flags shown.`);
    }
  }

  main();
})();
