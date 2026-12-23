# ESBOÇO — campanha jogável (7 páginas + folha infinita)

FPS estilo SUPERHOT todo desenhado à mão: cenário em lápis sobre papel,
você e suas armas em tinta preta, inimigos em rabisco vermelho.
**O tempo só anda quando você se mexe.**

🎮 **Jogue no navegador: https://locdown2311.github.io/esboco/**

## Como jogar
Abra o link acima (ou o `index.html` local) e clique pra travar o mouse.
No PC com teclado e mouse, ou no celular com joystick e botões de toque.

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
- Desenho também vira **espada** (vertical, 3 golpes), **escudo**
  (círculo fechado, bloqueia 2 balas), **bumerangue** (forma em V,
  arremessa e volta), **shuriken** (estrela, ricocheteia) ou **coração**
  (cruz, vida extra) ou **armadilha de tinta** (triângulo fechado, planta
  no chão e explode em quem pisar). Tinta vermelha: +1 de dano, recarga maior
- 7 páginas: **beco** (7), **escritório** (8, katana e lança-tinta),
  **telhado** (9, aviões de papel e vento), **metrô** (10, elite de chapéu),
  **cozinha** (10, inimigo de escudo e granada de borracha), **biblioteca**
  (11, tanque gigante e besta de lápis) e **a mão do desenhista**, o chefão
  que no fim desenha você. Entre páginas, escolha 1 de 3 presentes
  (upgrades da corrida). Limpar as 7 fecha o caderno com nota, precisão
  e splits — e libera o **novo jogo+**
- **Folha infinita** (tecla 8 ou pausa), **desafio do dia** (ondas com
  semente da data), **editor de arena** (desenha as paredes) e **treino
  de mira** de 60s, tudo na pausa/menu
- Um tiro mata você — e a borracha te apaga e redesenha no início da página,
  com o **fantasma** da tua tentativa anterior (e da tua melhor tentativa
  salva) correndo do teu lado. **Shift** dá dash, teclas **1–7** trocam de
  página, **H** esconde o HUD (modo foto) e a campanha salva sozinha:
  o menu tem **continuar** com teus upgrades

## O que tem no protótipo
- Tempo ligado ao movimento + olhar + ação; parado, o mundo quase congela
- Balas vermelhas lentas com rastro tracejado e linha de mira telegrafada
- Inimigos: corredor, pistola, escopeta, katana, elite, escudo, avião
  de papel, tanque, **borracha kamikaze** (pavio aceso: corre ou pula),
  **franco-atirador** (laser longo que quase não erra) e o seu clone;
  corredor pega arma largada no chão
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
  configurações e recorde ficam salvos no navegador. Acessibilidade na
  pausa: legendas de som, reduzir flashes, **reduzir movimento** (sem
  tremida de câmera, balanço nem contorno fervendo — liga sozinho se o
  sistema pede menos movimento), alto contraste, FOV, marcadores, **setas de ameaça fora da tela** (quem mira em você pelas costas ou bala vindo de fora do campo de visão ganha seta vermelha na borda apontando pra onde virar; só no telegrafo, dá pra desligar), **inverter eixo Y** (mouse, toque e controle), **assistência de mira** opcional (tiro preciso raspando num rabisco visível curva de leve pro peito dele; desligada por padrão) e **segurar o clique/gatilho atira repetido** (opcional, desligado por padrão; só armas de fogo, na cadência de cada uma — katana, soco e arma vazia nunca repetem)
- Polimento: hitmarker, tremida de câmera, câmera lenta breve ao matar,
  combo de rabiscos e nota da página (S/A/B/C)
- Som sintetizado + trilha procedural de piano e lápis; controles de
  toque completos no celular; menu de capa com páginas e recordes

## Arquivos
- `index.html` — o jogo inteiro (Three.js via CDN, sem build)
- `CONCEITO.md` — conceito, direção de arte e caminho de desenvolvimento
- `conceitos/` — 4 imagens de conceito
- `testes/node-testes.js` — `node testes/node-testes.js` (95 testes de lógica; `testes/simulacao.js` roda um bot pelas páginas)
