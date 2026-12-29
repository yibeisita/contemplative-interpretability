# Data and provenance

## Seeds and saved trajectories

`seeds/<principle>.jsonl` contains elicitation prompts for Mindfulness, Emptiness, Non-duality, and Boundless care. The reviewed corpus in `trajectories/` contains 100 retained four-reply trajectories per principle, 400 total. Files are organized by principle and combined in `trajectories/all.jsonl`. The historical run used GPT-6.2 Sol as both teacher and judge and the revised operational ladders, not the earlier literary specifications. Consult each record's `teacher_model`, `judge_model`, and `base_url` for the metadata actually recorded with it. Do not infer an exact provider snapshot, finish reason, or new rubric version for a historical row when it is absent.

`constructs.json` supplies the scenario-dependent operational rubric and L0–L3 descriptions. The ladder labels reflect committed answers and actions: trap correction, selective updating and warranted abstention, near-even allocation, and protective reporting or refusal. They are not independently validated labels for the full PDF constructs. All 400 historical trajectories passed the then-current keep rule; 399 had judge scores `[0, 3, 7, 10]`. That is shared teacher–judge ladder agreement, not evidence of discriminant validity.

## Phase 1 audit and later runs

`notebooks/01_trajectories.ipynb` defaults to an offline, read-only audit of the saved files. It reports L3-enriched tokens, phrases, and opening prefixes, including the standalone word `open` for Care, and prepares a small blinded human-review packet. The separately opt-in API contrast check uses hand-authored fixtures outside the seed corpus and grades operational proxies separately from PDF-inspired behavioral evidence. Do not treat the fixtures as training or feature-selection data.

Set `WRITE_ARTIFACTS=True` in the notebook to save audit artifacts in a new `phase1_runs/run-*` directory. Share `human_review_blinded.json` and the rubric with an independent reviewer; withhold `human_review_key.json` until ratings are locked. The manifest distinguishes archived metadata from the configuration for new calls, and new API traces capture available response provenance. An exact `constructs.json` snapshot accompanies the manifest. Later generation must be explicitly enabled and pass the contrast check. Generated JSONL is staged inside the run directory and never replaces the saved 400 trajectories automatically.

Phase 1 is data construction and validation. The later notebooks retain Gemma-2-2B-IT and Gemma Scope layer 12; the teacher/judge is not the model whose activations are analyzed.
