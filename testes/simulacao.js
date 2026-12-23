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
  setY(y){this.y=y;return this;}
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
  set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}
  setY(y){this.y=y;return this;}}
class Obj{
  constructor(geo,mat){this.geometry=geo;this.material=mat;this.position=new V3();
    this.rotation=new Euler();this.scale=new V3(1,1,1);this.children=[];
    this.isMesh=true;this.userData={};}
  add(c){this.children.push(c);return this;}
  remove(c){const i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1);}
  clone(){const o=new Obj(this.geometry,this.material);o.position.copy(this.position);o.rotation.copy(this.rotation);return o;}
  lookAt(){}
  traverse(fn){fn(this);this.children.forEach(c=>c.traverse&&c.traverse(fn));}
  computeLineDistances(){}
}
class Geo{constructor(){this.attributes={};}
  translate(){return this;}setFromPoints(){return this;}
  setAttribute(nome,attr){this.attributes[nome]=attr;}
  computeVertexNormals(){}dispose(){}}
class Mat{constructor(o){Object.assign(this,o||{});this.userData={};}clone(){return new Mat({...this});}dispose(){}}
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
  BoxGeometry:Geo, CylinderGeometry:Geo, SphereGeometry:Geo, PlaneGeometry:Geo, TorusGeometry:Geo,ConeGeometry:Geo,
  BufferGeometry:Geo, EdgesGeometry:Geo, Float32BufferAttribute:class{constructor(arr,item){this.array=arr;this.itemSize=item;}
    setXYZ(i,x,y,z){this.array[i*3]=x;this.array[i*3+1]=y;this.array[i*3+2]=z;}
    setX(i,x){this.array[i]=x;}},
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
  querySelector:()=>elemento(),pointerLockElement:null,exitPointerLock(){},body:elemento(),
};
let rafCallback=null, agora=0;
const memoriaLocal={};
const localStorageStub={getItem:k=>k in memoriaLocal?memoriaLocal[k]:null,
  setItem:(k,v)=>{memoriaLocal[k]=String(v);},
  removeItem:k=>{delete memoriaLocal[k];}};
const sandbox={console,document:documentStub,THREE,URLSearchParams,localStorage:localStorageStub,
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


function simulaPagina(pagina){
  E.irParaFase(pagina);
  let mortesBot=0,tiros=0;
  for(let f=0;f<60*240;f++){
    if(E.estado==='venceu')return {pagina,limpou:true,segundos:(f/60).toFixed(0),mortesBot,tiros};
    if(E.estado==='morto'){mortesBot++;E.irParaFase(pagina);continue;}
    const vivos=E.inimigos.filter(i=>i.vivo&&i.surgindo>=1);
    if(vivos.length){
      vivos.sort((a,b)=>a.grupo.position.distanceTo(E.jogador.pos)-
        b.grupo.position.distanceTo(E.jogador.pos));
      const alvo=vivos[0],p=alvo.grupo.position;
      const dx=p.x-E.jogador.pos.x,dz=p.z-E.jogador.pos.z;
      E.jogador.yaw=Math.atan2(-dx,-dz);
      E.jogador.pitch=Math.atan2((p.y+1.26)-E.jogador.pos.y,Math.hypot(dx,dz));
      if(alvo.tipo==='escudo'&&E.borrachas>0&&f%30===0)E.usaBorracha();
      else if(E.jogador.arma.tipo==='katana'){
        if(Math.hypot(dx,dz)<2.4&&f%12===0){E.acaoJogador();tiros++;}
      }
      else if(f%14===0&&E.jogador.arma.municao>0){
        E.acaoJogador();tiros++;}
      if(E.jogador.arma.tipo==='punho'||E.jogador.arma.municao<=0){
        const peg=E.pegaveis.find(q=>q.tipo!=='borracha');
        if(peg){E.jogador.pos.x=peg.grupo.position.x;
          E.jogador.pos.z=peg.grupo.position.z;E.pegaArma(peg);}
        else if(f%20===0){E.acaoJogador();}
      }
    }
    const alvoEscudo=vivos.length&&vivos[0].tipo==='escudo';
    const pertoKatana=E.jogador.arma.tipo==='katana';
    const kamiPerto=vivos.length&&vivos[0].tipo==='kamikaze'&&
      vivos[0].grupo.position.distanceTo(E.jogador.pos)<3;
    tecla(kamiPerto?'KeyS':(alvoEscudo||pertoKatana)?'KeyW':(f%90<45?'KeyA':'KeyD'));
    if(alvoEscudo)tecla('KeyA');
    quadros(1);tecla('KeyW',false);tecla('KeyS',false);
    tecla('KeyA',false);tecla('KeyD',false);
  }
  return {pagina,limpou:false,mortesBot,tiros,mortes:E.mortes,restam:E.inimigos.filter(i=>i.vivo).map(i=>i.tipo),arma:E.jogador.arma,pos:[E.jogador.pos.x.toFixed(1),E.jogador.pos.z.toFixed(1)]};
}
for(let p=1;p<=6;p++)console.log(simulaPagina(p));
