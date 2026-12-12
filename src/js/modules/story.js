// Roteiro 3D: liga a rolagem às etapas (texto) e à câmera da cena.
// A cena (Three.js) é carregada sob demanda; sem WebGL fica a foto de fundo.
const root = document.documentElement;

export async function initStory() {
  const story = document.querySelector(".story");
  if (!story) return null;
  const canvas = story.querySelector(".story-canvas");
  const beats = [...story.querySelectorAll(".beat")];
  const rail = [...story.querySelectorAll(".rail button")];
  const reduce = root.classList.contains("reduce");
  const last = beats.length - 1;

  const total = () => story.offsetHeight - window.innerHeight;
  const progress = () => {
    const t = total();
    if (t <= 0) return 0;
    return Math.min(Math.max(-story.getBoundingClientRect().top / t, 0), 1);
  };
  const scrollToBeat = (i, behavior = "smooth") => {
    const y = story.getBoundingClientRect().top + window.scrollY + (total() * i) / last;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : behavior });
  };

  let active = 0;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    beats.forEach((b, j) => b.classList.toggle("is-active", j === i));
    rail.forEach((r, j) => r.classList.toggle("is-active", j === i));
  };

  let board = null;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const p = progress();
      if (!reduce) setActive(Math.round(p * last));
      board?.setProgress(p);
    });
  };

  if (!reduce) {
    window.addEventListener("scroll", onScroll, { passive: true });
    rail.forEach((r) => r.addEventListener("click", () => scrollToBeat(Number(r.dataset.go))));
    // Teclado: focar algo de uma etapa leva a rolagem até ela.
    story.addEventListener("focusin", (e) => {
      const b = e.target.closest(".beat");
      if (!b) return;
      const i = beats.indexOf(b);
      if (i !== active) scrollToBeat(i, "auto");
    });
    onScroll();
  }

  // ---------- Cena 3D ----------
  let webgl = false;
  try {
    webgl = !!document.createElement("canvas").getContext("webgl2");
  } catch {
    webgl = false;
  }
  if (!webgl) return null;

  try {
    const params = new URLSearchParams(location.search);
    const { createBoard } = await import("../scene/board.js");
    const q = params.get("q"); // ?q=high|low força a qualidade (útil para testar)
    const high = q ? q === "high" : matchMedia("(min-width: 900px) and (pointer: fine)").matches;
    board = createBoard(canvas, { quality: high ? "high" : "low" });
    board.setProgress(progress());
    story.classList.add("has-3d");

    if (reduce) {
      board.renderOnce();
      window.addEventListener("resize", () => board.resize());
      return board;
    }

    let visible = true;
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !document.hidden) board.start();
      else board.stop();
    }).observe(story);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) board.stop();
      else if (visible) board.start();
    });
    window.addEventListener("resize", () => board.resize());
    story.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      board.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });
    board.start();
    return board;
  } catch (err) {
    console.warn("Cena 3D indisponível:", err);
    story.classList.remove("has-3d");
    return null;
  }
}
