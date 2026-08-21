// AUTO-GENERATED from data/plain-explanations.json so the app works from file:// (fetch is blocked there).
// Do not edit by hand - regenerate with scripts/gen-data-js.py. Verified against the JSON by scripts/verify.py.
window.PLAIN_EXPLANATIONS = {
  "meta": {
    "note": "UNOFFICIAL pedagogical layer. Analogies and examples written for readability; NOT part of the verified dataset (data/mechanisms.json). Dates, paper titles, pros/cons and 'pick it when' text come only from mechanisms.json.",
    "generated": "2026-08-20"
  },
  "explanations": {
    "bahdanau-attention": {
      "analogy": "Before this, a translator had to memorize the whole sentence, put the original away, and translate from memory. Attention lets the translator keep the source text on the desk and glance back at the relevant word each time they write one.",
      "example": "Translating a 40-word sentence: when writing word 30, the model literally looks back at the original and asks 'which source words matter right now?' - and learns the answer by itself."
    },
    "learned-absolute-pe": {
      "analogy": "Give every position in the sentence a numbered theater seat, and let the model memorize what each seat 'feels like'. Seat 17 gets its own learned personality vector.",
      "example": "Trained with 1,024 seats? Then seat 1,025 is a total stranger - the model has never met it, and quality falls off a cliff. That hard ceiling is the whole story of this mechanism."
    },
    "scaled-dot-product": {
      "analogy": "A meeting room where every word can look at every other word at the same time. Each word asks a question (Q), every other word holds up a name tag (K) and some content (V), and the best matches get the most attention. Multiple heads means several of these conversations run in parallel - one tracking grammar, one tracking names, one tracking position.",
      "example": "In 'The animal didn't cross the street because it was tired', the word 'it' looks around the room and locks onto 'animal'. The catch: a room of 100,000 words means ~10 billion glances - that's the O(n²) bill."
    },
    "sinusoidal-pe": {
      "analogy": "A clock with many hands - some spin fast, some crawl. Each position in the sentence is a unique snapshot of all the hand angles. Any position, even one far beyond training, still has a well-defined reading.",
      "example": "Position 10 and position 11 differ mostly in the fast hands; position 10 and position 1,000 differ in the slow ones. 'Has a reading' isn't the same as 'the model knows what to do with it', though - that gap is the con."
    },
    "transformer-xl": {
      "analogy": "Reading a book one page at a time and wiping your memory at every page turn - that was the vanilla Transformer. Transformer-XL keeps the previous page open on the desk (you can look at it, just not rewrite it) and stops counting word positions from the top of each page, counting the distance between words instead.",
      "example": "Its two ideas outlived it separately: 'the past is a reusable cache' became the KV-cache worldview, and 'position should be relative, not absolute' is the exact thought RoPE and ALiBi each finished in 2021."
    },
    "sparse-transformer": {
      "analogy": "Instead of re-reading every page of the book for every new word, follow a fixed skimming rule: read the pages right around you, plus every Nth page. Cheap, and after a few rounds of skimming, information from anywhere can reach you indirectly.",
      "example": "Like studying with a rule of 'current chapter + every chapter summary'. Works great - unless the one fact you need is on a page your rule never visits."
    },
    "mqa": {
      "analogy": "Eight researchers (query heads) used to each keep a private copy of all their notes (K and V). MQA makes them share one copy. The bookshelf (KV cache) shrinks 8x - but they can no longer each annotate it differently.",
      "example": "Serving a chatbot: the shelf of notes per user is what fills GPU memory. One shared copy means 8x more users per GPU, at the price of a real quality haircut."
    },
    "sliding-window": {
      "analogy": "Reading with a narrow flashlight: you only see the last few hundred words, and older text goes dark. Stacking layers is like a relay - layer 2 can hear about things layer 1 saw - so distant info arrives indirectly, like a game of telephone.",
      "example": "Fine for a chat about the last five minutes. But ask 'what was the account number 50,000 tokens ago?' and it's architecturally impossible - the flashlight simply cannot point there."
    },
    "linear-attention": {
      "analogy": "Throw away the ever-growing pile of notes and keep one fixed-size whiteboard instead. Every new word gets summarized onto the board. The board never grows - that's the superpower - but old exact quotes get smudged as new stuff is written over them.",
      "example": "After a million tokens, full attention keeps a million notes; linear attention still has one whiteboard. Ask it to recall the exact phone number from page 2 and you'll get a smudge."
    },
    "delta-rule": {
      "analogy": "The fix for the smudgy whiteboard: correct entries instead of piling on. If the board says 'code = 40' and the truth is now 55, don't add another note (40 + 55 = 95, nonsense) - look up the old value, compute the correction (+15), and edit it.",
      "example": "The classic example: 'the code is 40 ... actually, the code is 55.' Additive memory drifts to 95; delta memory lands on 55. Same board size, but now it can update facts."
    },
    "rope": {
      "analogy": "Encode position as a spin: each word's vectors get rotated by an angle that depends on its seat number, some dimensions spinning fast, some slow. When two words compare notes, only the difference in their angles matters - so what the model learns is 'how far apart are we?', not 'what seat am I in?'.",
      "example": "Words 3 and 7 have the same relative twist as words 103 and 107 - relative position for free. But push past the trained length and the fast spinners wrap around like a clock past midnight, and the model misreads distances."
    },
    "topk-attention": {
      "analogy": "At a party, you only genuinely listen to the handful of loudest relevant voices anyway - softmax already concentrates attention on a few winners. So keep just the top k voices and skip storing the rest.",
      "example": "Like a search engine: nobody reads result #4,000. The gotcha: you still have to score every voice to find the loudest ones, so it saves memory, not compute."
    },
    "alibi": {
      "analogy": "No seat numbers at all. Just one rule of physics: the farther away a word is, the quieter it sounds. Different heads get different hearing - some near-sighted (only neighbors), some far-sighted (mild penalty).",
      "example": "Because 'far = quieter' works the same at any length, a model trained on 1K tokens keeps behaving at 2K (the paper's demonstrated claim) and degrades gracefully beyond. The honest price: genuinely distant facts are structurally muffled - extrapolation was bought with a bias."
    },
    "flash-attention": {
      "analogy": "Not a new recipe - a better kitchen workflow. The old way walked to the pantry (slow big GPU memory) for every step. FlashAttention preps in small batches right at the counter (tiny fast on-chip memory) and never writes the giant intermediate table down at all. Same dish, exactly, 2-4x faster.",
      "example": "It changed no math and no capability - only the price. Which is exactly why it killed a generation of approximations: they were competing against 'exact but slow', and exact suddenly stopped being slow."
    },
    "gqa": {
      "analogy": "The middle setting on the notebook dial: not 8 private copies of the notes (MHA), not 1 shared copy (MQA), but teams - say, pairs of query heads sharing 4 copies. Most of MQA's savings, almost none of its quality loss.",
      "example": "Turn the dial in the visual: cache shrinks steadily, quality barely moves until the far end. That sweet spot is why nearly every model you used in 2024-25 shipped with GQA."
    },
    "position-interpolation": {
      "analogy": "Your model learned positions 0-2,048 and you need 4,096. Don't venture into unknown territory - shrink the map instead: relabel position 4,096 as '2,048', squeezing all positions into the range the model already knows. Then a short fine-tune to adjust to the denser spacing.",
      "example": "Like shrinking a photo to fit a frame: everything fits, but fine detail gets slightly blurry - neighboring words now look positionally closer than they are."
    },
    "ntk-aware": {
      "analogy": "Smarter squeezing: instead of shrinking the whole photo, keep the faces sharp and stretch only the background. RoPE has fast dimensions (fine, local detail) and slow ones (coarse, global position) - stretch the slow ones, leave the fast ones alone.",
      "example": "One line of code changing RoPE's base number - and it needs zero fine-tuning. It was posted on Reddit two days after Position Interpolation hit arXiv, and that rope_theta knob is now quietly inside most open models."
    },
    "yarn": {
      "analogy": "The tailored version of the same idea: measure each frequency band - leave the fast ones untouched, stretch the slow ones, sew a smooth ramp between, and adjust the attention 'temperature' for long sequences. The Reddit hack, formalized by its own author.",
      "example": "This is how open models jumped to 128K context without 128K pretraining. Price of the tailoring: more knobs, and a misconfigured knob hurts silently."
    },
    "attention-sinks": {
      "analogy": "Softmax must spend 100% of its attention budget somewhere, every step. When there's nothing worth looking at, models dump the surplus on the tokens that are always there - the very first ones. They become a junk drawer. Evict them (as sliding windows do) and the model falls apart.",
      "example": "The fix is almost funny: permanently keep the first ~4 tokens next to the sliding window, and you can stream millions of tokens on a fixed memory budget. But note what it isn't: the evicted middle is gone forever - streaming over a long past, not comprehending one."
    },
    "mamba": {
      "analogy": "A conveyor-belt memory with smart dials: every arriving word gets to turn the 'remember this' and 'forget that' knobs itself before flowing into a fixed-size state. Nothing ever looks back - there is no attention at all - the state just carries everything worth keeping forward.",
      "example": "It matched Transformers without any attention, which forced the field to ask what attention was actually buying. The answer - exact lookups into the past - is precisely why the winning designs became hybrids instead of converts."
    },
    "mla": {
      "analogy": "Vacuum-storage bags for the KV cache: compress every token's keys and values together into one small pouch, store only pouches, and unpack on the fly when reading (with the unpacking math folded in so it's nearly free). One complication: position labels (RoPE) don't survive vacuum-packing, so they travel in a separate side pocket.",
      "example": "~93% less cache than standard attention - smaller than GQA with quality at or above full MHA. This is the compression that funded DeepSeek's price war; you felt this mechanism as an API invoice."
    },
    "parallel-deltanet": {
      "analogy": "The delta rule was a single meticulous clerk who had to edit ledger entries strictly one at a time - correct, but untrainable at scale. This paper reorganizes the arithmetic so a whole team edits chunks in parallel and the final ledger is mathematically identical.",
      "example": "Same 2021 math, now GPU-shaped: suddenly trainable at billion-parameter scale, beating Mamba on recall tasks. The idea didn't wait three years to be right - it waited for a trainability trick."
    },
    "gated-deltanet": {
      "analogy": "A whiteboard memory with two controls it always needed: a fade knob (the gate - old, stale writing slowly dims away) and a precision pen (the delta rule - walk up and correct one specific entry). Forgetting and editing, finally in the same memory.",
      "example": "Turn off the fade: the board clutters with stale facts. Turn off the pen: corrections blur. Together they beat both parents - and this is the linear layer inside Qwen3-Next-style hybrids, doing most layers' work while a few exact-attention layers handle precise recall."
    },
    "nsa": {
      "analogy": "Earlier sparsity was a skimming rule handed to the model ('read every 10th page'). NSA raises a student who learns to skim from day one, with three habits trained together: keep chapter summaries (compressed tokens), choose which pages matter (learned block selection), and always hold the current page (sliding window).",
      "example": "Because the skimming is trained in - not bolted on - it matches full attention on benchmarks at a fraction of the cost, decoding up to ~11x faster at 64K. The price: you must commit at pretraining; you can't teach an already-trained model this way of reading."
    },
    "qwen3-next": {
      "analogy": "A newsroom staffing decision: three fast, cheap reporters (linear layers, who summarize as they go) for every one meticulous fact-checker (an exact attention layer, who can look anything up verbatim). You no longer pick a mechanism - you set a staffing budget per layer.",
      "example": "80 billion parameters with only ~3 billion working per token, 262K context, ~10x faster at long inputs than the dense model it replaced - the 'attention as a per-layer budget' ending of this timeline, shipped as something you can download."
    },
    "dsa": {
      "analogy": "DeepSeek already had an expensive expert (dense V3.1) that reads everything. So they trained a tiny, fast librarian by having it watch the expert: it learns to predict which ~2,048 of 128,000 books the expert would actually pull, then full attention runs on just those.",
      "example": "The retrofit answer to NSA's from-scratch requirement - near-identical quality to the dense teacher, and DeepSeek cut API prices 50%+ overnight. The clearest moment on this timeline where attention math appeared on a customer invoice."
    },
    "drope": {
      "analogy": "Training wheels. RoPE helps the model learn what position means - but once learned, take the wheels off (expect a wobble: the loss spikes, then recovers with gentle retraining) and the model rides much farther than the wheels ever allowed.",
      "example": "Train at ~8K context with RoPE, drop it, recalibrate briefly - and run at hundreds of thousands of tokens. If it holds up, the field's oldest assumption inverts: explicit position was scaffolding for training, not a necessity for inference."
    }
  },
  "timelineLessons": {
    "mqa": "Launch ≠ adoption: published November 2019, essentially ignored until PaLM and the LLM-serving era (~2022). The idea was ready three years before the world had the problem it solved.",
    "delta-rule": "Launch ≠ adoption: published February 2021, unusable at scale until the June 2024 parallelization trick. It didn't wait to be right - it waited to be trainable."
  }
};
