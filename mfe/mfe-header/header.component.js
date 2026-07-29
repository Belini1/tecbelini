import { registerMFE } from '@shared/shell';

export class MFEHeader extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <header class="main-header">
            <nav class="main-menu" aria-label="Navegação Principal">
                <div class="main-menu__wrapper">
                    <div class="main-menu__wrapper-inner">
                        <div class="main-menu__left">
                            <div class="main-menu__logo">
                                <a href="index.html"><img src="assets/images/resources/logo-1.png" alt="Belini Informática Logo"></a>
                            </div>
                        </div>
                        <div class="main-menu__main-menu-box">
                            <a href="#" class="mobile-nav__toggler" aria-label="Abrir menu de navegação móvel"><i class="fa fa-bars"></i></a>
                            <ul class="main-menu__list">
                                <li class="current">
                                    <a href="index.html">Início</a>
                                </li>
                                <li>
                                    <a href="#about">Sobre</a>
                                </li>
                                <li>
                                    <a href="#services">Serviços</a>
                                </li>
                                <li>
                                    <a href="docs.html">Documentação</a>
                                </li>
                                <li>
                                    <a href="icons.html">Ícones</a>
                                </li>
                                <li>
                                    <a href="#contact">Contato</a>
                                </li>
                            </ul>
                        </div>
                        <div class="main-menu__right">
                            <div class="main-menu__search-cart-call-box">
                                <div class="main-menu__search-cart-box">
                                    <div class="main-menu__call">
                                        <div class="main-menu__call-icon">
                                            <i class="fas fa-phone"></i>
                                        </div>
                                        <div class="main-menu__call-content">
                                            <p class="main-menu__call-sub-title">Ligue agora</p>
                                            <h5 class="main-menu__call-number">
                                                <a href="tel:+5575983582791">+55 (75)-98358-2791</a>
                                            </h5>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </header>
        <div class="stricky-header stricked-menu main-menu">
            <div class="sticky-header__content"></div>
        </div>
        `;
    }
}

registerMFE('mfe-header', MFEHeader);
