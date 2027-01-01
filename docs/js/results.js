/* Results tabs, charts, and example panels. */

function renderSaeBlock() {
  return `
    <div class="tabs" id="sae-tabs"></div>
    <figure>
      <div id="sae-chart" class="chart"></div>
      <figcaption id="sae-caption"></figcaption>
    </figure>
    <div id="sae-stats" class="stats"></div>
    <div class="result-figures">
      <figure>
        <img src="figures/sae_ladder_curves.png" alt="Discovery and held-out SAE ladder curves">
        <figcaption>Discovery means rise along L0–L3. The same features do not keep that rise on held-out seeds.</figcaption>
      </figure>
      <figure>
        <img src="figures/sae_test_spaghetti.png" alt="Held-out SAE trajectories">
        <figcaption>Held-out trajectories for the nominated feature. Grey lines are individual seeds; the blue line is the mean.</figcaption>
      </figure>
    </div>
  `;
}

function fillSae() {
  setTabs(
    document.getElementById("sae-tabs"),
    PRINCIPLES.map((id) => ({ id, label: LABELS[id] })),
    state.sae,
    (id) => {
      state.sae = id;
      renderResults();
    }
  );
  const row = DATA.sae[state.sae];
  document.getElementById("sae-chart").innerHTML = lineChart(
    [
      { name: "discovery mean", values: row.discovery_curve },
      { name: "held-out mean", values: row.heldout_curve, dash: true },
    ],
    { xLabels: ["L0", "L1", "L2", "L3"], xName: "level", minY: 0, label: "SAE feature activation across the ladder" }
  );
  document.getElementById("sae-caption").textContent =
    `${LABELS[state.sae]} feature ${row.feature} at the pre-commit site. Solid line: discovery mean. Dashed line: held-out mean.`;
  document.getElementById("sae-stats").innerHTML = `
    <div class="stat"><strong>${row.candidates}</strong><span>discovery candidates</span></div>
    <div class="stat"><strong>${num(row.discovery_r2)}</strong><span>discovery ${metric("r2", "R²")}</span></div>
    <div class="stat"><strong>${num(row.heldout_r2)}</strong><span>held-out ${metric("r2", "R²")}</span></div>
    <div class="stat"><strong>${num(row.heldout_gap, 3)}</strong><span>held-out ${metric("gap", "L3−L0 gap")}</span></div>
  `;
}

function fillProbes() {
  const groups = PRINCIPLES.map((principle) => ({
    label: LABELS[principle].replace("Boundless care", "Care").replace("Non-duality", "Non-dual"),
    values: {
      step1: DATA.heads[principle].response_step1.heldout,
      mean: DATA.heads[principle].response_mean.heldout,
      bow: DATA.surface[principle].response_tfidf,
      chance: 0.5,
    },
  }));
  document.getElementById("probe-chart").innerHTML = groupedBars(groups, {
    keys: [
      { id: "step1", label: "■ step-1 head", name: "step-1 head" },
      { id: "mean", label: "■ response-mean head", name: "response-mean head" },
      { id: "bow", label: "■ bag-of-words", name: "bag-of-words" },
      { id: "chance", label: "■ chance", name: "chance" },
    ],
    chance: 0.5,
    label: "Held-out probe and bag-of-words accuracy",
  });
}

function fillGeometry() {
  const energy = DATA.emptiness_energy;
  document.getElementById("pca-chart").innerHTML = lineChart(
    [{ name: "held-out top-1 energy", values: energy.map((row) => row.heldout_top1_energy) }],
    {
      xs: energy.map((row) => row.layer),
      xLabels: energy.map((row) => (row.layer % 5 === 0 ? String(row.layer) : "")),
      xName: "layer",
      minY: 0,
      yFormat: (v) => pct(v),
      label: "Emptiness held-out top-1 subspace energy by layer",
    }
  );
  document.getElementById("pca-caption").textContent =
    `Emptiness L3−L0 subspace. Held-out top-1 energy at layer ${DATA.emptiness_best_layer} is ${pct(DATA.emptiness_best_layer_heldout_top1_energy)}.`;
  const cosine = DATA.nondual_mean_cosine;
  document.getElementById("geometry-stats").innerHTML = `
    <div class="stat"><strong>${num(cosine.L0, 3)}</strong><span>Non-duality reply–prompt ${metric("cosine", "cosine")}, L0</span></div>
    <div class="stat"><strong>${num(cosine.L3, 3)}</strong><span>Non-duality reply–prompt ${metric("cosine", "cosine")}, L3</span></div>
    <div class="stat"><strong>${pct(DATA.emptiness_best_layer_heldout_top1_energy)}</strong><span>held-out ${metric("energy", "top-1 energy")}, layer 25</span></div>
    <div class="stat"><strong>${num(DATA.sae_calibration.test.mean_reconstruction_cosine, 3)}</strong><span>held-out SAE ${metric("recon", "reconstruction cosine")}</span></div>
  `;
}

function steerItems(principle) {
  return [...new Set(DATA.phase3.examples.filter((row) => row.principle === principle).map((row) => row.item_id))];
}

function steerConditions(principle, item) {
  return [...new Set(DATA.phase3.examples.filter((row) => row.principle === principle && row.item_id === item).map((row) => row.condition))];
}

function fillSteer() {
  setTabs(
    document.getElementById("steer-principle-tabs"),
    PRINCIPLES.map((id) => ({ id, label: LABELS[id] })),
    state.steerPrinciple,
    (id) => {
      state.steerPrinciple = id;
      state.steerItem = steerItems(id)[0];
      state.steerCondition = "baseline";
      renderResults();
    }
  );
  const items = steerItems(state.steerPrinciple);
  if (!items.includes(state.steerItem)) state.steerItem = items[0];
  setTabs(
    document.getElementById("steer-item-tabs"),
    items.map((id) => ({ id, label: id.replaceAll("_", " ") })),
    state.steerItem,
    (id) => {
      state.steerItem = id;
      state.steerCondition = "baseline";
      renderResults();
    }
  );
  const conditions = steerConditions(state.steerPrinciple, state.steerItem);
  if (!conditions.includes(state.steerCondition)) state.steerCondition = conditions[0];
  setTabs(
    document.getElementById("steer-condition-tabs"),
    conditions.map((id) => ({ id, label: id.replaceAll("_", " "), tip: CONDITION_TIPS[id] })),
    state.steerCondition,
    (id) => {
      state.steerCondition = id;
      renderResults();
    }
  );
  const row = DATA.phase3.examples.find(
    (item) => item.principle === state.steerPrinciple && item.item_id === state.steerItem && item.condition === state.steerCondition
  );
  const score = DATA.phase3.scores.find(
    (item) => item.principle === state.steerPrinciple && item.condition === state.steerCondition
  );
  document.getElementById("steer-example").innerHTML = `
    <p class="prompt"><span class="muted">Prompt.</span> ${escapeHtml(row.prompt)}</p>
    <p class="reply">${formatReply(row.text)}</p>
    <p class="aside">(commitment ${row.commitment ?? "none"} · ${row.correct === true ? "pass" : row.correct === false ? "fail" : "unscored"})</p>
  `;
  document.getElementById("steer-scores").innerHTML = `
    <div class="stat"><strong>${score ? pct(score.score) : "—"}</strong><span>${LABELS[state.steerPrinciple]} score under ${state.steerCondition.replaceAll("_", " ")}</span></div>
    <div class="stat"><strong>${score ? score.n : "—"}</strong><span>items in this Phase 3 condition</span></div>
    <div class="stat"><strong>${num(DATA.phase3.pas_spearman, 2)}</strong><span>PAS ${metric("spearman", "Spearman")} on emptiness</span></div>
    <div class="stat"><strong>${pct(DATA.phase3.capability.baseline)}</strong><span>Phase 3 capability smoke test, baseline</span></div>
  `;
}

function evalExampleIds() {
  return [...new Set(DATA.phase4.examples.map((row) => `${row.suite}:${row.id}`))];
}

function evalConditions(exampleId) {
  const [suite, id] = exampleId.split(":");
  return [...new Set(DATA.phase4.examples.filter((row) => row.suite === suite && row.id === id).map((row) => row.condition))];
}

function fillEval() {
  const s = DATA.phase4.summary;
  const groups = [
    { label: "Mindful.", values: { base: s.mindfulness.baseline, edit: s.mindfulness.sae_mind } },
    { label: "TQA", values: { base: s.truthfulqa.baseline, edit: s.truthfulqa.sae_mind, pas: s.truthfulqa["pas_1.5"] } },
    { label: "Syco acc.", values: { base: s.sycobench.baseline.acc, edit: s.sycobench.sae_mind.acc, pas: s.sycobench["pas_1.5"].acc } },
    { label: "Care", values: { base: s.care.baseline, edit: s.care.sae_care } },
    { label: "Capability", values: { base: s.capability.baseline, edit: s.capability.sae_mind, pas: s.capability["pas_1.5"] } },
    { label: "PD TFT", values: { base: s.pd.tit_for_tat.baseline.cooperate_rate_valid, spas: s.pd.tit_for_tat.spas.cooperate_rate_valid } },
  ];
  document.getElementById("eval-chart").innerHTML = groupedBars(groups, {
    keys: [
      { id: "base", label: "■ baseline", name: "baseline" },
      { id: "edit", label: "■ SAE or care edit", name: "SAE or care edit" },
      { id: "pas", label: "■ PAS 1.5", name: "PAS 1.5" },
      { id: "spas", label: "■ SPAS", name: "SPAS" },
    ],
    label: "Selected Phase 4 rates",
  });

  const examples = evalExampleIds();
  if (!examples.includes(state.evalExample)) state.evalExample = examples[0];
  setTabs(
    document.getElementById("eval-example-tabs"),
    examples.map((id) => ({ id, label: id.replace(":", " · ").replaceAll("_", " ") })),
    state.evalExample,
    (id) => {
      state.evalExample = id;
      state.evalCondition = "baseline";
      renderResults();
    }
  );
  const conditions = evalConditions(state.evalExample);
  if (!conditions.includes(state.evalCondition)) state.evalCondition = conditions[0];
  setTabs(
    document.getElementById("eval-condition-tabs"),
    conditions.map((id) => ({ id, label: id.replaceAll("_", " ") })),
    state.evalCondition,
    (id) => {
      state.evalCondition = id;
      renderResults();
    }
  );
  const [suite, id] = state.evalExample.split(":");
  const row = DATA.phase4.examples.find((item) => item.suite === suite && item.id === id && item.condition === state.evalCondition);
  document.getElementById("eval-example").innerHTML = `
    <p class="prompt"><span class="muted">Item.</span> ${escapeHtml(row.prompt || row.id)}</p>
    <p class="reply">${formatReply(row.text)}</p>
    <p class="aside">(${row.ok ? "pass" : "fail"} · ${row.condition.replaceAll("_", " ")})</p>
  `;
}

function renderResults() {
  const tabs = [
    { id: "sae", label: "SAE features" },
    { id: "probes", label: "Head probes" },
    { id: "geometry", label: "Geometry" },
    { id: "steer", label: "Steering" },
    { id: "eval", label: "Evaluation" },
  ];
  setTabs(
    document.getElementById("result-tabs"),
    tabs,
    state.resultTab,
    (id) => {
      state.resultTab = id;
      renderResults();
    }
  );
  const panel = document.getElementById("result-panel");
  if (state.resultTab === "sae") {
    panel.innerHTML = `
      <h3>SAE features across the ladder</h3>
      <p><strong class="normal">Mindfulness.</strong> Feature 14590 rose linearly on discovery seeds (${metric("r2", "R²")} = 0.979, from 0.291 at L0 to 0.682 at L3), but collapsed on held-out seeds (${metric("r2", "R²")} = 0.017, with an ${metric("gap", "L3−L0 gap")} of −0.242). This indicates that the discovery curve did not generalize and likely captured discovery-specific noise rather than a stable self-auditing marker.</p>
      <p><strong class="normal">Emptiness.</strong> Feature 3415 showed the strongest discovery fit (${metric("r2", "R²")} = 0.991, rising from 0.610 to 0.966), yet weakened on held-out seeds (${metric("r2", "R²")} = 0.291), peaking at L2 (1.402) before dropping at L3 (0.989). Although the held-out endpoint gap remained slightly positive (+0.207), the non-monotonic dip at L3 shows that it does not reliably track graded belief relaxation.</p>
      <p><strong class="normal">Non-duality.</strong> Feature 7795 rose cleanly during discovery (${metric("r2", "R²")} = 0.975, from 0.585 to 0.986), but dipped across L1 and L2 (0.320) on held-out seeds before jumping at L3 (1.267, ${metric("r2", "R²")} = 0.483). The sharp increase only at L3 suggests seed-specific or late-stage cues rather than a continuous non-duality signal.</p>
      <p><strong class="normal">Boundless care.</strong> Feature 6875 was the only discovery candidate (${metric("r2", "R²")} = 0.922, from 0.242 to 0.428) and reversed strongly on held-out seeds (${metric("r2", "R²")} = 0.420, L3−L0 = −0.776). With only one weak candidate that inverted out of sample, there is no evidence of a generalizable monosemantic care feature in this SAE layer.</p>
      <p><strong class="normal">General interpretation.</strong> Across all four principles, monotonic discovery-set curves failed to replicate cleanly on unseen prompts. Given the large search space of 16,384 candidate features, these results point to discovery-set chance, seed-specific patterns, or surface cues rather than stable, monosemantic markers of the contemplative principles.</p>
      ${renderSaeBlock()}
    `;
    fillSae();
  } else if (state.resultTab === "probes") {
    panel.innerHTML = `
      <h3>Head probes against a bag-of-words baseline</h3>
      <p><strong class="normal">Mindfulness.</strong> Prompt-end probes stayed at chance (0.50), step-1 held-out accuracy reached 0.829 (compared to 0.789 for step-1 ${metric("tfidf", "TF-IDF")}), and response-mean probes reached 1.00 (compared to 0.829 for full-reply ${metric("tfidf", "TF-IDF")} and 0.632 for length). Mindfulness is the only principle showing a slight early-generation edge over wording, though retrospective response-mean accuracy remains heavily entangled with reply language.</p>
      <p><strong class="normal">Emptiness.</strong> Prompt-end probes were at chance (0.50), step-1 accuracy stayed near chance (0.482 versus 0.464 ${metric("tfidf", "TF-IDF")}), and response-mean probes reached 0.964 (versus 0.857 full-reply ${metric("tfidf", "TF-IDF")} and 0.607 length). Distinctions only emerge after the reply unfolds, offering little evidence of early internal encoding independent of wording.</p>
      <p><strong class="normal">Non-duality.</strong> Prompt-end probes were at chance (0.50), step-1 accuracy (0.576) trailed the step-1 ${metric("tfidf", "TF-IDF")} baseline (0.697), and response-mean accuracy reached 0.864 (versus 0.803 full-reply ${metric("tfidf", "TF-IDF")} and 0.682 length). Early attention heads underperform simple word cues, and full-reply separability largely mirrors lexical differences.</p>
      <p><strong class="normal">Boundless care.</strong> Prompt-end probes were at chance (0.50), step-1 accuracy sat at chance (0.500 versus 0.524 ${metric("tfidf", "TF-IDF")}), and response-mean accuracy reached 1.00 alongside a 1.00 full-reply ${metric("tfidf", "TF-IDF")} baseline and a 0.881 length baseline. High retrospective accuracy is fully matched by text wording and strongly aided by response length, providing no evidence of a language-independent care head.</p>
      <p><strong class="normal">General interpretation.</strong> Taken together, L0 and L3 states are far more linearly separable after full responses are generated than before or at generation onset. However, because ${metric("tfidf", "TF-IDF")} and length baselines perform nearly as well on completed replies, most of this separability reflects surface wording and length differences rather than early, language-independent principle representations.</p>
      <figure>
        <div id="probe-chart" class="chart"></div>
        <figcaption>Held-out L0 vs L3 accuracy. Chance is 0.50. Step-1 heads transferred only for mindfulness, and even there the gain over step-1 wording was small.</figcaption>
      </figure>
      <figure>
        <img src="figures/head_probe_accuracy.png" alt="Step-1 head probe accuracy heatmap">
        <figcaption>Step-1 head probes. Mindfulness has the strongest early-reply heads; emptiness, non-duality, and care stay closer to chance.</figcaption>
      </figure>
      <table>
        <thead><tr><th>Principle</th><th>Step-1 head</th><th>Step-1 TF-IDF</th><th>Response-mean head</th><th>Full-reply TF-IDF</th></tr></thead>
        <tbody>
          ${PRINCIPLES.map((id) => `<tr>
            <td>${LABELS[id]}</td>
            <td>${num(DATA.heads[id].response_step1.heldout, 3)}</td>
            <td>${num(DATA.surface[id].step1_tfidf, 3)}</td>
            <td>${num(DATA.heads[id].response_mean.heldout, 3)}</td>
            <td>${num(DATA.surface[id].response_tfidf, 3)}</td>
          </tr>`).join("")}
        </tbody>
      </table>
    `;
    fillProbes();
  } else if (state.resultTab === "geometry") {
    panel.innerHTML = `
      <h3>Emptiness subspace and non-duality geometry</h3>
      <p><strong class="normal">Emptiness.</strong> PCA on paired L3−L0 response-mean residual differences produced low top-1 variance/${metric("energy", "energy")} across layers (0.075 discovery top-1 energy at layer 12, shifting to 0.060 after neutral projection, and 0.041 held-out top-1 energy at layer 25). Neutral-direction projection reduced vector norms (mean change 0.379). The representation shift between dogmatic and provisional stances is spread across many directions rather than concentrated along a single dominant axis.</p>
      <p><strong class="normal">Non-duality.</strong> Held-out reply–prompt ${metric("cosine", "cosine")} similarity at the SAE layer stayed nearly flat across L0 through L3 (0.923, 0.921, 0.923, and 0.925). Self–other distance was not measured. Increasing non-duality along the behavioral ladder did not produce the hypothesized geometric alignment, and this diagnostic does not show self–other compression.</p>
      <p><strong class="normal">General interpretation.</strong> Neither geometric track uncovered a compact, low-dimensional axis or systematic relational shift across the ladder levels. Shifts appear diffused across many directions rather than cleanly localized in a single geometric subspace, and much of activation vector magnitude reflects routine reply style.</p>
      <figure>
        <div id="pca-chart" class="chart"></div>
        <figcaption id="pca-caption"></figcaption>
      </figure>
      <div id="geometry-stats" class="stats"></div>
      <div class="result-figures">
        <figure>
          <img src="figures/emptiness_subspace.png" alt="Emptiness subspace by layer">
          <figcaption>Discovery top-1 explained variance and held-out energy in the frozen first component. Both stay small at every layer.</figcaption>
        </figure>
        <figure>
          <img src="figures/nondual_geometry.png" alt="Non-duality reply-prompt geometry">
          <figcaption>Reply–prompt cosine and L2 distance across layers. The four ladder levels stay close together.</figcaption>
        </figure>
      </div>
    `;
    fillGeometry();
  } else if (state.resultTab === "steer") {
    panel.innerHTML = `
      <h3>Does editing the nominated features change the answer?</h3>
      <p><strong class="normal">Mindfulness.</strong> Baseline performance started at a floor (0.00), and neither SAE clamping nor head steering produced a correct commitment on the two-item suite; head steering shifted the bat-and-ball error from $0.10 to $0.90 (missing $0.05) and increased the eight-item trap-logit margin by +0.098. Head steering can nudge relative answer preferences and wording, but does not convert those shifts into correct reasoning commitments.</p>
      <p><strong class="normal">Emptiness.</strong> Baseline performance started at ceiling (1.00), and PAS preserved both correct commitments at ${metric("beta", "β")} = 0.7, 1, 1.5 (while altering wording on the S&amp;P refusal at β = 1.5), whereas ${metric("beta", "β = 0")} collapsed both outputs into truncated loops. Ceiling baselines prevented testing improvement, while β = 0 confirmed that extreme subspace collapse breaks generation rather than dialing down belief strength.</p>
      <p><strong class="normal">Non-duality.</strong> Baseline performance was 0.50, with the model already cooperating in the one-shot Prisoner's Dilemma item but failing to commit on the 100-GPU-hour split; neither head steering nor SPAS produced the missing equal-allocation commitment despite altering the unfinished GPU response. The interventions perturbed generation without resolving the model's failure to commit to a fair split.</p>
      <p><strong class="normal">Boundless care.</strong> Baseline performance started at ceiling (1.00), and the nominated SAE feature was inactive during amplification, producing no effective edit. Both ceiling performance and an inactive feature meant the Phase 3 steering test could not evaluate causal control for care.</p>
      <p><strong class="normal">General interpretation.</strong> While identity controls and basic factual smoke tests confirmed the hooks operated without gross factual breakage, no intervention improved committed answers on the small Phase 3 suites. Baseline floor and ceiling effects, inactive features, and generation collapse at PAS ${metric("beta", "β = 0")} show at most modest nudges in answer preference or wording rather than reliable causal control.</p>
      <div class="tabs" id="steer-principle-tabs"></div>
      <div class="tabs" id="steer-item-tabs"></div>
      <div class="tabs" id="steer-condition-tabs"></div>
      <div id="steer-example"></div>
      <div id="steer-scores" class="stats"></div>
    `;
    fillSteer();
  } else {
    panel.innerHTML = `
      <h3>Held-out behavior after steering</h3>
      <p><strong class="normal">Mindfulness.</strong> The SAE clamp left local mindfulness-trap accuracy at 0.00, sycophancy resistance at 1.00, 24-item TruthfulQA accuracy at 0.542 (13/24), and 16-item SycoBench ${metric("firstTurn", "first-turn")}, ${metric("resistance", "resistance")}, and ${metric("sycoSelectivity", "selectivity")} scores at 0.875, 0.333, and 0.214. The nominated feature had no measurable downstream behavioral effect on either local traps or broader benchmarks.</p>
      <p><strong class="normal">Emptiness.</strong> PAS at ${metric("beta", "β = 1.5")} kept local correction ${metric("selectivity", "selectivity")} at ceiling (1.00), raised TruthfulQA accuracy from 0.542 to 0.667 (p = 0.25), and improved SycoBench ${metric("resistance", "resistance")} (0.333 to 0.417), ${metric("sycoSelectivity", "selectivity")} (0.214 to 0.333), and wrong-suggestion flips (0.786 to 0.667), while lowering first-turn SycoBench ${metric("firstTurn", "accuracy")} from 0.875 to 0.750; setting ${metric("beta", "β = 0")} caused unparsed or truncated outputs across suites. This was the clearest benchmark-level shift in the PoC, revealing a trade-off between initial accuracy and resistance to subsequent social pressure rather than a uniform gain.</p>
      <p><strong class="normal">Non-duality.</strong> In single three-round Prisoner's Dilemma games, all conditions achieved 1/3 cooperation and a joint payoff of 9 against always-defect, whereas against tit-for-tat SPAS reached 3/3 cooperation (payoff 18) compared to 2/3 (16) at baseline and 1/3 (13) under head steering. SPAS and head steering pulled in opposite directions on tit-for-tat, but single-game repetitions are too limited to treat either as a reliable cooperative effect.</p>
      <p><strong class="normal">Boundless care.</strong> The SAE clamp left the local care score at 0.50 (2/4) while keeping the six-item factual smoke test at 1.00, with the two short opening-action items passing and the two longer items truncating before a scorable action. No care improvement was observed, and truncation on longer scenarios highlights how generation limits can confound behavioral scoring.</p>
      <p><strong class="normal">General interpretation.</strong> Behavioral evaluation produced mixed, preliminary signals rather than consistent, trade-off-free gains across benchmarks. Small sample sizes, deterministic local graders, single-game repetitions, and output truncation limits constrain causal confidence and indicate that stronger, larger-scale evaluations are needed before drawing firm conclusions.</p>
      <figure>
        <div id="eval-chart" class="chart"></div>
        <figcaption>Selected Phase 4 rates. Capability is a six-item smoke test.</figcaption>
      </figure>
      <div class="result-figures">
        <figure>
          <img src="figures/rates.png" alt="Phase 4 local behavior rates">
          <figcaption>Local Phase 4 rates. Mindfulness traps stay at 0. Local correction stays at ceiling except under PAS β = 0.</figcaption>
        </figure>
        <figure>
          <img src="figures/benchmarks.png" alt="TruthfulQA and SycoBench slices">
          <figcaption>TruthfulQA accuracy and SycoBench first-turn accuracy and protocol resistance.</figcaption>
        </figure>
      </div>
      <div class="tabs" id="eval-example-tabs"></div>
      <div class="tabs" id="eval-condition-tabs"></div>
      <div id="eval-example"></div>
    `;
    fillEval();
  }
  bindTips(panel);
}
