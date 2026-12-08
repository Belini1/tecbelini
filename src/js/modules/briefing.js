// Briefing: monta a mensagem para o WhatsApp, permite editar e abre a conversa.
const WHATSAPP = "https://wa.me/5575983582791";

export function initBriefing() {
  const form = document.querySelector("#briefing-form");
  const review = document.querySelector("#revisao");
  const message = document.querySelector("#mensagem");
  const send = document.querySelector("#enviar");

  const updateSend = () => {
    send.disabled = !message.value.trim();
  };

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
    if (text) window.open(WHATSAPP + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  });
}
