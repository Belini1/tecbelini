// Tutoriais em vídeo: o player do YouTube só carrega quando o bloco é aberto.
export function initTutorials() {
  document.querySelectorAll(".tutorial").forEach((tutorial) => {
    tutorial.addEventListener("toggle", () => {
      const player = tutorial.querySelector(".player");
      if (!tutorial.open) {
        player.replaceChildren();
        return;
      }
      const url = new URL("https://www.youtube-nocookie.com/embed/" + tutorial.dataset.video);
      url.searchParams.set("start", tutorial.dataset.start);

      const video = document.createElement("iframe");
      video.src = url;
      video.title = "Tutorial de instalação do " + tutorial.closest("article").querySelector("h4").textContent;
      video.allow = "accelerometer; encrypted-media; picture-in-picture; fullscreen";
      video.referrerPolicy = "strict-origin-when-cross-origin";
      video.allowFullscreen = true;
      player.replaceChildren(video);
    });
  });
}
