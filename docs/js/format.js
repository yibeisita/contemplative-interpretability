/* HTML helpers, number formatting, and tab buttons. */

function study(id, label) {
  return `<a class="study" href="${STUDIES[id]}" target="_blank" rel="noreferrer">${label}</a>`;
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function formatReply(text) {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

function pct(value) {
  if (value == null || Number.isNaN(value)) return "—";
  return `${Math.round(value * 1000) / 10}%`;
}

function num(value, digits = 2) {
  if (value == null || Number.isNaN(value)) return "—";
  return Number(value).toFixed(digits);
}

function metric(key, label) {
  return `<button type="button" class="metric" data-metric="${key}">${label}</button>`;
}

function setTabs(node, items, current, onPick) {
  node.innerHTML = "";
  items.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = item.label;
    button.className = item.id === current ? "active" : "";
    if (item.tip) button.dataset.tip = item.tip;
    button.addEventListener("click", () => onPick(item.id));
    node.appendChild(button);
  });
}
