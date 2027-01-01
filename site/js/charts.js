/* Results line charts and grouped bars. */

function lineChart(series, options = {}) {
  const width = 720;
  const height = 260;
  const pad = { l: 42, r: 16, t: 28, b: 36 };
  const xs = options.xs || series[0].values.map((_, i) => i);
  const ys = series.flatMap((s) => s.values);
  const minY = options.minY ?? Math.min(0, ...ys);
  const maxY = options.maxY ?? Math.max(...ys, 0.01);
  const x = (i) => pad.l + ((xs[i] - xs[0]) / (xs[xs.length - 1] - xs[0] || 1)) * (width - pad.l - pad.r);
  const y = (v) => pad.t + (1 - (v - minY) / (maxY - minY || 1)) * (height - pad.t - pad.b);
  const ticks = options.xLabels || xs.map(String);
  const xName = options.xName || "x";

  const paths = series.map((s) => {
    const d = s.values.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
    const dots = s.values.map((v, i) => {
      const shown = options.yFormat ? options.yFormat(v) : num(v, 3);
      const label = ticks[i] || xs[i];
      const color = s.dash ? "#666" : "#111";
      return `<circle class="hit" tabindex="0" cx="${x(i)}" cy="${y(v)}" r="11" fill="transparent" data-tip="${s.name}, ${xName} ${label}: ${shown}" />
        <circle cx="${x(i)}" cy="${y(v)}" r="3.2" fill="${s.dash ? "#fff" : color}" stroke="${color}" />`;
    }).join("");
    const color = s.dash ? "#666" : "#111";
    return `<path class="draw${s.dash ? " dash" : ""}" d="${d}" fill="none" stroke="${color}" stroke-width="1.6" stroke-dasharray="${s.dash ? "6 4" : "800"}" />${dots}`;
  }).join("");

  const xLabels = ticks.map((label, i) => `<text x="${x(i)}" y="${height - 12}" text-anchor="middle" font-size="11" fill="#8a8a8a">${label}</text>`).join("");
  const yLabels = [minY, (minY + maxY) / 2, maxY].map((v) => {
    const yy = y(v);
    return `<text x="8" y="${yy + 4}" font-size="11" fill="#8a8a8a">${options.yFormat ? options.yFormat(v) : num(v, 2)}</text>
      <line x1="${pad.l}" x2="${width - pad.r}" y1="${yy}" y2="${yy}" stroke="#eee" />`;
  }).join("");

  const legend = series.map((s, i) => {
    const x0 = pad.l + i * 168;
    const color = s.dash ? "#666" : "#111";
    return `<line x1="${x0}" x2="${x0 + 28}" y1="12" y2="12" stroke="${color}" stroke-width="1.6" stroke-dasharray="${s.dash ? "6 4" : "none"}" />
      <circle cx="${x0 + 14}" cy="12" r="3.2" fill="${s.dash ? "#fff" : color}" stroke="${color}" />
      <text x="${x0 + 36}" y="16" font-size="11" fill="#111">${s.name}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${options.label || "chart"}">${yLabels}${paths}${xLabels}${legend}</svg>`;
}

function groupedBars(groups, options = {}) {
  const width = 720;
  const height = 280;
  const pad = { l: 42, r: 12, t: 28, b: 58 };
  const keys = options.keys;
  const maxY = options.maxY ?? 1;
  const groupW = (width - pad.l - pad.r) / groups.length;
  const barW = Math.min(16, (groupW - 16) / keys.length);
  const y = (v) => pad.t + (1 - v / maxY) * (height - pad.t - pad.b);

  const bars = groups.map((group, gi) => {
    const origin = pad.l + gi * groupW + 10;
    const rects = keys.map((key, ki) => {
      if (group.values[key.id] == null) return "";
      const value = group.values[key.id];
      const x = origin + ki * (barW + 4);
      const h = Math.max(0, (height - pad.b) - y(value));
      const fill = key.fill || (ki === 0 ? "#111" : ki === 1 ? "#666" : ki === 2 ? "#aaa" : "#ddd");
      const tip = `${group.label}, ${key.name || key.label}: ${pct(value)}`;
      if (value === 0) {
        return `<line x1="${x}" x2="${x + barW}" y1="${y(0)}" y2="${y(0)}" stroke="${fill}" stroke-width="2" />
          <rect class="hit" tabindex="0" x="${x}" y="${y(0) - 10}" width="${barW}" height="16" fill="transparent" data-tip="${tip}" />`;
      }
      return `<rect class="grow" x="${x}" y="${y(value)}" width="${barW}" height="${h}" fill="${fill}" style="transform-origin:${x + barW / 2}px ${height - pad.b}px" />
        <rect class="hit" tabindex="0" x="${x}" y="${y(value)}" width="${barW}" height="${Math.max(h, 12)}" fill="transparent" data-tip="${tip}" />`;
    }).join("");
    return `${rects}<text x="${origin + (keys.length * (barW + 4)) / 2}" y="${height - 28}" text-anchor="middle" font-size="11" fill="#111">${group.label}</text>`;
  }).join("");

  const legend = keys.map((key, i) => `<text x="${pad.l + i * 160}" y="14" font-size="11" fill="#111">${key.label}</text>`).join("");
  const chance = options.chance == null ? "" : `<line x1="${pad.l}" x2="${width - pad.r}" y1="${y(options.chance)}" y2="${y(options.chance)}" stroke="#bbb" stroke-dasharray="3 3" />`;

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${options.label || "bars"}">${legend}${chance}${bars}
    <text x="8" y="${y(1) + 4}" font-size="11" fill="#8a8a8a">100%</text>
    <text x="8" y="${y(0.5) + 4}" font-size="11" fill="#8a8a8a">50%</text>
    <text x="8" y="${y(0) + 4}" font-size="11" fill="#8a8a8a">0%</text>
  </svg>`;
}
