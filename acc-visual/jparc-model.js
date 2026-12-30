import * as L from './jparc-layout.js';
import {TAU,clamp,smooth,wrap} from './jparc-physics.js';
import {buildJPARCMachine,attach,jpColor as color} from './jparc-components.js';
import {buildLinac} from './jparc-linac.js';
import {buildKoto} from './jparc-koto-view.js';
import {kotoPoint,KOTO} from './jparc-koto.js';
import {jparcState} from './jparc-state.js';

const {RCS:R,MR:M,add,mul,normal}=L;
function annotations(kit){
 const list=[];
 function mark(en,zh,p,id,stages){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:stages.split(' ')});list.push(l);return l;
 }
 const source=(en,zh,x,id,stages)=>mark(en,zh,L.relative(L.linacFrame,[x,0,0]),id,stages);
 source('H⁻ source','H⁻ 离子源',.23,'source','source overview');
 source('LEBT','低能输运',1.25,'source','source');
 source('RFQ · 324 MHz','RFQ · 324 MHz',2.24,'rfq','rfq');
 source('DTL','漂移管',18,'drift-tubes','drift-tubes');
 source('SDTL · 191 MeV','SDTL · 191 MeV',122,'drift-tubes','drift-tubes');
 source('ACS · 400 MeV','ACS · 400 MeV',242,'acs','acs l3bt overview');
 mark('L3BT · 90°','L3BT · 90°',L.l3bt.point(.29),'l3bt','l3bt');
 mark('Carbon foil','碳剥离膜',L.foilFrame.center,'stripping','l3bt stripping painting');
 mark('RCS · 3 GeV','RCS · 3 GeV',R.straights[0].point(.87),'rcs-ramp','overview rcs-ramp destination');
 mark('RF · h = 2','射频 · h = 2',R.straights[2].point(.48),'rcs-ramp','rcs-ramp');
 mark('Pulse selector','脉冲分束磁铁',L.common.point(1),'destination','destination transfer');
 mark('3NBT · MLF','3NBT · MLF',L.mlf.point(.96),'destination','overview destination');
 mark('3-50BT', '3-50BT',L.transfer.point(.52),'transfer','transfer four-batches');
 mark('A · injection','A · 注入',M.at(L.mrIn),'mr-injection','overview four-batches mr-injection mr-ramp');
 mark('Septum','磁切割器',L.transfer.point(1-2.76/L.transfer.length),'mr-injection','mr-injection');
 for(const [i,u]of L.injectionKickers.entries())mark('K'+(i+1),'K'+(i+1),M.straights[0].point(u),'mr-injection','mr-injection');
 mark('MR · 30 GeV','MR · 30 GeV',M.at(.158),'mr-ramp','overview mr-ramp four-batches kicker-gap');
 mark('A · h = 18','A · 二次谐波',M.straights[0].point(.65),'rf-shaping','rf-shaping debunch');
 mark('C · h = 9','C · 基频',M.straights[2].point(.24),'rf-shaping','mr-ramp debunch rf-shaping');
 mark('C · fast extraction','C · 快引出',M.at(L.fxTurn),'fast-extraction','overview fast-extraction');
 mark('Abort', '束流终止',L.abort.point(1),'fast-extraction','fast-extraction');
 mark('B · slow extraction','B · 慢引出',M.at(L.sxTurn),'septa','overview resonance spill mr-ramp');
 mark('ESS', '静电切割器',L.extracted.point(.028),'septa','septa');
 mark('SMS', '磁切割器',L.extracted.point(.28),'septa','septa');
 mark('A-line','A 线',L.extracted.point(.68),'a-line','a-line spill');
 mark('T1 · Au','T1 · 金靶',L.T1,'target','a-line target');
 const detector=(en,zh,z,id,stages)=>mark(en,zh,L.relative(L.hadronFrame,kotoPoint(z)),id,stages);
 detector('KOTO', 'KOTO',KOTO.csi,'decay','overview decay');
 detector('Sweep magnet','扫束磁铁',KOTO.sweep+.75,'neutral','neutral');
 detector('CsI', 'CsI',KOTO.csi,'clusters','vertex');
 const hole=mark('Empty bucket','空桶',[0,0,0],'kicker-gap','kicker-gap debunch');
 return s=>{for(const l of list)l.visible=l.stages.includes(s.stage);if(s.gap)hole.position.fromArray(s.gap.p);};
}
function visualSize(s,b){
 if(s.stage==='overview')return b.path==='mr'?5.3:2.44;
 if(['four-batches','kicker-gap','mr-ramp','fast-extraction'].includes(s.stage))return 4.9;
 if(s.stage==='rcs-ramp')return 1.06;
 if(s.stage==='destination')return 1.33;
 if(s.stage==='transfer')return .45;
 if(s.stage==='l3bt')return .24+1.23*s.wide-.14*smooth((s.progress-.83)/.17);
 if(s.stage==='stripping')return .016;
 if(s.stage==='painting')return .082;
 if(s.stage==='mr-injection')return .082;
 if(s.stage==='rf-shaping')return .23;
 return .19;
}
export function buildJPARC(kit){
 const T=kit.THREE,machine=buildJPARCMachine(kit),linacFrame=attach(kit,L.linacFrame,'source'),hadronFrame=attach(kit,L.hadronFrame,'target');
 const linac=buildLinac(kit,linacFrame),koto=buildKoto(kit,hadronFrame),labels=annotations(kit);
 const bright=m=>{Object.assign(m.material,{transparent:true,depthWrite:false,depthTest:false,toneMapped:false});m.renderOrder=10;return m;};
 const protons=bright(kit.particles(600,1,color.proton)),hydrogen=bright(kit.particles(120,1,color.hydrogen));
 const coast=bright(kit.particles(210,1,color.proton)),flow=bright(kit.particles(128,1,color.proton)),electrons=bright(kit.particles(2,.035,color.electron));
 const injection=bright(kit.particles(48,.049,color.hydrogen));
 const gap=bright(new T.Mesh(new T.TorusGeometry(9,1.56,8,42),new T.MeshBasicMaterial({color:color.gap})));
 gap.rotation.x=Math.PI/2;kit.beam.add(gap);
 const transform=new T.Matrix4(),v=new T.Vector3(),id=new T.Quaternion(),scale=new T.Vector3();
 function deposit(mesh,p,r){
  const i=mesh.count;if(i>=mesh.userData.capacity)return;
  transform.compose(v.fromArray(p),id,scale.setScalar(r));mesh.setMatrixAt(i,transform);mesh.count++;
 }
 function packets(s){
  protons.count=hydrogen.count=0;
  for(const a of s.packets){
   const size=visualSize(s,a),charge=a.species==='hydrogen'?hydrogen:protons;
   const transverse=normal(a.d),length=size*(s.stage==='rf-shaping'?4.7+s.harmonicStrength*4:4.7);
   const count=s.stage==='stripping'?1:37;
   for(let i=0;i<count;i++){
    const angle=i*2.39996323,r=size*.85*Math.sqrt(i/count),z=length*(wrap(i*.41421356+.5)-.5);
    const p=add(add(add(a.p,mul(a.d,z)),mul(transverse,Math.cos(angle)*r)),[0,Math.sin(angle)*r,0]);
    deposit(charge,p,count===1?.044:size*.52);
   }
  }
  for(const m of [protons,hydrogen])m.instanceMatrix.needsUpdate=true;
  gap.visible=!!s.gap&&s.stage!=='rf-shaping';if(gap.visible)gap.position.fromArray(s.gap.p);
  kit.setParticles(electrons,s.electrons);
  const a=s.stage==='stripping'&&s.strip.charge<0;
  if(a){
   const r=1-smooth((s.progress-.439)/.061),angle=s.progress*TAU*3;
   kit.setParticles(electrons,[-1,1].map(sign=>add(s.focus,[.066*r*sign,.05*r*sign*Math.cos(angle),.05*r*sign*Math.sin(angle)])));
  }
 }
 const fields=Array.from({length:7},()=>{const a=kit.arrow([0,0,0],[1,0,0],.2,color.field);bright(a.line);bright(a.cone);return a;});
 function field(s){
  const u=s.progress,t=s.stage;
  let p,d,size,amplitude=s.pulse;
  if(t==='stripping'||t==='painting'){
   p=L.foilFrame.center;d=L.foilFrame.x;size=t==='painting'?.68:.21;amplitude=t==='painting'?s.painting.bump:0;
  }else if(t==='destination'||t==='transfer'){
   p=L.transfer.point(.014);d=L.transfer.tangent(.014);size=2.2;
  }else if(t==='mr-injection'){
   const path=M.straights[0],side=normal(path.tangent(0));
   fields.forEach((a,i)=>{
    a.visible=i<4&&amplitude>.015;if(!a.visible)return;
    a.position.fromArray(add(path.point(L.injectionKickers[i]),mul(side,-.40)));
    a.setDirection(v.fromArray(side));a.setLength(.77*amplitude,.2*amplitude,.14*amplitude);
   });
   return;
  }else if(t==='four-batches'){
   p=M.straights[0].point(.286);d=M.straights[0].tangent(0);size=t==='four-batches'?14:1.75;
  }else if(t==='fast-extraction'){
   p=M.straights[2].point(.62);d=M.straights[2].tangent(0);size=13;
  }else if(t==='septa'){
   p=L.extracted.point(.028);d=L.extracted.tangent(.028);size=.69;amplitude=smooth(u/.15)*(1-smooth((u-.32)/.14));
  }
  for(const [i,a]of fields.entries()){
   a.visible=!!p&&amplitude>.015;if(!a.visible)continue;
   const side=mul(normal(d),t==='fast-extraction'?-1:1);
   a.position.fromArray(add(add(p,mul(d,(i-3)*size*.36)),mul(side,-size)));
   a.setDirection(v.fromArray(side));a.setLength(size*amplitude,size*.24*amplitude,size*.19*amplitude);
  }
 }
 function update({stage,local}){
  const s=jparcState(stage,local),f=s.progress;world.state=s;
  machine.update(stage,f,s);linac.update(stage,f);koto.update(stage,f);
  linacFrame.visible=!s.koto;hadronFrame.visible=!s.linac;
  labels(s);packets(s);field(s);
  coast.count=flow.count=0;
  for(const p of s.coasting)deposit(coast,p,stage==='septa'?.114:2.27);
  if(s.painting){
   kit.setParticles(injection,s.flow);
   for(const [x,y]of s.painting.samples)deposit(coast,L.relative(L.foilFrame,[.86+.92*wrap(17*x+2*y),.23*y,.23*x]),.019);
  }else{
   kit.setParticles(injection,[]);
   for(const p of s.flow)deposit(flow,p,stage==='septa'?.131:stage==='a-line'?.238:2.1);
  }
  coast.instanceMatrix.needsUpdate=flow.instanceMatrix.needsUpdate=true;
  return s;
 }
 const world={machine,state:null,coast,gap,electrons,update};return world;
}
