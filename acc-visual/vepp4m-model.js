import {showerView} from './vepp5-shower.js';
import * as L from './vepp4m-layout.js';
import {TAU,clamp,smooth} from './vepp4m-physics.js';
import {transportState} from './vepp4m-state.js';
import {buildInjector} from './vepp4m-injector.js';
import {buildMainRing} from './vepp4m-ring-view.js';
import {SPIN,spinState} from './vepp4m-spin.js';
import {buildSpin} from './vepp4m-spin-view.js';
import {buildKedr} from './vepp4m-kedr-view.js';
import {kedrState} from './vepp4m-kedr.js';
import {colors} from './vepp5-hardware.js';
const {mainRing:M,add,mul,wrap}=L;
function annotations(kit){
 const list=[];
 function mark(en,zh,p,id,stages,kind='hardware'){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:stages.split(' '),kind});list.push(l);return l;
 }
 mark('VEPP-5 · e⁻','VEPP-5 · 电子枪',L.gun,'gun','gun overview');
 const foil=mark('Ta','钽靶',L.target,'conversion','conversion bypass capture');
 mark('430 MeV','430 MeV',L.secondary.point(.9),'capture','capture bypass');
 mark('DR · 27.4 m','阻尼环 · 27.4 m',L.DR.at(.35),'damping','damping p-transfer');
 mark('K-500','K-500',L.k500.point(.49),'k500','overview k500 p-transfer');
 mark('VEPP-3','VEPP-3',L.V3.at(.55),'v3-ramp','overview p-transfer v3-ramp');
 mark('Injection kicker','注入冲击磁铁',L.V3.at(L.v3In),'v3-injection','v3-injection k500');
 mark('RF · 8 MHz','射频 · 8 MHz',L.V3.straights[0].point(.775),'v3-ramp','v3-ramp');
 mark('RF · 72 MHz','射频 · 72 MHz',L.V3.straights[0].point(.132),'v3-ramp','v3-ramp');
 mark('Pulsed line','脉冲输运线',L.pulse.point(.62),'pulse-line','pulse-line p-transfer overview');
 mark('e⁺ injection','正电子注入',L.branches.positron.point(.789),'p-injection','p-injection pulse-line');
 mark('e⁻ injection','电子注入',L.branches.electron.point(.789),'e-injection','e-injection pulse-line');
 mark('5 RF cavities','5 台射频腔',M.at(9.078),'rf','ramp overview');
 mark('VEPP-4M','VEPP-4M',M.at(86),'ramp','ramp polarization overview');
 mark('KEDR','KEDR',M.ip,'merge','ramp polarization overview scan mass');
 mark('527 nm','527 nm',SPIN.source,'laser','overview polarization');
 mark('λ/4','四分之一波片',SPIN.plate,'laser','laser');
 mark('Pockels cell','普克尔斯盒',SPIN.cell,'laser','laser');
 mark('Laser × e⁻','激光 × 电子',SPIN.ip,'compton','compton');
 mark('GEM','GEM',SPIN.gem,'gem','compton gem');
 mark('Pb · 12 mm','铅 · 12 mm',SPIN.pb,'gem','gem');
 mark('RF depolarizer','射频退极器',SPIN.depolarizer,'depolarize','depolarize');
 const minus=mark('e⁻','e⁻',[0,0,0],'e-injection','separation rf merge','bunch');
 const plus=mark('e⁺','e⁺',[0,0,0],'p-injection','separation rf merge','bunch');
 return s=>{
  foil.position.fromArray(add(L.target,[0,s.targetHeight,0]));
  for(const l of list)l.visible=l.stages.includes(s.stage);
  for(const [name,l]of [['electron',minus],['positron',plus]]){
   const b=s.beams.find(v=>v.species===name);
   l.visible=l.visible&&!!b&&(s.stage!=='merge'||s.progress<.85);
   if(l.visible)l.position.fromArray(b.p);
  }
 };
}
export function buildV4(kit){
 const T=kit.THREE,injector=buildInjector(kit),ring=buildMainRing(kit),spin=buildSpin(kit);
 const kedrRoot=new T.Group();kedrRoot.position.fromArray(M.ip);kedrRoot.rotation.y=-Math.PI/2;
 kedrRoot.userData.chapter='merge';kit.equipment.add(kedrRoot);
 const kedr=buildKedr(kit,kedrRoot),labels=annotations(kit);
 const bright=m=>{Object.assign(m.material,{transparent:true,depthWrite:false,depthTest:false,toneMapped:false});m.renderOrder=10;return m;};
 const electrons=bright(kit.particles(144,1,colors.electron)),positrons=bright(kit.particles(72,1,colors.positron));
 const shower=showerView(kit),photons=bright(kit.particles(24,.008,0xffd22b)),debris=bright(kit.particles(32,.0045,colors.loss));
 const temp=new T.Object3D(),spins=Array.from({length:13},()=>{
  const a=kit.arrow([0,0,0],[0,1,0],.4,0x8652bf);bright(a.cone);bright(a.line);return a;
 });
 function beams(s){
  electrons.count=positrons.count=0;
  for(const b of s.beams){
   const m=b.species==='electron'?electrons:positrons,trans=L.unit([-b.d[2],0,b.d[0]]),v=new T.Vector3().fromArray(b.d).cross(new T.Vector3().fromArray(trans)).toArray();
   const w=b.width,n=57;
   for(let i=0;i<n;i++){
    const theta=i*2.39996323,r=Math.sqrt(i/n)*w*.73,z=b.length*(wrap(i*.41421356+.5)-.5);
    const p=add(add(b.p,mul(b.d,z)),add(mul(trans,r*Math.cos(theta)),mul(v,r*Math.sin(theta))));
    if(s.stage==='gun'&&p[2]>L.gun[2])continue;
    temp.position.fromArray(p);temp.scale.setScalar(w*.42);temp.updateMatrix();m.setMatrixAt(m.count++,temp.matrix);
   }
  }
  electrons.instanceMatrix.needsUpdate=positrons.instanceMatrix.needsUpdate=true;
  shower(s.shower);kit.setParticles(photons,s.photons);kit.setParticles(debris,s.debris);
  for(const [i,a]of spins.entries()){
   a.visible=s.stage==='polarization';if(!a.visible)continue;
   const b=s.beams[0],x=b.s-(2.85-2.41*s.detail)*i,up=(i*7)%13<Math.round(13*(1+s.spin.polarization)*.5);
   const length=4.8-3.98*s.detail,ink=up?0x8340c2:0x138392;
   a.position.fromArray(M.at(x));a.setColor(ink);
   a.setDirection(new T.Vector3(0,up?1:-1,0));a.setLength(length,.31*length,.205*length);
  }
 }
 function update({stage,local}){
  const s=transportState(stage,local),f=s.progress;
  if(['polarization','laser','compton','gem','depolarize'].includes(stage)){
   s.spin=spinState(stage,f);s.focus=({laser:SPIN.cell,compton:s.spin.gamma||SPIN.ip,gem:SPIN.gem,depolarize:SPIN.depolarizer})[stage]||M.center;
  }
  if(['collision','tracking','showers','trigger','reconstruction'].includes(stage)){
   s.kedr=kedrState(stage,f);s.focus=M.ip;
  }
  injector.update(s);ring.update(stage,f);spin.update(stage,f,s.spin);kedr.update(stage,f,s.kedr);
  labels(s);beams(s);world.state=s;return s;
 }
 const world={injector,ring,kedrRoot,kedr,spin,spins,electrons,positrons,photons,update,state:null};
 return world;
}
