# ESBOÇO — mini-campanha jogável (4 páginas)

FPS estilo SUPERHOT todo desenhado à mão: cenário em lápis sobre papel,
você e suas armas em tinta preta, inimigos em rabisco vermelho.
**O tempo só anda quando você se mexe.**

🎮 **Jogue no navegador: https://locdown2311.github.io/esboco/**

## Como jogar
Abra o link acima (ou o `index.html` local) e clique pra travar o mouse.
Melhor no PC, com teclado e mouse.

- **WASD** anda · **mouse** mira · **clique** atira / soca
- **Botão direito ou Q** arremessa a arma (atordoa e faz o inimigo largar a dele)
- **E** pega arma/garrafa do chão · **espaço** pula · **R** recomeça a página
- **I** abre o tablet: **desenha tua arma** com o mouse e ela vira realidade
  na tua mão, com **um tiro só**. O formato manda: comprida = tiro rápido que
  perfura, alta = espalhada com vários projéteis, muita tinta = dano maior
  (vale contra o chefão). Depois de desenhar, tua tinta leva 15s de tempo de
  jogo pra secar antes do próximo desenho
- **F** (ou botão do meio) usa a **borracha**: apaga o inimigo na mira ou as
  balas vindo pra você. Começa cada página com 1 carga, tem 1 borracha
  pegável por página, máximo 3. Inimigo apagado não larga a arma
- 4 páginas em sequência: **o beco** (7 rabiscos), **o escritório** (8, com
  katana jogável na mesa), **o telhado** (9) e **a mão do desenhista**, o
  chefão na folha em branco. Limpar uma página vira pra próxima; limpar as
  4 fecha o caderno, com tempo e tentativas totais
- Um tiro mata você — e a borracha te apaga e redesenha no início da página.
  Arma sem munição se arremessa e pega outra. Teclas **1–4** trocam de página

## O que tem no protótipo
- Tempo ligado ao movimento + olhar + ação; parado, o mundo quase congela
- Balas vermelhas lentas com rastro tracejado e linha de mira telegrafada
- Inimigos: corredor, pistola, escopeta e katana, surgindo desenhados
- Katana do jogador corta inimigo e bala no ar; arremessada, mata
- Morte inimiga rasga em pedaços de papel vermelho; sua morte é apagada
- Linha fervendo nos contornos, grão de papel, arma na mão desenhada em 2D em perspectiva de FPS, com balanço ao olhar
- Inimigos com steering: flanqueiam sem visão, contornam cobertura, trocam
  de lado, avançam/recuam, desviam da sua mira, corredor/katana investem e
  atirador prevê seu movimento (precisão fecha com o tempo de mira)
- Chefão: a mão gigante desenha inimigos com a caneta vermelha, cospe tinta,
  varre a página com a borracha (pula pra escapar) e risca parede de tinta.
  14 de tinta de vida; acertar a ponta da caneta tira 2, borracha na mão
  cancela o ataque dela, e suprimentos caem da mão durante a luta
- **P** pausa (sensibilidade, volume, trocar de página), **M** mudo;
  configurações e recorde ficam salvos no navegador
- Polimento: hitmarker, tremida de câmera, câmera lenta breve ao matar,
  combo de rabiscos e nota da página (S/A/B/C)
- Som sintetizado: tiro, papel rasgando, borracha apagando

## Arquivos
- `index.html` — o jogo inteiro (Three.js via CDN, sem build)
- `CONCEITO.md` — conceito, direção de arte e caminho de desenvolvimento
- `conceitos/` — 4 imagens de conceito
- `testes/node-testes.js` — `node testes/node-testes.js` (50 testes de lógica)
