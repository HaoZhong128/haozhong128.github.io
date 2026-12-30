import {buildHIRFLHardware,COLORS} from './hirfl-components.js';
import {hirflExperiment,localPoint} from './hirfl-experiment.js';
import {clamp,smooth,coolingState,injectionState,captureState,rampState,extractionState,sfcState,TAU} from './hirfl-physics.js';
import * as L from './hirfl-layout.js';
export const packet=(p,n=18,r=.09)=>Array.from({length:n},(_,i)=>L.add(p,[r*Math.cos(i*2.4),r*.65*Math.sin(i*1.7),r*Math.sin(i*2.4)]));
const mStages=['m-injection','accumulation','cooler-gun','cooling','capture','ramp','extraction'],eStages=['e-injection','isochronous','foil','mcp','timing','turns','calibration','mass'];
export function hirflModelState(stage,local){
 const t=local,p={ions:[],fragments:[],electrons:[],signals:[],neutral:[]},state={stage,local:t,particles:p,focus:null,coolerActive:null},m=L.RINGS.m;
 if(stage==='source'){
  const q=Math.floor(19*clamp(t/13)),center=L.CENTERS.source;state.source={A:58,Z:28,Q:q};p.ions=[center];for(let i=0;i<28;i++){const a=i*2.4+t*(i<q?1:3),r=i<q?.4+((t+i*.13)%3)*.4:.24;p.electrons.push(L.add(center,[r*Math.cos(a),r*.5*Math.sin(a*1.3),r*Math.sin(a)]));}state.focus=center;
 }else if(stage==='charge'){
  const u=clamp(t/16),path=L.PATHS.charge,center=path.point(u),d=path.tangent(u);p.ions=packet(center,12,.045);const analyzerU=(L.PATHS.sourceLine.length+L.slice(L.PATHS.sourceTransfer,0,.25).length)/path.length,split=smooth((u-analyzerU)/.18);if(u<.98)for(const sign of [-1,1])p.neutral.push(...packet(L.add(center,[-d[2]*sign*.32*split,0,d[0]*sign*.32*split]),5,.025));state.focus=center;state.source={A:58,Z:28,Q:19};
 }else if(stage==='sfc-injection'){
  const route=L.PATHS.axial,center=route.point(smooth(t/18));p.ions=packet(center,12,.045);state.focus=center;
 }else if(stage==='sfc'){
  const q=sfcState(t),angle=Math.PI/4+q.turns*TAU,center=L.add(L.CENTERS.sfc,[q.radius*Math.cos(angle),0,q.radius*Math.sin(angle)]);p.ions=packet(center,14,.06);state.sfc=q;state.focus=L.CENTERS.sfc;
 }else if(stage==='sfc-extraction'||stage==='transfer'){
  const route=stage==='transfer'?L.PATHS.transfer:L.PATHS.sfcExit,center=route.point(smooth(t/18));p.ions=packet(center);state.focus=center;
 }else if(stage==='m-injection'){
  const u=clamp(t/14),bumpMm=12*(1-smooth((t-14)/6)),amp=bumpMm*.015,port=L.STATIONS.mInjection,s=port.s+Math.max(0,t-14)*1.4,center=t<14?L.add(L.PATHS.mInjection.point(smooth(u)),[-port.direction[2]*amp*smooth(u),0,port.direction[0]*amp*smooth(u)]):L.ringOffset(m,s,L.localBump(s,amp));state.injection={bumpMm,pulses:t>=14?1:0};p.ions=packet(center,18,.04);state.focus=port.position;
 }else if(stage==='accumulation'){
  const q=injectionState(t),port=L.STATIONS.mInjection,amp=q.bumpMm*.015;state.injection=q;for(let j=0;j<4;j++){const age=t-j*5.5;if(age<0)continue;let center;if(age<2.86){const u=age/2.86;center=L.add(L.PATHS.mInjection.point(u),[-port.direction[2]*amp*u,0,port.direction[0]*amp*u]);}else{const s=port.s+(age-2.86)*m.length*.19;center=L.ringOffset(m,s,L.localBump(s,amp));}p.ions.push(...packet(center,16,.04));}state.focus=m.center;
 }else if(stage==='cooler-gun'||stage==='cooling'){
  const q=coolingState(stage==='cooling'?t:0),station=L.STATIONS.mCooler;state.cooling=q;state.coolerActive='m';state.focus=stage==='cooler-gun'?L.STATIONS.gun.position:station.position;
  for(let i=0;i<50;i++){const u=(t*1.4/L.PATHS.electrons.length+i/50)%1;p.electrons.push(L.add(L.PATHS.electrons.point(u),[0,.035*Math.sin(i*2.4),.035*Math.cos(i*2.4)]));}
  const width=q.rmsMm*.18;for(let i=0;i<44;i++){const x=((t*.14+i/44)%1-.5)*10;p.ions.push(localPoint(station,[x,width*Math.sin(i*2.4),width*Math.cos(i*2.4)]));}
 }else if(stage==='capture'){
  const q=captureState(t);state.capture=q;for(let i=0;i<96;i++){const bucket=i<48?0:.5,within=(i%48/48-.5)*q.phaseWidth/TAU,s=L.STATIONS.mRF.s+(t*.15+bucket+within)*m.length;p.ions.push(L.ringOffset(m,s,.05*Math.cos(i),.05*Math.sin(i)));}state.focus=m.center;
 }else if(stage==='ramp'){
  const q=rampState(t);state.ramp=q;for(const offset of [0,.5])p.ions.push(...packet(m.point(L.STATIONS.mRF.s+(q.turns+offset)*m.length)));state.focus=m.center;
 }else if(stage==='extraction'){
  const q=extractionState(t);state.extraction=q;const s=q.fired?L.STATIONS.mKicker.s+L.wrap(L.STATIONS.mExtraction.s-L.STATIONS.mKicker.s,m.length)*smooth(q.toSeptum):L.STATIONS.mKicker.s-8*(1-smooth(q.approach));const center=q.extracted?L.PATHS.mExit.point(smooth(q.routeProgress)):L.ringOffset(m,s,q.fired?.10*Math.sin(q.toSeptum*Math.PI):0);p.ions=packet(center);state.focus=center;
 }else if(stage!=='overview'){
  const e=hirflExperiment(stage,t);Object.assign(state,e);state.particles=e.particles;
 }
 return state;
}
export function buildHIRFL(kit){
 const {THREE}=kit,groups={};for(const name of ['source','sfc','transfer','m','separator','e','context']){groups[name]=new THREE.Group();groups[name].name='HIRFL '+name;groups[name].userData.chapter=({source:'source',sfc:'sfc',transfer:'transfer',m:'ramp',separator:'separation',e:'isochronous'})[name];kit.equipment.add(groups[name]);}
 function label(text,zh,position,parent,stages){const l=kit.label(text,position,parent===kit.root?parent:kit.root);l.zh=zh;l.stages=stages;l.chapter=stages.find(s=>s!=='overview');return l;}
 const hardware=buildHIRFLHardware(kit,groups,label),meshes={};for(const [name,color]of Object.entries({ions:COLORS.ion,fragments:COLORS.fragment,electrons:COLORS.electron,signals:COLORS.signal,neutral:0x9dabb9}))meshes[name]=kit.particles(name==='ions'?200:120,name==='electrons'?.045:name==='signals'?.065:.085,color);
 const rfField=kit.arrow([0,0,0],[1,0,0],.34,COLORS.rf),sfcField=kit.arrow([0,0,0],[1,0,0],.48,COLORS.rf),kickField=kit.arrow(L.STATIONS.mKicker.position,[0,0,1],.4,0x866aa7),eKickField=kit.arrow(L.STATIONS.eKicker.position,[0,0,1],.4,0x866aa7);rfField.visible=false;sfcField.visible=false;
 const bumpLine=kit.line([[0,0,0],[.01,0,0]],COLORS.ion,kit.beam,.9);bumpLine.visible=false;
 const pathLine=kit.line([[0,0,0],[.01,0,0]],COLORS.fragment,kit.beam,.8),slowLine=kit.line([[0,0,0],[.01,0,0]],COLORS.ion,kit.beam,.8);pathLine.visible=false;slowLine.visible=false;let previousStage='',previousTrack='',current={};const materials=[];
 for(const [groupName,g]of Object.entries(groups)){g.traverse(o=>{if(o.material){for(const mat of Array.isArray(o.material)?o.material:[o.material])materials.push({mat,groupName,opacity:mat.opacity,transparent:mat.transparent,depthWrite:mat.depthWrite});}});}
 function active(stage){if(stage==='overview')return ['source','sfc','transfer','m','separator','e','context'];if(['source','charge'].includes(stage))return ['source'];if(stage.startsWith('sfc'))return ['source','sfc'];if(stage==='transfer')return ['transfer'];if(mStages.includes(stage))return ['m'];if(['production','separation'].includes(stage))return ['separator'];if(eStages.includes(stage))return ['e'];return [];}
 const alpha=(mat,opacity,transparent,depthWrite)=>{if(mat.transparent!==transparent){mat.transparent=transparent;mat.needsUpdate=true;}mat.opacity=opacity;mat.depthWrite=depthWrite;};
 function update(frame){const {stage,local=0}=frame;current=hirflModelState(stage,local);const weights=active(stage);if(stage!==previousStage){for(const [n,g]of Object.entries(groups))g.userData.opacity=weights.includes(n)?1:.17;for(const {mat,groupName,opacity,transparent,depthWrite}of materials){const v=weights.includes(groupName)?1:.17;alpha(mat,opacity*v,transparent||v<1,v<1?false:depthWrite);}previousStage=stage;}
  for(const [name,mesh]of Object.entries(meshes)){kit.setParticles(mesh,current.particles[name]);mesh.visible=current.particles[name].length>0;}
  kit.labels.forEach(l=>l.visible=l.stages.includes(stage));hardware.cooler.cutaway=['cooling','cooler-gun'].includes(stage);hardware.cooler.cover.material.opacity=hardware.cooler.cutaway?.08:.25*(weights.includes('m')?1:.17);
  hardware.sfc.upper.forEach(o=>{o.visible=!['sfc','sfc-injection','sfc-extraction'].includes(stage);});
  if(stage==='sfc-injection')hardware.sfc.root.traverse(o=>{if(o.material)alpha(o.material,.18,true,false);});
  for(const [name,ring]of Object.entries(hardware.rings)){const cut=stage!=='overview'&&weights.includes(name);for(const d of ring.dipoles){d.roof.visible=!cut;d.coils[1].visible=!cut;for(const y of d.yokes)alpha(y.material,cut?.22:groups[name].userData.opacity,cut||groups[name].userData.opacity<1,!cut&&groups[name].userData.opacity===1);}}
  for(const d of hardware.separatorDipoles){const cut=['production','separation'].includes(stage);d.roof.visible=!cut;d.coils[1].visible=!cut;for(const y of d.yokes)alpha(y.material,cut?.22:groups.separator.userData.opacity,cut||groups.separator.userData.opacity<1,!cut&&groups.separator.userData.opacity===1);}
  for(const name of ['ions','fragments']){const mesh=meshes[name],scale=stage==='isochronous'?.35:1,last=mesh.userData.markerScale||1;if(scale!==last){mesh.geometry.scale(scale/last,scale/last,scale/last);mesh.userData.markerScale=scale;}}
  for(const d of hardware.detectors){const cut=['foil','mcp','timing'].includes(stage),dim=groups.e.userData.opacity<1;d.cutaway=cut;
   d.guide.visible=cut;
   const active=current.detector?.index===d.index&&current.detector.phase==='pulse';
   d.collector.material.emissive.setHex(active?0xb98b0e:0);
   d.output.material.emissive.setHex(current.detector?.index===d.index&&current.detector.timestamp!==null?0x156657:0);
   for(const p of d.plates)p.traverse(o=>{if(o.material)alpha(o.material,cut?.17:groups.e.userData.opacity,cut||dim,!cut&&!dim);});d.mcp.traverse(o=>{if(o.material)alpha(o.material,cut?.13:groups.e.userData.opacity,cut||dim,!cut&&!dim);});}
  rfField.visible=stage==='ramp'&&current.ramp.inGap;rfField.position.fromArray(L.add(L.STATIONS.mRF.position,L.mul(L.STATIONS.mRF.direction,-.17)));rfField.setDirection(new THREE.Vector3(...L.STATIONS.mRF.direction));hardware.mainRF.field.visible=stage==='capture'||stage==='ramp'&&current.ramp.inGap;kickField.visible=stage==='extraction'&&current.extraction.kicker;eKickField.visible=stage==='e-injection'&&current.kicker;
  bumpLine.visible=['m-injection','accumulation'].includes(stage);if(bumpLine.visible){bumpLine.geometry.dispose();bumpLine.geometry=new THREE.BufferGeometry().setFromPoints(L.sample(u=>{const s=L.STATIONS.mInjection.s-7+14*u;return L.ringOffset(L.RINGS.m,s,L.localBump(s,current.injection.bumpMm*.015));},80).map(p=>new THREE.Vector3(...p)));}
  sfcField.visible=stage==='sfc'&&current.sfc.inGap;if(sfcField.visible){const p=current.particles.ions[0],a=Math.PI/4+current.sfc.turns*TAU;sfcField.position.fromArray(p);sfcField.setDirection(new THREE.Vector3(-Math.sin(a),0,Math.cos(a)));}
  const ring=stage==='ramp'||stage==='accumulation'||stage==='capture'?L.RINGS.m:stage==='isochronous'||stage==='mass'?L.RINGS.e:null,track=stage==='isochronous'?'iso':ring?.name||'';pathLine.visible=!!ring;slowLine.visible=stage==='isochronous';if(ring&&previousTrack!==track){pathLine.geometry.dispose();pathLine.geometry=new THREE.BufferGeometry().setFromPoints(L.sample(u=>track==='iso'?L.dispersiveOrbit(ring,u*ring.length,.0018):ring.point(u*ring.length),600).map(p=>new THREE.Vector3(...p)));if(track==='iso'){slowLine.geometry.dispose();slowLine.geometry=new THREE.BufferGeometry().setFromPoints(L.sample(u=>L.dispersiveOrbit(ring,u*ring.length,-.0018),600).map(p=>new THREE.Vector3(...p)));}}previousTrack=track;
  return current;
 }
 update({stage:'overview',local:0});return {groups,hardware,meshes,update,get state(){return current;}};
}
