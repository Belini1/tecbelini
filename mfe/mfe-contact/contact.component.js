import { registerMFE } from '@shared/shell';

export class MFEContact extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <section class="contact-one" id="contact" style="padding: 100px 0;">
            <div class="container">
                <div class="section-title text-center">
                    <span class="section-title__tagline">Fale conosco</span>
                    <h2 class="section-title__title">Entre em contato para um orçamento rápido</h2>
                </div>
                <div class="row justify-content-center">
                    <div class="col-xl-8 col-lg-10">
                        <form action="mfe/mfe-contact/api/sendemail.php" class="comment-one__form contact-form-validated" novalidate="novalidate">
                            <div class="row">
                                <div class="col-xl-6 col-lg-6">
                                    <div class="comment-form__input-box">
                                        <input type="text" placeholder="Seu Nome" name="name" required aria-label="Seu Nome">
                                    </div>
                                </div>
                                <div class="col-xl-6 col-lg-6">
                                    <div class="comment-form__input-box">
                                        <input type="email" placeholder="Endereço de E-mail" name="email" required aria-label="E-mail">
                                    </div>
                                </div>
                                <div class="col-xl-6 col-lg-6">
                                    <div class="comment-form__input-box">
                                        <input type="text" placeholder="Telefone / WhatsApp" name="phone" aria-label="Telefone">
                                    </div>
                                </div>
                                <div class="col-xl-6 col-lg-6">
                                    <div class="comment-form__input-box">
                                        <input type="text" placeholder="Assunto / Equipamento" name="subject" aria-label="Assunto">
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-xl-12">
                                    <div class="comment-form__input-box text-message-box">
                                        <textarea name="message" placeholder="Descreva o problema do seu equipamento..." aria-label="Mensagem"></textarea>
                                    </div>
                                    <div class="comment-form__btn-box">
                                        <button type="submit" class="thm-btn comment-form__btn">Enviar Mensagem</button>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </section>
        `;
    }
}

registerMFE('mfe-contact', MFEContact);
