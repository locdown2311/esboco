# ESBOÇO

FPS estilo SUPERHOT desenhado à mão. O tempo só anda quando você se mexe.

Versão atual: **0.24** (exibida no menu principal do jogo).

## 0.24 (correções de mecânica e gameplay — pacote mecânico)

Revisão mecânica dedicada depois do pacote visual (0.23.2, PR #30).
Cada item abaixo foi confirmado por leitura de código **e testado em
runtime** (navegador real e/ou harness Node). Suíte Node: **104/104**.

### Perigos que mediam a altura da CÂMERA (`jogador.pos.y`) como pés
`jogador.pos.y` é o olho (`~1,66 m` de pé, `~1,0 m` agachado); perigos
comparavam esse valor com limiares de chão, invertendo regras inteiras:
- **Poça ácida da pág. 13** (`pos.y < 0,18`): nunca acertava o jogador
  (código morto de perigo). Agora usa `pesJogador()` — jogador de pé na
  poça toma dano/morre (verificado em runtime: `estado = 'morto'`).
- **Caneta gigante da pág. 15** (`pos.y < 1,3`): **só matava quem agachava**
  e quem ficava de pé era imune! Agora usa `pesJogador() < .95` (pega de pé
  e agachado; pular por cima da ponta continua salvando).
- **Régua e Dedo da Mão (pág. 20)** (`pos.y < 1,5` e `< 1,6`): não atingiam
  quem estava de pé. Agora medem `pesJogador()` (régua `< 1,15`, dá pra
  pular; dedo `< .95` esmaga no chão).

### Torretas do Engenheiro vulneráveis como promete a dica do jogo
A dica oficial dizia *"quebra com tiro, melee ou borracha"*, mas:
- **Tiros comuns não tiravam vida**: o colisor sólido do caixote (0,95 m)
  ganhava a ordenação de impacto como `'parede'` (não-destrutível) e a
  bala morria antes do centro da torreta. Agora impacto nesse colisor
  vira hit de `tipo:'torreta'` no ponto de entrada (testado: `3 → 2` de
  vida).
- **Borracha (`F`) e granada de borracha não atingiam torretas**: a
  borracha agora mira torretas visíveis (ignorando o próprio colisor no
  `temVisaoExcluindo`) e as apaga via animação de esfregada; a granada
  desmonta torretas a `<3,4 m` também com `temVisaoExcluindo` (ambos
  verificados em runtime).
- **Multi-hit de perfuração/ricochete**: a mesma bala perfurante acertava
  a torreta várias vezes (teste anterior: vida `3 → 0` num tiro só).
  Corrigido com `b.acertou` e `b.ignoraColisor` no caixote perfurado —
  agora 1 tiro perfurante tira exatamente 1 ponto de vida.
- **Melee através de parede**: golpe em torreta exige linha livre curta.

### Tinta, borracha e munição
- **Lança-tinta (`tinta`) gastava 3 de munição por tiro** (o decremento
  padrão `a.municao--` mais `a.municao-2` no ramo dela): a receita de +8
  rendia só 2,67 tiros. Corrigido para **1 munição por disparo** (como as
  outras armas de fogo; testado `8 → 7`).
- **Exploit de tinta infinita com `borracha-rosa`**: os 10 de tinta eram
  ganhos no **início** da esfregada; ao cancelar cedo com reembolso de
  carga, a tinta ficava. Repetível até encher o tinteiro. Agora o bônus só
  paga em `concluiApagamento` de alvo real apagado (verificado: cancelar
  mantém tinta em `40` e devolve a carga `0 → 1`).
- **Borracha em balas cancelada deixava balas lentas para sempre de
  graça** (`b.vel` era multiplicado por amortecimento e não era
  restaurado no cancelamento). Velocidades originais são guardadas e
  restauradas quando o cancelamento devolve a carga.

### Grampos (`fixado`) com piso de tempo real
Grampos usavam só `dtg` (tempo de mundo): com o jogador parado
(`escalaTempo = 0,045`), um grampo de 2,3 s durava **~51 segundos reais**
e ainda **pausava o `atordoado`**, que só corria depois de soltar (stunlock
quase permanente gratuito). Agora usam `Math.max(dtg, dt*.6)` e também
deixam o `atordoado` correr — solta em poucos segundos reais (testado em
runtime e na suíte Node com ~5,6 s de relógio).

### Objetivos, chefes e progressão
- **Retomar do pause (correção verificada com clique/teclas reais no navegador)**:
  - O retomar pelo painel de pausa (`P` → botão `continuar`, que chama
    `fechaPausa(true)`) **já funcionava** (abre pausa congelando o mundo,
    clique retoma `estado = 'jogando'` e o jogador se move de novo).
  - Corrigidos dois furos no retomar pelo **`Esc`**:
    1. Com o painel de pausa aberto, apertar `Esc` não fazia nada (ficava
       preso em `pausado`). Agora `Escape` com `estado === 'pausado'` chama
       `fechaPausa(true)` e retoma a partida.
    2. Ao apertar `Esc` jogando (vai para a tela inicial com `menuRetomada =
       true`), se não houvesse save de campanha em página ≥ 2 — ou seja,
       **na página 1, no estande, no infinito ou em folhas extras** — o
       botão azul principal continuava escrito `'▶ jogar'` e o click
       chamava `novaCorrida()`, **reiniciando a corrida do zero e apagando
       a partida em andamento**. Agora esse botão mostra `'▶ continuar
       partida'` e usa o mesmo caminho de retomada (`entra()` com guarda
       `menuRetomada`), preservando posição e progresso.
- **Parede do V (V)**: nascia com as pontas (2,65 m de largura) atravessando
  móveis/paredes laterais porque só o centro era checado. Agora valida as
  pontas e o segmento completo contra colisores, e checa distância dos
  inimigos ao eixo inteiro da parede.
- **Dobra (T)**: teleportava mantendo a altura antiga (flutuava 2–3 m no
  ar se viesse de pulo/mezanino) e podia cair dentro do corpo de um
  inimigo. Agora assenta em `ALTURA_OLHOS + alturaSuperficie(destino)` e
  empurra inimigos a `<1,25 m` para fora do ponto de chegada.
- **Dash durante a contagem inicial**: os 3 gatilhos (teclado, toque e
  gamepad) não checavam `contagemAtiva()` — gastavam cooldown de 1,6 s e
  davam som sem sair do lugar (o `laco` zerava `dashTempo`). Adicionado
  `!contagemAtiva()`.
- **`proteger` pág. 6 (bar): atiradores nunca atiravam no tinteiro** — a
  mira no centro do tinteiro batia no próprio colisor cilíndrico dele em
  `temVisao`. Corrigido com `temVisaoExcluindo(..., e.tinteiroRefs.colisor)`
  (ramo de tiro a distância passa a funcionar, como na pág. 16).
- **Canais dos chefes de capítulo sem `setTimeout` de tempo real**:
  Revisora/Grafiteiro/Rival usavam `setTimeout` de parede (às vezes dois
  timers por canal!), que **dava dano no tinteiro com o jogo pausado**,
  durante CONGELA e mesmo com o chefe atordoado, e sobreviviam a restart.
  Substituídos por contagem em `dtg` dentro de `atualizaChefeNovo`: pausa
  e CONGELA congelam o canal, **atordoar cancela o canal na hora** (testado
  em runtime: HP do tinteiro `3 → 3` na pausa e no stun, `canal === 0`).
  Revisora também ganhou steering contínuo até o tinteiro (antes um
  impulso a cada 4,4 s que o lerp dissolvia).
- **TDZ `ReferenceError` (`pos`) no chefe pág. 20**: `escolheAtaque()`
  usava `pos` em `somTelegrafoEspecial('chefao-borracha', pos)` dentro do
  ramo `amassar` (`hp <= 3`) antes de `const pos = ...` declarado mais
  abaixo — lançava `ReferenceError` e abortava o restante do frame (bala,
  câmera e renderização) no clímax da luta. Declarado `pos` no topo
  (verificado em runtime: entra em `'amassarTelegrafo'` com `0` erros).
- **Boss Rush — retry da etapa Encadernador**: a condição em `reinicia`
  exigia `bossRushEtapa === 0` para `encadernadorRush` (etapa `4`), então
  morrer/reiniciar remontava a **página 19 inteira** (ondas completas + 7
  rabiscos). `voltaDaMorte` agora roteia Boss Rush por
  `iniciaBossRush(bossRushEtapa)` e a condição de `reinicia` usa
  `ETAPAS_BOSS_RUSH[bossRushEtapa].encadernador` (testado em runtime:
  volta só o Encadernador na etapa 4).
- **HUD e barra de `sobreviver` (págs. 5 e 13)**: a barra começava em
  **45% preenchida** (dividia por `e.def.tempo` em vez de `e.alvo`) e o
  contador mostrava `28s` ao lado do texto `"sobrevive ... por 50s"`.
  Barra agora começa em **0%** e o HUD exibe o tempo nominal restante
  (começa em `50s`/`45s` e conta para baixo, mantendo o ritmo de tempo de
  mundo do SUPERHOT).
- **Conquistas que não batiam com o texto**:
  - `'assinatura'` ("apaga a turma antes de a caneta terminar a assinatura")
    era **impossível de obter** (a chamada única dependia de `e.objetos`
    que nunca é preenchido). Agora é concedida ao vencer objetivo
    `assinatura` em `vence()`.
  - `'chefao'` ("apaga a mão do desenhista na página 20") só era dada na
    **página 25** (`faseAtual >= FASES.length`). Agora concedida quando
    `def.chefao` ou a página final.
  - `'notaS'` ("dentro do par S, sem morrer") ignorava mortes. A nota da
    página continua só por tempo (design mantido), mas a **conquista**
    agora exige `tentativas === 1` (sem morrer).
- **Clone da Mão e invocações**: spawns criados pela mão da página 20
  (clone e `'desenhando'`) passam a ter `invocado = true` (não inflam mais
  `mortes`/`ondas()`), e o recado do clone agora descreve o efeito real
  (apagar o clone tira 2 de tinta dela, em vez de prometer imunidade da mão
  que não existe).
- **Cruzada**: casa reservada imediatamente na coleta da letra (antes só no
  `onfinish` 620 ms depois — duas letras iguais rápidas preenchiam a mesma
  casa e travavam o preenchimento visual).

## 0.23.2 (polimento visual de interfaces e HUD)

## 0.23.2 (polimento visual de interfaces e HUD)

Pacote **somente visual/UI** sobre a 0.23.1 (revisão de telas que ainda
não tinham sido fotografadas com HUD e painéis de menu abertos):
- **Sobreposições no canto superior esquerdo eliminadas**:
  - No infinito frenético o chip da palavra guardada (`↑ PULA [Y]`) cobria
    a última linha do cartão de objetivo (`_topo` ficava preso no fallback
    `150px` quando o cartão ainda não tinha altura medida). Agora mede
    `getBoundingClientRect().bottom` real sempre que o cartão está visível.
  - Nova `sincronizaColunaTopo()` (8x/s, só escreve estilo quando muda, e
    chamada imediatamente dentro de `recado()`) empilha `#objetivo/#tempo`
    → `#palavra-chip` → `#anotacao` (tutorial) → `#recado` sem nunca
    sobrepor, com folga que cobre até o bounding box da rotação dos
    cartões (`rotate`). Antes o cartão de tutorial cobria o recado azul
    do céu ("papel molhado: escorregadio...") nas Folhas Arrancadas.
    Validado por teste automatizado em 5 cenários (fases 1, 2, 17,
    infinito frenético e folha 1) com palavra guardada, tutorial e recado
    simultâneos: **0 sobreposições e 0 erros de JS**.
- **Caderno de horas — barras de progresso dos contratos desalinhadas**:
  em "contratos mais perto" (e demais abas), o texto fluía antes da barra,
  então uma coluna com texto mais curto deixava a barra ~24px mais acima
  que a vizinha (confirmado por medição no DOM). Resolvido com CSS puro
  (`.horas-linha:has(.horas-barra)` com `position:relative` e a barra
  ancorada em `bottom` do cartão), preservando o fluxo natural do texto.
- **Placar do estande/treino/chefão/infinito**: agora aparece numa linha
  própria abaixo da barra de tinteiro (`display:block;white-space:nowrap`),
  sem quebrar `0` e `pts` e sem deixar `·` órfão no fim da linha.
- **Cartões do mapa de páginas**: `line-height` e margem do texto interno
  ajustados para títulos quebrados ("7. o estacionamento") não encostarem
  na descrição.

## 0.23.1

Lapidação **somente visual** sobre a 0.23 — sem mecânica, colisor ou
balanceamento novo:
- **Céu de folha de caderno**: nuvens em traço solto de lápis e hachura
  suave desenhadas em canvas, tintadas pela cor do capítulo e aplicadas
  em `scene.background` (sem geometria nem draw call extra; modo
  `página escura` continua com fundo liso).
- **Vignette de folha** somado ao `#papel` (grão existente) para
  enquadrar a cena, sem custo de GPU.
- **Luz do viewmodel mais volumétrica**: preenchimento azulado, recorte
  mais presente e luz de borda baixa, separando os braços facetados e
  as armas escuras do fundo.
- **Análise do POV real com HUD** (capturas com interface completa):
  - Pistola e revólver tinham a mão abaixo da borda inferior da tela
    (só os dedos apareciam e o braço ficava escondido); pose de ambas
    subida (`y: -0.22 → -0.175`, `x: 0.24 → 0.22`) e direção do
    antebraço para mãos com gatilho ajustada para o espaço local certo
    — agora a palma, os dedos e o punho aparecem inteiros.
  - Prompt `[E]` movido de `bottom: 25vh` (cobria o cano e a mão) para
    `bottom: 12.5vh` com fonte e largura menores.
  - HUD inferior com `white-space:nowrap` em cada ação (`[V] parede`,
    `[N] munição`, `[Z] traço`, `[B] coronhada`) para não quebrar nomes
    no meio de uma linha.
- **Rodada 2 do POV real (16 armas + telas)**:
  - Armas de cabo (`katana`, `marreta`, `taco`): o antebraço direito
    saía deitado para cima/trás porque na mão de cabo o `+Z` local é
    cima — o `saida` do `antebracoVm` passou a usar `Z` negativo
    (`V3(lado*.16,-.28,-.46)`), e o braço agora desce em diagonal pelo
    canto inferior direito em vez de parecer um bloco caído.
  - HUD inferior reescrito: cada ação é um `inline-block` que cabe
    inteiro na linha ou desce inteiro, sem `·` órfão no fim da linha;
    largura do HUD de 460px → 520px para os pares caberem juntos.
  - Cartão de tutorial/conquista (`#anotacao`) desceu para
    `top:max(124px,15.5vh)` — antes encostava no canto inferior do
    cartão de objetivo em 1280×800.
- **Rodada 3 (legibilidade de objetivo)**:
  - Marcador de objetivo (losango amarelo) era um ponto de ~10px que
    sumia no papel claro a 8–10m: raio base `0.085 → 0.11`, contorno
    grafite com `BackSide` (outline clássico) e escala máxima de longe
    `1 → 1.25`. Continua discreto e some de perto como antes.

## 0.23

Correção do relatório de teste exaustivo da 0.22, sobre a 0.22.1:
abertura/mobile sem empilhar cartão (prompt some enquanto o cartão
da página está aberto), planos coplanares separados em degraus
(z-fighting zerado nas 25 páginas + 5 Folhas), editor fecha ao
trocar de página/modo, flag de speedrun não vaza pra
desafio/semana/estande, mão sem dedos-bolinha (falanges facetadas
contínuas, sulcos entre dedos, indicador no gatilho), placa
"desafio melee" com texto cabendo na textura e bonecos do estande
pra dentro, fonte sem rede (pilha local), combo melee zera ao
trocar de arma e inimigo atordoado/arma de inimigo morto assentam
em tempo real mesmo com o jogador parado. HUD "[V] parede" uma vez
só já vinha corrigido na 0.22.1.

## 0.22.1 (PR corretivo da auditoria dos PRs #13–#24)

Empilhado sobre o PR #24 (`correcao-total-0.22`). Só corrige defeitos
encontrados na revisão cruzada — sem mecânica nova:
- **Assistência de mira (acessibilidade)** volta a funcionar no tiro real
  (`direcaoAssistida()` estava órfã desde a 0.14; testado no jogo real:
  desligada erra o alvo raspando, ligada acerta).
- **Convergência da bala no ponto real sob a mira** (inimigo sob a mira ou
  parede mais próxima, em vez de fixa num ponto cego a 30m) e **origem
  protegida contra paredes/quinas** (testa `segmentoColisor` entre o olho/
  corpo e a boca projetada; nunca nasce a 0,55m através de parede lateral).
- **`bocaLocal` mais precisa**: minigun usa a malha `canos` (não a ponta
  da carcaça), besta usa a calha real do virote (`y=0,042`), mediana do Y
  da ponta ignora mira alta, e `pontoPegada` respeita escala não uniforme
  (`arma.scale.x*1.55` da katana). Flash CSS reseta `left/top` no fallback.
- **Recuo de mira volta de verdade**: `pitch/yaw` somam o recuo acumulado
  e voltam elasticamente (antes só o viewmodel 3D voltava).
- **Minigun esquenta os canos certo**: `matCanos` lê `calorMinigun` (antes
  lia `superaquecimento` do lança-chamas). Dispersão usa `.55` só quando o
  tiro segurado realmente está ativo; lança-tintas recebe `fatorDispersao`.
- **Folhas Arrancadas coerentes com as próprias regras**: hospital volta a
  ter tinta infinita (como dizem `regra` e `nota`) e recusa armas — formas
  de ataque proibidas são bloqueadas em `confirmaDesenho()` **antes** de
  cobrar tinta; fliperama ("só melee") volta a aceitar só escudo desenhado
  (sem shuriken/bumerangue à distância) e também checa antes de cobrar;
  gráfica noturna recupera a regen de tinta que sustentava o "desenho
  obrigatório".
- **Melee**: `comboT` deixa de ser decrementado 2× por frame (janela volta
  a ser os 1,35s projetados). **Stun** não tem mais teto brusco de 1,5s que
  cortava granadas, tanque (2,1s) e palavras (2,2s) no 1º frame.
- **Estande**: pausar (P) congela o desafio melee de 30s, o timer de
  reposição da bancada e os respawns (timers do rack usam `dt`, não
  `performance.now()`).
- **Save**: `restauraSeCorrompido()` roda em `<script>` **antes** do script
  principal (evita `inicializaHoras()`/migração zerarem `esboco-horas` e
  `esboco-progresso` antes do restore); backup cobre também `esboco-migracao`
  e recordes diários `esboco-dia-*`.
- **HUD / pickups / movimento**: `[V] parede` aparece uma única vez no HUD
  e só é dado como ensinado após a página 2; pickups não somam o delta de
  altura em dobro, `encostado` apoia a base real do modelo no chão e arma
  arremessada usa o mesmo `FATOR_TAMANHO_ARMA` do pickup; sway respeita
  `config.reduzirMovimento`.
- **Suíte Node 95/95 passando (exit 0)**: o stub recebeu `Matrix4`,
  `Quaternion`, `Euler`, `localToWorld` e `project/unproject` matemáticos
  reais (antes eram stubs zerados que impediam montar o viewmodel e faziam
  o tiro testado cair sempre no fallback de quadril) e os testes passaram a
  aguardar o tempo real da esfregada da borracha, testar o infinito clássico
  no diretor certo e alinhar mira/posição.

## 0.22

Correção total, sem acrescentar nada novo: fiscalização jogando as 25
páginas + infinito + estande + treino no Chromium (auditoria interna
zerada nas 25; a página 15 tinha planos coplanares em y=0,028 —
folhas soltas levantadas), desenho conferido (escudo/shuriken/mina
formando, parede do V gastando tinta e o custo ficando gasto:
50 → 27 no QA) e suíte Node ressuscitada — stub de THREE/DOM
atualizado e expectativas alinhadas ao desenho atual (88/95; as 7
restantes são limites do stub de geometria/viewmodel, não do jogo).

## 0.21

Correções do playtest do Matheus (prints/vídeos): arma espalhada e de
inimigo morto não flutua mais — a queda assenta em tempo real (não
congela com o jogador parado) e o apoio ignora canto alto isolado sob a
pegada; HUD mais limpo (contagem 3-2-1 e cartão da página menores,
objetivo/HUD compactos); desenho vira realidade de verdade — hospital e
fliperama não apagam mais a forma recém-desenhada (shuriken/arma/espada
ficam na mão), sólido em tamanho de mão e escudo menor na tela; parede
do V gasta tinta e o custo fica gasto (sem refill por frame no hospital
nem regen rápida na gráfica; recado mostra o custo); inimigo
caído/deitado/atordoado levanta rápido (teto de atordoamento + piso de
tempo real) e reação levemente melhor em todas as situações.

## 0.20

Lapidação do que já existe, sem acrescentar nada novo: fiscalização
visual das páginas/modos, backup de save cobrindo também flipbook,
ja-jogou e ricochete-visto, e backup imediato ao fechar/trocar de aba
(pagehide). Proporção, braço facetado, melee, estande e bala da boca
do cano preservados.

## 0.19

Mega pacote do playtest do Matheus: katana com repertório de 5 golpes
(horizontal, diagonal, vertical, estocada e corte forte) e contorno limpo;
marreta, taco de sinuca e demais melee reformuladas com movimentos, combo
e posição próprios; rastro de tinta por golpe, hit-stop e som por golpe;
flash amarelo exatamente na boca real do cano em todas as armas; mão no
lugar certo (minigun nas alças, doze no pump); borracha escolar com
modelagem e esfregada melhores; estande sem textura sobreposta, alvos com
moldura/suporte, mais complexo (vigas, luminárias, prateleiras), bancada
que repõe a arma retirada, garrafa/granada infinitas no estande e desafio
melee de 30s com painel de dano/golpe.

## 0.18

- Braço melhorado igual ao esboço do Matheus (image-9e91fcb6): antebraço poligonal facetado grande em caneta azul com hachura/tons, dorso facetado legível, dedos grossos enrolando o cabo, polegar lateral, punho natural sem faixa branca/bolota; direita de baixo-direita, esquerda de baixo-esquerda, sem cruzar — pistola uma mão, SMG/doze/sniper duas mãos como no esboço, mesmo estilo nas 16.
- Armas maiores/perto com presença do esboço (pistola grande no quadrante inferior, SMG/doze/sniper corpo grande diagonal, não miniatura longe), proporção entre elas e centro livre mantidos; bala da boca do cano preservada.

## 0.17

- Proporção e braços naturais (prints do Matheus + esboços aprovados): escala proporcional real das 16 armas (pistola pequena, revólver maior, SMG média, escopeta/franco longos, besta média-larga, minigun pesada abaixo do centro, katana/marreta/taco com comprimento de verdade — katana com lâmina diagonal legível e duas mãos espaçadas), mesmo fator de tamanho na mão, no chão e na prateleira/folha de armas.
- Braços sem cruzar e sem cotovelo quebrando: cotovelos fora da tela, direita vindo de baixo-direita no cabo/gatilho, esquerda à frente no guarda-mão/pump vindo de baixo-esquerda; segmento ombro→cotovelo não desenha com arma na mão.
- Braços/mãos poligonais facetados pintados de caneta azul como a primeira folha de esboço aprovada (pistola, SMG, escopeta e franco): superfícies planas facetadas, hachura e tons de azul, volume poligonal legível, sem cilindro liso. Bala da boca do cano (0.15) preservada.

## 0.15

- Correção grave (print do Matheus): a bala parecia vir de trás da arma porque nascia num ponto fixo a 0,4 m do jogador, não na ponta do modelo. Agora a boca do cano é medida da malha real de cada uma das 16 armas Meshy (ponta +Z na linha do cano; besta na calha do virote, grampos na saída), projetada da tela do viewmodel pro mundo pelo mesmo raio da câmera: projétil, trilha, flash, fumaça e cápsula nascem na ponta da arma em tela, com recuo/sway do frame, convergindo pro centro da cruz. Lança-tintas idem. Sem mecânica nova, sem remover elemento.

## 0.14

- Pegada igual à prancha de referência aprovada pelo Matheus: socket no centro da palma como pivô, arma menor/mais longe e alinhada com a mira (ry reduzido, sem desvio lateral), palma em contato, dedos firmes legíveis sem bolota, polegar envolvendo, indicador no gatilho, eixo antebraço-cano reto.
- Eficácia: bala nasce na boca do cano e converge pro centro da cruz; mirar/parado fecha a dispersão e andar abre; recuo recupera no ritmo de cada arma voltando ao mesmo ponto; saque/troca mais rápidos; recarga sem cobrir a mira. Sem mecânica nova, sem remover elemento.

## 0.13

- Lapidação empilhada sobre o PR #13 (0.11 arma na mão), sem conteúdo nem mecânica nova e sem remover elemento: reaplica o conteúdo dos PRs #9 (0.8 mãos/HUD/cenário limpo) e #10 (0.9 apresentação/polimento) sobre a base atual (Meshy 0.10 + geradores da página 17 + arma na mão 0.11), com verificação de conflito registrada no PR.
- Da 0.8: papelzinho baixo e largo no topo central para tutorial/conquista, parede no `V` ensinada na página 2 e sempre visível no HUD depois de ensinada, braços com volume sem tubo fino nem bolota, dedos enrolando por fora do cabo, mão esquerda trabalhando na recarga, corpo ao olhar pra baixo sem volume lateral, junta de inimigo sem bolota, pickup assentado sobre a superfície mais alta sob a pegada, sombra de contato mais presente, teto de partículas anti-poluição e folhas soltas raras. A única âncora da 0.8 que não reaplicou foi a da palma antiga, já superada pela mão refeita da 0.11.
- Da 0.9: menu vitrine em caderno vivo, carregamento com página sendo desenhada e dica, virada de página entre menu/tutorial/fases, modo daltônico das três canetas, save com cópia de segurança e restauração se corromper (na 0.13 o backup cobre todas as chaves de progresso reais), medição honesta de FPS embutida.
- Áudio: ducking curto da trilha no tiro do jogador somado ao compressor/limiter do master e ao ducking por tensão que já existiam. Balanceamento sem número chutado: sem dado real de playtest nesta rodada, nenhum valor de balanceamento foi alterado.

## 0.11

- Pacote "arma na mão de verdade" sobre a main pós-PR #12: âncora de pegada refeita nas 16 armas Meshy (arma menor, mais longe, eixo alinhado à mira), mão azul de caneta com volume e cinco dedos grossos enrolando no cabo, polegar no lado certo, mão de apoio onde a arma pede e indicador no gatilho apertando com o tiro e soltando na recarga.
- Posição/escala por arma sem cobrir metade da tela; balanço pelo passo, sway com atraso ao virar o olhar e mirar deslizando a arma para o centro.
- Recuo com assinatura por arma (pistola sobe, escopeta/franco empurram forte, SMG/minigun tremem) com a mão acompanhando; sacar/trocar/recarregar com a mão de apoio trabalhando.

## 0.10

- Modelos 3D das armas refeitos no Meshy em estilo low-poly (Smart Topology, ~2,4k–7,3k triângulos por modelo), com paleta focada em preto, branco e azul cobalto. São 16 armas/objetos refeitos: pistola, revólver, escopeta, submetralhadora, besta, franco (sniper), minigun, marreta, katana, taco de sinuca, grampeador, tinta, lança-chamas, garrafa, granada e tinteiro. A arma `desenhada` (extrudada do traço do jogador) e a `borracha` seguem procedurais, assim como o cenário e as mãos.
- Mesmo modelo na mão do jogador, no chão/prateleira, na mão dos inimigos e na folha de armas (agora com os 16 itens). Carregamento síncrono via dados embutidos em `assets/meshy-dados.js` (funciona em `http://` e `file://`, sem `fetch`/CORS), com fallback procedural automático caso o arquivo de dados não esteja presente.
- Efeitos preservados nos novos modelos: corda animada e virote da besta na linha da 0.7, giro dos canos e aquecimento só do material dos canos na minigun, pegadas das mãos e dedo do gatilho ajustados em cada arma.
- Perks de presente da página: perks que não acumulam deixam de ser oferecidos repetidamente quando já foram escolhidos/adquiridos na mesma run (ex.: ricochete repetido), ampliando a variedade real das opções.
- Página 17 ("o arquivo morto") com geradores inacessíveis corrigida: as pilhas de papel `(-7.3,-6.9)` e `(7.3,6.9)` nasciam quase dentro dos geradores 1 e 3 (sobrepondo o colisor sólido deles) e os pickups de revólver/tinteiro a 1,4m roubavam a tecla E (a ação de pegar item tinha prioridade sobre ativar o gerador). Agora: pilhas afastadas, guarda genérica na criação de objetivos `ativar` (reposiciona props/pickups que nascem sobre um gerador), e o `E` prioriza ativar um gerador de objetivo pendente que você está olhando (a até 2,4m), com prompt consistente.

## 0.7

- Besta de lápis refeita: corda animada de verdade (avança no disparo, mão esquerda puxa de volta até travar com som de tensão e clique), virote de tinta some ao atirar e volta na recarga, e o impacto finca a flecha de tinta onde pegou — nunca nasce outra besta pegável (era isso que empilhava bestas no estande). No estande, trocar de arma devolve a atual pra prateleira em vez de largar no chão.
- Pegada da besta e da katana refeitas (mesmo modelo do chão/prateleira), braços proporcionais sem tubo azul gigante, FOV do viewmodel revisado e corpo/pernas corretos ao olhar pra baixo. Katana com guarda viva e arco de corte legível.

## 0.6

- HUD honesto com o tutorial: o atalho `desenhar [I]` só aparece a partir da página 3, ou quando o tutorial é pulado/concluído (antes o HUD prometia uma mecânica ainda não ensinada).
- Retomada sem reinício: ao sair do pointer lock (Esc), o menu inicial é mantido como antes, mas o botão azul "continuar: página X" (e o clique no fundo) retoma a partida em andamento em vez de recarregar a página a partir do save; se o navegador recusar o lock por cooldown, a mira por borda entra e o lock é re-tentado, e Escape volta a abrir o menu.
- Menu sem instrução duplicada: removida a frase "— clique pra continuar —" do rodapé da tela inicial, deixando apenas o botão azul "continuar: página X" como ação de retomada.

## Fluxo de versões

- Este repositório é o oficial do ESBOÇO.
- Cada versão nova, do Igor ou do Matheus, entra por branch + pull request.
- O PR é aprovado ou não para verificar conflitos antes de ir para a `main`.
- A cada versão nova, o número exibido no menu incrementa: 0.5, 0.6, 0.7...
- O jogo é um arquivo único: `index.html` (Three.js embutido). **A partir da 0.10**, `index.html` usa também o `assets/meshy-dados.js` (modelos low-poly do Meshy embutidos, para funcionar em `http://` e `file://`); leve a pasta `assets/` junto. Se o arquivo não existir, o jogo cai automaticamente nos modelos procedurais antigos.
- Para editar o jogo mais rápido, consulte o [mapeamento.md](mapeamento.md): mapa de funções/linhas do `index.html`, sistema de armas 3D, perks, saves (`localStorage`) e dicas de debug.
