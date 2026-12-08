// Ponto de entrada do site. Cada módulo cuida de uma parte da página.
import { initHeader } from "./modules/header.js";
import { initNav } from "./modules/nav.js";
import { initLightbox } from "./modules/lightbox.js";
import { initBriefing } from "./modules/briefing.js";
import { initTutorials } from "./modules/tutorials.js";
import { initReveal } from "./modules/reveal.js";
import { initScrub } from "./modules/scrub.js";
import { initFx } from "./modules/fx.js";
import { initStory } from "./modules/story.js";
import { initSplash } from "./modules/splash.js";

initHeader();
initNav();
initLightbox();
initBriefing();
initTutorials();
initScrub();
initFx();
initReveal(); // marca .ready no <html>
// A cena 3D carrega por último; a abertura acompanha esse carregamento.
initSplash(initStory());
