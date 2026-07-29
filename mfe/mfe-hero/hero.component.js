import { registerMFE } from '@shared/shell';

export class MFEHero extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <section class="main-slider clearfix" aria-label="Destaques Belini Informática">
            <div class="swiper-container thm-swiper__slider" data-swiper-options='{"slidesPerView": 1, "loop": true,
                "effect": "fade",
                "pagination": {
                "el": "#main-slider-pagination",
                "type": "bullets",
                "clickable": true
                },
                "navigation": {
                "nextEl": "#main-slider__swiper-button-next",
                "prevEl": "#main-slider__swiper-button-prev"
                },
                "autoplay": {
                "delay": 5000
                }}'>
                <div class="swiper-wrapper">

                    <div class="swiper-slide">
                        <div class="image-layer"
                            style="background-image: url(assets/images/backgrounds/main-slider-1-1.jpg);"></div>
                        <div class="container">
                            <div class="row">
                                <div class="col-xl-12">
                                    <div class="main-slider__content">
                                        <h1 class="main-slider__title">Computador lento? <br> A gente resolve!</h1>
                                        <p class="main-slider__text">Deixe seu equipamento rápido e eficiente de novo com nossos serviços especializados</p>
                                        <div class="main-slider__btn-box">
                                            <a href="#about" class="thm-btn main-slider__btn">Saiba Mais</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="swiper-slide">
                        <div class="image-layer"
                            style="background-image: url(assets/images/backgrounds/main-slider-1-2.jpg);"></div>
                        <div class="container">
                            <div class="row">
                                <div class="col-xl-12">
                                    <div class="main-slider__content">
                                        <h2 class="main-slider__title">Seu PC em boas mãos: <br>onde você estiver</h2>
                                        <p class="main-slider__text">Manutenção de computadores com segurança, confiança e técnicos experientes.</p>
                                        <div class="main-slider__btn-box">
                                            <a href="#about" class="thm-btn main-slider__btn">Saiba Mais</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="swiper-slide">
                        <div class="image-layer"
                            style="background-image: url(assets/images/backgrounds/main-slider-1-3.jpg);"></div>
                        <div class="container">
                            <div class="row">
                                <div class="col-xl-12">
                                    <div class="main-slider__content">
                                        <h2 class="main-slider__title">Computador parou? Nós <br> Consertamos pra você</h2>
                                        <p class="main-slider__text">Cuidamos do seu computador para você se preocupar só com o que importa.</p>
                                        <div class="main-slider__btn-box">
                                            <a href="#about" class="thm-btn main-slider__btn">Saiba Mais</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <div class="main-slider__nav">
                    <div class="swiper-button-prev" id="main-slider__swiper-button-next" aria-label="Slide anterior">
                        <i class="icon-left-arrow"></i>
                    </div>
                    <div class="swiper-button-next" id="main-slider__swiper-button-prev" aria-label="Próximo slide">
                        <i class="icon-right-arrow"></i>
                    </div>
                </div>
            </div>
        </section>
        `;
    }
}

registerMFE('mfe-hero', MFEHero);
