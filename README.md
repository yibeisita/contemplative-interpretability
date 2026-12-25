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

Fill `.env` with an **inference** key, 
