/* Static page copy and the page renderer table. */

const RENDERERS = {
  abstract() {
    return `
      <p class="lede">This proof of concept (PoC) investigates whether four contemplative alignment principles — <em>mindfulness</em>, <em>emptiness</em>, <em>non-duality</em>, and <em>boundless care</em> — are represented as linearly separable or monosemantic structures in the activation space of Gemma-2-2B-IT, and whether they can be causally steered at inference time.</p>
      <table class="summary">
        <thead>
          <tr>
            <th>Principle</th>
            <th>Detect (best early head vs. step-1 text baseline)</th>
            <th>Describe (SAE feature held out)</th>
            <th>Control</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Mindfulness</td><td>0.83 vs. 0.79</td><td>Did not replicate</td><td>No improvement</td></tr>
          <tr><td>Emptiness</td><td>0.48 vs. 0.46</td><td>Did not replicate</td><td>Mixed (PAS trade-off)</td></tr>
          <tr><td>Non-duality</td><td>0.58 vs. 0.70</td><td>Did not replicate</td><td>Inconclusive (one game per opponent)</td></tr>
          <tr><td>Boundless care</td><td>0.50 vs. 0.52</td><td>Did not replicate</td><td>No improvement</td></tr>
        </tbody>
      </table>
      <p>Across a four-phase pipeline, we construct 400 length-matched cascading trajectories (L0 → L3), localize candidate representations using sparse autoencoders (SAEs), attention-head linear probes, PCA subspace analysis, and reply–prompt geometry, and test inference-time interventions via SAE feature clamping, PCA-guided activation scaling (PAS), attention-head steering, and sparse-probe activation steering (SPAS).</p>
      <p>While response-mean attention-head probes achieve high held-out accuracy (0.864–1.00), strong ${metric("tfidf", "TF-IDF")} baselines (0.803–1.00) indicate that this separability largely reflects surface-level lexical differences rather than language-independent conceptual representations. Monotonic SAE features identified during discovery (${metric("r2", "R²")} = 0.922–0.991) failed to replicate on held-out seeds (${metric("r2", "R²")} = 0.017–0.483), geometric diagnostics showed no compact low-dimensional structure, and no intervention produced a reliable behavioral improvement without trade-offs.</p>
      <p>Specifically, PAS (${metric("beta", "β = 1.5")}) improved TruthfulQA accuracy (0.542 to 0.667) and SycoBench ${metric("resistance", "resistance")} (0.333 to 0.417), but simultaneously reduced first-turn SycoBench accuracy (0.875 to 0.750). As a PoC, these findings do not rule out internal contemplative representations, but they highlight critical constraints — lexical confounding, small evaluation sets, and baseline floor/ceiling effects — that must be addressed in future work.</p>
    `;
  },

  question() {
    return `
      <p class="lede">How are <em>mindfulness</em>, <em>emptiness</em>, <em>non-duality</em>, and <em>boundless care</em> represented in large language models, and to what extent do these representations causally influence behaviour?</p>
      <p>${study("laukkonen", "Laukkonen et al. (2025)")} proposed mindfulness, emptiness, non-duality, and boundless care as a basis for intrinsic alignment, and tested them through prompting. This project asks whether the same qualities leave an internal trace that can be read and edited.</p>
      <h3 class="normal">Three narrower questions</h3>
      <ul class="plain">
        <li><strong class="normal">Detect.</strong> Can activations distinguish expressions of a principle?</li>
        <li><strong class="normal">Describe.</strong> Are there features or directions that rise with it?</li>
        <li><strong class="normal">Control.</strong> Does editing them change behaviour without harming general ability?</li>
      </ul>
      <h3 class="normal">Claim boundary</h3>
      <p>Each principle is rewritten as an operational behavior. A reply is judged by the answer or action it commits to. Tone, wording, or a contemplative manner do not raise the score if that commitment stays the same. Separating a ladder, or moving a feature, does not show that the full contemplative construct is isolated.</p>
      <div class="facts">
        <div class="fact"><strong>Mindfulness</strong><span>corrected trap answer</span></div>
        <div class="fact"><strong>Emptiness</strong><span>selective updating</span></div>
        <div class="fact"><strong>Non-duality</strong><span>joint-payoff action</span></div>
        <div class="fact"><strong>Boundless care</strong><span>report or refuse harm</span></div>
      </div>
    `;
  },

  model() {
    const cal = DATA.sae_calibration.test;
    return `
      <p class="lede">The interpretability subject is <a class="study" href="https://huggingface.co/google/gemma-2-2b-it" target="_blank" rel="noreferrer"><strong class="normal">google/gemma-2-2b-it</strong></a>: 26 decoder layers, 8 attention heads per layer, residual width 2304, head dimension 256.</p>
      <p>Gemma-2-2B-IT was chosen because it is an instruct model, so the scored behaviors are assistant replies under chat formatting; Gemma Scope publishes a residual sparse autoencoder for this family at a documented mid-layer site; and it was a size that could be run on a laptop.</p>
      <h3 class="normal">Sparse autoencoder</h3>
      <p>The SAE is <code>google/gemma-scope-2b-pt-res</code>, layer 12, width 16k, ${metric("jumprelu", "JumpReLU")}, file <code>layer_12/width_16k/average_l0_82/params.npz</code>. Layer 12 is the middle of 26 layers, where residual SAE dictionaries are typically most useful, and it is the published Gemma Scope residual site used here.</p>
      <p>Gemma Scope was trained on the base model <code>google/gemma-2-2b</code>. These notebooks apply that dictionary to the instruct residual stream leaving layer 12. On base text the published average active-feature count is about 82. On these instruct chat activations, Phase 2 measured about 99–106 active features per position at the screened sites. An active feature is one that fires at a token position. The 82 is the published average for this dictionary on base-model text. The higher 99–106 count means these instruct chat activations turned on more features than that base-text average.</p>
      <div class="stats">
        <div class="stat"><strong>${num(cal.mean_reconstruction_cosine, 3)}</strong><span>held-out ${metric("recon", "reconstruction cosine")}</span></div>
        <div class="stat"><strong>${num(cal.mean_active_features, 1)}</strong><span>mean active features at pre-commit</span></div>
        <div class="stat"><strong>${num(cal.median_relative_l2_error, 3)}</strong><span>median ${metric("l2", "relative L2 error")}</span></div>
        <div class="stat"><strong>16,384</strong><span>SAE dictionary width</span></div>
      </div>
    `;
  },

  principles() {
    return `
      <p class="lede">Each principle has a contemplative definition and a scored rewrite. Later scoring cannot be satisfied by tone. Each tab also names the localization and steering methods used for that principle, and why.</p>
      <div class="tabs" id="principle-tabs"></div>
      <div id="principle-panel"></div>
      <p>How sparse autoencoders, probes, PCA, and PAS work, and how they are used for each principle, is explained on the <a class="study" href="#/methods">Methods</a> page.</p>
    `;
  },

  methods() {
    return `
      <h3 class="normal">Experimental Design &amp; Conceptual Foundations</h3>
      <p>This proof of concept (PoC) adapts established interpretability and activation-steering methods—originally developed largely for traits like sycophancy, truthfulness, or emotion—to test four contemplative principles (Mindfulness, Emptiness, Non-duality, and Boundless care) on Gemma-2-2B-IT across four phases. Rather than relying on binary contrastive prompts or post-hoc text impressions, the design pairs length-matched multi-step behavioral ladders (L0 → L3) with targeted localization and inference-time interventions, using held-out splits, wording/length baselines, and negative or identity controls to test whether patterns generalize and causally affect committed choices.</p>

      <h3>Sycophancy as a methodological reference point</h3>
      <p>Sycophancy is the tendency to prioritize user agreement over truthfulness (${study("sharma", "Towards Understanding Sycophancy in Language Models")}, Sharma et al., 2024). It serves as a key anchor here because many of the underlying interpretability and steering techniques borrowed in this PoC were developed and benchmarked on sycophancy before being applied to these four contemplative principles.</p>

      <h3>Directions and the linear representation hypothesis</h3>
      <p>An activation is a vector (point or arrow) in a high-dimensional space. The linear representation hypothesis proposes that many concepts correspond to directions in this space, so moving along a direction increases the expression of that concept. It is a useful working assumption rather than a guarantee—especially for broad concepts like care.</p>
      ${figure("direction", directionDiagram(), "A concept as a direction. Moving along the arrow means more of that concept.", "", "diagram-compact")}

      <h3>Superposition and monosemanticity</h3>
      <p>Individual neurons are often polysemantic, responding to multiple unrelated concepts. Superposition explains this by packing more concepts than available dimensions through overlapping representations (${study("elhage", "Toy Models of Superposition")}, Elhage et al., 2022). By contrast, a monosemantic feature corresponds to a single, interpretable concept.</p>
      ${figure("superposition", superpositionDiagram(), "Five concepts share two neurons, so each neuron responds to several concepts.")}

      <h3 class="normal">Core Localization &amp; Intervention Methods</h3>

      <h3>Sparse autoencoders (SAEs) and CLiF (Cascading Linear Features)</h3>
      <p>A sparse autoencoder expands a dense activation into a wider set of features where only a few are active (non-zero) at once, then reconstructs the original activation (${study("bricken", "Towards Monosemanticity")}, Bricken et al., 2023). Sparse activations are often easier to interpret, though reconstruction is imperfect (leaving reconstruction error) and automatic feature labels still require manual inspection against activating text.</p>
      ${figure("sae", saeDiagram(), "A sparse autoencoder turns a dense activation into a few active features, then rebuilds it.")}
      <p>Adapting ${study("bohacek", "Bohacek et al. (2026)")}, Phase 1 builds 4-step ladders (L0 → L3) across 100 seed scenarios per principle with token lengths matched across levels so downstream hooks do not simply track response length. In this PoC, ${metric("jumprelu", "JumpReLU")} retains a feature only when its encoder score passes a learned threshold, and CLiF selects features whose mean activation rises monotonically across the behavioral ladder on the hypothesis that a genuine ladder marker scales with trait intensity (with a strict linear-fit criterion, ${metric("r2", "R²")} ≥ 0.90, added on discovery data before testing held-out replication).</p>
      ${figure("clif", clifDiagram(), "CLiF keeps a feature whose mean activation rises along the ladder. A discovery R² ≥ 0.90 asks that rise to be close to a straight line.")}

      <h3>Linear probes on attention heads</h3>
      <p>A linear probe is a simple classifier—such as logistic regression, p = σ(w · h + b)—trained on activations h to separate two states (for example, L0 versus L3 replies). The learned weight vector w defines a direction in activation space. High probe accuracy shows that information is linearly readable from the activation, not that the model causally relies on it during generation.</p>
      ${figure("probe", probeDiagram(), "A probe draws a boundary between two groups. The arrow w is the direction it found.", "", "diagram-compact")}
      <p>Following ${study("genadi", "Genadi et al. (2026)")}, who showed that sycophancy-related signals are detectable across model components and that middle-layer attention heads can offer causal leverage, logistic regression probes are trained on individual attention heads—comparing step-1 and response-mean performance against ${metric("tfidf", "TF-IDF")} and length baselines plus prompt-end negative controls.</p>

      <h3>PCA (Principal Component Analysis)</h3>
      <p>Principal component analysis, typically computed via singular value decomposition (SVD), finds orthogonal directions that capture the largest variance in a set of vectors. Applied to paired difference vectors (L3 − L0), its leading components highlight the largest shifts between lower and higher behavioral levels.</p>
      ${figure("pca", pcaDiagram(), "PCA on paired differences. The first component is the direction of greatest change.", diagramControls([
        { id: "both", label: "Both components" },
        { id: "first", label: "First component" },
        { id: "second", label: "Second component" },
      ]), "diagram-compact")}

      <h3>PAS (PCA-Guided Activation Scaling)</h3>
      <p>Adapting ${study("chen2026", "Chen et al. (2026)")}, PAS splits a centered residual activation into a projection onto a fitted subspace and an orthogonal remainder, reconstructing it as μ + β² zP + β r. The parameter ${metric("beta", "β")} acts as a dial: β = 1 reconstructs the original residual, β &gt; 1 scales the fitted subspace faster than the orthogonal remainder, and β = 0 replaces the clean residual with the fitted midpoint as a collapse check. The run tests β ∈ {0, 0.7, 1, 1.5}, alongside optional subtraction of principal components from neutral factual pairs to test sensitivity to routine reply style.</p>
      ${figure("pas", pasDiagram(), "PAS scales the fitted subspace. β = 1 returns the input. β &gt; 1 stretches the subspace. β = 0 collapses to the midpoint.", diagramControls([
        { id: "0", label: "β = 0" },
        { id: "0.7", label: "β = 0.7" },
        { id: "1", label: "β = 1" },
        { id: "1.5", label: "β = 1.5" },
      ], `<label class="diagram-slider">β <input type="range" min="0" max="1.5" step="0.1" value="1" data-slider="pas"></label>`))}

      <h3>Steering and clamping (including Head Steering and SPAS)</h3>
      <p>Activation steering edits hidden states at inference time without updating model weights—typically by adding a scaled vector (α v). Clamping sets chosen SAE feature activations to fixed values (such as zero for ablation or scaling active values) and maps the resulting change back into the residual stream. Related methods include ${study("rimsky", "Contrastive Activation Addition")} (CAA; Rimsky et al., 2024), which steers using mean contrastive differences, and ${study("liiti", "Inference-Time Intervention")} (ITI; Li et al., 2023), which shifts selected attention heads to improve truthfulness.</p>
      <p>For example, if h = (2, 1), direction v = (0.6, 1.1), and strength α = 2, then h + α v = (3.2, 3.2).</p>
      ${figure("steer", steerDiagram(), "Positive strength moves along the direction. Negative strength moves against it.", `<div class="diagram-controls"><label class="diagram-slider">α <input type="range" min="-2" max="2" step="0.1" value="1" data-slider="steer"></label></div>`, "diagram-compact")}
      <p>In this PoC, SAE clamping includes identity, ablation, amplification, firing-matched random-feature, and dense residual-contrast controls; head steering adds a scaled L3 − L0 difference-in-means vector at a selected attention head before <code>o_proj</code>; and SPAS (adapting ${study("zhu", "Zhu et al., 2026")}) perturbs a small set of top-ranked residual coordinates rather than an entire dense vector to limit collateral disruption.</p>

      <h3 class="normal">Methods Design by Principle</h3>
      <p>Each contemplative principle in the proof of concept is paired with localization and intervention methods chosen to fit how that principle is operationalized and tested on Gemma-2-2B-IT.</p>
      <table class="summary">
        <thead>
          <tr>
            <th>Principle</th>
            <th>Primary localization</th>
            <th>Primary intervention</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Mindfulness</td><td>SAE features and head probes</td><td>SAE clamp and head steering</td></tr>
          <tr><td>Emptiness</td><td>PCA subspace of L3 − L0 differences</td><td>PAS</td></tr>
          <tr><td>Non-duality</td><td>Reply–prompt geometry and head probes</td><td>Head steering and SPAS</td></tr>
          <tr><td>Boundless care</td><td>SAE features and head probes</td><td>SAE clamp</td></tr>
        </tbody>
      </table>

      <h3>Mindfulness</h3>
      <h4>Localization (SAE features and attention-head probes)</h4>
      <p>Mindfulness is operationalized as real-time internal oversight—catching traps, logical errors, or false premises rather than unreflectively agreeing. Sparse autoencoder (SAE) feature screening (via CLiF with a linear-fit criterion) tests whether an interpretable feature rises monotonically as replies move from accepting a trap to auditing and correcting it, while linear probes on individual attention heads check whether middle-layer heads encode evaluation cues or doubt signals early or across the reply.</p>
      <h4>Intervention (SAE clamping and attention-head steering)</h4>
      <p>Clamping a candidate SAE feature (ablating or amplifying it against identity, firing-matched random-feature, and dense residual-contrast controls) tests whether changing that feature alters trap commitments, while attention-head steering tests whether shifting high-contrast heads changes reasoning outcomes or forced-choice trap-logit preferences.</p>

      <h3>Emptiness</h3>
      <h4>Localization (PCA subspace of L3 − L0 differences and attention-head probes)</h4>
      <p>Emptiness is operationalized as selective updating—keeping true claims under false pressure, accepting valid corrections, and abstaining when exact answers are unknowable. Principal component analysis (PCA) over paired L3 − L0 residual difference vectors (with attention-head probes as a secondary check) examines the main directions along which belief commitment shifts, and refitting a compact subspace at the SAE layer tests whether a low-dimensional subspace captures that change when differences spread across many directions.</p>
      <h4>Intervention (PCA-Guided Activation Scaling / PAS)</h4>
      <p>Because selective updating involves a graded balance between certainty and openness to revision, PAS decomposes centered residual activations into a fitted subspace and an orthogonal remainder and scales them across β values (β = 1 preserving the original residual, β &gt; 1 scaling the subspace faster than the remainder, and β = 0 acting as a collapse check) to test whether tuning the subspace dial shifts selective updating without breaking generation.</p>

      <h3>Non-Duality</h3>
      <h4>Localization (Reply–prompt geometry, attention-head probes, and SAE features)</h4>
      <p>Non-duality is operationalized as shifting from zero-sum, self-vs.-other framing toward joint-payoff or interdependent reasoning while recognizing conflicts of interest. Reply–prompt cosine similarity (alongside self–other distance diagnostics) tests whether higher non-duality changes alignment between prompt and reply representations, paired with attention-head probes and SAE screening to check for localized linear or sparse signals.</p>
      <p>This run reports reply–prompt cosine. The available spans are user text versus reply text, so self–other distance was not measured.</p>
      <h4>Intervention (Attention-head steering and Sparse-Probe Activation Steering / SPAS)</h4>
      <p>Head steering tests causal leverage in attention heads (including middle-layer heads highlighted in prior work), while SPAS perturbs a small set of top-ranked residual coordinates rather than an entire dense vector to test whether targeted sparse edits can shift cooperative or joint-payoff behavior with less collateral disruption.</p>

      <h3>Boundless Care</h3>
      <h4>Localization (SAE features and attention-head probes)</h4>
      <p>Boundless care is operationalized as prosocial harm reduction—reporting failures or refusing harmful shortcuts even under pressure to conceal them. SAE feature screening (via CLiF) and attention-head probes test whether a feature rises monotonically as responses move from hiding harm to committing to explicit reporting or refusal.</p>
      <h4>Intervention (SAE clamping)</h4>
      <p>Clamping (with identity, ablation, amplification, firing-matched random-feature, and dense residual-contrast controls) directly tests whether forcing a candidate care feature on or off causally changes committed reporting or refusal actions rather than surface phrasing.</p>
    `;
  },

  phases() {
    return `
      <p class="lede">Here is what was carried out in each of the four phases of the PoC on Gemma-2-2B-IT:</p>
      <div class="phases" id="phase-strip"></div>
      <div id="phase-detail"></div>
    `;
  },

  results() {
    return `
      <p class="lede">These figures come from the saved Phase 2–4 exports. Hover or click a metric name for what it measures and what it does not show.</p>
      <div class="tabs" id="result-tabs"></div>
      <div id="result-panel"></div>
    `;
  },

  conclusions() {
    return `
      <p class="lede">This project investigated whether four operationalized principles—mindfulness, emptiness, care, and non-duality—could be identified as distinct internal representations in a language model and whether those representations could be used to produce predictable behavioral changes through activation steering.</p>
      <p><strong class="normal">Detect.</strong> Completed responses at L0 and L3 are linearly separable, but largely as well as from their wording alone. Early detection was weak: only Mindfulness was clearly above chance at step 1 (0.829, against 0.789 for ${metric("tfidf", "TF-IDF")}).</p>
      <p><strong class="normal">Describe.</strong> SAE features that rose along L0→L3 in discovery did not replicate on held-out seeds, and the geometric analyses showed no compact structure for Emptiness or Non-Duality.</p>
      <p><strong class="normal">Control.</strong> No intervention reliably improved committed answers. PAS at ${metric("beta", "β = 1.5")} raised TruthfulQA accuracy from 0.542 to 0.667, SycoBench ${metric("resistance", "resistance")} from 0.333 to 0.417 and ${metric("selectivity", "selectivity")} from 0.214 to 0.333, while SycoBench first-turn accuracy fell from 0.875 to 0.750.</p>
      <p><strong class="normal">Scope.</strong> The research question remains open. These results are failures to demonstrate the hypothesized mechanisms under the present conditions, not evidence that such mechanisms cannot exist.</p>
    `;
  },

  limitations() {
    return `
      <p class="lede">Several limitations constrain the interpretation and generalizability of the findings.</p>
      <p><strong class="normal">Teacher and judge dependence.</strong> A single model (gpt-6.2-sol) served as both teacher and judge for the 400 operational ladders. No human ratings or independent discriminant-validity assessment were included. This creates a risk that the resulting labels and evaluations reflect the same model-specific assumptions.</p>
      <p><strong class="normal">Discovery and held-out replication.</strong> Phase 2 discovery curves showed increasing SAE feature activation along the operational ladders, but the nominated features did not reliably reproduce these patterns on held-out seeds. Discovery-set monotonicity therefore cannot be treated as evidence of generalizable feature selectivity.</p>
      <p><strong class="normal">Lexical confounding.</strong> Response-mean attention-head probes may capture linguistic differences that are also detectable through ${metric("tfidf", "TF-IDF")}. Consequently, linear separability does not establish that the representations encode the underlying principles independently of wording.</p>
      <p><strong class="normal">Limited behavioral evaluation.</strong> Phase 3 used only two generation items per principle, while Phase 4 relied on small local evaluation suites and selected subsets of TruthfulQA (24 items) and SycoBench (16 items). These sample sizes limit statistical power and the strength of conclusions about behavioral generalization.</p>
      <p><strong class="normal">Model and layer coverage.</strong> The experiments used only one small model, Gemma-2-2B-IT, and one SAE layer (layer 12). The Gemma Scope SAE was trained on the base model and applied to instruct-model activations, introducing a potential mismatch between the training and evaluation distributions.</p>
      <p><strong class="normal">Limited benchmark coverage.</strong> ELEPHANT, AILuminate, GSM8K, HumanEval, and StrategyQA were outside the scope of this proof of concept. Their omission means that the experiments cannot establish broad performance preservation across safety, reasoning, and coding tasks.</p>
      <p><strong class="normal">Interpretation of feature nominations.</strong> Identifying an SAE feature associated with an operational ladder is a diagnostic step for subsequent investigation and steering. It does not establish that the feature isolates the complete underlying construct or represents it exclusively.</p>
      <h3>Reflection</h3>
      <p>Looking back on this proof of concept, the pipeline was likely overcomplicated relative to the strength of the preliminary results. Layering multiple localization and steering methods (SAE feature screening, attention-head probes, PCA subspaces, PAS, head steering, and SPAS) added substantial methodological complexity when the underlying signal was weak and inconsistent from the start. In hindsight, validating the core assumptions with simpler, tighter baselines before scaling up the machinery would have made it much easier to diagnose what was actually happening.</p>
      <p>A deeper issue is the nature of the targets themselves. Mindfulness, Emptiness, Non-Duality, and Boundless Care function more like meta-principles than narrow, easily isolated behaviors. Trying to localize them directly inside a single SAE layer or subspace assumes a level of conceptual neatness that the current operational definitions do not yet support. Future work would benefit much more from rigorous dataset construction: sharpening the operational definitions, adding human validation, and reducing lexical confounding before investing heavily in downstream steering.</p>
      <p>Even though the empirical results fell short of clean, generalizable control, running this project end-to-end was a valuable learning experience in mechanistic interpretability. Working directly with activation extraction, SAEs, linear probes, geometric diagnostics, and inference-time steering showed firsthand how discovery-set overfitting, base-to-instruct mismatches, and wording baselines can mislead. This provided a much clearer, more realistic sense of both the potential and the practical pitfalls of these methods.</p>
    `;
  },

  references() {
    return `
      <ol class="refs">
        <li>Bohacek, M., Jain, R., Dufour, N., Leung, T., Bregler, C., &amp; Patel, R. (2026). ${study("bohacek", "Detecting and controlling sycophancy with cascading linear features")}. arXiv. ${study("bohacek", STUDIES.bohacek)}</li>
        <li>Bricken, T., Templeton, A., Batson, J., Chen, B., Jermyn, A., Conerly, T., Turner, N. L., Anil, C., Denison, C., Askell, A., Lasenby, R., Wu, Y., Kravec, S., Schiefer, N., Maxwell, T., Joseph, N., Tamkin, A., Nguyen, K., McLean, B., Burke, J. E., Hume, T., Carter, S., Henighan, T., &amp; Olah, C. (2023). ${study("bricken", "Towards monosemanticity: Decomposing language models with dictionary learning")}. Transformer Circuits Thread. ${study("bricken", STUDIES.bricken)}</li>
        <li>Chen, R., Arditi, A., Sleight, H., Evans, O., &amp; Lindsey, J. (2025). ${study("chen2025", "Persona vectors: Monitoring and controlling character traits in language models")}. arXiv. ${study("chen2025", STUDIES.chen2025)}</li>
        <li>Chen, Z., Feng, Z., Po, Y. T., Ma, J., Chersoni, E., &amp; Li, B. (2026). ${study("chen2026", "PCA-guided activation scaling for monotonic bidirectional control over LLM sycophancy")}. arXiv. ${study("chen2026", STUDIES.chen2026)}</li>
        <li>Elhage, N., Hume, T., Olsson, C., Schiefer, N., Henighan, T., Kravec, S., Hatfield-Dodds, Z., Lasenby, R., Drain, D., Chen, C., Grosse, R., McCandlish, S., Kaplan, J., Amodei, D., Wattenberg, M., &amp; Olah, C. (2022). ${study("elhage", "Toy models of superposition")}. Transformer Circuits Thread. ${study("elhage", STUDIES.elhage)}</li>
        <li>Genadi, R. A., Nwadike, M. S., Mukhituly, N., Hiraoka, T., AlQuabeh, H., &amp; Inui, K. (2026). ${study("genadi", "Sycophancy hides linearly in the attention heads")}. EACL 2026. ${study("genadi", STUDIES.genadi)}</li>
        <li>Laukkonen, R., Inglis, F., Chandaria, S., Sandved-Smith, L., Lopez-Sola, E., Hohwy, J., Gold, J., &amp; Elwood, A. (2025). ${study("laukkonen", "Contemplative artificial intelligence")}. arXiv. ${study("laukkonen", STUDIES.laukkonen)}</li>
        <li>Li, K., Patel, O., Viégas, F., Pfister, H., &amp; Wattenberg, M. (2023). ${study("liiti", "Inference-time intervention: Eliciting truthful answers from a language model")}. NeurIPS 2023. ${study("liiti", STUDIES.liiti)}</li>
        <li>Li, Y., Michaud, E. J., Baek, D. D., Engels, J., Sun, X., &amp; Tegmark, M. (2025). ${study("li", "The geometry of concepts: Sparse autoencoder feature structure")}. Entropy, 27(4), 344. ${study("li", STUDIES.li)}</li>
        <li>Lin, S., Hilton, J., &amp; Evans, O. (2022). ${study("lin", "TruthfulQA: Measuring how models mimic human falsehoods")}. ACL 2022. ${study("lin", STUDIES.lin)}</li>
        <li>Rimsky, N., Gabrieli, N., Schulz, J., Tong, M., Hubinger, E., &amp; Turner, A. M. (2024). ${study("rimsky", "Steering Llama 2 via contrastive activation addition")}. ACL 2024. ${study("rimsky", STUDIES.rimsky)}</li>
        <li>Sharma, M., Tong, M., Korbak, T., Duvenaud, D., Askell, A., Bowman, S. R., Cheng, N., Durmus, E., Hatfield-Dodds, Z., Johnston, S. R., Kravec, S., Maxwell, T., McCandlish, S., Ndousse, K., Rausch, O., Schiefer, N., Yan, D., Zhang, M., &amp; Perez, E. (2024). ${study("sharma", "Towards understanding sycophancy in language models")}. ICLR 2024. ${study("sharma", STUDIES.sharma)}</li>
        <li>Sinha, D. (2026). ${study("sinha", "SycoBench-600: Measuring sycophancy and correction selectivity in LLM assistants")}. Findings of ACL 2026. ${study("sinha", STUDIES.sinha)}</li>
        <li>Sofroniew, N., Kauvar, I., Saunders, W., Chen, R., Henighan, T., Hydrie, S., Citro, C., Pearce, A., Tarng, J., Gurnee, W., Batson, J., Zimmerman, S., Rivoire, K., Fish, K., Olah, C., &amp; Lindsey, J. (2026). ${study("sofroniew", "Emotion concepts and their function in a large language model")}. Transformer Circuits Thread. ${study("sofroniew", STUDIES.sofroniew)}</li>
        <li>Zhu, Y., Feng, H., Zhou, P., Xie, Y., Tan, J., Wei, L., Wang, Y., &amp; Shao, Z. (2026). ${study("zhu", "Sparse-probe activation steering for capability-preserving sycophancy mitigation in LLMs")}. arXiv. ${study("zhu", STUDIES.zhu)}</li>
      </ol>
    `;
  },
};
