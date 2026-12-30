import {tools,colors,series,sides} from './facility-hardware.js';
import {ringArcs,ringPoint,ringTangent,rfLocations,flightPoint,injectionAxis,aperture,targetCenter,targetThickness,RING_PLAN_LENGTH as L} from './bepc-layout.js';
import {lerp,unit,ease} from './bepc-machine.js';
import {TAU} from './bepc-physics.js';
const {PI,sin,cos}=Math;
const {navy,steel,slate,silver,brass,orange,teal,cyan,violet}=colors;
const blue=0x2966a2,red=0xb74d59,copper=0xcf7d3f,cream=0xf1e4c8;
const sidesY=[0,1,0],south=[0,0,-1];
const sample=(f,a,b,n)=>series(n,u=>f(lerp(a,b,u)));
const tangent=(f,u)=>unit(f(u+.00001).map((x,i)=>x-f(u-.00001)[i]));
export function buildHardware(kit,groups){
 const {T,group,rod,box,flange,shell,glass}=tools(kit,kit.equipment);
 const V=v=>new T.Vector3(...v),zero=[0,0,0],cube=new T.BoxGeometry(),temp=new T.Object3D();
 const bins=new Map(),lenses=[],kickers=[],cavities=[],wires=[],stations=[];
 const {sources,injection,rings,interaction}=groups;
 function at(component,parent,point,dir=[1,0,0],name=component){
  const g=group(name,component,point,null,parent),x=V(dir).normalize(),z=x.clone().cross(V(sidesY)).normalize();
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,z.clone().cross(x),z));
  g.userData.component=component;return g;
 }
 // Batch independent pieces of the same type within one subsystem. The anchors
 // keep their local axes and open bores even if a component has no unique mesh.
 function part(g,items,shape=cube){
  g.updateMatrix();
  const host=g.userData.batch||g.parent;
  let targets=bins.get(host);
  if(!targets)bins.set(host,targets=new Map());
  let arr=targets.get(shape);
  if(!arr)targets.set(shape,arr=[]);
  for(const [x,y,z,l,h,d,c,a=0,yaw=0] of items){
   temp.position.set(x,y,z);temp.scale.set(l,h,d);temp.rotation.set(a,yaw,0,'YXZ');temp.updateMatrix();
   arr.push([temp.matrix.clone().premultiply(g.matrix),c]);
  }
 }
 function flush(){
  const col=new T.Color();
  for(const [host,shapes] of bins){
   const material=new T.MeshStandardMaterial({metalness:.43,roughness:.36,color:0xffffff,side:T.DoubleSide});
   for(const [shape,items] of shapes){
    const mesh=new T.InstancedMesh(shape,material,items.length);
    for(const [i,[m,c]] of items.entries()){mesh.setMatrixAt(i,m);mesh.setColorAt(i,col.setHex(c));}
    mesh.computeBoundingSphere();host.add(mesh);
   }
  }
  bins.clear();
 }
 function wall(ri,span=TAU,n=24){
  return new T.LatheGeometry([[ri,-.5],[1,-.5],[1,.5],[ri,.5],[ri,-.5]].map(v=>new T.Vector2(...v)),n,(TAU-span)/2,span).rotateZ(-PI/2);
 }
 const band=wall(.78),inner=wall(.48,PI),half=wall(.75,PI),coil=wall(.87,PI,18),shellWall=wall(.91),thick=wall(.52);
 const disk=(g,s,l,r,c,style=band,a=0)=>part(g,[[s,0,0,l,r,r,c,a]],style);
 function base(g,length,width,level){
  const pieces=[[0,-level,0,length,.031,width,slate],[0,-level-.42,0,length*.9,.027,width,teal]];
  for(let k of sides)pieces.push([k*length*.26,-level-.21,0,.077,.41,width*.7,navy]);
  part(g,pieces);
 }
 function pipe(parent,path,a,b,n,r,color=silver){
  const pts=sample(path,a,b,n);
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),n+4,r,10,false);
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,metalness:.38,...glass(.23)}));
  m.userData.pipeRadius=r;parent.add(m);
  kit.line(pts,steel,parent,.39).material.depthWrite=false;return m;
 }
 function magnet(type,parent,p,dir,l=1,r=.15){
  const g=at(type,parent,p,dir),a=[];
  if(type==='bpm'){
   disk(g,0,l,r*1.29,steel);for(const s of sides)disk(g,s*l*.47,l*.11,r*1.54,teal);
   for(let i=0;i<4;i++){
    const f=PI*i/2;a.push([0,r*1.43*cos(f),r*1.43*sin(f),l*.58,r*.41,r*.52,brass,f]);
   }
  }else if(type==='dipole'||type==='kicker'){
   const k=type==='kicker',c=k?violet:blue;
   for(const d of sides){
    a.push([0,d*1.97*r,0,l,r*.62,r*4,c],[0,d*1.36*r,0,l*.92,r*.39,r*2.65,steel]);
    for(const j of sides)a.push([0,d*1.45*r,j*r*1.59,l*1.09,r*.33,r*.36,copper]);
   }
   a.push([0,0,-1.96*r,l,r*3.39,r*.32,navy]);
   if(k){
    const lit=box(g,0,-1.02*r,0,l*.87,.012,2.45*r,0x784bb9);
    lit.material.emissive.setHex(0xffb33f);lit.material.emissiveIntensity=0;g.userData.light=lit;
   }
  }else{
   const c=type==='scq'?teal:red;
   for(let i=0;i<4;i++){
    const f=PI/4+i*PI*.5;
    for(const [dist,h,w,col] of [[1.48,.78,.8,steel],[1.91,.52,1.33,copper],[2.49,.65,2.04,c]]){
     a.push([0,dist*r*cos(f),dist*r*sin(f),l,h*r,w*r,col,f]);
    }
   }
   for(const s of sides)disk(g,s*l*.465,l*.07,r*2.79,c,shellWall);
  }
  if(a.length)part(g,a);return g;
 }
 const source=z=>[0,0,z];
 const gun=at('gun',sources,source(313.75),south);
 const cathode=rod(gun,-.021,0,0,.031,.042,brass,'x');
 cathode.material.emissive.setHex(0xdf6234);cathode.material.emissiveIntensity=.55;
 for(let j=0;j<8;j++)disk(gun,-.05-j*.015,.014,.062,j%2?cream:steel,thick);
 disk(gun,.019,.007,.073,navy,inner);disk(gun,.043,.017,.079,brass,inner);
 disk(gun,.132,.029,.099,steel,inner);disk(gun,.15,.015,.098,cyan,half);
 for(let j=0;j<8;j++)disk(gun,.183+j*.036,.026,.066,copper,half);
 for(let j of sides)disk(gun,.304+.154*j,.01,.086,navy);
 base(gun,.33,.23,.143);
 pipe(sources,source,313.735,112,80,.026);
 const sh=at('buncher',sources,source(312.49),south);
 for(let j of sides){disk(sh,j*.05,.015,.114,brass,inner);disk(sh,j*.086,.037,.083,steel,half);}
 disk(sh,0,.086,.117,copper,half);base(sh,.31,.235,.148);
 for(let j=0;j<15;j++)disk(sh,.405+j*.056,.046,.083+j*.002,copper,inner);
 for(let i=0;i<56;i++){
  const upstream=i<10,z=upstream?308.5-i*4.61:262-i*3.286;
  const g=at('S-band',sources,source(z),south);stations.push(g);
  for(let k=0;k<27;k++)disk(g,-1.402+k*.107,.094,.139,k%6===0?brass:copper,inner);
  for(const j of sides){
   disk(g,j*1.503,.048,.182,steel);disk(g,j*1.413,.051,.151,navy,half);
   part(g,[[j*1.294,.216,-.113,.116,.281,.083,brass],[j*1.294,.345,-.146,.156,.045,.158,steel]]);
  }
  if(i>=10&&i<=12)base(g,2.95,.51,.3);else base(g,2.95,.374,.195);
  if(i%3===1){
   magnet('bpm',sources,source(z-1.614),south,.068,.047);
   lenses.push(magnet('quadrupole',sources,source(z+1.616),south,.112,.053));
  }
 }
 const target=at('target',sources,targetCenter,south);
 const targetRim=at('target rim',target,zero);
 const tungsten=rod(target,0,0,0,.083,targetThickness,0x485c70,'x',glass(.28));
 tungsten.name='W · Ø10 × 8 mm (enlarged)';
 for(const j of sides)disk(targetRim,j*.065,.006,.088,brass,shellWall);
 part(targetRim,[[0,-.135,0,.044,.112,.04,steel],[0,-.188,0,.117,.024,.096,slate]]);
 const capture=at('capture',sources,source(263.915),south);
 const fc=at('flux concentrator',capture,zero);
 for(let i=0;i<9;i++)disk(fc,i*.027,.022,.089+.005*i,i%2?brass:copper,half);
 for(let i=0;i<7;i++){
  const g=at('solenoid',capture,[.967+i,0,0]);
  for(let j=0;j<11;j++)disk(g,(j-5)*.084,.075,.237,j%4?teal:steel,coil);
  for(let j of sides)disk(g,j*.469,.046,.242,navy,half);
 }
 // Shared trunk then the east and west branches. At the septum the injection
 // line enters a common chamber with the bumped closed orbit on the other side.
 const trunk=t=>flightPoint(-1,t);
 pipe(injection,trunk,0,.25,28,.048);
 for(const u of [.033,.079,.155,.19,.225])magnet(u===.19?'bpm':'quadrupole',injection,trunk(u),south,u===.19?.245:.61,.128);
 for(const q of sides){
  const arm=t=>flightPoint(q,t),path=u=>ringPoint(q,u);
  pipe(injection,arm,.25,1,363,.023);
  for(const u of [.274,.317,.389,.429,.516,.554,.624,.656,.728,.783,.824,.882,.914]){
   const bend=[.274,.317,.554,.624,.656,.783,.882].includes(u),pick=[.389,.728,.824].includes(u);
   magnet(bend?'dipole':pick?'bpm':'quadrupole',injection,arm(u),tangent(arm,u),bend?1.275:pick?.272:.641,.134);
  }
  const blade=[];
  for(let j=0;j<=24;j++){const p=arm(.981+j*.019/24);p[0]-=q*.035;blade.push(p);}
  const sept=at('septum',injection,blade.at(-1),south);
  sept.userData.q=q;
  for(let i=0;i<24;i++){
   const a=blade[i],b=blade[i+1],p=a.map((v,k)=>(v+b[k])/2);
   const g=at('blade slice',injection,p,b.map((v,k)=>v-a[k]));
   part(g,[[0,0,0,Math.hypot(...a.map((v,k)=>v-b[k]))*1.001,.107,.014,brass]]);
   for(const s of sides)part(g,[[0,s*.084,.029*q,.03,.026,.067,slate],[0,s*.063,.029*q,.03,.011,.06,copper]]);
  }
  for(let s of sides){
   const k=magnet('kicker',injection,injectionAxis(q,s*5.9),south,.714,.151);
   kickers.push({q,s,light:k.userData.light});
  }
  pipe(rings,path,1.53/L,1-1.53/L,1516,.023);
  for(const [a,b]of ringArcs)for(let i=0;i<10;i++){
   const u=a+(b-a)*(i+.36)/10;
   magnet('dipole',rings,path(u),ringTangent(q,u),2.029,.143);
   const v=u+(b-a)*.05;
   magnet('quadrupole',rings,path(v),ringTangent(q,v),.44,.117);
   if(i%3===1){const v=u+.0054;magnet('bpm',rings,path(v),ringTangent(q,v),.146,.127);}
  }
  for(const u of rfLocations(q)){
   const g=at('srf',rings,path(u),ringTangent(q,u)),a=q<0?PI:0;
   // Open jacket, niobium cell, HOM pipes, RF power coupler and tuner.
   const shell=wall(.9,PI,35);disk(g,0,1.86,.445,blue,shell,a);
   for(const j of sides){
    disk(g,j*.543,.85,.113,steel,half,a);
    disk(g,j*.756,.105,.19,navy,band);
    disk(g,j*.91,.084,.489,steel,half,a);
    disk(g,j*1.056,.075,.118,brass,band);
    for(let k=0;k<5;k++)disk(g,j*(.335+.048*k),.028,.149,teal,band);
   }
   for(let k=0;k<19;k++){
    const p=(k-9)/9;disk(g,p*.187,.021,.116+.156*Math.sqrt(1-p*p),brass,coil,a);
   }
   part(g,[[-.375,.546,0,.175,.857,.147,navy],[-.375,.785,0,.224,.061,.236,cyan],[.37,.455,0,.13,.575,.1,steel]]);
   base(g,1.834,1.12,.535);
   const field=rod(g,0,0,0,.072,.352,orange,'x',glass(.08));
   field.material.emissive.setHex(0xff8f27);
   cavities.push({field,q,u});
  }
  for(const u of [.126,.356,.64,.873]){
   const p=path(u);kit.arrow([p[0],1.49,p[2]],ringTangent(q,u),2.21,q<0?0x2775df:0xed725b,rings);
  }
 }
 const ip=x=>[x,0,0];
 pipe(interaction,ip,-.5,.5,6,.0315,0xbba178);
 for(const side of sides){
  pipe(interaction,ip,side*.5,side*1.53,8,.041);
  const scq=magnet('scq',interaction,ip(side*1.096),[1,0,0],.407,.082);
  for(let j of sides)disk(scq,j*.255,.083,.198,blue,half);
  for(let j=0;j<8;j++)disk(scq,(j-3.5)*.058,.036,.246,teal,coil);
  for(const [k,d] of [[1,3.55],[2,4.05],[3,5.78],[4,7.16],[5,9.5]]){
   const r=k<3?.028:k<4?.055:.091;
   for(const q of sides){
    const u=-side*d/L;
    const f=magnet('quadrupole',interaction,ringPoint(q,u),ringTangent(q,u),k<3?.38:.596,r);
    f.name=['','Q1A','Q1B','Q2','Q3','Q4'][k];
   }
   if(k<3)part(scq,[[side*(d-1.096),-.14,0,.411,.028,.47,slate]]);
  }
  const out=-side,u=-side*2.70/L;
  const sep=magnet('dipole',interaction,ringPoint(out,u),ringTangent(out,u),.449,.033);
  sep.name='ISPB';
 }
 flush();
 return {target,capture,cathode,stations,kickers,cavities};
}
