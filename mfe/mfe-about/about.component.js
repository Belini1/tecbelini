import { registerMFE } from '@shared/shell';

export class MFEAbout extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <!-- Seção de Experiência e Equipe -->
        <section class="experience-one" id="about">
            <div class="experience-one-shape-1 shapeMover"
                style="background-image: url(assets/images/shapes/experience-one-shape-1.png);"></div>
            <div class="container">
                <div class="section-title text-center">
                    <span class="section-title__tagline">Um pouco sobre nosso time</span>
                    <h2 class="section-title__title">Com mais de 3 anos no mercado, nossa loja se destaca por ter técnicos com mais de 10 anos de experiência.</h2>
                </div>
                <div class="row">
                    <div class="col-xl-4 col-lg-4 wow fadeInLeft" data-wow-delay="100ms">
                        <div class="experience-one__single">
                            <div class="experience-one__icon">
                                <span class="icon-service"></span>
                            </div>
                            <div class="experience-one__content">
                                <h3 class="experience-one__title"><a href="#services">Serviços de qualidade</a></h3>
                                <p class="experience-one__text">Serviços rápidos, para manter seu equipamento pronto pra qualquer serviço.</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-4 col-lg-4 wow fadeInUp" data-wow-delay="200ms">
                        <div class="experience-one__single">
                            <div class="experience-one__icon">
                                <span class="icon-management"></span>
                            </div>
                            <div class="experience-one__content">
                                <h3 class="experience-one__title"><a href="#about">Time eficiente</a></h3>
                                <p class="experience-one__text">Temos os profissionais capacitados e treinados para solucionar seu problema.</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-4 col-lg-4 wow fadeInRight" data-wow-delay="300ms">
                        <div class="experience-one__single">
                            <div class="experience-one__icon">
                                <span class="icon-headphones"></span>
                            </div>
                            <div class="experience-one__content">
                                <h3 class="experience-one__title"><a href="#contact">Suporte Especializado</a></h3>
                                <p class="experience-one__text">Suporte ideal independente do tamanho do seu negócio, entre em contato conosco.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Seção Sobre Nós -->
        <section class="about-one">
            <div class="about-one__bg float-bob-y"
                style="background-image: url(assets/images/backgrounds/about-one-bg-img-1.jpg);">
            </div>
            <div class="container">
                <div class="row">
                    <div class="col-xl-6 col-lg-6">
                        <div class="about-one__left">
                            <div class="about-one__img wow slideInLeft" data-wow-delay="100ms"
                                data-wow-duration="2500ms">
                                <img src="assets/images/resources/about-1-1.jpg" alt="Belini Informática">
                                <div class="about-one__our-goal">
                                    <p class="about-one__our-goal-sub-title">Nosso lema:</p>
                                    <h3 class="about-one__our-goal-title">"Nós vamos consertar, até conseguirmos."</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-6 col-lg-6">
                        <div class="about-one__right">
                            <div class="section-title text-left">
                                <span class="section-title__tagline">Introdução:</span>
                                <h2 class="section-title__title">Sua Solução em Tecnologia: Conserto, Manutenção e Venda de Eletrônicos!</h2>
                            </div>
                            <p class="about-one__right-text-1">Bem-vindo à Belini Informática! Sabemos o quanto seus aparelhos eletrônicos são importantes no dia a dia, seja para trabalho, estudo ou lazer. É por isso que estamos aqui para garantir que eles funcionem perfeitamente.</p>
                            <ul class="about-one__points list-unstyled">
                                <li>
                                    <div class="about-one__points-single">
                                        <div class="about-one__points-icon">
                                            <span class="icon-repair"></span>
                                        </div>
                                        <div class="about-one__points-text">
                                            <h3 class="about-one__points-title"><a href="#services">Reparos em impressoras Epson</a></h3>
                                            <p class="about-one__points-subtitle">Reparo especializado em linhas de tinta para impressoras Epson EcoTank.</p>
                                        </div>
                                    </div>
                                </li>
                                <li>
                                    <div class="about-one__points-single">
                                        <div class="about-one__points-icon">
                                            <span class="icon-phone"></span>
                                        </div>
                                        <div class="about-one__points-text">
                                            <h3 class="about-one__points-title"><a href="#services">Revenda de acessórios e periféricos</a></h3>
                                            <p class="about-one__points-subtitle">A maior variedade de produtos de informática da região você encontra aqui!</p>
                                        </div>
                                    </div>
                                </li>
                            </ul>
                            <a href="#contact" class="thm-btn">Entre em contato agora mesmo!</a>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Seção Por que Nos Escolher -->
        <section class="why-choose-one">
            <div class="container">
                <div class="section-title section-title--two text-center">
                    <span class="section-title__tagline">Por que nos escolher?</span>
                    <h2 class="section-title__title">Mão de obra especializada!</h2>
                    <p class="section-title__text">Para quem busca o melhor, nossa equipe oferece a mão de obra especializada que seu notebook, computador ou impressora merece.</p>
                </div>
                <div class="row">
                    <div class="col-xl-6 col-lg-6 wow fadeInUp" data-wow-delay="100ms">
                        <div class="why-choose-one__single">
                            <div class="why-choose-one__icon">
                                <span class="icon-award"></span>
                            </div>
                            <div class="why-choose-one__content">
                                <h3 class="why-choose-one__title"><a href="#services">Serviço Garantido</a></h3>
                                <p class="why-choose-one__text">Cada reparo que realizamos vem com uma garantia sólida sobre o serviço executado.</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-6 col-lg-6 wow fadeInUp" data-wow-delay="200ms">
                        <div class="why-choose-one__single">
                            <div class="why-choose-one__icon">
                                <span class="icon-customer-service"></span>
                            </div>
                            <div class="why-choose-one__content">
                                <h3 class="why-choose-one__title"><a href="#services">Serviço Personalizado</a></h3>
                                <p class="why-choose-one__text">Seja para sua empresa ou uso pessoal, oferecemos atendimento personalizado e a solução que você precisa.</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-6 col-lg-6 wow fadeInUp" data-wow-delay="300ms">
                        <div class="why-choose-one__single">
                            <div class="why-choose-one__icon">
                                <span class="icon-security"></span>
                            </div>
                            <div class="why-choose-one__content">
                                <h3 class="why-choose-one__title"><a href="#services">Segurança dos seus Dados</a></h3>
                                <p class="why-choose-one__text">Levamos a segurança das suas informações muito a sério com sigilo absoluto.</p>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-6 col-lg-6 wow fadeInUp" data-wow-delay="400ms">
                        <div class="why-choose-one__single">
                            <div class="why-choose-one__icon">
                                <span class="icon-computer-1"></span>
                            </div>
                            <div class="why-choose-one__content">
                                <h3 class="why-choose-one__title"><a href="#services">Sem sustos!</a></h3>
                                <p class="why-choose-one__text">Nossa meta é fazer com que seu equipamento pare de ser uma fonte de estresse.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        `;
    }
}

registerMFE('mfe-about', MFEAbout);
