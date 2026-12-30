import {sightline} from './cryring-camera.js';
import {stripping,selection,inRFQ,inject,ringMotion,coolMotion,recombine} from './cryring-motion.js';
import * as L from './cryring-layout.js';
import {buildCRYRINGHardware,COLORS} from './cryring-components.js';
import {STAGES,TAU,clamp,smooth,rfqState,rodPhase,detectorResponse,syntheticScan} from './cryring-physics.js';
const durations=Object.fromEntries(STAGES.map(s=>[s.id,s.duration])),empty=()=>({ions:[],products:[],electrons:[],photons:[],signals:[],neutral:[],gate:[]});
const sourceRoute=L.join(L.INJECTOR.parts.slice(0,L.INJECTOR.parts.indexOf(L.RFQ))),afterRFQ=L.join(L.INJECTOR.parts.slice(L.INJECTOR.parts.indexOf(L.RFQ)+1)),product=L.productOrbit(5),primary=L.productOrbit(6);
const packet=(p,d,n=16,r=.05)=>Array.from({length:n},(_,i)=>L.add(p,L.add(L.mul(d,r*(i/n-.5)*2),[0,r*.5*Math.sin(i*2.4),r*.5*Math.cos(i*2.4)])));
function stream(path,t,n=60,spread=.03){return Array.from({length:n},(_,i)=>{const u=((i/n+t*.6/path.length)%1+1)%1,p=path.point(u);return L.add(p,[0,spread*Math.sin(i*2.4),spread*Math.cos(i*2.4)]);});}
export function cryringModelState(stage,local=0){const t=clamp(local,0,durations[stage]||1000),f=t/(durations[stage]||1),particles=empty(),s={stage,local:t,progress:f,particles,focus:L.COOLER.center,markerRadius:.055,electronRadius:.025,rfOn:false};
 const beam=(path,u)=>{s.focus=path.point(u);particles.ions=packet(s.focus,path.tangent(u));};
 if(stage==='overview'){s.focus=[-8,0,0];return s;}
 if(stage==='source')stripping(s);
 else if(stage==='extraction'){
  const u=smooth(f);beam(sourceRoute,u);s.charge=6;s.markerRadius=.033;
  selection(s,u*sourceRoute.length);
 }
 else if(stage==='rfq'){s.rfq=rfqState(f);inRFQ(s,f);}
 else if(stage==='injection'){
  s.focus=L.INJECTION.position;
  if(f<.42){beam(afterRFQ,smooth(f/.42));s.markerRadius=.031;}
  else inject(s,(f-.42)/.58);
 }
 else if(['capture','ramp','coast'].includes(stage))ringMotion(s);
 else if(['gun','expansion','merge','cooling','detune'].includes(stage)){
  coolMotion(s);
  if(stage==='gun'&&f<.34){
   const current={stage:'coast',local:18+t,progress:1,particles:{ions:[]}};
   ringMotion(current);s.particles.ions=current.particles.ions;s.markerRadius=.105-.06*smooth(f/.34);
  }
 }
 else if(stage==='recombination')recombine(s);
 else if(stage==='separation'){const u=smooth(f);s.focus=product.point(u);s.markerRadius=.034;particles.products=[s.focus];
  const v=Math.min(1,u*product.length/primary.length),p=primary.point(v);
  particles.ions=packet(p,primary.tangent(v),10,.035);s.product={rigidityRatio:6/5,splitMM:Math.hypot(...L.sub(p,s.focus))/L.SCALE*1000};}
 else if(['scintillation','photomultiplier'].includes(stage)){const u=stage==='scintillation'?.18+f*.26:.44+f*.56;s.focus=stage==='scintillation'?L.lerp(L.DETECTOR.hit,L.DETECTOR.cathode,f):L.lerp(L.DETECTOR.cathode,L.DETECTOR.anode,clamp(f*.56/.38));s.detector=detectorResponse(u);s.detector.time=u;s.markerRadius=.035;s.electronRadius=.014;
  if(u<=.181)particles.products=[L.DETECTOR.hit];
  if(s.detector.ionHit&&!s.detector.photoelectron){const light=s.detector.lightProgress;for(let i=0;i<24;i++)particles.photons.push(L.add(L.lerp(L.DETECTOR.hit,L.DETECTOR.cathode,light),L.add([0,.071*Math.sin(i*2.4),0],L.mul(L.DETECTOR.direction,.065*Math.cos(i*2.4)))));}
  if(s.detector.photoelectron&&!s.detector.pulse){
   const g=s.detector.multiplication,travel=g*8,segment=Math.min(7,Math.floor(travel)),fraction=travel-segment,hits=Math.min(7,Math.floor(travel+1e-9)),n=2**hits;
   const p=L.lerp(L.DETECTOR.cascade[segment],L.DETECTOR.cascade[segment+1],fraction),spread=.018*Math.sin(Math.PI*fraction);
   s.detector.dynodeHits=hits;
   for(let i=0;i<n;i++)particles.electrons.push(L.add(p,[0,spread*Math.sin(i*2.4),spread*Math.cos(i*2.4)]));
  }
  if(s.detector.pulse){s.focus=L.lerp(L.DETECTOR.anode,L.DETECTOR.daq,clamp((u-.86)/.14));particles.signals=packet(s.focus,L.DETECTOR.optical,12,.025);}
 }else if(['records','spectrum'].includes(stage)){
  s.focus=L.DETECTOR.daq;
  const records=stage==='records';
  s.scan=syntheticScan(records?f:1);
  const row=s.scan.complete?4:s.scan.active.kind==='cool'?0:s.scan.active.kind==='settle'?1:s.scan.active.kind==='reference'?2:3;
  for(let j=0;j<11;j++)particles.gate.push(L.add(L.DETECTOR.daq,[-.14+j*.028,-.22+row*.11,.295]));
  if(!records){
   s.bin=Math.min(20,Math.floor(f*21));s.result=s.scan.bins[s.bin];
   s.focus=L.lerp(L.DETECTOR.daq,L.COOLER.center,smooth(f/.36));
  }
  if(records&&['probe','reference'].includes(s.scan.active.kind)){
   const phase=clamp((s.scan.elapsed-s.scan.active.start)/s.scan.active.duration);
   if(phase<.42)particles.products=[product.point(.72+.28*phase/.42)];
   else if(phase<.67)particles.photons=packet(L.lerp(L.DETECTOR.hit,L.DETECTOR.cathode,(phase-.42)/.25),L.DETECTOR.optical,7,.03);
   else if(phase<.84)particles.electrons=packet(L.lerp(L.DETECTOR.cathode,L.DETECTOR.anode,(phase-.67)/.17),L.DETECTOR.optical,10,.026);
   else particles.signals=packet(L.lerp(L.DETECTOR.anode,L.DETECTOR.daq,(phase-.84)/.16),L.DETECTOR.optical,8,.03);
  }
  particles.electrons.push(...stream(L.ELECTRON,t,78,.09));
  particles.ions=stream(L.COOLER.interaction,t,39,.025);
 }
 return s;
}
export function activeGroups(stage){if(stage==='overview')return ['source','injector','ring','injection','rf','cooler','detector','context'];if(stage==='source')return ['source'];if(['extraction','rfq'].includes(stage))return ['source','injector'];if(stage==='gun')return ['ring','cooler'];if(stage==='injection')return ['injector','injection','ring'];if(['capture','ramp','coast'].includes(stage))return ['ring','rf','injection'];if(['separation'].includes(stage))return ['cooler','ring','detector'];if(['scintillation','photomultiplier','records','spectrum'].includes(stage))return ['detector','cooler'];return ['cooler'];}
export function buildCRYRING(kit){const T=kit.THREE,hardware=buildCRYRINGHardware(kit),meshes={},original=[],labels=[];for(const name of Object.keys(empty())){meshes[name]=kit.particles(256,1,COLORS[name]);meshes[name].userData.radius=1;}
 const tracks={product:kit.line(L.sample(product.point,180),COLORS.products,kit.beam,.75),primary:kit.line(L.sample(primary.point,180),COLORS.ions,kit.beam,.5)},wave=kit.line(L.sample(u=>L.add(L.SOURCE.position,[0,1.5-u*1.4,.10*Math.sin(u*TAU*4)]),64),COLORS.photons,kit.beam,.8);
 const tags=[COLORS.ions,COLORS.electrons].map(c=>kit.particles(1,.062,c));
 const esPaths=[L.SPECTROMETER[0],L.SPECTROMETER[2]].map(p=>kit.line(L.sample(p.point),COLORS.neutral,kit.beam,.74));
 const field=kit.arrow(L.COOLER.gun,L.mul(L.COOLER.gunLine.tangent(0),-1),.6,COLORS.rf,kit.beam);field.setLength(.6,.13,.08);
 const chargeTags=['F⁵⁺','F⁶⁺'].map(text=>{const tag=kit.label(text,[0,0,0]);Object.assign(tag,{zh:text,kind:'bunch',stages:['separation']});return tag;});
 function label(en,zh,p,stages){const l=kit.label(en,p);Object.assign(l,{zh,stages,chapter:stages.find(s=>s!=='overview')});labels.push(l);}
 label('90° · F⁶⁺','90° · F⁶⁺',L.add(L.ANALYZER.point(.7),[0,.6,0]),['extraction']);
 label('Time gate','计数门',L.add(L.DETECTOR.daq,[0,.68,0]),['records']);
 label('0.9 m · HV','0.9 m · 调制电极',L.add(L.COOLER.center,[.76,.58,0]),['spectrum']);
 label('≈ 0.6 m · 10 meV','约 0.6 m · 10 meV',L.add(L.COOLER.center,[-.31,-.53,0]),['spectrum']);
 label('Local ECR source','本地 ECR 离子源',L.add(L.SOURCE.position,[0,1.4,0]),['overview','source']);label('RFQ · 300 keV/u','RFQ · 300 keV/u',L.add(L.RFQ_CENTER,[0,1,0]),['overview','rfq']);
 for(const [number,kind]of Object.entries(L.FUNCTIONS)){const names={injection:['YR01 · injection','YR01 · 注入'],cooler:['YR03 · electron cooler','YR03 · 电子冷却器'],rf:['YR05 · ring RF','YR05 · 环射频'],extraction:['YR07 · extraction branch','YR07 · 引出支路'],experiment:['YR09 · experiment section','YR09 · 实验区'],diagnostics:['YR11 · Schottky pickup','YR11 · 肖特基探头']};const [en,zh]=names[kind];label(en,zh,L.add(L.STRAIGHTS[+number-1].mid,[0,.85,0]),['extraction','experiment','diagnostics'].includes(kind)?['overview']:['overview',kind==='rf'?'capture':kind==='cooler'?'merge':kind]);}
 label('12 × 30° · 54.178 m','12 × 30° · 54.178 m',[0,0,0],['overview','ramp','coast']);label('YAP:Ce · product ions','YAP:Ce · 产物离子',L.add(L.DETECTOR.hit,[0,.55,0]),['overview','separation','scintillation']);label('Photocathode → dynodes','光阴极 → 打拿极',L.add(L.DETECTOR.cathode,[0,.65,0]),['photomultiplier']);label('Electron collector','电子收集器',L.add(L.COOLER.collector,[0,.5,0]),['merge']);label('Hot cathode','热阴极',L.add(L.COOLER.gun,[0,.4,0]),['gun']);label('Merged ion / electron beams','合并的离子束／电子束',L.add(L.COOLER.center,[0,.7,0]),['cooling','detune']);
 for(const [group,g]of Object.entries(hardware.groups))g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])original.push({m,group,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});
 const clear=sightline(kit);
 let state,previous='';function opacity(m,a,transparent=true,depth=false){if(m.transparent!==transparent){m.transparent=transparent;m.needsUpdate=true;}m.opacity=a;m.depthWrite=depth;}
 function update(frame,aspect=1.5){clear.reset();state=cryringModelState(frame.stage,frame.local);const stage=frame.stage,active=activeGroups(stage);if(previous!==stage){for(const o of original){const a=stage==='separation'&&o.group==='cooler'?.10:active.includes(o.group)?1:.12;opacity(o.m,o.opacity*a,o.transparent||a<1,a<1?false:o.depthWrite);}previous=stage;}
  for(const [name,m]of Object.entries(meshes)){const r=name==='gate'?.023:name==='electrons'?state.electronRadius:stage==='separation'&&name==='products'?.052:stage==='separation'&&name==='ions'?.022:state.markerRadius;if(m.userData.radius!==r){m.geometry.scale(r/m.userData.radius,r/m.userData.radius,r/m.userData.radius);m.userData.radius=r;}kit.setParticles(m,state.particles[name]);m.visible=m.count>0;}
  for(const [j,m]of tags.entries()){
   kit.setParticles(m,state.tags?[state.tags[j]]:[]);
   m.visible=!!state.tags;
  }
  for(const p of esPaths)p.visible=stage==='extraction'&&state.selection>0&&state.selection<1;
  const cut=stage!=='overview';for(const b of [...hardware.bends,...hardware.injectorBends]){b.upper.forEach(m=>m.visible=!cut);opacity(b.yoke.material,cut?.15:(active.includes('ring')?1:.12),cut,!cut);}const rfOn=stage==='ramp'||stage==='capture';
  for(const [j,arrow]of [hardware.rfArrow,hardware.returnGap].entries()){
   const u=(j?1:-1)*Math.cos(state.phase||0);
   arrow.visible=rfOn;arrow.setDirection(new T.Vector3(Math.sign(u)||1,0,0));
   arrow.setLength(.13+.27*Math.abs(u),.086,.067);
  }
  for(const [j,rod]of hardware.rods.entries()){
   const a=Math.cos(rodPhase(state.progress)+j*Math.PI);
   rod.material.emissive.setHex(stage==='rfq'?(a<0?0x095fc2:0xbc4911):0);
   rod.material.emissiveIntensity=Math.abs(a);
  }
  for(const g of hardware.coolerCoils)g.traverse(o=>{if(o.material)opacity(o.material,stage==='separation'?.08:['gun','expansion','merge','cooling','detune','recombination','spectrum'].includes(stage)?.16:(active.includes('cooler')?1:.12),true,false);});
  for(const g of hardware.sourceCoils)g.traverse(o=>{if(o.material)opacity(o.material,stage==='source'?.12:(active.includes('source')?1:.12),true,false);});
  const activeBias=['merge','cooling','detune','recombination','spectrum','records'].includes(stage);
  for(const [j,wall]of hardware.electrodes.entries()){
   const center=j>=2&&j<=7,show=stage==='spectrum'||stage==='recombination';
   const polarized=state.detuning?.deltaEV||0;
   wall.material.color.setHex(show&&center?0x009484:polarized<0?0x157bc2:0xc07a32);
   wall.material.opacity=activeBias?show&&center?.39:.13+Math.abs(polarized)*.012:(active.includes('cooler')?.12:.02);
  }
  const comparing=stage==='separation'&&L.sub(state.particles.ions[5],state.focus).reduce((z,u)=>z+u*u,0)>.004;
  chargeTags.forEach((tag,i)=>{tag.visible=stage==='separation'&&(!i||comparing);if(tag.visible)tag.position.fromArray(i?state.particles.ions[5]:state.focus);});
  tracks.product.visible=tracks.primary.visible=stage==='separation';wave.visible=stage==='source';field.visible=stage==='gun';labels.forEach(l=>l.visible=l.stages.includes(stage));clear.cut(state,aspect);return state;
 }
 update({stage:'overview',local:0});return {hardware,meshes,tracks,field,esPaths,tags,update,get state(){return state;}};
}
