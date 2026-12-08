// Menu mobile: abre/fecha, fecha ao clicar em link, Esc e ao mudar o tamanho da tela.
export function initNav() {
  const menu = document.querySelector(".menu");
  const nav = document.querySelector("#navegacao");
  const header = document.querySelector(".header");
  const mobile = matchMedia("(max-width: 850px)");
  const close = () => menu.setAttribute("aria-expanded", "false");

  menu.hidden = false;
  menu.addEventListener("click", () => {
    menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") === "false"));
  });
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });
  header.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      close();
      menu.focus();
    }
  });
  mobile.addEventListener("change", close);
}
