import {buildHIPAHardware,HIPA_COLORS as C,changingLine} from './hipa-components.js';
import {clamp,smooth,DEG,MACHINES,cyclotronState,frontEndState,bunchingState,flatTopPass,surfaceMuon} from './hipa-physics.js';
import * as L from './hipa-layout.js';
import {buildHIPAExperiment} from './hipa-experiment.js';

export function buildHIPA(kit){
 const {THREE}=kit,groups={};for(const name of ['source','cw','buncher','axial','injector','transfer','injection','ring','extraction','delivery','targets','context','muons','sinq','instrument','detector']){const g=new THREE.Group();g.name='HIPA '+name;g.userData.chapter=({injection:'ring-injection',delivery:'switching',context:'overview',instrument:'guide',detector:'detection'})[name]||name;groups[name]=g;kit.equipment.add(g);}
 const label=(en,zh,p,parent,stages)=>{const l=kit.label(en,p,parent);l.zh=zh;l.stages=stages;return l;},hardware=buildHIPAHardware(kit,groups,label);
 const protons=kit.particles(350,.042,C.proton,kit.beam),electrons=kit.particles(140,.025,C.electron,kit.beam),neutrons=kit.particles(220,.045,C.neutron,kit.beam),atoms=kit.particles(100,.04,C.ion,kit.beam),muons=kit.particles(150,.047,C.muon,kit.beam),pions=kit.particles(45,.048,C.pion,kit.beam),losses=kit.particles(150,.03,0xae9f89,kit.beam);
 const traces=[C.proton,C.proton,0x8fa9b7,C.muon,C.electron,0xe3b465].map(c=>changingLine(kit,c,kit.beam,400,.7));const dcField=kit.arrow(L.SOURCE,[0,0,1],1,C.rf,kit.beam),bunchField=kit.arrow(L.BUNCH_LINE.point(.23),[0,0,1],1,C.rf,kit.beam);
 const experiment=buildHIPAExperiment(kit,groups,label),live=label('','',[0,0,0],kit.root,[]);live.kind='bunch';
 const neutrino=kit.particles(1,.065,0x3757ca,kit.beam),vtag=label('νμ','νμ',[0,0,0],kit.root,[]);vtag.kind='bunch';
 const mats=[];for(const [name,g]of Object.entries(groups))g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])if(!mats.some(v=>v.m===m))mats.push({name,m,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});let last='',state={};
 const activeGroups={source:['source'],cw:['source','cw'],buncher:['buncher'],axial:['axial','injector'],injector:['injector'],transfer:['injector','transfer','context'], 'ring-injection':['injection','ring'],ring:['ring'],flattop:['ring'],extraction:['ring','extraction'],targets:['delivery','targets'],muons:['targets','muons'],switching:['delivery','targets','context'],sinq:['sinq','delivery'],moderation:['sinq'],guide:['sinq','instrument'],selector:['instrument'],collimation:['instrument'],scattering:['instrument','detector'],detection:['detector'],readout:['detector'],records:['instrument','detector']};
 const annotate=(en,zh,p)=>{live.text=en;live.zh=zh||en;live.position.fromArray(L.add(p,[0,.75,0]));live.visible=true;};
 const trail=(i,path,f,start=0)=>traces[i].set(L.sample(u=>path.point(L.mix(start,f,u)),160));
 function fields(machine,s){const h=hardware.cyclotrons[machine];h.bArrow.visible=true;for(let i=0;i<h.fields.length;i++){const g=s.gaps[i],a=h.fields[i],p=L.gapPoint(machine,g.angleDeg,L.drawRadius(machine,s)),d=L.orbitTangent(machine,g.angleDeg*DEG),sign=Math.sign(g.acceleratingField)||1;a.position.fromArray(L.add(p,[0,.13,0]));a.setDirection(new THREE.Vector3(...d.map(v=>v*sign)));a.setLength(Math.max(.03,.68*Math.abs(g.acceleratingField)),.14,.08);a.setColor(g.crossing?0xeb9f32:C.rf);a.visible=g.enabled;}}
 return {groups,hardware,experiment,protons,electrons,neutrons,atoms,muons,pions,losses,label,get state(){return state;},update({stage,local:t=0}){
  if(stage!==last){last=stage;const active=stage==='overview'?Object.keys(groups):(activeGroups[stage]||[]);for(const {name,m,opacity,transparent,depthWrite}of mats){const dim=!active.includes(name);const cut=stage==='muons'&&name==='targets'||stage==='buncher'&&name==='buncher'||stage==='flattop'&&name==='ring';
    m.opacity=dim?.025:cut?Math.min(opacity,.25):opacity;m.transparent=dim||cut||transparent;m.depthWrite=dim||cut?false:depthWrite;m.needsUpdate=true;}for(const [machine,h]of Object.entries(hardware.cyclotrons)){const closed=stage==='overview'||(!active.includes(machine));h.upperPoles.forEach(p=>p.visible=closed);h.root.traverse(o=>{if(o.userData.part==='rf-roof')o.visible=closed;});}}
  let nu=[],pp=[],ep=[],np=[],ap=[],mp=[],pip=[],lp=[];state={};traces.forEach(l=>l.set([]));dcField.visible=bunchField.visible=false;Object.values(hardware.cyclotrons).forEach(h=>{h.bArrow.visible=false;h.fields.forEach(a=>a.visible=false);});kit.labels.forEach(l=>l.visible=!!l.stages?.includes(stage));live.visible=false;kit.setParticles(hardware.wheelM.hot,[]);kit.setParticles(hardware.wheelE.hot,[]);hardware.kicker.traverse(o=>{if(o.material?.emissive)o.material.emissive.setHex(0);});
  if(stage==='source'){
   const s=frontEndState(stage,t);state.front=s;
   for(let i=0;i<28;i++){const phase=i*2.399;const center=L.add(L.SOURCE,[.22*Math.cos(phase),.23*Math.sin(phase),-.5+(i%7)*.12]);if(!s.ionized)ap.push(center);else if(!s.extracted){pp.push(center);ep.push(L.add(center,[.16*Math.cos(t*7+i),.16*Math.sin(t*7+i),0]));}}
   if(t>=1&&t<8)traces[4].set(L.sample(u=>L.add(L.SOURCE,[.45*Math.sin(u*35-t*6),.3*Math.cos(u*35-t*6),-1+u*2]),90));
   if(s.extracted){const p=L.add(L.SOURCE,[0,0,.8*smooth((t-8)/6)]);pp=L.beamPacket(p,[0,0,1],35,.16,.045);ep=L.beamPacket(L.add(L.SOURCE,[.9,0,-.3]),[1,0,0],24,.3,.08);dcField.visible=true;dcField.position.fromArray(L.add(L.SOURCE,[.25,0,0]));dcField.setLength(.7,.15,.08);annotate('H⁺ · '+s.energyKeV.toFixed(0)+' keV','H⁺ · '+s.energyKeV.toFixed(0)+' keV',p);}
  }
  if(stage==='cw'){const s=frontEndState(stage,t),p=L.CW_LINE.point((.8+13.2*s.progress)/14);state.front=s;pp=L.beamPacket(p,L.CW_LINE.tangent(s.progress),35,.28,.05);trail(0,L.CW_LINE,s.progress);dcField.visible=true;dcField.position.fromArray(L.add(p,[.3,0,0]));dcField.setLength(1.1,.2,.1);annotate(s.energyKeV.toFixed(0)+' keV','',p);}
  if(stage==='buncher'){
   const s=bunchingState(t),u=clamp(t/18),d=L.BUNCH_LINE.tangent(u);
   state.bunches=s;state.bunchWidth=s.at(-1).phase-s[0].phase;
   const centre=L.BUNCH_LINE.point(u);
   const pos=b=>L.add(L.add(centre,d,1.18*b.phase),[.033*Math.sin(b.i*2.4),.032*Math.cos(b.i*2.4),0]);
   pp=s.map(pos);ep=s.slice(-6).map(pos);mp=s.slice(0,6).map(pos);
   const k=u<.36?0:1,at=k?.5:.23;
   const nearest=s.reduce((a,b)=>Math.abs(b.x-at)<Math.abs(a.x-at)?b:a);
   const kick=k?nearest.third/1.2:nearest.first/8.5;
   bunchField.visible=Math.abs(nearest.x-at)<.019&&Math.abs(kick)>.03;
   bunchField.position.fromArray(L.add(L.BUNCH_LINE.point(at),[0,.88,0]));
   bunchField.setDirection(new THREE.Vector3(0,0,kick<0?-1:1));
   bunchField.setLength(.11+.91*Math.abs(kick),.125,.09);
   trail(0,L.BUNCH_LINE,u);
  }
  if(stage==='axial'){const f=clamp(t/16);pp=L.beamPacket(L.AXIAL.point(f),L.AXIAL.tangent(f),28,.12,.035);trail(0,L.AXIAL,f);state.energyMeV=.87;}
  if(stage==='injector'||stage==='ring'||stage==='overview'){
   const machine=stage==='injector'?'injector':'ring',s=stage==='overview'?{...cyclotronState('ring',(t*.6)%MACHINES.ring.turns),position:L.cyclotronPoint('ring',(t*.6)%MACHINES.ring.turns)}:stage==='injector'?L.injectorTour(t):L.ringTour(t);state.machine=s;pp=L.beamPacket(s.position,L.orbitTangent(machine,s.angle),36,t<10?.1:.3,.045);if(stage!=='overview'){fields(machine,s);const start=Math.max(0,s.turns-(t<14?1:6));traces[0].set(L.sample(u=>L.cyclotronPoint(machine,L.mix(start,s.turns,u)),360));annotate(s.energyMeV.toFixed(2)+' MeV · '+s.turnNumber,'',s.position);}
  }
  if(stage==='transfer'){const f=clamp(t/20)*2,route=f<.35?L.INJECTOR_EXIT:L.IW2,u=f<.35?f/.35:(f-.35)/1.65;pp=L.beamPacket(route.point(u),route.tangent(u),32,.3,.045);trail(0,route,u);state.energyMeV=72;}
  if(stage==='ring-injection'){const f=clamp(t/18);pp=L.beamPacket(L.RING_INJECTION.point(f),L.RING_INJECTION.tangent(f),32,.25,.04);trail(0,L.RING_INJECTION,f);state.energyMeV=72;}
  if(stage==='flattop'){
   const pass=flatTopPass(t),s=cyclotronState('ring',pass.turns);
   state.machine=s;state.phase=pass.phase;
   fields('ring',s);
   const point=deg=>L.cyclotronPoint('ring',40.25+(pass.degrees-deg)/(360*MACHINES.ring.h));
   for(let n=0;n<=70;n++){
    const p=point(n-35),angle=n*2.4;
    pp.push(L.add(p,[.024*Math.cos(angle),.045*Math.sin(angle),.024*Math.sin(angle)]));
   }
   const centre=point(pass.degrees);
   mp=L.beamPacket(centre,L.orbitTangent('ring',260*DEG),12,.075,.06);
   traces[0].set(L.sample(u=>point(-35+u*70),90));
   annotate('C5 · '+pass.degrees.toFixed(1)+'°','',centre);
  }
  if(stage==='extraction'){
   const m=MACHINES.ring,u=clamp((t-6)/18),before=t<6,s=cyclotronState('ring',m.turns-.2+.2*clamp(t/6)),p=before?L.cyclotronPoint('ring',s.turns):L.RING_EXIT.point(u),d=before?L.orbitTangent('ring',s.angle):L.RING_EXIT.tangent(u);pp=L.beamPacket(p,d,35,.2,.035);state.extraction={progress:u,position:p,energyMeV:590};traces[0].set(L.sample(v=>L.cyclotronPoint('ring',m.turns-.2+.2*v),100));traces[2].set(L.sample(v=>L.cyclotronPoint('ring',m.turns-1.2+.4*v),130));if(!before)trail(1,L.RING_EXIT,u);annotate('EEC · 50 μm septum','EEC · 50 μm 薄隔板',L.RING_EXIT.point(0));
  }
  if(stage==='targets'){
   const f=clamp(t/22)*3.5,route=f<1?L.NORMAL:f<2?L.M_TO_E:L.TO_SINQ,u=f<1?f:f<2?f-1:(f-2)/1.5*.25;
   const count=f<1?90:f<2?89:62;pp=L.beamPacket(route.point(u),route.tangent(u),count,.65,.08);state.energyMeV=f<2?590:575;state.transmission=f<1?1:f<2?.99:.69;
   if(f>=1){const spread=clamp((t-22/3.5)/4);lp.push(...Array.from({length:12},(_,i)=>L.add(L.TARGET_M,[spread*(i%3-.5),spread*Math.sin(i*2.4),spread*Math.cos(i*2.4)])));}if(f>=2){const spread=clamp((t-44/3.5)/4);lp.push(...Array.from({length:45},(_,i)=>L.add(L.TARGET_E,[spread*(i%4),spread*Math.sin(i*2.4),spread*Math.cos(i*2.4)])));kit.setParticles(hardware.wheelE.hot,L.beamPacket(L.TARGET_E,[1,0,.8],25,.4,.18));}trail(0,route,u);
  }
  if(stage==='muons'){
   state.muon=surfaceMuon();
   const start=L.add(L.TARGET_E,[0,0,.17]);
   if(t<3)pp=L.beamPacket(L.add(L.TARGET_E,[-3+t,0,-2.4+.8*t]),[1,0,.8],20,.2,.04);
   else if(t<6){
    const p=L.lerp(L.TARGET_E,start,1-(1-clamp((t-3)/2))**2);
    pip=[p];traces[3].set([L.TARGET_E,p]);annotate('π⁺','',p);
   }else{
    const tau=t-6,slow=clamp(tau/4),later=clamp((tau-4)/8);
    const step=slow*1.32+later*2.64+(L.MUON_LINE.length-4.13)*later*later;
    const p=L.MUON_LINE.point((.17+step)/L.MUON_LINE.length);
    mp=[p];traces[3].set(L.sample(u=>L.MUON_LINE.point((.17+step*u)/L.MUON_LINE.length),120));
    const other=L.add(start,[0,0,-tau*.33/(state.muon.muonMomentumMeV/state.muon.muonEnergyMeV)]);
    traces[4].set([start,other]);nu=[other];state.decay={start,muon:p,neutrino:other};
    if(tau<4.5){vtag.visible=true;vtag.position.fromArray(other);}
    annotate('μ⁺ · 4.12 MeV','',p);
   }
  }
  if(stage==='switching'){const packets=L.deliveryPackets(t);state.delivery=packets;state.ucnEnabled=t>=6&&t<11;for(const p of packets)pp.push(...L.beamPacket(p.position,p.direction,10,.35,.04));hardware.kicker.traverse(o=>{if(o.material?.emissive)o.material.emissive.setHex(state.ucnEnabled?0x4c3514:0);});annotate(state.ucnEnabled?'UCN pulse · diverted':'M / E / SINQ · through',state.ucnEnabled?'UCN 脉冲 · 偏转':'M／E／SINQ · 直通',L.KICKER);}
  for(const w of [hardware.wheelM,hardware.wheelE])w.wheel.rotation.x=t*.65;
  for(const [mesh,p]of [[neutrino,nu],[protons,pp],[electrons,ep],[neutrons,np],[atoms,ap],[muons,mp],[pions,pip],[losses,lp]])kit.setParticles(mesh,p);
  if(stage==='buncher'||stage==='flattop'||stage==='muons'){
   for(const mesh of [electrons,muons,pions]){
    const r=mesh===electrons?2.9:stage==='muons'?2.5:1.45;
    for(let j=0;j<mesh.count;j++)for(const k of [0,5,10])mesh.instanceMatrix.array[16*j+k]=r;
   }
  }
  experiment.update(stage,t);state.experiment=experiment.state;
 }};
}
