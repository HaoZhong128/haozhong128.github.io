// Common BINP injector and drawing primitives. The downstream transport,
// booster, collider and detector are built in each facility's own model.
import * as L from './vepp5-layout.js';
import {align,torus} from './esrf-components.js';
const TAU=Math.PI*2;
export const colors={electron:0x1374ed,positron:0xf56712,photon:0xf19100,field:0x9a52d4,loss:0x8c97a8};
const steel=0x9db5c8,copper=0xd69555,blue=0x38689b,teal=0x278c95,berry=0xb6556d,navy=0x334f69;
export function magnetKit(kit,groups,{inventory={},fields=[],rf=[],up=[]}={}){
 const T=kit.THREE,bins=new Map();
 const mark=(key,p)=>(inventory[key]??=[]).push(p);
 const obj=new T.Object3D(),axis=new T.Vector3(1,0,0),vec=new T.Vector3(),rot=new T.Quaternion();
 function box(group,p,d,offset,size,color,cut=false,twist=0){
  const key=group+':'+color+':'+cut;
  if(!bins.has(key))bins.set(key,{group,color,cut,matrices:[]});
  obj.quaternion.setFromUnitVectors(axis,vec.fromArray(d).normalize());obj.quaternion.multiply(rot.setFromAxisAngle(axis,twist));
  obj.position.fromArray(p).add(vec.fromArray(offset).applyQuaternion(obj.quaternion));obj.scale.fromArray(size);obj.updateMatrix();
  bins.get(key).matrices.push(obj.matrix.clone());
 }
 function tube(group,path,r=.032,n=60){
  const pts=L.sample(path.point,n),mesh=kit.pipe(pts,r,steel,groups[group]);Object.assign(mesh.material,{transparent:true,opacity:.36,depthWrite:false});
  kit.line(pts,0x557992,groups[group],.58);
 }
 function lens(g,path,u,kind='quad',size=.14){
  const p=path.point(u),d=path.tangent(u),N=kind==='sext'?6:4,c=kind==='sext'?teal:kind==='skew'?0x8266a9:berry;
  mark(kind,p);
  for(let i=0;i<N;i++){const a=i*TAU/N+(kind==='skew'?Math.PI/4:0),top=Math.cos(a)>.1;
   box(g,p,d,[0,.092,0],[size,.074,N===6?.06:.084],c,top,a);
   box(g,p,d,[0,.143,0],[size*.82,.038,N===6?.12:.17],copper,top,a);
  }
  box(g,p,d,[0,-.209,0],[size+.025,.05,.33],navy);
 }
 function bend(g,path,kind){
  mark(kind,path.point(.5));
  const n=6;for(let i=0;i<n;i++){
   const u=(i+.5)/n,p=path.point(u),d=path.tangent(u),len=path.length/n*1.01;
   for(const s of [-1,1]){
    box(g,p,d,[0,s*.139,0],[len,.119,.403],blue,s>0);
    box(g,p,d,[0,s*.224,0],[len,.05,.315],copper,s>0);
   }
   box(g,p,d,[0,0,Math.sign(path.angle)*.24],[len,.397,.077],navy,true);
  }
 }
 function rfCavity(g,path,u,n=5,w=.085){
  const a=align(kit,groups[g],path.point(u),path.tangent(u));rf.push(a);
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*w;
   torus(kit,a,x,.127,w*.45,copper);torus(kit,a,x,.068,.011,steel);
  }
  kit.box(0,-.212,0,n*w+.05,.052,.3,navy,a);kit.cylinder(0,.202,0,.034,.13,steel,a);
  const ar=kit.arrow([-.095,0,0],[1,0,0],.19,colors.field,a);ar.setLength(.19,.035,.02);ar.visible=false;fields.push({g,ar});
  return a;
 }
 function kicker(g,path,u,chapter,length=.36){
  const a=align(kit,groups[g],path.point(u),path.tangent(u));a.userData.chapter=chapter;
  for(const z of [-.082,.082])kit.box(0,0,z,length,.135,.022,teal,a);
  kit.box(0,-.098,0,length,.035,.24,navy,a);
  return a;
 }

 function finish(){
 for(const b of bins.values()){
  const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:b.color,roughness:.36,metalness:.29}),b.matrices.length);
  b.matrices.forEach((matrix,i)=>m.setMatrixAt(i,matrix));m.instanceMatrix.needsUpdate=true;groups[b.group].add(m);if(b.cut)up.push(m);
 }

 }
 return {box,lens,bend,tube,rfCavity,kicker,inventory,fields,up,mark,finish};
}
export function sourceHardware(kit,groups,tools,driverChapter='driver'){
 const {box,lens,bend,tube,rfCavity,mark}=tools;
 const G=align(kit,groups.gun,L.gun,L.driver.tangent(0));
 kit.cylinder(-.025,0,0,.116,.05,0xc17b4c,G,'x');kit.cylinder(-.19,0,0,.082,.28,steel,G,'x');
 for(let i=0;i<5;i++)torus(kit,G,.09+i*.084,.112-i*.008,.018,i%2?steel:navy);
 for(let i=0;i<4;i++)torus(kit,G,.65+i*.07,.094,.028,copper);
 tube('linac',L.driver);tube('linac',L.turnaround);tube('target',L.converter);tube('secondary',L.secondary);
 for(const [g,path] of [['linac',L.driver],['secondary',L.secondary]]){
  for(let i=0;i<7;i++){
   const u=.155+i*.124,group=rfCavity(g,path,u,8,.096);group.userData.chapter=g==='linac'?driverChapter:'capture';mark('cells',path.point(u));
   box(g,path.point(u),path.tangent(u),[0,-.30,0],[.96,.053,.31],steel);
   lens(g,path,u+.062,g+'Quad',.105);
  }
 }
 bend('linac',L.turnaround,'turnaround');
 const target=align(kit,groups.target,L.target,[1,0,0]);kit.cylinder(0,0,0,.095,.035,0x677589,target,'x');kit.box(0,.172,0,.048,.22,.07,steel,target);
 kit.box(L.target[0],.51,L.target[2],.18,.24,.2,navy,groups.target);
 const cone=align(kit,groups.target,L.target,[1,0,0]);
 for(let i=0;i<10;i++)torus(kit,cone,.091+i*.052,.064+i*.011,.021,copper);

 return target;
}
