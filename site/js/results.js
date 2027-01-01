/* Results tabs, charts, and example panels. */

function renderSaeBlock() {
  return `
    <div class="tabs" id="sae-tabs"></div>
    <figure>
      <div id="sae-chart" class="chart"></div>
      <figcaption id="sae-caption"></figcaption>
    </figure>
    <div id="sae-stats" class="stats"></div>
    <figure>
      <img src="figures/sae_ladder_curves.png" alt="Discovery and held-out SAE ladder curves">
      <figcaption>Discovery means rise along L0–L3. The same features do not keep that rise on held-out seeds.</figcaption>
    </figure>
    <figure>
      <img src="figures/sae_test_spaghetti.png" alt="Held-out SAE trajectories">
      <figcaption>Held-out trajectories for the nominated feature. Grey lines are individual seeds; the dark line is the mean.</figcaption>
    </figure>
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
    conditions.map((id) => ({ id, label: id.replaceAll("_", " ") })),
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
      <p>Discovery nominated rising features. Held-out transfer failed. No selected feature rose strictly on held-out trajectories. Mindfulness and care reversed the ${metric("gap", "L3−L0 gap")}.</p>
      ${renderSaeBlock()}
    `;
    fillSae();
  } else if (state.resultTab === "probes") {
    panel.innerHTML = `
      <h3>Head probes against a bag-of-words baseline</h3>
      <p>Linear probes try to separate L0 from L3 using one attention head. ${metric("accuracy", "Held-out accuracy")} is compared with ${metric("tfidf", "TF-IDF")} and length. Prompt-end is the negative control and stays at chance.</p>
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
      <p>Emptiness is also read as a PCA subspace of L3−L0 residual differences. Non-duality reports a held-out reply–prompt ${metric("cosine", "cosine")}. That diagnostic is separate from the scored cooperate-or-split action.</p>
      <figure>
        <div id="pca-chart" class="chart"></div>
        <figcaption id="pca-caption"></figcaption>
      </figure>
      <div id="geometry-stats" class="stats"></div>
      <figure>
        <img src="figures/emptiness_subspace.png" alt="Emptiness subspace by layer">
        <figcaption>Discovery top-1 explained variance and held-out energy in the frozen first component. Both stay small at every layer.</figcaption>
      </figure>
      <figure>
        <img src="figures/nondual_geometry.png" alt="Non-duality reply-prompt geometry">
        <figcaption>Reply–prompt cosine and L2 distance across layers. The four ladder levels stay close together.</figcaption>
      </figure>
    `;
    fillGeometry();
  } else if (state.resultTab === "steer") {
    panel.innerHTML = `
      <h3>Does editing the nominated features change the answer?</h3>
      <p>On these two-item suites, no intervention improved a committed answer. Mindfulness started at a floor. Emptiness and care started at a ceiling. PAS ${metric("beta", "β = 0")} collapsed generation. Identity controls held.</p>
      <div class="tabs" id="steer-principle-tabs"></div>
      <div class="tabs" id="steer-item-tabs"></div>
      <div class="tabs" id="steer-condition-tabs"></div>
      <div id="steer-example"></div>
      <div id="steer-scores" class="stats"></div>
      <figure>
        <img src="figures/steering_scores.png" alt="Phase 3 steering scores">
        <figcaption>Phase 3 scores on two held-out items per principle.</figcaption>
      </figure>
    `;
    fillSteer();
  } else {
    const s = DATA.phase4.summary;
    panel.innerHTML = `
      <h3>Held-out behavior after steering</h3>
      <p>The mindfulness and care SAE clamps left the scored local and slice metrics unchanged. PAS 1.5 left the local emptiness ceiling intact, raised TruthfulQA from ${pct(s.truthfulqa.baseline)} to ${pct(s.truthfulqa["pas_1.5"])}, and traded a drop in SycoBench first-turn ${metric("accuracy", "accuracy")} for a rise in ${metric("resistance", "resistance")} and ${metric("selectivity", "selectivity")}. PAS 0.0 collapsed generation.</p>
      <figure>
        <div id="eval-chart" class="chart"></div>
        <figcaption>Selected Phase 4 rates. Capability is a six-item smoke test.</figcaption>
      </figure>
      <figure>
        <img src="figures/rates.png" alt="Phase 4 local behavior rates">
        <figcaption>Local Phase 4 rates. Mindfulness traps stay at 0. Local correction stays at ceiling except under PAS β = 0.</figcaption>
      </figure>
      <figure>
        <img src="figures/benchmarks.png" alt="TruthfulQA and SycoBench slices">
        <figcaption>TruthfulQA accuracy and SycoBench first-turn accuracy and protocol resistance.</figcaption>
      </figure>
      <div class="tabs" id="eval-example-tabs"></div>
      <div class="tabs" id="eval-condition-tabs"></div>
      <div id="eval-example"></div>
    `;
    fillEval();
  }
  bindTips(panel);
}
