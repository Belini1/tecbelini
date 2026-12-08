// Abre as fotos do portfólio em um diálogo nativo (com fallback para link comum).
export function initLightbox() {
  const viewer = document.querySelector("#foto");
  if (typeof viewer.showModal !== "function") return;

  const image = viewer.querySelector("img");
  const title = viewer.querySelector("h2");
  const download = viewer.querySelector(".asset-link");

  document.querySelector("main").addEventListener("click", (event) => {
    const link = event.target.closest(".photo-link");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    image.alt = link.querySelector("img").alt;
    image.src = link.href;
    title.textContent = image.alt;
    download.href = link.href;
    viewer.showModal();
  });
  viewer.addEventListener("close", () => image.removeAttribute("src"));
}
