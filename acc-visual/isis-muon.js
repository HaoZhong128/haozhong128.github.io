import {component} from './bepc-components.js';
import {C,align,torus,shell,pipe,changingLine} from './isis-components.js';
import {GRAPHITE,EMU,MUON_KICK,STRAIGHT_STOP,MUON_EVENT,muonTravel,pmtPoint,muonPoint,muonLocal,muonVector,detectorChannelPoint,guidePoint,sample,tangent,lerp,packet} from './isis-layout.js';
import {clamp,mix,muonSpin,muonRecordState,detectorSignal} from './isis-physics.js';
export function pulsePosition(pulse,u,side){
 const branch=pulse===0?(side>0?'emu':'hifi'):'closed',p=muonPoint(branch,u);
 // Split the beam ahead of the central electrode. The closed straight stays dark.
 const z=clamp((u-.466)/.037)*clamp((.64-u)/.09);
 p[2]-=side*.16*z;return p;
}
export function buildMuonInstrument(kit,g,label){const {THREE}=kit,detectors=[],guides=[],pmts=[];
 const target=kit.box(...GRAPHITE,.09,1.35,1.35,0x737d87,g.pion);target.rotation.y=-Math.PI/4;
 for(const y of [-.85,.85])kit.box(GRAPHITE[0],GRAPHITE[1]+y,GRAPHITE[2],.25,.14,1.65,0xb0bbc7,g.pion);
 pipe(kit,u=>muonPoint('emu',.52*u),g.muonline,140,.055);
 for(const branch of ['emu','hifi','closed'])pipe(kit,u=>muonPoint(branch,.52+.48*u),g.muonline,72,.055);
 for(const u of [.055,.10,.145,.405,.436,.48]){
  const fn=u=>muonPoint('emu',u),q=component(kit,'quadrupole',g.muonline,fn(u),tangent(fn,u));q.scale.set(.25,.62,.62);
 }
 for(const [a,b]of [[.18,.28],[.28,.38]]){
  const q=new THREE.Group();g.muonline.add(q);
  for(let i=0;i<12;i++){
   const u=mix(a,b,(i+.5)/12),m=align(kit,q,muonPoint('emu',u),tangent(u=>muonPoint('emu',u),u));
   for(const y of [-.36,.36])kit.box(0,y,0,.54,.18,.9,0x718fa8,m).userData.muonCutaway=y>0;
  }
 }
 const separator=align(kit,g.muonline,muonPoint('emu',.459),[1,0,0]);
 for(const y of [-.5,.5])kit.box(0,y,0,1.6,.12,1,0x9c88a8,separator);
 const picker=align(kit,g.muonline,MUON_KICK,[1,0,0]);
 for(const z of [-.55,0,.55])kit.box(0,0,z,1.7,1.1,z===0?.03:.08,z===0?0xc9a06a:0x869fba,picker).userData.muonCutaway=true;
 const pickerFields=[-1,1].map(s=>{const a=kit.arrow([0,0,s*.12],[0,0,s],.31,0xd5a849,picker);a.setLength(.31,.09,.05);return a;});
 for(const branch of ['emu','hifi']){
  const fn=u=>muonPoint(branch,u);
  for(const u of [.66,.724,.78,.84]){
   const q=component(kit,u===.66?'dipole':'quadrupole',g.muonline,fn(u),tangent(fn,u),.3);
   if(u!==.66)q.scale.set(.27,.48,.48);else q.traverse(o=>{if(o.material)o.userData.muonCutaway=true;});
  }
  const slits=align(kit,g.muonline,fn(.7),tangent(fn,.7));
  for(const z of [-.26,.26])kit.box(0,0,z,.12,.7,.25,0x94a3af,slits);
 }
 const hi=align(kit,g.muonline,muonPoint('hifi',1),[.8,0,.6]);
 shell(kit,hi,[0,0,0],1.1,2,0xb3c3d1,'x');
 for(const x of [-.94,.94])torus(kit,hi,x,1.12,.13,0x8394ab);
 kit.box(...STRAIGHT_STOP,.23,.9,1.1,0x7d8b96,g.muonline);
 label('HiFi','HiFi',muonPoint('hifi',1).map((v,i)=>v+(i===1?1.5:0)),g.muonline,['muonline']);
 const sampleHolder=kit.box(...EMU,.035,.55,.55,0xc6a17a,g.instrument,{transparent:true,opacity:.35,depthWrite:false});
 sampleHolder.rotation.y=Math.atan2(.6,.8);
 const cryostat=shell(kit,g.instrument,[EMU[0],EMU[1]+.2,EMU[2]],.46,2.5,0x9db3c4,'y');cryostat.material.transparent=true;cryostat.material.opacity=.12;cryostat.material.depthWrite=false;
 for(let i=0;i<96;i++){
  const p=detectorChannelPoint(i),d=new THREE.Vector3(...EMU).sub(new THREE.Vector3(...p)).normalize();
  const scint=kit.box(...p,.28,.28,.14,i>=48?0x539fba:0xbb8caa,g.instrument);
  scint.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),d);scint.userData.channel=i+1;detectors.push(scint);
  const guide=kit.pipe(sample(u=>guidePoint(i,u),14),.052,0xaac7d2,g.instrument);guide.material.transparent=true;guide.material.opacity=.24;guide.material.depthWrite=false;guides.push(guide);
  const q=align(kit,g.instrument,pmtPoint(i,.32),muonVector([0,0,1]));pmts.push(shell(kit,q,[0,0,0],.12,.64,0x647d91,'x'));
 }
 const mainCoils=[];for(const s of [-1,1]){const q=align(kit,g.instrument,muonLocal([0,0,s*.95]),muonVector([0,0,1]));mainCoils.push(torus(kit,q,0,2.7,.11,0x9dabb7));}
 const calibrationCoils=[];for(const s of [-1,1]){const q=align(kit,g.instrument,muonLocal([0,s*1.85,0]),[0,1,0]);calibrationCoils.push(torus(kit,q,0,1.45,.065,0xb7905e));}
 const field=kit.arrow(muonLocal([-.9,-1.4,0]),[0,1,0],2.8,0xa786bc,g.instrument);field.setLength(2.8,.25,.13);
 const spin=kit.arrow(EMU,[1,0,0],1,0x138a82,kit.beam);spin.setLength(1,.2,.12);const productionSpin=kit.arrow(GRAPHITE,[0,0,-1],1,C.muon,kit.beam);productionSpin.setLength(1,.2,.12);
 const pions=kit.particles(8,.13,0xb789b6,kit.beam),muons=kit.particles(100,.055,C.muon,kit.beam),neutrinos=kit.particles(6,.07,0x9aa9bb,kit.beam),positrons=kit.particles(64,.06,C.positron,kit.beam),photons=kit.particles(30,.035,C.photon,kit.beam),charges=kit.particles(80,.024,C.electron,kit.beam),hits=kit.particles(64,.12,0xe0b24c,kit.beam),protons=kit.particles(40,.055,C.proton,kit.beam);
 const pulseTracks=[-1,1].map(()=>changingLine(kit,C.muon,kit.beam,98,.92));
 const track=changingLine(kit,C.positron,kit.beam,120,.7),lightTrack=changingLine(kit,C.photon,kit.beam,80,.65),spinTrace=changingLine(kit,0x2c9e91,kit.beam,100,.5);
 const channel=MUON_EVENT,record=kit.box(...pmtPoint(channel,.9),.25,.2,.35,0x57aa91,kit.beam);record.visible=false;
 const dynodes=[];for(let j=0;j<5;j++)dynodes.push(kit.box(...pmtPoint(channel,.08+j*.11,j%2?-.045:.045),.05,.025,.13,0xb29b75,g.instrument));
 label('Graphite → π⁺ → μ⁺','石墨 → π⁺ → μ⁺',GRAPHITE.map((v,i)=>v+(i===1?1.8:0)),g.pion,['overview','pion']);
 label('26.5 MeV/c · EMU','26.5 MeV/c · EMU',[-48,5.2,34],g.muonline,['muonline']);
 label('Pulse 1 → EMU / HiFi','第一脉冲 → EMU／HiFi',[-32,5.1,36],g.muonline,['muonline']);
 label('Straight inactive','直线支路停用',[-23,4.4,36],g.muonline,['muonline']);
 label('EMU · 2 × 3 × 16', 'EMU · 2 × 3 × 16',EMU.map((v,i)=>v+(i===1?4.1:0)),g.instrument,['overview','muonline','implantation','spin','asymmetry']);
 label('2 mT transverse field','2 mT 横向磁场',muonLocal([0,2.3,0]),g.instrument,['spin']);
 label('Scintillator → guide → PMT','闪烁体 → 导光体 → 光电倍增管',guidePoint(channel,.7).map((v,i)=>v+(i===1?.7:0)),g.instrument,['detection']);
 const instrumentMats=[];g.instrument.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])instrumentMats.push({m,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});let lastStage='';
 return {pulseTracks,detectors,guides,pmts,muons,positrons,photons,charges,hits,record,spin,productionSpin,pickerFields,field,update(stage,t){let pi=[],mu=[],nu=[],po=[],ph=[],ch=[],hp=[],pr=[];record.visible=false;spin.visible=false;productionSpin.visible=false;field.visible=stage==='spin';pulseTracks.forEach(line=>line.set([]));track.set([]);lightTrack.set([]);spinTrace.set([]);pickerFields.forEach(a=>a.visible=stage==='muonline'&&muonTravel(t)<.562);
  const active=['overview','implantation','spin','detection','asymmetry'].includes(stage);if(lastStage!==stage)for(const {m,opacity,transparent,depthWrite}of instrumentMats){m.opacity=active?opacity:.025;m.transparent=active?transparent:true;m.depthWrite=active?depthWrite:false;}
  if(stage==='pion'){const origin=[GRAPHITE[0],GRAPHITE[1],GRAPHITE[2]+.45];if(t<4)pr=packet([mix(GRAPHITE[0]+5,GRAPHITE[0],t/4),GRAPHITE[1],GRAPHITE[2]],[-1,0,0],30,.5,.035);if(t>=4&&t<8)pi=[origin];if(t>=8){const f=clamp((t-8)/10);mu=[[origin[0],origin[1],origin[2]+2.8*f]];nu=[[origin[0],origin[1],origin[2]-2.8*f]];productionSpin.visible=true;productionSpin.position.fromArray(mu[0]);} }
  if(stage==='muonline'){
   const u=muonTravel(t);for(const side of [-1,1]){
    if(u<.467&&side<0)continue;
    const p=pulsePosition(0,u,side),T=tangent(v=>pulsePosition(0,v,side),u);
    const start=Math.max(side<0?.466:muonTravel(0),u-.21);
    pulseTracks[side<0?0:1].set(sample(v=>pulsePosition(0,mix(start,u,v),side),96));
    mu.push(...packet(p,T,20,.3,.025));
   }
  }
  if(stage==='implantation'){const f=clamp(t/8),p=muonLocal([0,0,mix(-6,0,f)]);mu=packet(p,muonVector([0,0,1]),30,.05+.25*(1-f),.035);if(t>8){mu=[EMU];spin.visible=true;spin.position.fromArray(EMU);spin.setDirection(new THREE.Vector3(...muonVector([0,0,-1])));spin.setLength(1,.2,.12);}}
  if(stage==='spin'){if(lastStage!==stage){for(const {m}of instrumentMats){m.opacity=Math.min(m.opacity,.08);m.transparent=true;m.depthWrite=false;}calibrationCoils.forEach(c=>c.material.opacity=.42);sampleHolder.material.opacity=.25;field.traverse(o=>{if(o.material)o.material.opacity=1;});}const s=muonSpin(t/22*8);mu=[EMU];spin.visible=true;spin.position.fromArray(EMU);spin.setDirection(new THREE.Vector3(...muonVector(s.direction)));spin.setLength(.3+.9*s.polarization,.17,.09);spinTrace.set(sample(u=>muonLocal([Math.sin(u*2*Math.PI)*1.2,0,-Math.cos(u*2*Math.PI)*1.2]),90));}
  if(stage==='detection'){const state=detectorSignal(t),end=detectorChannelPoint(channel);detectors.forEach((d,i)=>{d.material.transparent=i!==channel;d.material.opacity=i===channel?1:.055;d.material.depthWrite=i===channel;});guides.forEach((d,i)=>d.material.opacity=i===channel?.35:.04);pmts.forEach((d,i)=>{d.material.transparent=true;d.material.opacity=i===channel?.2:.04;d.material.depthWrite=false;});mainCoils.forEach(c=>{c.material.transparent=true;c.material.opacity=.05;});calibrationCoils.forEach(c=>{c.material.transparent=true;c.material.opacity=.06;});if(state.phase==='muon'){mu=[EMU];spin.visible=true;spin.position.fromArray(EMU);spin.setDirection(new THREE.Vector3(...muonVector(muonSpin(state.decayUS*t/4).direction)));spin.setLength(.9,.18,.09);}if(state.phase==='positron'){po=[lerp(EMU,end,state.flight)];track.set([EMU,po[0]]);nu=[muonLocal([1.7*state.flight,-.7*state.flight,-1.4*state.flight]),muonLocal([-.8*state.flight,-1.5*state.flight,-.8*state.flight])];}if(t>=8){hp=[end];track.set([EMU,end]);}if(state.phase==='photons'){ph=Array.from({length:14},(_,i)=>guidePoint(channel,clamp(state.light-i*.012)));lightTrack.set(sample(u=>guidePoint(channel,u*state.light),60));}if(state.phase==='charge'){const f=state.charge;ch=Array.from({length:Math.round(5+50*f)},(_,i)=>pmtPoint(channel,.08+.5*f,.045*Math.sin(i*2.4)+.02*Math.sin(f*12),.04*Math.cos(i*2.4)));}record.visible=state.recorded;}
  if(stage==='asymmetry'){const state=muonRecordState(t/28*8);const last=state.records.slice(-48);hp=last.map(e=>detectorChannelPoint(e.channel));if(t>0)mu=[EMU];spin.visible=t>0;spin.position.fromArray(EMU);const s=muonSpin(t/28*8);spin.setDirection(new THREE.Vector3(...muonVector(s.direction)));spin.setLength(.3+.9*s.polarization,.17,.09);}
  if(lastStage!==stage){for(const {m}of instrumentMats)m.needsUpdate=true;lastStage=stage;}kit.setParticles(pions,pi);kit.setParticles(muons,mu);kit.setParticles(neutrinos,nu);kit.setParticles(positrons,po);kit.setParticles(photons,ph);kit.setParticles(charges,ch);kit.setParticles(hits,hp);kit.setParticles(protons,pr);
 }};
}
