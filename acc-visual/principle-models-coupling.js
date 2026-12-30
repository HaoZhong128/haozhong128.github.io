import {couplingState} from './principle-coupling.js';
import {updatePrincipleTrail} from './principle-trail-cache.js';
const teal=0x008e96,blue=0x1763d5,gold=0xb87816,gray=0x8da8bf,SCALE=7000;
export function buildCoupling(kit){
 const {THREE}=kit,magnet=new THREE.Group();kit.equipment.add(magnet);magnet.position.x=-3;magnet.name='coupling-quadrupole';
 kit.box(0,-1.8,0,11,.16,3.6,0xdce6ef);kit.line([[-5,0,0],[5,0,0]],gray,kit.equipment,.4);
 const a=.7/Math.sqrt(2);
 for(const [y,z] of [[a,a],[-a,-a],[a,-a],[-a,a]]){kit.box(0,y,z,.65,.35,.35,y*z>0?gold:blue,magnet);kit.box(0,y*1.3,z*1.3,.45,.4,.4,0xb57d58,magnet);}
 for(const x of [-5,5]){const hoop=new THREE.Mesh(new THREE.TorusGeometry(1,.06,8,48),new THREE.MeshStandardMaterial({color:gray}));hoop.rotation.y=Math.PI/2;hoop.position.x=x;kit.equipment.add(hoop);kit.box(x,-1.4,0,.2,.65,.5,gray);}
 const beam=kit.particles(96,.06);beam.name='coupling-cohort';
 const rayLayer=kit.layer('trails','电子轨迹'),rays=Array.from({length:8},()=>{const l=kit.line([[0,0,0],[0,0,0]],teal,rayLayer,.25);l.userData.trail=true;return l;});
 const scan=kit.box(-5,0,0,.025,5.5,5.5,teal,kit.layer('diagnostic','诊断切面'),{transparent:true,opacity:.035});
 const kickLayer=kit.layer('kick','代表粒子踢角'),arrows=[-1,1].map(sign=>kit.arrow([-3,sign*Math.sqrt(5e-9)*SCALE,0],[0,0,-sign],.8,gold,kickLayer));
 kit.label('Δx′ / Δy′',[-3,1.5,0],kickLayer);kit.label('薄透镜',[-3,-2.2,0]);kit.label('下游屏幕',[5,-2.2,0]);
 const axes=kit.layer('axes','横向坐标');kit.arrow([5,0,0],[0,1,0],1.7,teal,axes);kit.arrow([5,0,0],[0,0,1],1.7,blue,axes);kit.label('x',[5,1.9,0],axes);kit.label('y',[5,0,1.9],axes);
 const info=kit.label('',[0,0,0],kit.root,{placement:'readout'});
 const world=(s,p)=>[-3+2*s,p[0]*SCALE,p[2]*SCALE];
 return {camera:{position:[10,8,17],target:[0,0,0]},caption:'转动四极磁铁使一个平面的位置产生另一个平面的踢角。单个束团经过薄透镜后漂移到屏幕；横向 ×7000，纵向 2 单位/m。金箭头仅表示代表粒子的踢角方向。',update(r,time,o={}){
  const state=couplingState(r,time);magnet.rotation.x=r.params.roll*Math.PI/180;scan.position.x=-3+2*state.s;
  kit.setParticles(beam,state.particles.map(p=>world(state.s,p)));
  let states;const sampled=()=>states??=Array.from({length:81},(_,i)=>couplingState(r,i/80*24));
  rays.forEach((line,i)=>updatePrincipleTrail(kit,line,r,()=>sampled().map(q=>world(q.s,q.particles[i*11])),o));
  arrows.forEach((arrow,i)=>{const sign=i?1:-1;arrow.visible=r.params.strength>0;arrow.setDirection(new THREE.Vector3(0,-r.normal*sign,-r.skew*sign).normalize());arrow.setLength(.15+1.5*r.params.strength,.2,.12);});
  info.text='s = '+state.s.toFixed(2)+' m · θ = '+r.params.roll.toFixed(0)+'°\nεₓ = '+(state.emittanceX*1e9).toFixed(3)+' · εᵧ = '+(state.emittanceY*1e9).toFixed(3)+' nm·rad\n√detΣ = '+(state.volume4D*1e18).toFixed(3)+' (nm·rad)²';
 }};
}
