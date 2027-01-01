/* Navigation, routing, and page transitions. */

function renderNav() {
  const nav = document.getElementById("nav");
  nav.innerHTML = PAGES.map((page) => `<a href="#/${page.id}" data-page="${page.id}">${page.label}</a>`).join("");
}

function pageMeta(id) {
  const index = PAGES.findIndex((page) => page.id === id);
  return {
    kicker: `${String(index + 1).padStart(2, "0")} / ${String(PAGES.length).padStart(2, "0")}`,
    title: PAGE_TITLES[id],
  };
}

function renderPager(id) {
  const index = PAGES.findIndex((page) => page.id === id);
  const prev = index > 0 ? PAGES[index - 1] : { id: "home", label: "Home" };
  const next = index < PAGES.length - 1 ? PAGES[index + 1] : null;
  document.getElementById("pager").innerHTML = `
    <a href="#/${prev.id === "home" ? "" : prev.id}">${prev.label}</a>
    ${next ? `<a href="#/${next.id}">${next.label}</a>` : `<a href="#/">Home</a>`}
  `;
}

function hydrate(page) {
  if (page === "principles") renderPrinciplePanel();
  if (page === "phases") renderPhases();
  if (page === "results") renderResults();
  if (page === "methods") bindDiagrams(document.getElementById("page-body"));
  bindTips(document.getElementById("page-body"));
}

const PAGE_FADE_MS = 560;
let pageTimer = 0;
let pageToken = 0;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function showPage(page) {
  const home = document.getElementById("view-home");
  const inner = document.getElementById("view-page");
  const nextIsHome = page === "home" || !PAGES.some((item) => item.id === page);
  const nextPage = nextIsHome ? "home" : page;
  const next = nextIsHome ? home : inner;
  const current = home.classList.contains("active") || home.classList.contains("leaving")
    ? home
    : inner;
  const samePage = state.page === nextPage && next.classList.contains("active");
  if (samePage) return;

  const token = ++pageToken;
  clearTimeout(pageTimer);
  const reduceMotion = prefersReducedMotion();

  const reveal = () => {
    if (token !== pageToken) return;
    home.classList.remove("active", "leaving");
    inner.classList.remove("active", "leaving");
    home.hidden = !nextIsHome;
    inner.hidden = nextIsHome;
    document.body.classList.toggle("is-home", nextIsHome);
    document.querySelectorAll("#nav a").forEach((link) => {
      link.classList.toggle("active", link.dataset.page === nextPage);
    });
    if (!nextIsHome) {
      const meta = pageMeta(nextPage);
      document.getElementById("page-kicker").textContent = meta.kicker;
      document.getElementById("page-title").textContent = meta.title;
      document.getElementById("page-body").innerHTML = RENDERERS[nextPage]();
      renderPager(nextPage);
      hydrate(nextPage);
      document.title = `${meta.title} · Contemplative interpretability`;
    } else {
      document.title = "Contemplative interpretability";
    }
    next.hidden = false;
    next.classList.remove("leaving");
    window.scrollTo(0, 0);
    state.page = nextPage;
    if (nextIsHome) fitLandingTitle();
    if (reduceMotion) {
      next.classList.add("active");
      document.body.classList.remove("is-paging");
      return;
    }
    void next.offsetWidth;
    next.classList.add("active");
    document.body.classList.remove("is-paging");
  };

  const currentVisible = current.classList.contains("active") || current.classList.contains("leaving");
  if (currentVisible && !reduceMotion) {
    document.body.classList.add("is-paging");
    current.classList.remove("active");
    current.classList.add("leaving");
    pageTimer = setTimeout(reveal, PAGE_FADE_MS);
  } else {
    reveal();
  }
}

function fitLandingTitle() {
  const copy = document.querySelector(".landing-copy");
  const h1 = document.querySelector(".landing h1");
  if (!copy || !h1 || !document.body.classList.contains("is-home")) return;
  const target = copy.clientWidth;
  if (target < 80) return;
  const canvas = fitLandingTitle.canvas || (fitLandingTitle.canvas = document.createElement("canvas"));
  const ctx = canvas.getContext("2d");
  const line = "Contemplative interpretability.";
  let lo = 22;
  let hi = Math.min(56, Math.max(28, window.innerWidth * 0.042));
  while (hi - lo > 0.4) {
    const mid = (lo + hi) / 2;
    ctx.font = `400 ${mid}px Roboto, sans-serif`;
    if (ctx.measureText(line).width <= target) lo = mid;
    else hi = mid;
  }
  h1.style.fontSize = `${lo}px`;
}

function route() {
  let hash = location.hash.replace(/^#\/?/, "");
  if (hash === "benchmarks") {
    state.phase = 4;
    history.replaceState(null, "", "#/phases");
    hash = "phases";
  }
  showPage(hash || "home");
}

renderNav();
window.addEventListener("hashchange", route);
window.addEventListener("resize", fitLandingTitle);
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(fitLandingTitle);
}
route();
