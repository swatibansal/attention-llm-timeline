// AUTO-GENERATED from data/mechanisms.json so the app works from file:// (fetch is blocked there).
// Do not edit by hand - regenerate with scripts/gen-data-js.py. Verified against the JSON by scripts/verify.py.
window.MECHANISMS_DATA = {
  "meta": {
    "generated": "2026-08-20",
    "datePolicy": "Every 'date' is the arXiv v1 submission date read from the arXiv abstract page's '[Submitted on ...]' line, except entries whose 'dateSourceType' is not 'arxiv-v1' (see 'dateNote'). Timeline order is strictly by 'date'.",
    "verificationFlags": [
      "ntk-aware: Reddit post, not a paper; created_utc 1688026889 = 29 Jun 2023 16:28 UTC (archived post metadata via PullPush, verified 2026-08-21). Earlier ~30 Jun estimate from secondary sources corrected.",
      "dsa: not an arXiv paper; date is the official DeepSeek announcement (URL slug news250929). DSA is also described in the later DeepSeek-V3.2 report (arXiv 2512.02556, v1 2 Dec 2025), which postdates the mechanism's launch.",
      "CLEARED 2026-08-20: bahdanau-attention and topk-attention were originally flagged because the arXiv abstract pages rendered without their submission lines; both lines now verified directly on the rendered pages ('[Submitted on 1 Sep 2014]', '[Submitted on 13 Jun 2021]')."
    ]
  },
  "eras": [
    {
      "id": "exactness",
      "years": "2014-2017",
      "title": "Act I - The field wants exactness",
      "story": "Attention is born to kill a bottleneck: the single fixed vector RNN encoders squeezed a sentence into. Bahdanau lets the decoder look back at everything; the Transformer removes recurrence entirely and makes every token attend to every token, exactly, in parallel. Nobody is counting the bill yet - contexts are 512 tokens. Curiously, learned absolute positions (ConvS2S, May 2017) beat the Transformer's sinusoids to print by a month."
    },
    {
      "id": "first-bill",
      "years": "2019-2020",
      "title": "Act II - The first bill arrives",
      "story": "GPT-2-era models want longer sequences and cheaper serving, and the n-squared matrix plus a per-head KV cache is suddenly real money. Three escape routes appear almost at once: attend to fewer places (Sparse Transformer, sliding window), cache fewer heads (MQA - published 2019, ignored for three years), or remove softmax entirely and become an RNN again (linear attention). The field wants its memory back."
    },
    {
      "id": "position-wars",
      "years": "2021-2022",
      "title": "Act III - The position wars",
      "story": "If you cannot afford long attention, at least encode position so that longer might someday work. RoPE rotates it in, ALiBi penalizes it in, and the delta rule quietly fixes linear attention's blurry memory in a paper almost nobody reads at the time. Then FlashAttention changes the rules: exact attention gets 2-4x faster without approximating anything, and a generation of clever approximations dies because the exact baseline stopped being slow."
    },
    {
      "id": "year-of-length",
      "years": "2023",
      "title": "Act IV - The year of length",
      "story": "ChatGPT makes context length a product feature. GQA becomes the serving default. Vanilla RoPE extrapolation turns out to be unreliable beyond training length, so a stretching industry appears in months: Position Interpolation (June), NTK-aware scaling (a Reddit post, two days later), YaRN (August). StreamingLLM notices softmax was hiding attention sinks in the first tokens all along. The field wants length, cheaply, on models it already trained."
    },
    {
      "id": "memory-strikes-back",
      "years": "2023-2024",
      "title": "Act V - Memory strikes back",
      "story": "Serving frontier models at scale makes KV cache the dominant cost again. DeepSeek's MLA compresses the cache into a low-rank latent and pays for V2/V3/R1's price war. Meanwhile the linear-attention line revives: the 2021 delta rule gets parallelized (June), then gated (December), and becomes good enough to hybridize with full attention. Second time the field asks for its memory back - but now it keeps a few exact layers as insurance."
    },
    {
      "id": "learned-selection",
      "years": "2025",
      "title": "Act VI - Learn what to attend to, forget where you are",
      "story": "Sparsity stops being a hand-designed pattern and becomes a trained component: NSA trains block sparsity from scratch, DSA retrofits a tiny learned indexer onto a frontier model and cuts API prices in half - the attention bill made visible on an actual invoice. And DroPE shows you can train with RoPE then throw it away, suggesting explicit positional encoding was a training aid, not an inference necessity. The obvious extrapolation: attention becomes a per-layer budget decision (hybrid stacks), not an architecture identity."
    }
  ],
  "families": {
    "core": "Core attention",
    "position": "Positional encoding & length extension",
    "kv": "KV-cache & memory efficiency",
    "sparsity": "Sparse / selective attention",
    "linear": "Linear attention & recurrent state",
    "exact-fast": "Exact but faster (kernels)"
  },
  "mechanisms": [
    {
      "id": "bahdanau-attention",
      "name": "Additive attention (Bahdanau)",
      "family": "core",
      "era": "exactness",
      "date": "2014-09-01",
      "dateSourceType": "arxiv-v1",
      "dateNote": "Verified directly on the rendered arXiv abstract page (re-checked 20 Aug 2026): '[Submitted on 1 Sep 2014]'. An earlier fetch limitation flag was cleared.",
      "paper": "Neural Machine Translation by Jointly Learning to Align and Translate (Bahdanau, Cho, Bengio)",
      "link": "https://arxiv.org/abs/1409.0473",
      "problem": "Seq2seq RNNs crushed an entire source sentence into one fixed vector; translation quality collapsed on long sentences.",
      "how": "At each decoder step, score every encoder state with a small MLP, softmax the scores, take the weighted sum as context. The decoder learns where to look.",
      "visual": "Two token rows (source/target); animated alignment lines whose thickness follows softmax weights as the decoder emits each word.",
      "pros": [
        "Removed the fixed-vector bottleneck; long-sentence quality recovered.",
        "Learned soft alignment came free and was interpretable.",
        "The founding idea: content-based addressing over a variable-length memory."
      ],
      "cons": [
        "Still sequential - built on RNNs, so no training parallelism.",
        "MLP scoring per query-key pair is expensive versus a dot product.",
        "One attention 'head'; no notion of multiple relation types."
      ],
      "pickWhen": "Historical. You would not ship it today, but every mechanism below is a descendant of this addressing scheme."
    },
    {
      "id": "learned-absolute-pe",
      "name": "Learned absolute positional embeddings",
      "family": "position",
      "era": "exactness",
      "date": "2017-05-08",
      "dateSourceType": "arxiv-v1",
      "dateNote": "ConvS2S predates the Transformer paper by a month. Earlier use: End-To-End Memory Networks (Sukhbaatar et al., arXiv 1503.08895, v1 31 Mar 2015). BERT (1810.04805, v1 11 Oct 2018) and GPT made it the early-LLM default.",
      "paper": "Convolutional Sequence to Sequence Learning (Gehring et al., Facebook)",
      "link": "https://arxiv.org/abs/1705.03122",
      "problem": "Non-recurrent architectures see tokens as a bag - something must tell the model that word 3 precedes word 4.",
      "how": "A trainable embedding table indexed by absolute position, added to the token embedding. Position 17 has its own learned vector, like a vocabulary of positions.",
      "visual": "Token embedding + position embedding vector addition; a lookup table that visibly ends at max_position, with position 20,000 falling off the table.",
      "pros": [
        "Dead simple; the optimizer decides what position means.",
        "Fits the training distribution as well as anything can.",
        "No hand-designed inductive bias to get wrong."
      ],
      "cons": [
        "Hard length ceiling: trained to 1,024 positions means position 1,025 is an untrained random vector. No extrapolation, at all.",
        "To claim 1M context you must train at 1M - prohibitive.",
        "Absolute position is the wrong abstraction for language; offsets matter more than coordinates."
      ],
      "pickWhen": "Fixed-length encoder workloads (BERT-style classification) where train length equals serve length. Wrong for any model that must generalize past its training window."
    },
    {
      "id": "scaled-dot-product",
      "name": "Scaled dot-product + multi-head attention",
      "family": "core",
      "era": "exactness",
      "date": "2017-06-12",
      "dateSourceType": "arxiv-v1",
      "paper": "Attention Is All You Need (Vaswani et al., Google)",
      "link": "https://arxiv.org/abs/1706.03762",
      "problem": "Bahdanau attention worked but sat on top of RNNs: sequential training, MLP scoring, one head. Recurrence itself was the bottleneck.",
      "how": "Project each token to Q, K, V. Scores = QK^T / sqrt(d_k), causal mask, softmax, weighted sum of V. Split into h heads over slices of the embedding so heads specialize independently. Everything is one batched matrix multiply - fully parallel training.",
      "visual": "The anchor visual: interactive n-by-n score heatmap; toggle sqrt(d_k) scaling on/off (softmax saturates without it), toggle causal mask, watch a softmax row normalize. Head selector shows different heads lighting different token pairs.",
      "pros": [
        "Exact: every token can retrieve from every other token; nothing is approximated or forgotten.",
        "Training parallelism unlocked the scaling era - this is why GPUs and transformers co-evolved.",
        "Heads specialize emergently (syntax, coreference, position) without being told to.",
        "Still the quality gold standard every mechanism below is measured against."
      ],
      "cons": [
        "Compute is O(n^2): 1K tokens is a 1M-entry matrix; 100K tokens is 10B entries per layer per head.",
        "The KV cache - an autoregressive inference cost: every past token's keys and values are kept in GPU memory to generate the next token - grows linearly per token, per layer, per head. At 32K context a single user costs gigabytes; serving is a RAM business.",
        "Softmax must distribute mass over everything - later shown to create attention-sink pathologies.",
        "Every mechanism after this one exists because of this bill."
      ],
      "pickWhen": "Short contexts (up to a few K) where quality is everything - and as the exact layers inside modern hybrid stacks. It was never wrong, only expensive."
    },
    {
      "id": "sinusoidal-pe",
      "name": "Sinusoidal positional encoding",
      "family": "position",
      "era": "exactness",
      "date": "2017-06-12",
      "dateSourceType": "arxiv-v1",
      "paper": "Attention Is All You Need (Vaswani et al.) - Section 3.5",
      "link": "https://arxiv.org/abs/1706.03762",
      "problem": "Same as learned absolute PE, but the authors wanted positions that exist for lengths never seen in training - without a lookup table's hard ceiling.",
      "how": "Fixed (non-learned) sin/cos waves at geometrically spaced frequencies, one pair per dimension, added to token embeddings. Any position, however large, has a well-defined encoding; relative offsets are linear functions of the encodings.",
      "visual": "Stacked sine waves of increasing wavelength; slide a position cursor and watch the fingerprint vector change; extend the cursor past training length - the encoding exists but the model was never trained there.",
      "pros": [
        "Zero parameters; defined for unbounded positions.",
        "Relative offsets are linearly recoverable in principle.",
        "The frequency-spectrum idea is the direct ancestor of RoPE, NTK scaling, and YaRN."
      ],
      "cons": [
        "Defined at any length is not the same as working at any length: models trained short still degrade badly when run long.",
        "Added at the input, so positional signal must survive every layer to reach attention.",
        "In head-to-head practice it beat learned PE by little; both lost the long-context era."
      ],
      "pickWhen": "Pedagogy and small models. Its real legacy is conceptual: think of position as frequencies - the whole 2023 RoPE-stretching industry manipulates exactly these frequencies."
    },
    {
      "id": "transformer-xl",
      "name": "Transformer-XL (segment recurrence + relative positions)",
      "family": "position",
      "era": "first-bill",
      "date": "2019-01-09",
      "dateSourceType": "arxiv-v1",
      "dateNote": "Promoted from the footnotes 2026-08-20 after direct verification on the rendered arXiv abstract page: '[Submitted on 9 Jan 2019]'.",
      "paper": "Transformer-XL: Attentive Language Models Beyond a Fixed-Length Context (Dai, Yang, Yang, Carbonell, Le, Salakhutdinov)",
      "link": "https://arxiv.org/abs/1901.02860",
      "problem": "Vanilla Transformers train on fixed-length segments in isolation: nothing flows across segment boundaries, and absolute positions are meaningless when every segment restarts counting from zero.",
      "how": "Cache the previous segment's hidden states and let the current segment attend into them (recurrence over segments, gradients stopped at the boundary), and score attention by query-key distance instead of absolute coordinates - relative positional encoding, so cached states stay valid wherever the window has moved.",
      "visual": "Two text segments side by side; attention arrows from segment 2 reaching back into segment 1's cached, frozen states; a relative-distance ruler replacing absolute position indices.",
      "pros": [
        "Dependencies learned ~450% longer than vanilla Transformers by attending into cached previous segments - context beyond the training window, in January 2019.",
        "First mainstream relative positional encoding in a Transformer LM - the conceptual door RoPE and ALiBi later walked through.",
        "The segment-state cache prefigures the modern view of the past as reusable memory (and the recurrence theme the linear line revived)."
      ],
      "cons": [
        "Cached states are frozen (no gradients flow into them), so cross-segment learning is shallower than true end-to-end attention.",
        "It extends context, it does not shrink the bill: memory grows with the cache, and attention over it is still quadratic in the window.",
        "Its specific relative-PE parameterization was complex and lost the ecosystem to simpler successors (RoPE, ALiBi)."
      ],
      "pickWhen": "Historical bridge - pick its ideas, not the architecture. On this timeline it marks the moment position went relative and the past became a cache, months before the first sparsity paper."
    },
    {
      "id": "sparse-transformer",
      "name": "Sparse attention (fixed patterns)",
      "family": "sparsity",
      "era": "first-bill",
      "date": "2019-04-23",
      "dateSourceType": "arxiv-v1",
      "paper": "Generating Long Sequences with Sparse Transformers (Child, Gray, Radford, Sutskever - OpenAI)",
      "link": "https://arxiv.org/abs/1904.10509",
      "problem": "First serious attempt at the O(n^2) bill: GPT-2-era OpenAI wanted to model sequences of tens of thousands of steps (images, music) and full attention could not fit.",
      "how": "Each position attends only through hand-designed strided and local patterns whose composition still connects every pair within a few layers. O(n*sqrt(n)) instead of O(n^2).",
      "visual": "n-by-n matrix where only strided columns and local diagonal bands are lit; pattern selector (strided vs fixed) shows different sparsity masks.",
      "pros": [
        "Broke the quadratic barrier first; sequences of 12K+ steps became trainable in 2019.",
        "Composition of patterns preserves full connectivity across layers.",
        "Proved sparsity works - the direct ancestor of everything from Longformer to NSA."
      ],
      "cons": [
        "Patterns are hand-designed guesses; if the dependency your data needs is not on the stencil, the model routes it awkwardly through intermediate positions.",
        "Needed custom GPU kernels years before that was comfortable.",
        "Quality gap versus full attention on tasks needing arbitrary long-range retrieval."
      ],
      "pickWhen": "Long data with regular structure (images, audio, music). The 2025 lesson (NSA/DSA) is that the pattern should be learned, not drawn by hand - but this paper asked the right question six years early."
    },
    {
      "id": "mqa",
      "name": "Multi-Query Attention (MQA)",
      "family": "kv",
      "era": "first-bill",
      "date": "2019-11-06",
      "dateSourceType": "arxiv-v1",
      "dateNote": "Published Nov 2019, largely ignored until PaLM (2022) and the LLM serving era. Launch date and adoption date differ by ~3 years - a timeline lesson in itself.",
      "paper": "Fast Transformer Decoding: One Write-Head is All You Need (Shazeer, Google)",
      "link": "https://arxiv.org/abs/1911.02150",
      "problem": "Incremental decoding is memory-bandwidth-bound: every generated token re-reads the entire KV cache, and with h heads you store and move h copies of K and V.",
      "how": "Keep h query heads but share a single K and single V across all of them. KV cache shrinks by h times (e.g., 8x); the bandwidth bill shrinks with it.",
      "visual": "8 query-head boxes all wired to one shared K/V box, versus MHA's 8 private K/V boxes; KV-cache bar shrinking 8x.",
      "pros": [
        "KV cache and decode bandwidth cut by the head count - the single biggest serving lever of its size.",
        "More users per GPU; longer contexts per user, purely from memory savings.",
        "One-page idea, trivially implementable."
      ],
      "cons": [
        "Measurable quality drop: one shared key-space is a real representational loss; heads can no longer disagree about what to remember.",
        "Training can be less stable.",
        "So aggressive that the field later retreated to GQA - MQA is the endpoint, not the sweet spot."
      ],
      "pickWhen": "Serving-constrained deployments - edge devices, extreme-throughput endpoints - where memory is the binding constraint and a quality haircut is acceptable. Wrong when quality is the product."
    },
    {
      "id": "sliding-window",
      "name": "Sliding window + global attention (Longformer)",
      "family": "sparsity",
      "era": "first-bill",
      "date": "2020-04-10",
      "dateSourceType": "arxiv-v1",
      "dateNote": "Precursor: local/strided patterns in Sparse Transformer (23 Apr 2019). Popularized in decoder LLMs by Mistral 7B (arXiv 2310.06825, v1 10 Oct 2023; model announced late Sep 2023).",
      "paper": "Longformer: The Long-Document Transformer (Beltagy, Peters, Cohan - AI2)",
      "link": "https://arxiv.org/abs/2004.05150",
      "problem": "Documents are thousands of tokens but most linguistic dependency is local; paying n^2 for mostly-local structure is waste.",
      "how": "Each token attends only to a window of w neighbors: O(n*w). Stacked layers grow the receptive field (layer L reaches ~L*w away), like CNNs. Longformer adds a few global tokens for task-level aggregation.",
      "visual": "Banded diagonal matrix; a window-size slider; a receptive-field cone growing across stacked layers to show how distant info arrives indirectly.",
      "pros": [
        "Linear in sequence length; matches how most text dependency actually behaves.",
        "KV cache can be truncated to the window - bounded memory during generation.",
        "Simple, kernel-friendly, and battle-tested (Mistral 7B shipped it in a mainstream LLM)."
      ],
      "cons": [
        "Information beyond the window travels only by multi-hop relay through layers - lossy and slow, like a game of telephone.",
        "Direct long-range retrieval ('what was the account number 50K tokens ago?') is architecturally impossible.",
        "Needs patches for its own blind spots: global tokens, or attention sinks (see 2023)."
      ],
      "pickWhen": "Long inputs with local structure - summarization, code files, streaming - especially interleaved with full-attention layers (the gpt-oss / hybrid pattern). Wrong as the only mechanism in a retrieval-heavy 1M-token agent."
    },
    {
      "id": "linear-attention",
      "name": "Linear attention (kernelized / recurrent form)",
      "family": "linear",
      "era": "first-bill",
      "date": "2020-06-29",
      "dateSourceType": "arxiv-v1",
      "paper": "Transformers are RNNs: Fast Autoregressive Transformers with Linear Attention (Katharopoulos et al.)",
      "link": "https://arxiv.org/abs/2006.16236",
      "problem": "Both bills at once: O(n^2) compute and a KV cache that grows forever. What exactly forces them? The softmax.",
      "how": "Remove softmax (replace with a feature map), and (QK^T)V re-associates to Q(K^T V): maintain a fixed d-by-d state matrix S, updated additively per token. Attention becomes an RNN with constant memory - O(n) compute, O(1) state.",
      "visual": "The re-association animation: parentheses moving from (QK^T)V to Q(K^TV); a fixed-size state grid absorbing tokens while the context counter climbs and the memory bar stays flat.",
      "pros": [
        "Constant memory at any context length - the KV cache simply does not exist.",
        "O(n) compute; recurrent form gives constant-time per-token decoding.",
        "Reframed attention as an RNN, founding the whole modern linear/state-space line (DeltaNet, Mamba, GLA)."
      ],
      "cons": [
        "The state is a lossy summary: everything ever seen is squashed into d-by-d numbers, so precise recall of specific tokens degrades - fatal for retrieval tasks.",
        "Losing softmax loses competition: no sharp winner-take-most weighting, and every query reads the same accumulated state rather than a fresh distribution over old keys.",
        "Naive additive updates blur the memory (see delta rule, 2021).",
        "Wave 1 died against the quality bar; it took the delta rule plus gating plus hybrids (2024) to come back."
      ],
      "pickWhen": "Unbounded streams where throughput and flat memory beat exact recall. In 2026 you almost never pick it alone - you pick its descendants inside a hybrid stack."
    },
    {
      "id": "delta-rule",
      "name": "Delta rule / fast weight programmers",
      "family": "linear",
      "era": "position-wars",
      "date": "2021-02-22",
      "dateSourceType": "arxiv-v1",
      "paper": "Linear Transformers Are Secretly Fast Weight Programmers (Schlag, Irie, Schmidhuber)",
      "link": "https://arxiv.org/abs/2102.11174",
      "problem": "Linear attention's additive update corrupts its own memory: if the slot for a key holds 40 and the model needs it to hold 55, addition gives 95, not 55.",
      "how": "Before writing, retrieve what the state already stores for this key, compute the error (delta) against the new value, and write only the correction. The state update becomes an error-correcting edit - literally the 1960s delta learning rule applied to a fast-weight memory.",
      "visual": "Two side-by-side memories ingesting 'the code is 40 ... actually the code is 55': additive memory drifts to 95; delta memory retrieves 40, computes +15, lands on 55.",
      "pros": [
        "Turns blind accumulation into targeted editing - the state can update facts, not just pile them up.",
        "Big gains on associative-recall tasks, exactly where linear attention hurt most.",
        "The conceptual key that unlocked the 2024 linear revival."
      ],
      "cons": [
        "Memory capacity is still fixed at d-by-d; editing well does not mean remembering more.",
        "The update is inherently sequential - it resisted parallel training until 2024, which is why it sat unused for three years.",
        "In 2021 it was a small-scale research result nobody benchmarked against GPT-3."
      ],
      "pickWhen": "Not directly - via DeltaNet/Gated DeltaNet. On the timeline it marks the moment linear attention learned to edit; adoption had to wait for the parallelization trick."
    },
    {
      "id": "rope",
      "name": "RoPE (Rotary Position Embedding)",
      "family": "position",
      "era": "position-wars",
      "date": "2021-04-20",
      "dateSourceType": "arxiv-v1",
      "paper": "RoFormer: Enhanced Transformer with Rotary Position Embedding (Su et al.)",
      "link": "https://arxiv.org/abs/2104.09864",
      "problem": "Absolute positions (learned or sinusoidal) encode coordinates, but language cares about offsets - and additive input encodings must survive the whole network to matter.",
      "how": "Rotate each 2D pair of Q and K dimensions by an angle proportional to position, at geometrically spaced frequencies - applied inside attention, not at the input. The dot product between positions m and n then depends only on m-n: relative position for free.",
      "visual": "The signature visual: vectors rotating on circles at different frequencies; drag two tokens along a sequence and watch their relative angle - and score - stay constant; push distance past training length and watch fast dimensions wrap around and alias.",
      "pros": [
        "Relative encoding with zero parameters, fully compatible with KV caching.",
        "Injected at every attention layer - the signal cannot fade through depth.",
        "Won the ecosystem: LLaMA, Qwen, DeepSeek, Mistral - the default of the modern era, with a hundred extensions built on it."
      ],
      "cons": [
        "Vanilla RoPE extrapolation is unreliable beyond training length: unseen rotation angles sharply degrade perplexity - the flaw that spawned PI, NTK, YaRN, and eventually DroPE.",
        "Trained to 32K means tested to 32K; degradation quietly starts earlier (8-16K in practice).",
        "Low-rank compression schemes (MLA) had to engineer around it - RoPE does not commute with compression, forcing a decoupled RoPE path."
      ],
      "pickWhen": "The default. You pick RoPE unless you have a specific reason not to - and then you spend 2023's entire toolbox stretching it, or 2025's DroPE removing it."
    },
    {
      "id": "topk-attention",
      "name": "Top-k attention",
      "family": "sparsity",
      "era": "position-wars",
      "date": "2021-06-13",
      "dateSourceType": "arxiv-v1",
      "dateNote": "Verified directly on the rendered arXiv abstract page (re-checked 20 Aug 2026): '[Submitted on 13 Jun 2021]'. An earlier fetch limitation flag was cleared.",
      "paper": "Memory-efficient Transformers via Top-k Attention (Gupta, Dar, Goodman, Ciprut, Berant)",
      "link": "https://arxiv.org/abs/2106.06899",
      "problem": "Softmax's output is dominated by a handful of keys anyway - so why materialize and store the full n-by-n matrix?",
      "how": "Compute scores in chunks, keep only the k largest per query, softmax over those. A drop-in approximation of trained models - no fine-tuning - trading a full matrix for a k-sparse one.",
      "visual": "A softmax row where a k-slider progressively zeroes the tail; the output vector barely moves until k gets tiny - the empirical justification for all learned sparsity after it.",
      "pros": [
        "Softmax mass really is concentrated: small k preserves quality remarkably well.",
        "Drop-in on existing models, no retraining.",
        "The empirical seed of the 2025 learned-sparsity wave (NSA, DSA are 'top-k with a trained index')."
      ],
      "cons": [
        "Saves memory, not compute: you still score every key to find the top k - the quadratic FLOPs remain without an index structure.",
        "Gather/scatter of scattered winners is GPU-unfriendly; block-level selection (NSA) was the later fix.",
        "Fixed k is a guess; the right budget varies by query, layer, and task."
      ],
      "pickWhen": "Memory-constrained inference on a model you cannot retrain. On the timeline it is the bridge from hand-drawn sparsity (2019) to learned sparsity (2025)."
    },
    {
      "id": "alibi",
      "name": "ALiBi (Attention with Linear Biases)",
      "family": "position",
      "era": "position-wars",
      "date": "2021-08-27",
      "dateSourceType": "arxiv-v1",
      "paper": "Train Short, Test Long: Attention with Linear Biases Enables Input Length Extrapolation (Press, Smith, Lewis)",
      "link": "https://arxiv.org/abs/2108.12409",
      "problem": "Every positional scheme so far degrades badly past its training length. Can a model trained at 1K run at lengths it has never seen?",
      "how": "No positional embeddings at all. Subtract a penalty proportional to key-query distance from each attention score, with a different fixed slope per head. Nearby tokens are cheap to attend to; distant ones cost more; some heads are near-sighted, some far-sighted.",
      "visual": "Score matrix with a distance-gradient overlay darkening away from the diagonal; per-head slope selector; a perplexity-vs-length chart where ALiBi stays flat past training length while sinusoidal/RoPE curves blow up.",
      "pros": [
        "Genuine, demonstrated extrapolation: trained on 1,024-token inputs, it extrapolates to 2,048 and matches the perplexity of a sinusoidal model trained at 2,048 (the paper's headline claim) - the title is the result.",
        "Zero parameters, trivially simple, faster to train than sinusoidal.",
        "Shipped in real models (BLOOM, MPT)."
      ],
      "cons": [
        "The penalty is a hard recency prior: distant tokens are structurally down-weighted, so exact long-range retrieval suffers - flat perplexity is not full long-range comprehension.",
        "Fixed hand-set slopes; the model cannot learn to override the bias where it is wrong.",
        "Lost the ecosystem war to RoPE - by 2023 the tooling, papers, and extensions all assumed RoPE."
      ],
      "pickWhen": "Training compact models short while serving longer, on recency-dominated workloads (chat, logs). Wrong for needle-in-a-haystack retrieval at distance. Its honest lesson: extrapolation was bought with a bias, not for free."
    },
    {
      "id": "flash-attention",
      "name": "FlashAttention",
      "family": "exact-fast",
      "era": "position-wars",
      "date": "2022-05-27",
      "dateSourceType": "arxiv-v1",
      "paper": "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness (Dao et al.)",
      "link": "https://arxiv.org/abs/2205.14135",
      "problem": "A reframing: attention was slow not because of FLOPs but because of memory traffic - reading and writing the n-by-n matrix to GPU HBM dominates runtime.",
      "how": "Tile Q, K, V into blocks that fit in on-chip SRAM, compute softmax incrementally with a running rescaling trick (online softmax), and never materialize the full attention matrix. Exact same output, radically less memory movement.",
      "visual": "GPU memory-hierarchy diagram (big slow HBM, tiny fast SRAM) with tiles streaming through; memory bar showing O(n^2) matrix never allocated; before/after wall-clock bar.",
      "pros": [
        "Exact - not an approximation - yet 2-4x faster and O(n) memory. 32K+ contexts became routine without changing the math.",
        "Reset the field's baseline: every approximation now had to beat a much faster exact attention, and many quietly died.",
        "Universal adoption; FlashAttention-2/3 continue the line."
      ],
      "cons": [
        "Compute is still O(n^2) - it pays the quadratic bill efficiently rather than shrinking it; at 1M tokens the FLOPs remain brutal.",
        "Deep kernel engineering tied to specific hardware generations; nontrivial to port or extend.",
        "Strictly an engineering win: it changes no capability, only the price - which is precisely why it belongs on a timeline about the bill."
      ],
      "pickWhen": "Always, wherever exact attention runs - it is not a choice against other mechanisms but the substrate under them. Included because the timeline's story is cost, and this is the biggest single cost cut ever shipped."
    },
    {
      "id": "gqa",
      "name": "Grouped-Query Attention (GQA)",
      "family": "kv",
      "era": "year-of-length",
      "date": "2023-05-22",
      "dateSourceType": "arxiv-v1",
      "paper": "GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints (Ainslie et al., Google)",
      "link": "https://arxiv.org/abs/2305.13245",
      "problem": "MQA's memory savings were needed at LLM-serving scale, but its quality haircut was not. Is there a dial between 8 KV heads and 1?",
      "how": "Partition query heads into g groups; each group shares one K/V head. g = h is MHA, g = 1 is MQA, g in between is the sweet spot. Plus a recipe to 'uptrain' existing MHA checkpoints into GQA cheaply.",
      "visual": "Interactive dial from MHA (8 KV) through GQA (2-4 KV) to MQA (1 KV): KV-cache bar shrinks while a quality bar barely moves until the far end - the trade-off made tangible.",
      "pros": [
        "Nearly MQA's memory savings at nearly MHA's quality - the actual sweet spot, empirically.",
        "Convert existing checkpoints with ~5% extra compute; no from-scratch retraining.",
        "Became the industry default within a year (LLaMA-2 70B, Mistral, Qwen, most of 2024-25)."
      ],
      "cons": [
        "Still a compromise: quality measurably below full MHA, memory above MQA - it moves along the trade-off rather than escaping it.",
        "KV cache still grows linearly with context; GQA alone does not get you to 1M tokens.",
        "Group count is another architecture hyperparameter to tune per scale."
      ],
      "pickWhen": "The default for any dense LLM that will actually be served. Wrong only at the extremes: tiny research models (keep MHA) or when even GQA's cache is too big (see MLA)."
    },
    {
      "id": "position-interpolation",
      "name": "Position Interpolation (PI)",
      "family": "position",
      "era": "year-of-length",
      "date": "2023-06-27",
      "dateSourceType": "arxiv-v1",
      "paper": "Extending Context Window of LLMs via Positional Interpolation (Chen et al., Meta)",
      "link": "https://arxiv.org/abs/2306.15595",
      "problem": "LLaMA shipped at 2K context in a year when products wanted 32K. Retraining was unaffordable, and vanilla RoPE extrapolation was unreliable past the trained window.",
      "how": "Do not extrapolate - interpolate. Linearly rescale positions so the longer sequence maps into the trained range (position 4096 becomes 'position 2048'), then fine-tune briefly (~1000 steps) so the model adjusts to the denser spacing.",
      "visual": "A rotation dial being geared down: the same trained angle range now covers 2x the tokens; positions squeezing closer together on a number line.",
      "pros": [
        "2K to 32K with about 1000 fine-tuning steps - context extension became a weekend job, not a pretraining run.",
        "Stays inside the trained distribution (interpolation), which is why it is stable where extrapolation explodes.",
        "Opened the entire 2023 RoPE-stretching industry."
      ],
      "cons": [
        "Uniform squeezing compresses high-frequency dimensions the model uses for fine local distinctions - short-range resolution measurably suffers.",
        "Requires fine-tuning; not a zero-shot knob.",
        "Slight perplexity regression even at original lengths."
      ],
      "pickWhen": "You have a trained RoPE model, a modest tuning budget, and need moderate extension. Superseded in quality by NTK/YaRN within weeks - the timeline's fastest obsolescence."
    },
    {
      "id": "ntk-aware",
      "name": "NTK-aware RoPE scaling",
      "family": "position",
      "era": "year-of-length",
      "date": "2023-06-29",
      "dateSourceType": "reddit-post",
      "dateNote": "FLAG: a Reddit post, not a paper - r/LocalLLaMA, u/bloc97 (Bowen Peng, later first author of YaRN). Posted 29 Jun 2023 16:28 UTC (created_utc 1688026889, archived post metadata verified 2026-08-21). Two days after PI hit arXiv.",
      "paper": "Reddit: 'NTK-Aware Scaled RoPE allows LLaMA models to have extended (8k+) context size without any fine-tuning' (u/bloc97)",
      "link": "https://www.reddit.com/r/LocalLLaMA/comments/14lz7j5/ntkaware_scaled_rope_allows_llama_models_to_have/",
      "problem": "PI's uniform squeeze blurred the high-frequency dimensions that encode fine positional detail - and it needed fine-tuning at all.",
      "how": "Instead of rescaling positions, rescale RoPE's base (theta): low frequencies get interpolated (stretched) while high frequencies stay nearly intact. One-line change; nonuniform by construction. 'Dynamic NTK' later adjusted the base with current sequence length.",
      "visual": "Frequency-spectrum panel: PI squeezes all bars uniformly; NTK leaves tall (fast) bars alone and stretches only the slow ones. A rope_theta slider showing 10,000 growing to 500,000 (the LLaMA-3 lineage).",
      "pros": [
        "Zero fine-tuning for useful extension - a free knob on every RoPE model.",
        "Preserves short-range resolution that PI damaged.",
        "Quietly shipped everywhere: the rope_theta scaling in most open models is this idea. Also a timeline landmark: frontier research published as a Reddit post, two days after the competing arXiv paper."
      ],
      "cons": [
        "A heuristic with hand-waved theory (the NTK framing is loose); behavior at extreme ratios is unpredictable.",
        "Still degrades beyond moderate extension factors; not a route to 32x.",
        "No canonical citation or eval suite - provenance and versions (fixed vs dynamic) are messy, exactly the kind of date trap this timeline exists to avoid."
      ],
      "pickWhen": "Instant, free context relief on any RoPE checkpoint. For serious extension, use its formalized successor: YaRN."
    },
    {
      "id": "yarn",
      "name": "YaRN",
      "family": "position",
      "era": "year-of-length",
      "date": "2023-08-31",
      "dateSourceType": "arxiv-v1",
      "dateNote": "Submitted 31 Aug 2023 despite the 2309 arXiv ID.",
      "paper": "YaRN: Efficient Context Window Extension of Large Language Models (Peng, Quesnelle, Fan, Shippole)",
      "link": "https://arxiv.org/abs/2309.00071",
      "problem": "PI squeezes too bluntly; NTK is a clever hack without rigor. Which frequencies should be stretched, by how much, and what else breaks when contexts get long?",
      "how": "NTK-by-parts: split RoPE dimensions into bands by how many full rotations they complete in the context - high-frequency bands untouched, low-frequency bands interpolated, a smooth ramp between - plus an attention temperature correction for longer sequences. Small fine-tune on a sliver of data.",
      "visual": "Three-band frequency spectrum (keep / ramp / stretch) with the ramp animated; perplexity-vs-length curves for PI vs NTK vs YaRN, YaRN staying lowest longest.",
      "pros": [
        "The best-quality RoPE extension of its generation: 128K from models trained far shorter, with ~10x less data and ~2.5x fewer steps than PI-style tuning.",
        "Principled per-band treatment - the Reddit hack given real analysis (by the same author).",
        "Widely adopted for long-context variants of open models (DeepSeek, Qwen lineages)."
      ],
      "cons": [
        "More knobs: band thresholds, scale factor, temperature - misconfiguration silently hurts.",
        "Best results still need fine-tuning; zero-shot mode is weaker.",
        "Inherits RoPE's frame: it stretches the crutch rather than questioning it - the question DroPE finally asks."
      ],
      "pickWhen": "The serious answer for extending a RoPE model in 2023-2025: worth the complexity for production long-context. Wrong if you cannot fine-tune at all (use NTK/dynamic-NTK)."
    },
    {
      "id": "attention-sinks",
      "name": "Attention sinks (StreamingLLM)",
      "family": "sparsity",
      "era": "year-of-length",
      "date": "2023-09-29",
      "dateSourceType": "arxiv-v1",
      "dateNote": "Curious neighbor: 'Vision Transformers Need Registers' (2309.16588, v1 28 Sep 2023) found the same pathology in vision one day earlier - same week, two fields.",
      "paper": "Efficient Streaming Language Models with Attention Sinks (Xiao, Tian, Chen, Han, Lewis)",
      "link": "https://arxiv.org/abs/2309.17453",
      "problem": "Sliding-window generation should work for infinite streams, but perplexity explodes the moment the first tokens slide out of cache. Why do the earliest tokens matter so much?",
      "how": "Diagnosis: softmax must put its mass somewhere, so models dump surplus attention on the always-visible first tokens - they become 'sinks' regardless of content. Fix: permanently keep the first ~4 tokens' KV alongside the sliding window; better, train with a dedicated sink token from the start.",
      "visual": "Attention heatmap with a blazing first column; then a sliding window plus 4 pinned sink tokens streaming over millions of tokens while the perplexity trace stays flat - and spikes in the ablation without sinks.",
      "pros": [
        "Infinite-length streaming with a fixed cache: millions of tokens at stable perplexity, no fine-tuning, up to ~22x faster than recompute baselines.",
        "Explains a real, previously mysterious softmax pathology - diagnosis, not just patch.",
        "The insight got baked into pretraining: learned sink tokens ship in modern models (e.g., gpt-oss)."
      ],
      "cons": [
        "Not long-term memory: evicted middle tokens are gone forever - it streams over a long past, it does not comprehend one.",
        "Easily oversold: stable perplexity at 4M tokens is not retrieval at 4M tokens.",
        "Inherits sliding-window blindness beyond the live window."
      ],
      "pickWhen": "Unbounded dialogue or log streams on a fixed memory budget where recent context is what matters. Wrong wherever the task might ask about the evicted middle."
    },
    {
      "id": "mamba",
      "name": "Mamba (selective state spaces)",
      "family": "linear",
      "era": "memory-strikes-back",
      "date": "2023-12-01",
      "dateSourceType": "arxiv-v1",
      "dateNote": "Promoted from the footnotes 2026-08-20 after direct verification on the rendered arXiv abstract page: '[Submitted on 1 Dec 2023]'. Not an attention mechanism - included as the non-attention rival whose pressure shaped the linear-attention revival.",
      "paper": "Mamba: Linear-Time Sequence Modeling with Selective State Spaces (Gu, Dao)",
      "link": "https://arxiv.org/abs/2312.00752",
      "problem": "State-space models were fast but content-blind: fixed dynamics process every token identically, so they cannot decide what to remember based on what the input says - the thing attention does natively.",
      "how": "Make the SSM parameters functions of the input (selectivity): each token modulates how the recurrent state writes and forgets, computed with a hardware-aware parallel scan. Linear time, constant-size state, no attention anywhere in the stack.",
      "visual": "A recurrent state whose write/forget dials visibly move per token (selectivity), next to a fixed-dial SSM that treats every token the same; throughput bar vs a Transformer at long length.",
      "pros": [
        "First attention-free architecture to credibly match Transformer quality at ~3B scale, with ~5x generation throughput and linear scaling to million-length sequences.",
        "Selectivity gave recurrent models content-dependent memory - the same capability the delta rule pursued inside the linear-attention frame.",
        "Its pressure legitimized the 2024 linear revival: DeltaNet papers benchmark against it, and Gated DeltaNet explicitly imports Mamba2's gate."
      ],
      "cons": [
        "Same fixed-state ceiling as linear attention: precise long-range retrieval trails exact attention - the reason production stacks hybridize rather than convert.",
        "Custom scan kernels and a new parallelization idiom; far less turnkey than the transformer ecosystem it challenged.",
        "Pure-Mamba LLMs stayed niche: the ideas won (gating, selectivity, hybrids), the architecture itself largely did not."
      ],
      "pickWhen": "Throughput-bound long-sequence work (audio, DNA, logs) - or as the intellectual pressure behind the hybrids you actually deploy. On this timeline it is the outside rival that made linear memory respectable again."
    },
    {
      "id": "mla",
      "name": "Multi-head Latent Attention (MLA)",
      "family": "kv",
      "era": "memory-strikes-back",
      "date": "2024-05-07",
      "dateSourceType": "arxiv-v1",
      "paper": "DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model (DeepSeek-AI)",
      "link": "https://arxiv.org/abs/2405.04434",
      "problem": "GQA tops out: even 2-4 KV heads times long contexts times many users is too much RAM for a company serving a frontier model on export-constrained GPUs.",
      "how": "Compress each token's K and V jointly into one small low-rank latent vector (hundreds of dims, not heads-times-head-dim); cache only the latent and decompress per head on the fly - with the decompression matrices algebraically absorbed so it is nearly free. RoPE refuses to commute with the compression, so a small decoupled RoPE branch carries position separately.",
      "visual": "Fat K/V blocks funneling into a thin latent bar (~93% cache shrink), fanning back out to heads at read time; a small separate RoPE pipe bypassing the funnel; cache-size bars MHA vs GQA vs MLA.",
      "pros": [
        "~93% KV-cache reduction versus MHA - smaller cache than GQA with quality reported at or above MHA, breaking GQA's trade-off line.",
        "The economics behind DeepSeek-V2/V3/R1's serving prices; arguably the most consequential architecture change of 2024.",
        "Compression is learned end-to-end, not a post-hoc quantization."
      ],
      "cons": [
        "Real complexity: low-rank projections, absorbed matrices, and the decoupled RoPE workaround - many moving parts versus GQA's one-liner.",
        "A pretraining decision: retrofitting existing checkpoints is research-grade surgery, not a config flag.",
        "Extra projection compute per token; wins depend on being memory-bound, which is true at scale but not on every deployment."
      ],
      "pickWhen": "Designing a new large model where serving cost dominates - the 2025-26 frontier default. Wrong for small models or teams that need GQA's simplicity and checkpoint compatibility."
    },
    {
      "id": "parallel-deltanet",
      "name": "Parallelized DeltaNet",
      "family": "linear",
      "era": "memory-strikes-back",
      "date": "2024-06-10",
      "dateSourceType": "arxiv-v1",
      "paper": "Parallelizing Linear Transformers with the Delta Rule over Sequence Length (Yang, Wang, Zhang, Shen, Kim)",
      "link": "https://arxiv.org/abs/2406.06484",
      "problem": "The delta rule (2021) fixed linear attention's memory but its sequential update could not be trained at scale - the whole idea was stuck for three years.",
      "how": "Reformulate the sequence of delta updates as products of generalized Householder transformations, computed chunk-wise with a memory-efficient WY representation - hardware-parallel training across the sequence, identical math.",
      "visual": "Sequential chain of state updates folding into parallel chunk blocks; throughput bar: 2021 delta rule vs 2024 parallel version at 1.3B scale.",
      "pros": [
        "Unlocked the delta rule at 1B+ scale; outperforms Mamba and GLA on recall-heavy evals - linear attention wave 2 begins here.",
        "Pure trainability win: same delta math, now GPU-shaped.",
        "Foundation for the hybrid pattern (delta layers + occasional full attention) used in production stacks."
      ],
      "cons": [
        "Fixed-state capacity limits remain - parallelizing the update does not grow the memory.",
        "Serious kernel engineering; chunked Householder/WY math is not casual to implement or debug.",
        "Pure DeltaNet still trails full attention on exact long-range retrieval - which is why it ships in hybrids, not alone."
      ],
      "pickWhen": "As the linear layer inside hybrid architectures. On the timeline it proves a pattern: ideas wait not for correctness but for a trainability trick (delta rule 2021 → usable 2024, mirroring MQA 2019 → adopted 2022)."
    },
    {
      "id": "gated-deltanet",
      "name": "Gated DeltaNet",
      "family": "linear",
      "era": "memory-strikes-back",
      "date": "2024-12-09",
      "dateSourceType": "arxiv-v1",
      "paper": "Gated Delta Networks: Improving Mamba2 with Delta Rule (Yang, Kautz, Hatamizadeh - NVIDIA)",
      "link": "https://arxiv.org/abs/2412.06464",
      "problem": "Two linear-memory schools each had half the answer: Mamba2's decay gate forgets stale context smoothly but writes bluntly; DeltaNet writes precisely but never forgets.",
      "how": "Compose both in one update: a learned gate decays the whole state (adaptive forgetting) and the delta rule performs targeted error-correcting writes. Trained with the same chunked parallel machinery as DeltaNet.",
      "visual": "State grid with two controls: a fade knob (gating) dimming old entries and a precise-write cursor (delta) editing specific slots; toggling each off shows the respective failure (clutter vs staleness).",
      "pros": [
        "Beats both parents (Mamba2, DeltaNet) across language modeling, recall, and length extrapolation evals.",
        "Forgetting + precise editing finally gives linear state both operations a memory needs.",
        "Graduated to production: the linear layer in Qwen3-Next-style hybrid stacks (3 linear : 1 full-attention pattern)."
      ],
      "cons": [
        "Still a fixed-size lossy state: needle-in-haystack retrieval at extreme distance remains full attention's game.",
        "Additional gate parameters and tuning surface on top of already-complex kernels.",
        "Honest deployment admits the limit: it ships interleaved with exact attention layers precisely because it cannot replace them all."
      ],
      "pickWhen": "The linear workhorse layer in 2025-26 hybrid architectures: most layers Gated DeltaNet for flat memory, every Nth layer full attention for exact retrieval. Wrong as a model's only mechanism if retrieval matters."
    },
    {
      "id": "nsa",
      "name": "Native Sparse Attention (NSA)",
      "family": "sparsity",
      "era": "learned-selection",
      "date": "2025-02-16",
      "dateSourceType": "arxiv-v1",
      "paper": "Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention (Yuan et al., DeepSeek)",
      "link": "https://arxiv.org/abs/2502.11089",
      "problem": "All previous sparsity was either hand-drawn (2019), post-hoc (top-k), or inference-only. Retrofitted sparsity fights a model trained dense. What if the model learns its sparsity from token one of pretraining?",
      "how": "Three parallel branches per query - compressed coarse tokens (global gist), selected top-k blocks (learned, GPU-aligned block granularity), and a sliding window (local detail) - combined by a learned gate, trained end-to-end from scratch.",
      "visual": "Three stacked attention masks (coarse grid + scattered chosen blocks + diagonal band) merging into one; decode-speed bar at 64K: up to ~11x over full attention.",
      "pros": [
        "Trained-in sparsity matches or beats full attention on benchmarks while being drastically cheaper - the first time sparse did not mean 'slightly worse'.",
        "Block-aligned selection is designed for tensor cores, fixing top-k's scattered-gather problem.",
        "Up to ~11x decode speedup at 64K; end-to-end trainable, so the pattern serves the loss, not a heuristic."
      ],
      "cons": [
        "A pretraining commitment: three branches and gates from day one - you cannot bolt NSA onto an existing model.",
        "Meaningful architecture complexity (three attention paths to tune, schedule, and debug).",
        "Block granularity trades precision for hardware alignment; sub-block needles depend on the compressed branch catching them."
      ],
      "pickWhen": "Pretraining a new long-context model with the budget to own its architecture. Wrong for extending an existing checkpoint - that is DSA's slot, seven months later."
    },
    {
      "id": "qwen3-next",
      "name": "Qwen3-Next (production hybrid stack)",
      "family": "linear",
      "era": "learned-selection",
      "date": "2025-09-11",
      "dateSourceType": "release",
      "dateNote": "FLAG: not an arXiv paper. Date is the official public announcement (Alibaba Qwen on X, 11 Sep 2025 17:50 UTC, decoded from the post's snowflake ID; vLLM support posted the same day). Artifact dates are distinguished deliberately: the Hugging Face repo was created 9 Sep 2025 per repo metadata, with pre-announcement visibility unknown. Later reports (e.g. Qwen3-Coder-Next, arXiv 2603.00729) document the same architecture but postdate the launch.",
      "paper": "Qwen3-Next-80B-A3B release (Alibaba Qwen) - hybrid Gated DeltaNet + gated full attention",
      "link": "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct",
      "problem": "Every mechanism on this timeline is a trade-off: linear layers forget, exact layers cost. A lab shipping a frontier open model has to commit to one answer at scale.",
      "how": "Commit to both, on a budget: the stack repeats 3 Gated DeltaNet layers (flat memory, linear cost) then 1 gated full-attention layer (exact retrieval), 12 times over, plus high-sparsity MoE (80B parameters, ~3B active per token). Attention stops being an architecture identity and becomes a per-layer allocation.",
      "visual": "A 48-layer stack rendered as repeating [linear, linear, linear, EXACT] blocks; KV-cache and quality bars versus all-linear and all-exact baselines.",
      "pros": [
        "This timeline's extrapolation shipped as a product: ~10x cheaper training and ~10x faster long-context inference than the dense Qwen3-32B it succeeded, at comparable-or-better quality.",
        "Validated Gated DeltaNet at production scale nine months after the paper - the launch-to-adoption gap, collapsing.",
        "Native 262K context, affordable precisely because three quarters of the layers hold no growing KV cache."
      ],
      "cons": [
        "The exact layers remain the retrieval bottleneck; the 3:1 ratio is an empirical bet, not a solved science.",
        "Serving requires a hybrid KV-cache manager plus custom linear-attention kernels - the operational complexity moved into the inference stack.",
        "A release, not a paper: architecture details live in model cards and blog posts, with systematic reports arriving only months later."
      ],
      "pickWhen": "Choosing (or designing) a 2025-26 open model for long contexts on a budget. The hybrid per-layer allocation is the field's current working answer to this timeline's whole question."
    },
    {
      "id": "dsa",
      "name": "DeepSeek Sparse Attention (DSA)",
      "family": "sparsity",
      "era": "learned-selection",
      "date": "2025-09-29",
      "dateSourceType": "release",
      "dateNote": "FLAG: not an arXiv paper. Date is DeepSeek's official V3.2-Exp announcement (api-docs.deepseek.com/news/news250929 - the slug encodes the date); tech report PDF in the GitHub repo. DSA is also described in the later DeepSeek-V3.2 report (arXiv 2512.02556, v1 2 Dec 2025), which postdates the launch.",
      "paper": "DeepSeek-V3.2-Exp tech report (introduces DSA)",
      "link": "https://api-docs.deepseek.com/news/news250929/",
      "problem": "NSA needs pretraining from scratch. DeepSeek already had V3.1 trained dense at 128K - could sparsity be retrofitted onto a frontier model without quality loss?",
      "how": "A 'lightning indexer' - a tiny FP8 scoring head trained by distilling the dense model's own attention distribution - ranks all past tokens per query; full attention runs over only the top ~2048. Roughly O(n*k) attention, retrofit via continued training on V3.1.",
      "visual": "A small indexer network scanning a 128K token strip, lighting ~2048 winners, with dense attention running only over the lit set; an API price tag animating to 50%+ cheaper - the bill, literally.",
      "pros": [
        "Near-identical benchmark quality to the dense V3.1 teacher at long context - retrofit sparsity finally without the haircut.",
        "Cut DeepSeek's API prices 50%+ overnight: the clearest moment on this timeline where attention math showed up on a customer invoice.",
        "Indexer is tiny and FP8; the expensive part (dense attention) now touches k tokens, not n."
      ],
      "cons": [
        "Needs a dense teacher: the indexer is distilled from full attention, so the expensive thing must exist first.",
        "Fixed k (~2048) caps recall - queries genuinely needing more than k scattered tokens lose them.",
        "Explicitly experimental ('Exp'); long-tail behavior under adversarial retrieval is still being mapped by third parties."
      ],
      "pickWhen": "Serving very long contexts economically on an existing strong model. The 2025 statement that the sparsity question has flipped: no longer 'can we afford full attention?' but 'was full attention ever necessary?'"
    },
    {
      "id": "drope",
      "name": "DroPE (drop RoPE)",
      "family": "position",
      "era": "learned-selection",
      "date": "2025-12-13",
      "dateSourceType": "arxiv-v1",
      "dateNote": "Sakana AI. Do not confuse with DoPE 'Denoising Rotary Position Embedding' (2511.09146) or DPE (2504.18857) - different papers.",
      "paper": "Extending the Context of Pretrained LLMs by Dropping Their Positional Embeddings (Gelberg, Eguchi, Akiba, Cetin - Sakana AI)",
      "link": "https://arxiv.org/abs/2512.12167",
      "problem": "Every RoPE-stretching trick (PI, NTK, YaRN) reshapes rotations that break past training length. What if position, once learned, does not need the rotations at all?",
      "how": "Train normally with RoPE, then remove it entirely and briefly recalibrate at low learning rate (the loss spikes, then recovers). The causal mask plus trained Q/K geometry retain position implicitly (the NoPE observation) - RoPE was scaffolding, and scaffolding comes down. Result: large multiples of length extension (train ~8K, run in the hundreds of K).",
      "visual": "The closing visual: a rotation dial physically removed from the attention diagram; loss curve spiking at removal then annealing flat; context ruler stretching ~32x while a YaRN comparison curve gives out earlier.",
      "pros": [
        "Massive extension multiples from short training - the 'train short, stretch long' economics the whole timeline was reaching for (frontier-length pretraining costs billions; this sidesteps it).",
        "Reframes the field's oldest assumption: explicit positional encoding may be a training aid, not an inference necessity - the position arc's most elegant possible ending.",
        "Cheap: no long-context pretraining, only short recalibration; official code and 7B checkpoints are public."
      ],
      "cons": [
        "Young (Dec 2025): as of Aug 2026 the official code and checkpoints are public but no independent replication has been published - early-adopter risk is still the honest headline con.",
        "The removal transition is delicate: skip the low-LR annealing and the loss spike does not recover.",
        "Implicit position is weaker than explicit at fine-grained order sensitivity; tasks that hinge on exact token order need auditing."
      ],
      "pickWhen": "Research-frontier context extension when you can train short and recalibrate. Too young to bet a product on; exactly young enough to be the timeline's cliffhanger - if it holds, the next era trains position in and throws it away, and 'what comes next' is attention with no address system at all."
    }
  ],
  "alsoNotable": {
    "note": "Candidates not yet on the timeline. Dates are NOT yet verified against primary sources - verification pending before any of these can be promoted.",
    "items": [
      "Reformer / LSH attention (Kitaev et al., ~Jan 2020, arXiv 2001.04451)",
      "Performer / FAVOR+ random features (Choromanski et al., ~Sep-Oct 2020, arXiv 2009.14794)",
      "BigBird global+window+random sparsity (Zaheer et al., ~Jul 2020, arXiv 2007.14062)",
      "Mamba2 / state-space duality (Gu & Dao, ~May 2024, arXiv 2405.21060)"
    ]
  }
};
