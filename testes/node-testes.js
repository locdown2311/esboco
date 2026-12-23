'use strict';
/* Testes do ESBOÇO sem navegador: stubs de DOM/THREE + simulação de quadros.
   Rodar: node testes/node-testes.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];

/* ---- stubs ---- */
class V3 {
  constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
  clone(){return new V3(this.x,this.y,this.z);}
  copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;}
  set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}
  add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this;}
  sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this;}
  multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this;}
  lengthSq(){return this.x**2+this.y**2+this.z**2;}
  length(){return Math.sqrt(this.lengthSq());}
  normalize(){const l=this.length()||1;return this.multiplyScalar(1/l);}
  distanceTo(v){return this.clone().sub(v).length();}
  dot(v){return this.x*v.x+this.y*v.y+this.z*v.z;}
  lerp(v,t){this.x+=(v.x-this.x)*t;this.y+=(v.y-this.y)*t;this.z+=(v.z-this.z)*t;return this;}
  setScalar(s){this.x=this.y=this.z=s;return this;}
}
class Euler{constructor(){this.x=this.y=this.z=0;}
  copy(e){this.x=e.x;this.y=e.y;this.z=e.z;return this;}
  set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}}
class Obj{
  constructor(geo,mat){this.geometry=geo;this.material=mat;this.position=new V3();
    this.rotation=new Euler();this.scale=new V3(1,1,1);this.children=[];
    this.isMesh=true;this.userData={};}
  add(c){this.children.push(c);return this;}
  lookAt(){}
  traverse(fn){fn(this);this.children.forEach(c=>c.traverse&&c.traverse(fn));}
  computeLineDistances(){}
}
class Geo{translate(){return this;}setFromPoints(){return this;}
  setAttribute(){}computeVertexNormals(){}}
class Mat{constructor(o){Object.assign(this,o||{});}clone(){return new Mat({...this});}}
const THREE = {
  Vector3:V3, Color:class{constructor(c){this.c=c;}}, Fog:class{},
  Scene:class{constructor(){this.children=[];}add(o){this.children.push(o);}
    remove(o){const i=this.children.indexOf(o);if(i>=0)this.children.splice(i,1);}},
  PerspectiveCamera:class{constructor(){this.position=new V3();this.rotation=new Euler();}
    updateProjectionMatrix(){}},
  WebGLRenderer:class{constructor(){this.shadowMap={};}
    setPixelRatio(){}setSize(){}render(){}},
  HemisphereLight:class{}, DirectionalLight:class{constructor(){this.position=new V3();
    this.shadow={mapSize:{set(){}},camera:{}};}},
  CanvasTexture:class{constructor(){this.repeat={set(){}};}},
  MeshLambertMaterial:Mat, MeshBasicMaterial:Mat,
  LineBasicMaterial:Mat, LineDashedMaterial:Mat,
  BoxGeometry:Geo, CylinderGeometry:Geo, SphereGeometry:Geo, PlaneGeometry:Geo, TorusGeometry:Geo,
  BufferGeometry:Geo, EdgesGeometry:Geo, Float32BufferAttribute:class{},
  Mesh:Obj, Group:class extends Obj{constructor(){super();this.isMesh=false;}},
  Line:Obj, LineSegments:Obj,
  RepeatWrapping:1, PCFSoftShadowMap:1, sRGBEncoding:1, DoubleSide:2,
};
function elemento(){
  const classes=new Set();
  return {style:{},textContent:'',innerHTML:'',offsetWidth:100,
    classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),
      toggle:(c,on)=>on?classes.add(c):classes.delete(c),contains:c=>classes.has(c)},
    addEventListener(){},requestPointerLock(){},appendChild(){},
    getContext:()=>new Proxy({},{get:(t,p)=>p in t?t[p]:()=>{},set:()=>true})};
}
const elementos={}, ouvintes={};
const documentStub={
  getElementById:id=>elementos[id]||(elementos[id]=elemento()),
  createElement:()=>elemento(),
  addEventListener:(tipo,fn)=>{(ouvintes[tipo]=ouvintes[tipo]||[]).push(fn);},
  querySelector:()=>elemento(),pointerLockElement:null,exitPointerLock(){},
};
let rafCallback=null, agora=0;
const sandbox={console,document:documentStub,THREE,URLSearchParams,
  location:{search:'?teste=1'},innerWidth:1280,innerHeight:720,devicePixelRatio:1,
  performance:{now:()=>agora},setTimeout,clearTimeout,
  requestAnimationFrame:cb=>{rafCallback=cb;},addEventListener(){}};
sandbox.window=sandbox;
vm.createContext(sandbox);
vm.runInContext(script,sandbox);

const E=sandbox.ESBOCO;
let passou=0,falhou=0;
function ok(cond,nome){if(cond){passou++;console.log('  ok -',nome);}
  else{falhou++;console.log('  FALHOU -',nome);}}
function quadros(n){for(let i=0;i<n;i++){agora+=16.7;const cb=rafCallback;rafCallback=null;cb(agora);}}
function tecla(code,down=true){
  (ouvintes[down?'keydown':'keyup']||[]).forEach(fn=>fn({code,preventDefault(){}}));}

console.log('ESBOÇO — testes');
ok(E.estado==='jogando','modo teste entra jogando');
ok(E.inimigos.filter(i=>i.vivo).length===3,'onda 1 tem 3 inimigos');
ok(E.pegaveis.some(p=>p.tipo==='garrafa'),'garrafa pegável na caixa');

/* parado: tempo quase congelado */
quadros(30);
ok(E.escalaTempo<0.12,'parado, o tempo quase para (escala '+E.escalaTempo.toFixed(3)+')');
const zAntes=E.jogador.pos.z;
tecla('KeyW');quadros(90);
ok(E.jogador.pos.z<zAntes-2,'W anda pra frente no beco');
ok(E.escalaTempo>0.7,'andando, o tempo anda (escala '+E.escalaTempo.toFixed(2)+')');
tecla('KeyW',false);
ok(E.inimigos.every(i=>!i.vivo||i.surgindo>=1),'inimigos terminaram de surgir');

/* mira no inimigo mais perto e atira */
const alvo=E.inimigos.find(i=>i.vivo);
const dx=alvo.grupo.position.x-E.jogador.pos.x,
      dz=alvo.grupo.position.z-E.jogador.pos.z,
      dy=1.26-E.jogador.pos.y;
E.jogador.yaw=Math.atan2(-dx,-dz);
E.jogador.pitch=Math.atan2(dy,Math.hypot(dx,dz));
E.acaoJogador();
ok(E.jogador.arma.municao===5,'tiro gasta munição');
tecla('KeyW');quadros(40);tecla('KeyW',false);
ok(E.mortes>=1,'tiro mata o rabisco (mortes='+E.mortes+')');

/* arremessar a arma deixa de punho */
E.arremessaArma();
ok(E.jogador.arma.tipo==='punho','arremessou a pistola, ficou de punho');

/* R reinicia a fase */
tecla('KeyR');quadros(5);
ok(E.mortes===0&&E.jogador.arma.tipo==='pistola'&&E.jogador.arma.municao===6,
  'R reinicia com pistola cheia');
ok(E.inimigos.filter(i=>i.vivo).length===3,'reinício traz a onda 1 de volta');

/* viewmodel em perspectiva, não perfil lateral */
ok(html.includes('perspectiva de FPS')&&html.includes('width:min(34vw,420px)'),
  'mão/arma em perspectiva de FPS no canto');
/* movimento novo: acelera suave, aproxima e desvia da mira */
const corredor=E.inimigos.find(i=>i.tipo==='corredor');
const distAntes=corredor.grupo.position.distanceTo(E.jogador.pos);
tecla('KeyW');quadros(70);tecla('KeyW',false);
ok(corredor.grupo.position.distanceTo(E.jogador.pos)<distAntes,
  'corredor persegue o jogador');
ok(Math.hypot(corredor.vel.x,corredor.vel.z)>0.5,
  'inimigo tem velocidade própria (steering)');
const atirador=E.inimigos.find(i=>i.tipo==='pistola');
atirador.desviaCd=0;
E.jogador.pos.set(atirador.grupo.position.x,1.66,atirador.grupo.position.z+7);
const dx2=atirador.grupo.position.x-E.jogador.pos.x,
      dz2=atirador.grupo.position.z-E.jogador.pos.z;
E.jogador.yaw=Math.atan2(-dx2,-dz2);
E.jogador.pitch=Math.atan2(1.3-E.jogador.pos.y,Math.hypot(dx2,dz2));
tecla('KeyW');quadros(3);tecla('KeyW',false);
ok(atirador.desviaCd>1,'inimigo desvia quando você mira nele');

/* campanha: vencer a página 1, katana na 2, telhado na 3 */
E.irParaFase(1);quadros(3);
let guarda=0;
while(E.estado!=='venceu'&&guarda++<30)
  E.inimigos.filter(i=>i.vivo).forEach(i=>E.mataInimigo(i));
ok(E.estado==='venceu'&&E.mortes===7,'limpar o beco vence a página 1 (7 rabiscos)');
E.irParaFase(2);quadros(3);
ok(E.fase===2&&E.inimigos.filter(i=>i.vivo).length===3,'página 2: escritório com 3 inimigos');
ok(E.pegaveis.some(p=>p.tipo==='katana'),'katana pegável na mesa do escritório');
const alvoK=E.inimigos.find(i=>i.vivo);
E.jogador.pos.set(alvoK.grupo.position.x,1.66,alvoK.grupo.position.z+1.8);
E.jogador.yaw=0;E.jogador.pitch=-0.15;
E.jogador.arma={tipo:'katana',municao:0};
const mortesAntes=E.mortes;E.acaoJogador();
ok(E.mortes>mortesAntes,'golpe de katana mata de perto');
E.irParaFase(3);quadros(3);
ok(E.fase===3&&E.inimigos.filter(i=>i.vivo).length===3,'página 3: telhado com 3 inimigos');
ok(E.pegaveis.some(p=>p.tipo==='escopeta'),'escopeta pegável no telhado');
E.irParaFase(1);quadros(3);
ok(E.fase===1&&E.mortes===0,'voltar pra página 1 reinicia a campanha');

/* borracha: apaga inimigo na mira, depois bala, sem carga não faz nada */
E.irParaFase(1);tecla('KeyW');quadros(60);tecla('KeyW',false);
ok(E.borrachas===1,'começa a página com 1 borracha');
ok(E.pegaveis.some(p=>p.tipo==='borracha'),'borracha pegável no beco');
const alvoB=E.inimigos.find(i=>i.vivo);
E.jogador.pos.set(alvoB.grupo.position.x,1.66,alvoB.grupo.position.z+6);
E.jogador.yaw=0;E.jogador.pitch=Math.atan2(1.3-1.66,6);
const pegAntes=E.pegaveis.length;
E.usaBorracha();
ok(!alvoB.vivo&&E.borrachas===0,'borracha apaga o inimigo na mira e gasta a carga');
ok(E.pegaveis.length===pegAntes,'inimigo apagado não larga arma');
E.usaBorracha();
ok(E.borrachas===0,'sem carga, borracha não faz nada');
const itemBorracha=E.pegaveis.find(p=>p.tipo==='borracha');
E.pegaArma(itemBorracha);
ok(E.borrachas===1,'pegar borracha soma 1 carga');
/* bala vermelha vindo na frente: borracha apaga a bala */
E.jogador.yaw=0;E.jogador.pitch=0;
const THREEpos=E.jogador.pos.clone();THREEpos.z-=3;
E.dispara(THREEpos,{x:0,y:0,z:1,clone(){return this;},
  multiplyScalar(){return this;},normalize(){return this;}},10,false);
const balasAntes=E.balas.length;
E.usaBorracha();
ok(E.balas.length<balasAntes&&E.borrachas===0,'borracha apaga a bala vindo pra você');
/* arma do inimigo na mão + laser na boca do cano */
ok(html.includes('arma.rotation.x=Math.PI/2'),'arma do inimigo contra-girada na mão');
ok(html.includes('bocaDoCano(ini)'),'laser e bala nascem na boca do cano');

/* chefão: página 4, dano, borracha cancela, morte fecha o caderno */
E.irParaFase(4);quadros(5);
ok(E.fase===4&&E.chefao&&E.chefao.vivo&&E.chefao.hp===14,
  'página 4: mão do desenhista com 14 de tinta');
tecla('KeyW');quadros(240);tecla('KeyW',false);
ok(E.estado==='jogando'||E.estado==='morto',
  'chefão ataca sem quebrar o jogo (estado '+E.estado+')');
if(E.estado==='morto'){quadros(80);}
E.irParaFase(4);quadros(5);
E.danoChefao(3,false);
ok(E.chefao.hp===11,'tiro na mão tira tinta');
E.jogador.pos.set(E.chefao.grupo.position.x,1.66,E.chefao.grupo.position.z+8);
E.jogador.yaw=0;
E.jogador.pitch=Math.atan2(E.chefao.grupo.position.y-1.66,8);
const cargasAntes=E.borrachas;
E.usaBorracha();
ok(E.chefao.atordoado>0&&E.borrachas===cargasAntes-1,
  'borracha na mão cancela o ataque e atordoa');
E.danoChefao(99,false);
ok(E.estado==='chefaoMorrendo','sem tinta, a mão cai');
quadros(120);
ok(E.estado==='venceu','matar o chefão fecha o caderno');

/* desenha tua arma: stats pelo formato, um tiro, recarga de tinta */
const linhaLonga=[];for(let i=0;i<=40;i++)linhaLonga.push([60+i*13,200+Math.sin(i)*8]);
const sFuzil=E.statsDoDesenho(linhaLonga);
ok(sFuzil&&sFuzil.perfura===2&&sFuzil.projeteis===1,
  'desenho comprido vira fuzil que perfura ('+(sFuzil&&sFuzil.nome)+')');
const bloco=[];for(let y=0;y<8;y++)for(let i=0;i<=20;i++)
  bloco.push([150+i*16,60+y*42]);
const sTrabuco=E.statsDoDesenho(bloco);
ok(sTrabuco&&sTrabuco.projeteis>=5&&sTrabuco.dano>=2,
  'desenho alto e cheio de tinta vira trabuco ('+(sTrabuco&&sTrabuco.nome)+
  ', '+sTrabuco.projeteis+' projéteis, dano '+sTrabuco.dano+')');
ok(E.statsDoDesenho([[0,0],[5,5]])===null,'rabisco pequeno não vira arma');
E.irParaFase(1);quadros(5);
E.abreTablet();
ok(E.estado==='desenhando','tecla I abre o tablet e para o tempo');
E.setPontosDesenho(linhaLonga);
ok(E.confirmaDesenho()&&E.jogador.arma.tipo==='desenhada'&&
  E.jogador.arma.municao===1,'arma desenhada vira realidade com 1 tiro');
ok(E.recargaDesenho>0,'tinta entra em recarga depois de desenhar');
E.abreTablet();
ok(E.estado==='jogando','não desenha de novo com a tinta secando');
const balasAntes2=E.balas.length;
E.acaoJogador();
ok(E.balas.length===balasAntes2+1&&E.jogador.arma.municao===0,
  'arma desenhada dá o tiro único e acaba');

/* rodada 1: pausa, nota, combo */
ok(E.notaDaPagina(30,1)==='S'&&E.notaDaPagina(90,5)==='C','nota da página por tempo e tentativas');
E.irParaFase(1);quadros(5);
E.alternaPausa();
ok(E.estado==='pausado','P pausa o jogo');
E.alternaPausa();
ok(E.estado==='jogando','P retoma o jogo');
ok(E.config.sensibilidade>0,'config de sensibilidade existe');

console.log(passou+'/'+(passou+falhou)+' testes passando');
process.exit(falhou?1:0);
