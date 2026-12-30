import * as L from './ithemba-layout.js';
import {buildIThembaHardware,COLORS} from './ithemba-components.js';
import {MACHINES,ITHEMBA_STAGES,clamp,smooth,TAU,sourceState,acceleratorTour,buncherState,sscUnitOrbit} from './ithemba-physics.js';
import {ithembaExperiment,reconstructedTrackPoint,DAQ,spectrometerRay} from './ithemba-experiment.js';
const sourceRoute=L.SOURCE_ROUTE,durations=Object.fromEntries(ITHEMBA_STAGES.map(s=>[s.id,s.duration]));
const empty=()=>({protons:[],primary:[],electrons:[],photons:[],signals:[],neutrals:[]});
function packet(p,d,n=12,r=.012){const side=L.norm(Math.abs(d[1])>.9?[1,0,0]:[-d[2],0,d[0]]);return Array.from({length:n},(_,i)=>L.add(p,L.add(L.mul(d,r*2*((i*5)%n/n-.5)),L.add(L.mul(side,r*.5*Math.cos(i*2.4)),[0,r*.35*Math.sin(i*2.4),0]))));}
export function ithembaModelState(stage,local=0){
 const t=clamp(local,0,durations[stage]||1000),particles=empty(),state={stage,local:t,particles,centroid:null,packets:0,markerRadius:.025,electronRadius:.018};
 const set=(p,d,energy,r=.012)=>{state.centroid=p;state.focus=p;state.energyMeV=energy;state.packets=1;particles.protons=packet(p,d,12,r);};
 if(stage==='overview')return state;
 if(stage==='source'){
  const q=sourceState(t),c=L.CENTERS.source;state.source=q;state.centroid=c;state.focus=c;state.markerRadius=.08;state.electronRadius=.045;
  if(q.ionized)particles.protons=[c];else particles.neutrals=[c];
  // Magnified electron-impact event: the two electron paths meet at t=6.
  // The outgoing pair separates from that same point without respawning.
  const impact=L.add(c,[.16,0,0]),after=t-6;
  if(!q.ionized){
   const angle=after*2,u=smooth(t/6),radius=(.055+.16*smooth(t/3))*(1-smooth((t-3)/3));
   particles.electrons.push(L.add(c,[.16*Math.cos(angle),.16*Math.sin(angle),0]));
   particles.electrons.push(L.add(c,[-.91+1.07*u,radius*Math.sin(t*4),radius*Math.cos(t*4)]));
  }else{
   particles.electrons.push(L.add(impact,[.049*after,.145*Math.sin(after),.06*Math.sin(after*.6)]));
   particles.electrons.push(L.add(impact,[-.076*after,-.20*Math.sin(after*1.25),.19*Math.sin(after*.85)]));
  }
 }else if(stage==='source-extraction'){
  const u=smooth(t/18),d=u*sourceRoute.length;set(sourceRoute.point(u),sourceRoute.tangent(u),.012*smooth((d-1.45)/.7));
  state.twist=L.twistedAchromat(d);state.markerRadius=.036;
 }else if(stage==='axial'){
  const u=smooth(t/20),p=L.PATHS.axial.point(u);set(p,L.PATHS.axial.tangent(u),.012,p[1]>-.6?.0025:.012);state.markerRadius=p[1]>-.6?.0035:.018;
 }else if(['spc2-acceleration','ssc-gaps','ssc-acceleration'].includes(stage)){
  const q=acceleratorTour(stage,t);state.acceleration=q;const p=L.orbitPoint(q.machine,q.turns),d=L.orbitTangent(q.machine,q.angle);set(p,d,q.energyMeV,q.machine==='spc2'?.003:.018);state.markerRadius=q.machine==='spc2'?.018:stage==='ssc-acceleration'?.12:.035;state.focus=stage==='ssc-acceleration'?L.CENTERS.ssc:p;
 }else if(stage==='buncher'){
  const q=buncherState(t),path=L.PATHS.buncher,p=path.point(t/20);state.buncher=q;state.centroid=p;state.focus=L.BUNCHERS[1].position;state.energyMeV=q.meanEnergyMeV;state.packets=1;particles.protons=q.particles.map(m=>L.add(path.point(0),[m.distance,0,0]));state.markerRadius=.025;
 }else if(['spc2-extraction','transfer','ssc-injection','ssc-extraction','delivery'].includes(stage)){
  const id=({'spc2-extraction':'spc2Extraction','transfer':'transfer','ssc-injection':'sscInjection','ssc-extraction':'sscExtraction','delivery':'delivery'})[stage],path=L.PATHS[id],u=smooth(t/durations[stage]);
  set(path.point(u),path.tangent(u),stage==='ssc-extraction'||stage==='delivery'?200:8,stage==='spc2-extraction'?.005:.012);state.route=id;state.routeProgress=u;state.markerRadius=stage==='spc2-extraction'?.008:stage==='ssc-injection'?.018:.03;
 }else{
  const e=ithembaExperiment(stage,t);Object.assign(state,e);state.centroid=e.selectedPosition||e.focus;state.markerRadius=['ionization','drift','avalanche'].includes(stage)?.0018:stage==='analysis'?.06-.0582*smooth((t-21)/3):stage==='target'?.021:.035;state.electronRadius=['ionization','drift','avalanche','records','track'].includes(stage)?.0009:.012;
 }
 return state;
}
const sscStages=['ssc-injection','ssc-gaps','ssc-acceleration','ssc-extraction'],detectorStages=['ionization','scintillation','drift','avalanche','records','track','calibration','spectrum'];
function activeGroups(stage){if(stage==='overview')return ['source','spc2','transfer','ssc','delivery','k600','detector','context'];if(['source','source-extraction'].includes(stage))return ['source'];if(stage==='axial')return ['source','spc2'];if(stage.startsWith('spc2'))return ['spc2'];if(['transfer','buncher'].includes(stage))return ['transfer'];if(sscStages.includes(stage))return ['ssc'];if(stage==='delivery')return ['delivery'];if(['target','analysis'].includes(stage))return ['k600'];return ['detector'];}
function alpha(mat,opacity,transparent,depthWrite){if(mat.transparent!==transparent){mat.transparent=transparent;mat.needsUpdate=true;}mat.opacity=opacity;mat.depthWrite=depthWrite;}
export function buildIThemba(kit){
 const T=kit.THREE,hardware=buildIThembaHardware(kit),meshes={},color={protons:COLORS.proton,primary:COLORS.primary,electrons:COLORS.electron,photons:COLORS.photon,signals:COLORS.signal,neutrals:0xa0b2b6};
 for(const [name,c]of Object.entries(color)){meshes[name]=kit.particles(512,1,c);meshes[name].userData.markerRadius=1;}
 const rfField=kit.arrow([0,0,0],[1,0,0],.3,0xc12b67),fitLine=kit.line([[0,0,0],[.001,0,0]],COLORS.signal,kit.beam,.95);rfField.visible=false;fitLine.visible=false;
 const trail=kit.line(L.sample(u=>[u*.001,0,0],60),COLORS.proton,kit.beam,.8);trail.visible=false;
 const rays=['selected','primary'].map((kind,i)=>({kind,line:kit.line(L.sample(u=>[u*.001,0,0],90),i?0x596f89:0xba5a1d,kit.beam,.93)}));
 const fans=[['high',0x057a86],['low',0x9359b2]].map(([side,c])=>{
  const trace=kit.line(L.sample(u=>[0,0,u],72),c,kit.beam,.95),tip=kit.particles(1,.044,c);
  return {side,trace,tip};
 });
 const orbitLines={};for(const name of ['spc2','ssc']){
  const r=MACHINES[name].extractionRadius*L.SCALE,points=L.sample(u=>name==='ssc'?L.sscOrbitAtMeanRadius(r,u*TAU):L.polar(name,r,u*TAU),600);orbitLines[name]=kit.line(points,0x8ca5b4,hardware.groups[name],.35);
 }
 const wireTag=kit.label('',[0,0,0]);wireTag.kind='bunch';wireTag.stages=['drift','avalanche'];
 const labels=[];function label(text,zh,p,stages){const item=kit.label(text,p);item.zh=zh;item.stages=stages;item.chapter=stages.find(s=>s!=='overview');labels.push(item);}
 label('ECR · external ion source','ECR · 外部离子源',L.add(L.CENTERS.source,[0,1.5,0]),['overview','source']);label('SPC2 · K11','SPC2 · K11',L.add(L.CENTERS.spc2,[0,1.6,0]),['overview','spc2-acceleration']);label('SPC1 · alternate injector','SPC1 · 其他供束路线',L.add(L.CENTERS.spc1,[0,1.4,0]),['overview']);label('SSC · 200 MeV','SSC · 200 MeV',[0,1.8,0],['overview','ssc-acceleration']);
 label('B1Q · horizontal','B1Q · 水平偏转',L.add(L.SOURCE_BENDS[0].point(.52),[0,.65,0]),['source-extraction']);
 label('L4Q + L5Q · 90°','L4Q + L5Q · 90°',L.add(L.SOURCE_LENSES[5].position,[0,.69,0]),['source-extraction']);
 label('B2Q · vertical','B2Q · 竖直偏转',L.add(L.SOURCE_BENDS[1].point(.59),[0,.73,0]),['source-extraction']);
 label('K / J · matched transfer','K / J · 匹配输运',L.add(L.PATHS.transfer.point(.58),[0,1.5,0]),['overview','transfer']);label('Double-gap buncher','双间隙聚束腔',L.add(L.BUNCHERS[1].position,[0,1.3,0]),['buncher']);
 for(const s of L.SSC_INJECTION_COMPONENTS)label(s.id,s.id,L.add(s.point(.5),[0,.55,0]),['ssc-injection']);for(const s of L.SSC_EXTRACTION_COMPONENTS)label(s.id,s.id,L.add(s.position,[0,.7,0]),['ssc-extraction']);
 label('K600 · QDD','K600 · QDD',L.add(L.K600.bends[0].point(.5),[0,1.8,0]),['overview','analysis']);label('²⁴Mg · illustrative target','²⁴Mg · 示意靶',L.add(L.K600.target,[0,.9,0]),['target']);label('Primary-beam stop','未散射束流收集器',L.add(L.K600.beamstop,[0,.8,0]),['analysis']);
 label('MWDC1 → MWDC2','MWDC1 → MWDC2',L.add(L.K600.focal,[0,.55,0]),['overview','track']);label('Two scintillators · coincidence','两块闪烁体 · 符合触发',L.add(hardware.detector.paddles[0].station.center,[0,.6,0]),['scintillation']);label('TDC / QDC · synthetic records','TDC / QDC · 合成记录',L.add(DAQ,[0,.6,0]),['records']);
 const original=[];for(const [name,g]of Object.entries(hardware.groups))g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])original.push({m,name,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});
 let state,previousStage='',previousFit='';
 function update(frame){
  const {stage,local=0}=frame;state=ithembaModelState(stage,local);const active=activeGroups(stage),changed=stage!==previousStage;
  if(changed){for(const [name,g]of Object.entries(hardware.groups))g.userData.opacity=active.includes(name)?1:.14;for(const o of original){const a=active.includes(o.name)?1:.14;alpha(o.m,o.opacity*a,o.transparent||a<1,a<1?false:o.depthWrite);}previousStage=stage;}
  for(const [name,mesh]of Object.entries(meshes)){
   const radius=name==='electrons'?state.electronRadius:name==='signals'&&['avalanche','records','track','calibration','spectrum'].includes(stage)?.002:state.markerRadius;
   if(radius!==mesh.userData.markerRadius){mesh.geometry.scale(radius/mesh.userData.markerRadius,radius/mesh.userData.markerRadius,radius/mesh.userData.markerRadius);mesh.userData.markerRadius=radius;}
   kit.setParticles(mesh,state.particles[name]);mesh.visible=state.particles[name].length>0;
  }
  for(const {side,trace,tip} of fans){
   const q=state.twist;tip.visible=trace.visible=!!q&&q.magnitude>.023;
   if(!tip.visible)continue;
   const start=Math.max(L.SOURCE_LANDMARKS.start,q.distance-3.4);
   trace.geometry.setFromPoints(L.sample(u=>new T.Vector3(...L.twistedAchromat(start+(q.distance-start)*u)[side]),72));
   trace.geometry.computeBoundingSphere();kit.setParticles(tip,[q[side]]);
  }
  for(const {kind,line} of rays){
   line.visible=stage==='analysis'&&state.analyzerProgress>.10;
   if(line.visible){
    line.geometry.setFromPoints(L.sample(u=>new T.Vector3(...spectrometerRay(.10+(state.analyzerProgress-.10)*u,kind)),90));
    line.geometry.computeBoundingSphere();
   }
  }
  const cutSSC=sscStages.includes(stage),cutSPC=stage==='axial'||stage.startsWith('spc2');hardware.ssc.upper.forEach(m=>m.visible=!cutSSC);hardware.spc2.upper.forEach(m=>m.visible=!cutSPC);
  if(changed)for(const g of [...hardware.source.solenoids,...hardware.source.hexapoles])g.traverse(o=>{if(o.material){const opacity=stage.startsWith('source')?.14:hardware.groups.source.userData.opacity;alpha(o.material,opacity,opacity<1,opacity===1);}});
  if(changed){
   // Open the matching channel only during the beam's passage.
   for(const [stageId,items] of [['source-extraction',hardware.source.transportLenses.map(x=>x.root)],['axial',[...hardware.spc2.axialTriplets.flat(),hardware.spc2.steering]]])
    if(stage===stageId)for(const g of items)g.traverse(o=>{if(o.material)alpha(o.material,.32,true,false);});
  }
  trail.visible=!!state.acceleration;if(trail.visible){const q=state.acceleration,points=L.sample(u=>L.orbitPoint(q.machine,Math.max(0,q.turns-.22+.22*u)),60);trail.geometry.setFromPoints(points.map(p=>new T.Vector3(...p)));trail.geometry.computeBoundingSphere();}
  for(const sector of hardware.ssc.sectors)sector.yoke.traverse(o=>{if(o.material)alpha(o.material,cutSSC?.16:hardware.groups.ssc.userData.opacity,cutSSC||hardware.groups.ssc.userData.opacity<1,!cutSSC&&hardware.groups.ssc.userData.opacity===1);});
  for(const [list,cut,group]of [[hardware.source.bends,stage==='source-extraction','source'],[hardware.transfer.bends,stage==='transfer','transfer'],[hardware.ssc.injection,stage==='ssc-injection','ssc'],[hardware.k600.dipoles,stage==='analysis','k600'],[hardware.deliveryBends,stage==='delivery','delivery']]){
   for(const d of list){d.roof.visible=!cut;d.coils[1].visible=!cut;for(const y of d.yokes)alpha(y.material,cut?.13:hardware.groups[group].userData.opacity,cut||hardware.groups[group].userData.opacity<1,!cut&&hardware.groups[group].userData.opacity===1);}
  }
  if(changed){
   const {source:a,spc2:b,ssc:c,transfer:d,k600:e}=hardware;
   const fade=(o,v=.24)=>o.traverse(m=>{if(m.material)alpha(m.material,Math.min(v,m.material.opacity),true,false);});
   if(stage==='source-extraction')fade(a.slit);
   if(stage==='axial')for(const piece of b.root.children)fade(piece,piece===b.inflector?.56:.18);
   if(cutSPC&&stage!=='axial'){
    for(const piece of b.extraction)fade(piece.root,.34);
    for(const dee of b.rf)for(const part of dee.root.children)if(part!==dee.lower&&part!==dee.roof)fade(part);
   }
   if(cutSSC){
    fade(c.flatTop.root,.18);
    for(const piece of c.extraction)fade(piece.root,.38);
    if(stage!=='ssc-injection')for(const piece of c.injection)fade(piece.root,.3);
   }
   if(stage==='transfer')for(const q of d.quadrupoles)fade(q,.49);
   if(stage==='transfer'||stage==='buncher')for(const b of d.bunchers)fade(b.root,.32);
   if(stage==='target'||stage==='analysis'){fade(e.foil,.34);fade(e.collimator.root,.35);fade(e.quadrupole,.35);}
  }
  const micro=['ionization','drift','avalanche'].includes(stage);for(const c of hardware.detector.chambers){c.cutaway=detectorStages.includes(stage);for(const plate of [...c.cathodes,...c.windows])alpha(plate.material,micro?.025:.07*hardware.groups.detector.userData.opacity,true,false);}
  rfField.visible=!!state.acceleration?.inGap;if(rfField.visible){const q=state.acceleration,d=L.orbitTangent(q.machine,q.angle),len=q.machine==='spc2'?.08:stage==='ssc-gaps'?.73:.18;rfField.position.fromArray(L.add(L.add(state.centroid,L.mul(d,-len/2)),[0,stage==='ssc-gaps'?.16:0,0]));rfField.setDirection(new T.Vector3(...d));rfField.setLength(len,len*.2,len*.12);}
  hardware.transfer.bunchers.forEach((b,i)=>b.fields.forEach((f,j)=>{f.visible=stage==='buncher'&&i===1&&state.buncher.inCavity;if(f.visible)f.setDirection(new T.Vector3(state.buncher.gapSigns[j],0,0));}));
  fitLine.visible=!!state.fitVisible&&!!state.measurement?.track.ready;const key=fitLine.visible?JSON.stringify(state.measurement.track):'';
  if(fitLine.visible&&key!==previousFit){fitLine.geometry.dispose();fitLine.geometry=new T.BufferGeometry().setFromPoints([reconstructedTrackPoint(state.measurement.track,-8),reconstructedTrackPoint(state.measurement.track,700)].map(p=>new T.Vector3(...p)));previousFit=key;}
  wireTag.visible=wireTag.stages.includes(stage);
  if(wireTag.visible){
   const {focusWire:h,focusResponse:r}=state;
   const title=h.plane+' / '+h.wire+' · ';
   wireTag.position.fromArray(state.focus);
   wireTag.text=title+(r.recordReady?'TDC '+h.tdc:r.gain>1?'Avalanche':'Drift');
   wireTag.zh=title+(r.recordReady?'计数 '+h.tdc:r.gain>1?'雪崩倍增':'漂移');
  }
  labels.forEach(l=>l.visible=l.stages.includes(stage));return state;
 }
 update({stage:'overview',local:0});return {hardware,meshes,rfField,fitLine,trail,orbitLines,fans,rays,update,get state(){return state;}};
}
