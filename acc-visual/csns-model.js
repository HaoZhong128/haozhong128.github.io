import {C,buildCSNSHardware,changingLine} from './csns-components.js';
import {buildGPPD} from './csns-instrument.js';
import {ringPoint,ringTangent,ringMagnets,LINAC_Z,linacPoint,injectionPoint,foilPoint,extractionPoint,TARGET,MODERATOR,SAMPLE,packet,sample,tangent,injectionBumpPoint,rampBunchU,extractedBunch,hitSecond} from './csns-layout.js';
import {clamp,mix,paintingState,chopperState,moderationHistory,rcsState,rfqPhaseState} from './csns-physics.js';
import {dtlState} from './csns-linac.js';
export function buildCSNS(kit){const {THREE}=kit,groups={};for(const name of ['source','chopper','rfq','dtl','linac','ring','rf','injection','extraction','target','moderator','instrument','context']){const g=new THREE.Group();g.name=name;g.userData.chapter=({linac:'dtl',ring:'rcs',rf:'rcs',injection:'foil',instrument:'tof'})[name]||name;groups[name]=g;kit.equipment.add(g);}
 const label=(en,zh,p,parent,stages)=>{const l=kit.label(en,p,parent);l.zh=zh;l.stages=stages.filter(s=>s!=='overview'||['RF-driven H⁻ source','DTL · four tanks · 80 MeV','H⁻ → p + 2e⁻','RCS · 227.92 m · 25 Hz','Water-cooled tungsten target','GPPD · BL18'].includes(en));return l;};
 const hardware=buildCSNSHardware(kit,groups,label),instrument=buildGPPD(kit,groups,label);
 const bunchLabels=['p₁','p₂'].map(text=>{const l=kit.label(text,[0,0,0],kit.beam);l.kind='bunch';l.stages=['overview','painting','rcs','extraction'];l.available=false;return l;});
 const ions=kit.particles(160,.04,C.ion,kit.beam),protons=kit.particles(340,.035,C.proton,kit.beam),electrons=kit.particles(80,.045,C.electron,kit.beam),neutrons=kit.particles(180,.075,C.neutron,kit.beam),recoils=kit.particles(80,.055,0xb4a081,kit.beam),tracks=Array.from({length:5},()=>changingLine(kit,C.proton,kit.beam,500,.6)),fields=changingLine(kit,0xd4a32f,kit.beam,200,.8);
 const history=moderationHistory(),center=[0,0,0];for(let k=0;k<3;k++)center[k]=(Math.min(...history.map(h=>h.position[k]))+Math.max(...history.map(h=>h.position[k])))/2;const span=Math.max(...[0,1,2].map(k=>Math.max(...history.map(h=>h.position[k]))-Math.min(...history.map(h=>h.position[k]))));const moderationPositions=history.map(h=>h.position.map((v,i)=>MODERATOR[i]+(v-center[i])*1.1/span));
 const mats=[];for(const [name,g]of Object.entries(groups))g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])mats.push({m,name,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});let lastStage='';
 return {groups,hardware,instrument,ions,protons,electrons,neutrons,update({stage,local:t=0}){
  bunchLabels.forEach(l=>l.available=false);const markBunch=(i,p)=>{bunchLabels[i].position.fromArray(p);bunchLabels[i].available=true;};
  if(lastStage!==stage){lastStage=stage;const active=stage==='overview'?Object.keys(groups):stage==='source'?['source']:stage==='chopper'?['source','chopper']:stage==='rfq'?['rfq']:stage==='dtl'?['dtl','linac','injection']:stage==='foil'?['injection']:stage==='painting'?['injection','ring']:stage==='rcs'?['ring','rf']:stage==='extraction'?['ring','extraction']:stage==='target'?['target','moderator','extraction']:stage==='moderator'?['target','moderator']:['moderator','instrument'];for(const {m,name,opacity,transparent,depthWrite}of mats){const dim=!active.includes(name);m.opacity=dim?.045:opacity;m.transparent=dim||transparent;m.depthWrite=dim?false:depthWrite;m.needsUpdate=true;}
   if(['target','moderator'].includes(stage))hardware.targetPlates.forEach(m=>{m.material.opacity=.18;m.material.transparent=true;m.material.depthWrite=false;m.material.needsUpdate=true;});
  }
  let ip=[],pp=[],ep=[],np=[],rp=[];tracks.forEach(a=>{a.set([]);a.mesh.material.color.set(stage==='moderator'?C.neutron:['rcs','painting'].includes(stage)?0x9badbc:C.proton);});fields.set([]);hardware.chopperField.visible=stage==='chopper';hardware.rf.forEach(g=>g.userData.field.visible=stage==='rcs');hardware.dtlFields.forEach(f=>f.arrow.visible=stage==='dtl');hardware.rfq.children.forEach((o,i)=>{if(i<4){o.position.z=stage==='rfq'&&i===1?1.2:0;o.position.y=stage==='rfq'&&i===0?1.1:0;}});
  if(stage==='source'){
   for(let i=0;i<36;i++){const a=i*2.4+t*2,r=.35*Math.sqrt(i/36);ep.push([-91+.7*Math.sin(i*1.7+t),r*Math.sin(a),LINAC_Z+r*Math.cos(a)]);}
   if(t<4){
    const q=clamp((t-1.2)/2.8);pp=[[-91,0,LINAC_Z]];
    for(const side of [-1,1])ep.push([-91-.79*(1-q),side*(.15+.4*(1-q)),LINAC_Z]);
   }
   if(t>=4){const x=mix(-91,-87,clamp((t-4)/10));ip=packet([x,0,LINAC_Z],[1,0,0],35,.35,.06);ep.push([x,.15,LINAC_Z],[x,-.15,LINAC_Z]);}
  }
  if(stage==='chopper'){
   for(let i=0;i<90;i++){const age=((t*.36+i/90)%1),gate=chopperState(t*.36-age+4/9).transmitted,x=-87+age*9;if(x<-83||gate)ip.push([x,.045*Math.sin(i*2.4),LINAC_Z]);else if(x< -81.1)ip.push([x,0,LINAC_Z+Math.min(1.5,(x+83)*.7)]);}
   hardware.chopperField.visible=!chopperState(t*.36).transmitted;tracks[0].set([[-87,0,LINAC_Z],[-78,0,LINAC_Z]]);
  }
  if(stage==='rfq'){
   const f=clamp(t/18),x=mix(-78,-67,f),phase=rfqPhaseState(f);ip=phase.phase.map((theta,i)=>[x+theta,Math.sin(i*2.4)*(.045+.035*Math.cos(f*12)**2),LINAC_Z+Math.cos(i*2.4)*(.045+.035*Math.sin(f*12)**2)]);fields.set(sample(u=>[-78+10*u,.12*Math.sin(u*20*Math.PI-t*3),LINAC_Z],160));
  }
  if(stage==='dtl'){
   const p=t<=14?[dtlState(t).x,0,LINAC_Z]:injectionPoint(.8*clamp((t-14)/6));ip=packet(p,t<=14?[1,0,0]:tangent(injectionPoint,.8*clamp((t-14)/6)),60,.42,.025);for(const g of hardware.bunchers)g.userData.gap.material.emissive.setHex(Math.abs(p[0]-g.position.x)<.3?0xffbf41:0x462300);
   for(const f of hardware.dtlFields){const phase=Math.cos(Math.PI*(p[0]-f.x)/f.pitch);f.arrow.setDirection(new THREE.Vector3(-Math.sign(phase)||-1,0,0));}tracks[0].set(sample(u=>linacPoint(u),140));
  }
  if(stage==='foil'){
   const f=clamp(t/16),foil=foilPoint();if(t<6){const u=.8+.2*t/6,p=injectionPoint(u);ip=packet(p,tangent(injectionPoint,Math.min(u,.9999)),32,.35,.025);ep.push([p[0],p[1]+.15,p[2]],[p[0],p[1]-.15,p[2]]);}else{const p=injectionBumpPoint((t-6)/10*.025,0);pp=packet(p,[1,0,0],32,.35,.025);const q=clamp((t-6)/4);for(const side of [-1,1])ep.push([foil[0]+2*q,foil[1]-1.4*q+side*.05,foil[2]-1.8*q]);}tracks[0].set(sample(u=>injectionPoint(.75+.25*u),80));
  }
  if(stage==='painting'){
   const {f,turn,loads,active,progress}=paintingState(t);
   for(let b=0;b<2;b++){
    if(!loads[b])continue;
    const u=turn+.5*b,p=injectionBumpPoint(u,f);
    markBunch(b,p);pp.push(...packet(p,ringTangent(u),14*loads[b],.35+.55*loads[b]/5,.018+.017*loads[b]/5));
   }
   tracks[0].set(sample(u=>injectionBumpPoint(u,f),430));
   if(active&&progress>.15){
    const q=(progress-.15)/.85,u=.65+.35*q;
    ip=packet(injectionPoint(u),tangent(injectionPoint,u),26,.30,.025);
    tracks[1].mesh.material.color.set(C.ion);tracks[1].set(sample(w=>injectionPoint(.65+(u-.65)*w),40));
   }
  }
  if(stage==='rcs'||stage==='overview'){
   const f=stage==='overview'?(t%24)/24:clamp(t/24);for(let b=0;b<2;b++){const u=rampBunchU(f,b);markBunch(b,ringPoint(u));pp.push(...packet(ringPoint(u),ringTangent(u),70,.9,.035));}if(stage==='rcs'){tracks[0].set(sample(ringPoint,420));hardware.rf.forEach(g=>{const phase=4*Math.PI*(rampBunchU(f)-g.userData.u)+.42,v=g.userData.kind==='MA'?-.5*Math.sin(2*phase):Math.sin(phase);g.userData.field.setDirection(new THREE.Vector3(Math.sign(v)||1,0,0));});}
  }
  if(stage==='extraction'){for(let b=0;b<2;b++){const a=extractedBunch(t,b);if(a){if(a.phase==='ring'||t<hitSecond(b)-8)markBunch(b,a.position);pp.push(...packet(a.position,a.tangent,50,.5,.035));}}tracks[0].set(sample(extractionPoint,200));}
  if(stage==='target'){
   for(let b=0;b<2;b++){
    const age=18+t-hitSecond(b),a=extractedBunch(t+18,b);
    if(a){pp.push(...packet(a.position,a.tangent,50,.5,.035));continue;}
    const f=clamp(age/6);
    if(f<1)for(let i=0;i<42;i++){
     const phi=i*2.399+b*1.17,h=2*(i+.5)/42-1,r=Math.sqrt(1-h*h),d=(.4+f*5.3)*(.8+.2*Math.sin(i));
     const p=[TARGET[0]+d*r*Math.cos(phi),d*h,TARGET[2]+d*r*Math.sin(phi)];
     np.push(p);
     if(i<3){tracks[2*b+i%2].set([TARGET,p]);tracks[2*b+i%2].mesh.material.color.set(C.neutron);}
     if(i%3===0)rp.push(TARGET.map((v,k)=>v+.17*(v-p[k])));
    }
    if(b===1){
     const p=TARGET.map((v,k)=>mix(v,moderationPositions[0][k],clamp(age/(36-hitSecond(b)))));
     tracks[4].mesh.material.color.set(C.neutron);tracks[4].set([TARGET,p]);np.push(...packet(p,[0,1,0],6,.11,.033));
    }
   }
  }
  if(stage==='moderator'){
   const x=clamp(t/22)*(history.length-1),i=Math.min(history.length-2,Math.floor(x)),f=x-i,p=moderationPositions[i].map((v,k)=>mix(v,moderationPositions[i+1][k],f));np=[p];rp=[moderationPositions[i+1]];tracks[0].set([...moderationPositions.slice(0,i+1),p]);const h=history[i],v=h.recoil,n=Math.hypot(...v)||1;if(i>0&&f<.95)rp.push(moderationPositions[i].map((q,k)=>q+v[k]/n*.4*f));
  }
  kit.setParticles(ions,ip);kit.setParticles(protons,pp);
  // Enlarge the marker only on the long views. Keep beam coordinates unscaled.
  if(['painting','overview','rcs','extraction','target'].includes(stage)){
   const gain=stage==='target'?2.2:stage==='extraction'?3.5:6;
   for(let j=0;j<protons.count;j++)for(const k of [0,5,10])protons.instanceMatrix.array[16*j+k]=gain;
  }
  kit.setParticles(electrons,ep);kit.setParticles(neutrons,np);kit.setParticles(recoils,rp);instrument.update(stage,t);kit.labels.forEach(l=>l.visible=!!l.stages?.includes(stage)&&l.available!==false);
 }};
}
