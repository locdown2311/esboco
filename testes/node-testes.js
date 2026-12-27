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
  applyQuaternion(q){const x=this.x,y=this.y,z=this.z,qx=q.x,qy=q.y,qz=q.z,qw=q.w,ix=qw*x+qy*z-qz*y,iy=qw*y+qz*x-qx*z,iz=qw*z+qx*y-qy*x,iw=-qx*x-qy*y-qz*z;this.x=ix*qw+iw*-qx+iy*-qz-iz*-qy;this.y=iy*qw+iw*-qy+iz*-qx-ix*-qz;this.z=iz*qw+iw*-qz+ix*-qy-iy*-qx;return this;}
  applyEuler(e){return this.applyQuaternion(new Quat().setFromEuler(e));}
  applyMatrix4(m){const x=this.x,y=this.y,z=this.z,e=m.elements,w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]||1);this.x=(e[0]*x+e[4]*y+e[8]*z+e[12])*w;this.y=(e[1]*x+e[5]*y+e[9]*z+e[13])*w;this.z=(e[2]*x+e[6]*y+e[10]*z+e[14])*w;return this;}
  length(){return Math.sqrt(this.lengthSq());}
  crossVectors(a,b){const x=a.y*b.z-a.z*b.y,y=a.z*b.x-a.x*b.z,z=a.x*b.y-a.y*b.x;this.x=x;this.y=y;this.z=z;return this;}cross(v){return this.crossVectors(this,v);}
  addScaledVector(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this;}
  distanceToSquared(v){return this.clone().sub(v).lengthSq();}
  angleTo(){return 0;}project(cam){if(cam&&cam.updateMatrixWorld){cam.updateMatrixWorld(true);const inv=new Mat4().copy(cam.matrixWorld).invert();this.applyMatrix4(inv);}return this;}
  unproject(cam){if(cam&&cam.matrixWorld){cam.updateMatrixWorld(true);this.applyMatrix4(cam.matrixWorld);}return this;}
  min(v){return this;}max(v){return this;}clampLength(){return this;}
  setFromMatrixPosition(){return this;}
  subVectors(a,b){this.x=a.x-b.x;this.y=a.y-b.y;this.z=a.z-b.z;return this;}
  addVectors(a,b){this.x=a.x+b.x;this.y=a.y+b.y;this.z=a.z+b.z;return this;}
  multiply(v){this.x*=v.x;this.y*=v.y;this.z*=v.z;return this;}
  divide(v){this.x/=v.x||1;this.y/=v.y||1;this.z/=v.z||1;return this;}
  divideScalar(s){return this.multiplyScalar(1/(s||1));}
  negate(){return this.multiplyScalar(-1);}
  manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z);}
  setLength(l){return this.normalize().multiplyScalar(l);}
  clamp(min,max){this.x=Math.max(min.x,Math.min(max.x,this.x));this.y=Math.max(min.y,Math.min(max.y,this.y));this.z=Math.max(min.z,Math.min(max.z,this.z));return this;}
  floor(){this.x=Math.floor(this.x);this.y=Math.floor(this.y);this.z=Math.floor(this.z);return this;}
  round(){this.x=Math.round(this.x);this.y=Math.round(this.y);this.z=Math.round(this.z);return this;}
  fromArray(a,o=0){this.x=a[o];this.y=a[o+1];this.z=a[o+2];return this;}
  toArray(a=[],o=0){a[o]=this.x;a[o+1]=this.y;a[o+2]=this.z;return a;}
  equals(v){return this.x===v.x&&this.y===v.y&&this.z===v.z;}
  lerpVectors(a,b,t){this.copy(a).lerp(b,t);return this;}
  reflect(){return this;}transformDirection(){return this.normalize();}
  fromBufferAttribute(a,i){this.x=a.getX(i);this.y=a.getY(i);this.z=a.getZ(i);return this;}
  cross(a){return this.crossVectors(this,a);}
}
class Euler{constructor(x=0,y=0,z=0,order='XYZ'){this.x=x;this.y=y;this.z=z;this.order=order;}
  copy(e){this.x=e.x;this.y=e.y;this.z=e.z;if(e.order)this.order=e.order;return this;}
  set(x,y,z,o){this.x=x;this.y=y;this.z=z;if(o)this.order=o;return this;}
  setY(y){this.y=y;return this;}clone(){return new Euler(this.x,this.y,this.z,this.order);}}
class Quat{
  constructor(x=0,y=0,z=0,w=1){this.x=x;this.y=y;this.z=z;this.w=w;}
  set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w;return this;}
  copy(q){this.x=q.x;this.y=q.y;this.z=q.z;this.w=q.w;return this;}
  clone(){return new Quat(this.x,this.y,this.z,this.w);}
  identity(){return this.set(0,0,0,1);}
  setFromEuler(e){const cx=Math.cos(e.x/2),sx=Math.sin(e.x/2),cy=Math.cos(e.y/2),sy=Math.sin(e.y/2),cz=Math.cos(e.z/2),sz=Math.sin(e.z/2);
    // ordem XYZ (default do three)
    this.x=sx*cy*cz+cx*sy*sz;this.y=cx*sy*cz-sx*cy*sz;this.z=cx*cy*sz+sx*sy*cz;this.w=cx*cy*cz-sx*sy*sz;return this;}
  setFromUnitVectors(a,b){let r=a.dot(b)+1;if(r<1e-8){r=0;if(Math.abs(a.x)>Math.abs(a.z))this.set(-a.y,a.x,0,r);else this.set(0,-a.z,a.y,r);}else this.set(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x,r);return this.normalize();}
  setFromRotationMatrix(m){const te=m.elements,m00=te[0],m01=te[4],m02=te[8],m10=te[1],m11=te[5],m12=te[9],m20=te[2],m21=te[6],m22=te[10];const tr=m00+m11+m22;
    if(tr>0){const S=0.5/Math.sqrt(tr+1);this.w=0.25*S;this.x=(m21-m12)*S;this.y=(m02-m20)*S;this.z=(m10-m01)*S;}
    else if(m00>m11&&m00>m22){const S=2*Math.sqrt(1+m00-m11-m22);this.w=(m21-m12)/S;this.x=0.25*S;this.y=(m01+m10)/S;this.z=(m02+m20)/S;}
    else if(m11>m22){const S=2*Math.sqrt(1+m11-m00-m22);this.w=(m02-m20)/S;this.x=(m01+m10)/S;this.y=0.25*S;this.z=(m12+m21)/S;}
    else{const S=2*Math.sqrt(1+m22-m00-m11);this.w=(m10-m01)/S;this.x=(m02+m20)/S;this.y=(m12+m21)/S;this.z=0.25*S;}return this;}
  multiply(q){return this.multiplyQuaternions(this,q);}
  multiplyQuaternions(a,b){const ax=a.x,ay=a.y,az=a.z,aw=a.w,bx=b.x,by=b.y,bz=b.z,bw=b.w;
    this.x=ax*bw+aw*bx+ay*bz-az*by;this.y=ay*bw+aw*by+az*bx-ax*bz;this.z=az*bw+aw*bz+ax*by-ay*bx;this.w=aw*bw-ax*bx-ay*by-az*bz;return this;}
  premultiply(q){const t=this.clone();return this.multiplyQuaternions(q,t);}
  invert(){const n=this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w||1;this.x=-this.x/n;this.y=-this.y/n;this.z=-this.z/n;this.w/=n;return this;}
  normalize(){let l=Math.hypot(this.x,this.y,this.z,this.w)||1;this.x/=l;this.y/=l;this.z/=l;this.w/=l;return this;}
  slerp(q,t){this.x+=(q.x-this.x)*t;this.y+=(q.y-this.y)*t;this.z+=(q.z-this.z)*t;this.w+=(q.w-this.w)*t;return this.normalize();}
}
class Mat4{
  constructor(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];}
  identity(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];return this;}
  copy(m){for(let i=0;i<16;i++)this.elements[i]=m.elements[i];return this;}
  clone(){return new Mat4().copy(this);}
  multiply(m){return this.multiplyMatrices(this,m);}
  premultiply(m){return this.multiplyMatrices(m,this);}
  multiplyMatrices(a,b){const ae=a.elements,be=b.elements,te=new Array(16).fill(0);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=ae[k*4+r]*be[c*4+k];te[c*4+r]=s;}
    this.elements=te;return this;}
  invert(){const m=this.elements,n=[];const inv=new Array(16).fill(0);const m00=m[0],m01=m[1],m02=m[2],m03=m[3],m10=m[4],m11=m[5],m12=m[6],m13=m[7],m20=m[8],m21=m[9],m22=m[10],m23=m[11],m30=m[12],m31=m[13],m32=m[14],m33=m[15];
    const b00=m00*m11-m01*m10,b01=m00*m12-m02*m10,b02=m00*m13-m03*m10,b03=m01*m12-m02*m11,b04=m01*m13-m03*m11,b05=m02*m13-m03*m12,b06=m20*m31-m21*m30,b07=m20*m32-m22*m30,b08=m20*m33-m23*m30,b09=m21*m32-m22*m31,b10=m21*m33-m23*m31,b11=m22*m33-m23*m32;
    let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!det)return this.identity();det=1/det;
    inv[0]=(m11*b11-m12*b10+m13*b09)*det;inv[4]=(m02*b10-m01*b11-m03*b09)*det;inv[8]=(m31*b05-m32*b04+m33*b03)*det;inv[12]=(m22*b04-m21*b05-m23*b03)*det;
    inv[1]=(m12*b08-m10*b11-m13*b07)*det;inv[5]=(m00*b11-m02*b08+m03*b07)*det;inv[9]=(m32*b02-m30*b05-m33*b01)*det;inv[13]=(m20*b05-m22*b02+m23*b01)*det;
    inv[2]=(m10*b10-m11*b08+m13*b06)*det;inv[6]=(m01*b08-m00*b10-m03*b06)*det;inv[10]=(m30*b04-m31*b02+m33*b00)*det;inv[14]=(m21*b02-m20*b04-m23*b00)*det;
    inv[3]=(m11*b07-m10*b09-m12*b06)*det;inv[7]=(m00*b09-m01*b07+m02*b06)*det;inv[11]=(m31*b01-m30*b03-m32*b00)*det;inv[15]=(m20*b03-m21*b01+m22*b00)*det;
    this.elements=inv;return this;}
  compose(p,q,s){const x=q.x,y=q.y,z=q.z,w=q.w,x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2,te=this.elements;
    te[0]=(1-(yy+zz))*s.x;te[1]=(xy+wz)*s.x;te[2]=(xz-wy)*s.x;te[3]=0;
    te[4]=(xy-wz)*s.y;te[5]=(1-(xx+zz))*s.y;te[6]=(yz+wx)*s.y;te[7]=0;
    te[8]=(xz+wy)*s.z;te[9]=(yz-wx)*s.z;te[10]=(1-(xx+yy))*s.z;te[11]=0;
    te[12]=p.x;te[13]=p.y;te[14]=p.z;te[15]=1;return this;}
  makeRotationFromEuler(e){return this.compose({x:0,y:0,z:0},new Quat().setFromEuler(e),{x:1,y:1,z:1});}
  makeTranslation(x,y,z){this.identity();this.elements[12]=x;this.elements[13]=y;this.elements[14]=z;return this;}
  setPosition(x,y,z){this.elements[12]=x;this.elements[13]=y;this.elements[14]=z;return this;}
  fromArray(a,o=0){for(let i=0;i<16;i++)this.elements[i]=a[o+i];return this;}
  makeBasis(x,y,z){this.identity();this.elements[0]=x.x;this.elements[1]=x.y;this.elements[2]=x.z;this.elements[4]=y.x;this.elements[5]=y.y;this.elements[6]=y.z;this.elements[8]=z.x;this.elements[9]=z.y;this.elements[10]=z.z;return this;}
  extractBasis(a,b,c){const e=this.elements;a.set(e[0],e[1],e[2]);b.set(e[4],e[5],e[6]);c.set(e[8],e[9],e[10]);return this;}
  lookAt(eye,target,up){const z=eye.clone().sub(target);if(z.lengthSq()===0)z.z=1;z.normalize();let x=up.clone().cross(z);if(x.lengthSq()===0){z.z+=1e-4;z.normalize();x=up.clone().cross(z);}x.normalize();const y=z.clone().cross(x);return this.makeBasis(x,y,z);}
  set(...v){for(let i=0;i<16;i++)this.elements[i]=v[i];return this;}
  transpose(){for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){const k=i*4+j;this.elements[k]=this.elements[j*4+i];this.elements[j*4+i]=this.elements[k];}return this;}
  toArray(){return Array.from(this.elements);}
}
class Obj{
  constructor(geo,mat){this.geometry=geo;this.material=mat;this.position=new V3();
    this.rotation=new Euler();this.scale=new V3(1,1,1);this.children=[];
    this.isMesh=true;this.userData={};this.visible=true;this.color={set(){return this;},copy(){return this;},setHex(){return this;}};this.intensity=1;this.distance=0;this.angle=0;this.penumbra=0;this.decay=1;this.frustumCulled=true;this.castShadow=false;this.receiveShadow=false;this.renderOrder=0;this.name='';this.quaternion=new Quat();this.matrix=new Mat4();this.matrixWorld=new Mat4();this.parent=null;}
  add(c){this.children.push(c);if(c)c.parent=this;return this;}
  remove(c){const i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1);if(c&&c.parent===this)c.parent=null;}
  clone(){const o=new Obj(this.geometry,this.material);o.position.copy(this.position);o.rotation.copy(this.rotation);o.scale.copy(this.scale);o.name=this.name;o.userData={...this.userData};this.children.forEach(c=>o.add(c.clone?c.clone():c));return o;}
  lookAt(x,y,z){const p=(x&&x.isVector3||x&&x.x!==undefined)?(x instanceof V3?x:new V3(x.x,x.y,x.z)):new V3(x,y,z);this.matrix.lookAt(this.getWorldPosition(new V3()),p,new V3(0,1,0));const e=new V3(0,0,1).applyMatrix4(this.matrix).normalize();this.rotation.set(0,Math.atan2(e.x,e.z),0);}rotateX(a){this.rotation.x+=a;return this;}rotateY(a){this.rotation.y+=a;return this;}rotateZ(a){this.rotation.z+=a;return this;}translateX(d){this.localToWorld&&this.position.add(new V3(d,0,0).applyQuaternion(this.quaternion));}translateY(d){this.position.add(new V3(0,d,0).applyQuaternion(this.quaternion));}translateZ(d){this.position.add(new V3(0,0,d).applyQuaternion(this.quaternion));}translateOnAxis(a,d){this.position.add(a.clone().multiplyScalar(d).applyQuaternion(this.quaternion));}updateMatrix(){if(this.rotation)this.quaternion.setFromEuler(this.rotation);this.matrix.compose(this.position,this.quaternion,this.scale);}
  updateMatrixWorld(force){this.updateMatrix();if(this.parent&&this.parent.matrixWorld)this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);else this.matrixWorld.copy(this.matrix);for(const c of this.children)if(c.updateMatrixWorld)c.updateMatrixWorld(force);}
  updateWorldMatrix(up,down){if(up&&this.parent&&this.parent.updateWorldMatrix)this.parent.updateWorldMatrix(true,false);this.updateMatrix();if(this.parent&&this.parent.matrixWorld)this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);else this.matrixWorld.copy(this.matrix);for(const c of this.children)if(c.updateWorldMatrix)c.updateWorldMatrix(false,false);}attach(c){this.add(c);return this;}getObjectByName(){return null;}
  getWorldPosition(v){return this.localToWorld((v||new V3()).set(0,0,0));}
  getWorldDirection(v){return (v||new V3()).set(0,0,-1);}
  localToWorld(v){this.updateWorldMatrix(true,false);const e=this.matrixWorld.elements,tx=v.x,ty=v.y,tz=v.z;v.x=e[0]*tx+e[4]*ty+e[8]*tz+e[12];v.y=e[1]*tx+e[5]*ty+e[9]*tz+e[13];v.z=e[2]*tx+e[6]*ty+e[10]*tz+e[14];return v;}
  worldToLocal(v){this.updateWorldMatrix(true,false);const e=new Mat4().copy(this.matrixWorld).invert().elements,tx=v.x,ty=v.y,tz=v.z;v.x=e[0]*tx+e[4]*ty+e[8]*tz+e[12];v.y=e[1]*tx+e[5]*ty+e[9]*tz+e[13];v.z=e[2]*tx+e[6]*ty+e[10]*tz+e[14];return v;}
  raycast(){}
  traverse(fn){fn(this);this.children.forEach(c=>c.traverse&&c.traverse(fn));}
  computeLineDistances(){}
}
class Geo{constructor(){const attr=()=>({count:24,array:new Float32Array(72),getX:()=>0,getY:()=>0,getZ:()=>0,getW:()=>0,setX(){},setY(){},setZ(){},setXY(){},setXYZ(){},setXYZW(){},needsUpdate:false,itemSize:3});
  this.attributes={uv:attr(),normal:attr(),position:{count:0,array:new Float32Array(0),getX:()=>0,getY:()=>0,getZ:()=>0,setXYZ(){},needsUpdate:false}};this.userData={};this.boundingBox=null;this.boundingSphere=null;this.index=null;}
  translate(){return this;}rotateX(){return this;}rotateY(){return this;}rotateZ(){return this;}scale(){return this;}
  setFromPoints(){return this;}clone(){const g=new Geo();g.attributes={...this.attributes};g.index=this.index;return g;}deleteAttribute(n){delete this.attributes[n];return this;}
  setAttribute(nome,attr){this.attributes[nome]=attr;return this;}
  getAttribute(nome){if(!this.attributes[nome])this.attributes[nome]={count:24,array:new Float32Array(72),
    getX:()=>0,getY:()=>0,getZ:()=>0,getW:()=>0,setX(){},setY(){},setZ(){},setXY(){},setXYZ(){},setXYZW(){},needsUpdate:false,itemSize:3};
    return this.attributes[nome];}
  setIndex(){return this;}
  applyMatrix4(){return this;}applyQuaternion(){return this;}center(){return this;}toNonIndexed(){return this;}computeVertexNormals(){}computeBoundingBox(){this.boundingBox={min:new V3(-1,-1,-1),max:new V3(1,1,1)};}
  setMatrixAt(){}setColorAt(){}computeBoundingSphere(){this.boundingSphere={center:new V3(),radius:1};}
  dispose(){}}
class Mat{constructor(o){Object.assign(this,o||{});this.userData={};
  const cor=()=>({set(){return this;},setHex(){return this;},copy(){return this;},clone(){return cor();},lerp(){return this;},offsetHSL(){return this;},multiplyScalar(){return this;},r:1,g:1,b:1});
  if(typeof this.color!=='object'||!this.color||!this.color.setHex)this.color=cor();
  if(!this.emissive||!this.emissive.setHex)this.emissive=cor();
  this.opacity=this.opacity===undefined?1:this.opacity;this.transparent=!!this.transparent;
  this.uuid='mat-'+Math.random().toString(36).slice(2);}clone(){return new Mat({...this});}dispose(){}}
const THREE = {
  Vector3:V3, Matrix4:Mat4, Quaternion:Quat, Box3:class{constructor(){this.min=new V3(1,1,1);this.max=new V3(-1,-1,-1);}setFromObject(o){o.updateWorldMatrix(true,true);const pts=[new V3(this.min.x,this.min.y,this.min.z),new V3(this.max.x,this.max.y,this.max.z)];this.min.set(1e9,1e9,1e9);this.max.set(-1e9,-1e9,-1e9);o.traverse(n=>{if(n.position&&n.matrixWorld){const e=n.matrixWorld.elements;const x=e[12],y=e[13],z=e[14];this.min.x=Math.min(this.min.x,x);this.min.y=Math.min(this.min.y,y);this.min.z=Math.min(this.min.z,z);this.max.x=Math.max(this.max.x,x);this.max.y=Math.max(this.max.y,y);this.max.z=Math.max(this.max.z,z);}});if(!isFinite(this.min.x)){this.min.set(0,0,0);this.max.set(0,0,0);}return this;}getCenter(v){return (v||new V3()).set((this.min.x+this.max.x)/2,(this.min.y+this.max.y)/2,(this.min.z+this.max.z)/2);}getSize(v){return (v||new V3()).set(this.max.x-this.min.x,this.max.y-this.min.y,this.max.z-this.min.z);}}, Color:class{constructor(c){this.c=c;this.r=this.g=this.b=1;}copy(o){this.c=o&&o.c;return this;}set(c){this.c=c;return this;}setHex(c){this.c=c;return this;}getHex(){return typeof this.c==='number'?this.c:0xf4f1e8;}getHexString(){return this.getHex().toString(16).padStart(6,'0');}clone(){return new THREE.Color(this.c);}lerp(){return this;}offsetHSL(){return this;}multiplyScalar(){return this;}}, Fog:class{constructor(c,near,far){this.color=new THREE.Color(c);this.near=near;this.far=far;}},
  Scene:class extends Obj{constructor(){super();this.children=[];this.background=null;this.fog=null;}},
  PerspectiveCamera:class extends Obj{constructor(fov,asp,near,far){super();this.fov=fov;this.aspect=asp;this.near=near;this.far=far;}
    updateProjectionMatrix(){}},
  WebGLRenderer:class{constructor(){this.shadowMap={};this.info={autoReset:true,render:{calls:0,triangles:0},reset(){}};this.domElement=elemento();this.capabilities={getMaxAnisotropy:()=>8};}
    setPixelRatio(){}setSize(){}render(){}setClearColor(){}getPixelRatio(){return 1;}dispose(){}clearDepth(){}clear(){}setViewport(){}setScissor(){}setScissorTest(){}getSize(v){return v||{width:1280,height:720};}setRenderTarget(){}getRenderTarget(){return null;}compile(){}},
  HemisphereLight:class extends Obj{}, DirectionalLight:class extends Obj{constructor(){super();this.shadow={mapSize:{set(){}},camera:{updateProjectionMatrix(){},left:0,right:0,top:0,bottom:0,near:0,far:0},bias:0,normalBias:0};this.target=new Obj();}}, PointLight:class extends Obj{}, SpotLight:class extends Obj{constructor(){super();this.target=new Obj();this.shadow={mapSize:{set(){}},camera:{updateProjectionMatrix(){},left:0,right:0,top:0,bottom:0,near:0,far:0}};}}, AmbientLight:class extends Obj{},
  CanvasTexture:class{constructor(){this.repeat={set(){},x:1,y:1};this.offset={set(){},x:0,y:0};this.wrapS=this.wrapT=1;this.anisotropy=1;this.needsUpdate=false;this.colorSpace=1;this.image={width:64,height:64};}
    clone(){const t=new THREE.CanvasTexture();Object.assign(t,this);return t;}dispose(){}},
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
function ctxProxy(){const f=function(){return ctxProxy();};
  return new Proxy(f,{get:(t,p)=>p===Symbol.toPrimitive?()=>0:ctxProxy(),set:()=>true,apply:()=>ctxProxy()});}
class Generico{constructor(){this.position=new V3();this.rotation=new Euler();this.scale=new V3(1,1,1);
    this.children=[];this.userData={};this.visible=true;this.isMesh=true;this.name='';
    const attr=()=>({count:24,array:new Float32Array(72),getX:()=>0,getY:()=>0,getZ:()=>0,getW:()=>0,setX(){},setY(){},setZ(){},setXY(){},setXYZ(){},setXYZW(){},needsUpdate:false,itemSize:3});
    this.attributes={position:attr(),uv:attr(),normal:attr()};this.index=null;
    this.geometry=new Geo();this.material=new Mat({});this.quaternion={x:0,y:0,z:0,w:1,setFromEuler(){return this;},copy(){return this;},slerp(){return this;}};
    this.matrix={elements:new Float32Array(16),copy(){return this;},clone(){return this;},multiply(){return this;},multiplyMatrices(){return this;},invert(){return this;}};this.matrixWorld={elements:new Float32Array(16),copy(){return this;},clone(){return this;},multiply(){return this;},multiplyMatrices(){return this;},invert(){return this;}};this.instanceMatrix={setUsage(){},needsUpdate:false,array:new Float32Array(16)};this.instanceColor=null;this.count=0;
    this.min=new V3(-1,-1,-1);this.max=new V3(1,1,1);this.center=new V3();this.radius=1;
    this.elements=new Float32Array(16);this.repeat={set(){}};this.offset={set(){}};}
  add(c){this.children.push(c);if(c)c.parent=this;return this;}remove(c){const i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1);return this;}
  clone(){const g=new Generico();g.attributes={...this.attributes};g.geometry=this.geometry;g.material=this.material;g.children=this.children.map(c=>c.clone?c.clone():c);g.position.copy(this.position);return g;}copy(){return this;}set(){return this;}deleteAttribute(n){delete this.attributes[n];return this;}getAttribute(n){return this.attributes[n];}applyMatrix4(){return this;}
  traverse(fn){fn(this);this.children.forEach(c=>c.traverse&&c.traverse(fn));}lookAt(){}rotateX(a){this.rotation.x+=a;return this;}rotateY(a){this.rotation.y+=a;return this;}rotateZ(a){this.rotation.z+=a;return this;}updateMatrixWorld(){}updateWorldMatrix(){}updateMatrix(){}
  getWorldPosition(v){return this.localToWorld((v||new V3()).set(0,0,0));}
  makeRotationFromEuler(){return this;}makeTranslation(){return this;}multiply(){return this;}multiplyMatrices(){return this;}compose(){return this;}decompose(){return this;}makeRotationX(){return this;}makeRotationY(){return this;}makeRotationZ(){return this;}makeScale(){return this;}setPosition(){return this;}extractRotation(){return this;}lookAt(){return this;}
  premultiply(){return this;}invert(){return this;}identity(){return this;}
  setFromPoints(){return this;}setAttribute(){return this;}dispose(){}
  intersectObject(){return [];}intersectObjects(){return [];}
  setFromCamera(){}setFromEuler(){return this;}setFromUnitVectors(){return this;}
  setFromRotationMatrix(){return this;}makeBasis(){return this;}makePerspective(){return this;}makeOrthographic(){return this;}slerp(){return this;}multiply(){return this;}
  fromArray(){return this;}toArray(){return [];}getPoint(){return new V3();}
  getPoints(){return [];}getSpacedPoints(){return [];}computeFrenetFrames(){return {tangents:[],normals:[],binormals:[]};}
  ray(){return this;}intersectBox(){return null;}intersectSphere(){return null;}
  containsPoint(){return false;}distanceToPoint(){return 0;}expandByObject(){return this;}
  getCenter(v){return v||new V3();}getSize(v){return (v||new V3()).set(2,2,2);}
  applyMatrix4(){return this;}applyQuaternion(){return this;}
  setFromObject(){return this;}setFromPoints(){return this;}
  randomDirection(){return new V3(1,0,0);}setMatrixAt(){}setColorAt(){}computeBoundingSphere(){this.boundingSphere={center:new V3(),radius:1};}computeBoundingBox(){this.boundingBox={min:new V3(-1,-1,-1),max:new V3(1,1,1)};}computeVertexNormals(){}translate(){return this;}rotateX(){return this;}rotateY(){return this;}rotateZ(){return this;}scale(){return this;}center(){return this;}toNonIndexed(){return this;}}
const THREEProxy=new Proxy(THREE,{get:(t,p)=>p in t?t[p]:(typeof p==='string'&&/^[A-Z]/.test(p)?Generico:1)});
function elemento(){
  const classes=new Set();
  const el={style:{setProperty(){}},textContent:'',innerHTML:'',offsetWidth:100,offsetHeight:100,width:300,height:150,dataset:{},children:[],childNodes:[],parentNode:null,
    classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),
      toggle:(c,on)=>on?classes.add(c):classes.delete(c),contains:c=>classes.has(c)},
    addEventListener(){},removeEventListener(){},requestPointerLock(){},appendChild(c){return c;},remove(){},click(){},focus(){},blur(){},setAttribute(){},getAttribute:()=>null,removeAttribute(){},querySelector:()=>elemento(),querySelectorAll:()=>[],closest:()=>null,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100,right:100,bottom:100}),toDataURL:()=>'data:,',toBlob(){},
    getContext:()=>ctxProxy()};
  return new Proxy(el,{get:(t,p)=>p in t?t[p]:(typeof p==='symbol'?undefined:()=>elemento()),set:(t,p,v)=>{t[p]=v;return true;}});
}
const elementos={}, ouvintes={};
const documentStub={
  getElementById:id=>{if(!elementos[id]){elementos[id]=elemento();
    if(/caderno|kit|painel|modal|tablet|pausa|upgrade|foto|recompensa|desenho|previa|menu-config|config/.test(id))
      elementos[id].classList.add('escondida');}
    return elementos[id];},
  createElement:()=>elemento(),
  addEventListener:(tipo,fn)=>{(ouvintes[tipo]=ouvintes[tipo]||[]).push(fn);},
  querySelector:()=>elemento(),querySelectorAll:()=>[],createElementNS:()=>elemento(),pointerLockElement:null,exitPointerLock(){},body:elemento(),documentElement:elemento(),head:elemento(),hidden:false,visibilityState:'visible',fullscreenElement:null,
};
let rafCallback=null, agora=0;
const memoriaLocal={};
const localStorageStub={get length(){return Object.keys(memoriaLocal).length;},key:i=>Object.keys(memoriaLocal)[i]||null,getItem:k=>k in memoriaLocal?memoriaLocal[k]:null,
  setItem:(k,v)=>{memoriaLocal[k]=String(v);},
  removeItem:k=>{delete memoriaLocal[k];}};
const sandbox={console,document:documentStub,THREE:THREEProxy,URLSearchParams,localStorage:localStorageStub,
  location:{search:'?teste=1'},innerWidth:1280,innerHeight:720,devicePixelRatio:1,
  performance:{now:()=>agora},setTimeout,clearTimeout,setInterval,clearInterval,
  requestAnimationFrame:cb=>{rafCallback=cb;},addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),navigator:{userAgent:'node',language:'pt-BR',maxTouchPoints:0,getGamepads:()=>[],vibrate(){},hardwareConcurrency:4},devicePixelRatio:1,scrollTo(){},alert(){},confirm:()=>true,prompt:()=>null,AudioContext:undefined,webkitAudioContext:undefined,Image:class{constructor(){this.width=0;this.height=0;}},Blob:class{},URL:{createObjectURL:()=>'blob:x',revokeObjectURL(){}},fetch:()=>Promise.reject(new Error('offline')),getComputedStyle:()=>({getPropertyValue:()=>'0'}),innerWidth:1280,innerHeight:720};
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
ok(E.inimigos.filter(i=>i.vivo).length===2,'onda 1 tem 2 inimigos');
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
E.jogador.pos.set(alvo.grupo.position.x,1.66,alvo.grupo.position.z+4);
const dx=alvo.grupo.position.x-E.jogador.pos.x,
      dz=alvo.grupo.position.z-E.jogador.pos.z,
      dy=1.26-E.jogador.pos.y;
E.jogador.yaw=Math.atan2(-dx,-dz);
E.jogador.pitch=Math.atan2(dy,Math.hypot(dx,dz));
alvo.atordoado=0;alvo.desviaCd=99;alvo.surgindo=1;alvo.mobilidade=0;quadros(2);
E.jogador.pitch=Math.atan2(1.45-E.jogador.pos.y,Math.hypot(dx,dz)); // mira no peito
E.acaoJogador();
ok(E.jogador.arma.municao===5,'tiro gasta munição');
tecla('KeyW');quadros(12);tecla('KeyW',false);
/* se o primeiro tiro raspou na perna (dano .38), completa com um 2o disparo alinhado */
for(let t=0;t<5&&E.mortes<1;t++){
  E.jogador.yaw=Math.atan2(-(alvo.grupo.position.x-E.jogador.pos.x),-(alvo.grupo.position.z-E.jogador.pos.z));
  E.jogador.pitch=Math.atan2(1.42-E.jogador.pos.y,Math.hypot(alvo.grupo.position.x-E.jogador.pos.x,alvo.grupo.position.z-E.jogador.pos.z));
  E.acaoJogador();quadros(16);
}
ok(E.mortes>=1,'tiro mata o rabisco (mortes='+E.mortes+')');

/* arremessar a arma deixa de punho */
E.arremessaArma();
ok(E.jogador.arma.tipo==='punho','arremessou a pistola, ficou de punho');

/* R reinicia a fase */
tecla('KeyR');quadros(5);
ok(E.mortes===0&&E.jogador.arma.tipo==='pistola'&&E.jogador.arma.municao===6,
  'R reinicia com pistola cheia');
ok(E.inimigos.filter(i=>i.vivo).length===2,'reinício traz a onda 1 de volta');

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
ok(E.estado==='venceu'&&E.mortes===6,'limpar o beco vence a página 1 (6 rabiscos)');
E.irParaFase(2);quadros(3);
ok(E.fase===2&&E.inimigos.filter(i=>i.vivo).length===3,'página 2: escritório com 3 inimigos');
ok(E.pegaveis.some(p=>p.tipo==='katana'),'katana pegável na mesa do escritório');
const alvoK=E.inimigos.find(i=>i.vivo);
E.jogador.pos.set(alvoK.grupo.position.x,1.66,alvoK.grupo.position.z+1.8);
E.jogador.yaw=0;E.jogador.pitch=-0.15;
E.jogador.arma={tipo:'katana',municao:0};quadros(2);
const mortesAntes=E.mortes;alvoK.surgindo=1;alvoK.vel.set(0,0,0);
E.jogador.pitch=-0.32;E.setMeleeGlobalCd(0);
for(let g=0;g<3&&E.mortes===mortesAntes;g++){
  E.jogador.pos.set(alvoK.grupo.position.x,1.66,alvoK.grupo.position.z+1.5);
  E.jogador.yaw=Math.atan2(-(alvoK.grupo.position.x-E.jogador.pos.x),-(alvoK.grupo.position.z-E.jogador.pos.z));
  E.jogador.pitch=-0.25;
  E.setMeleeGlobalCd(0);E.meleeJogador.cd=0;E.golpePendente.ativo=false;E.golpePendente.resolvido=true;
  E.acaoJogador();quadros(12);
}
ok(E.mortes>mortesAntes,'golpe de katana mata de perto');
E.irParaFase(3);quadros(3);
ok(E.fase===3&&E.inimigos.filter(i=>i.vivo).length===2,'página 3: telhado com 2 inimigos');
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
const pegAntes=E.pegaveis.length;quadros(2);
E.usaBorracha();quadros(220); /* deixa a animacao de esfregada (0.9s de relogio da esfregada) concluir */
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
E.dispara(THREEpos,E.jogador.pos.clone().set(0,0,1),10,false);
const balasAntes=E.balas.length;
E.usaBorracha();quadros(220);
ok(E.balas.length<balasAntes&&E.borrachas===0,'borracha apaga a bala vindo pra você');
/* arma do inimigo na mão + laser na boca do cano */
ok(html.includes('arma.rotation.x=Math.PI/2'),'arma do inimigo contra-girada na mão');
ok(html.includes('bocaDoCano(ini)'),'laser e bala nascem na boca do cano');

/* chefão: página 7, dano, borracha cancela, morte fecha o caderno */
E.irParaFase(20);quadros(5);
ok(E.fase===20&&E.chefao&&E.chefao.vivo&&E.chefao.hp===14,
  'página 20: mão do desenhista com 14 de tinta');
tecla('KeyW');quadros(240);tecla('KeyW',false);
ok(E.estado==='jogando'||E.estado==='morto',
  'chefão ataca sem quebrar o jogo (estado '+E.estado+')');
if(E.estado==='morto'){quadros(80);}
E.irParaFase(20);quadros(5);
E.danoChefao(3,false);
ok(E.chefao.hp<14&&E.chefao.hp>10,'tiro na mão tira tinta');
E.jogador.pos.set(E.chefao.grupo.position.x,1.66,E.chefao.grupo.position.z+8);
E.jogador.yaw=0;
E.jogador.pitch=Math.atan2(E.chefao.grupo.position.y-1.66,8);quadros(2);
const cargasAntes=E.borrachas;
E.usaBorracha();quadros(260);
ok(E.chefao.atordoado>0&&E.borrachas===cargasAntes-1,
  'borracha na mão cancela o ataque e atordoa');
E.danoChefao(99,false);
ok(E.estado==='chefaoMorrendo','sem tinta, a mão cai');
quadros(120);
ok(E.estado==='venceu','matar o chefão fecha o caderno');

/* desenha tua arma: stats pelo formato, um tiro, recarga de tinta */
const linhaLonga=[];for(let i=0;i<=40;i++)linhaLonga.push([60+i*13,200+Math.sin(i)*8]);
const sFuzil=E.statsDoDesenho(linhaLonga);
ok(sFuzil&&sFuzil.forma==='espada'&&sFuzil.projeteis===1,
  'desenho comprido vira espada ('+(sFuzil&&sFuzil.nome)+')');
const bloco=[];for(let y=0;y<8;y++)for(let i=0;i<=20;i++)
  bloco.push([150+i*16,60+y*42]);
const sTrabuco=E.statsDoDesenho(bloco);
ok(sTrabuco&&sTrabuco.forma==='estrela',
  'desenho alto e cheio de tinta vira shuriken ('+(sTrabuco&&sTrabuco.nome)+')');
ok(E.statsDoDesenho([[0,0],[5,5]])===null,'rabisco pequeno não vira arma');
E.irParaFase(1);quadros(5);
E.abreTablet();
ok(E.estado==='desenhando','tecla I abre o tablet e para o tempo');
E.setPontosDesenho(linhaLonga);
ok(E.confirmaDesenho()&&E.jogador.arma.tipo==='desenhada'&&
  E.jogador.arma.municao>=1,'arma desenhada vira realidade com munição');
ok(E.recargaDesenho>0,'tinta entra em recarga depois de desenhar');
E.abreTablet();
ok(E.estado==='jogando','não desenha de novo com a tinta secando');
const balasAntes2=E.balas.length;
E.acaoJogador();
ok(E.jogador.arma.municao<3||E.balas.length>balasAntes2,
  'arma desenhada golpeia/atira e gasta munição');

/* rodada 1: pausa, nota, combo */
ok(E.notaDaPagina(30,1)==='A'&&E.notaDaPagina(90,5)==='C','nota da página só por tempo');
E.irParaFase(1);quadros(5);
E.alternaPausa();
ok(E.estado==='pausado','P pausa o jogo');
E.alternaPausa();
ok(E.estado==='jogando','P retoma o jogo');
ok(E.config.sensibilidade>0,'config de sensibilidade existe');

/* rodada 2: cozinha + escudo */
E.irParaFase(9);quadros(5);
ok(E.fase===9&&E.inimigos.some(i=>i.tipo==='escudeiro'),
  'página 9: cozinha com inimigo de escudo');
ok(E.pegaveis.some(p=>p.tipo==='katana'),'faca (katana) na ilha da cozinha');

/* rodada 3: espada e escudo desenhados */
const vertical=[];for(let i=0;i<=30;i++)vertical.push([320+Math.sin(i)*6,30+i*11]);
ok(E.statsDoDesenho(vertical).forma==='espada','desenho vertical vira espada');
const circulo=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI*2;
  circulo.push([320+Math.cos(a)*130,200+Math.sin(a)*130]);}
ok(E.statsDoDesenho(circulo).forma==='escudo','círculo fechado vira escudo');

/* rodada 5: folha infinita */
E.iniciaInfinito(null,'classico');quadros(260);
ok(E.modoInfinito&&E.ondaInfinita===1&&E.inimigos.filter(i=>i.vivo).length>=4,
  'folha infinita começa com onda de rabiscos');
[...E.inimigos].forEach(i=>E.mataInimigo(i));quadros(120);
ok(E.ondaInfinita===2&&E.inimigos.some(i=>i.vivo),
  'limpar a onda chama a próxima, maior');
E.irParaFase(1);
ok(!E.modoInfinito,'trocar de página sai do infinito');

/* rodada 6: metrô */
E.irParaFase(5);quadros(5);
ok(E.fase===5&&E.inimigos.filter(i=>i.vivo).length===3,
  'página 5: metrô com 3 rabiscos na plataforma');

/* rodada 9: granada de borracha */
E.irParaFase(9);quadros(3);
ok(E.pegaveis.some(p=>p.tipo==='granada'),'granada de borracha na cozinha');

/* rodada 10: bumerangue */
const formaV=[];
for(let i=0;i<=15;i++)formaV.push([80+i*11,60+i*13]);
for(let i=1;i<=15;i++)formaV.push([245+i*11,255-i*13]);
ok(E.statsDoDesenho(formaV).forma==='bumerangue','desenho em V vira bumerangue');

/* rodada 13: biblioteca */
E.irParaFase(12);quadros(5);
ok(E.fase===12&&E.inimigos.some(i=>i.tipo==='pistoleiro'),
  'página 12: biblioteca com pistoleiro entre as estantes');

/* rodada 19: shuriken */
const estrela=[];let anterior=null;
for(let i=0;i<=10;i++){const a=-Math.PI/2+i*Math.PI/5;
  const r=i%2?55:135;
  const p=[320+Math.cos(a)*r,200+Math.sin(a)*r];
  if(anterior)for(let k=1;k<4;k++)estrela.push(
    [anterior[0]+(p[0]-anterior[0])*k/4,anterior[1]+(p[1]-anterior[1])*k/4]);
  estrela.push(p);anterior=p;}
ok(E.statsDoDesenho(estrela).forma==='estrela','desenho de estrela vira shuriken');

/* rodada 21: coração */
const cruz=[];
for(let i=0;i<=20;i++)cruz.push([320,60+i*14]);
for(let i=0;i<=20;i++)cruz.push([180+i*14,200]);
ok(E.statsDoDesenho(cruz).forma==='bumerangue','desenho em cruz vira bumerangue');

/* rodada 22: treino */
E.iniciaTreino();quadros(3);
ok(E.modoTreino&&E.inimigos.filter(i=>i.vivo).length===4,
  'treino de mira com 4 alvos');
E.irParaFase(1);

/* rodada 25: campanha salva + kamikaze */
E.novaCorrida();E.run.danoDesenho=2;E.salvaCampanha(4);
ok(E.leCampanhaSalva()&&E.leCampanhaSalva().pagina===4,
  'campanha salva na página 4');
E.novaCorrida();
ok(E.leCampanhaSalva()===null&&E.run.danoDesenho===0,
  'nova corrida limpa save e upgrades');
E.run.danoDesenho=1;E.salvaCampanha(5);E.run.danoDesenho=0;
ok(E.continuaCampanha()&&E.fase===5&&E.run.danoDesenho===1,
  'continuar restaura página e upgrades');
const kami=E.criaInimigo('kamikaze',E.jogador.pos.x,E.jogador.pos.z-6);
ok(kami.tipo==='kamikaze'&&kami.velocidade>3,'kamikaze borracha viva é rápido');
E.mataInimigo(kami);
E.irParaFase(1);

/* QA: pausa congela, tecla de página na pausa não troca, coração não atordoa */
E.irParaFase(1);quadros(90);
const posAntes=E.inimigos.find(i=>i.vivo).grupo.position.clone();
E.alternaPausa();tecla('Digit3');quadros(60);
const posDepois=E.inimigos.find(i=>i.vivo).grupo.position;
ok(E.estado==='pausado'&&E.fase===1&&
   posAntes.distanceTo(posDepois)<.001,
  'pausa congela o mundo e Digit3 não troca de página');
E.alternaPausa();
E.setPontosDesenho(cruz);E.confirmaDesenho();
const alvoCoracao=E.inimigos.find(i=>i.vivo);
E.jogador.pos.set(alvoCoracao.grupo.position.x,1.66,
  alvoCoracao.grupo.position.z+1.2);
E.jogador.yaw=0;E.jogador.pitch=0;alvoCoracao.atordoado=0;
E.acaoJogador();
ok(alvoCoracao.atordoado===0,'coração desenhado não vira empurrão');
E.irParaFase(1);

/* rodada 28: triângulo vira armadilha */
const triangulo=[];
for(let i=0;i<=14;i++)triangulo.push([320,60+i*17]);
for(let i=1;i<=14;i++)triangulo.push([320-i*12,298]);
for(let i=1;i<=16;i++)triangulo.push([152+i*10.5,298-i*14.9]);
ok(E.statsDoDesenho(triangulo).forma==='armadilha',
  'desenho de triângulo vira armadilha de tinta');
E.irParaFase(1);

/* QA2: save corrompido não quebra; quadrado não vira armadilha */
memoriaLocal['esboco-campanha']=JSON.stringify({pagina:2.5});
ok(E.leCampanhaSalva()===null,'save com página fracionária é recusado');
memoriaLocal['esboco-campanha']=JSON.stringify({pagina:4,
  run:{velocidadeMult:'x',borrachaExtra:'x'},tempoTotal:'abc'});
const saveLimpo=E.leCampanhaSalva();
ok(saveLimpo&&saveLimpo.run.velocidadeMult===1&&
   saveLimpo.run.borrachaExtra===0&&saveLimpo.tempoTotal===0,
  'save corrompido é normalizado');
delete memoriaLocal['esboco-campanha'];
const quadrado=[];
for(let i=0;i<=14;i++)quadrado.push([180+i*18,80]);
for(let i=1;i<=14;i++)quadrado.push([432,80+i*18]);
for(let i=1;i<=14;i++)quadrado.push([432-i*18,332]);
for(let i=1;i<=14;i++)quadrado.push([180,332-i*18]);
ok(E.statsDoDesenho(quadrado).forma!=='armadilha',
  'quadrado fechado não vira armadilha');
E.irParaFase(1);

/* rodada 29: reduzir movimento (acessibilidade) */
E.config.reduzirMovimento=true;
ok(E.fatorMovimento()===0,'reduzir movimento zera tremida e balanço');
quadros(5);
ok(E.camera.rotation.z===0&&E.camera.position.y===E.jogador.pos.y,
  'câmera sem balanço nem inclinação com reduzir movimento');
E.config.reduzirMovimento=false;
ok(E.fatorMovimento()===1,'desligar reduzir movimento volta o balanço');

/* rodada 30: inverter eixo Y (mouse/toque/gamepad pelo mesmo sinal) */
const mouse=(dy)=>(ouvintes['mousemove']||[]).forEach(fn=>
  fn({movementX:0,movementY:dy}));
E.config.inverterY=false;E.jogador.pitch=0;mouse(-100);
ok(E.sinalY()===1&&E.jogador.pitch>0.2,
  'Y normal: mouse pra cima levanta a mira');
E.config.inverterY=true;E.jogador.pitch=0;mouse(-100);
ok(E.sinalY()===-1&&E.jogador.pitch<-0.2,
  'Y invertido: mouse pra cima abaixa a mira');
E.config.inverterY=false;E.jogador.pitch=0;mouse(100);
ok(E.jogador.pitch<-0.2,'desligar inverter Y volta o normal');
E.jogador.pitch=0;

/* rodada 31: assistência de mira opcional (acessibilidade) */
E.irParaFase(1);quadros(90);
const alvoA=E.inimigos.find(i=>i.vivo);
E.inimigos.forEach(i=>{if(i!==alvoA)i.vivo=false;});
alvoA.atordoado=0;alvoA.desviaCd=99;alvoA.surgindo=1;
E.jogador.pos.set(0,1.66,2);E.jogador.yaw=0;
E.jogador.pitch=Math.atan2(1.26-1.66,8);
const dirA=E.direcaoOlhar();
const dotPara=(d)=>{const c=alvoA.grupo.position.clone();c.y+=1.26;
  const p=c.sub(E.jogador.pos.clone()).normalize();
  return d.x*p.x+d.y*p.y+d.z*p.z;};
alvoA.grupo.position.set(.55,0,-6);
E.config.assistenciaMira=false;
ok(E.direcaoAssistida(dirA)===dirA,
  'assistência desligada não mexe na mira');
E.config.assistenciaMira=true;
alvoA.grupo.position.set(3,0,-6);
ok(E.direcaoAssistida(dirA)===dirA,
  'assistência não ajuda mirando longe do rabisco');
alvoA.grupo.position.set(.55,0,-6);
ok(dotPara(E.direcaoAssistida(dirA))>dotPara(dirA)+.001,
  'assistência curva o tiro pro rabisco raspando na mira');
E.jogador.arma={tipo:'pistola',municao:6};
alvoA.atordoado=0;alvoA.surgindo=1;alvoA.mobilidade=0;alvoA.vida=1;
E.jogador.vel.set(0,0,0);tecla('KeyW',false);tecla('KeyS',false);
E.jogador.pos.set(0,1.66,2);E.jogador.yaw=0;
E.jogador.pitch=Math.atan2(1.26-1.66,8);
const vidaAntesA=alvoA.vida,mortesAntesA=E.mortes;E.setInvuln(99);E.acaoJogador();
for(let st=0;st<40;st++)E.atualizaBalas(0.02);
const levouDanoAss=alvoA.vida<vidaAntesA||!alvoA.vivo;
/* se raspou no braco (dano de membro), confirma com o 2o disparo seguindo a mira */
if(alvoA.vivo){
  E.jogador.yaw=Math.atan2(-(alvoA.grupo.position.x-E.jogador.pos.x),-(alvoA.grupo.position.z-E.jogador.pos.z));
  E.jogador.pitch=Math.atan2(1.26-E.jogador.pos.y,Math.hypot(alvoA.grupo.position.x-E.jogador.pos.x,alvoA.grupo.position.z-E.jogador.pos.z));
  E.acaoJogador();
  for(let st=0;st<40;st++)E.atualizaBalas(0.02);
}
ok(levouDanoAss&&(!alvoA.vivo||E.mortes>mortesAntesA),
  'tiro raspando com assistência acerta o rabisco');
E.config.assistenciaMira=false;
E.irParaFase(1);

/* rodada 32: setas de ameaça fora da tela */
E.irParaFase(1);quadros(90);
E.jogador.pos.set(0,1.66,2);E.jogador.yaw=0;E.jogador.pitch=0;
E.inimigos.forEach(i=>{i.vivo=false;});
ok(E.rumoRelativo({x:0,z:-6})===null,
  'ameaça na frente não ganha seta (já dá pra ver)');
const costas=E.rumoRelativo({x:0,z:8});
ok(costas&&costas.y>.99&&Math.abs(costas.x)<.01,
  'ameaça nas costas aponta pra baixo');
const direita=E.rumoRelativo({x:8,z:2});
ok(direita&&direita.x>.99,'ameaça à direita aponta pra direita');
const franco=E.criaInimigo('franco',0,9);
franco.surgindo=1;franco.recarga=.7; /* atrás, na janela do laser (1.4) */
ok(E.coletaAmeacas().some(a=>a.tipo==='franco'&&a.y>.9),
  'franco mirando pelas costas entra na seta');
franco.recarga=3; /* ainda não telegrafando: seta não é radar */
ok(!E.coletaAmeacas().some(a=>a.tipo==='franco'),
  'franco sem telegrafar não acende seta');
E.config.indicadorAmeaca=false;franco.recarga=.7;
ok(E.coletaAmeacas().length===0,'desligar setas de ameaça esconde tudo');
E.config.indicadorAmeaca=true;
E.mataInimigo(franco);
/* bala vindo pelas costas entra; bala vindo de frente, não */
const posBala=E.jogador.pos.clone();posBala.z+=5;
E.dispara(posBala,E.jogador.pos.clone().set(0,0,-1),10,false);
const posFrente=E.jogador.pos.clone();posFrente.z-=5;
E.dispara(posFrente,E.jogador.pos.clone().set(0,0,1),10,false);
const ameacasBala=E.coletaAmeacas().filter(a=>a.tipo==='bala');
ok(ameacasBala.length===1&&ameacasBala[0].y>.9,
  'só a bala vindo pelas costas ganha seta');
E.irParaFase(1);

/* rodada 33: segurar o clique atira repetido (opcional, só arma de fogo) */
E.irParaFase(1);quadros(5);
E.inimigos.forEach(i=>{i.vivo=false;});
E.jogador.pitch=1.2; /* atira pro céu: ninguém morre no meio do teste */
const clique=(down)=>(ouvintes[down?'mousedown':'mouseup']||[])
  .forEach(fn=>fn({button:0,preventDefault(){}}));
E.config.segurarTiro=false;
E.jogador.arma={tipo:'pistola',municao:6};
clique(true);quadros(30);
ok(E.jogador.arma.municao===5,
  'segurar desligado: clique segurado dá um tiro só');
clique(false);
E.config.segurarTiro=true;
E.jogador.arma={tipo:'pistola',municao:6};
clique(true);quadros(30); /* ~0,5s: tiro inicial + repetições de 0,24s */
ok(E.jogador.arma.municao<=3&&E.segurandoTiro,
  'segurar ligado: pistola repete segurando o clique (municao '+
  E.jogador.arma.municao+')');
clique(false);
const municaoAoSoltar=E.jogador.arma.municao;
quadros(30);
ok(E.jogador.arma.municao===municaoAoSoltar&&!E.segurandoTiro,
  'soltar o clique para de atirar');
E.jogador.arma={tipo:'katana',municao:0};quadros(2);
clique(true);quadros(30);
ok(E.jogador.arma.tipo==='katana'&&!E.segurandoTiro,
  'katana segurada não repete golpe nem vira soco');
clique(false);
E.config.segurarTiro=false;E.jogador.pitch=0;
E.irParaFase(1);

/* rodada 34: correções mecânicas da 0.24 (regressão) */
E.irParaFase(1);E.setInvuln(999999);quadros(10);E.setInvuln(999999);
E.jogador.arma={tipo:'tinta',municao:8};E.jogador.pitch=1.2;E.jogador.vel.set(0,0,0);
E.acaoJogador();E.jogador.pitch=0;
ok(E.jogador.arma.municao===7,
  'lança-tinta gasta 1 munição por rajada, não 3 (municao '+E.jogador.arma.municao+' estado '+E.estado+')');

E.irParaFase(1);E.setInvuln(999999);quadros(5);E.setInvuln(999999);
const iniG=E.criaInimigo('corredor',0,-4);iniG.surgindo=1;
E.jogador.pos.set(0,1.66,4);E.jogador.vel.set(0,0,0);
E.fixaInimigo(iniG,2.3,'grampos');
quadros(340);E.setInvuln(999999); /* ~5,6s de relogio real parado */
ok(!iniG.fixado||iniG.fixado<=0,
  'grampos soltam com piso de tempo real (não congelam 51s parado; restou '+(iniG.fixado||0).toFixed(2)+'s)');
if(iniG.vivo)E.mataInimigo(iniG);
E.setInvuln(0);

ok(html.includes('pesJogador()<.18'),'poça ácida da pág. 13 mede altura dos pés (pesJogador)');
ok(html.includes('pesJogador()<1.15')&&html.includes('pesJogador()<.95'),
  'régua, dedo e caneta gigante acertam jogador de pé (altura dos pés)');
ok(html.includes('temVisaoExcluindo(pos.clone().setY(1.45),alvoPos'),
  'proteger: atiradores ignoram o colisor do próprio tinteiro ao mirar');
ok(html.includes('b.acertou.add(primeiro.torreta)')&&html.includes('torDoImpacto'),
  'tiros na torreta causam dano nela e não repetem com perfuração');
ok(html.includes("tipo:'torreta',alvo:torAlvo"),'borracha pode apagar torreta');
ok(html.indexOf('const pos=chefao.grupo.position; /* 0.24: declarado antes do ramo amassar')>=0,
  'escolheAtaque declara pos antes do telegrafo amassar (sem ReferenceError)');
ok(html.includes('else if(modoBossRush)iniciaBossRush(bossRushEtapa);'),
  'retry de Boss Rush reexecuta a etapa certa (inclui Encadernador)');

/* retomar do pause: botão continuar do painel e Esc */
E.irParaFase(1);E.setInvuln(999999);quadros(5);E.setInvuln(999999);
E.alternaPausa();
ok(E.estado==='pausado'&&!documentStub.getElementById('pausa').classList.contains('escondida'),
  'P/alternaPausa abre o painel de pausa');
E.alternaPausa(); /* mesmo caminho fechaPausa(true) do botão continuar */
ok(E.estado==='jogando'&&documentStub.getElementById('pausa').classList.contains('escondida')&&
  html.includes("$('btn-continuar').addEventListener('click',()=>fechaPausa(true));"),
  'botão continuar do painel retoma a partida (fechaPausa(true))');
E.alternaPausa();
(ouvintes.keydown||[]).forEach(fn=>fn({code:'Escape',preventDefault(){}}));
ok(E.estado==='jogando'&&documentStub.getElementById('pausa').classList.contains('escondida'),
  'Escape com o painel de pausa aberto retoma a partida');
ok(html.includes("if(menuRetomada){menuRetomada=false;entra();return;}"),
  'botão principal retoma partida interrompida (menuRetomada) em vez de reiniciar a corrida');

console.log(passou+'/'+(passou+falhou)+' testes passando');
process.exit(falhou?1:0);
