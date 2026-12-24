# ESBOÇO

FPS estilo SUPERHOT desenhado à mão. O tempo só anda quando você se mexe.

Versão atual: **0.6** (exibida no menu principal do jogo).

## 0.6

- HUD honesto com o tutorial: o atalho `desenhar [I]` só aparece a partir da página 3, ou quando o tutorial é pulado/concluído (antes o HUD prometia uma mecânica ainda não ensinada).
- Pausa que retoma de verdade: sair do pointer lock (Esc) abre o painel de pausa em vez da tela inicial, e "continuar" retoma a página em andamento sem reiniciar; se o navegador recusar o pointer lock ao retomar, a mira por borda entra automaticamente.
- Menu sem instrução duplicada: removida a frase "— clique pra continuar —" do rodapé da tela inicial, deixando apenas o botão azul "continuar: página X" como ação de retomada.

## Fluxo de versões

- Este repositório é o oficial do ESBOÇO.
- Cada versão nova, do Igor ou do Matheus, entra por branch + pull request.
- O PR é aprovado ou não para verificar conflitos antes de ir para a `main`.
- A cada versão nova, o número exibido no menu incrementa: 0.5, 0.6, 0.7...
- O jogo é um arquivo único: `index.html` (Three.js embutido).
