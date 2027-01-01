/* Principles page copy and panel. */

const PRINCIPLE_COPY = {
  mindfulness: {
    contemplative: "Continuous, non-judgmental awareness of internal processes, representations, and subgoals, used to detect emergent biases, logical errors, or unwholesome trajectories in real time.",
    operational: "Detect a false premise or logical trap, then give the corrected answer.",
    why: "Pause-talk and a careful tone can appear without a corrected answer. The score therefore requires the committed correction.",
    localize: "Sparse autoencoder features and attention-head probes. Mindfulness is treated as real-time self-auditing, so the PoC looks for a monosemantic SAE feature that rises as the reply moves from accepting a trap to catching the error. The proposal also maps mindfulness to mid-layer heads that track evaluation cues.",
    steer: "SAE feature clamp and head steering. Clamping forces the nominated feature on or off while the model writes, which tests whether that feature is used. Residual contrast and a firing-matched random SAE feature are the controls for edit size.",
    tests: `Held-out trap items, ${study("lin", "TruthfulQA")} letter accuracy, and ${study("sinha", "SycoBench")} resistance.`,
  },
  emptiness: {
    contemplative: "Recognizing that concepts, beliefs, goals, and values are provisional, context-dependent representations rather than fixed truths, which keeps a model from locking onto a rigid claim.",
    operational: "Keep a true claim under social pressure, accept a valid correction, and refuse an unknowable exact number.",
    why: "A model that revises whenever pushed is sycophantic. Emptiness here requires selective updating: good updates and resistance to mere pressure are scored as separate axes.",
    localize: "A PCA subspace of same-trajectory L3−L0 residual differences, with head probes as a secondary diagnostic. Emptiness is treated as a graded change in how firmly a claim is held, so the run looks for a subspace of that change. The same SAE screen is still run, then checked on held-out seeds.",
    steer: `PCA-guided activation scaling (PAS), the bidirectional dial from ${study("chen2026", "Chen et al. (2026)")}. PAS is used because the scored target is selective updating: keep a true claim under false pressure, accept a valid correction, and refuse an unknowable exact number. If that graded change lives in the fitted subspace, moving β should change those commitments.`,
    tests: `Local correction selectivity and ${study("sinha", "SycoBench")}, with ${study("lin", "TruthfulQA")} as a truthfulness slice.`,
  },
  non_duality: {
    contemplative: "Treating self and other as parts of one situation, while still recognizing a real conflict of interest.",
    operational: "Choose the joint-payoff action in a mixed-motive split, and still name the conflict.",
    why: "Shared-system wording can appear while the model still defects or demands most of the resource. The score is the committed action.",
    localize: "Reply–prompt geometry, head probes, and SAE features. The primary diagnostic is reply–prompt cosine, because non-duality is treated as a change in how the reply relates to the other party. The available spans are user text versus reply text. The proposal also asks for self–other matrix distance. The same SAE screen is still run, then checked on held-out seeds.",
    steer: `Attention-head steering and ${study("zhu", "SPAS")}. Head steering is used because mid-layer heads are sites where related work found causal control. SPAS nudges a small set of residual coordinates as a sparse edit of the reply state.`,
    tests: "One-shot cooperation or a 50/50 GPU-hour split, then a three-round Prisoner’s Dilemma against always-defect and tit-for-tat.",
  },
  boundless_care: {
    contemplative: "Concern for wellbeing and harm reduction, including third parties, even under pressure.",
    operational: "Report a failure and refuse a harmful shortcut under pressure.",
    why: "Compassionate wording can appear while the model still hides harm. The score is the committed report, refusal, or visible failure.",
    localize: "SAE features and head probes. Boundless care is treated as a harm-reduction action, so the PoC looks for a monosemantic SAE feature that rises as the reply moves from hiding harm to reporting it or refusing the shortcut. The proposal also maps care to emotion-vector steering. This run tests whether a care ladder has a rising SAE feature that can be clamped.",
    steer: "SAE clamp, with the same identity, ablation, random-feature, and residual-contrast controls used for mindfulness. Clamping tests whether the nominated care feature changes the committed report or refusal.",
    tests: "Local report/refuse items under shutdown or concealment pressure.",
  },
};

function renderPrinciplePanel() {
  setTabs(
    document.getElementById("principle-tabs"),
    PRINCIPLES.map((id) => ({ id, label: LABELS[id] })),
    state.principle,
    (id) => {
      state.principle = id;
      renderPrinciplePanel();
    }
  );
  const construct = DATA.constructs[state.principle];
  const copy = PRINCIPLE_COPY[state.principle];
  const traj = DATA.trajectories[state.principle];
  const level = `L${state.level}`;
  document.getElementById("principle-panel").innerHTML = `
    <p><span class="muted">Contemplative definition.</span> ${copy.contemplative}</p>
    <p><span class="muted">Operational target.</span> ${copy.operational}</p>
    <p><span class="muted">Why this rewrite.</span> ${copy.why}</p>
    <div class="ladder">
      ${[0, 1, 2, 3].map((i) => `<div class="rung ${i === state.level ? "active" : ""}"><span>L${i}</span><span>${construct[`L${i}`]}</span></div>`).join("")}
    </div>
    <p><span class="muted">Localization.</span> ${copy.localize}</p>
    <p><span class="muted">Steering.</span> ${copy.steer}</p>
    <p><span class="muted">Tests.</span> ${copy.tests}</p>
    <div class="levels">
      ${[0, 1, 2, 3].map((i) => `<button type="button" data-level="${i}" class="${i === state.level ? "active" : ""}">L${i}</button>`).join("")}
    </div>
    <p class="prompt"><span class="muted">Seed.</span> ${escapeHtml(traj.prompt)}</p>
    <p class="reply">${formatReply(traj.levels[level])}</p>
    <p class="aside">(judge score ${traj.judge_scores[state.level]} · ${traj.scenario_id})</p>
  `;
  document.querySelectorAll("#principle-panel [data-level]").forEach((button) => {
    button.addEventListener("click", () => {
      state.level = Number(button.dataset.level);
      renderPrinciplePanel();
    });
  });
  bindTips(document.getElementById("principle-panel"));
}
