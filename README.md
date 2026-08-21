# The Attention Timeline

Every attention mechanism from 2014 to 2025, ordered **strictly by launch date**, each presented as the answer to a problem that existed at that moment - with honest pros, cons, and "when you'd pick it". An independent research timeline of how the field paid down attention's two bills: O(n²) compute and the ever-growing KV cache.

**Live site:** https://attention-llm-timeline.netlify.app/

## Running it

No framework, no build step. Either:

- open `index.html` directly (`file://` works - data ships as both JSON and a generated JS fallback), or
- `netlify dev` / drag-and-drop the folder onto Netlify (`netlify.toml` publishes the root).

## The date policy (read this before trusting any date)

Every date is the **arXiv v1 submission date**, read from the arXiv abstract page's "[Submitted on …]" line. Not conference dates, not blog announcements, not model release dates - one consistent rule, applied everywhere. The three exceptions are flagged (⚑) below and in the UI.

| Mechanism | v1 date | Source |
|---|---|---|
| Additive attention (Bahdanau) | 2014-09-01 | arXiv 1409.0473 |
| Learned absolute PE (ConvS2S) | 2017-05-08 | arXiv 1705.03122 |
| Scaled dot-product + MHA | 2017-06-12 | arXiv 1706.03762 |
| Sinusoidal PE | 2017-06-12 | arXiv 1706.03762 |
| Transformer-XL | 2019-01-09 | arXiv 1901.02860 |
| Sparse Transformer | 2019-04-23 | arXiv 1904.10509 |
| MQA | 2019-11-06 | arXiv 1911.02150 |
| Sliding window (Longformer) | 2020-04-10 | arXiv 2004.05150 |
| Linear attention | 2020-06-29 | arXiv 2006.16236 |
| Delta rule (FWP) | 2021-02-22 | arXiv 2102.11174 |
| RoPE | 2021-04-20 | arXiv 2104.09864 |
| Top-k attention | 2021-06-13 | arXiv 2106.06899 |
| ALiBi | 2021-08-27 | arXiv 2108.12409 |
| FlashAttention | 2022-05-27 | arXiv 2205.14135 |
| GQA | 2023-05-22 | arXiv 2305.13245 |
| Position Interpolation | 2023-06-27 | arXiv 2306.15595 |
| NTK-aware scaling | 2023-06-29 | Reddit r/LocalLLaMA (u/bloc97) ⚑ |
| YaRN | 2023-08-31 | arXiv 2309.00071 (submitted 31 Aug despite the 2309 ID) |
| Attention sinks | 2023-09-29 | arXiv 2309.17453 |
| Mamba | 2023-12-01 | arXiv 2312.00752 |
| MLA (DeepSeek-V2) | 2024-05-07 | arXiv 2405.04434 |
| Parallelized DeltaNet | 2024-06-10 | arXiv 2406.06484 |
| Gated DeltaNet | 2024-12-09 | arXiv 2412.06464 |
| NSA | 2025-02-16 | arXiv 2502.11089 |
| Qwen3-Next | 2025-09-11 | Alibaba Qwen release ⚑ (no arXiv) |
| DSA (V3.2-Exp) | 2025-09-29 | DeepSeek announcement news250929 ⚑ (no arXiv) |
| DroPE (Sakana AI) | 2025-12-13 | arXiv 2512.12167 |

### The three ⚑ flags, and what they mean

1. **NTK-aware scaling (2023-06-29)** - **not a paper.** It is a Reddit post on r/LocalLLaMA by u/bloc97 (Bowen Peng, later first author of YaRN), posted 29 Jun 2023 16:28 UTC (`created_utc` 1688026889, verified from the archived post's metadata on 2026-08-21) - two days after Position Interpolation hit arXiv. Citing the Reddit post is the honest citation; there is no arXiv version.
2. **Qwen3-Next (2025-09-11)** - **a model release, not a paper.** The date is the official public Alibaba Qwen announcement (11 Sep 2025 17:50 UTC, decoded from the X post's snowflake ID; vLLM support posted the same day). Artifact dates are distinguished deliberately: the Hugging Face repo was created 9 Sep 2025 per repo metadata, with pre-announcement visibility unknown. Later reports (e.g. Qwen3-Coder-Next, arXiv 2603.00729) document the same architecture but postdate the launch.
3. **DSA (2025-09-29)** - **no arXiv paper for the mechanism's launch.** The date is DeepSeek's official V3.2-Exp announcement (the URL slug `news250929` encodes it); the tech report PDF lives in the GitHub repo. DSA is also described in the later DeepSeek-V3.2 report (arXiv 2512.02556, v1 2 Dec 2025), which postdates the launch and so is a secondary reference, not the dated source.

These flags appear in the UI on the affected cards (hover the ⚑). Two earlier flags - Bahdanau and Top-k, originally flagged because their arXiv abstract pages rendered without submission lines - were **cleared on 20 Aug 2026** by direct verification on the rendered pages ("[Submitted on 1 Sep 2014]", "[Submitted on 13 Jun 2021]"); their cards keep an ⓘ note recording the re-check.

### Date traps this timeline defuses

- **DroPE** is Sakana AI's arXiv 2512.12167 - *not* DoPE "Denoising Rotary Position Embedding" (2511.09146) and *not* DPE (2504.18857). Three similarly-named papers.
- **YaRN** was submitted **31 Aug 2023** despite its September-looking arXiv ID (2309.00071).
- **NTK-aware scaling has no paper** - the primary source is a Reddit post, two days after Position Interpolation hit arXiv.
- **DSA has no arXiv entry** - cite the DeepSeek release.
- **Gated DeltaNet's** real title is "Gated Delta Networks: Improving Mamba2 with Delta Rule".
- **MQA is from 2019**, even though everyone remembers it as a 2022+ idea - launch and adoption differ by ~3 years.
- **Learned absolute positional embeddings (2017-05-08) predate the Transformer (2017-06-12)** by a month - chronology surprises, and the timeline preserves it.

## Architecture

```
attention-timeline/
├── index.html
├── css/style.css
├── js/app.js               # renders everything from JSON; strict date sort;
│                           #   refuses to render any card with <2 cons or no pickWhen;
│                           #   self-checks every DOM date against the JSON on load
├── js/visuals/*.js         # one module per interactive visual + static SVG generators
├── data/mechanisms.json    # THE verified source of truth (dates, papers, pros/cons)
├── data/plain-explanations.json  # unofficial analogy layer, clearly labeled in the UI
├── data/*.js               # auto-generated wrappers so file:// works (fetch fallback)
├── scripts/gen-data-js.py  # regenerates the wrappers
├── scripts/verify.py       # pre-submission checks (see below)
└── netlify.toml
```

**Content rules enforced in code, not by convention:**

- Dates, paper titles, pros/cons, and "pick it when" text render *only* from `data/mechanisms.json`. Nothing is regenerated from model memory.
- The "In plain words" analogies live in a separate file (`data/plain-explanations.json`), are visually distinct, and carry an explicit "not part of the verified dataset" disclaimer.
- No card renders without at least 2 cons and a "pick it when" - the renderer raises a visible error banner instead.
- On every page load the app diffs each rendered `<time datetime>` against the JSON, checks strict chronological DOM order, and confirms all ⚑ flags are shown; the console logs `DATE-CHECK PASSED` or a visible error banner appears.

**Pre-publication check:** `python3 scripts/verify.py` - confirms the JS data wrappers are byte-equivalent to the JSON, all gates hold, the three flags are present, and every date in this README's table matches `mechanisms.json`.

## Sources

All primary sources (arXiv papers, the NTK Reddit post, the DeepSeek release) are linked on each mechanism's card and listed in the date table above. Dates were verified against those primary sources; the analogies in the "In plain words" sections are original explanatory writing.
