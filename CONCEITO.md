# ESBOÇO — conceito (22/12/2026)

FPS estilo SUPERHOT (o tempo só anda quando você se mexe), mas tudo
desenhado à mão numa folha de papel: cenário em lápis preto/cinza,
jogador e armas em tinta preta, inimigos em rabisco de tinta vermelha.
Vermelho é a única cor do jogo.

## Nomes possíveis
- **ESBOÇO** (favorito: curto, diz tudo)
- RABISCO / TINTA VERMELHA / LINHA VERMELHA / NÃO APAGA / PAPEL & TINTA

## Regra de cor (leitura instantânea, igual ao SUPERHOT)
- Branco/cinza = cenário, papel, não interage
- Preto = você, suas armas, objetos que dá pra pegar/arremessar
- Vermelho = perigo: inimigos e balas deles

## O diferencial (pra não ser só um clone)
Você é um desenho vivo dentro de um caderno, e alguém está tentando
te apagar.
- Cada fase é uma **página**: começa virando a folha, termina com a
  página sendo arrancada/amassada.
- Morrer = ser **apagado** (borracha passa na tela) e redesenhado no
  início da página — respawn instantâneo.
- **Borracha** como recurso raro: apaga uma bala ou um inimigo da
  página. É o "poder" que o SUPERHOT não tem.
- Chefão final: a **mão do desenhista** com borracha e caneta
  vermelha desenhando inimigos na sua frente.
- Textos do jogo escritos à mão na margem da folha, como anotação.

## Mecânicas (base SUPERHOT)
- Tempo escala com seu movimento + olhar; parado = quase congelado.
- Balas inimigas lentas e visíveis, com rastro tracejado de lápis.
- Armas com pouca munição: atirou, acabou, arremessa e pega outra.
- Soco, arremesso de objetos (garrafa, cadeira, cinzeiro), katana
  corta bala no ar.
- 1 tiro mata você e mata eles. Fase curta (30–60 s), restart instantâneo.
- Replay no fim da fase em velocidade normal, como um flipbook.

## Inimigos (todos rabisco vermelho)
1. Corredor desarmado (vem pra cima, soco)
2. Pistola
3. Escopeta (perto = morte)
4. Katana (rápido, desvia de tiro parado)
5. (depois) Rifle de longe, grandão de borracha que apaga cobertura

## Armas/objetos (tinta preta)
Pistola, escopeta, katana, garrafa, cadeira, tijolo, cinzeiro.
Tudo que é preto dá pra pegar.

## Cenários (arenas simples, 1 página cada)
Beco, escritório, bar, telhado, metrô, cozinha, estacionamento,
elevador (fase apertada), sala de aula (folha pautada de verdade).

## Direção de arte — como fazer barato e convincente
- Modelos 3D low-poly brancos + contorno preto (edges/inverted hull).
- Textura de papel + grão por cima da tela inteira (post-process).
- **Linha fervendo (boiling)**: vértices tremendo levemente a ~8 fps,
  como desenho refeito quadro a quadro. É o truque que vende o estilo.
- Sombra = hachura (risquinhos), não sombra suave.
- Inimigos: malha simples com textura de rabisco vermelho animada.
- Morte inimiga: rasga em pedaços de papel vermelho, sem sangue.
- Arma na mão (viewmodel): sprite 2D desenhado, 3 quadros de tremida.
  Mais barato e mais "à mão" que modelar em 3D.
- Som: lápis riscando, papel rasgando, borracha apagando, caneta.

## Desenvolvimento — caminho sugerido
Protótipo web em Three.js (mesma stack do Arraial de Aço, sem build),
1 fase jogável pra provar a sensação:
1. FPS + tempo ligado ao movimento/olhar
2. 1 arena (beco), 3 inimigos vermelhos, balas visíveis lentas
3. Pistola preta (sprite), arremessar e pegar arma do chão
4. Papel + contorno + linha fervendo
5. Morte = borracha apaga e reinicia na hora

Se a sensação ficar boa, aí decide: continuar web ou portar pra
Godot/Unity pra Steam. O visual monocromático mantém o custo baixo
nos dois caminhos.

## Conceitos visuais
- `conceitos/01-beco.webp` — beco, pistola preta, inimigo rasgando
- `conceitos/02-escritorio.webp` — escritório, garrafa + katana, balas paradas
- `conceitos/03-inimigos-armas.webp` — folha de inimigos e armas
- `conceitos/04-telhado.webp` — telhado, pegando pistola no ar
