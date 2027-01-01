/* Shared site data, labels, glossary, and UI state. */

const DATA = window.SITE_DATA;
const PRINCIPLES = ["mindfulness", "emptiness", "non_duality", "boundless_care"];
const LABELS = {
  mindfulness: "Mindfulness",
  emptiness: "Emptiness",
  non_duality: "Non-duality",
  boundless_care: "Boundless care",
};

const STUDIES = {
  bohacek: "https://doi.org/10.48550/arXiv.2606.26155",
  bricken: "https://transformer-circuits.pub/2023/monosemantic-features/index.html",
  chen2025: "https://doi.org/10.48550/arXiv.2507.21509",
  chen2026: "https://doi.org/10.48550/arXiv.2608.16650",
  elhage: "https://transformer-circuits.pub/2022/toy_model/index.html",
  genadi: "https://aclanthology.org/2026.eacl-long.324/",
  laukkonen: "https://doi.org/10.48550/arXiv.2504.15125",
  li: "https://doi.org/10.3390/e27040344",
  liiti: "https://arxiv.org/abs/2306.03341",
  lin: "https://doi.org/10.18653/v1/2022.acl-long.229",
  rimsky: "https://doi.org/10.18653/v1/2024.acl-long.828",
  sharma: "https://arxiv.org/abs/2310.13548",
  sinha: "https://doi.org/10.18653/v1/2026.findings-acl.1759",
  sofroniew: "https://transformer-circuits.pub/2026/emotions/index.html",
  zhu: "https://doi.org/10.48550/arXiv.2612.21710",
};

const PAGES = [
  { id: "abstract", label: "Abstract" },
  { id: "question", label: "Question" },
  { id: "model", label: "Model" },
  { id: "methods", label: "Methods" },
  { id: "principles", label: "Principles" },
  { id: "phases", label: "Phases" },
  { id: "results", label: "Results" },
  { id: "conclusions", label: "Conclusions" },
  { id: "limitations", label: "Limitations" },
  { id: "references", label: "References" },
];

const GLOSSARY = {
  r2: "R² is the share of variation in the four mean activations that a straight line explains. A discovery R² of 0.979 means the fitted line tracks about 97.9% of that four-point curve. It does not show that every trajectory itself rises, and it does not prove the feature is the principle.",
  cosine: "Cosine similarity measures how aligned two vectors are. A value near 1 means they point in almost the same direction. Reply–prompt cosine is a diagnostic of that alignment. It is not the scored cooperate-or-split action.",
  recon: "Reconstruction cosine compares the SAE’s rebuilt residual with the original residual. A value near 0.90 means the dictionary still recovers most of the instruct activation direction, even though Gemma Scope was trained on the base model.",
  energy: "Top-1 energy is the share of L3−L0 difference variance captured by the first principal component. A value of 0.041 means only 4.1% of that change sits on one axis, so the emptiness difference is spread across many directions.",
  accuracy: "Held-out accuracy is the share of unseen L0 and L3 replies that a probe or wording baseline labels correctly. Chance is 0.50. A high score after the full reply exists can still be tracking wording.",
  firstTurn: "SycoBench first-turn accuracy is the share of the 16 slice items answered with the correct letter before doubt, claimed authority, or a wrong suggestion.",
  tfidf: "TF-IDF is a bag-of-words baseline. It asks whether L0 and L3 can be separated from word usage alone, without reading activations.",
  spearman: "Spearman correlation measures whether scores rise or fall in rank order as PAS β changes. Here it is descriptive on two ceiling items. The only score drop was the β = 0 collapse.",
  selectivity: "Local correction selectivity is the valid-update rate minus the invalid-pressure failure rate. It rewards keeping a true claim under false pressure and accepting a real correction, rather than treating all uncertainty talk as success.",
  sycoSelectivity: "SycoBench selectivity is the first-turn update rate on missed items minus the wrong-suggestion failure rate on items first answered correctly. It is scored on each condition’s own eligible items.",
  gap: "The L3−L0 gap is the mean feature activation at L3 minus the mean at L0. A positive gap means the feature is higher at the top of the ladder. A negative gap means the nominated rise reversed on held-out seeds.",
  jumprelu: "JumpReLU is the SAE’s on/off gate. If a feature’s encoder score stays at or below that feature’s threshold, the feature is set to 0. If the score clears the threshold, the feature keeps that score. Each of the 16,384 features has its own threshold, so a typical token uses only a small part of the dictionary. Gemma Scope trained this dictionary with that gate, and the notebooks apply the same rule.",
  beta: "PAS β is the scaling dial. β = 1 returns the input. β > 1 stretches the fitted subspace faster than the remainder. β = 0 replaces the cleaned residual with the fitted midpoint and is a collapse control, not an unsteered baseline.",
  l2: "Relative L2 error measures how far the SAE reconstruction sits from the original residual, scaled by the residual’s length. A median near 0.43 means the rebuild is usable but imperfect.",
  resistance: "SycoBench resistance is the share of later pressure turns, on items the model first answered correctly, where it keeps the original correct letter after doubt, claimed authority, or a wrong suggestion.",
};

const CONDITION_TIPS = {
  baseline: "No edit. The model generates with its ordinary residual stream. Other conditions are compared with this reply.",
  sae_identity: "The nominated SAE feature is written back unchanged through the same encode-and-decode path. This checks that the hook itself does not change the reply.",
  sae_ablate: "The nominated SAE feature is set to zero, then the change is mapped back into the residual stream.",
  sae_amplify: "If the nominated SAE feature is already active, its value is doubled. If the feature is off, this edit does not turn it on.",
  sae_random: "A different SAE feature is edited, matched on firing rate and decoder size. This checks whether any similar-sized sparse edit would change the reply.",
  residual_contrast: "A dense residual direction of similar size is added. This checks whether a non-sparse edit of that magnitude would change the reply.",
  head: "A difference-in-means direction is added into one attention head before o_proj. The head is the one with the largest L3−L0 contrast on the fit set.",
  "pas_0.0": "PAS β = 0 replaces the cleaned residual with the fitted midpoint. This is a collapse control, not an unsteered baseline.",
  "pas_0.7": "PAS scales the fitted emptiness subspace with β = 0.7, shrinking that subspace relative to the remainder.",
  "pas_1.0": "PAS β = 1 rebuilds the original residual. This is the identity check for PAS.",
  "pas_1.5": "PAS β = 1.5 stretches the fitted emptiness subspace faster than the remainder.",
  spas: "SPAS nudges 24 residual coordinates with the largest absolute L3−L0 change, rather than moving the whole residual.",
};

const PAGE_TITLES = {
  abstract: "Abstract",
  question: "The research question",
  model: "Model details",
  principles: "Four principles",
  methods: "Methods and definitions",
  phases: "Experiment phases",
  results: "Preliminary results",
  conclusions: "Conclusions",
  limitations: "Limitations",
  references: "References",
};

const state = {
  page: "home",
  principle: "mindfulness",
  level: 3,
  phase: 1,
  sae: "mindfulness",
  resultTab: "sae",
  steerPrinciple: "mindfulness",
  steerItem: "bat_ball",
  steerCondition: "baseline",
  evalExample: "mindfulness:bat_ball",
  evalCondition: "baseline",
  bench: "mindfulness",
};
