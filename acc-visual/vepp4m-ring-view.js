import {mainRing as ring} from './vepp4m-orbit.js';
import {smooth,rfWindow,rfDrive} from './vepp4m-physics.js';

// Transverse dimensions are deliberately enlarged. The magnetic centres,
// element lengths, arc tangents and encounter stations use the orbit model.
const TAU=Math.PI*2;
const shell=0x284b6d,base=0x526e89,iron=0x396b97,rim=0x82a1b7,steel=0xc9d9e3;
const copper=0xd28a45,bronze=0xb96a38,blue=0x2176ca,red=0xe47737,violet=0x974ad2;
const aqua=0x177e8b,claret=0xad4663,ceramic=0xe7eaf0;
const topics={arc:'ramp',rf:'rf',separator:'separation',ip:'merge',pickup:'ramp',tube:'ramp'};
const core=new Set(['overview','e-injection','p-injection','separation','rf','ramp','polarization',
 'laser','compton','gem','depolarize','merge','collision','tracking','showers','trigger','reconstruction','scan','mass']);
const separated=new Set(['separation','rf','ramp','polarization','laser','compton','gem','depolarize']);
const merged=new Set(['merge','collision','tracking','showers','trigger','reconstruction','scan','mass']);
const opened=new Set(['e-injection','p-injection','separation','rf','laser','compton','gem','depolarize',
 'merge','collision','tracking','showers','trigger','reconstruction']);

export function buildMainRing(kit){
 const T=kit.THREE, root=new T.Group(),groups={},inventory={},bins=new Map(),caps=[],surface=[];
 const rfFields=[],separators=[];
 root.name='VEPP-4M';root.userData.chapter='ramp';kit.equipment.add(root);
 for(const [name,chapter]of Object.entries(topics)){
  const g=new T.Group();g.name='VEPP-4M · '+name;g.userData.chapter=chapter;root.add(g);groups[name]=g;
 }
 const mark=(key,p)=>(inventory[key]??=[]).push(p);
 // One shared primitive per batch. Per-instance aluminium, copper and
 // enamel finishes avoid a draw call for every pole, rib or stand.
 const obj=new T.Object3D(),forward=new T.Vector3(1,0,0),v=new T.Vector3(),q=new T.Quaternion();
 const shapes={
  box:()=>new T.BoxGeometry(),
  collar:()=>new T.TorusGeometry(1,.115,7,24).rotateY(Math.PI/2),
  shaft:()=>new T.CylinderGeometry(1,1,1,12)
 };
 function part(key,e,offset,size,tint,cut=false,twist=0,shape='box'){
  const id=[key,shape,cut].join('/');
  let bin=bins.get(id);if(!bin){bin={key,shape,cut,parts:[]};bins.set(id,bin);}
  obj.quaternion.setFromUnitVectors(forward,v.fromArray(e.d).normalize());
  obj.quaternion.multiply(q.setFromAxisAngle(forward,twist));
  obj.position.fromArray(e.p).add(v.fromArray(offset).applyQuaternion(obj.quaternion));
  obj.scale.fromArray(size);obj.updateMatrix();bin.parts.push([obj.matrix.clone(),tint]);
 }
 const station=s=>({s,p:ring.at(s),d:ring.dir(s)});
 const collar=(group,e,x,r,tint,w=1)=>part(group,e,[x,0,0],[r*w,r,r],tint,false,0,'collar');
 function support(group,e,length,r){
  const w=Math.min(length,.93),z=r*.65;
  part(group,e,[0,-r-.055,0],[w,.105,r*2.15],base);
  for(const a of [-1,1]){
   part(group,e,[0,-r-.112,a*z],[w*.73,.04,.16],steel);
   part(group,e,[0,-r-.224,a*z],[.055,.19,.055],rim,false,0,'shaft');
  }
  part(group,e,[0,-r-.39,0],[w*.73,.155,r*1.52],shell);
 }
 function dipole(e,compound){
  const span=e.length,n=compound?6:Math.max(2,Math.ceil(span/.55));
  const len=span/n,group=e.id[1]==='E'?'ip':'arc';
  const face=compound?(e.focus?claret:aqua):iron;
  // The gradient section of each combined block lies toward the
  // experimental end of the relevant half-ring.
  for(let i=0;i<n;i++){
   const ref=station(e.s+len*(i+.5-n/2)),end=e.id[0]==='S'?i:n-1-i;
   const body=compound&&end>=n-2?face:iron;
   for(const a of [-1,1]){
    part(group,ref,[0,a*.33,0],[len*.995,.226,.84],body,a>0);
    part(group,ref,[0,a*.19,0],[len*.989,.062,.36],shell,a>0);
    for(const side of [-1,1])part(group,ref,[0,a*.226,.284*side],[len*.992,.078,.099],copper,a>0);
   }
   part(group,ref,[0,0,.427],[len*.995,.77,.127],shell,true);
   if(i===0||i===n-1){
    const x=(i===0?-1:1)*(len/2-.055);
    for(const a of [-1,1])part(group,ref,[x,a*.45,0],[.072,.043,.8],rim,a>0);
    support(group,ref,Math.min(.62,len*.95),.456);
   }
  }
 }
 function multipole(e){
  const group=e.id[1]==='E'?'ip':'arc';
  const n=e.kind==='sextupole'?6:e.kind==='octupole'?8:4;
  const r=n===4&&e.kind!=='skew' ? .405 : .318;
  const color=n===6?0x358978:n===8?0x8d66aa:e.kind==='skew'?0x7d669c:
   (+e.id.at(-1)%2?claret:aqua);
  const length=e.length*.962;
  for(let i=0;i<n;i++){
   const angle=i*TAU/n+(e.kind==='skew'?Math.PI/4:0),cut=Math.cos(angle)>.04;
   const w=2*r*Math.tan(Math.PI/n)*.99;
   part(group,e,[0,r,0],[length,.087,w],color,cut,angle);
   part(group,e,[0,(r+.123)/2,0],[length*.92,r-.14,w*.24],shell,cut,angle);
   part(group,e,[0,r*.736,0],[length*.83,.091,w*.53],copper,cut,angle);
   part(group,e,[0,.137,0],[length*.96,.032,w*.27],rim,cut,angle);
  }
  if(e.kind==='quadrupole')support(group,e,length,r+.045);
 }
 function magnetRow(e){
  for(let i=0;i<e.poles;i++){
   const l=e.length/e.poles,x=l*(i-e.poles/2+.5);
   for(const sign of [-1,1]){
    const north=(i%2===0)===(sign>0);
    part('arc',e,[x,sign*.238,0],[l*.83,.165,.49],north?claret:blue,sign>0);
    part('arc',e,[x,sign*.368,0],[l*.94,.094,.66],shell,sign>0);
   }
  }
  support('arc',e,e.length,.418);
 }
 function arrow(group,p,d,len,tint){
  const a=kit.arrow(p,d,len,tint,groups[group]);
  a.traverse(m=>{if(m.material){
   Object.assign(m.material,{transparent:true,depthWrite:false,depthTest:false,toneMapped:false});
   m.renderOrder=8;
  }});
  a.visible=false;return a;
 }
 function cavity(e){
  // Copper standing-wave cavity. The top half of the barrel and irises
  // lifts out in the RF view, exposing two drift noses and the gap.
  const g='rf';
  for(let i=0;i<28;i++){
   const a=TAU*(i+.5)/28,cut=Math.cos(a)>0;
   part(g,e,[0,.507,0],[.66,.058,.116],copper,cut,a);
   for(const sign of [-1,1]){
    part(g,e,[sign*.311,.385,0],[.057,.248,.085],bronze,cut,a);
    part(g,e,[sign*.353,.497,0],[.052,.101,.117],steel,cut,a);
    part(g,e,[sign*.24,.191,0],[.18,.127,.044],copper,cut,a);
    part(g,e,[sign*.17,.173,0],[.041,.103,.04],0xe8a256,cut,a);
   }
  }
  for(const sign of [-1,1]){
   collar(g,e,sign*.436,.15,steel,1.9);collar(g,e,sign*.404,.141,base);
   part(g,e,[sign*.17,-.26,.519],[.1,.22,.165],base);
  }
  part(g,e,[0,.135,-.581],[.185,.147,.253],iron);
  part(g,e,[0,.135,-.765],[.153,.117,.127],ceramic);
  part(g,e,[0,.135,-.867],[.259,.216,.084],shell);
  support(g,e,.73,.554);
  const from=[e.p[0]+.163,.041,e.p[2]];
  rfFields[ring.families.rf.indexOf(e)]={p:e.p,arrow:arrow(g,from,[-1,0,0],.326,violet)};
 }
 function monitor(e){
  collar('pickup',e,0,.112,rim,1.75);
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+Math.PI/4;
   part('pickup',e,[0,.146,0],[.05,.068,.05],0xe8b44e,Math.cos(a)>0,a,'shaft');
  }
 }
 for(const e of ring.elements){
  mark(e.kind,e.p);
  if(e.kind==='rf')cavity(e);
  else if(e.kind==='block'||e.kind==='dipole')dipole(e,e.kind==='block');
  else if(e.kind==='bpm')monitor(e);
  else if(e.kind==='wiggler')magnetRow(e);
  else multipole(e);
 }
 // Four closed vertical bumps, each represented by four horizontal plate
 // pairs. Their centres illustrate the kick signs rather than surveyed
 // locations. A negative vertical field bends electrons upward.
 for(let sector=0;sector<4;sector++)for(const offset of [-6.92,-4.18,4.18,6.92]){
  const sign=Math.abs(offset)>5?-1:1,e=station(sector*ring.length/4+offset);
  const group='separator';mark(group,e.p);
  for(const a of [-1,1]){
   part(group,e,[0,a*.106,0],[1.895,.011,.158],steel,a>0);
   for(const side of [-1,1])part(group,e,[0,a*.105,side*.082],[1.9,.016,.012],base);
  }
  const pos=[e.p[0]-.056*e.d[2],-.093*sign,e.p[2]+.056*e.d[0]];
  const field=arrow(group,pos,[0,sign,0],.186,violet);
  const terminals=[];
  for(const a of [-1,1]){
   const m=kit.box(...e.p,1.835,.015,.037,a*sign<0?red:blue,groups[group],{metalness:.15,roughness:.43,transparent:true,depthWrite:false});
   m.position.y=a*.108;m.position.x-=.056*e.d[2];m.position.z+=.056*e.d[0];
   m.quaternion.setFromUnitVectors(forward,v.fromArray(e.d));terminals.push(m);
  }
  separators.push({sector,offset,p:e.p,arrow:field,terminals});
 }
 for(const {key,shape,cut,parts}of bins.values()){
  const m=new T.InstancedMesh(shapes[shape](),new T.MeshStandardMaterial({roughness:.39,metalness:.31}),parts.length);
  parts.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(col));});
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
  m.userData.chapter=groups[key].userData.chapter;
  groups[key].add(m);if(cut)caps.push(m);
 }
 const path=Array.from({length:690},(_,i)=>new T.Vector3(...ring.point(i/690)));
 const curve=new T.CatmullRomCurve3(path,true);
 const vacuum=new T.Mesh(new T.TubeGeometry(curve,810,.092,10,true),
  new T.MeshStandardMaterial({color:0x91b3c9,transparent:true,depthWrite:false,opacity:.37,roughness:.34,metalness:.26}));
 groups.tube.add(vacuum);
 const guide=new T.Mesh(new T.TubeGeometry(curve,490,.57,8,true),
  new T.MeshBasicMaterial({color:0x487dae,transparent:true,opacity:.32,depthWrite:false}));
 groups.tube.add(guide);
 for(const g of Object.values(groups))for(const m of g.children){
  if(m.isInstancedMesh||m===vacuum)surface.push({m,opacity:m.material.opacity});
 }
 let prior='';
 function update(stage,f=0){
  if(prior!==stage){
   prior=stage;
   const fade=!core.has(stage),inject=stage==='e-injection'||stage==='p-injection';
   const cut=opened.has(stage);
   for(const m of caps)m.visible=!cut;
   guide.visible=['overview','ramp','polarization','scan','mass'].includes(stage);
   for(const {m,opacity}of surface){
    const faint=fade||(inject&&(m.parent===groups.arc||m.parent===groups.rf));
    const seeThrough=faint||m===vacuum;
    m.material.transparent=seeThrough;m.material.depthWrite=!seeThrough;
    m.material.opacity=opacity*(fade ? .088 : faint ? .2 : 1);m.material.needsUpdate=true;
   }
  }
  const field=stage==='rf'?rfDrive(rfWindow(f)):null;
  for(const [i,{p,arrow:a}] of rfFields.entries()){
   const strength=field?.index===i+1 ? Math.abs(field.voltage) : 0;
   a.visible=strength>.02;
   if(a.visible){
    a.position.x=p[0]+.163*strength;
    a.setLength(.326*strength,.086*strength,.061*strength);
   }
  }
  for(const {sector,arrow:a,terminals}of separators){
   const factor=separated.has(stage)?1:!merged.has(stage)?0:sector!==2?1:stage==='merge'?1-smooth(f/.58):0;
   a.visible=factor>.012;if(a.visible)a.setLength(.186*factor,.062*factor,.049*factor);
   for(const m of terminals){m.visible=a.visible;m.material.opacity=factor;}
  }
 }
 update('overview',0);
 return {root,groups,inventory,caps,guide,vacuum,rfFields,separators,update};
}
