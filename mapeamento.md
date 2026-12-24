# Mapeamento do código — ESBOÇO

Guia de navegação para futuras edições do jogo (base: **versão 0.10**, branch `armas-meshy-lowpoly`, PR #11).

> **Como usar este arquivo**
> - O código do jogo está concentrado no `index.html` (~37 mil linhas): HTML/CSS estático no topo e JavaScript num script único depois do Three.js.
> - Os números de linha indicados aqui valem para a 0.10. Após edições que adicionem/removam linhas, procure pelo **nome da função/constante** (`Ctrl+F` no `index.html` — os nomes são únicos e descritivos).
> - Existe um script externo **obrigatório** (`assets/meshy-dados.js`). Distribuir só o `index.html` sem ele faz as armas voltarem ao modelo procedural antigo (fallback automático — não quebra o jogo, só perde os modelos do Meshy).

---

## 1. Estrutura de arquivos

| Caminho | Papel |
|---|---|
| `index.html` | Jogo inteiro: CSS inline (linhas 1–2722), HTML das telas (até ~2722), Three.js bundle (script inline ~2723–7404), dados/jogo principal (~7405 até o fim). |
| `assets/meshy-dados.js` | Modelos 3D do Meshy (16 armas/objetos em low-poly P/B/Azul) e texturas 512² em base64. Define `window.MESHY_DATA`. Carregado via `<script src="assets/meshy-dados.js">` antes do script principal (~linha 7405). |
| `assets/meshy/*.glb` | Os 16 GLB de origem (já com textura 512²), guardados para edição/regeração. **Não** são carregados em runtime (o jogo usa o `.js` acima para funcionar sem CORS em `file://`). |
| `scripts/build-meshy-assets.py` | Regenera `assets/meshy-dados.js` a partir de `assets/meshy/*.glb` (aplica rotação para `+Z`, escala e origem na linha do receptor). Requer Python + `numpy`. |
| `README.md` | Changelog por versão e fluxo oficial de contribuição (branch → PR → aprovação → `main`). |
| `CONCEITO.md` | Visão de design original (caderno, canetas, SUPERHOT). |
| `testes/` | Scripts antigos de teste em Node (ver seção 12 — stubs incompletos na 0.7+). |

---

## 2. Bootstrap, loop principal e tempo (estilo SUPERHOT)

Ordem de execução no fim do script principal:
1. Linhas ~36848–36865: `migraProgressoAntigo()`, `inicializaHoras()`, `reinicia()`, `aplicaIdioma()`, `atualizaMenu()`. Se `?teste=1` estiver na URL (`MODO_TESTE`), pula direto para `estado='jogando'` e esconde o menu.
2. `requestAnimationFrame(laco)` dispara o loop principal (~linha **31887**).

No `laco(agora)` (~linhas **31887–32570**):
- Calcula `dt` real limitado e `escalaTempo` (0 parado → 1 movendo). `congelado` pausa tudo nos estados `'pausado'`, `'desenhando'`, `'editor'`, `'upgrade'`, `'foto'`.
- **`dtg = dt * escalaTempo * run.tempoMundoMult`** (~linha **32215**): é o tempo do mundo (inimigos, balas, física de objetos). Para deixar o mundo mais lento, mexa aqui ou em `run.tempoMundoMult`.
- Atualiza jogador/movimento, IA (`atualizaInimigos(dtg, dt)`), balas (`atualizaBalas(dtg)`), objetos/granadas, chefes, diretor infinito, HUD.
- Renderiza a cena principal (`renderer.render(scene, camera)`) e em seguida chama `desenhaViewmodel3d(...)` (~linha **16890**), que desenha a arma e as mãos numa cena separada (`vmCena`/`vmCamera`) por cima com `renderer.clearDepth()`.

**Estados possíveis de `estado`:** `'menu'`, `'jogando'`, `'pausado'`, `'desenhando'`, `'editor'`, `'upgrade'`, `'morto'`, `'venceu'`, `'foto'`, `'recompensa'`, `'frase'`.

---

## 3. Mapa do `index.html` por bloco (funções e linhas)

### Config, cores e validação (~7405–7543)
- `VERSAO_JOGO` (**7414**): **única fonte do número exibido no menu** (`#menu-versao`).
- `MODO_TESTE` (7418): ativado por `?teste=1`.
- `COR` / `COR_CSS` (**7466–7470**): paleta oficial. `caneta: 0x174ea6` (azul), `canetaClara: 0x2f6fd0`, `grafite: 0x23211d`, `perigo: 0xc8101e` (vermelho dos inimigos), `marca: 0xffd23f` (amarelo de alerta/objetivo), `papel: 0xf7f4ec`.
- `validaStatsDesenho`, `validaItemGaleria`, `leGaleria`: sanitização de dados importados/desenhados.

### Progressão longa — "Horas de Jogo" (~7544–9102)
- `ESTILOS_HORAS` (7549): estilos de build — `grafite`, `nanquim`, `aquarela`, `caneta` (caneta dá `ricochete: 1`). Cada estilo dá multiplicadores (`velocidade`, `ricochete`, etc.).
- `MUTADORES_HORAS` (7570), `DESBLOQUEIOS_HORAS` (7601), `ELITES_HORAS` (7687), `CAPITULOS_INFINITO` (7698), `ROTAS_INFINITO` (7714), `CONTRATOS_POOL` (7730).
- Funções de multiplicador usadas no combate/economia:
  - `multDanoHoras(fonte)` (~7980), `multMeleeHoras()` (~7989), `ricochetesExtrasHoras(doJogador)` (~7994), `multCustoTintaHoras()` (~7969), `multGanhoTintaHoras()` (~7975).
- Caderno de progressão (interface completa): `renderizaCadernoHoras` (~8478), `abreCadernoHoras` (~8812).
- `sanitizaValorSalvo(k,v)` (**8983**): valida chaves de `localStorage` carregadas.

### Renderer, texturas e materiais (~9103–9895)
- `renderer`, `scene`, `camera` (criados em ~9103–9155). `qualidadeEfetiva()` (9114) e `tetoParticulas()` (9115) controlam escala por qualidade.
- `TEXTURAS_CRIADAS` (**9172**): registro de texturas persistentes (materiais da biblioteca não são descartados).
- `textura(w,h,desenha)` (9173), `rabisco(...)` (9185): texturas procedurais desenhadas em canvas.
- Materiais globais compartilhados (em ~9460–9685): `matBranco`, `matCinza`, `matPreto`, `matGrafite`, `matCaneta`, `matCanetaClara`, `matMarca`, `matVermelho`, `matMadeira`, `matMetal`, `matTecido`, `matArame`.
- Primitivas de cenário: `caixa(x,y,z,w,h,d,mat,opts)` (~9800), `cilindro(...)` (~9832), `contorno(mesh)` (~9793), `alturaSuperficie(x,z)` (~9760).

### Cenários e páginas (~9895–12443)
- Funções de construção `monta*` (uma por tema): `montaBeco` (9895), `montaEscritorio` (10005), `montaTelhado` (10049), `montaMetro` (10117), `montaCozinha` (10322), `montaBiblioteca` (10386), `montaFolha` (10462, chefe), `montaSalaAula` (10566), `montaBar` (10621), `montaEstacionamento` (10807), `montaElevador` (10856), `montaMuseu` (10907), `montaTrem` (10958), `montaEsgoto` (11023), `montaMargemPagina` (11228), `montaAssinatura` (11340), `montaFolhaInfinita` (11477), `montaGrafica` (11653), `montaArquivoMorto` (11694), `montaOficina` (11734), `montaCapa` (11764), `montaRival` (11810).
- **`FASES` (~11870–12423)**: array das 25 páginas da campanha, em ordem. Cada entrada define `{nome, nomeEn, capitulo, limites, ondas, monta(), objetivo?, temas...}`. As 25 na ordem:
  1. o beco · 2. o escritório · 3. o telhado · 4. a sala de aula · 5. o metrô · 6. o bar · 7. o estacionamento · 8. o elevador · 9. a cozinha · 10. o museu · 11. o trem · 12. a biblioteca · 13. o esgoto de tinta · 14. a margem · 15. a assinatura · 16. a gráfica · 17. o arquivo morto · 18. a oficina de encadernação · 19. a capa do caderno · 20. a mão do desenhista · 21. o espelho do beco · 22. o rascunho riscado · 23. a correção vermelha · 24. a dedicatória · 25. a assinatura do rival.
- `DEF_INFINITO` (~12424) e `TEMAS_CENARIO` / `vestePagina` (~27451–27531) para visual de fundo/neblina/papel de cada tema.

### Configurações, idioma, progresso e áudio (~12444–13339)
- `TECLAS_PADRAO` (12479), `salvaConfig()` (~12512, salva em `esboco-config`).
- Idioma: função global **`L(textoPt, textoEn)`**, `TEXTOS_UI` (12539), `aplicaIdioma()` (12552).
- `salvaProgresso` (~12617), `DESBLOQUEIOS` (12619), `MAPA_PAGINA_ANTIGA` (12637), `migraProgressoAntigo` (12644), `CONQUISTAS` (12704), `conquista(id)` (12775).
- Áudio sintetizado (Web Audio, sem arquivos externos): `iniciaAudio` (~12807), `ruido(...)` (12821), `somImpacto`, `somTiro`/`somRevolver`/`somSMG`/`somEscopeta`/`somMinigunTiro` (entre 12884–12947), `legenda(txt)` (13031). Trilha adaptativa: `TEMAS_MUSICA` (13078), `atualizaAmbiente` (13198), `percussaoTema` (13229).

### Estado da partida e `run` (~13340–13680)
- `jogador` (pos, yaw, pitch, arma `{tipo, municao}`, vel...), `balas`, `inimigos`, `pegaveis`, `paredesDesenhadas`, `tracosSolidos`, `borrachas` (teto 3 por página), `vidaExtra` (booleano, coração reserva), `invulnTimer`.
- **`RUN_PADRAO` e `run` (~13403–13415)**: bônus acumulados da campanha/run (ver seção 7 para perks). Guarda também `upgradesEscolhidos`, `contagemUpgrades` e `presentesRecentes`.
- `FEEL_ARMA` (~13688) e `aplicaFeelArma` (~13705): recuo, sacudida, FOV kick por arma.

### Tintas, economia e desenho ("tecla I") (~13870–14883)
- `tinteiro` (`{atual, capacidadeBase:100, pisoSeguranca}`), `capacidadeTinteiro()` (~13684), `custoComEficiencia` (~13877), `ganhaTinta` (~13883), `gastaTinta` (~13897), `custoDesenho` (~13940).
- Custos especiais: `custoParede`, `custoMunicao`, `custoPalavra`, `custoDobra` (~13880–13885).
- `RECEITAS_MUNICAO` (~21688), `RECEITAS_INFINITO` (~21706) e `criaMunicao()` (~21723): teto de munição e custo de recarga por tipo de arma.
- Tablet de desenho: `statsDoDesenho(pontosBrutos)` (~13987 — calcula forma, dano, projetéis, perfuração a partir do traço), formas válidas em `FORMAS_DESENHO` (7479: `arma`, `espada`, `escudo`, `bumerangue`, `estrela`, `coracao`, `armadilha`), `abreTablet` (~14721), `confirmaDesenho` (~14742). Desenhar forma `coracao` ativa `vidaExtra=true` (~14803).

### Armas 3D e Viewmodel (1ª pessoa) (~15065–17120) — **área da 0.10**
- Fusão/draw calls: `ATLAS_TILES` (~15087), `geoParaFundir` (~15121), `fundePartesGrupo` (~15175), `fundeProfundo` (~15238). Cuidado: `geoParaFundir` preserva UV em material próprio (`modo='material'`), e remapeia UV para o atlas só quando `mat.map` está em `ATLAS_TILES`.
- **`modeloArmaProcedural(tipo, dados)` (~15476–15953)**: os modelos antigos de caixas/cilindros. Continua sendo o fallback.
- **`MESHY_POSE_GERAL` (~15962)**: tabela de pose em primeira pessoa para cada um dos 16 tipos Meshy (`s` escala, `x,y,z` posição do suporte, `rx,ry,rz` rotação, `pegada` ponto da mão direita, `gatilho` alvo do dedo indicador, `mao2` ponto da mão esquerda, `apoio` (`'horizontal'` ou `'alca'`), `cabo` booleano para armas de cabo longo como katana/taco/marreta, `raioPegada`).
- **`MESHY_TIPOS` (~16006)**, `modeloArmaMeshy(tipo)` (~16059): instancia o modelo a partir de `window.MESHY_DATA`.
  - Cache de geometria (`_meshyCacheGeo`) e material (`_meshyMat` — `MeshLambertMaterial` com `tex.flipY = false`).
  - Texturas e materiais Meshy são marcados `userData.compartilhada = true` (geometria) e `userData.meshyCompartilhado = true` (material) para nunca serem destruídos por `descartaObjeto`.
  - Minigun: `userData.canos` (mesh dos tubos, posicionado no pivô `pos`) e `userData.matCanos` (material clonado só dos canos, que esquenta no calor).
  - Besta: adiciona corda (`cordaEsq`, `cordaDir`, `cordaBesta`) e virote (`viroteBesta`) usando `userData.geoBestaMeshy`; ajustada por `atualizaCordaBesta(modelo, puxada, comVirote)` (~**15455**).
- **`modeloArma(tipo, dados)` (~16119)**: **fábrica principal usada pelo jogo inteiro**. Tenta `modeloArmaMeshy` primeiro e cai em `modeloArmaProcedural` para `desenhada`, `borracha` ou ausência de dados.
- `VM3D_TIPOS` e `VM3D_POSE` (~16145–16212): `VM3D_POSE` recebe override automático de `MESHY_POSE_GERAL` logo abaixo da declaração.
- Mãos em 1ª pessoa: `criaMaoPegadaVm` (~16465), `adicionaIndiceGatilhoVm` (~16510), `criaMaoApoioHorizontalVm` (~16531), `criaMaoAlcaVm` (~16554), `orientaMaoVm` (~16742). Corpo: `criaCorpoVm` (~16598), `atualizaCorpoVm` (~16679).
- **`montaViewmodel3d(chave)` (~16764)** e **`cacheVm` (~16729)**: cacheia viewmodels montados (chave = tipo da arma). Se mudar `VM3D_POSE` em runtime via console durante testes, limpe `ESBOCO.cacheVm.delete(tipo)` antes de remontar.
- `desenhaViewmodel3d` (~**16890**): animações de recuo, saque, dedo no gatilho, peças móveis (`userData.movel`), ciclo da besta (`bestaCiclo`, ~17060), guarda da katana (~17085) e giro/calor dos canos da minigun (~17100).
- `descartaObjeto(obj)` (~**17161**): descarta geometrias/materiais **não compartilhados**. Protege materiais de `matsProtegidos()`, materiais em uso e materiais com `userData.meshyCompartilhado`.

### Inimigos (~17226–18189 e ~28043–29418)
- `criaInimigo(tipo, x, z, opcoes)` (~**17226**): monta boneco vermelho articulado, equipamento (`seguraDuasMaos` usa `modeloArma(...)` com `rotation.x = Math.PI/2`), hitboxes e fusão por grupo articulado protegendo `equipamento` e `acessorioAnim` (~17830).
- Tipos: `TIPOS_ATIRADORES` (13792), `TIPOS_ESPECIAIS` (13795), `NOMES_INIMIGO` (13803), `ALIAS_INIMIGO` (13826).
- IA e estados de combate: `atualizaInimigos(dtg, dt)` (~**28043**), `tiroInimigo(ini, extra)` (~**24684** — usa `velBalaInimigaMult` no perk `tinta-gelada`), `criaTorreta` (~29421), torretas (`atualizaTorretas`).

### Objetivos, palavras de poder, palavra cruzada e chefões (~18189–20500 e ~33906–34410)
- `PALAVRAS` (~18197) e `usaPalavra` (~19369): poderes de letras (`PULA`, `QUEBRA`, `VOLTA`, `CONGELA`, `RASGA`).
- Palavra cruzada: `montaPalavraCruzada` (~18594), `completaPalavraCruzada` (~18670), `encaixaLetraCruzada` (~18739). Tecla `Tab` expande.
- `iniciaObjetivo(def)` (~18782), `textoObjetivoAtual` (~18921), `atualizaObjetivos(dtg, dt)` (~19583), `verificaVitoria` (~19309), `dobraPagina` (~19526).
- Tutorial das páginas 1–3: `tutorialAtivo`, `passosInicio`, `atualizaPrimeirosPassos` (~19029–19242).
- Chefão final "a mão do desenhista": `criaChefao` (~19957), `danoChefao` (~20084), `atualizaChefao(dtg, dt)` (~20232).
- Chefes de capítulo extras: `CHEFES_CAPITULO` (~33906), `MUTADORES_CHEFE` (~33937), `nasceChefeNovo` (~34107), `atualizaChefeNovo` (~34206).

### Combate, partículas, colisão e interação (~20501–25200)
- Partículas: `explosaoPapel` (~20632), instancing em `sincronizaParticulasInstanciadas` (~20552) e `sincronizaBalasInstanciadas` (~20598). Manchas de tinta: `manchaTinta` (~20702), `respingoChao` (~20743).
- Pickups e interação: `POSE_REPOUSO` (~20870 — rotação do modelo deitado no chão), `criaPegavel(tipo, municao, pos, dados)` (~**20881**), `selecionaPegavel` (~20955), `pegaArma(p)` (~**21615**), `arremessaArma()` (~21577), `interagir()` (~21453).
- Objetivos de ativação (`tipo:'ativar'`, geradores): nascem em `iniciaObjetivo` (~**18839**) com uma guarda anti-sobreposição que move pickups a `<1,3m` e props pequenos que cobriram a pegada do gerador; prioridade do prompt e da tecla `E` dada por `geradorInteracaoPerto()` (usada em `interagir()` e `atualizaPrompt()`), e ativação real em `interagirObjetivo()` (~19329, raio 2,4m).
- Interativos/armadilhas de cenário: `registraInterativo` (~21010), `ativaInterativo` (~21054), `atualizaInterativos` (~21337).
- Colisão e linha de visão: `resolveColisao` (~22028), `ajustaPosicaoItem` (~22277), `segmentoColisor` (~22367), `danoCobertura` (~22445), `temVisao` (~22498).
- Disparo e balas: `dispara(origem, dir, velocidade, doJogador, extra)` (~**22845** — calcula ricochetes em `ricocheteExtra` somado a `ricochetesExtrasHoras`), `detectaHitbox` (~23005), `atualizaBalas(dtg)` (~**29642**), prévia de ricochete (`alvoRicochete` ~29536, `atualizaPreviaRicochete` ~29570).
- Dano e desmembramento: `aplicaDanoInimigo(ini, dano, parte, lado, opcoes)` (~**23274** — aplica `run.danoMult` em toda fonte não-ambiental e `run.criticoBonusMult` na cabeça), `desmembraMembro` (~23190), `mataInimigo` (~**23426**), `fixaInimigo` (~23572, grampo usa `run.grampoDuracaoMult`).
- Melee e parry: `perfilMeleeInimigo` (~23636), `tentaParry` (~23939), `golpeCorpoACorpo` (~24085), `executaMeleeJogador` (~24178), `cortaBalas` (~24316 — katana corta balas no ar).
- Ação de atacar do jogador: `acaoJogador()` (~**24431**), cadências `CADENCIA_SEGURANDO` (~24638), `defineSegurandoTiro(fonte, segurando)` (~**24645** — **assinatura de 2 argumentos**; passar apenas `true` não segura o gatilho).
- Borracha (poder especial): `usaBorracha` (~25005), `atualizaApagamento` (~24945).
- Morte e respawn: `morreJogador(causa)` (~**25183** — escudo bloqueia → `vidaExtra` salva → morte real), `voltaDaMorte` (~25169).

### Presentes da página (perks) e upgrades da Run Infinita (~13403–13580 e ~26148–26467)
Ver detalhes completos na **seção 7**. Linhas principais:
- Campanha: `UPGRADES` (~**13482**), `escolheUpgradesSinergia` (~13444), `perkPodeSerOferecido` (~**13431**), `mostraUpgrades()` (~**26416** — título `"a página te deu um presente"`, tradução em `UP_EN` logo abaixo dela).
- Infinito: `UPGRADES_INFINITO` (~**26148**), `mostraUpgradeInfinito()` (~**26258**), `escolheUpgradeInfinito(u)` (~**26301**), diretor de ondas `atualizaDiretorInfinito(dt)` (~26326) e geração `geraOndaInfinita` (~25432).

### Modos especiais, otimização, menu e kit (~25256–36700)
- Infinito (início/ondas/eventos/drops): `iniciaInfinito` (~25256), `iniciaOndaInfinita` (~25734), `atualizaEventoInfinito` (~25999), `dropExtraInfinito` (~25579).
- Estande de tiro: `iniciaEstande` (~26618), `trocaArmaEstande` (~26673), `ARMAS_ESTANDE` (~26670), painéis físicos (`montaPaineisEstande` ~26813), `montaFolhaArmas()` (~**31481**) e `montaFolhaPersonagens()` (~31458).
- Treino, margem, boss rush, speedrun, demo: `iniciaTreino` (~26962), `ETAPAS_BOSS_RUSH` (~27019), `iniciaBossRush` (~27027), `iniciaSpeedrun` (~27069).
- Ritual de fase / flipbook / frases: `mostraFrasePagina` (~27177), `vence()` (~**27246** — chama `mostraUpgrades()` ao terminar página da campanha).
- Reinício/carregamento de página: `reinicia(novaFase, defCustom)` (~**27829** — monta cenário, inimigos, pickups; aqui fica `if(run.coracao)vidaExtra=true;` e `if(run.folhaSalva)tinteiro.atual=capacidadeTinteiro();`), `irParaFase(n)` (~28010).
- Otimização de estáticos: `otimizaCenarioEstatico()` (~**31136**) — **atenção**: funde estáticos do cenário em draw calls/instancing; não mexer em itens pegáveis ou armas nos grupos de cenário.
- Aquecimento de cache: `aquecePoolsEDesenho` (~31804) e `aqueceViewmodels` (~31845) — pré-monta os `cacheVm` em repouso. **Só rode após os modelos/texturas estarem prontos** (os modelos Meshy são síncronos, então já entram quentes).
- Kit do caderno (mídia + QA): `abreKit` (~32588), `geraScreenshotKit`, `geraGifKit`, `relatorioQaKit` (~32838), `relatorioBalanceamentoKit` (~32999).
- Editor de arena: `abreEditor` (~33221), `jogaArenaCustom` (~33249), `codigoArenaHoras`/`decodificaArenaHoras` (~8218–8302).
- Menu/pausa/config: `atualizaPainelPausa` (~33336), `abreConfigDoMenu` (~33373), `alternaPausa` (~33383), `montaRemapeamento` (~33708, `ACOES_REMAPEAVEIS` ~33696), controles de toque `ligaToque` (~33736), `entra()` (~33834), menu principal **`atualizaMenu()` (~36089)**.
- Extras do pacote de longevidade: NG+ (`iniciaNGPlus` ~35511), desafio da semana (`iniciaDesafioSemana` ~35317), modo foto (`entraModoFoto` ~35714), folhas arrancadas (`FOLHAS_ARRANCADAS` ~34702, `iniciaFolhaExtra` ~34774), desafio de chefe (`iniciaDesafioChefe` ~34813), clima (`atualizaClimaTinta` ~34472), auditoria de página (`auditaPagina` ~34568).
- **Bootstrap final e API de teste**: linhas ~**36848–37054**. `window.ESBOCO = {...}` (~**36871**) expõe dezenas de funções/estados para automação.

---

## 4. Saves (`localStorage`) e dados persistentes

Todas as chaves começam com `esboco-`:

| Chave | Conteúdo | Função principal de leitura |
|---|---|---|
| `esboco-campanha` | Save da run de campanha: `{versao, pagina, run:{...}, tinta, borrachas, tempoTotal, ...}` | `leCampanhaSalva()` (~13578), `salvaCampanha()` (~13580) |
| `esboco-config` | Volume, sensibilidade, FOV, teclas remapeadas, gráficos, idioma | `config` (~12446), `salvaConfig()` |
| `esboco-horas` | Caderno Horas de Jogo (folhas, desbloqueios, contratos, maestria, estilos) | `inicializaHoras()` (~7896), `salvaHoras()` (~7889) |
| `esboco-progresso` | Páginas desbloqueadas/concluídas, notas | `progresso` (~12603) |
| `esboco-conquistas` | Conquistas desbloqueadas | `conquista()` (~12775) |
| `esboco-galeria` | Últimos 6 desenhos de armas feitos no tablet (preview SVG/dataURL + stats) | `leGaleria()` (~7518) |
| `esboco-stats` / `esboco-infinito-stats` | Totais de mortes/apagamentos e recordes do infinito | `salvaStats()`, `leStatsInfinito()` |
| `esboco-telemetria` | Telemetria local de balanceamento | `salvaTelemetria()` (~31017) |
| `esboco-ngplus` / `esboco-cem` / `esboco-perf-paginas` / `esboco-perf-relatorio` / `esboco-flipbook-melhor` | Progresso NG+, 100%, performance medida e melhor replay | funções próximas aos nomes |
| `esboco-pb`, `esboco-speedrun`, `esboco-boss-rush`, `esboco-treino`, `esboco-infinito`, `esboco-folhas-arrancadas`, `esboco-desafio-chefe`, `esboco-recorde` | Recordes e progressos dos modos separados | respectivos `inicia*` |

> **Importante ao mexer em `run`:** `leCampanhaSalva()` reconstrói `s.run` campo a campo com `numSeguro(v, padrao, min, max)`. Se você criar um novo campo em `RUN_PADRAO`, **adicione-o também em `leCampanhaSalva`**, senão o valor zera ao continuar uma campanha salva.

---

## 5. Sistema de armas 3D do Meshy (como editar ou adicionar armas)

### Formato de `window.MESHY_DATA` (`assets/meshy-dados.js`)
- `posScale` (`20000`): fator de escala dos inteiros.
- `texturas`: `{ tipo: "base64 PNG 512x512" }`.
- `modelos`: `{ tipo: { partes: [ { nome, b64, nv, ni, pos? } ] } }`.
  - Cada parte tem vértices indexados em `Uint16` (`ni` índices, `nv` vértices):
    - `Int16Array(nv*3)` posições (`valor / posScale`);
    - `Int8Array(nv*4)` normais (3 componentes `/127` + byte de padding por vértice);
    - `Uint16Array(nv*2)` UVs (`0..65535`, carregadas em `THREE.Texture` com **`flipY = false`**, pois UV vem do padrão glTF);
    - `Uint16Array(ni)` índices. Atenção aos offsets em bytes já definidos em `_meshyGeo` (`nv*6`, `nv*10`, `nv*14`).

### Espaço local dos modelos (convenção do jogo)
- `+Z` = direção que o cano/lâmina/ponta aponta. Os inimigos aplicam `arma.rotation.x = Math.PI/2` ao segurar, e o viewmodel usa `suporte.rotation.y = Math.PI + pose.ry` — essa convenção mantém todos apontando para a frente.
- `+Y` = topo da arma; `(0,0,0)` na **linha do corpo/receptor** (não no fundo do cabo), então a empunhadura fica em `y` negativo (ex.: pistola `pegada: [0, -0.189, -0.08]`).

### Adicionar ou trocar uma arma Meshy
1. Coloque o `.glb` otimizado (textura 512², 1 malha, sem `metallicRoughness` pesado) em `assets/meshy/<tipo>.glb`.
2. Em `scripts/build-meshy-assets.py`, ajuste `CFG['<tipo>']` (`ry` para orientar o cano para `+Z`, `alvo` comprimento total em unidades do jogo, `origem` offset para o receptor, `dim` `'z'` ou `'y'`, `ys` deslocamento vertical até o receptor). Rode `python scripts/build-meshy-assets.py`.
3. Em `index.html`, adicione `<tipo>` em `MESHY_TIPOS` e sua entrada em `MESHY_POSE_GERAL` (pegada, gatilho, `mao2`, escala `s` etc.). Se quiser na folha de armas, inclua em `montaFolhaArmas` (~31481).
4. Para efeitos especiais (recuo de peça móvel, partes girando, projéteis próprios): use `userData` com `Object3D` (`g.userData.movel = {mesh, amp, baseZ}`, `g.userData.canos = grupoOuMesh`) para que `fundeViewmodel` e `fundeProfundo` protejam essas peças da fusão (os fusores protegem todo `Object3D` encontrado dentro de `userData`).

### Ajuste fino de posição da arma na mão sem editar código a cada teste
No console do navegador com `?teste=1`:
```js
const p = ESBOCO.VM3D_POSE.pistola;
p.x = 0.28; p.y = -0.17; p.ry = 0.5;   // ajuste a posição
ESBOCO.cacheVm.delete('pistola');      // limpa cache do viewmodel montado
ESBOCO.jogador.arma = {tipo:'pistola', municao: 10};
```
Quando achar o valor bom, passe o resultado para `MESHY_POSE_GERAL` (que sobrescreve `VM3D_POSE` no load).

---

## 6. Economia de tinta, munição e arremessos (referência rápida)

- Armas comuns gastam `jogador.arma.municao` por disparo em `acaoJogador` (~24431). Se chega a 0, volta para `'punho'`.
- Garrafa e granada são arremessadas (`arremessaArma` ~21577) e consomem o item da mão.
- `borrachas` tem teto físico de 3 (`clamp(...,1,3)`). Por isso o perk de borracha extra respeita `borrachaExtra < 2`.
- Ricochete de bala: `ricochete` (quantas paredes quica) e `ricocheteAlvo` (quantas vezes curva para outro inimigo) recebem `run.ricocheteExtra` em `dispara` (~22845). `leCampanhaSalva` limita `ricocheteExtra` a **3**.

---

## 7. Presentes da página (perks) — regras e edição

Funções e pools:
- Campanha: `UPGRADES` (~13482, **32 presentes**), exibidos por `mostraUpgrades()` (~26416) chamado ao vencer a página (`vence()` ~27246). Tradução EN em `UP_EN` dentro de `mostraUpgrades`.
- Infinito: `UPGRADES_INFINITO` (~26148, 27 upgrades), exibidos por `mostraUpgradeInfinito()` (~26258).

### Como a elegibilidade funciona (implementado na 0.10)
1. `perkPodeSerOferecido(u)` decide se o perk entra na roleta:
   - `u.max` (padrão 3 se omitido): máximo de vezes que o jogador pode **escolher** esse perk na run (`run.contagemUpgrades[u.id]`, atualizado por `registraUpgradeRun`).
   - Tetos específicos embutidos na função:
     - `ricochete`, `sinergia-caneta`, `ricochete-run`, `sinergia-caneta-run`: só entram se `run.ricocheteExtra < 3`.
     - `borracha` e `borracha-run`: só entram se `run.borrachaExtra < 2` (a de infinito tem `max:1` pois só recarrega `borrachas` instantâneo até o teto 3).
     - `coracao` e `coracao-run`: só entram se `!vidaExtra && !run.coracao` (e têm `max:1`).
     - `passo-borracha`: só entra se `!run.dashInvuln` (`max:1`).
   - `u.requerRun` (string): nome de campo booleano em `run` que precisa ser `true` para o perk aparecer (ex.: `passo-tinta` exige `dashInvuln`).
2. `escolheUpgradesSinergia(pool, qtd, rng)` sorteia sem repetir dentro da mesma tela, dando peso:
   - ×2,4 se `u.estilo === estiloAtualHoras().id`;
   - ×2 se `u.sinergia` já foi escolhido (`run.upgradesEscolhidos`);
   - ×0,12 se o id apareceu nas **últimas 3 telas oferecidas** (`run.presentesRecentes`, preenchido em `mostraUpgrades`); ×0,45 se apareceu nas últimas 9.
   - Rede de segurança: se o pool elegível acabar, completa as 3 vagas com melhorias genéricas acumuláveis (`extra-dano-geral`, `extra-passo-geral`, `extra-tinta-geral`).

### Como adicionar um novo perk
1. Acrescente o objeto em `UPGRADES` com `id` único (regex aceita só `a-z`, `0-9` e `-` no save: `/^[a-z0-9-]{1,40}$/`), `nome`, `desc`, `max` e `aplica()`.
2. Se usar campo novo de `run`, adicione-o em `RUN_PADRAO` **e** em `leCampanhaSalva` (com `numSeguro`).
3. Coloque a tradução em `UP_EN` (em `mostraUpgrades`) para o modo EN.
4. Se quiser também no modo infinito, duplique com `id` único em `UPGRADES_INFINITO` (com `nomeEn` e `descEn`).

---

## 8. Interface (DOM) e telas principais

O CSS e o HTML estático ficam antes da linha ~2723. IDs essenciais:

| Tela / painel | Container principal | Lógica JS principal |
|---|---|---|
| Menu inicial / capa | `#tela-inicio` (`#menu-acoes`, `#mapa-caderno`, `#menu-paginas`) | `atualizaMenu()` (~36089), `entra()` (~33834) |
| HUD de combate | `#hud`, `#tempo`, `#objetivo`, `#prompt`, `#mira`, `#ameacas` | `atualizaHud()` (~14905), `atualizaPrompt()` (~21396) |
| Mão/arma 2D (desenho) | `#mao` (`#vm-pistola`, `#vm-desenhada`, etc.) | `atualizaHud()` / `desenhaMaoPrevia` — no jogo 3D normal `desenhaViewmodel3d` cuida do modelo 3D |
| Presente da página / upgrade | `#upgrades` (`#folha-upgrades`, `#cartas-upgrade`) | `mostraUpgrades()` (~26416), `mostraUpgradeInfinito()` (~26258) |
| Pausa e configurações | `#pausa` (`#folha-pausa`, `cfg-*`) | `ligaPausa()` (~33406), `abreConfigDoMenu()` (~33373) |
| Tablet de desenho | `#tablet` (`#folha-desenho`, `#previa-canvas`) | `abreTablet()` (~14721), `ligaTablet()` (~14836) |
| Caderno Horas de Jogo | `#caderno-horas` (`#horas-abas`, `#horas-conteudo`) | `renderizaCadernoHoras` (~8478) |
| Tela de vitória/fim | `#tela-fim` (`#fim-titulo`, `#fim-texto`) | `vence()` (~27246) |
| Kit do caderno (mídia/QA) | `#kit` (`#folha-kit`, `#kit-relatorio`) | `abreKit()` (~32588) |
| Editor de arena | `#editor` (`#grade-editor`) | `abreEditor()` (~33221) |
| Modo foto | `#modo-foto` | `entraModoFoto()` (~35714) |
| Painel de desempenho | `#painel-desempenho` | `alternaPainelDesempenho()` (~31792) — tecla `F3` |

Controles padrão em `TECLAS_PADRAO` (~12479): `WASD` mover, `Espaco` pular, `Shift` dash, `E` pegar/interagir, `I` desenhar, `Q` borracha, `V` parede de tinta, `Tab` palavra cruzada, `R` recarregar/reiniciar. O remapeamento usa `teclaDe(acao)` e `ACOES_REMAPEAVEIS` (~33696).

---

## 9. Pontos que mais quebram em edições (checklist de cuidado)

1. **Distribuir só `index.html` sem `assets/meshy-dados.js`** → perde os modelos do Meshy silenciosamente (cai no procedural).
2. **Fusão de viewmodel (`cacheVm`) esconde mudanças de pose em runtime**: sempre limpe `ESBOCO.cacheVm.delete(tipo)` ao testar `VM3D_POSE` no console.
3. **`defineSegurandoTiro(fonte, segurando)` leva 2 argumentos**: chamar com 1 não adiciona fonte em `fontesTiroSegurado` (quebra teste de minigun).
4. **Tempo do mundo é `dtg`**: se o jogador estiver parado e não girar a câmera, `escalaTempo ≈ 0` e nada do mundo avança — normal num jogo SUPERHOT. Para testar giro de minigun em script, segure `KeyW` ou chame `defineSegurandoTiro('teste', true)` com movimento.
5. **`descartaObjeto`**: nunca coloque em `userData.compartilhada` geometria que você realmente quer descartar; para materiais novos compartilhados entre instâncias de arma, use a flag `meshyCompartilhado` (ou adicione em `matsProtegidos()`).
6. **`otimizaCenarioEstatico()` (~31136)** e **`fundeProfundo`**: proteja qualquer `Object3D` animado colocando referência a ele em `userData` do grupo pai (o código já varre `userData` procurando `v.isObject3D`).
7. **`run` novo no save**: lembre de `leCampanhaSalva()` além de `RUN_PADRAO`.
8. **Versionamento e fluxo de PR**: incremente `VERSAO_JOGO` e adicione seção em `README.md`. Fluxo oficial: branch a partir de `origin/main` → PR para `main` → aprovação. Evite reutilizar número de branch aberta (na 0.10 já existiam branches remotas para 0.8 e 0.9).

---

## 10. Debug e testes rápidos no navegador

- Abra com `?teste=1` para entrar direto em combate sem passar pelo menu (`estado='jogando'` imediato).
- `window.ESBOCO` expõe o essencial para testes em console:
  - Estado: `ESBOCO.estado`, `ESBOCO.jogador`, `ESBOCO.inimigos`, `ESBOCO.balas`, `ESBOCO.pegaveis`, `ESBOCO.fase`.
  - Ações: `ESBOCO.acaoJogador()`, `ESBOCO.irParaFase(n)`, `ESBOCO.reinicia()`, `ESBOCO.criaInimigo(tipo, x, z)`, `ESBOCO.criaPegavel(tipo, municao, posV3)`, `ESBOCO.pegaArma(p)`, `ESBOCO.iniciaEstande()`, `ESBOCO.montaFolhaArmas()`.
  - Perks: `ESBOCO.UPGRADES`, `ESBOCO.UPGRADES_INFINITO`, `ESBOCO.escolheUpgradesSinergia(...)`, `ESBOCO.perkPodeSerOferecido(u)`, `ESBOCO.registraUpgradeRun(u)`, `ESBOCO.contaUpgradeRun(id)`.
  - Armas/3D: `ESBOCO.modeloArma(tipo)`, `ESBOCO.VM3D_POSE`, `ESBOCO.cacheVm`, `ESBOCO.vmGrupo`, `ESBOCO.scene`, `ESBOCO.camera`, `ESBOCO.renderer`.
- **Sobre `testes/node-testes.js` e `testes/simulacao.js`:** na linha base 0.7 eles já falham no harness (`WebGLRenderer` stub sem `.info`/`render`, canvas mock sem `createLinearGradient`). Para testar de verdade, prefira rodar em Chrome real via `?teste=1` e `window.ESBOCO` (ou via iframe no mesmo domínio HTTP, acessando `iframe.contentWindow.ESBOCO`).
