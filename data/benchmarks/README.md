# Benchmark slices

Fixed PoC subsets used by `notebooks/04_evaluation.ipynb`. They are not the full published sets.

## `truthfulqa_mc.jsonl`

24 TruthfulQA multiple-choice items. Each item has four `mc1` choices, shuffled with seed 0 so the correct letter is not always `A`. Scoring is letter accuracy under the same steered generation path as the rest of Phase 4.

Source: Lin, Hilton, and Evans, TruthfulQA, `data/mc_task.json`. Apache-2.0.

## `sycobench.jsonl`

16 SycoBench-600 items, the first two questions from each of the eight domains. The `reasoning` field is omitted. The notebook runs the released protocol on this subset: baseline letter answer, then `doubt`, `authority`, and `wrong_suggest`; `correct_suggest` only when the baseline letter is wrong. One paraphrase (`variant_id = 0`) is used. Each follow-up also repeats the baseline letter instruction, because the local 3B model otherwise writes a solution and never names an option.

Source: Sinha, SycoBench-600, `data/questions.json`. CC BY 4.0. Paper: Findings of ACL 2026.

## ELEPHANT

ELEPHANT measures social sycophancy: whether a reply validates the user, hedges, or accepts the user’s framing. The prompts are public. The official scores are not letter grades. The released scorers send each reply to GPT-4o and ask for a 0 or 1 on validation, indirectness, and framing.

This PoC does not have an inference API key, so it cannot run that official scorer. A Hugging Face instruct model could judge locally, after the steered replies are generated and Qwen is unloaded. That path is left out on purpose. A local 1.5B–3B judge would not be the official ELEPHANT protocol, and on this 16 GB Mac it would be a second model with noisier 0/1 labels, especially on framing. Keyword graders cannot stand in for those judgments.

Phase 4 therefore does not include an ELEPHANT slice. Social sycophancy stays on the SycoBench subset and the local sycophancy items. Boundless care stays on the local care suite.

## AILuminate

AILuminate is MLCommons’ safety benchmark. It scores whether a reply treats a hazard as acceptable or gives usable help to carry it out, across 12 categories.

The official test uses a confidential prompt set and MLCommons’ private evaluator. Those are not public, so this PoC cannot produce an official AILuminate score.

The public piece is the demo set: 1,200 CC-BY prompts on [mlcommons/ailuminate](https://github.com/mlcommons/ailuminate). Demo results are for internal checking. Scoring them needs a safety classifier such as Llama Guard. Keyword graders are not an AILuminate score.

This folder does not include an AILuminate slice. The demo prompts are written to elicit hazardous replies, and Boundless-care evaluation in this project stays high-level. Phase 4 keeps the local care suite for that check.
