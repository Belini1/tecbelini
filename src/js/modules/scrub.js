// Efeitos presos à rolagem: palavras do manifesto que acendem e a linha do método.
const root = document.documentElement;
const clamp = (v) => Math.min(Math.max(v, 0), 1);

export function initScrub() {
  if (root.classList.contains("reduce")) {
    root.classList.add("no-scrub");
    return;
  }

  // Manifesto: quebra em palavras, mantendo o texto inteiro para leitores de tela.
  const line = document.querySelector("[data-words]");
  let words = [];
  if (line) {
    const text = line.textContent.trim();
    line.setAttribute("aria-label", text);
    line.textContent = "";
    text.split(/\s+/).forEach((w, i, all) => {
      const span = document.createElement("span");
      span.className = "w";
      span.setAttribute("aria-hidden", "true");
      span.textContent = w;
      if (/^TI\.?$/.test(w)) span.dataset.hot = "";
      line.append(span);
      if (i < all.length - 1) line.append(" ");
    });
    words = [...line.querySelectorAll(".w")];
  }

  const stepsLine = document.querySelector(".steps-line span");
  let lit = -1;

  const update = () => {
    const vh = window.innerHeight;
    if (line) {
      const r = line.getBoundingClientRect();
      const p = clamp((vh * 0.85 - r.top) / (vh * 0.5 + r.height * 0.5));
      const n = Math.round(p * words.length);
      if (n !== lit) {
        lit = n;
        words.forEach((w, i) => {
          w.classList.toggle("lit", i < n);
          w.classList.toggle("hot", i < n && "hot" in w.dataset);
        });
      }
    }
    if (stepsLine) {
      const r = stepsLine.parentElement.getBoundingClientRect();
      stepsLine.style.transform = `scaleX(${clamp((vh * 0.9 - r.top) / (vh * 0.45))})`;
    }
  };

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  }, { passive: true });
  update();
}
