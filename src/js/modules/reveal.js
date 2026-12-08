// Revela cada bloco [data-reveal] uma vez, quando entra na tela.
// As regras de tempo e movimento ficam no CSS (src/css/motion.css).
export function initReveal() {
  const root = document.documentElement;
  const blocks = document.querySelectorAll("[data-reveal]");

  if (!("IntersectionObserver" in window)) {
    blocks.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    blocks.forEach((el) => io.observe(el));
  }

  root.classList.add("ready");
}
