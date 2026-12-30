import {C,buildSNSHardware,changingLine} from './sns-components.js';
import {buildARCS} from './sns-instrument.js';
import {LINAC_Z,ringPoint,ringTangent,injectionPoint,foilPoint,extractionPoint,ringProtons,paintingPoint,extractedProton,linacState,tankPoint,deliveredProtons,TARGET,MODERATOR,packet,sample,tangent} from './sns-layout.js';
import {clamp,mix,choppedGate,accumulatorState,storeFrame} from './sns-physics.js';
import {rfqPhaseState,moderationHistory} from './csns-physics.js';
export const snsModeration=moderationHistory().filter(h=>h.energyEV>=.025);
export function buildSNS(kit){const {THREE}=kit,groups={};for(const name of ['source','rfq','chopper','warm','scl','foil','ring','confinement','extraction','target','moderator','instrument','context']){const g=new THREE.Group();g.name='SNS '+name;g.userData.chapter=({ring:'accumulate',instrument:'selection',context:null})[name]??name;groups[name]=g;kit.equipment.add(g);}
 const label=(en,zh,p,parent,stages)=>{const l=kit.label(en,p,parent);l.zh=zh;l.stages=stages;return l;};
 const hardware=buildSNSHardware(kit,groups,label),instrument=buildARCS(kit,groups,label),ions=kit.particles(200,.035,C.ion,kit.beam),protons=kit.particles(360,.070,C.proton,kit.beam),electrons=kit.particles(100,.045,C.electron,kit.beam),neutrons=kit.particles(150,.075,C.neutron,kit.beam),flow=kit.particles(50,.055,0x65a4ba,kit.beam),bubbles=kit.particles(40,.035,0xdcebf2,kit.beam),recoils=kit.particles(50,.06,0xb59c73,kit.beam),tracks=Array.from({length:5},()=>changingLine(kit,C.proton,kit.beam,500,.6));
 const bunchTrace=changingLine(kit,0xe26c32,kit.beam,230,.9);bunchTrace.mesh.name='SNS occupied bunch arc';
 const gapLabel=label('Empty kicker gap','冲击磁铁上升沿间隙',[0,0,0],kit.beam,['accumulate','confinement']);gapLabel.kind='bunch';
 const center=[0,1,2].map(k=>(Math.max(...snsModeration.map(h=>h.position[k]))+Math.min(...snsModeration.map(h=>h.position[k])))/2),span=Math.max(...[0,1,2].map(k=>Math.max(...snsModeration.map(h=>h.position[k]))-Math.min(...snsModeration.map(h=>h.position[k]))));
 const moderationPoints=snsModeration.map(h=>h.position.map((v,i)=>MODERATOR[i]+(v-center[i])*.9/span));
 const mats=[];for(const [name,g]of Object.entries(groups))g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])if(!mats.some(x=>x.m===m))mats.push({m,name,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});let lastStage='';
 return {groups,hardware,instrument,ions,protons,electrons,neutrons,update({stage,local:t=0}){
  if(lastStage!==stage){lastStage=stage;const active=stage==='overview'?Object.keys(groups):stage==='accumulate'?['foil','ring','confinement']:stage==='confinement'?['ring','confinement']:stage==='extraction'?['ring','extraction']:['selection','scattering','detector','reconstruct'].includes(stage)?['instrument']:stage==='moderator'?['moderator']:stage==='target'?['target','moderator','extraction']:[stage];for(const {m,name,opacity,transparent,depthWrite}of mats){const dim=!active.includes(name);const ringCut=['accumulate','confinement','extraction'].includes(stage)&&name==='ring';
   const foilCut=stage==='foil'&&name==='foil',targetCut=stage==='target'&&m===hardware.targetShell.material;
   const cap=foilCut?.19:targetCut?.12:ringCut?.44:1;
   m.opacity=dim?.035:Math.min(opacity,cap);m.transparent=dim||cap<1||transparent;m.depthWrite=dim||cap<1?false:depthWrite;m.needsUpdate=true;}}
  let ip=[],pp=[],ep=[],np=[],fp=[],bp=[],rp=[];tracks.forEach(p=>{p.set([]);p.mesh.material.color.set(C.proton);});bunchTrace.set([]);hardware.chopperField.visible=false;hardware.rf.forEach(g=>g.userData.field.visible=stage==='confinement');hardware.fields.forEach(f=>{f.field.visible=f.stage===stage;});
  hardware.rfq.children.forEach((g,i)=>{g.position.y=stage==='rfq'&&i===0?.65:0;g.position.z=stage==='rfq'&&i===1?.61:0;});
  if(stage==='source'){for(let i=0;i<32;i++){const a=i*2.399+t*2;ep.push([-141+.65*Math.sin(i*1.7+t),.27*Math.sin(a),LINAC_Z+.27*Math.cos(a)]);}for(let i=0;i<8;i++){const q=(t*.7+i/8)%1;if(t>4)ep.push([-139.77+.37*q,-.9*q*q,LINAC_Z]);}if(t>4){const x=mix(-141,-137,clamp((t-4)/10));ip=packet([x,0,LINAC_Z],[1,0,0],36,.3,.035);ep.push([x,.14,LINAC_Z],[x,-.14,LINAC_Z]);}if(t>6){for(let i=0;i<32;i++){const phase=(t*.4+i/32)%1,dx=1.45*phase-.9,blocked=!choppedGate(t*.4-dx/1.45);if(blocked&&dx>.49)continue;ip.push([-138+dx,0,LINAC_Z+(blocked?Math.max(0,dx)*.62:0)]);}}}
  if(stage==='rfq'){const f=clamp(t/16),x=mix(-137,-131,f),ps=rfqPhaseState(f);ip=ps.phase.map((theta,i)=>[x+theta*.55,.04*Math.sin(i*2.4),LINAC_Z+.04*Math.cos(i*2.4)]);}
  if(stage==='chopper'){const wave=t*.3;for(let i=0;i<100;i++){const age=(i/100+wave)%1,x=-131+age*4.2,dx=x+129,gate=choppedGate(wave-dx/4.2+.5);if(dx<=0||gate)ip.push([x,.025*Math.sin(i*2.4),LINAC_Z]);else if(x<-127){const beyond=Math.max(0,dx-.9),z=dx<=.9?.18*(dx/.9)**2:.18+.4*beyond+(.68/1.21)*beyond*beyond;ip.push([x,0,LINAC_Z+z]);}}hardware.chopperField.visible=!choppedGate(wave+.5);}
  if(stage==='warm'||stage==='scl'){const state=linacState(stage,t);ip=packet([state.x,0,LINAC_Z],[1,0,0],60,.22,.025);for(const f of hardware.fields){const phase=Math.cos(22*(state.x-f.x));f.field.setDirection(new THREE.Vector3(-Math.sign(phase)||-1,0,0));}}
  if(stage==='foil'){
   if(t<8){
    const u=t/8,p=injectionPoint(u);ip=packet(p,tangent(injectionPoint,clamp(u,.001,.999)),38,.3,.03);
    const [ax,,az]=tangent(injectionPoint,clamp(u,.001,.999));
    for(const sign of [-1,1])ep.push([p[0]+sign*az*.13,0,p[2]-sign*ax*.13]);
   }else{
    const f=clamp((t-8)/10),turn=.025*f;
    pp=Array.from({length:12},(_,i)=>paintingPoint(turn*i/11,0));
    const curl=(q,sign)=>[-20+1.5*q+.10*Math.sin(4*Math.PI*q),-1.2*q+sign*.04,-1.7*q+.10*(Math.cos(4*Math.PI*q)-1)];
    const q=clamp((t-8)/6);if(q<1)for(const sign of [-1,1])ep.push(curl(q,sign));
    tracks[0].mesh.material.color.set(C.electron);tracks[0].set(sample(u=>curl(q*u,0),80));
   }
  }
  if(stage==='overview'||stage==='accumulate'||stage==='confinement'){
   const {f,turn,span}=storeFrame(stage,t);
   pp=ringProtons(turn,f,span,stage==='confinement'&&t>17.6);
   const u=turn+accumulatorState(f).gapFraction/2;gapLabel.position.fromArray(ringPoint(u));
   if(stage==='accumulate'){
    const occupied=1-accumulatorState(1).gapFraction;
    for(let i=0;i<40;i++){
     const age=i/40;
     if((turn+.3*age)%1<occupied&&f<1)ip.push(injectionPoint(1-age*.3));
    }
   }
   if(stage==='confinement')hardware.rf.forEach(g=>{
    const phase=2*Math.PI*(turn-span/2-g.userData.u),v=g.userData.harmonic===1?-Math.sin(phase)/3:.5*Math.sin(2*phase);
    g.userData.field.setDirection(new THREE.Vector3(Math.sign(v)||1,0,0));g.userData.field.setLength(.095+.51*Math.abs(v),.06,.035);
   });
   if(f>0)bunchTrace.set(sample(u=>paintingPoint(turn-span*u,f),220));bunchTrace.mesh.material.opacity=.15+.75*f;
  }
  if(stage==='extraction'){pp=deliveredProtons(t);tracks[0].set(sample(extractionPoint,160));}
  if(stage==='target'){
   pp=deliveredProtons(t+20);
   for(let i=0;i<35;i++){const a=2*Math.PI*(i/35+t*.15);fp.push(tankPoint(1.65*Math.cos(a),-.12,.35*Math.sin(a)));}
   for(let i=0;i<20;i++){const f=(i/20+t*.13)%1;bp.push(tankPoint(-1.6+f*3.2,-.25+.12*Math.sin(i*2.4),.23*Math.cos(i*1.7)));}
   if(t>=4){
    for(let i=0;i<62;i++){
     const age=t-4-(i/62)*5*(1-accumulatorState(1).gapFraction);
     if(age<0||age>8)continue;
     const a=i*2.399,h=2*(i+.5)/62-1,r=Math.sqrt(1-h*h),d=.11+age*.6;
     np.push(tankPoint(d*r*Math.cos(a),d*h,d*r*Math.sin(a)));
    }
    const f=clamp((t-4)/16);
    tracks[1].mesh.material.color.set(0xc78959);
    if(f<1)tracks[1].set(sample(u=>tankPoint(1.8*f*Math.cos(2*Math.PI*u),0,1.8*f*Math.sin(2*Math.PI*u)),80));
    const point=TARGET.map((v,k)=>mix(v,moderationPoints[0][k],f));
    np.push(point);tracks[2].mesh.material.color.set(C.neutron);tracks[2].set([TARGET,point]);
   }
  }
  if(stage==='moderator'){const x=clamp(t/20)*(snsModeration.length-1),i=Math.min(snsModeration.length-2,Math.floor(x)),f=x-i,p=moderationPoints[i].map((v,k)=>mix(v,moderationPoints[i+1][k],f));np=[p];tracks[0].mesh.material.color.set(C.neutron);tracks[0].set([...moderationPoints.slice(0,i+1),p]);if(i>0){const v=snsModeration[i].recoil,n=Math.hypot(...v)||1;rp=[moderationPoints[i].map((q,k)=>q+v[k]/n*.35*f)];}}
  kit.setParticles(ions,ip);kit.setParticles(protons,pp);kit.setParticles(electrons,ep);kit.setParticles(neutrons,np);kit.setParticles(flow,fp);kit.setParticles(bubbles,bp);kit.setParticles(recoils,rp);
  if(stage==='accumulate')for(let j=0;j<protons.count;j++)for(const k of [0,5,10])protons.instanceMatrix.array[16*j+k]=3.1;
  instrument.update(stage,t);kit.labels.forEach(l=>l.visible=!!l.stages?.includes(stage));
 }};
}
