import {converterEvent,driveMeV,foilEntry,foilExit,showerView} from './vepp5-shower.js';
import * as L from './vepp2000-layout.js';
import {STAGES,STARTS,TAU,clamp,smooth,wrap,bepRamp,roundBeam,dampingState,storedBeams} from './vepp2000-physics.js';
import {buildMachine,colors} from './vepp2000-components.js';
import {buildDetectorView,detectorTimeNS} from './vepp2000-detector-view.js';
import {acquisitionState,sndState} from './vepp2000-detector.js';
import {changingLine} from './esrf-components.js';

const {COLLIDER:C,BEP:B,DR:D,ROUTES:{positron:P,electron:E},cmdTurn:ip,add,mul,mix}=L;
const section=(f,a,b)=>clamp((f-a)/(b-a)),lerp=(a,b,t)=>a+(b-a)*t;
const durations=Object.fromEntries(STAGES.map(s=>[s.id,s.duration]));
const pulse=(f,t,w)=>smooth(1-Math.abs(f-t)/w);
const driverBend=L.join([L.driver,L.turnaround]),accelerator=L.join([L.converter,L.secondary]);
const first=.09*L.driver.length/driverBend.length;
const merge=.62,atMerge=id=>STARTS[id]+merge*durations[id];
const span=atMerge('electron-injection')-atMerge('positron-injection');
const turnsDuringFill=5+wrap(P.mergeTurn+E.mergeTurn-2*ip);
const phaseAfterInjection=E.mergeTurn-ip+.24;
function packet(species,path,u,spread=.024,length=.15){
 return {species,p:path.point(u),d:path.tangent(u),spread,length,tail:L.sample(t=>path.point(u-t*Math.min(.23,1.3/path.length)),36)};
}
function orbit(species,ring,turn,sign,name,spread=.055){
 return {species,ring:name,turn:wrap(turn),p:ring.at(turn),d:mul(ring.dir(turn),sign),spread,length:.32,tail:L.sample(t=>ring.at(turn-t*sign*.079),36)};
}
const pair=(phase)=>storedBeams(phase,ip).map(({species,turn})=>orbit(species,C,turn,L.ROUTES[species].sign,'collider'));
const drStart=r=>r===P?D.turn(4,.59):r.drTurn;
const drTurns=r=>3+wrap((r.exitTurn-drStart(r))*r.drSign);
const kickers={
 'dr-injection':[D.straights[4],.68,-1],
 'bep-injection':[B.straights[1],.54,1],
 'bep-extraction':[B.straights[3],.53,-1],
 'positron-injection':[P.branch,.935,1],
 'electron-injection':[E.branch,.935,-1]
};
function dampingBeam(r,f){
 const species=r===P?'positron':'electron';
 return orbit(species,D,drStart(r)+r.drSign*f*drTurns(r),r.drSign,'dr',.23*Math.exp(-2.2*f));
}
const rampStart=L.bepIn+.063,rampEnd=L.bepOut-.067;
function bepBeam(species,u,bump=0){
 const a=orbit(species,B,u,1,'bep');
 a.p=add(a.p,mul([-a.d[2],0,a.d[0]],bump));a.tail[0]=a.p;return a;
}
export function veppState(stage,local=0){
 const f=clamp(local/(durations[stage]||1)),now=STARTS[stage]+f*durations[stage];
 const s={stage,progress:f,beams:[],photons:[],loss:[],pulse:0,field:1};
 const put=b=>{s.beams.push(b);return b;},plus=(p,u,...args)=>put(packet('positron',p,u,...args)),minus=(p,u,...args)=>put(packet('electron',p,u,...args));
 function storedPlus(){put(orbit('positron',C,P.mergeTurn-turnsDuringFill*(now-atMerge('positron-injection'))/span,-1,'collider'));}
 if(stage==='overview')s.beams=pair(local*.055);
 if(stage==='gun'){
  minus(L.driver,.09*f**1.5,.044-.023*f,.25-.15*f);s.field=-1;
 }else if(stage==='driver'){
  const u=lerp(first,1,f);minus(driverBend,u,.026-.014*f,.31-.23*smooth(f*2));s.energy=driveMeV*section(u,first,L.driver.length/driverBend.length);s.field=-1;
 }else if(stage==='conversion'){
  const a=s.shower=converterEvent(L.converter,f,.36,.56,.65);
  if(a.incoming)minus(L.converter,foilEntry*f/.36,.013,.064);
  s.photons=a.photons;s.loss=a.lost;
  if(a.formed){
   const b=plus(L.converter,a.fraction,.005+.017*a.b+.033*Math.sin(Math.PI*a.b),.006+.114*a.b);
   b.tail=L.sample(u=>L.converter.point(lerp(a.fraction,foilExit,u)),28);
  }
 }else if(stage==='capture'){
  if(f<.18)plus(L.converter,lerp(.65,1,f/.18),.022,.12);
  else plus(L.secondary,section(f,.18,1),.023,.15);
  s.energy=430*section(f,.18,1);
 }else if(stage==='dr-injection'){
  if(f<.74)plus(P.drIn,f/.74,.024+.095*(f/.74)**5,.27);
  else put(orbit('positron',D,lerp(P.drTurn,drStart(P),section(f,.74,1)),-1,'dr',.12+.11*section(f,.74,1)));
  s.pulse=pulse(f,.74+.26*.32/.41,.052);
 }else if(stage==='damping'){
  s.field=-1;const a=put(dampingBeam(P,f));s.damping=dampingState(f);s.energy=430;
  // Each flash has its own fixed emission point. A photon continues
  // tangentially after the bunch has left that dipole.
  const distance=f*drTurns(P),n=192;
  for(let j=Math.floor(n*distance);j>=0&&j>n*distance-22;j--){
   const age=distance-j/n,t=drStart(P)-j/n;
   if(Math.hypot(...L.sub(D.dir(t),D.dir(t-.00001)))>.0001){
    s.photons.push(add(D.at(t),mul(D.dir(t),-age*D.length)));
   }
  }
 }else if(stage==='transfer'){
  if(f<.37)plus(P.drOut,f/.37);else plus(L.K500,.86*section(f,.37,1));s.energy=430;
 }else if(stage==='bep-injection'){
  s.pulse=pulse(f,.59+.41*(B.turn(1,.54)-L.bepIn)/.063,.13);
  if(f<.59)plus(L.K500,lerp(.86,1,f/.59));
  else put(bepBeam('positron',lerp(L.bepIn,rampStart,section(f,.59,1)),.055*Math.sin(Math.PI*section(f,.59,1))));
  s.energy=430;
 }else if(stage==='bep-ramp'){
  put(bepBeam('positron',lerp(rampStart,3+rampEnd,f)));s.ramp=bepRamp(f);s.energy=s.ramp.energyGeV*1000;
 }else if(stage==='bep-extraction'){
  s.pulse=pulse(f,.4*(B.turn(3,.53)-rampEnd)/.067,.135);
  if(f<.4)put(bepBeam('positron',lerp(rampEnd,L.bepOut,f/.4),.059*pulse(f,.235,.134)));
  else plus(L.feed,section(f,.4,1));s.energy=500;
 }else if(stage==='positron-injection'){
  s.pulse=pulse(f,merge*.935,.097);s.energy=500;
  if(f<merge)plus(P.branch,f/merge);else storedPlus();
 }else if(stage==='electron-bypass'){
  storedPlus();s.field=-1;
  if(f<.32)minus(L.turnaround,.38+.62*f/.32);
  else minus(accelerator,section(f,.32,1));
  s.energy=driveMeV+(430-driveMeV)*section(f,.32+.68*L.converter.length/accelerator.length,1);
 }else if(stage==='electron-chain'){
  storedPlus();s.energy=430;s.field=-1;
  if(f<.10)minus(E.drIn,f/.10,.023+.207*(f/.10)**5,.15+.17*f/.10);
  else if(f<.35)put(dampingBeam(E,section(f,.10,.35)));
  else if(f<.45)minus(E.drOut,section(f,.35,.45));
  else if(f<.61)minus(L.K500,section(f,.45,.61));
  else if(f<.9){const u=section(f,.61,.90);put(bepBeam('electron',lerp(L.bepIn,2+L.bepOut,u)));s.energy=1000*bepRamp(u).energyGeV;}
  else{minus(L.feed,section(f,.9,1));s.energy=500;}
 }else if(stage==='electron-injection'){
  s.pulse=pulse(f,merge*.935,.097);s.energy=500;
  if(f<merge){storedPlus();minus(E.branch,f/merge);}
  else s.beams=pair(E.mergeTurn-ip+.24*section(f,merge,1));
 }else if(stage==='storage'){s.field=-1;s.beams=pair(lerp(phaseAfterInjection,3-1.25/C.length,f));}
 else if(stage==='round-beams'){
  s.z=1.25*(2*f-1);s.beams=pair(s.z/C.length);s.round=roundBeam(s.z);
  for(const a of s.beams){a.length=.151;a.spread=s.round.sigmaX*124;a.tail=[];}
 }else if(stage==='encounters')s.beams=pair(lerp(1.25/C.length,2-.73/C.length,f));
 else if(stage==='snd')s.snd=sndState(f);
 return s;
}

function detectorFrame(kit,frame,id){
 const T=kit.THREE,g=new T.Group();
 g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...[frame.x,frame.y,frame.z].map(a=>new T.Vector3(...a))));
 g.position.fromArray(frame.center);g.userData.chapter=id;kit.equipment.add(g);return g;
}
function labels(kit){
 const list=[];
 function mark(en,zh,p,id,stages){
  const l=kit.label(en,p);Object.assign(l,{zh,chapter:id,stages:stages.split(' ')});list.push(l);
 }
 mark('VEPP-5 · gun','VEPP-5 · 电子枪',L.gun,'gun','gun driver overview');
 mark('Buncher','聚束段',L.driver.point(.085),'driver','gun');
 mark('280 MeV','280 MeV',L.driver.point(.915),'driver','driver');
 mark('Ta · converter','钽转换靶',L.target,'conversion','conversion');
 mark('Ta · out','钽靶移出',add(L.target,[0,.31,0]),'electron-bypass','electron-bypass');
 mark('Capture coil','俘获线圈',L.converter.point(.64),'capture','conversion capture');
 mark('430 MeV','430 MeV',L.secondary.point(.95),'capture','capture dr-injection');
 mark('Damping ring','阻尼环',D.straights[0].point(.74),'damping','overview damping electron-chain');
 mark('e⁺ injection','e⁺ 注入',D.at(P.drTurn),'dr-injection','dr-injection');
 mark('10.94 MHz', '10.94 MHz', D.straights[2].point(.5),'damping','damping transfer');
 mark('K-500', 'K-500',L.K500.point(.49),'transfer','overview transfer electron-chain');
 mark('BEP · booster','BEP · 增强器',B.straights[9].point(.5),'bep-ramp','overview bep-ramp electron-chain');
 mark('Injection kicker','注入冲击磁铁',B.at(L.bepIn),'bep-injection','bep-injection transfer');
 mark('BEP · RF','BEP · 射频腔',B.straights[7].point(.5),'bep-ramp','bep-ramp');
 mark('Extraction','引出',B.at(L.bepOut),'bep-extraction','bep-extraction bep-ramp');
 mark('e⁺','e⁺',P.branch.point(.45),'positron-injection','positron-injection');
 mark('e⁻','e⁻',E.branch.point(.45),'electron-injection','electron-injection');
 mark('VEPP-2000', 'VEPP-2000',C.straights[2].point(.5),'storage','overview storage');
 mark('172 MHz','172 MHz',L.RF,'storage','storage');
 mark('CMD-3','CMD-3',L.CMD,'annihilation','overview encounters storage');
 mark('SND','SND',L.SND,'snd','overview encounters storage');
 mark('Final focus','末端聚焦',L.localPoint(L.cmdFrame,0,.18,-1.05),'round-beams','round-beams');
 mark('IP · CMD-3','对撞点 · CMD-3',L.CMD,'annihilation','round-beams');
 return stage=>{for(const l of list)l.visible=l.stages.includes(stage);};
}
export function buildVEPP2000(kit){
 const T=kit.THREE,machine=buildMachine(kit),detector=buildDetectorView(kit,detectorFrame(kit,L.cmdFrame,'annihilation'),detectorFrame(kit,L.sndFrame,'snd')),annotate=labels(kit);
 const front=m=>{m.material.transparent=true;m.material.depthTest=false;m.material.depthWrite=false;m.material.toneMapped=false;m.renderOrder=12;return m;};
 const flying={};
 for(const name of ['positron','electron']){
  const mesh=front(kit.particles(96,1,colors[name])),line=changingLine(kit,colors[name],kit.beam,48,.85);
  front(line.mesh);line.mesh.renderOrder=11;flying[name]={mesh,line};
 }
 const shower=showerView(kit),sparks=front(kit.particles(40,.013,colors.photon)),loss=front(kit.particles(32,.0045,colors.loss));
 const arrows=Array.from({length:5},()=>{const a=kit.arrow([0,0,0],[1,0,0],.25,colors.field);front(a.line);front(a.cone);return a;});
 const envelopes=Array.from({length:4},()=>changingLine(kit,0x7351ad,kit.beam,100,.66));
 const crossSections=Array.from({length:2},(_,i)=>changingLine(kit,i?colors.positron:colors.electron,kit.beam,70,.97));
 function showFocus(s){
  const on=s.stage==='round-beams';
  envelopes.forEach((g,i)=>{
   g.mesh.visible=on;if(on)g.set(L.sample(f=>{const z=f*2.5-1.25,r=roundBeam(z).sigmaX*124;return L.localPoint(L.cmdFrame,r*Math.cos(i*TAU/4),r*Math.sin(i*TAU/4),z);},84));
  });
  crossSections.forEach((g,i)=>{
   g.mesh.visible=on;if(on)g.set(L.sample(f=>L.localPoint(L.cmdFrame,s.beams[i].spread*Math.cos(f*TAU),s.beams[i].spread*Math.sin(f*TAU),i?-s.z:s.z)));
  });
 }
 function showKicker(s){
  const on=s.pulse>.001;
  let p,d;
  if(on){
   const [path,u,v]=kickers[s.stage],t=path.tangent(u);
   p=path.point(u);d=L.unit([-t[2]*v,0,t[0]*v]);
  }
  arrows.forEach((a,i)=>{
   a.visible=on;if(!on)return;
   a.position.fromArray(add(add(p,mul(d,-.31)),mul([d[2],0,-d[0]],(i-2)*.079)));
   a.setDirection(new T.Vector3(...d));a.setLength(.29*s.pulse,.069*s.pulse,.049*s.pulse);
  });
 }
 function cloud(a,s){
  const group=flying[a.species],m=group.mesh,wide=a.ring||s.stage==='overview',round=s.stage==='round-beams',r=round?.006:s.stage==='electron-chain'?.078:wide?.047:['gun','conversion'].includes(s.stage)?.007:.016;
  const points=[],transverse=L.unit([-a.d[2],0,a.d[0]]),n=round?96:56;
  for(let i=0;i<n;i++){
   const angle=i*2.39996,rad=a.spread*Math.sqrt(i/n),dz=(wrap(i*.41421356)-.5)*a.length;
   let p=add(add(a.p,mul(transverse,rad*Math.cos(angle))),[0,rad*Math.sin(angle),0]);
   p=add(p,mul(a.d,dz));if(s.stage==='gun'&&p[0]>L.gun[0])continue;
   points.push(mul(p,1/r));
  }
  m.scale.setScalar(r);kit.setParticles(m,points);group.line.set(a.tail);m.visible=true;group.line.mesh.visible=true;
 }
 const world={machine,detector,state:null,update({stage,local}){
  const s=veppState(stage,local),f=s.progress;world.state=s;
  machine.update(stage,f,s.field);detector.update(stage,f);annotate(stage);
  for(const g of Object.values(flying)){g.mesh.visible=false;g.line.mesh.visible=false;}
  for(const b of s.beams)cloud(b,s);
  sparks.material.color.setHex(s.shower?0xffd22b:colors.photon);sparks.scale.setScalar(s.shower?.62:2.25);
  shower(s.shower);kit.setParticles(sparks,s.photons.map(p=>mul(p,1/sparks.scale.x)));kit.setParticles(loss,s.loss);showKicker(s);showFocus(s);
  if(['annihilation','drift','transverse-fit','longitudinal','calorimeter','event'].includes(stage)){
   s.acquisition=acquisitionState(detectorTimeNS(stage,f),detector.event);
   if(stage==='event'||(['transverse-fit','longitudinal'].includes(stage)&&f>=.42))s.fit=detector.fit;
  }
  return s;
 }};
 return world;
}
