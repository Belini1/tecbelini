import { registerMFE } from '@shared/shell';

export class MFEFooter extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <footer class="site-footer">
            <div class="site-footer-shape-1 float-bob-y"
                style="background-image: url(assets/images/shapes/site-footer-shape-1.png);"></div>
            <div class="site-footer__top">
                <div class="container">
                    <div class="row">
                        <div class="col-xl-4 col-lg-6 col-md-6 wow fadeInUp" data-wow-delay="100ms">
                            <div class="footer-widget__column footer-widget__about">
                                <div class="footer-widget__logo">
                                    <a href="index.html"><img src="assets/images/resources/footer-logo.png" alt="Belini Informática Logo"></a>
                                </div>
                                <div class="footer-widget__about-text-box">
                                    <p class="footer-widget__about-text">Se deu problema, vem pra Belini Informática, que a gente entende do assunto.</p>
                                </div>
                                <div class="footer-widget__social-box">
                                    <h4 class="footer-widget__social-title">Fique conectado</h4>
                                    <div class="site-footer__social">
                                        <a href="#" aria-label="Twitter"><i class="fab fa-twitter"></i></a>
                                        <a href="#" aria-label="Facebook"><i class="fab fa-facebook"></i></a>
                                        <a href="#" aria-label="Pinterest"><i class="fab fa-pinterest-p"></i></a>
                                        <a href="https://www.instagram.com/belini.info/" target="_blank" rel="noopener" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-xl-2 col-lg-6 col-md-6 wow fadeInUp" data-wow-delay="200ms">
                            <div class="footer-widget__column footer-widget__links">
                                <div class="footer-widget__title-box">
                                    <h3 class="footer-widget__title">Links rápidos</h3>
                                </div>
                                <ul class="footer-widget__Explore-list list-unstyled">
                                    <li><a href="index.html">Início</a></li>
                                    <li><a href="#about">Sobre</a></li>
                                    <li><a href="#services">Serviços</a></li>
                                    <li><a href="docs.html">Documentação</a></li>
                                    <li><a href="icons.html">Biblioteca de Ícones</a></li>
                                    <li><a href="#contact">Contato</a></li>
                                </ul>
                            </div>
                        </div>
                        <div class="col-xl-3 col-lg-6 col-md-6 wow fadeInUp" data-wow-delay="300ms">
                            <div class="footer-widget__column footer-widget__services">
                                <div class="footer-widget__title-box">
                                    <h3 class="footer-widget__title">Nossos serviços</h3>
                                </div>
                                <ul class="footer-widget__services-list list-unstyled">
                                    <li><a href="#services">REPARO DE NOTEBOOK</a></li>
                                    <li><a href="#services">REPARO DE PC GAMER</a></li>
                                    <li><a href="#services">REPARO EPSON ECOTANK</a></li>
                                </ul>
                            </div>
                        </div>
                        <div class="col-xl-3 col-lg-6 col-md-6 wow fadeInUp" data-wow-delay="400ms">
                            <div class="footer-widget__column footer-widget__Contact">
                                <div class="footer-widget__title-box">
                                    <h3 class="footer-widget__title">Contato</h3>
                                </div>
                                <ul class="footer-widget__Contact-list list-unstyled">
                                    <li>
                                        <div class="icon">
                                            <span class="fas fa-map"></span>
                                        </div>
                                        <div class="text">
                                            <p>Rua Emídio Ramos, nº641 <br> Ubaíra-BA, 45310-000</p>
                                        </div>
                                    </li>
                                    <li>
                                        <div class="icon">
                                            <span class="fas fa-headphones"></span>
                                        </div>
                                        <div class="text">
                                            <p>
                                                <a href="tel:+5575983582791">+55 (75)-98358-2791</a>
                                            </p>
                                        </div>
                                    </li>
                                    <li>
                                        <div class="icon">
                                            <span class="fas fa-envelope"></span>
                                        </div>
                                        <div class="text">
                                            <p>
                                                <a href="mailto:techbelini@gmail.com">techbelini@gmail.com</a>
                                            </p>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="site-footer__bottom">
                <div class="container">
                    <div class="site-footer__bottom-inner">
                        <p class="site-footer__bottom-text">© 2025-2026 Belini Informática. Todos os direitos reservados.</p>
                    </div>
                </div>
            </div>
        </footer>
        `;
    }
}

registerMFE('mfe-footer', MFEFooter);
