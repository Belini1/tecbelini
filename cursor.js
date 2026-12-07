const pointerPreference = matchMedia(
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
);
const pointerEffect = document.createElement("span");
pointerEffect.className = "pointer-effect";
pointerEffect.setAttribute("aria-hidden", "true");
document.body.append(pointerEffect);

let frame = 0;
let pointerPosition;

document.addEventListener("pointermove", (event) => {
  if (!pointerPreference.matches || event.pointerType !== "mouse") return;
  pointerPosition = event;
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    pointerEffect.style.transform =
      `translate3d(${pointerPosition.clientX}px, ${pointerPosition.clientY}px, 0) translate(-50%, -50%)`;
    pointerEffect.classList.add("visible");
    pointerEffect.classList.toggle("active", Boolean(
      pointerPosition.target.closest("a, button, summary")
    ));
  });
}, { passive: true });

function hidePointerEffect() {
  cancelAnimationFrame(frame);
  frame = 0;
  pointerEffect.classList.remove("visible");
}

document.documentElement.addEventListener("pointerleave", hidePointerEffect);
window.addEventListener("blur", hidePointerEffect);
pointerPreference.addEventListener("change", hidePointerEffect);
