const menu = document.querySelector(".menu");
const nav = document.querySelector("#navegacao");
const closeMenu = () => menu.setAttribute("aria-expanded", "false");

menu.hidden = false;
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") === "false"));
});
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
document.querySelector(".header").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
  }
});
matchMedia("(max-width: 850px)").addEventListener("change", closeMenu);

document.querySelector(".skip").addEventListener("click", () => {
  closeMenu();
  document.querySelector("#inicio").focus({ preventScroll: true });
});

const viewer = document.querySelector("#foto");
const image = viewer.querySelector("img");
if (typeof viewer.showModal === "function") {
  document.querySelector("main").addEventListener("click", (event) => {
    const link = event.target.closest(".photo-link");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    image.alt = link.querySelector("img").alt;
    image.src = link.href;
    viewer.querySelector("h2").textContent = image.alt;
    viewer.querySelector(".asset-link").href = link.href;
    viewer.showModal();
  });
  viewer.addEventListener("close", () => image.removeAttribute("src"));
}

const form = document.querySelector("#briefing-form");
const review = document.querySelector("#revisao");
const message = document.querySelector("#mensagem");
const send = document.querySelector("#enviar");

function updateSend() {
  send.disabled = !message.value.trim();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const summary = fields.get("resumo").trim();
  const lines = [
    "Olá, Belini Informática! Gostaria de solicitar atendimento.",
    "",
    "Perfil: " + fields.get("perfil"),
    "Etapa ou urgência: " + fields.get("etapa"),
  ];
  if (summary) lines.push("Resumo: " + summary);
  message.value = lines.join("\n");
  review.hidden = false;
  updateSend();
  message.focus();
});
form.addEventListener("input", (event) => {
  if (event.target === message) updateSend();
  else review.hidden = true;
});
send.addEventListener("click", () => {
  const text = message.value.trim();
  if (text) window.open("https://wa.me/5575983582791?text=" + encodeURIComponent(text), "_blank", "noopener");
});

const header = document.querySelector(".header");
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 16);
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

if ("IntersectionObserver" in window && !motion.matches) {
  const elements = document.querySelectorAll(
    ".index, main h1, main h2, .hero p, .hero .actions, .manifesto > p, .remote, " +
    ".solution-grid article, .project, .case-grid article, .method li, " +
    ".company > div:last-child, .faq details, .briefing form, .contact > div"
  );
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("awaiting-reveal");
      observer.unobserve(entry.target);
    }
  }, { threshold: .08 });

  for (const element of elements) {
    if (element.getBoundingClientRect().top < innerHeight * .88) {
      element.classList.add("initial-reveal");
    } else {
      element.classList.add("awaiting-reveal");
      observer.observe(element);
    }
  }

  function showAnchorTarget() {
    const id = location.hash.slice(1);
    const target = id && document.getElementById(id);
    if (!target) return;
    for (const element of elements) {
      if (element === target || element.contains(target) || target.contains(element)) {
        element.classList.remove("awaiting-reveal");
        observer.unobserve(element);
      }
    }
  }

  window.addEventListener("hashchange", showAnchorTarget);
  motion.addEventListener("change", () => {
    if (!motion.matches) return;
    observer.disconnect();
    for (const element of elements) element.classList.remove("awaiting-reveal", "initial-reveal");
  });
  showAnchorTarget();
}
