import {C,buildFRIBHardware,changingLine} from './frib-components.js';
import {buildFRIBExperiment} from './frib-experiment.js';
import {PATHS,SOURCE,STRIPPER,TARGET,BEAM_DIRECTION,DUMP_PATH,CAVITIES,CSS_S,ARIS_WEDGE,DB4,add,norm,cross,sample,packet,acceleratingState,rfqState,chargePoint,fragmentPoint,stripperFrame,transportChargePoint,arisPath,dumpProgress} from './frib-layout.js';
import {clamp,mix,wedgeState} from './frib-physics.js';
export function buildFRIB(kit){const {THREE}=kit,groups={};for(const name of ['source','selection','rfq','qwr','stripper','charge','hwr','fold','linac','delivery','target','preseparator','wedge','separator','experiment','context']){const g=new THREE.Group();g.name='FRIB '+name;g.userData.chapter=name==='experiment'?'implantation':name==='context'?null:name;groups[name]=g;kit.equipment.add(g);}const label=(en,zh,p,parent,stages)=>{const l=kit.label(en,p,parent);l.zh=zh;l.stages=stages;return l;};
 const hardware=buildFRIBHardware(kit,groups,label);hardware.db2Wedge.position.y+=3;const experiment=buildFRIBExperiment(kit,groups.experiment,label),ions=kit.particles(150,.055,C.ion,kit.beam),electrons=kit.particles(160,.035,C.electron,kit.beam),nucleons=kit.particles(80,.05,0x588ab4,kit.beam),protons=kit.particles(50,.05,0xcc7d61,kit.beam),rejected=kit.particles(50,.055,C.si,kit.beam),fragments={};for(const id of ['mg','al','si'])fragments[id]=kit.particles(80,.055,C[id],kit.beam);const traces=[C.ion,C.mg,C.al,C.si].map(c=>changingLine(kit,c,kit.beam,160,.7));
 const foldMarkers=[C.al,C.ion].map(color=>kit.particles(1,.19,color,kit.beam));
 const flow=kit.particles(35,.022,0x79a2af,kit.beam),atomLabel=label('','',SOURCE,kit.root,['source']);atomLabel.kind='bunch';const chargeLabels=[18,19,20].map(q=>{const l=label('⁴⁸Ca'+q+'⁺','⁴⁸Ca'+q+'⁺',[0,0,0],kit.root,['charge','stripper']);l.kind='bunch';return l;});
 const mats=[];for(const [name,g]of Object.entries(groups))g.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])if(!mats.some(a=>a.m===m))mats.push({name,m,cutaway:o.userData.cutaway,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite});});let previous='';
 function trail(i,fn,end,start=0){traces[i].set(sample(u=>fn(mix(start,end,u)),100).filter(Boolean));}
 return {groups,hardware,experiment,foldMarkers,ions,electrons,nucleons,protons,rejected,fragments,update({stage,local:t=0}){
  if(previous!==stage){previous=stage;const active=stage==='overview'?Object.keys(groups):({source:['source'],selection:['source','selection','context'],qwr:['qwr'],hwr:['hwr'],linac:['linac'],charge:['charge','stripper'],fold:['fold','hwr','linac'],target:['target'],preseparator:['target','preseparator','wedge'],wedge:['preseparator','wedge'],separator:['separator'],identification:['experiment'],implantation:['experiment'],decay:['experiment'],records:['experiment']})[stage]??[stage];for(const {name,m,cutaway,opacity,transparent,depthWrite}of mats){const dim=!active.includes(name),cut=cutaway&&stage!=='overview';m.opacity=dim?.025:cut?.1:opacity;m.transparent=dim||cut||transparent;m.depthWrite=dim||cut?false:depthWrite;m.needsUpdate=true;}}
  let ip=[],ep=[],np=[],pp=[],rp=[],fp={mg:[],al:[],si:[]},lp=[];traces.forEach(l=>l.set([]));foldMarkers.forEach(m=>m.count=0);kit.labels.forEach(l=>l.visible=!!l.stages?.includes(stage));chargeLabels.forEach(l=>l.visible=false);hardware.wheel.rotation.x=t*.75;
  hardware.cavities.forEach(q=>q.userData.fields.forEach(a=>a.visible=false));
  if(stage==='source'){const f=clamp((t-2)/8),q=Math.floor(f*10+1e-7),p=add(SOURCE,[-1,0,0],t>10?(t-10)*.6:0);for(let i=0;i<48;i++){const a=i*2.399,y=1-2*(i+.5)/48,r=.24*Math.sqrt(1-y*y),pt=add(p,[r*Math.cos(a),.24*y,r*Math.sin(a)]);(i<20?pp:np).push(pt);}for(let i=0;i<20-q;i++){const a=t*2+i*2.399;ep.push(add(p,[.42*Math.cos(a),.42*Math.sin(a)*Math.sin(i),.42*Math.sin(a)*Math.cos(i)]));}for(let i=0;i<50;i++){const a=i*2.399+t*8;ep.push(add(SOURCE,[.8*Math.sin(i+t),.55*Math.sin(a),.55*Math.cos(a)]));}atomLabel.text=atomLabel.zh=(q?'⁴⁸Ca'+q+'⁺':'⁴⁸Ca')+' · 20 p / 28 n';atomLabel.position.fromArray(add(p,[0,1,0],.8));}
  if(stage==='selection'){const p=PATHS.selection,u=mix(2.4/p.length,1,clamp(t/14));ip=packet(p.point(u),p.tangent(u),40,.5,.04);trail(0,v=>p.point(v),u);}
  if(stage==='rfq'){const {progress:f,s}=rfqState(t);for(let b=0;b<3;b++)for(let i=0;i<24;i++){const phase=(i/23-.5)*(.75*(1-f)+.08),x=s-b*.8+phase;ip.push(add(PATHS.rfq.point(clamp(x/12)),[0,.025*Math.sin(i),.025*Math.cos(i)]));}}
  if(['qwr','hwr','linac'].includes(stage)){const dur={qwr:22,hwr:24,linac:22}[stage],s=acceleratingState(stage,t/dur);if(stage==='qwr')ip=packet(s.position,s.direction,40,.12,.026);
   else{
    ip=packet(transportChargePoint(stage,20,t/dur),s.direction,22,.077,.026);
    fp.al=packet(transportChargePoint(stage,19,t/dur),s.direction,22,.077,.026);
   }for(const q of hardware.cavities)if(q.userData.stage===stage&&Math.abs(q.userData.s-s.s)<1.3){const phase=Math.PI*(s.s-(q.userData.s-.12))/.24;q.userData.fields.forEach((a,i)=>{a.visible=true;a.setDirection(new THREE.Vector3((i?-1:1)*Math.sign(Math.cos(phase))||1,0,0));});}trail(0,u=>PATHS[stage].point(u),clamp(t/dur),Math.max(0,t/dur-.035));}
  if(stage==='stripper'){
   const pair=stripperFrame(t);
   pair.forEach(({center,charge,bound,released},i)=>{
    const points=packet(center,[-1,0,0],18,.13,.03);
    if(i===0)fp.al=points;else ip=points;
    ep.push(...bound,...released);
    const l=chargeLabels[i+1];l.visible=true;l.text=l.zh='⁴⁸Ca'+charge+'⁺ · '+bound.length+' e⁻';
    l.position.fromArray(add(center,[0,1,0],i===0?.83:-.83));
   });
   for(let i=0;i<30;i++)lp.push(add(STRIPPER,[0,.7-1.4*((i/30+t*.4)%1),.25*Math.sin(i*2.4)]));
  }
  if(stage==='charge'){const u=clamp(t/18);for(const [i,q]of [18,19,20].entries()){const p=chargePoint(q,u);if(p){const pts=packet(p,PATHS.charge.tangent(u),28,.3,.04);if(q===18)rp=pts;else if(q===19)fp.al=pts;else ip=pts;chargeLabels[i].visible=true;chargeLabels[i].text=chargeLabels[i].zh='⁴⁸Ca'+q+'⁺';chargeLabels[i].position.fromArray(add(p,[0,1,0],1));}trail(i===0?3:i===1?2:0,v=>chargePoint(q,v),Math.min(u,q===18?CSS_S/PATHS.charge.length:1));}}
  if(stage==='fold'||stage==='delivery'){
   const dur=stage==='fold'?16:18,p=PATHS[stage],u=clamp(t/dur)*(stage==='delivery'?1-2/p.length:1),size=stage==='delivery'?mix(.14,.025,u):.045;
   for(const q of [19,20]){
    const at=v=>transportChargePoint(stage,q,v),pts=packet(at(u),p.tangent(u),24,.34,size);
    if(q===19)fp.al=pts;else ip=pts;
    if(stage==='fold')kit.setParticles(foldMarkers[q-19],[at(u)]);
    trail(q===19?2:0,at,u);
   }
  }
  if(stage==='target'){if(t<5){const center=add(TARGET,BEAM_DIRECTION,-2*(1-t/5));ip=packet(center,BEAM_DIRECTION,24,.3,.025);fp.al=packet(center,BEAM_DIRECTION,24,.3,.025);}else{const f=clamp((t-5)/12),p=add(TARGET,BEAM_DIRECTION,f*4);for(let i=0;i<36;i++){const a=i*2.399,h=1-2*(i+.5)/36,r=.25*Math.sqrt(1-h*h),pt=add(p,[r*Math.cos(a),.25*h,r*Math.sin(a)]);(i<12?pp:np).push(pt);}for(let i=0;i<12;i++){const a=i*2.399,r=.3+3*f,pt=add(TARGET,[r*Math.cos(a),r*.4*Math.sin(a),r*Math.sin(a)]);(i<8?pp:np).push(pt);}fp.mg=packet(p,BEAM_DIRECTION,15,.2,.04);}}
  if(stage==='preseparator'){const p=PATHS.preseparator,s=arisPath(stage,t);fp.mg=packet(p.point(s/p.length),p.tangent(s/p.length),40,.4,.04);if(s<=5)ip=packet(p.point(s/p.length),BEAM_DIRECTION,35,.4,.04);else{
    const d=dumpProgress(t);
    if(d<=1.07)ip=packet(DUMP_PATH.point(clamp(d)),DUMP_PATH.tangent(d),35,.4,.04);
    trail(0,u=>DUMP_PATH.point(u),clamp(d));
   }
   trail(1,u=>p.point(u),s/p.length);}
  if(stage==='wedge'||stage==='separator'){const total=PATHS.preseparator.length+PATHS.separator.length,start=stage==='wedge'?ARIS_WEDGE-4:PATHS.preseparator.length,s=arisPath(stage,t),u=s/total;for(const [i,id]of ['mg','al','si'].entries()){const p=fragmentPoint(id,u);if(p){const T=stage==='wedge'?PATHS.preseparator.tangent(s/PATHS.preseparator.length):PATHS.separator.tangent((s-PATHS.preseparator.length)/PATHS.separator.length);fp[id]=packet(p,T,30,.25,.035);}trail(i+1,v=>fragmentPoint(id,v),u,start/total);}}
  if(stage==='overview'){for(const name of ['qwr','hwr','linac']){const p=PATHS[name],u=(t*.06+{qwr:0,hwr:.33,linac:.66}[name])%1;ip.push(...packet(p.point(u),p.tangent(u),20,.7,.05));}}
  kit.setParticles(ions,ip);kit.setParticles(electrons,ep);kit.setParticles(nucleons,np);kit.setParticles(protons,pp);kit.setParticles(rejected,rp);kit.setParticles(flow,lp);for(const id of ['mg','al','si'])kit.setParticles(fragments[id],fp[id]);experiment.update(stage,t);
 }};
}
