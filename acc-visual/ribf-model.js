import {buildRIBFHardware,RIBF_COLORS as C,changingLine} from './ribf-components.js';
import {clamp,smooth,DEG,MACHINES,cyclotronState,sourceState,chargeSelection,bunchingState,linacState,stripperState} from './ribf-physics.js';
import * as L from './ribf-layout.js';
import {buildRIBFExperiment} from './ribf-experiment.js';
const subpath=(r,a,b)=>L.pathFromFunction(u=>r.point(L.mix(a,b,u)),u=>r.tangent(L.mix(a,b,u)));
const sourceExit=L.add(L.SOURCE,[2.25,0,0]);
const chargeRoute=L.joinPaths([L.straight(sourceExit,L.SOURCE_LINE.point(1)),L.ANALYZER]);
const dtlRoute=L.joinPaths([L.straight(L.LINAC_ROUTES.rfq.point(1),L.LINAC_ROUTES.dtl1.point(0)),L.LINAC_ROUTES.dtl1,L.straight(L.LINAC_ROUTES.dtl1.point(1),L.LINAC_ROUTES.dtl2.point(0)),L.LINAC_ROUTES.dtl2,L.straight(L.LINAC_ROUTES.dtl2.point(1),L.LINAC_ROUTES.dtl3.point(0)),L.LINAC_ROUTES.dtl3]);
const rrcInjection=L.joinPaths([L.TRANSFERS['rilac-rrc'],L.INJECTIONS.rrc]),srcInjection=L.joinPaths([L.EXITS.irc,L.TRANSFERS['irc-src'],L.INJECTIONS.src]),srcExtraction=L.joinPaths([L.EXITS.src,L.TRANSFERS['src-f0']]);
const stripperRoutes={};
for(const [kind,prev,next,key]of [['helium','rrc','frc','rrc-frc'],['graphite','frc','irc','frc-irc']]){const r=L.TRANSFERS[key],s=L.STRIPPERS[kind],half=kind==='graphite'?0:1/r.length;stripperRoutes[kind]={prev,next,route:r,before:L.joinPaths([L.EXITS[prev],subpath(r,0,s.fraction-half)]),a:s.fraction-half,b:s.fraction+half,select:s.selectorFraction};}
export const RIBF_TOURS={charge:chargeRoute,dtl:dtlRoute,rrcInjection,srcInjection,srcExtraction,strippers:stripperRoutes};
export function buildRIBF(kit){
 const {THREE}=kit,groups={};for(const name of ['source','charge','buncher','rfq','dtl','rrc','frc','irc','src','transfer','helium','graphite','context','target','separator','detectors','experiment']){const g=new THREE.Group();g.name='RIBF '+name;g.userData.chapter=({transfer:'rrc-injection',target:'production',separator:'collection',detectors:'tracking',experiment:'tagged-beam',context:'overview'})[name]||name;groups[name]=g;kit.equipment.add(g);}
 const label=(en,zh,p,parent,stages)=>{const l=kit.label(en,p,parent);l.zh=zh;l.stages=stages;return l;};
 const hardware=buildRIBFHardware(kit,groups,label),ions=kit.particles(280,.035,C.uranium,kit.beam),electrons=kit.particles(180,.021,C.electron,kit.beam),atoms=kit.particles(130,.04,0x9eafbd,kit.beam),losses=kit.particles(180,.029,0x9f99ad,kit.beam),hot=kit.particles(80,.034,0xd88a68,kit.beam),cold=kit.particles(80,.034,0x48a3b3,kit.beam);
 const traces=[C.uranium,C.uranium,0x9aaeba,C.electron,0xb9a484].map(c=>changingLine(kit,c,kit.beam,500,.72)),field=kit.arrow([0,0,0],[1,0,0],.6,C.rf,kit.beam);field.setLength(.6,.14,.08);
 const experiment=buildRIBFExperiment(kit,groups,label),live=label('','',[0,0,0],kit.root,[]);live.kind='bunch';const mats=[];for(const [name,g]of Object.entries(groups))g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])if(!mats.some(v=>v.m===m))mats.push({name,m,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});
 const activeGroups={source:['source'],charge:['source','charge'],buncher:['buncher'],rfq:['rfq'],dtl:['rfq','dtl'],'rrc-injection':['dtl','transfer','rrc'],rrc:['rrc'],helium:['rrc','transfer','helium','frc'],frc:['frc'],graphite:['frc','transfer','graphite','irc'],irc:['irc'],'src-injection':['irc','transfer','src'],src:['src'],extraction:['src','transfer','target'],production:['target','separator'],collection:['target','separator'],degrader:['separator'],separation:['separator'],tracking:['separator','detectors'],timing:['separator','detectors'],ionization:['detectors'],identification:['detectors'], 'tagged-beam':['detectors','experiment'],records:['detectors','experiment']};
 let last='',state={};
 const annotate=(text,zh,p)=>{live.text=text;live.zh=zh||text;live.position.fromArray(L.add(p,[0,.7,0]));live.visible=true;};
 const trail=(index,r,u,a=0)=>traces[index].set(L.sample(v=>r.point(L.mix(a,u,v)),220));
 function orbitFields(machine,s){const h=hardware.cyclotrons[machine];h.bArrow.visible=true;for(let i=0;i<h.fields.length;i++){const g=s.gaps[i],a=h.fields[i],p=L.gapPoint(machine,g.angleDeg,L.drawRadius(machine,s)),d=L.orbitTangent(machine,g.angleDeg*DEG),sign=Math.sign(g.field)||1;a.position.fromArray(L.add(p,[0,.12,0]));a.setDirection(new THREE.Vector3(...d.map(v=>v*sign)));a.setLength(Math.max(.025,.72*Math.abs(g.field)),.12,.065);a.setColor(g.crossing?0xecaf48:C.rf);a.visible=true;}}
 function axialField(position,direction,strength){field.visible=true;field.position.fromArray(L.add(position,[0,.12,0]));field.setDirection(new THREE.Vector3(...direction.map(v=>v*(Math.sign(strength)||1))));field.setLength(Math.max(.03,.6*Math.abs(strength)),.13,.07);}
 return {groups,hardware,experiment,ions,electrons,atoms,losses,hot,cold,traces,label,get state(){return state;},update({stage,local:t=0}){
  if(stage!==last){last=stage;const active=stage==='overview'?Object.keys(groups):(activeGroups[stage]||[]);for(const {name,m,opacity,transparent,depthWrite}of mats){const dim=!active.includes(name);m.opacity=dim?.035:opacity;m.transparent=dim||transparent;m.depthWrite=dim?false:depthWrite;m.needsUpdate=true;}for(const [n,h]of Object.entries(hardware.cyclotrons)){const closed=stage==='overview'||!active.includes(n);h.upperPoles.forEach(p=>p.visible=closed);h.root.traverse(o=>{if(o.userData.part==='rf-roof')o.visible=closed;});}}
  let ip=[],ep=[],ap=[],lp=[],hp=[],cp=[];state={stage,local:t};field.visible=false;traces.forEach(l=>l.set([]));Object.values(hardware.cyclotrons).forEach(h=>{h.bArrow.visible=false;h.fields.forEach(a=>a.visible=false);});hardware.rfq.fields.forEach(a=>a.visible=false);kit.labels.forEach(l=>l.visible=!!l.stages?.includes(stage));live.visible=false;
  if(stage==='source'){
   const s=sourceState(t),p=s.extracted?L.add(L.SOURCE,[2.25*smooth((t-12)/4),0,0]):L.SOURCE;state.source=s;state.position=p;state.energyMeVu=s.energyMeVu;
   if(!s.extracted){for(let i=0;i<25;i++){const a=i*2.399963,at=L.add(L.SOURCE,[(i%5-2)*.14,.16*Math.sin(a),.16*Math.cos(a)]);if(s.Q===0)ap.push(at);else ip.push(at);if(t>1)for(let j=0;j<3;j++)ep.push(L.add(at,[.10*Math.sin(t*4+j+i),.09*Math.cos(t*7+j),.09*Math.sin(t*7+j)]));}if(t>=1)traces[3].set(L.sample(u=>L.add(L.SOURCE,[-.65,.2+u*1.3,.10*Math.sin(u*50-t*6)]),120));}
   else{ip=L.beamPacket(p,[1,0,0],35,.14,.035);axialField(L.add(p,[0,.2,0]),[1,0,0],1);}
   annotate('²³⁸U'+s.Q+'⁺ · '+s.boundElectrons+' bound e⁻','²³⁸U'+s.Q+'⁺ · '+s.boundElectrons+' 个束缚电子',p);
  }
  if(stage==='charge'){
   const u=clamp(t/16),p=chargeRoute.point(u),d=chargeRoute.tangent(u),side=[-d[2],0,d[0]],s=chargeSelection(t);state.position=p;state.charges=s;state.energyMeVu=.0033;
   for(const q of s){if(!q.accepted&&u>.96)continue;const offset=(q.Q-35)*.23*smooth((u-.35)/.55),at=L.add(p,side,offset),packet=L.beamPacket(at,d,12,.15,.024);(q.accepted?ip:lp).push(...packet);}trail(0,chargeRoute,u);annotate('²³⁸U³⁵⁺ · Bρ selection','²³⁸U³⁵⁺ · 磁刚度选择',p);
  }
  if(stage==='buncher'){
   const s=bunchingState(t),u=clamp(t/16),p=L.BUNCH_LINE.point(u),d=L.BUNCH_LINE.tangent(u);state.position=p;state.bunches=s;state.energyMeVu=.0033;state.bunchWidth=s.at(-1).phase-s[0].phase;
   s.forEach((b,i)=>{const at=L.add(L.add(p,d,b.phase*.7),[.025*Math.sin(i*2.4),.025*Math.cos(i*2.4),0]);(b.energyMeVu>.00332?hp:b.energyMeVu<.00328?cp:ip).push(at);});axialField(L.BUNCH_LINE.point(.2),d,Math.cos(t*1.5));trail(0,L.BUNCH_LINE,u);
  }
  if(stage==='rfq'||stage==='dtl'){
   let r,u,s,p,d;if(stage==='rfq'){r=L.LINAC_ROUTES.rfq;u=clamp(t/20);s=linacState('rfq',u);p=r.point(u);d=r.tangent(u);const localX=(u-.5)*r.length;hardware.rfq.fields.forEach((a,i)=>{const angle=i*Math.PI/2,sign=(i%2?-1:1)*Math.cos(s.phase);a.visible=true;a.position.set(localX,.17*Math.cos(angle),.17*Math.sin(angle));a.setDirection(new THREE.Vector3(0,Math.cos(angle)*sign,Math.sin(angle)*sign).normalize());a.setLength(Math.max(.015,.14*Math.abs(sign)),.04,.023);});}
   else{r=dtlRoute;u=clamp(t/22);p=r.point(u);d=r.tangent(u);let name='dtl1',f=0;for(const n of ['dtl1','dtl2','dtl3']){const rr=L.LINAC_ROUTES[n];if(p[2]>=rr.point(0)[2]){name=n;f=clamp((p[2]-rr.point(0)[2])/rr.length);}}s=linacState(name,f);}
   state.linac=s;state.position=p;state.energyMeVu=s.energyMeVu;ip=L.beamPacket(p,d,32,.14,stage==='rfq'?.025+.07*(1-u):.028);trail(0,r,u);if(s.activeGap){const actual=L.LINAC_ROUTES[s.section].point(s.activeGap.position);axialField(actual,d,s.activeGap.polarity*Math.cos(s.phase));}annotate((s.energyMeVu*1000).toFixed(1)+' keV/u · '+s.section.toUpperCase(),'',p);
  }
  if(stage==='rrc-injection'||stage==='src-injection'){
   const r=stage==='rrc-injection'?rrcInjection:srcInjection,u=clamp(t/18),p=r.point(u);state.position=p;state.energyMeVu=stage==='rrc-injection'?.669:114;ip=L.beamPacket(p,r.tangent(u),32,.16,.029);trail(0,r,u);annotate(state.energyMeVu+' MeV/u','',p);
  }
  if(Object.hasOwn(MACHINES,stage)||stage==='overview'){
   const name=stage==='overview'?'src':stage,s=stage==='overview'?{...cyclotronState('src',t*.5%MACHINES.src.turns),position:L.cyclotronPoint('src',t*.5%MACHINES.src.turns)}:L.cyclotronTour(name,t);state.machine=s;state.position=s.position;state.energyMeVu=s.energyMeVu;ip=L.beamPacket(s.position,L.orbitTangent(name,s.angle),34,.13,.03);
   if(stage!=='overview'){orbitFields(name,s);traces[0].set(L.sample(u=>L.cyclotronPoint(name,L.mix(Math.max(0,s.turns-(t<12?1:4)),s.turns,u)),420));annotate('²³⁸U'+s.Q+'⁺ · '+s.energyMeVu.toFixed(2)+' MeV/u','',s.position);}
  }
  if(stage==='helium'||stage==='graphite'){
   const route=stripperRoutes[stage],cell=L.STRIPPERS[stage],s=stripperState(stage,t);state.stripper=s;state.energyMeVu=s.energyMeVu;let r,u;
   if(t<5){r=route.before;u=clamp(t/5);}else if(t<10){r=subpath(route.route,route.a,route.b);u=(t-5)/5;}else if(t<14){r=subpath(route.route,route.b,route.select);u=(t-10)/4;}else if(t<18){r=subpath(route.route,route.select,1);u=(t-14)/4;}else{r=L.INJECTIONS[route.next];u=clamp((t-18)/2);}
   const p=r.point(u),d=r.tangent(u);state.position=p;ip=L.beamPacket(p,d,32,.16,.03);trail(0,r,u);
   if(t>=5&&t<10){for(let i=0;i<Math.ceil(s.removedElectrons)*2;i++){const a=i*2.399963,age=(t-5)/5;ep.push(L.add(cell.position,[.3*Math.cos(a)*(1+age),.2+age*(.3+.02*(i%9)),.35*Math.sin(a)*(1+age)]));}}
   if(stage==='helium'&&t>=4&&t<11)ap=L.beamPacket(cell.position,cell.direction,38,2.2,.23);
   if(t>=10&&t<14){const side=[-d[2],0,d[0]],progress=clamp((t-10)/4);for(const q of s.branches.filter(q=>!q.accepted)){const at=L.add(p,side,(q.Q-(stage==='helium'?64:86))*.3*progress);lp.push(...L.beamPacket(at,d,10,.13,.025));}}
   if(hardware.strippers[stage].wheel)hardware.strippers[stage].wheel.rotation.x=t*.8;
   annotate('²³⁸U'+s.Q+'⁺ · '+s.energyMeVu.toFixed(2)+' MeV/u','',p);
  }
  if(stage==='extraction'){
   const u=clamp(t/20),p=srcExtraction.point(u);state.position=p;state.energyMeVu=345;state.extraction={progress:u,position:p};ip=L.beamPacket(p,srcExtraction.tangent(u),36,.16,.03);trail(0,srcExtraction,u);traces[2].set(L.sample(v=>L.cyclotronPoint('src',MACHINES.src.turns-1+.25*v),180));annotate('²³⁸U⁸⁶⁺ · 345 MeV/u','',p);
  }
  if(stage==='production')state.position=L.F0;
  for(const [mesh,p]of [[ions,ip],[electrons,ep],[atoms,ap],[losses,lp],[hot,hp],[cold,cp]])kit.setParticles(mesh,p);
  experiment.update(stage,t);state.experiment=experiment.state;if(experiment.state.position)state.position=experiment.state.position;
 }};
}
