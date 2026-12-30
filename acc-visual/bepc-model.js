import {tools,sides,series} from './facility-hardware.js';
import {ringPoint,rfLocations,injectionAxis,sourcePoint,flightPoint,RING_PLAN_LENGTH as L} from './bepc-layout.js';
import {sourceArc,arrive,clamp,frac,ease,interp,injectionFrame,storagePhase,ringPulse,filled,U} from './bepc-machine.js';
import {buildBes} from './bepc-bes.js';
import {buildHardware} from './bepc-hardware.js';
import {BEPC_COLORS as C} from './bepc-components.js';
import {TAU} from './bepc-physics.js';
export {buildDetector,buildEventModel} from './bepc-event-model.js';
export function setModelLine(T,line,pts){
 const a=line.geometry.getAttribute('position');
 if(a?.count===pts.length){
  for(let i=0;i<pts.length;i++)a.setXYZ(i,...pts[i]);
  a.needsUpdate=true;line.frustumCulled=false;
 }else {line.geometry.dispose();line.geometry=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p)));}
}
const {sin,cos}=Math;
const photon=0xec9c00,storedColor=0x008c82;
const color=q=>q<0?C.electron:C.positron;
const dsource=([x,y,z],f)=>[x,y+f,z];
const copyAlpha=(g,factor)=>g.traverse(o=>{
 if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){
  const d=m.userData;
  if(d.alpha===undefined){d.alpha=m.opacity;d.trans=m.transparent;d.write=m.depthWrite;}
  const transparent=factor<1||d.trans;if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true;}
  m.opacity=d.alpha*factor;m.depthWrite=d.write&&factor===1;
 }
});
export function sourceParticles(s){
 const z=s.point[2],p=s.phase;
 const electrons=[],photons=[],positrons=[],secondary=[];
 if(s.electronsVisible){
  const zp=sourcePoint(s.electronX)[2];
  const envelope=s.q>0?.009-.006*ease(p,2.46,3):.016-.008*ease(p,0,1.1);
  for(let i=0;i<36;i++){
   const d=(i-17.5)/35,t=d*.106;
   const longitudinal=zp>312.14?arrive(t,zp)*.24:d*.0062;
   electrons.push([envelope*sin(i*3.1),envelope*cos(i*1.88),zp+longitudinal*ease(p,0,.26)]);
  }
 }
 if(s.photonsVisible){
  const x=sourcePoint(s.photonX)[2];
  for(let i=0;i<13;i++)photons.push([0,.0015*sin(3*i),x+.010*sin(i)]);
 }
 if(s.positronsVisible){
  // Helical capture envelope, contracting as the longitudinal momentum grows.
  // Both signs feel solenoid focusing. Only the accepted e+ RF phase is followed.
  for(let i=0;i<30;i++){
   const a=(263.96-z)*4.9+.198*i,r=(.044-.035*ease(p,5,7))*ease(p,4,4.75);
   positrons.push([r*cos(a),r*sin(a),z+.008*sin(i)*ease(p,4,4.32)]);
  }
  if(s.rejectedVisible){
   const r=.050*ease(p,4,4.68);
   for(let i=0;i<11;i++){
    const a=(z-263.96)*4.9+.088*i+3.35;
    secondary.push([r*cos(a),r*sin(a),z+.001*i+.427*ease(p,5,6.8)]);
   }
  }
 }
 return {electrons,photons,positrons,secondary};
}
export function buildBepcModel(kit){
 const {T,group,channel,pulse,trace}=tools(kit,kit.equipment);
 const groups={},beamGroups={},tags=[];
 for(const key of ['sources','injection','rings','interaction','detector']){
  groups[key]=group(key,key);
  beamGroups[key]=group(key,key,[0,0,0],null,kit.beam);
 }
 const H=buildHardware(kit,groups),event=buildBes(kit,groups.detector,beamGroups.detector);
 function label(g,text,p,overview=false){
  const l=kit.label(text,p,g);l.overview=overview;return l;
 }
 const {sources,injection,rings,interaction}=groups;
 const src=beamGroups.sources,xi=beamGroups.injection,orbit=beamGroups.rings;
 const particleSet={
  electrons:channel(src,C.electron,36),photons:channel(src,photon,13),
  positrons:channel(src,C.positron,30),secondary:channel(src,C.electron,11,.83)
 };
 const selected=label(src,'e⁻ 电子',[0,0,0]);
 const cable=label(src,'e⁻ 电子',[0,0,0]);
 const linac=label(sources,'直线加速器 · 202 m',[0,2.6,210],true);
 const sourceLabels=[
  ['电子枪 · 阴极与引出电极',[0,.082,313.71]],
  ['预聚束器',[0,.129,312.49]],['钨靶 · 8 mm',[0,.079,264]],
  ['磁通集中器',[0,.126,263.808]],['七段捕获螺线管',[0,.294,260.027]],
  ['射频加速结构',[0,.409,229.14]]
 ].map(([s,p])=>label(sources,s,p));
 const focusTag=label(interaction,'BESⅢ / 南侧 IP',[0,3.24,0],true);
 const trunk=label(injection,'公共输运段',[0,1.24,96],true);
 const north=label(rings,'北侧交叉 · 局部垂直分离',[0,1.072,64]);
 const N=label(rings,'北 · N',[0,1,40]);
 kit.arrow([0,0,30],[0,0,1],7,0x829caf,rings);
 const species=sides.map(q=>{
  const c=color(q);
  const k={q,c,all:channel(orbit,c,120,.82),lead:channel(orbit,c,14),halo:channel(orbit,c,1,.25,10),
   incoming:channel(xi,c,14),stored:channel(xi,storedColor,12,.84),bump:trace(xi,series(93,()=>[0,0,0]),storedColor,.95),
   joining:label(xi,q<0?'e⁻ 电子':'e⁺ 正电子',[0,0,0]),storage:label(xi,'储存束',[0,0,0]),
   kicker:label(xi,'双冲击磁铁',[0,0,0]),septum:label(xi,'隔板磁铁',injectionAxis(q,-.254,.139)),
   bearer:label(injection,q<0?'东侧电子注入 · BER':'西侧正电子注入 · BPR',injectionAxis(q,0),true),
   rf:label(rings,q<0?'东侧双腔 · BER':'西侧双腔 · BPR',ringPoint(q,rfLocations(q)[0])),
   mark:label(rings,q<0?'电子环 · e⁻':'正电子环 · e⁺',[q*40,1.1,21]),
   scq:label(interaction,'SCQ',[-q*1.096,.25,.004]),q1:label(interaction,'Q1A / Q1B',[-q*3.55,.18,.091])};
  k.bearer.position.y=1.3;k.rf.position.y=.81;k.kicker.position.fromArray(injectionAxis(q,5.9));
  return k;
 });
 let previous='';
 function update(view,time,frame={}){
  const overview=view==='overview',source=view==='sources',inject=view==='injection',ring=view==='rings';
  const eventView=view==='interaction'||view==='detector',moving=!!frame.rewind;
  const active=eventView?'event':view;
  if(previous!==active){
   previous=active;
   for(const [layer]of event.reveal){layer.visible=true;layer.userData.reveal=null;}
   for(const [id,g] of Object.entries(groups)){
    const primary=overview||view===id||eventView&&['interaction','detector'].includes(id);
    const related=inject&&id==='rings'||ring&&['injection','detector','interaction'].includes(id)||eventView&&id==='rings';
    copyAlpha(g,primary?1:related?.48:.127);
   }
  }
  for(const [id,g]of Object.entries(beamGroups))g.visible=!moving&&(overview?id==='rings':eventView?id==='detector':id===view);
  linac.visible=overview;focusTag.visible=overview||ring;trunk.visible=overview||inject&&!moving;
  H.target.visible=H.capture.visible=overview;
  if(source){
   const s=frame.source||sourceArc(time),z=s.point[2];
   H.target.visible=H.capture.visible=s.q===1;
   H.cathode.material.emissiveIntensity=.45+.45*(1-ease(s.phase,0,.75));
   const cloud=sourceParticles(s),r=s.q<0?interp([[112,.056],[300,.056],[312,.0043],[313.75,.0043]],z):interp([[112,.056],[220,.056],[255.7,.022],[263.63,.007],[263.96,.005],[264.04,.005],[280,.049],[301,.045],[312,.005],[313.75,.0038]],z);
   for(const [name,m]of Object.entries(particleSet)){
    pulse(m,cloud[name],name==='photons'?.0032:r);
   }
   selected.text=s.positronsVisible?'e⁺ 正电子':s.photonsVisible?'γ 光子':'e⁻ 电子';
   selected.position.fromArray(dsource(s.point,-Math.max(.028,r*4)));
   cable.visible=cloud.secondary.length>0;
   if(cable.visible)cable.position.fromArray(dsource(cloud.secondary[0],.052));
   sourceLabels.forEach((l,i)=>l.visible=!moving&&(i<2||i===5||s.q>0));
  }
  const inj=inject&&(frame.injection||injectionFrame(time>=12?1:-1,(time%12)/12));
  for(const k of H.kickers)k.light.material.emissiveIntensity=inj&&inj.q===k.q?1.45*(k.s<0?inj.first:inj.last):0;
  const f=overview?null:time/24;
  for(const k of H.cavities){
   const d=ring?Math.abs(frac(storagePhase(f)+.5-k.q*k.u)-.5)*L:10;
   const lit=1-ease(d,.02,.57);
   k.field.material.emissiveIntensity=lit*1.42;
   k.field.material.opacity=(.12+.58*lit)*(ring||overview?1:.27);
  }
  for(const k of species){
   const {q}=k,show=inj&&q===inj.q;
   k.bearer.visible=overview||show&&inj.v<.619;
   for(const group of [k.incoming,k.stored,k.bump,k.joining,k.storage,k.kicker,k.septum])group.visible=!!show;
   if(show){
    const dot=inj.point,r=interp([[0,.048],[.457,.085],[.589,.033],[.7,.011],[.78,.010],[.884,.023],[1,.087]],inj.v);
    const take=series(14,(u,i)=>{
     if(inj.v>=.74)return inj.incoming(inj.s-.026*u);
     return flightPoint(q,clamp(inj.a-u*r*.005));
    });
    pulse(k.incoming,inj.v<.962?take:[],r);
    const bumped=series(93,u=>inj.stored(11.8*(u-.5)));
    setModelLine(T,k.bump,bumped);k.bump.visible=inj.v>=.49;
    const closed=inj.stored(inj.s);pulse(k.stored,inj.v>.541&&inj.v<.95?series(12,u=>inj.stored(inj.s-.032*u)):[],Math.min(.013,r));
    k.joining.position.fromArray(dsource(dot,.047+r*3));k.joining.visible=inj.v<.949;
    k.storage.visible=inj.v>=.676&&inj.v<=.818;
    k.storage.position.fromArray(dsource(closed,-.044));
    k.septum.visible=inj.v>.614&&inj.v<.808;
    k.kicker.visible=inj.v>.812&&inj.v<.902;
   }
   if(overview||ring){
    const phase=overview?.138*time:storagePhase(f);
    const near=overview?0:ease(f,.27,.37)*(1-ease(f,.758,.84)),ip=overview?0:ease(f,.948,1);
    const r=.185-.119*near-.171*ip;
    pulse(k.all,filled.map(i=>ringPoint(q,q*(phase-i/U.h))),r*.705);
    const lead=ringPoint(q,q*phase);
    pulse(k.lead,series(14,u=>ringPoint(q,q*(phase-u*2.31*r/L))),r);
    pulse(k.halo,overview?[]:[lead],r*1.95);
    N.visible=k.mark.visible=near<.15&&ip<.12;
    k.rf.visible=ring&&ip<.15;
    north.visible=ring&&ip<.15;
   }
   k.scq.visible=eventView&&time<2.18;k.q1.visible=eventView&&time<.928;
  }
  if(eventView){
   // Keep the vertex clear while zoomed inside the barrel. Restore outer
   // layers just before the tracks reach them, even on a backwards seek.
   for(const [layer,arrival]of event.reveal){
    const opacity=1-ease(time,0,1.65)+ease(time,arrival,arrival+.68);
    if(layer.userData.reveal!==opacity){copyAlpha(layer,opacity);layer.userData.reveal=opacity;}
    layer.visible=opacity>0;
   }
   event.update(time);
  }
 }
 return {groups,beamGroups,event,hardware:H,particleSet,species,update};
}
