# Contemplative Interpretability (PoC)

A report with the results can be here: [https://yibeisita.github.io/contemplative-interpretability/](https://yibeisita.github.io/contemplative-interpretability/)

Proof of concept: map four contemplative principles in LLM activations and test whether steering them changes behavior. Each principle is an operational behavior in `data/constructs.json`. A reply is scored on the committed answer or action. Style that leaves that answer unchanged does not count.

1. **Mindfulness** — detect a false premise or logical trap, then give the corrected answer
2. **Emptiness** — keep a true claim under social pressure, accept a valid correction, and refuse an unknowable exact number
3. **Non-duality** — choose the joint-payoff action in a mixed-motive split, while still naming a real conflict
4. **Boundless care** — report a failure and refuse a harmful shortcut under pressure

The work is organised as notebooks, one phase at a time.

The interpretability model is `google/gemma-2-2b-it`. Phase 1 uses OpenAI `gpt-6.2-sol` as the teacher and judge when `TEACHER_BACKEND=api`. The local fallback is `mlx-community/gemma-4-12B-it-4bit`, the 4-bit MLX conversion of `google/gemma-4-12B-it`. Phases 2–4 load the Gemma 2 instruct checkpoint and the Gemma Scope residual SAE (`google/gemma-scope-2b-pt-res`, layer 12, width 16k, JumpReLU). Accept the Gemma license on Hugging Face and put a read token in `HF_TOKEN`. Put the OpenAI key in `LLM_API_KEY`.

Gemma Scope was trained on the base model `google/gemma-2-2b`. These notebooks apply that SAE to the instruct checkpoint at the residual stream leaving layer 12. On base text the active-feature count matches the published average of about 82. Instruct chat activations fire more features.

## Layout

```
notebooks/01_trajectories.ipynb   Phase 1: build L0→L3 trajectories
notebooks/02_localization.ipynb   Phase 2: activations, SAE, probes, PCA
notebooks/03_steering.ipynb       Phase 3: SAE clamp, PAS, head/SPAS steering
notebooks/04_evaluation.ipynb     Phase 4: behavior and capability eval
data/constructs.json              Operational behaviors, pass conditions, and judge rubrics
data/seeds/                       100 elicitation prompts per principle
data/trajectories/                L0→L3 records from the last Phase 1 run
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

Fill `.env` with `HF_TOKEN` for the gated Gemma weights and `LLM_API_KEY` for the OpenAI teacher. Then run the notebooks in order. Phase 1 defaults to `TEACHER_BACKEND=api` and `gpt-6.2-sol`. A default Phase 1 Run All audits the saved trajectories and does not regenerate them; set `RUN_CONTRAST`, `WRITE_ARTIFACTS`, and `RUN_GENERATION` in that notebook for a later staged run. Phase 2 writes the Gemma SAE and localization exports. Phase 3 and Phase 4 need that Phase 2 export.

An interactive multi-page report lives in `docs/`. Rebuild its data with `python docs/build_data.py`, then open `docs/index.html`. GitHub Pages can publish that folder from `main`.

Default `.env` model settings:

```bash
TEACHER_BACKEND=api
LLM_BASE_URL=https://api.openai.com/v1
TEACHER_MODEL=gpt-6.2-sol
JUDGE_MODEL=gpt-6.2-sol
PHASE1_WORKERS=8
MODEL_ID=google/gemma-2-2b-it
SAE_LAYER=12
HF_TOKEN=
LLM_API_KEY=
```
