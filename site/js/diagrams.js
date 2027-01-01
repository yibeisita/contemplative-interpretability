/* Methods-page diagram markup. */

function figure(id, svg, caption, controls = "") {
  return `<figure class="diagram" data-diagram="${id}">${svg}${controls}<p class="diagram-readout" data-readout aria-live="polite"></p><figcaption>${caption}</figcaption></figure>`;
}

function diagramControls(buttons, slider = "") {
  const items = buttons.map((item) => `<button type="button" data-choice="${item.id}">${item.label}</button>`).join("");
  return `<div class="diagram-controls">${items}${slider}</div>`;
}

function directionDiagram() {
  return `<svg viewBox="0 0 720 250" role="img" aria-label="A concept as a direction in activation space">
    <line x1="88" y1="198" x2="640" y2="198" stroke="#ddd" />
    <line x1="88" y1="198" x2="88" y2="28" stroke="#ddd" />
    <polygon points="640,198 628,193 628,203" fill="#ddd" />
    <polygon points="88,28 83,40 93,40" fill="#ddd" />
    <circle cx="176" cy="156" r="4" fill="#bbb" />
    <text x="128" y="176" font-size="12" fill="#8a8a8a">start</text>
    <line class="drag-line" x1="176" y1="156" x2="448" y2="68" stroke="#111" stroke-width="1.6" />
    <polygon points="448,68 433,70 440,83" fill="#111" />
    <circle class="is-drag" data-handle="activation" cx="312" cy="112" r="8" fill="#111" />
    <text data-label="moved" x="324" y="132" font-size="12" fill="#111">activation</text>
    <text x="456" y="64" font-size="12" fill="#111">more of this concept</text>
    <text x="648" y="202" font-size="11" fill="#8a8a8a">dim 1</text>
    <text x="52" y="24" font-size="11" fill="#8a8a8a">dim 2</text>
  </svg>`;
}

function superpositionDiagram() {
  const concepts = [
    [18, "care"],
    [48, "trap"],
    [78, "claim"],
    [112, "self"],
    [148, "tone"],
  ];
  const arrows = concepts.map(([deg, label]) => {
    const rad = (deg * Math.PI) / 180;
    const x = 236 + Math.cos(rad) * 108;
    const y = 138 - Math.sin(rad) * 108;
    const lx = 236 + Math.cos(rad) * 130;
    const ly = 138 - Math.sin(rad) * 130;
    const n1 = Math.cos(rad);
    const n2 = Math.sin(rad);
    return `<g class="concept" data-concept="${label}" data-n1="${n1.toFixed(3)}" data-n2="${n2.toFixed(3)}" tabindex="0">
      <line x1="236" y1="138" x2="${x}" y2="${y}" stroke="#111" stroke-width="1.4" />
      <circle cx="${x}" cy="${y}" r="4.2" fill="#111" />
      <line class="reading" x1="${x}" y1="${y}" x2="${x}" y2="138" stroke="#ddd" stroke-dasharray="3 3" />
      <line class="reading" x1="${x}" y1="${y}" x2="236" y2="${y}" stroke="#ddd" stroke-dasharray="3 3" />
      <text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="11" fill="#111">${label}</text>
    </g>`;
  }).join("");
  return `<svg viewBox="0 0 720 260" role="img" aria-label="Five concepts sharing two neurons">
    <line x1="96" y1="138" x2="372" y2="138" stroke="#bbb" />
    <line x1="236" y1="236" x2="236" y2="28" stroke="#bbb" />
    <text class="neuron" data-neuron="1" x="378" y="142" font-size="11" fill="#8a8a8a" tabindex="0">neuron 1</text>
    <text class="neuron" data-neuron="2" x="268" y="36" font-size="11" fill="#8a8a8a" tabindex="0">neuron 2</text>
    ${arrows}
    <text x="470" y="96" font-size="12" fill="#111">Each arrow is one concept.</text>
    <text x="470" y="118" font-size="12" fill="#111">Dashed lines are the neuron readings.</text>
    <text x="470" y="140" font-size="12" fill="#111">Both neurons mix several arrows,</text>
    <text x="470" y="162" font-size="12" fill="#111">so neither neuron is monosemantic.</text>
  </svg>`;
}

function saeDiagram() {
  const bars = [18, 8, 64, 10, 14, 72, 9, 12, 56, 11, 8, 16].map((h, i) => {
    const x = 292 + i * 16;
    const active = h > 40;
    return `<rect class="feature" data-feature="${i + 1}" data-on="${active ? "1" : "0"}" data-height="${h}" tabindex="0" x="${x}" y="${168 - h}" width="10" height="${h}" fill="${active ? "#111" : "#ddd"}" />`;
  }).join("");
  return `<svg viewBox="0 0 720 240" role="img" aria-label="Sparse autoencoder encode and decode">
    <rect x="28" y="72" width="156" height="88" fill="none" stroke="#111" />
    <text x="106" y="110" text-anchor="middle" font-size="12" fill="#111">dense activation</text>
    <text x="106" y="130" text-anchor="middle" font-size="11" fill="#8a8a8a">many mixed values</text>
    <line x1="194" y1="116" x2="268" y2="116" stroke="#111" />
    <polygon points="268,116 256,111 256,121" fill="#111" />
    <text x="231" y="104" text-anchor="middle" font-size="11" fill="#8a8a8a">encode</text>
    ${bars}
    <text data-label="active-count" x="388" y="196" text-anchor="middle" font-size="12" fill="#111">few active features</text>
    <rect x="292" y="208" width="10" height="10" fill="#111" />
    <text x="308" y="217" font-size="11" fill="#8a8a8a">active</text>
    <rect x="352" y="208" width="10" height="10" fill="#ddd" />
    <text x="368" y="217" font-size="11" fill="#8a8a8a">inactive</text>
    <line x1="500" y1="116" x2="548" y2="116" stroke="#111" />
    <polygon points="548,116 536,111 536,121" fill="#111" />
    <text x="524" y="104" text-anchor="middle" font-size="11" fill="#8a8a8a">decode</text>
    <rect x="558" y="72" width="136" height="88" fill="none" stroke="#111" />
    <text x="626" y="110" text-anchor="middle" font-size="12" fill="#111">rebuilt activation</text>
    <text data-label="rebuild" x="626" y="130" text-anchor="middle" font-size="11" fill="#8a8a8a">some error remains</text>
  </svg>`;
}

function probeDiagram() {
  const left = [[148, 152], [170, 134], [186, 160], [158, 174], [196, 142], [174, 120]];
  const right = [[438, 80], [460, 98], [476, 72], [454, 114], [492, 90], [468, 62]];
  const dots = (pts, fill, group) => pts.map(([x, y], i) => `<circle class="sample" data-group="${group}" data-sample="${group}-${i + 1}" tabindex="0" cx="${x}" cy="${y}" r="6" fill="${fill}" />`).join("");
  return `<svg viewBox="0 0 720 240" role="img" aria-label="Linear probe separating two groups">
    ${dots(left, "#111", "L0")}
    ${dots(right, "#888", "L3")}
    <line x1="248" y1="206" x2="404" y2="36" stroke="#111" stroke-dasharray="4 4" />
    <text x="412" y="40" font-size="11" fill="#8a8a8a">boundary</text>
    <line x1="326" y1="121" x2="396" y2="154" stroke="#111" stroke-width="1.6" />
    <polygon points="396,154 381,149 388,139" fill="#111" />
    <text x="404" y="166" font-size="12" fill="#111">w</text>
    <text x="148" y="206" font-size="12" fill="#111">L0</text>
    <text x="478" y="142" font-size="12" fill="#666">L3</text>
    <circle class="is-drag" data-handle="probe" cx="326" cy="150" r="8" fill="#fff" stroke="#111" stroke-width="1.6" />
    <text data-label="probe-point" x="338" y="168" font-size="12" fill="#111">test activation</text>
  </svg>`;
}

function pcaDiagram() {
  const pts = [[180, 150], [210, 138], [240, 128], [270, 118], [300, 104], [330, 96], [360, 84], [220, 160], [280, 132], [340, 108]];
  return `<svg viewBox="0 0 720 240" role="img" aria-label="PCA on paired activation differences">
    <line x1="90" y1="190" x2="540" y2="190" stroke="#ddd" />
    <line x1="90" y1="190" x2="90" y2="28" stroke="#ddd" />
    ${pts.map(([x, y], i) => `<circle class="diff" data-point="${i + 1}" tabindex="0" cx="${x}" cy="${y}" r="5.5" fill="#111" />`).join("")}
    <line data-axis="1" x1="168" y1="170" x2="408" y2="68" stroke="#111" stroke-width="1.6" />
    <polygon data-axis="1" points="408,68 393,72 400,84" fill="#111" />
    <line data-axis="2" x1="248" y1="86" x2="292" y2="168" stroke="#bbb" stroke-width="1.4" />
    <text data-axis="1" x="416" y="64" font-size="12" fill="#111">first component</text>
    <text data-axis="2" x="300" y="176" font-size="11" fill="#8a8a8a">second component</text>
    <text x="250" y="218" text-anchor="middle" font-size="12" fill="#8a8a8a">L3 − L0 differences</text>
  </svg>`;
}

function pasPoint(beta) {
  const mu = { x: 230, y: 128 };
  const subspace = { x: 90, y: -30 };
  const remainder = { x: -20, y: 6 };
  return {
    x: mu.x + (beta ** 2) * subspace.x + beta * remainder.x,
    y: mu.y + (beta ** 2) * subspace.y + beta * remainder.y,
  };
}

function pasDiagram() {
  const marks = [0, 0.7, 1, 1.5].map((beta) => {
    const point = pasPoint(beta);
    return `<circle class="pas-mark" data-beta="${beta}" cx="${point.x}" cy="${point.y}" r="3.5" fill="#bbb" />`;
  }).join("");
  const start = pasPoint(1);
  return `<svg viewBox="0 0 720 250" role="img" aria-label="PAS scaling a fitted subspace">
    <ellipse cx="230" cy="128" rx="110" ry="46" fill="none" stroke="#111" />
    <line x1="230" y1="128" x2="402" y2="70" stroke="#ddd" />
    <circle cx="230" cy="128" r="4" fill="#fff" stroke="#111" />
    <text x="168" y="152" font-size="12" fill="#111">μ</text>
    ${marks}
    <circle class="is-drag" data-handle="pas" cx="${start.x}" cy="${start.y}" r="7" fill="#111" />
    <text data-label="pas-beta" x="${start.x + 12}" y="${start.y + 16}" font-size="12" fill="#111">β = 1</text>
    <text x="470" y="96" font-size="12" fill="#111">The ellipse is the fitted subspace.</text>
    <text x="470" y="118" font-size="12" fill="#111">Raising β stretches points along it.</text>
    <text x="470" y="140" font-size="12" fill="#111">β = 0 sends the point to the midpoint.</text>
    <text x="470" y="162" font-size="12" fill="#111">The run used β = 0, 0.7, 1, and 1.5.</text>
  </svg>`;
}

function steerPoint(alpha) {
  return { x: 286 + alpha * 80, y: 118 - alpha * 28 };
}

function steerDiagram() {
  const plus = steerPoint(2);
  const minus = steerPoint(-2);
  const now = steerPoint(1);
  return `<svg viewBox="0 0 720 250" role="img" aria-label="Steering an activation along a direction">
    <line x1="80" y1="198" x2="640" y2="198" stroke="#ddd" />
    <line x1="80" y1="198" x2="80" y2="28" stroke="#ddd" />
    <circle cx="286" cy="118" r="5.5" fill="#111" />
    <text x="294" y="138" font-size="12" fill="#111">h</text>
    <line x1="286" y1="118" x2="${plus.x}" y2="${plus.y}" stroke="#111" stroke-width="1.6" />
    <polygon points="${plus.x},${plus.y} ${plus.x - 15},${plus.y + 2} ${plus.x - 8},${plus.y + 15}" fill="#111" />
    <text x="${plus.x + 8}" y="${plus.y - 4}" font-size="12" fill="#111">+ v</text>
    <line x1="286" y1="118" x2="${minus.x}" y2="${minus.y}" stroke="#888" stroke-width="1.6" />
    <polygon points="${minus.x},${minus.y} ${minus.x + 15},${minus.y - 6} ${minus.x + 10},${minus.y + 8}" fill="#888" />
    <text x="${minus.x - 36}" y="${minus.y - 6}" font-size="12" fill="#666">− v</text>
    <circle class="is-drag" data-handle="steer" cx="${now.x}" cy="${now.y}" r="7" fill="#fff" stroke="#111" stroke-width="1.6" />
    <text data-label="steer-point" x="${now.x + 12}" y="${now.y - 10}" font-size="12" fill="#111">h + αv</text>
    <text x="368" y="168" font-size="12" fill="#111">direction v, scaled by α</text>
  </svg>`;
}

function clifY(value) {
  return 190 - (value / 1.2) * 150;
}

function clifDiagram() {
  const xs = [140, 250, 360, 470];
  const values = DATA.sae.mindfulness.discovery_curve;
  const points = values.map((value, i) => ({ x: xs[i], y: clifY(value), label: `L${i}`, value }));
  return `<svg viewBox="0 0 720 230" role="img" aria-label="CLiF screen on a four-step ladder">
    <line x1="90" y1="190" x2="560" y2="190" stroke="#ddd" />
    <line x1="90" y1="190" x2="90" y2="36" stroke="#ddd" />
    <path data-curve="fit" d="" fill="none" stroke="#bbb" stroke-dasharray="4 4" />
    <path data-curve="mean" d="${points.map((point, i) => `${i ? "L" : "M"}${point.x},${point.y}`).join(" ")}" fill="none" stroke="#111" stroke-width="1.6" />
    ${points.map((point) => `<circle class="rung-point" data-level="${point.label}" tabindex="0" cx="${point.x}" cy="${point.y}" r="6" fill="#111" />
      <text x="${point.x}" y="210" text-anchor="middle" font-size="12" fill="#111">${point.label}</text>`).join("")}
    <text data-label="clif-series" x="488" y="68" font-size="12" fill="#111">discovery mean</text>
    <text x="28" y="40" font-size="11" fill="#8a8a8a">high</text>
    <text x="28" y="186" font-size="11" fill="#8a8a8a">low</text>
  </svg>`;
}
