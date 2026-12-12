# DESIGN.md — Belini Informática

Leia antes de criar ou alterar qualquer parte da interface.

## Direção (decidida pelo dono, dez/2026)

**Experiência que surpreende.** O site abre com uma cena 3D em tempo real
(placa de circuito com pulsos de luz) e a rolagem conduz a câmera pelos serviços,
no nível do Costa Mares Experience. Duas versões anteriores foram reprovadas:
- escura "de template" (mosaico de cartões, brilhos, faixa rolante): "cara de IA";
- clara editorial sem 3D: "site de prefeitura".

## Estrutura

0. Abertura ("boot" da placa): trilhas se desenham, pulsos correm até o chip, BELINI
   acende como neon, a barra segue o carregamento real do 3D; a saída mergulha no chip
   enquanto a câmera 3D desce em espiral. Uma vez por sessão (`?splash` força), entre
   2,4 s e 6 s, pulável com clique/tecla/rolagem, nunca com movimento reduzido.
1. Roteiro 3D preso na tela (abertura + 4 serviços), trilho de etapas à direita.
2. Acesso remoto (utilidade).
3. Manifesto com palavras que acendem com a leitura.
4. Galeria: foto de destaque + mosaico em 3 colunas que deslizam em velocidades
   diferentes; cada foto abre como cortina e desliza dentro do quadro (1 coluna no celular).
5. Parte clara: método (números de contorno que se preenchem), empresa (nome gigante
   que se enche de tinta com a rolagem), dúvidas (abertura suave), briefing (luz na borda).
   Títulos das seções sobem de uma máscara, palavra por palavra.
6. Rodapé escuro com o WhatsApp gigante, que sobe letra por letra e ondula no hover.

## Cor e tipo

- Escuro quente (`--bg`) com o vermelho da marca como **luz** (pulsos, chip) e em ações.
- Parte clara cor de papel para as informações práticas.
- Archivo variável: títulos com `font-stretch` 112%, peso 800.
- Nunca: brilhos radiais decorativos, grade de linhas de fundo, selo com ponto pulsando,
  rótulos monoespaçados numerados, mosaico de cartões com ícones.

## Movimento

- O espetáculo é da cena 3D e da rolagem; a interface segue Emil Kowalski:
  ease-out forte, uma entrada por bloco, cascata curta e não uniforme,
  `scale(0.97)` no `:active`, sem cursor personalizado.
- Realismo por código (sem Blender): máscara com clearcoat, relevo das trilhas por normal map
  gerado, pads em ouro, componentes detalhados, sombras, GTAO, foco macro (Bokeh), grão, AgX.
- GTAO e Bokeh só em telas ≥ 900 px com mouse; resolução adaptativa mantém ~60 fps.
- A cena só renderiza quando está na tela e a aba está visível.
- Movimento reduzido: um quadro estático da cena, sem prender a rolagem, só opacidade.
- Sem WebGL: foto real da bancada como fundo da abertura.
