/* Tooltips and interactive Methods diagrams. */

function tipText(node) {
  return node.dataset.tip || GLOSSARY[node.dataset.metric] || "";
}

function bindTips(root = document) {
  const tip = document.getElementById("tip");
  root.querySelectorAll("[data-metric], [data-tip]").forEach((node) => {
    const show = (event) => {
      const text = tipText(node);
      if (!text) return;
      tip.hidden = false;
      tip.textContent = text;
      const tipBox = tip.getBoundingClientRect();
      const x = Math.min(window.innerWidth - tipBox.width - 12, (event.clientX || node.getBoundingClientRect().left) + 12);
      const y = Math.min(window.innerHeight - tipBox.height - 12, (event.clientY || node.getBoundingClientRect().bottom) + 12);
      tip.style.left = `${Math.max(12, x)}px`;
      tip.style.top = `${Math.max(12, y)}px`;
      requestAnimationFrame(() => tip.classList.add("show"));
    };
    const hide = () => {
      tip.classList.remove("show");
      setTimeout(() => { if (!tip.classList.contains("show")) tip.hidden = true; }, 180);
    };
    node.addEventListener("mouseenter", show);
    node.addEventListener("mousemove", show);
    node.addEventListener("mouseleave", hide);
    node.addEventListener("focus", show);
    node.addEventListener("blur", hide);
    node.addEventListener("click", (event) => {
      event.preventDefault();
      if (tip.classList.contains("show") && tip.textContent === tipText(node)) hide();
      else show(event);
    });
  });
}

function svgPoint(svg, event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(svg.getScreenCTM().inverse());
}

function setReadout(figure, text) {
  const node = figure.querySelector("[data-readout]");
  if (node) node.textContent = text;
}

function setChoice(figure, id) {
  figure.querySelectorAll("[data-choice]").forEach((button) => {
    button.classList.toggle("active", button.dataset.choice === String(id));
  });
}

function bindDrag(svg, handle, onMove) {
  let dragging = false;
  const move = (event) => {
    if (!dragging) return;
    onMove(svgPoint(svg, event), event);
  };
  handle.addEventListener("pointerdown", (event) => {
    dragging = true;
    handle.setPointerCapture(event.pointerId);
    onMove(svgPoint(svg, event), event);
  });
  handle.addEventListener("pointermove", move);
  handle.addEventListener("pointerup", () => { dragging = false; });
  handle.addEventListener("pointercancel", () => { dragging = false; });
}

function bindDirection(figure) {
  const svg = figure.querySelector("svg");
  const handle = svg.querySelector("[data-handle='activation']");
  const label = svg.querySelector("[data-label='moved']");
  const start = { x: 176, y: 156 };
  const end = { x: 448, y: 68 };
  const place = (t) => {
    const clamped = Math.max(0, Math.min(1, t));
    const x = start.x + clamped * (end.x - start.x);
    const y = start.y + clamped * (end.y - start.y);
    handle.setAttribute("cx", x);
    handle.setAttribute("cy", y);
    label.setAttribute("x", x);
    label.setAttribute("y", y + 26);
    label.setAttribute("text-anchor", "middle");
    setReadout(figure, clamped < 0.04
      ? "The activation sits at the start of the direction."
      : `Moved ${Math.round(clamped * 100)}% of the way along the direction. Further along means more of this concept.`);
  };
  const fromPoint = (point) => {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    place(((point.x - start.x) * dx + (point.y - start.y) * dy) / (dx * dx + dy * dy));
  };
  bindDrag(svg, handle, fromPoint);
  svg.querySelector(".drag-line").addEventListener("click", (event) => fromPoint(svgPoint(svg, event)));
  place(0.5);
}

function bindSuperposition(figure) {
  const svg = figure.querySelector("svg");
  const concepts = [...svg.querySelectorAll("[data-concept]")];
  const paint = (active, neuron) => {
    concepts.forEach((node) => {
      const on = !active && !neuron
        ? true
        : active
          ? node.dataset.concept === active
          : Math.abs(Number(neuron === "1" ? node.dataset.n1 : node.dataset.n2)) > 0.45;
      node.style.opacity = on ? "1" : "0.22";
    });
  };
  const showConcept = (node) => {
    paint(node.dataset.concept, null);
    setReadout(figure, `${node.dataset.concept} loads neuron 1 at ${num(node.dataset.n1, 2)} and neuron 2 at ${num(node.dataset.n2, 2)}. Both neurons mix this concept with the others.`);
  };
  concepts.forEach((node) => {
    node.addEventListener("click", () => showConcept(node));
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showConcept(node);
      }
    });
  });
  svg.querySelectorAll("[data-neuron]").forEach((node) => {
    const showNeuron = () => {
      paint(null, node.dataset.neuron);
      setReadout(figure, `Neuron ${node.dataset.neuron} reads several concept arrows at once, so it is polysemantic.`);
    };
    node.addEventListener("click", showNeuron);
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showNeuron();
      }
    });
  });
  setReadout(figure, "Click a concept arrow or a neuron label. Each neuron mixes several concepts.");
}

function bindSae(figure) {
  const svg = figure.querySelector("svg");
  const bars = [...svg.querySelectorAll("[data-feature]")];
  const countLabel = svg.querySelector("[data-label='active-count']");
  const rebuild = svg.querySelector("[data-label='rebuild']");
  const update = () => {
    const active = bars.filter((bar) => bar.dataset.on === "1").length;
    countLabel.textContent = `${active} active features`;
    rebuild.textContent = active ? "some error remains" : "nothing to rebuild from";
    setReadout(figure, `Click a bar to turn that feature on or off. ${active} of ${bars.length} features are active. Decode rebuilds the dense activation from the active features.`);
  };
  const toggle = (bar) => {
    const on = bar.dataset.on !== "1";
    const height = on ? Math.max(Number(bar.dataset.height), 48) : 10;
    bar.dataset.on = on ? "1" : "0";
    bar.setAttribute("height", height);
    bar.setAttribute("y", 168 - height);
    bar.setAttribute("fill", on ? "#111" : "#ddd");
    update();
  };
  bars.forEach((bar) => {
    bar.addEventListener("click", () => toggle(bar));
    bar.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle(bar);
      }
    });
  });
  update();
}

function probeSide(x, y) {
  return (x - 248) * (36 - 206) - (y - 206) * (404 - 248);
}

function probeLabel(x, y) {
  return probeSide(x, y) > 0 ? "L0" : "L3";
}

function bindProbe(figure) {
  const svg = figure.querySelector("svg");
  const handle = svg.querySelector("[data-handle='probe']");
  const label = svg.querySelector("[data-label='probe-point']");
  const place = (x, y) => {
    const cx = Math.max(110, Math.min(560, x));
    const cy = Math.max(36, Math.min(206, y));
    handle.setAttribute("cx", cx);
    handle.setAttribute("cy", cy);
    label.setAttribute("x", cx + 12);
    label.setAttribute("y", cy + 16);
    setReadout(figure, `The test activation sits on the ${probeLabel(cx, cy)} side of the boundary. The probe reads that side as its label.`);
  };
  bindDrag(svg, handle, (point) => place(point.x, point.y));
  svg.addEventListener("click", (event) => {
    if (event.target.closest("[data-handle], [data-sample]")) return;
    const point = svgPoint(svg, event);
    place(point.x, point.y);
  });
  svg.querySelectorAll("[data-sample]").forEach((node) => {
    const show = () => setReadout(figure, `This training point is labelled ${node.dataset.group}. The probe is trained to separate L0 from L3.`);
    node.addEventListener("click", show);
    node.addEventListener("mouseenter", show);
  });
  place(326, 150);
}

function bindPca(figure) {
  const svg = figure.querySelector("svg");
  const axis = { mode: "both" };
  const paintAxis = () => {
    svg.querySelectorAll("[data-axis]").forEach((node) => {
      const show = axis.mode === "both" || node.dataset.axis === (axis.mode === "first" ? "1" : "2");
      node.style.opacity = show ? "1" : "0.18";
    });
    setChoice(figure, axis.mode);
  };
  figure.querySelectorAll("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      axis.mode = button.dataset.choice;
      paintAxis();
      setReadout(figure, axis.mode === "first"
        ? "The first component is the direction of greatest change among the L3 − L0 differences."
        : axis.mode === "second"
          ? "The second component is orthogonal to the first and captures the next largest share of change."
          : "PCA keeps orthogonal directions. The first component captures the largest change.");
    });
  });
  svg.querySelectorAll("[data-point]").forEach((node) => {
    const show = () => {
      svg.querySelectorAll("[data-point]").forEach((point) => point.setAttribute("fill", point === node ? "#111" : "#bbb"));
      node.setAttribute("r", "7");
      setReadout(figure, `Difference ${node.dataset.point} is one paired L3 − L0 residual. PCA is fit on the cloud of these differences.`);
    };
    node.addEventListener("click", show);
    node.addEventListener("mouseenter", show);
  });
  paintAxis();
  setReadout(figure, "Click a difference point, or switch between the first and second components.");
}

function pasCopy(beta) {
  if (beta === 0) return "β = 0 sends the cleaned residual to the fitted midpoint μ. This is the collapse check.";
  if (beta === 1) return "β = 1 reconstructs the original residual. This is the identity check.";
  if (beta > 1) return `β = ${num(beta, 1)} stretches the fitted subspace faster than the remainder.`;
  return `β = ${num(beta, 1)} scales the fitted subspace down while keeping some of the remainder.`;
}

function bindPas(figure) {
  const svg = figure.querySelector("svg");
  const handle = svg.querySelector("[data-handle='pas']");
  const label = svg.querySelector("[data-label='pas-beta']");
  const slider = figure.querySelector("[data-slider='pas']");
  const place = (beta) => {
    const value = Math.max(0, Math.min(1.5, beta));
    const point = pasPoint(value);
    handle.setAttribute("cx", point.x);
    handle.setAttribute("cy", point.y);
    label.setAttribute("x", point.x + 12);
    label.setAttribute("y", point.y + 16);
    label.textContent = `β = ${Number.isInteger(Number(value.toFixed(1))) ? Number(value.toFixed(1)) : num(value, 1)}`;
    if (slider) slider.value = String(value);
    const snapped = Number(value.toFixed(1));
    setChoice(figure, [0, 0.7, 1, 1.5].includes(snapped) ? String(snapped) : "");
    setReadout(figure, pasCopy(value));
  };
  bindDrag(svg, handle, (point) => {
    const mu = { x: 230, y: 128 };
    const axis = { x: 172, y: -58 };
    const t = ((point.x - mu.x) * axis.x + (point.y - mu.y) * axis.y) / (axis.x ** 2 + axis.y ** 2);
    place(t * 1.5);
  });
  figure.querySelectorAll("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => place(Number(button.dataset.choice)));
  });
  slider?.addEventListener("input", () => place(Number(slider.value)));
  place(1);
}

function bindSteer(figure) {
  const svg = figure.querySelector("svg");
  const handle = svg.querySelector("[data-handle='steer']");
  const label = svg.querySelector("[data-label='steer-point']");
  const slider = figure.querySelector("[data-slider='steer']");
  const place = (alpha) => {
    const value = Math.max(-2, Math.min(2, alpha));
    const point = steerPoint(value);
    handle.setAttribute("cx", point.x);
    handle.setAttribute("cy", point.y);
    label.setAttribute("x", point.x + 12);
    label.setAttribute("y", value < 0 ? point.y - 12 : point.y + 16);
    label.textContent = value === 0 ? "h" : value > 0 ? "h + αv" : "h − αv";
    if (slider) slider.value = String(value);
    const edited = [2 + 0.6 * value, 1 + 1.1 * value];
    const sense = value === 0 ? "No edit." : value > 0 ? "Positive strength moves along v." : "Negative strength moves against v.";
    setReadout(figure, `α = ${num(value, 1)}. ${sense} If h = (2, 1) and v = (0.6, 1.1), the edited activation is (${num(edited[0], 1)}, ${num(edited[1], 1)}).`);
  };
  bindDrag(svg, handle, (point) => {
    const axis = { x: 160, y: -56 };
    place(((point.x - 286) * axis.x + (point.y - 118) * axis.y) / (axis.x ** 2 + axis.y ** 2) * 2);
  });
  slider?.addEventListener("input", () => place(Number(slider.value)));
  place(1);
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

function bindClif(figure) {
  const svg = figure.querySelector("svg");
  const xs = [140, 250, 360, 470];
  const row = DATA.sae.mindfulness;
  const series = {
    discovery: { name: "discovery mean", values: row.discovery_curve, r2: row.discovery_r2 },
    heldout: { name: "held-out mean", values: row.heldout_curve, r2: row.heldout_r2 },
  };
  const draw = (id) => {
    const current = series[id];
    const fitted = linearFit(current.values);
    const points = current.values.map((value, i) => ({ x: xs[i], y: clifY(value), value, label: `L${i}` }));
    svg.querySelector("[data-curve='mean']").setAttribute("d", points.map((point, i) => `${i ? "L" : "M"}${point.x},${point.y}`).join(" "));
    svg.querySelector("[data-curve='fit']").setAttribute("d", fitted.map((value, i) => `${i ? "L" : "M"}${xs[i]},${clifY(value)}`).join(" "));
    svg.querySelector("[data-label='clif-series']").textContent = current.name;
    points.forEach((point) => {
      const node = svg.querySelector(`[data-level='${point.label}']`);
      node.setAttribute("cy", point.y);
    });
    setChoice(figure, id);
    const rising = current.values.every((value, i) => i === 0 || value >= current.values[i - 1]);
    setReadout(figure, rising
      ? `Mindfulness feature ${row.feature}, ${current.name}. The mean rises from L0 to L3, and the discovery fit has R² = ${num(current.r2, 3)}.`
      : `Mindfulness feature ${row.feature}, ${current.name}. The mean does not keep a clean rise, and R² = ${num(current.r2, 3)}.`);
  };
  figure.querySelectorAll("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => draw(button.dataset.choice));
  });
  svg.querySelectorAll("[data-level]").forEach((node) => {
    const show = () => {
      const id = figure.querySelector("[data-choice].active")?.dataset.choice || "discovery";
      const index = Number(node.dataset.level.slice(1));
      setReadout(figure, `${series[id].name} at ${node.dataset.level}: ${num(series[id].values[index], 3)}.`);
    };
    node.addEventListener("click", show);
    node.addEventListener("mouseenter", show);
  });
  draw("discovery");
}

function bindDiagrams(root = document) {
  const binders = {
    direction: bindDirection,
    superposition: bindSuperposition,
    sae: bindSae,
    probe: bindProbe,
    pca: bindPca,
    pas: bindPas,
    steer: bindSteer,
    clif: bindClif,
  };
  root.querySelectorAll("[data-diagram]").forEach((figure) => {
    binders[figure.dataset.diagram]?.(figure);
  });
}
