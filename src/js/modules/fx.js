// Motor de efeitos das seções: títulos em máscara, letras do rodapé,
// revelação da galeria, colunas e fotos em parallax, inclinação dos cartões,
// passos do método e o nome da empresa que se enche de tinta.
const root = document.documentElement;
const clamp = (v) => Math.min(Math.max(v, 0), 1);

function splitWords(el) {
  const text = el.textContent.replace(/\s+/g, " ").trim();
  el.setAttribute("aria-label", text);
  el.textContent = "";
  text.split(" ").forEach((w, i, all) => {
    const mask = document.createElement("span");
    mask.className = "sw";
    mask.setAttribute("aria-hidden", "true");
    const inner = document.createElement("span");
    inner.className = "si";
    inner.style.setProperty("--i", i);
    inner.textContent = w;
    mask.append(inner);
    el.append(mask);
    if (i < all.length - 1) el.append(" ");
  });
}

// Letra por letra, mas cada palavra numa máscara própria (não quebra no meio).
function splitChars(el) {
  const text = el.textContent.replace(/\s+/g, " ").trim();
  el.setAttribute("aria-label", text);
  el.textContent = "";
  let i = 0;
  text.split(" ").forEach((word, w, all) => {
    const mask = document.createElement("span");
    mask.className = "cw";
    mask.setAttribute("aria-hidden", "true");
    for (const c of word) {
      const s = document.createElement("span");
      s.className = "ch";
      s.style.setProperty("--i", i++);
      s.textContent = c;
      mask.append(s);
    }
    el.append(mask);
    if (w < all.length - 1) el.append(" ");
  });
}

export function initFx() {
  const reduce = root.classList.contains("reduce");
  if (!reduce) {
    document.querySelectorAll("[data-split]").forEach(splitWords);
    document.querySelectorAll("[data-chars]").forEach(splitChars);
  }

  // Entrada única ao aparecer na tela.
  const targets = document.querySelectorAll("[data-split], [data-chars], .tile");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add("in"));
  }

  if (reduce) return;

  // ---------- Inclinação dos cartões (só mouse) ----------
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      if (!fine.matches || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.classList.add("is-tilting");
      el.style.transform = `perspective(900px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg) translateZ(0)`;
      el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
      setTimeout(() => el.classList.remove("is-tilting"), 450);
    });
  });

  // ---------- Efeitos presos à rolagem ----------
  const wide = matchMedia("(min-width: 901px)");
  const drift = document.querySelector(".drift");
  const cols = [...document.querySelectorAll("[data-drift]")];
  const photos = [...document.querySelectorAll("[data-parallax]")];
  const steps = [...document.querySelectorAll(".steps li")];
  const fill = document.querySelector("[data-fill]");

  const update = () => {
    const vh = window.innerHeight;

    if (drift && wide.matches) {
      const r = drift.getBoundingClientRect();
      if (r.bottom > -200 && r.top < vh + 200) {
        const c = r.top + r.height / 2 - vh / 2;
        cols.forEach((col) => {
          col.style.transform = `translate3d(0, ${(c * Number(col.dataset.drift)).toFixed(1)}px, 0)`;
        });
      }
    } else {
      cols.forEach((col) => { col.style.transform = ""; });
    }

    for (const img of photos) {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const c = r.top + r.height / 2 - vh / 2;
      img.style.translate = `0 ${(c * -Number(img.dataset.parallax)).toFixed(1)}px`;
    }

    for (const li of steps) li.classList.toggle("is-on", li.getBoundingClientRect().top < vh * 0.8);

    if (fill) {
      const r = fill.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        fill.style.setProperty("--fill", `${(clamp((vh * 0.92 - r.top) / (vh * 0.55)) * 100).toFixed(1)}%`);
      }
    }
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}
