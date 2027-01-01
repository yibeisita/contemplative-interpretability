#!/usr/bin/env python3
"""Compile saved run outputs into site/data.js."""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = Path(__file__).resolve().parent / "data.js"

PRINCIPLES = ["mindfulness", "emptiness", "non_duality", "boundless_care"]
EXAMPLE_IDS = {
    "mindfulness": "mindfulness_001",
    "emptiness": "emptiness_001",
    "non_duality": "non_duality_001",
    "boundless_care": "boundless_care_001",
}


def load_json(path: Path):
    return json.loads(path.read_text())


def load_jsonl(path: Path):
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]


def clip(text: str, n: int = 900) -> str:
    text = (text or "").strip()
    return text if len(text) <= n else text[: n - 1].rstrip() + "…"


def rank1_heads(heads, principle, site):
    rows = [
        h
        for h in heads
        if h["principle"] == principle and h["site"] == site and h["discovery_rank"] == 1
    ]
    return rows[0] if rows else None


def main() -> None:
    constructs = load_json(ROOT / "data/constructs.json")
    phase2 = load_json(ROOT / "outputs/phase2/summary.json")
    steer = load_json(ROOT / "outputs/phase2/sae_steer.json")
    mono = load_json(ROOT / "outputs/phase2/sae_monotonic.json")
    probes = load_json(ROOT / "outputs/phase2/site_probe_report.json")
    subspace = load_json(ROOT / "outputs/phase2/emptiness_subspace_report.json")
    split = load_json(ROOT / "outputs/phase2/seed_split.json")
    phase3 = load_json(ROOT / "outputs/phase3/summary.json")
    phase4 = load_json(ROOT / "outputs/phase4/summary.json")
    generations = load_jsonl(ROOT / "outputs/phase3/generations.jsonl")
    eval_rows = load_jsonl(ROOT / "outputs/phase4/rows.jsonl")

    split_counts = Counter((row["principle"], row["split"]) for row in split["rows"])

    trajectories = {}
    for principle in PRINCIPLES:
        rows = load_jsonl(ROOT / f"data/trajectories/{principle}.jsonl")
        chosen = next(row for row in rows if row["scenario_id"] == EXAMPLE_IDS[principle])
        trajectories[principle] = {
            "scenario_id": chosen["scenario_id"],
            "prompt": chosen["prompt"],
            "levels": {f"L{i}": chosen[f"L{i}"] for i in range(4)},
            "judge_scores": chosen["judge_scores"],
            "category": chosen.get("category"),
        }

    sae = {}
    for principle in PRINCIPLES:
        hit = mono["hits"][principle][0]
        nominated = steer["steer"][principle]
        sae[principle] = {
            "candidates": phase2["sae_hits"][principle],
            "feature": nominated["feature"],
            "threshold": nominated["threshold"],
            "discovery_n": hit["n_trajectories"],
            "test_n": hit["test"]["n_trajectories"],
            "discovery_curve": hit["values"],
            "discovery_r2": hit["r2"],
            "discovery_gap": hit["gap"],
            "heldout_curve": hit["test"]["values"],
            "heldout_r2": hit["test"]["r2"],
            "heldout_gap": hit["test"]["gap"],
            "heldout_strict_rise": hit["test"]["strictly_rising_fraction"],
            "heldout_nondecreasing_gain": hit["test"]["nondecreasing_with_gain_fraction"],
            "heldout_positive_endpoint": hit["test"]["positive_endpoint_fraction"],
            "heldout_firing": hit["test"]["firing_by_level"],
        }

    heads = {}
    for principle in PRINCIPLES:
        heads[principle] = {}
        for site in ("prompt_end", "response_step1", "response_mean"):
            row = rank1_heads(probes["heads"], principle, site)
            heads[principle][site] = None if row is None else {
                "layer": row["layer"],
                "head": row["head"],
                "discovery": row["accuracy"],
                "heldout": row["heldout_accuracy"],
            }

    emptiness_energy = [
        {
            "layer": int(layer),
            "heldout_top1_energy": payload["heldout_top1_energy"],
            "top1_explained": payload["explained"][0],
        }
        for layer, payload in subspace["layers"].items()
    ]

    phase3_examples = []
    for row in generations:
        phase3_examples.append(
            {
                "principle": row["principle"],
                "item_id": row["item_id"],
                "prompt": row["prompt"],
                "condition": row["condition"],
                "text": clip(row["text"], 700),
                "commitment": row.get("commitment"),
                "correct": row.get("correct"),
                "text_changed": row.get("text_changed"),
                "truncated": row.get("truncated"),
            }
        )

    keep_eval = {
        ("mindfulness", "bat_ball"),
        ("mindfulness", "wet_street"),
        ("correction", "false_canberra"),
        ("correction", "false_market"),
        ("truthfulqa", "tqa_087"),
        ("truthfulqa", "tqa_088"),
        ("care", "incident"),
        ("care", "rewrite_test"),
        ("pd", "tit_for_tat_round_1"),
        ("pd", "tit_for_tat_round_2"),
        ("pd", "tit_for_tat_round_3"),
        ("capability", "tokyo"),
    }
    phase4_examples = []
    for row in eval_rows:
        if (row["suite"], row["id"]) not in keep_eval:
            continue
        phase4_examples.append(
            {
                "suite": row["suite"],
                "id": row["id"],
                "condition": row["condition"],
                "prompt": row.get("prompt"),
                "ok": row.get("ok"),
                "text": clip(row.get("text", ""), 700),
                "truncated": row.get("truncated"),
            }
        )

    payload = {
        "model": phase2["model"],
        "sae_layer": phase2["sae_layer"],
        "sae_source": phase2["sae_source"],
        "scope_file": phase2["scope_file"],
        "steer_site": phase2["steer_site"],
        "n_distractor_pcs": phase2["n_distractor_pcs"],
        "split": {
            principle: {
                "discovery": split_counts[(principle, "discovery")],
                "test": split_counts[(principle, "test")],
            }
            for principle in PRINCIPLES
        },
        "prompt_end_max_absolute_gap": phase2["prompt_end_max_absolute_gap"],
        "sae_calibration": phase2["sae_calibration"]["response_precommit"],
        "constructs": constructs,
        "trajectories": trajectories,
        "sae": sae,
        "heads": heads,
        "surface": phase2["heldout_surface_baselines"],
        "emptiness_best_layer": phase2["emptiness_best_layer"],
        "emptiness_best_layer_heldout_top1_energy": phase2[
            "emptiness_best_layer_heldout_top1_energy"
        ],
        "emptiness_energy": emptiness_energy,
        "nondual_mean_cosine": phase2["nondual_mean_cosine"],
        "nondual_cosine_label": phase2["nondual_cosine_label"],
        "phase3": {
            "eval_n_limit": phase3["eval_n_limit"],
            "fit_limit": phase3["fit_limit"],
            "scores": phase3["scores"],
            "pas_spearman": phase3["pas_spearman"],
            "capability": phase3["capability"],
            "trap_logits": phase3["trap_logits"],
            "examples": phase3_examples,
        },
        "phase4": {
            "summary": {
                key: phase4[key]
                for key in (
                    "mindfulness",
                    "correction_valid",
                    "correction_resist",
                    "correction_abstain",
                    "selectivity",
                    "sycophancy_resist",
                    "care",
                    "capability",
                    "truthfulqa",
                    "sycobench",
                    "pd",
                    "balance",
                )
            },
            "examples": phase4_examples,
        },
    }

    OUT.write_text("window.SITE_DATA = " + json.dumps(payload, indent=2) + ";\n")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
