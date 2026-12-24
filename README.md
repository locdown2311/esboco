# ESBOÇO

FPS estilo SUPERHOT desenhado à mão. O tempo só anda quando você se mexe.

Versão atual: **0.9** (exibida no menu principal do jogo).

## 0.9

- Mega pacote de apresentação e polimento (sem mecânica nova), empilhado sobre a 0.8: menu principal de vitrine em caderno vivo (título com marca-texto das três canetas, botões desenhados com sombra, legenda de cores com símbolos ▲◆), carregamento com página sendo desenhada e dica útil, e transição de página virando entre menu, tutorial e fases.
- Acessibilidade: modo daltônico das três canetas nas configurações (perigo magenta listrado, objetivo listrado, símbolos sempre junto da cor), somando ao que já existia — remapear teclas, sensibilidade, linha fervendo ligável, tamanho de HUD, alto contraste e reduzir movimento.
- Save à prova de falha: cópia de segurança automática das chaves de progresso/campanha/conquistas/config e restauração se a principal corromper; migração de save preservada.
- Medição honesta de FPS embutida para QA; HUD enxuto, som por arma/material, trilha por página e leitura dos inimigos preservados das rodadas anteriores, sem duplicar o atalho `[V] parede`.

## 0.8

- Mega pacote de mãos, braços, HUD e cenário limpo (playtest do Matheus): cartão de tutorial/conquista vira papelzinho baixo e largo no topo central da tela, nunca sobre frase, prompt ou HUD; prompt de interação sempre sozinho e legível.
- Parede desenhada no `V` ensinada no tutorial da página 2 e mostrada no HUD honesto só depois de ensinada (antes o atalho sumia do HUD com o tinteiro cheio).
- Braços em primeira pessoa com volume de braço de verdade, sem tubo fino azul nem bolota no cotovelo; pegada refeita arma por arma com dedos enrolando por fora do cabo sem atravessar, polegar do lado certo e dedo no gatilho; mão esquerda trabalha na recarga; corpo ao olhar pra baixo sem volume estranho na lateral; inimigos seguram a arma com encaixe e junta sem bolota.
- Pickup repousa sobre a superfície mais alta sob a pegada inteira (não atravessa mais caixa sobre a mesa), sombra de contato mais presente, partículas com teto anti-poluição e folhas soltas raras no chão.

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
- O jogo é um arquivo único: `index.html` (Three.js embutido).
