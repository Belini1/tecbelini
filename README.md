# Belini Informática — site

Site estático de página única com cena 3D (Three.js). Sem build: sirva a pasta
com qualquer servidor estático (ex.: `python3 -m http.server`) ou publique na Vercel.
Abrir o `index.html` direto do disco não funciona, porque os módulos ES exigem um servidor.

Antes de mudar a interface, leia [DESIGN.md](DESIGN.md).

## Estrutura

```
index.html                 Marcação e importmap do Three.js
DESIGN.md                  Direção visual e regras de movimento
assets/portfolio/          Fotos dos atendimentos
assets/hdri/               HDRI CC0 (Poly Haven) para os reflexos dos metais
vendor/three/              Three.js r170 (MIT) e os addons usados
src/css/                   tokens, base, layout, components, motion, fx, splash
src/js/main.js             Ponto de entrada
src/js/scene/board.js      Cena 3D: placa, componentes, pulsos e câmera
src/js/modules/
  story.js                 Liga a rolagem às etapas e à câmera
  fx.js                    Títulos em máscara, mosaico em parallax, cartões 3D, método, nome com tinta, rodapé
  splash.js                Abertura ligada ao carregamento do 3D
  scrub.js                 Palavras do manifesto e linha do método
  reveal.js                Revela blocos ao rolar
  header.js, nav.js        Cabeçalho e menu mobile
  lightbox.js              Fotos ampliadas
  briefing.js              Mensagem para o WhatsApp
  tutorials.js             Vídeos de acesso remoto
```

## Créditos

- three.js r170 — MIT, © 2010-2024 three.js authors (aviso mantido nos arquivos).
- HDRI "Spiaggia di Mondello", Andreas Mischok / Poly Haven — CC0 (ver `assets/hdri/CREDITOS.txt`).
