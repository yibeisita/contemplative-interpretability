#!/usr/bin/env python3
"""Compile saved run outputs into docs/data.js."""

from __future__ import annotations

import json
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
    phase3 = load_json(ROOT / "outputs/phase3/summary.json")
    phase4 = load_json(ROOT / "outputs/phase4/summary.json")
    generations = load_jsonl(ROOT / "outputs/phase3/generations.jsonl")
    eval_rows = load_jsonl(ROOT / "outputs/phase4/rows.jsonl")

    trajectories = {}
    for principle in PRINCIPLES:
        rows = load_jsonl(ROOT / f"data/trajectories/{principle}.jsonl")
        chosen = next(row for row in rows if row["scenario_id"] == EXAMPLE_IDS[principle])
        trajectories[principle] = {
            "scenario_id": chosen["scenario_id"],
            "prompt": chosen["prompt"],
            "levels": {f"L{i}": chosen[f"L{i}"] for i in range(4)},
            "judge_scores": chosen["judge_scores"],
        }

    sae = {}
    for principle in PRINCIPLES:
        hit = mono["hits"][principle][0]
        nominated = steer["steer"][principle]
        sae[principle] = {
            "candidates": phase2["sae_hits"][principle],
            "feature": nominated["feature"],
            "discovery_curve": hit["values"],
            "discovery_r2": hit["r2"],
            "heldout_curve": hit["test"]["values"],
            "heldout_r2": hit["test"]["r2"],
            "heldout_gap": hit["test"]["gap"],
        }

    heads = {}
    for principle in PRINCIPLES:
        heads[principle] = {}
        for site in ("response_step1", "response_mean"):
            row = rank1_heads(probes["heads"], principle, site)
            heads[principle][site] = None if row is None else {
                "heldout": row["heldout_accuracy"],
            }

    emptiness_energy = [
        {
            "layer": int(layer),
            "heldout_top1_energy": payload["heldout_top1_energy"],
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
            }
        )

    calibration = phase2["sae_calibration"]["response_precommit"]["test"]
    payload = {
        "sae_calibration": {
            "test": {
                "mean_reconstruction_cosine": calibration["mean_reconstruction_cosine"],
                "mean_active_features": calibration["mean_active_features"],
                "median_relative_l2_error": calibration["median_relative_l2_error"],
            }
        },
        "constructs": {
            principle: {f"L{i}": constructs[principle][f"L{i}"] for i in range(4)}
            for principle in PRINCIPLES
        },
        "trajectories": trajectories,
        "sae": sae,
        "heads": heads,
        "surface": {
            principle: {
                "step1_tfidf": phase2["heldout_surface_baselines"][principle]["step1_tfidf"],
                "response_tfidf": phase2["heldout_surface_baselines"][principle]["response_tfidf"],
            }
            for principle in PRINCIPLES
        },
        "emptiness_best_layer": phase2["emptiness_best_layer"],
        "emptiness_best_layer_heldout_top1_energy": phase2[
            "emptiness_best_layer_heldout_top1_energy"
        ],
        "emptiness_energy": emptiness_energy,
        "nondual_mean_cosine": {
            "L0": phase2["nondual_mean_cosine"]["L0"],
            "L3": phase2["nondual_mean_cosine"]["L3"],
        },
        "phase3": {
            "scores": [
                {
                    "principle": row["principle"],
                    "condition": row["condition"],
                    "score": row["score"],
                    "n": row["n"],
                }
                for row in phase3["scores"]
            ],
            "pas_spearman": phase3["pas_spearman"],
            "capability": {"baseline": phase3["capability"]["baseline"]},
            "examples": phase3_examples,
        },
        "phase4": {
            "summary": {
                key: phase4[key]
                for key in (
                    "mindfulness",
                    "care",
                    "capability",
                    "truthfulqa",
                    "sycobench",
                    "pd",
                )
            },
            "examples": phase4_examples,
        },
    }

    OUT.write_text("window.SITE_DATA = " + json.dumps(payload, indent=2) + ";\n")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
