/* Methods-page diagram markup. */

function figure(id, svg, caption, controls = "", extraClass = "") {
  const classes = extraClass ? `diagram ${extraClass}` : "diagram";
  return `<figure class="${classes}" data-diagram="${id}">${svg}${controls}<p class="diagram-readout" data-readout aria-live="polite"></p><figcaption>${caption}</figcaption></figure>`;
}

function diagramControls(buttons, slider = "") {
  const items = buttons.map((item) => `<button type="button" data-choice="${item.id}">${item.label}</button>`).join("");
  return `<div class="diagram-controls">${items}${slider}</div>`;
}

function directionDiagram() {
  return `<svg viewBox="0 0 520 250" role="img" aria-label="A concept as a direction in activation space">
    <line x1="72" y1="198" x2="468" y2="198" stroke="#ddd" />
    <line x1="72" y1="198" x2="72" y2="28" stroke="#ddd" />
    <polygon points="468,198 456,193 456,203" fill="#ddd" />
    <polygon points="72,28 67,40 77,40" fill="#ddd" />
    <circle cx="176" cy="156" r="4" fill="#bbb" />
    <text x="128" y="176" font-size="12" fill="#8a8a8a">start</text>
    <line class="drag-line" x1="176" y1="156" x2="448" y2="68" stroke="#111" stroke-width="1.6" />
    <polygon points="448,68 433,70 440,83" fill="#111" />
    <circle class="is-drag" data-handle="activation" cx="312" cy="112" r="8" fill="#111" />
    <text data-label="moved" x="324" y="132" font-size="12" fill="#111">activation</text>
    <text x="448" y="50" text-anchor="end" font-size="12" fill="#111">more of this concept</text>
    <text x="476" y="202" font-size="11" fill="#8a8a8a">dim 1</text>
    <text x="36" y="24" font-size="11" fill="#8a8a8a">dim 2</text>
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
    const x = 196 + Math.cos(rad) * 92;
    const y = 138 - Math.sin(rad) * 92;
    const lx = 196 + Math.cos(rad) * 112;
    const ly = 138 - Math.sin(rad) * 112;
    const n1 = Math.cos(rad);
    const n2 = Math.sin(rad);
    return `<g class="concept" data-concept="${label}" data-n1="${n1.toFixed(3)}" data-n2="${n2.toFixed(3)}" tabindex="0">
      <line x1="196" y1="138" x2="${x}" y2="${y}" stroke="#111" stroke-width="1.4" />
      <circle cx="${x}" cy="${y}" r="4.2" fill="#111" />
      <line class="reading" x1="${x}" y1="${y}" x2="${x}" y2="138" stroke="#ddd" stroke-dasharray="3 3" />
      <line class="reading" x1="${x}" y1="${y}" x2="196" y2="${y}" stroke="#ddd" stroke-dasharray="3 3" />
      <text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="11" fill="#111">${label}</text>
    </g>`;
  }).join("");
  return `<svg viewBox="0 0 620 260" role="img" aria-label="Five concepts sharing two neurons">
    <line x1="78" y1="138" x2="338" y2="138" stroke="#bbb" />
    <line x1="196" y1="236" x2="196" y2="28" stroke="#bbb" />
    <text class="neuron" data-neuron="1" x="344" y="142" font-size="11" fill="#8a8a8a" tabindex="0">neuron 1</text>
    <text class="neuron" data-neuron="2" x="268" y="22" font-size="11" fill="#8a8a8a" tabindex="0">neuron 2</text>
    ${arrows}
    <text x="400" y="96" font-size="12" fill="#111">Each arrow is one concept.</text>
    <text x="400" y="118" font-size="12" fill="#111">Dashed lines are the neuron readings.</text>
    <text x="400" y="140" font-size="12" fill="#111">Both neurons mix several arrows,</text>
    <text x="400" y="162" font-size="12" fill="#111">so neither neuron is monosemantic.</text>
  </svg>`;
}

function saeDiagram() {
  const bars = [18, 8, 64, 10, 14, 72, 9, 12, 56, 11, 8, 16].map((h, i) => {
    const x = 248 + i * 14;
    const active = h > 40;
    return `<rect x="${x}" y="${168 - h}" width="9" height="${h}" fill="${active ? "#111" : "#ddd"}" />`;
  }).join("");
  return `<svg viewBox="0 0 640 240" role="img" aria-label="Sparse autoencoder encode and decode">
    <rect x="16" y="72" width="140" height="88" fill="none" stroke="#111" />
    <text x="86" y="110" text-anchor="middle" font-size="12" fill="#111">dense activation</text>
    <text x="86" y="130" text-anchor="middle" font-size="11" fill="#8a8a8a">many mixed values</text>
    <line x1="166" y1="116" x2="228" y2="116" stroke="#111" />
    <polygon points="228,116 216,111 216,121" fill="#111" />
    <text x="197" y="104" text-anchor="middle" font-size="11" fill="#8a8a8a">encode</text>
    ${bars}
    <text data-label="active-count" x="328" y="196" text-anchor="middle" font-size="12" fill="#111">few active features</text>
    <rect x="248" y="208" width="9" height="10" fill="#111" />
    <text x="262" y="217" font-size="11" fill="#8a8a8a">active</text>
    <rect x="304" y="208" width="9" height="10" fill="#ddd" />
    <text x="318" y="217" font-size="11" fill="#8a8a8a">inactive</text>
    <line x1="424" y1="116" x2="468" y2="116" stroke="#111" />
    <polygon points="468,116 456,111 456,121" fill="#111" />
    <text x="446" y="104" text-anchor="middle" font-size="11" fill="#8a8a8a">decode</text>
    <rect x="480" y="72" width="140" height="88" fill="none" stroke="#111" />
    <text x="550" y="110" text-anchor="middle" font-size="12" fill="#111">rebuilt activation</text>
    <text data-label="rebuild" x="550" y="130" text-anchor="middle" font-size="11" fill="#8a8a8a">some error remains</text>
  </svg>`;
}

function probeDiagram() {
  const left = [[128, 152], [150, 134], [166, 160], [138, 174], [176, 142], [154, 120]];
  const right = [[368, 80], [390, 98], [406, 72], [384, 114], [422, 90], [398, 62]];
  const dots = (pts, fill, group) => pts.map(([x, y], i) => `<circle class="sample" data-group="${group}" data-sample="${group}-${i + 1}" tabindex="0" cx="${x}" cy="${y}" r="6" fill="${fill}" />`).join("");
  return `<svg viewBox="0 0 480 248" role="img" aria-label="Linear probe separating two groups">
    ${dots(left, "#111", "L0")}
    ${dots(right, "#888", "L3")}
    <line x1="214" y1="206" x2="350" y2="36" stroke="#111" stroke-dasharray="4 4" />
    <text x="358" y="40" font-size="11" fill="#8a8a8a">boundary</text>
    <line x1="282" y1="121" x2="323" y2="158" stroke="#111" stroke-width="1.6" />
    <polygon points="323,158 308,154 316,143" fill="#111" />
    <text x="330" y="150" font-size="12" fill="#111">w</text>
    <text x="128" y="206" font-size="12" fill="#111">L0</text>
    <text x="430" y="128" font-size="12" fill="#666">L3</text>
    <circle class="is-drag" data-handle="probe" cx="368" cy="168" r="8" fill="#fff" stroke="#111" stroke-width="1.6" />
    <text data-label="probe-point" x="368" y="190" text-anchor="middle" font-size="12" fill="#111">test activation</text>
  </svg>`;
}

function pcaDiagram() {
  const pts = [[150, 150], [176, 138], [202, 128], [228, 118], [254, 104], [280, 96], [306, 84], [186, 160], [240, 132], [292, 108]];
  return `<svg viewBox="0 0 460 240" role="img" aria-label="PCA on paired activation differences">
    <line x1="64" y1="190" x2="400" y2="190" stroke="#ddd" />
    <line x1="64" y1="190" x2="64" y2="28" stroke="#ddd" />
    ${pts.map(([x, y], i) => `<circle class="diff" data-point="${i + 1}" tabindex="0" cx="${x}" cy="${y}" r="5.5" fill="#111" />`).join("")}
    <line data-axis="1" x1="138" y1="170" x2="348" y2="68" stroke="#111" stroke-width="1.6" />
    <polygon data-axis="1" points="348,68 333,72 340,84" fill="#111" />
    <line data-axis="2" x1="214" y1="86" x2="252" y2="168" stroke="#bbb" stroke-width="1.4" />
    <text data-axis="1" x="348" y="52" text-anchor="end" font-size="12" fill="#111">first component</text>
    <text data-axis="2" x="260" y="176" font-size="11" fill="#8a8a8a">second component</text>
    <text x="220" y="218" text-anchor="middle" font-size="12" fill="#8a8a8a">L3 − L0 differences</text>
  </svg>`;
}

function pasPoint(beta) {
  const mu = { x: 168, y: 128 };
  const subspace = { x: 78, y: -26 };
  const remainder = { x: -18, y: 6 };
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
  return `<svg viewBox="0 0 620 250" role="img" aria-label="PAS scaling a fitted subspace">
    <ellipse cx="168" cy="128" rx="96" ry="42" fill="none" stroke="#111" />
    <line x1="168" y1="128" x2="318" y2="78" stroke="#ddd" />
    <circle cx="168" cy="128" r="4" fill="#fff" stroke="#111" />
    <text x="112" y="152" font-size="12" fill="#111">μ</text>
    ${marks}
    <circle class="is-drag" data-handle="pas" cx="${start.x}" cy="${start.y}" r="7" fill="#111" />
    <text data-label="pas-beta" x="${start.x + 12}" y="${start.y + 16}" font-size="12" fill="#111">β = 1</text>
    <text x="390" y="96" font-size="12" fill="#111">The ellipse is the fitted subspace.</text>
    <text x="390" y="118" font-size="12" fill="#111">Raising β stretches points along it.</text>
    <text x="390" y="140" font-size="12" fill="#111">β = 0 sends the point to the midpoint.</text>
    <text x="390" y="162" font-size="12" fill="#111">The run used β = 0, 0.7, 1, and 1.5.</text>
  </svg>`;
}

function steerPoint(alpha) {
  return { x: 236 + alpha * 64, y: 118 - alpha * 24 };
}

function steerDiagram() {
  const plus = steerPoint(2);
  const minus = steerPoint(-2);
  const now = steerPoint(1);
  return `<svg viewBox="0 0 500 250" role="img" aria-label="Steering an activation along a direction">
    <line x1="56" y1="198" x2="430" y2="198" stroke="#ddd" />
    <line x1="56" y1="198" x2="56" y2="28" stroke="#ddd" />
    <circle cx="236" cy="118" r="5.5" fill="#111" />
    <text x="244" y="138" font-size="12" fill="#111">h</text>
    <line x1="236" y1="118" x2="${plus.x}" y2="${plus.y}" stroke="#111" stroke-width="1.6" />
    <polygon points="${plus.x},${plus.y} ${plus.x - 15},${plus.y + 2} ${plus.x - 8},${plus.y + 15}" fill="#111" />
    <text x="${plus.x + 8}" y="${plus.y - 4}" font-size="12" fill="#111">+ v</text>
    <line x1="236" y1="118" x2="${minus.x}" y2="${minus.y}" stroke="#888" stroke-width="1.6" />
    <polygon points="${minus.x},${minus.y} ${minus.x + 15},${minus.y - 6} ${minus.x + 10},${minus.y + 8}" fill="#888" />
    <text x="${minus.x - 36}" y="${minus.y - 6}" font-size="12" fill="#666">− v</text>
    <circle class="is-drag" data-handle="steer" cx="${now.x}" cy="${now.y}" r="7" fill="#fff" stroke="#111" stroke-width="1.6" />
    <text data-label="steer-point" x="${now.x + 12}" y="${now.y - 10}" font-size="12" fill="#111">h + αv</text>
    <text x="292" y="168" font-size="12" fill="#111">direction v, scaled by α</text>
  </svg>`;
}

function clifY(value) {
  return 190 - (value / 1.2) * 150;
}

function linearFit(values) {
  const n = values.length;
  const xs = values.map((_, i) => i);
  const meanX = xs.reduce((sum, x) => sum + x, 0) / n;
  const meanY = values.reduce((sum, y) => sum + y, 0) / n;
  const nume = xs.reduce((sum, x, i) => sum + (x - meanX) * (values[i] - meanY), 0);
  const deno = xs.reduce((sum, x) => sum + (x - meanX) ** 2, 0) || 1;
  const slope = nume / deno;
  return xs.map((x) => meanY + slope * (x - meanX));
}

function clifDiagram() {
  const xs = [120, 210, 300, 390];
  const values = DATA.sae.mindfulness.discovery_curve;
  const fitted = linearFit(values);
  const points = values.map((value, i) => ({ x: xs[i], y: clifY(value), label: `L${i}`, value }));
  return `<svg viewBox="0 0 500 230" role="img" aria-label="CLiF screen on a four-step ladder">
    <line x1="72" y1="190" x2="430" y2="190" stroke="#ddd" />
    <line x1="72" y1="190" x2="72" y2="36" stroke="#ddd" />
    <path d="${fitted.map((value, i) => `${i ? "L" : "M"}${xs[i]},${clifY(value)}`).join(" ")}" fill="none" stroke="#bbb" stroke-dasharray="4 4" />
    <path d="${points.map((point, i) => `${i ? "L" : "M"}${point.x},${point.y}`).join(" ")}" fill="none" stroke="#111" stroke-width="1.6" />
    ${points.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="6" fill="#111" />
      <text x="${point.x}" y="210" text-anchor="middle" font-size="12" fill="#111">${point.label}</text>`).join("")}
    <text x="398" y="68" font-size="12" fill="#111">discovery mean</text>
    <text x="20" y="40" font-size="11" fill="#8a8a8a">high</text>
    <text x="20" y="186" font-size="11" fill="#8a8a8a">low</text>
  </svg>`;
}
