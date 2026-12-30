import * as L from './jparc-layout.js';
import {TAU,smooth,debunchState} from './jparc-physics.js';
import {kotoPoint,KOTO} from './jparc-koto.js';
export const jpColor={hydrogen:0x008c92,electron:0x136fe5,proton:0xef6a16,field:0x8d46ce,loss:0x9c6269,gap:0x4a879c};
const blue=0x32628d,steel=0xaec2d2,dark=0x2d4960,teal=0x138793,red=0xb53f5c,copper=0xc98243,gold=0xe7a542;
const sections={l3bt:'l3bt',foil:'stripping',rcs:'rcs-ramp',rfs:'rcs-ramp',fork:'destination',mlf:'destination',transfer:'transfer',inj:'mr-injection',mr:'mr-ramp',rf:'rf-shaping',fx:'fast-extraction',sx:'septa',hall:'a-line'};
function relevant(stage){
 if(stage==='overview')return Object.keys(sections);
 if(stage==='l3bt')return ['l3bt','foil'];
 if(['stripping','painting'].includes(stage))return ['l3bt','foil','rcs'];
 if(stage==='rcs-ramp')return ['rcs','rfs','foil','fork'];
 if(stage==='destination')return ['rcs','fork','mlf','transfer'];
 if(stage==='transfer')return ['fork','transfer','inj'];
 if(stage==='mr-injection')return ['inj','transfer','mr'];
 if(stage==='four-batches')return ['mr','transfer','inj','fork','rcs'];
 if(stage==='fast-extraction')return ['mr','rf','fx'];
 if(['debunch','rf-shaping'].includes(stage))return ['mr','rf','inj'];
 if(['septa','spill','resonance'].includes(stage))return ['sx','mr','hall'];
 if(stage==='a-line')return ['sx','hall'];
 if(['kicker-gap','mr-ramp'].includes(stage))return ['mr','rf','sx','inj','fx'];
 return [];
}
export function attach(kit,frame,id){
 const T=kit.THREE,g=new T.Group();
 g.position.fromArray(frame.center);
 g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...[frame.x,frame.y,frame.z].map(d=>new T.Vector3(...d))));
 g.userData.chapter=id;kit.equipment.add(g);return g;
}
export function buildJPARCMachine(kit){
 const T=kit.THREE,groups={},inventory={},bins=new Map(),paint=[],caps=[],schematic=[],rfFields=[];
 for(const [name,id] of Object.entries(sections)){
  const g=new T.Group();groups[name]=g;g.userData.chapter=id;g.name='J-PARC · '+name;kit.equipment.add(g);
 }
 const save=(key,p)=>(inventory[key]??=[]).push(p);
 const obj=new T.Object3D(),axis=new T.Vector3(1,0,0),v=new T.Vector3(),q=new T.Quaternion();
 function box(group,p,d,offset,size,color,cut=false,angle=0){
  const key=[group,color,cut].join('/');
  if(!bins.has(key))bins.set(key,{group,color,cut,matrices:[]});
  obj.quaternion.setFromUnitVectors(axis,v.fromArray(d).normalize());obj.quaternion.multiply(q.setFromAxisAngle(axis,angle));
  obj.position.fromArray(p).add(v.fromArray(offset).applyQuaternion(obj.quaternion));obj.scale.fromArray(size);obj.updateMatrix();
  bins.get(key).matrices.push(obj.matrix.clone());
 }
 function vacuum(group,path,r=.13){
  const pts=L.sample(path.point,Math.max(32,Math.ceil(path.length/1.1)));
  const mesh=kit.pipe(pts,r,steel,groups[group]);Object.assign(mesh.material,{transparent:true,opacity:.43,depthWrite:false});
  kit.line(pts,0x537490,groups[group],.7);
 }
 function dipole(group,b,w,n=4){
  for(let i=0;i<n;i++){
   const u=(i+.5)/n,p=b.point(u),d=b.tangent(u),len=b.length/n*1.004;
   for(const a of [-1,1]){
    box(group,p,d,[0,a*.48*w,0],[len,.46*w,1.58*w],blue,a>0);
    box(group,p,d,[0,a*.82*w,0],[len,.21*w,1.28*w],copper,a>0);
   }
   box(group,p,d,[0,0,Math.sign(b.angle)*.94*w],[len,1.78*w,.31*w],dark,true);
   if(i%2===0)box(group,p,d,[0,-1.03*w,0],[len*.76,.21*w,1.98*w],steel);
  }
 }
 function lens(g,p,d,n=4,w=1){
  for(let j=0;j<n;j++){
   const a=j*TAU/n,up=Math.cos(a)>.05;
   box(g,p,d,[0,.36*w,0],[.54*w,.28*w,.32*w],n===6?teal:red,up,a);
   box(g,p,d,[0,.56*w,0],[.43*w,.10*w,n===6?.47*w:.65*w],copper,up,a);
  }
  box(g,p,d,[0,-.7*w,0],[.69*w,.14*w,1.29*w],dark);
 }
 function plates(g,path,u,len,tag,color=teal,w=1){
  const p=path.point(u),d=path.tangent(u);save(tag,p);
  for(const a of [-1,1]){
   box(g,p,d,[0,0,a*.37*w],[len,.64*w,.085*w],color);
   box(g,p,d,[0,.39*w*a,0],[len,.12*w,.84*w],dark,a>0);
   box(g,p,d,[0,.50*w*a,0],[len*.9,.09*w,.64*w],copper,a>0);
  }
 }
 function cavity(g,path,u,tag,w=1){
  const p=path.point(u),d=path.tangent(u);save(tag,p);
  for(let i=0;i<8;i++){
   const x=(i-3.5)*.198*w;
   for(let j=0;j<12;j++){
    const a=TAU*j/12;
    box(g,p,d,[x,.525*w,0],[.159*w,.56*w,.287*w],i%4===0?steel:copper,Math.cos(a)>.02,a);
    box(g,p,d,[x,.858*w,0],[.144*w,.073*w,.456*w],i%2?dark:blue,Math.cos(a)>.02,a);
   }
  }
  box(g,p,d,[0,-1.01*w,0],[1.84*w,.22*w,1.94*w],dark);
  for(const sign of [-1,1])box(g,p,d,[sign*.46*w,0,-1.01*w],[.29*w,.84*w,.32*w],teal);
  const a=kit.arrow(L.sub(p,L.mul(d,.48*w)),d,.96*w,jpColor.field,groups[g]);a.setLength(.96*w,.26*w,.17*w);rfFields.push({a,g,tag,p,d,w});
 }
 const [injection,extraction,rcsRF]=L.RCS.straights,[A,B,C]=L.MR.straights;
 for(const [g,ring]of [['rcs',L.RCS],['mr',L.MR]]){
  const main=g==='mr';vacuum(g,ring,main?.19:.132);
  for(const b of ring.bends){save(g+'Bend',b.point(.5));dipole(g,b,main?1.32:1.04);}
  for(const {p,d}of ring.quads){save(g+'Quad',p);lens(g,p,d);}
  for(const {p,d}of ring.sexts){save(g+'Sext',p);lens(g,p,d,6,.83);}
  // Clearly separated visual scale for kilometre-wide views. This continuous
  // guide belongs to the reference orbit, not an additional physical pipe.
  const guide=kit.pipe(L.sample(ring.point,main?370:155),main?3.15:1.75,0x3278a4,groups[g]);
  Object.assign(guide.material,{transparent:true,opacity:.57,depthWrite:false});schematic.push({g,guide});
 }
 for(const [name,path]of [['l3bt',L.l3bt],['fork',L.common],['transfer',L.transfer],['mlf',L.mlf],['inj',L.injDump],['fx',L.fx],['fx',L.abort],['hall',L.extracted]]){
  vacuum(name,path);
  if(!['mlf','hall'].includes(name))for(const b of path.parts)if(b.kind==='bend'&&!['injection septa','RCS septa','FX septa','switch'].includes(b.tag))dipole(name,b,1.12,Math.ceil(b.length/1.8));
  for(let i=0;i<path.parts.length;i++){
   const p=path.parts[i];if(p.length<21||p.kind==='bend'||name==='fork')continue;
   const before=path.parts.slice(0,i).reduce((a,b)=>a+b.length,0);
   const spacing=name==='l3bt'?8.1:12.3;
   for(let j=5;j<p.length-4;j+=spacing){
    const t=(before+j)/path.length;
    if(name==='hall'&&before+j<77)continue;
    lens(name,path.point(t),path.tangent(t),4,1.2);
    save(name+'Match',path.point(t));box(name,path.point(t),path.tangent(t),[0,-1.28,0],[.68,.78,.85],steel);
   }
  }
 }
 // Scale only the overview strokes. The surveyed components and orbit stay fixed.
 const guides={},views={linac:[],l3bt:[],fork:['destination','four-batches'],transfer:['destination','four-batches'],mlf:['destination'],fx:['fast-extraction'],hadron:['spill'],koto:['spill']};
 const neutral=L.line(L.T1,L.relative(L.hadronFrame,kotoPoint(KOTO.csi)));
 for(const [id,path,group,tint]of [
  ['linac',L.linac,'l3bt',teal],['l3bt',L.l3bt,'l3bt',teal],
  ['fork',L.common,'fork',blue],['transfer',L.transfer,'transfer',blue],
  ['mlf',L.mlf,'mlf',0x7196a7],['fx',L.fx,'fx',0x7266a2],
  ['hadron',L.extracted,'hall',teal],['koto',neutral,'hall',0x9056a4]
 ]){
  const guide=kit.pipe(L.sample(path.point,92),id==='koto'?3.4:2.03,tint,groups[group]);
  guide.userData.chapter=id==='linac'?'source':id==='koto'?'decay':sections[group];
  Object.assign(guide.material,{transparent:true,opacity:.73,depthWrite:false});guides[id]=guide;
 }
 for(const u of [.067,.153])cavity('l3bt',L.l3bt,u,'debuncher');
 const foilPoint=L.RCS.at(L.foilTurn);
 const foil=kit.box(...foilPoint,.48,.54,.009,0x374658,groups.foil,{transparent:true,opacity:.47,depthWrite:false});
 foil.userData.chapter='stripping';
 box('foil',foilPoint,[1,0,0],[.285,0,0],[.07,.75,.07],steel);
 box('foil',foilPoint,[1,0,0],[.06,-.296,0],[.46,.06,.044],dark);
 for(const u of [.09,.191,.373,.478])plates('foil',injection,u,1.43,'paint',0x875ab1);
 for(const u of [.60,.741,.866])plates('foil',injection,u,1.78,'collimation',0x805660);
 for(let i=0;i<12;i++)cavity('rfs',rcsRF,(i+.5)/12,'rcsRF',.87);
 for(let i=0;i<8;i++)plates('fork',extraction,.036+.038*i,.99,'rcsKicker',teal);
 for(let i=0;i<3;i++)plates('fork',L.common,(3.4+3.1*i)/L.common.length,2.52,'rcsSeptum',blue);
 plates('fork',L.transfer,.014,5.3,'switch',0x8054ac,1.45);
 for(const u of [1-34/L.mlf.length,1]){
  const p=L.mlf.point(u),d=L.mlf.tangent(u);
  box('mlf',p,d,[0,0,0],[u<.99?3:6,3.8,4.2],u<.99?teal:blue);
  for(const a of [-1,1])box('mlf',p,d,[0,0,3.25*a],[9,4,1.25],steel);
 }
 for(let i=0;i<2;i++)plates('inj',L.transfer,1-(8.12-i*5.36)/L.transfer.length,4.7,'mrSeptum',blue);
 for(let i=0;i<4;i++)plates('inj',A,L.injectionKickers[i],2.1,'mrKicker',teal,1.34);
 for(let i=0;i<3;i++)plates('inj',A,.46+i/24,2.25,'mrCollimator',0x805660);
 for(let i=0;i<2;i++)cavity('rf',A,(15+i)/24,'mrRF2',1.45);
 for(let i=0;i<10;i++)cavity('rf',C,(1+i)/24,'mrRF',1.54);
 for(let i=0;i<5;i++)plates('fx',C,(12+i)/24,2.75,'fxKicker',teal,1.53);
 for(let i=0;i<6;i++)plates('fx',L.fx,(2.25+i*3.65)/L.fx.length,2.94,i<2?'fxLow':'fxHigh',i<2?teal:blue,1.24);
 for(const [g,path] of [['fx',L.abort],['inj',L.injDump],['fx',L.fx]]){
  const p=path.point(1),d=path.tangent(1);
  box(g,p,d,[2,0,0],[4,3.8,4.2],dark);box(g,p,d,[2,.25,0],[3.3,4.1,3.5],steel);
 }
 for(const u of [.047,.123,.87,.96])plates('sx',B,u,3.13,'bump',0x8054ac,1.16);
 const diffuser=B.point(.195);save('diffuser',diffuser);
 for(let i=0;i<10;i++)box('sx',diffuser,B.tangent(.195),[0,(i-4.5)*.064,.16],[.09,.025,.04],gold);
 for(const p of L.extracted.parts){
  const isESS=p.tag?.startsWith('ESS');
  if(isESS||p.tag?.startsWith('SMS')){
   plates('sx',p,.5,p.length*.85,isESS?'ess':'sms',isESS?gold:blue,isESS?.79:1.04);
   if(isESS)for(let i=0;i<20;i++)box('sx',p.point((i+.5)/20),p.tangent(.5),[0,0,-.17],[.026,.52,.021],copper);
  }
 }
 plates('sx',L.extracted,20/L.extracted.length,3.25,'sxCollimator',0x6a6279,1.17);
 for(let i=0;i<9;i++){
  const p=L.extracted.point((81+i*11)/L.extracted.length);
  for(const a of [-1,1])box('hall',p,L.hadronFrame.x,[0,-1.02,2.6*a],[10.78,1.6,.69],steel);
 }
 for(const bin of bins.values()){
  const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:bin.color,metalness:.27,roughness:.37}),bin.matrices.length);
  bin.matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;
  groups[bin.group].add(m);if(bin.cut)caps.push(m);
 }
 for(const [name,g]of Object.entries(groups))g.traverse(m=>{if(m.material)paint.push({name,m:m.material,opacity:m.material.opacity,depth:m.material.depthWrite,transparent:m.material.transparent});});
 let prior='';
 function update(stage,f,state){
  if(prior!==stage){
   prior=stage;const enabled=relevant(stage),overview=stage==='overview';
   for(const {name,m,opacity,transparent,depth}of paint){
    const faded=!enabled.includes(name);
    m.transparent=faded||transparent;m.opacity=opacity*(faded?.088:1);m.depthWrite=!faded&&depth;m.needsUpdate=true;
   }
   for(const m of caps)m.visible=overview||!enabled.includes(m.parent.name.split(' · ')[1]);
   for(const [id,g]of Object.entries(guides))g.visible=overview||views[id].includes(stage);
   for(const {g,guide}of schematic)guide.visible=overview||(g==='mr'?['four-batches','mr-ramp','kicker-gap','debunch','resonance','spill','fast-extraction']:['rcs-ramp','four-batches']).includes(stage);
   for(const [name,g] of Object.entries(groups))g.visible=overview||enabled.includes(name)||!['target','neutral','decay','clusters','vertex','veto','source','rfq','drift-tubes','acs'].includes(stage);
  }
  const voltage=stage==='debunch'?(state?.debunch??debunchState(f)).voltage:1;
  const harmonic=stage==='rf-shaping'?(state?.harmonicStrength??smooth(f)):0;
  for(const {a,g,tag,p,d,w}of rfFields){
   a.visible=stage==='rcs-ramp'&&g==='rfs'||['rf-shaping','mr-ramp','debunch'].includes(stage)&&g==='rf';
   if(!a.visible)continue;
   const field=tag==='mrRF2'?-harmonic:voltage;
   a.visible=Math.abs(field)>.015;
   a.position.fromArray(L.add(p,L.mul(d,-.48*w*field)));a.setDirection(v.fromArray(d).multiplyScalar(Math.sign(field)||1));
   a.setLength(.96*w*Math.abs(field),.22*w*Math.abs(field),.17*w*Math.abs(field));
  }
 }
 return {groups,inventory,foil,update,rfFields,guides};
}
