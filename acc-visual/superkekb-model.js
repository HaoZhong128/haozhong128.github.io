import {apparatus} from './superkekb-hardware.js';
import {RING_LENGTH as C,IP,sign,mainRingPoint as ring,mainRingTangent as tan,injectorPoint as lin,hotGunPoint,driverPoint,drAt as dr,drBranchPoint as branch,pathTangent as dir,normal,add,sat,ease,sample,injectionPoint, incomingPoint,bumpAt} from './superkekb-layout.js';
import {sourcePulse,drState,linacState,injectionState,beamDistance} from './superkekb-physics.js';
import {buildBelleII,dynamicLine} from './superkekb-detector.js';
const colors={electron:0x2775df,positron:0xed725b,photon:0xd8a433,steel:0xa0b6c7};
export function buildSuperKEKB(kit){
 const {THREE}=kit,groups={},beamGroups={};
 const group=name=>{const g=new THREE.Group();g.name=name;kit.equipment.add(g);groups[name]=g;const b=new THREE.Group();b.name=name+'-beam';kit.beam.add(b);beamGroups[name]=b;return g;};
 for(const name of ['her','ler','linac','damping','transport','interaction'])group(name);
 function label(en,zh,p,parent,stages){const l=kit.label(en,p,parent);l.zh=zh;l.stages=stages;return l;}
 const tube=(fn,parent,color=colors.steel,r=.16,n=180)=>{const mesh=kit.pipe(sample(fn,n),r,color,parent);mesh.userData.beamPipe=true;mesh.material.transparent=true;mesh.material.opacity=.28;mesh.material.depthWrite=false;return mesh;};
 const a=apparatus(kit,groups,tube,label),event=buildBelleII(kit,groups.interaction,beamGroups.interaction);
 // Instance identical static solids within each visibility group only. Keep
 // magnetic banks, markers and channels separate so their response can vary.
 const keep=new Set([...a.kickers,...a.quads,...a.gates,...a.guns].map(x=>x.g));
 for(const {marker} of a.cavities)keep.add(marker);
 keep.add(event.detector);
 for(const g of Object.values(groups)){
  const bins=new Map();g.updateMatrixWorld(true);
  function collect(o){
   if(keep.has(o))return;
   if(o.isMesh&&!o.material.transparent){
    const tag=o.geometry.type+JSON.stringify(o.geometry.parameters)+':'+o.material.color.getHex();
    if(!bins.has(tag))bins.set(tag,[]);bins.get(tag).push(o);
   }
   for(const child of o.children)collect(child);
  }
  collect(g);
  for(const list of bins.values())if(list.length>1){
   const m=new THREE.InstancedMesh(list[0].geometry,list[0].material,list.length);
   list.forEach((o,i)=>{m.setMatrixAt(i,o.matrixWorld);o.removeFromParent();});g.add(m);
  }
 }
 const beam={};for(const key of ['electron','positron'])beam[key]=kit.particles(240,.060,colors[key],kit.beam);
 const stored=kit.particles(64,.043,0x1eaaa1,kit.beam),photons=kit.particles(350,.047,colors.photon,kit.beam);
 const paths={electron:dynamicLine(kit,colors.electron,kit.beam,685,.77),positron:dynamicLine(kit,colors.positron,kit.beam,685,.77)};
 const pulse=dynamicLine(kit,0x9a55cf,kit.beam,135,.78),green=dynamicLine(kit,0x079883,kit.beam,130,.93);
 const base=Object.fromEntries(['electron','positron'].map(q=>[q,sample(u=>ring(q,u),670)]));
 const transfer=Object.fromEntries(['electron','positron'].map(q=>[q,sample(u=>incomingPoint(q,u),196)]));
 const targetPath=sample(u=>driverPoint(.38+.13*u),75),fullLin=sample(lin,245);
 const materials=[];for(const [name,g] of Object.entries(groups))g.traverse(o=>{if(o.material)materials.push({m:o.material,name,opacity:o.material.opacity,transparent:o.material.transparent,depthWrite:o.material.depthWrite});});
 const cloud=(p,d,size,long,n=42,flat=1)=>{
  const side=normal(d);
  return Array.from({length:n},(_,i)=>{
   const b=Math.sqrt((i+.5)/n),arg=2.4*i,s=((i*23)%n+.5)/n-.5;
   const x=add(add(p,d,long*s*2),side,size*b*Math.sin(arg));x[1]+=size*flat*b*Math.cos(arg);return x;
  });
 };
 const lit=(g,on)=>g.traverse(o=>{if(o.material?.emissive)o.material.emissive.setHex(on?0x9d540b:0);});
 const set=(mesh,p,r)=>{
  kit.setParticles(mesh,p);
  const f=r/mesh.geometry.parameters.radius;
  for(let i=0;i<mesh.count;i++){const k=16*i,m=mesh.instanceMatrix.array;m[k]=f;m[k+5]=f;m[k+10]=f;}
 };
 let active='';
 return {groups,event,beamGroups,beam,stored,photons,apparatus:a,update(frame){
  const stage=frame.stage,t=frame.local||0,overview=stage==='overview',belle=stage==='detector',isInj=stage==='injection';
  if(stage!==active){
   active=stage;
   const shown=overview?Object.keys(groups):['electron','positron','acceleration'].includes(stage)?['linac']:stage==='damping'?['damping','linac']:isInj?['transport','her','ler']:stage==='rings'?['her','ler']:['interaction'];
   for(const {name,m,opacity,transparent,depthWrite} of materials){
    const dim=!shown.includes(name);m.opacity=dim?Math.min(.088,opacity):opacity;m.transparent=dim||transparent;m.depthWrite=dim?false:depthWrite;
   }
  }
  event.detector.visible=overview||stage==='rings'||belle||stage==='focus';event.beam.visible=belle;
  const pts={electron:[],positron:[]},ph=[],inj=isInj?injectionState(t):null;
  let old=[],r=.064,pr=.052;
  paths.electron.set([]);paths.positron.set([]);pulse.set([]);green.set([]);
  a.laser.visible=stage==='electron';a.guns[0].cath.material.emissive.setHex(stage==='electron'&&t>=1.4&&t<=2.8?0xc98a11:0);
  a.guns[1].cath.material.emissive.setHex(stage==='positron'&&t<.7?0xad4106:0);
  kit.setParticles(a.light,stage==='electron'&&t<=1.5?[[-1.37*(1-t/1.5),1.36*(1-t/1.5),0]]:[]);
  for(const {q,g,j} of a.kickers)lit(g,inj?.q===q&&inj.bump>.05&&inj.v>(j<0?6.35:8.1));
  for(const {g,u} of a.gates)lit(g,stage==='damping'&&Math.abs(t-(u<.2?4.16:15.81))<.61);
  for(const {g,s} of a.quads)lit(g,stage==='focus'&&Math.abs(beamDistance(stage,t)-Math.abs(s))<1.68);
  for(const {q,u,marker} of a.cavities){
   const d=Math.abs((u-sign(q)*t*.072)*10-Math.round((u-sign(q)*t*.072)*10));
   marker.material.emissive.setHex(stage==='rings'&&d<.067?0xb2850a:0);
  }
  if(stage==='electron'||stage==='positron'){
   const s=sourcePulse(stage,t),electron=stage==='electron';
   paths.electron.set(electron?fullLin.slice(0,99):targetPath);
   if(electron){
    if(s.visible)pts.electron=cloud(s.pos,dir(lin,s.u),s.width,s.long);
    r=.045+.057*ease((t-6)/3);
    pulse.set(sample(j=>add(lin(.034+j*.086),[0,1,0],Math.sin(j*26-t*4)*.29),96));
   }else{
    paths.positron.set(sample(j=>lin(.51+.14*j),80));r=.035+.044*(1-ease((t-3)/.94));
    if(t<4)pts.electron=cloud(s.pos,dir(lin,s.u),s.width,.174);
    if(t>=4&&t<5.95){
     for(let i=0;i<31;i++){
      const d=sat((t-4-i*.016)/1.42);
      ph.push(add(lin(.51+.0018*d),[0,.36+.108*d*Math.sin(i*2.4),.118*d*Math.cos(i*2.4)]));
     }
    }
    if(t>=5){
     const bend=Math.sin(Math.PI*sat((s.u-.541)/.035))**2,p=add(s.pos,[0,1,0],.241*bend);
     pts.positron=cloud(p,dir(lin,s.u),s.width,.11,52);
     if(s.u<.564){
      const discard=add(s.pos,[0,1,0],-1.62*ease((s.u-.541)/.023));
      pts.electron=cloud(discard,dir(lin,s.u),s.width*.92,.142,27);
     }
    }
   }
  }
  if(stage==='damping'){
   const s=drState(t),inlet=s.branch==='LTR',loop=s.branch==='DR',path=loop?dr:u=>branch(inlet?'in':'out',u);
   r=.063+.064*ease((t-3)/3)*(1-ease((t-13)/4));pr=.066;
   paths.positron.set(sample(path,173));
   const w=.061+.342*ease(t/4)*s.size;
   pts.positron=cloud(s.pos,dir(path,loop?s.u%1:s.u),w,inlet?.163+.443*ease(t/2):loop?.604:.604*(s.sigma/6.6),54);
   if(loop){
    for(let i=0;i<55;i++){
     const a=i/55,u=s.u-a*.053,emission=(u+4)%1;
     if(emission%.5<.209)continue;
     const p=dr(u),d=dir(dr,emission);
     ph.push(add(p,d,a*4.34));
    }
   }
  }
  if(stage==='acceleration'){
   const s=linacState(t);
   if(s.visible){
    r=.048+.064*ease(Math.abs(s.u-.51)/.09);pts[s.q]=cloud(s.pos,dir(lin,s.u),.037,.15);
    paths[s.q].set(s.q==='electron'?fullLin.slice(93):fullLin.slice(191));
    pulse.set(sample(j=>add(lin(s.u-.028+j*.028),[0,1,0],.142*Math.sin(t*5-j*20)),86));
   }
  }
  if(isInj){
   const {q,v,pos,bump,stored:ref,visible}=inj;
   r=.039+.051*(1-ease((v-5)/2));paths[q].set(transfer[q]);
   green.set(sample(f=>injectionPoint(q,-4+8*f,bump*bumpAt(-4+8*f)),100));
   if(visible)pts[q]=cloud(pos,v<7?dir(u=>incomingPoint(q,u),inj.u):[-sign(q),0,0],.033,.133);
   if(v>6&&visible)old=cloud(ref,[-sign(q),0,0],.029,.139);
  }
  if(overview||stage==='rings'){
   r=.194;pr=.124;
   for(const q of ['electron','positron']){
    for(let j=0;j<10;j++){
     const u=sign(q)*t*.072+j/10;
     pts[q].push(...cloud(ring(q,u),tan(q,u),.061,.625,12));
     if(!overview)for(let i=0;i<15;i++){
      const a=i/15,old=u-sign(q)*.039*a,k=((old%1)+1)%1;
      const l=k%.25;
      if(l<.061||l>.189)continue;
      ph.push(add(ring(q,old),tan(q,old),a*13.65));
     }
    }
    if(!overview)paths[q].set(base[q]);
   }
  }
  if(stage==='focus'){
   const d=beamDistance(stage,t),size=.019+.265*(d-1.3)/11.1;
   r=.018+.051*ease((d-1.3)/8);
   for(const q of ['electron','positron']){
    const u=-sign(q)*d/C;
    pts[q]=cloud(ring(q,u),tan(q,u),size,.245+.285*ease((d-1.3)/10),60,.19);
    paths[q].set(sample(j=>ring(q,(j-.5)*32/C),135));
   }
  }
  set(beam.electron,pts.electron,r);set(beam.positron,pts.positron,r);set(photons,ph,pr);set(stored,old,.036);
  event.update(belle?t:0);
  kit.labels.forEach(l=>{l.visible=l.parent===event.detector?belle&&t>=6&&t<13:!l.stages||l.stages.includes(stage);});
 }};
}
