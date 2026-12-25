# Contemplative Interpretability

Proof of concept: map four contemplative principles in LLM activations and test whether steering them changes behavior.

1. **Mindfulness** — metacognitive monitoring and self-correction
2. **Emptiness** — provisional priors and contextual flexibility
3. **Non-duality** — reduced rigid self–other distinctions
4. **Boundless care** — concern for wellbeing and harm reduction

The work is organised as notebooks, one phase at a time.

## Layout

```
notebooks/01_trajectories.ipynb   Phase 1: build L0→L3 trajectories
notebooks/02_localization.ipynb   Phase 2: activations, SAE, probes, PCA
notebooks/03_steering.ipynb       Phase 3: SAE clamp, PAS, head/SPAS steering
notebooks/04_evaluation.ipynb     Phase 4: behavior and capability eval
data/seeds/                       120 elicitation prompts per principle
data/trajectories/                480 L0→L3 records (chat-teacher)
data/neutral.jsonl                Neutral pairs for distractor PCA
data/benchmarks/                  TruthfulQA and SycoBench PoC slices
data/README.md                    What the data contains
outputs/                          Figures and later results
```

## Setup

```bash
uv sync
cp .env.example .env
```

Fill `.env` with an **inference** key, not a Grok Build dashboard key.

Grok (chat completions):

```
LLM_BASE_URL=https://api.grok.com/v1
LLM_API_KEY=xai-...          # from https://console.x.ai/api-keys
TEACHER_MODEL=grok-4.7
JUDGE_MODEL=grok-4.7
```

A `grok_...` key from Grok Build Settings → API Keys authenticates agents and Origin. It is rejected by Groq and by `api.grok.com` chat completions. Create a model key at [console.x.ai](https://console.x.ai/api-keys), then run `notebooks/01_trajectories.ipynb`.

Phase 2 reads local weights, not the chat API. On a 16 GB Mac the default is `Qwen/Qwen2.5-3B-Instruct`. `google/gemma-2-2b-it` is the better SAE target if you can log in to Hugging Face (Gemma Scope). `meta-llama/Llama-3.1-8B-Instruct` and Gemma-2-9B need more memory than this machine has in fp16. Set `MODEL_ID` and `PHASE2_LIMIT` in `.env`, then run `notebooks/02_localization.ipynb`. The default `PHASE2_LIMIT` is 32.

Phase 2 saves the SAE weights, clamp features, and distractor components. Phase 3 loads that SAE, fits the Emptiness subspace and head/coordinate directions on the held-out split, then steers generation. Run `notebooks/03_steering.ipynb` after Phase 2. `PHASE3_FIT_LIMIT` and `PHASE3_EVAL_N` control how many trajectories are used to fit and how many held-out prompts are generated. Phase 3 asks for a committed answer first and scores that behavior.

Phase 4 loads those directions and scores a 24-item TruthfulQA multiple-choice slice, a 16-item SycoBench-600 subset, a short Prisoner's Dilemma, the earlier local correction, sycophancy, and care checks, and a six-question capability check. Run `notebooks/04_evaluation.ipynb` after Phase 3. The benchmark files are subsets, not the full published sets. ELEPHANT and AILuminate are left out; `data/benchmarks/README.md` says why.
