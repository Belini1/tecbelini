import { registerMFE } from '@shared/shell';

export class MFEServices extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <!-- Seção de Serviços -->
        <section class="services-one" id="services">
            <div class="services-one-shape-1 float-bob-x">
                <img src="assets/images/shapes/services-one-shape-1.png" alt="">
            </div>
            <div class="services-one-shape-2 float-bob-y">
                <img src="assets/images/shapes/services-one-shape-2.png" alt="">
            </div>
            <div class="container">
                <div class="section-title text-center">
                    <span class="section-title__tagline">O que oferecemos</span>
                    <h2 class="section-title__title">Nossos Serviços Especializados</h2>
                </div>
                <div class="row">
                    <div class="col-xl-4 col-lg-4 wow fadeInUp" data-wow-delay="100ms">
                        <div class="services-one__single">
                            <div class="services-one__img">
                                <img src="assets/images/services/services-1-1.jpg" alt="Reparo de Notebook">
                                <div class="services-one__icon">
                                    <span class="icon-laptop"></span>
                                </div>
                            </div>
                            <div class="services-one__content">
                                <h3 class="services-one__title"><a href="#contact">REPARO DE NOTEBOOK</a></h3>
                                <p class="services-one__text">Oferecemos um diagnóstico completo e serviços de reparo para diversos componentes do seu notebook.</p>
                                <div class="services-one__btn-box">
                                    <a href="#contact" class="thm-btn services-one__btn">Agende agora mesmo!</a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-4 col-lg-4 wow fadeInUp" data-wow-delay="200ms">
                        <div class="services-one__single">
                            <div class="services-one__img">
                                <img src="assets/images/services/services-1-2.jpg" alt="Reparo de PC Gamer">
                                <div class="services-one__icon">
                                    <span class="icon-phone"></span>
                                </div>
                            </div>
                            <div class="services-one__content">
                                <h3 class="services-one__title"><a href="#contact">REPARO DE PC GAMER</a></h3>
                                <p class="services-one__text">Traga seu PC Gamer para nós e volte a dominar seus jogos favoritos com a performance que você merece!</p>
                                <div class="services-one__btn-box">
                                    <a href="#contact" class="thm-btn services-one__btn">Agende agora mesmo!</a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-4 col-lg-4 wow fadeInUp" data-wow-delay="300ms">
                        <div class="services-one__single">
                            <div class="services-one__img">
                                <img src="assets/images/services/services-1-3.jpg" alt="Reparo Epson EcoTank">
                                <div class="services-one__icon">
                                    <span class="icon-tap"></span>
                                </div>
                            </div>
                            <div class="services-one__content">
                                <h3 class="services-one__title"><a href="#contact">REPARO EPSON ECOTANK</a></h3>
                                <p class="services-one__text">Impressora Epson com problemas? Fazemos o reparo eficiente para ela voltar a funcionar perfeitamente.</p>
                                <div class="services-one__btn-box">
                                    <a href="#contact" class="thm-btn services-one__btn">Agende agora mesmo!</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Seção de Perguntas Frequentes (FAQ) -->
        <section class="faq-one">
            <div class="faq-one-shape-1 shapeMover"
                style="background-image: url(assets/images/shapes/faq-one-shape.png);"></div>
            <div class="container">
                <div class="row">
                    <div class="col-xl-6 col-lg-6">
                        <div class="faq-one__left">
                            <div class="section-title text-left">
                                <span class="section-title__tagline">Tem uma pergunta?</span>
                                <h2 class="section-title__title">Dúvidas frequentes</h2>
                            </div>
                            <p class="faq-one__text-1">Entendemos que o universo da informática pode gerar muitas perguntas. Para te ajudar, reunimos as perguntas mais frequentes que recebemos em nossa loja.</p>
                            <p class="faq-one__text-2">Nossa equipe está pronta para oferecer as melhores soluções. Se sua dúvida não estiver aqui, não hesite em nos contatar!</p>
                            <div class="faq-one__btn-box">
                                <a href="#contact" class="thm-btn faq-one__btn">Faça suas perguntas aqui</a>
                            </div>
                        </div>
                    </div>
                    <div class="col-xl-6 col-lg-6">
                        <div class="faq-one__right">
                            <div class="accrodion-grp" data-grp-name="faq-one-accrodion">
                                <div class="accrodion active">
                                    <div class="accrodion-title">
                                        <h4>Meu computador está lento, o que pode ser?</h4>
                                    </div>
                                    <div class="accrodion-content">
                                        <div class="inner">
                                            <p>Pode ser acúmulo de arquivos temporários, vírus, pouco espaço em disco, ou hardware desatualizado. Oferecemos diagnóstico e otimização.</p>
                                        </div>
                                    </div>
                                </div>
                                <div class="accrodion">
                                    <div class="accrodion-title">
                                        <h4>Quanto tempo leva para consertar meu notebook/computador?</h4>
                                    </div>
                                    <div class="accrodion-content">
                                        <div class="inner">
                                            <p>Depende da complexidade do problema e da disponibilidade de peças. Um diagnóstico inicial costuma ser rápido.</p>
                                        </div>
                                    </div>
                                </div>
                                <div class="accrodion">
                                    <div class="accrodion-title">
                                        <h4>Minha impressora não está imprimindo/está com falhas, vocês consertam?</h4>
                                    </div>
                                    <div class="accrodion-content">
                                        <div class="inner">
                                            <p>Sim, realizamos manutenção e reparo em impressoras EcoTank, verificando problemas de drivers, cabeças de impressão ou hardware.</p>
                                        </div>
                                    </div>
                                </div>
                                <div class="accrodion">
                                    <div class="accrodion-title">
                                        <h4>Vocês fazem limpeza interna de computadores e notebooks? É importante?</h4>
                                    </div>
                                    <div class="accrodion-content">
                                        <div class="inner">
                                            <p>Sim! A poeira acumula e pode causar superaquecimento e lentidão. Recomendamos uma limpeza periódica.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        `;
    }
}

registerMFE('mfe-services', MFEServices);
