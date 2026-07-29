/**
 * FixNix / Belini Informática - Modern Micro Frontend Shell Core (ES Module)
 * Utiliza EventTarget nativo para barramento de eventos e IntersectionObserver para Lazy Loading.
 */

export class MicroFrontendBus extends EventTarget {
    emit(eventName, detail = {}) {
        this.dispatchEvent(new CustomEvent(eventName, { detail }));
    }
    
    on(eventName, callback) {
        this.addEventListener(eventName, (e) => callback(e.detail));
    }
}

export const mfeBus = new MicroFrontendBus();

/**
 * Registrador de Componentes de Micro Frontend
 */
export function registerMFE(tagName, componentClass) {
    if (!customElements.get(tagName)) {
        customElements.define(tagName, componentClass);
    }
}

/**
 * Carregador Dinâmico de Micro Frontends com Lazy Loading via IntersectionObserver
 */
export function initLazyMFELoader() {
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const mfeModule = target.getAttribute('data-mfe-src');
                if (mfeModule) {
                    import(mfeModule).then(() => {
                        target.removeAttribute('data-mfe-src');
                    }).catch(err => console.error(`Erro ao carregar MFE ${mfeModule}:`, err));
                }
                obs.unobserve(target);
            }
        });
    }, { rootMargin: '200px' });

    document.querySelectorAll('[data-mfe-src]').forEach(el => observer.observe(el));
}

// Inicializa no carregamento do DOM
if (typeof window !== 'undefined') {
    window.mfeBus = mfeBus;
    window.registerMFE = registerMFE;
}
