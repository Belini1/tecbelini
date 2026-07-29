# 📘 Documentação Completa do Projeto - Belini Informática (Fixnix MFE)

Bem-vindo à documentação oficial do projeto **Belini Informática**. Este guia foi criado para explicar a arquitetura moderna do projeto em **Micro-Frontends (MFE)** e fornecer instruções passo a passo de como personalizar qualquer **texto, imagem, telefone, e-mail ou ícone** do site.

---

## 📐 1. Estrutura e Arquitetura do Projeto

O projeto adota uma arquitetura modular moderna dividida em **Host Shell**, **Micro-Frontends isolados (MFE)** e **Recursos Compartilhados**:

```
fixnix-package-files/
├── index.html                        # Página Principal (Host Shell que carrega todos os MFEs)
├── docs.html                         # Visualizador da Documentação no Navegador
├── icons.html                        # Visualizador da Biblioteca de Ícones
├── DOCUMENTACAO.md                   # Este arquivo de instruções
│
├── mfe/                              # Pasta dos Micro-Frontends (Componentes Modulares)
│   ├── mfe-header/                   # Topo, Logo, Menu e Telefone
│   │   └── header.component.js
│   ├── mfe-hero/                     # Carrossel Principal de Destaques (Banners)
│   │   └── hero.component.js
│   ├── mfe-about/                    # Seção "Sobre Nós", Lema e Diferenciais
│   │   └── about.component.js
│   ├── mfe-services/                 # Seção de Serviços e Perguntas Frequentes (FAQ)
│   │   └── services.component.js
│   ├── mfe-contact/                  # Formulário de Atendimento e API PHP Mailer
│   │   ├── contact.component.js
│   │   └── api/
│   │       └── sendemail.php
│   ├── mfe-footer/                   # Rodapé, Endereço e Links Sociais
│   │   └── footer.component.js
│   ├── mfe-docs/                     # Micro-App de Documentação do Tema
│   └── mfe-icons/                    # Micro-App da Biblioteca de Ícones
│
├── assets/                           # Imagens, Logos e Favicons do Site
│   ├── favicons/                     # Ícones da aba do navegador
│   └── images/                       # Imagens de fundo, serviços e recursos
│       ├── backgrounds/              # Fotos de fundo do slider hero e seções
│       ├── resources/                # Logos da empresa e fotos institucionais
│       ├── services/                 # Fotos dos cartões de serviço
│       └── shapes/                   # Detalhes gráficos e vetores de fundo
│
└── shared/                           # Recursos Compartilhados
    ├── css/                          # Estilos do tema (fixnix.css, fixnix-dark.css)
    ├── js/                           # Shell Core (shell-core.js) e lógica principal (fixnix.js)
    ├── vendors/                      # Bibliotecas de terceiros (Bootstrap, Swiper, FontAwesome)
    └── fonts/                        # Fontes de texto e ícones
```

---

## ✏️ 2. Guia de Edição: Como e Onde Alterar os Textos

Todos os textos do site estão organizados no componente MFE correspondente à seção em que aparecem.

### A. Alterar o Telefone e E-mail de Contato
O telefone e e-mail aparecem em três locais:

1. **No Topo (Header)**:
   - **Arquivo**: `mfe/mfe-header/header.component.js`
   - **Onde alterar**: Procure por `tel:+5575983582791` e pelo texto `+55 (75)-98358-2791`.

2. **No Rodapé (Footer)**:
   - **Arquivo**: `mfe/mfe-footer/footer.component.js`
   - **Onde alterar**: Procure pelas tags `<a href="tel:...">` e `<a href="mailto:...">`.

3. **No Menu Mobile**:
   - **Arquivo**: `index.html`
   - **Onde alterar**: Procure pela lista `<ul class="mobile-nav__contact">` (linhas 93 a 105).

---

### B. Alterar os Textos do Carrossel Principal (Hero Slider)
- **Arquivo**: `mfe/mfe-hero/hero.component.js`
- **Onde alterar**:
  - Slide 1: Altere os textos dentro de `<h1 class="main-slider__title">` e `<p class="main-slider__text">`.
  - Slide 2 e 3: Altere os textos dentro de `<h2 class="main-slider__title">` e `<p class="main-slider__text">`.

---

### C. Alterar a Seção "Sobre Nós" e Lema
- **Arquivo**: `mfe/mfe-about/about.component.js`
- **Onde alterar**:
  - **Lema**: Procure por `<h3 class="about-one__our-goal-title">` (Exemplo: *"Nós vamos consertar, até conseguirmos."*).
  - **Texto de Introdução**: Procure pelo parágrafo `<p class="about-one__right-text-1">`.
  - **Diferenciais**: Altere os textos das caixas em `<div class="why-choose-one__content">`.

---

### D. Alterar os Cards de Serviços e as Dúvidas Frequentes (FAQ)
- **Arquivo**: `mfe/mfe-services/services.component.js`
- **Onde alterar**:
  - **Títulos de Serviços**: Altere os textos das tags `<h3 class="services-one__title">` (REPARO DE NOTEBOOK, REPARO DE PC GAMER, REPARO EPSON ECOTANK).
  - **Descrição dos Serviços**: Altere o parágrafo `<p class="services-one__text">` logo abaixo de cada título.
  - **Perguntas do FAQ**: Na seção `<div class="accrodion-grp">`, altere os títulos `<h4>` (Perguntas) e os parágrafos `<p>` dentro de `<div class="inner">` (Respostas).

---

### E. Alterar o Endereço e Redes Sociais no Rodapé
- **Arquivo**: `mfe/mfe-footer/footer.component.js`
- **Onde alterar**:
  - **Endereço**: Procure por `Rua Emídio Ramos, nº641`.
  - **Instagram**: Procure por `https://www.instagram.com/belini.info/`.
  - **Texto de Direitos Autorais**: Altere o parágrafo em `<p class="site-footer__bottom-text">`.

---

## 🖼️ 3. Guia de Edição: Como e Onde Alterar as Imagens

Para trocar qualquer imagem do site, você tem **duas opções**:
1. **Substituir a imagem mantendo o mesmo nome de arquivo** na pasta `assets/images/`.
2. **Colocar uma nova imagem na pasta e alterar o caminho no arquivo JS do componente**.

### Tabela de Mapeamento de Imagens:

| Elemento do Site | Caminho do Arquivo de Imagem | Arquivo de Código Ondes Está Referenciada |
| :--- | :--- | :--- |
| **Logo Principal (Topo)** | `assets/images/resources/logo-1.png` | `mfe/mfe-header/header.component.js` |
| **Logo do Rodapé** | `assets/images/resources/footer-logo.png` | `mfe/mfe-footer/footer.component.js` |
| **Fundo do Slide 1** | `assets/images/backgrounds/main-slider-1-1.jpg` | `mfe/mfe-hero/hero.component.js` |
| **Fundo do Slide 2** | `assets/images/backgrounds/main-slider-1-2.jpg` | `mfe/mfe-hero/hero.component.js` |
| **Fundo do Slide 3** | `assets/images/backgrounds/main-slider-1-3.jpg` | `mfe/mfe-hero/hero.component.js` |
| **Foto da Seção Sobre Nós** | `assets/images/resources/about-1-1.jpg` | `mfe/mfe-about/about.component.js` |
| **Foto Serviço 1 (Notebook)** | `assets/images/services/services-1-1.jpg` | `mfe/mfe-services/services.component.js` |
| **Foto Serviço 2 (PC Gamer)** | `assets/images/services/services-1-2.jpg` | `mfe/mfe-services/services.component.js` |
| **Foto Serviço 3 (Epson)** | `assets/images/services/services-1-3.jpg` | `mfe/mfe-services/services.component.js` |
| **Favicon do Navegador (Aba)** | `assets/images/favicons/favicon-32x32.png` | `index.html` (na tag `<head>`) |

---

## 🎨 4. Guia de Edição: Como Alterar os Ícones

O projeto possui uma biblioteca de ícones vetoriais.

### A. Como visualizar os ícones disponíveis:
Abra o arquivo [`icons.html`](file:///c:/Users/RICARDO%20BELINI/Desktop/fixnix-package-files/icons.html) no navegador para ver a lista visual com os nomes de cada classe de ícone.

### B. Como trocar um ícone em um componente:
Nos arquivos `.component.js`, troque a classe da tag `<span>` ou `<i>`:

- **Exemplo de Ícone de Notebook**: `<span class="icon-laptop"></span>`
- **Exemplo de Ícone de Telefone**: `<span class="icon-phone"></span>`
- **Exemplo de Ícone de Chave de Reparo**: `<span class="icon-repair"></span>`
- **Exemplo de Ícone de Suporte**: `<span class="icon-headphones"></span>`

---

## ⚙️ 5. Como Executar e Testar o Projeto Localmente

1. **Abrir Direto no Navegador**:
   - Basta dar um duplo clique no arquivo [`index.html`](file:///c:/Users/RICARDO%20BELINI/Desktop/fixnix-package-files/index.html).

2. **Usando um Servidor Local (Recomendado para ES Modules e Import Maps)**:
   - Se estiver usando o **VS Code**, instale a extensão **Live Server** e clique em *"Go Live"*.
   - Ou via terminal na pasta do projeto:
     ```bash
     npx serve
     ```
   - Abra o endereço `http://localhost:3000` (ou a porta indicada no seu terminal).

---

## 💡 Dicas Importantes
- **Proporção das Imagens**: Ao trocar fotos de fundo ou de serviços, procure utilizar imagens com dimensões semelhantes às originais para manter o layout alinhado.
- **Cache do Navegador**: Ao substituir uma imagem mantendo o mesmo nome, atualize a página no navegador pressionando `Ctrl + F5` para limpar o cache visual.
