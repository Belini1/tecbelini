// Abertura: a barra acompanha o carregamento real da cena 3D.
// Fica no mínimo o tempo da sequência visual e no máximo MAX (nunca prende a pessoa).
// Clique, toque, tecla ou rolagem pulam direto para a saída.
const MIN = 2400;
const MAX = 6000;
const LEAVE = 1000;

export function initSplash(storyReady) {
  const root = document.documentElement;
  const el = document.querySelector(".splash");
  if (!el || !root.classList.contains("splashing")) {
    el?.remove();
    return;
  }
  try { sessionStorage.setItem("belini-splash", "1"); } catch {}

  const bar = el.querySelector(".splash-bar span");
  const status = el.querySelector(".splash-status");
  const t0 = performance.now();
  let target = 0.08;
  let shown = 0;
  let loaded = false;
  let leaving = false;
  let board = null;

  const say = (text) => { if (status.textContent !== text) status.textContent = text; };
  const steps = [
    [500, 0.3, "Desenhando as trilhas…"],
    [1100, 0.5, "Ligando o processador…"],
    [1700, 0.68, "Carregando a placa 3D…"],
  ];
  steps.forEach(([at, v, text]) => setTimeout(() => {
    if (leaving || loaded) return;
    target = Math.max(target, v);
    say(text);
  }, at));

  storyReady
    .then((b) => { board = b; })
    .catch(() => {})
    .finally(() => { loaded = true; target = 1; say("Sistema pronto."); });

  const leave = () => {
    if (leaving) return;
    leaving = true;
    target = 1;
    bar.style.transform = "scaleX(1)";
    el.classList.add("is-leaving");
    // A cena 3D desce em espiral enquanto mergulhamos no chip.
    board?.playIntro?.();
    setTimeout(() => {
      root.classList.remove("splashing");
      el.remove();
    }, LEAVE);
  };

  const tick = (now) => {
    if (leaving) return;
    const elapsed = now - t0;
    // sem notícias do 3D, a barra continua andando devagar até 90%
    if (!loaded) target = Math.max(target, Math.min(0.9, elapsed / 5200));
    shown += (target - shown) * 0.09;
    bar.style.transform = `scaleX(${shown.toFixed(4)})`;
    if ((loaded && shown > 0.985 && elapsed > MIN) || elapsed > MAX) {
      setTimeout(leave, 180);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const skip = () => leave();
  el.addEventListener("pointerdown", skip, { once: true });
  window.addEventListener("keydown", skip, { once: true });
  window.addEventListener("wheel", skip, { once: true, passive: true });
  window.addEventListener("touchmove", skip, { once: true, passive: true });
}
