import {BO} from './cls-track.js';
import {injectorLine as L,geometry as G,drive,ecsRay,phaseSpace,split,fbuSlots} from './cls-injector.js';
import {add,mul,unit,clamp,smooth,fraction,lerp} from './cls-time.js';
const pi=Math.PI,tau=2*pi,sides=[-1,1];
const navy=0x173750,steel=0x96aec4,pale=0xd8e1e9,slate=0x46617d,teal=0x008475,blue=0x096dcc,amber=0xf08a0b,
 copper=0xc57936,gold=0xe2a452,violet=0x8444bf,sky=0x2580a8,crimson=0xad3856,iron=0x183e60;
const stageIDs=['gun','spb','fbu','acc1','sled','linac','diagnose','ecs','rotate','rise','capture'];
const span=(n,a,b,fn)=>Array.from({length:n},(_,i)=>fn(lerp(a,b,i/(n-1)),i));
const side=d=>unit([d[2],0,-d[0]]);
const up=d=>{const [x,,z]=side(d);return [d[1]*z,d[2]*x-d[0]*z,-d[1]*x];};
const shift=(p,d,x,y,z=0)=>add(add(p,mul(d,z)),add(mul(side(d),x),mul(up(d),y)));
const pt=(s,x=0,y=0)=>shift(L.at(s),L.dir(s),x,y);
const around=(s,x,y,z)=>pt(s+z,x,y);
export function buildInjector(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),beam=new T.Group();
 root.name='CLS · 2024 linac and LTB';beam.name='CLS · electron and RF fields';
 kit.equipment.add(root);kit.beam.add(beam);
 const v=a=>new T.Vector3(...a),parts=new Map(),hardware=[],tubes=[],guides=[];
 const half=new T.CylinderGeometry(1,1,1,20,1,true,-pi/2,pi).rotateX(pi/2);
 const shapes={plate:new T.BoxGeometry(1,1,1),rod:new T.CylinderGeometry(1,1,1,14),
  barrel:new T.CylinderGeometry(1,1,1,20).rotateX(pi/2),half,
  face:new T.RingGeometry(.38,1,20,1,pi,pi),lip:new T.RingGeometry(.65,1,20,1,pi,pi)};
 const piece=new T.Object3D();
 // A full local frame is required in the angled vertical transfer sections.
 function frame(s,id){
  const p=L.at(s),d=L.dir(s),pose=new T.Matrix4().makeBasis(v(side(d)),v(up(d)),v(d));
  pose.setPosition(...p);
  function item(shape,c,x,y,z,w,h,l,angle=0,lid=false){
   const key=[id,shape,lid].join(' / ');
   if(!parts.has(key))parts.set(key,{shape,id,lid,items:[]});
   piece.position.set(x,y,z);piece.rotation.set(0,0,angle);piece.scale.set(w,h,l);piece.updateMatrix();
   parts.get(key).items.push([pose.clone().multiply(piece.matrix),c]);
  }
  const box=(c,x,y,z,w,h,l,lid=false,angle=0)=>item('plate',c,x,y,z,w,h,l,angle,lid);
  const rod=(c,x,y,z,r,l)=>item('rod',c,x,y,z,r,l,r);
  const body=(c,x,y,z,r,l)=>item('barrel',c,x,y,z,r,r,l);
  function ring(c,z,r,l,face='face'){
   for(const lid of [false,true]){
    item('half',c,0,0,z,r,r,l,lid?pi:0,lid);
    if(face)for(const sign of sides)item(face,c,0,0,z+sign*l*.5,r,r,1,lid?pi:0,lid);
   }
  }
  function stand(w=.42,h=.26){
   box(slate,0,-h,0,w,.041,.23);
   for(const x of sides)rod(steel,x*w*.26,-h-.14,0,.022,.26);
   box(navy,0,-h-.285,0,w+.05,.06,.31);
  }
  return {box,ring,rod,body,stand};
 }
 function seal(){
  for(const [key,{items,id,shape,lid}]of parts){
   const mat=new T.MeshStandardMaterial({roughness:.42,metalness:.37,side:['half','face','lip'].includes(shape)?T.DoubleSide:T.FrontSide});
   const mesh=new T.InstancedMesh(shapes[shape],mat,items.length);mesh.name='CLS · '+key;mesh.userData.chapter=id;
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c));});
   root.add(mesh);hardware.push({id,mesh,lid});
  }
  parts.clear();
 }
 function vacuum(id,a,b,r,alpha=.26,count=9){
  const mesh=kit.pipe(span(count,a,b,L.at),r,steel,root);
  mesh.name='CLS · '+id+' chamber';mesh.userData.chapter=id;
  Object.assign(mesh.material,{transparent:true,opacity:alpha,depthWrite:false});
  tubes.push({id,mesh,alpha});
 }
 function guide(ids,points,c,opacity=.64){
  const obj=kit.line(points,c,beam,opacity);obj.material.depthWrite=false;obj.material.depthTest=false;obj.renderOrder=4;
  guides.push({obj,ids:ids.split(' ')});return obj;
 }
 function quad(s,id,r=.21,len=.26){
  const g=frame(s,id);
  for(let i=0;i<4;i++){
   const a=(i+.5)*pi/2,cap=Math.cos(a)>0;
   const bar=(c,t,w,h,l)=>g.box(c,-r*t*Math.sin(a),r*t*Math.cos(a),0,r*w,r*h,len*l,cap,a);
   bar(iron,.85,1.56,.18,1);bar(slate,.565,.27,.45,.97);
   bar(copper,.609,.69,.245,.83);bar(gold,.444,.42,.092,.86);bar(steel,.336,.368,.123,.82);
  }
  g.stand(r*2.4,r*1.43);
 }
 // A grid, fluted ceramic insulator, heated emitter and beam aperture.
 const gun=frame(0,'gun');
 gun.body(navy,0,0,-.12,.064,.02);gun.body(pale,0,0,-.065,.036,.09);
 for(let i=0;i<8;i++)gun.body(0xefe9d7,0,0,-.105+.011*i,.048,.005);
 gun.body(slate,0,0,-.018,.033,.014);gun.body(copper,0,0,-.006,.017,.009);
 gun.body(0xff942e,0,0,-.0009,.011,.0018);
 for(let i=0;i<7;i++){
  gun.ring(gold,-.001+i*.00135,.015+.0029*i,.0014,'lip');
  gun.ring(i%2?slate:steel,.081+.0018*i,.018+.0038*Math.abs(3-i),.002,'lip');
 }
 // Offset wires leave the beam axis clear. The real 160 μm gap is enlarged.
 gun.ring(teal,.008,.014,.0018,'lip');
 for(let i=-5;i<5;i++)gun.rod(slate,(i+.5)*.0022,0,.008,.00020,.0215);
 gun.ring(steel,.045,.039,.075,null);
 for(const q of sides)gun.body(steel,q*.046,-.021,.046,.0035,.12);
 gun.stand(.127,.064);
 const coilIDs=s=>s<.185?'gun':s<.916?'spb':s<1.64?'fbu':'acc1';
 for(const [j,s]of G.solenoids.entries()){
  const g=frame(s,coilIDs(s)),r=j?.112:.076,l=j?.058:.048;
  g.ring(teal,0,r,l,'lip');
  for(const h of sides)g.ring(navy,h*l*.495,r+.003,.007,'lip');
  for(let i=-2;i<=2;i++)g.ring(i%2?copper:gold,i*l*.16,r+.002,.0038,null);
  g.box(navy,0,-r-.015,0,r*1.33,.02,l*.86);
 }
 const coupled=(g,z,r)=>{
  g.box(gold,0,-r-.022,z,.046,.055,.053);
  g.box(steel,0,-r-.045,z,.070,.012,.067);
  for(const i of sides)g.rod(navy,.024*i,-r-.043,z,.003,.024);
 };
 for(const [s,r,l,col]of [[G.spb,.081,.097,copper],[G.pbu,.053,.049,steel]]){
  const g=frame(s,'spb');g.ring(col,0,r,l);
  for(const i of sides){
   g.ring(col,i*l*.42,r+.004,.009);g.ring(gold,i*l*.33,.042,.013);
  }
  coupled(g,0,r);
 }
 function structure(id,v){
  const ds=(v.b-v.a)/v.n;
  for(let j=0;j<v.n;j++){
   const g=frame(v.a+(j+.5)*ds,id),r=v===G.fbu?.061:.057;
   g.ring(j%6?copper:gold,0,r,ds*.928,null);
   g.ring(j%6?gold:steel,-ds*.45,r+.0017,.0027);
   g.ring(copper,-ds*.386,.027,.0041);
  }
  for(const s of [v.a,v.b]){
   const g=frame(s,id);g.ring(gold,0,.074,.033);
   g.ring(steel,s===v.a?-.019:.019,.055,.009);
   if(s===v.a)coupled(g,.036,.072);
  }
  const g=frame((v.a+v.b)/2,id);
  for(const side of sides)g.body(copper,side*.044,-.048,0,.0067,v.b-v.a);
 }
 structure('fbu',G.fbu);
 G.acc.forEach((v,j)=>structure(j?'linac':'acc1',v));structure('rotate',G.corrector);
 for(const [a,b,id,h]of [[.18,1.654,'spb',.21],[1.656,G.acc[0].b,'acc1',.21],[G.acc[1].a,G.acc[2].b,'linac',.21],[27.57,29.63,'rotate',.22]]){
  const g=frame((a+b)/2,id);g.box(slate,0,-h,0,.288,.048,b-a);
  for(const j of sides)g.box(iron,j*.111,-h-.032,0,.036,.041,b-a);
  const count=Math.max(1,Math.round((b-a)/1.55));
  for(let j=0;j<count;j++)frame(lerp(a,b,(j+.5)/count),id).stand(.32,h+.06);
 }
 for(const s of [7.683,8.107,8.531])quad(s,'linac',.156,.26);
 const instruments=[
  [.178,'FC','gun'],[.275,'OM','gun'],[.603,'OM','spb'],
  [1.422,'BPM','fbu'],[1.483,'WCM','fbu'],[1.552,'OM','fbu'],
  [7.088,'FCT','acc1'],[7.265,'BPM','acc1'],[8.935,'OM','linac'],
  [14.735,'FCT','linac'],[15.022,'BPM','linac'],[15.422,'OM','linac'],
  [21.014,'ICT','diagnose'],[21.189,'FCT','diagnose'],[21.369,'BPM','diagnose'],[G.screen,'OM','diagnose']
 ];
 for(const [s,type,id]of instruments){
  const g=frame(s,id),r=s<1.7?.046:.074,l=s<1.7?.026:.069;
  g.ring(type==='OM'?steel:type==='BPM'?sky:teal,0,r,l,'lip');
  for(const d of sides)g.ring(slate,d*l*.52,r+.002,.004,'lip');
  if(type==='BPM')for(let i=0;i<4;i++){
   const a=i*pi/2;g.box(gold,.83*r*Math.sin(a),.83*r*Math.cos(a),0,.38*r,.27*r,l*.84,false,-a);
  }
  if(type==='FC'||type==='OM'){
   g.rod(steel,0,r*1.46,0,r*.18,r*1.47);
   g.box(iron,0,r*2.13,0,1.14*r,.56*r,1.45*r);g.box(teal,0,r*2.27,0,.69*r,.57*r,.71*r);
   if(s>1.7)g.stand(.29,.175);
  }
 }
 const foil=kit.box(...pt(G.screen,0,.122),.0016,.068,.081,0x337780,root,{side:T.DoubleSide});
 foil.rotation.y=pi/4;foil.name='CLS · screen foil';foil.userData.chapter='diagnose';
 // Klystron 1 feeds the FBU, ACC1 and ECS. Klystron 2 feeds two equal arms.
 const box1=frame(3.62,'acc1'),sled=frame(split,'sled');
 function supply(g,x,z){
  g.box(navy,x,.495,z,.392,.435,.42);
  g.rod(steel,x,.917,z,.107,.421);
  for(let j=0;j<8;j++)g.rod(j%2?copper:gold,x,.756+.043*j,z,.119,.022);
  g.rod(teal,x,1.147,z,.146,.053);
 }
 supply(box1,1.26,0);supply(sled,1.26,-1.38);
 box1.box(steel,1.091,.52,0,.368,.075,.105);
 box1.box(slate,.924,.52,11.035, .082,.09,27.54);
 for(const s of [G.fbu.a,G.acc[0].a,G.corrector.a]){
  const g=frame(s+.036,'acc1');g.box(copper,.462,.52,0,.924,.075,.074);
  g.box(gold,.924,.52,0,.172,.14,.18);
  g.box(steel,0,.312,0,.068,.385,.071,true);g.box(copper,0,.136,0,.129,.029,.112,true);
 }
 sled.box(steel,1.26,.54,-.69,.087,.081,1.38);
 sled.box(teal,1.26,.54,-.716,.211,.145,.29);
 sled.rod(gold,1.26,.686,-.716,.061,.164);
 sled.box(copper,.957,.54,0,.604,.081,.084);sled.box(iron,.675,.54,0,.29,.153,.758);
 sled.box(gold,.5,.54,0,.3,.081,.084);
 for(const sign of sides){
  const z=sign*.244,half=(G.acc[2].a-G.acc[1].a)/2;
  sled.rod(copper,.675,.855,z,.165,.466);
  for(let j=0;j<6;j++)sled.rod(j%2?steel:gold,.675,.657+.079*j,z,.17,.022);
  for(const y of [.613,1.102])sled.rod(navy,.675,y,z,.193,.038);
  sled.rod(teal,.675,1.166,z,.091,.089);
  sled.box(steel,.353,.54,sign*half*.5,.079,.079,half);
  sled.box(copper,.177,.54,sign*half,.416,.08,.08);
  sled.box(gold,0,.319,sign*half,.079,.37,.08,true);
  sled.box(steel,0,.134,sign*half,.119,.029,.119,true);
  for(let i=0;i<7;i++)sled.box(iron,.353,.54,sign*(.13+.48*i),.101,.102,.028);
 }
 // Sector yokes are segmented along the exact 3D bend, including the
 // horizontal poles of the two vertical doglegs.
 for(const [j,[s,l]] of G.bends.slice(0,-2).entries()){
  const vertical=j>=5&&j<=8,id=j<3?'ecs':'rise',n=j===1?18:11;
  for(let i=0;i<n;i++){
   const g=frame(s+l*((i+.5)/n-.5),id);
   for(const sign of sides){
    const block=(t,w,h,c)=>g.box(c,vertical?t*sign:0,vertical?0:t*sign,0,vertical?h:w,vertical?w:h,l/n*1.024,vertical?sign<0:sign>0);
    block(.076,.34,.046,navy);block(.132,.412,.062,copper);block(.207,.455,.085,j<3?sky:iron);
   }
  }
  frame(s,id).stand(.475,.301);
 }
 for(const s of [30.48,32.23,34.41,36.76,39.91,43.83,47.23,51.7,55.66,60.7,64.18,68.37,72.27,74.57,78.57,85.56,92.78,96.21,97.112])quad(s,'rise');
 for(const [a,b]of [[29.48,37.55],[43.02,75.01],[90.78,94.02],[95.31,97.64]]){
  const g=frame(.5*(a+b),'rise');
  for(const sign of sides)g.box(steel,sign*.153,-.391,0,.059,.08,b-a);
  for(let s=a+.38;s<b;s+=1.232){
   const a=frame(s,'rise');a.ring(slate,0,.055,.04,'lip');a.ring(steel,.046,.057,.019,'lip');
  }
 }
 for(const s of [31.13,35.98,40.76,44.81,50.82,59.41,67.16,71.12,75.13,80.7,86.46,91.73,95.72,97.68]){
  const g=frame(s,'rise');g.ring(teal,0,.079,.072,'lip');g.ring(gold,-.048,.092,.012,'lip');
  g.ring(steel,.048,.092,.012,'lip');g.rod(iron,0,-.217,0,.024,.274);
 }
 // The septum blade is on the inner edge of the arriving orbit. Keep a
 // clear aperture on both sides, also for the circulating beam.
 for(let j=0;j<12;j++){
  const g=frame(G.septum+.52*((j+.5)/12-.5),'capture');
  for(const side of sides){
   g.box(copper,.013,.034*side,0,.067,.025,.045,side>0);
   g.box(navy,.014,.065*side,0,.091,.039,.045,side>0);
  }
  g.box(gold,-.014,0,0,.003,.058,.045);
  g.box(iron,.052,0,0,.013,.146,.045);
 }
 const kicker=frame(G.kicker,'capture');
 for(const side of sides){
  kicker.box(teal,0,side*.047,0,.117,.024,.38,side>0);
  kicker.box(navy,0,side*.081,0,.162,.044,.414,side>0);
  kicker.box(gold,side*.056,0,0,.012,.072,.352);
  kicker.rod(steel,side*.054,.148,0,.008,.094);
 }
 frame(G.septum,'capture').stand(.31,.163);kicker.stand(.298,.155);
 seal();
 for(const [id,a,b,r,alpha,n]of [
  ['gun',.09,.287,.014,.29],['spb',.287,.923,.016,.32],['fbu',.923,1.65,.014,.16],
  ['acc1',1.65,6.958,.011,.13],['linac',6.958,9.231,.024,.37],['linac',9.231,20.92,.012,.13],
  ['diagnose',20.92,22.04,.026,.38],['ecs',22.04,27.926,.088,.19,156],
  ['rotate',27.926,29.065,.013,.2],['rise',29.065,G.entryEnd,.037,.52,169],
  ['rise',G.entryEnd,G.rise[0][0]-.4,.043,.51,55],['rise',G.rise[0][0]-.4,G.top,.036,.41,140],
  ['rise',G.top,G.septum-.26,.032,.33,154],['capture',G.septum-.26,G.kicker,.011,.31,95]
 ])vacuum(id,a,b,r,alpha,n);
 const tracks=[],pose=new T.Matrix4();
 function batch(name,color,count=300,opacity=1,order=10){
  const m=kit.particles(count,1,color,beam);
  m.name='CLS · '+name;m.renderOrder=order;
  Object.assign(m.material,{opacity,transparent:true,depthWrite:false,depthTest:false,toneMapped:false});
  tracks.push(m);return m;
 }
 const core=batch('bunch core',blue,340,1,15),tail=batch('late electrons',teal),ahead=batch('early electrons',violet);
 const blocked=batch('blocked by grid',0xd8802b,118,.75,9);
 const fire=batch('heat',0xf47a18,128,.87),fields=batch('accelerating field',violet,420,.88,7),brake=batch('opposite field',amber,420,.92,7);
 const output=batch('SLED output',0xce6311,288,.99,13),spot=batch('screen spot',0x8fffc9,180,.93,17);
 const history=batch('path',blue,204,.46,5),ring=batch('reference orbit',teal,216,.8,5);
 const selectedSlot=batch('occupied slot',0xdf8a0e,60,.96,11);
 const timegrid=batch('RF buckets',slate,264,.51,5),phaseTags=batch('bending samples',violet,350,1,15);
 function emit(mesh,points,r){
  if(!points.length)return;
  mesh.visible=true;mesh.count=Math.min(points.length,mesh.userData.capacity);
  for(let j=0;j<mesh.count;j++){
   const radius=typeof r==='number'?r:r[j];
   pose.makeScale(radius,radius,radius).setPosition(...points[j]);mesh.setMatrixAt(j,pose);
  }
  mesh.instanceMatrix.needsUpdate=true;
 }
 function cloud(n,s,len,r,phase=0,at=L.at){
  return span(n,-1,1,(u,j)=>{
   const m=s+u*len,R=r*Math.sqrt((.23+.74151*j)%1)*Math.sqrt(1-u*u),a=j*2.4+phase;
   return shift(at(m),L.dir(m),R*Math.cos(a),R*Math.sin(a));
  });
 }
 function packet(s,k=1){
  const r=s.distance;
  emit(core,cloud(73,s.s,.0181*r*k,.0058*r*k),.004*r*k);
  emit(history,span(74,s.s-.122*r*k,s.s,L.at),span(74,.00045,.0029,u=>u*r*k));
 }
 for(const [j,c]of [teal,blue,violet].entries())guide('ecs',span(159,21.96,27.65,u=>ecsRay(u,j-1)),c,.79);
 guide('capture',span(108,-3.89,2.466,BO.at),teal,.69);
 guide('capture',span(139,G.septum-1.62,L.C,L.at),blue,.78);
 guide('rise',span(455,29.05,G.septum-.8,L.at),blue,.59);
 guide('diagnose',span(28,20.899,G.screen,L.at),teal,.45);
 function gunPulse(s){
  const hot=[],away=[];
  for(let j=0;j<108;j++){
   const a=2.4*j,r=.0087*Math.sqrt((j+.5)/108),v=(j/108+3*s.f)%1;
   const x=r*Math.cos(a),y=r*Math.sin(a);
   hot.push(pt(.0004+.0012*Math.sin(v*pi),x,y));
   if(!s.gateOpen)away.push(pt(.0008+.00639*Math.sin(v*pi),x,y));
  }
  emit(fire,hot,.00083);
  if(away.length)emit(blocked,away,.00063);
  if(s.s>0)splitPacket(s);
  const q=[];
  if(s.gate>.05)for(const side of [-1,0,1]){
   const y=side*.0171,z=.013+.062*s.gate;
   for(let j=0;j<23;j++)q.push(pt(lerp(.012,z,j/22),0,y));
   for(const k of sides)for(let j=0;j<6;j++)q.push(pt(z-.0014*j,0,y+.00091*j*k));
  }
  emit(fields,q,.00111);
 }
 function splitPacket(s){
  const drift=smooth(fraction(s.s,.048,.205)),focus=smooth(fraction(s.s,.47,.835));
  const aspect=1-.38*drift-.24*focus;
  for(const sign of sides){
   const q=[];
   for(let j=0;j<103;j++){
    const sigma=((j+.5)/103)**1.21,a=2.39996*j+(sign===1?.8:0);
    const r=.00852*aspect*Math.sqrt(1-.91*sigma)*Math.sqrt(.12+.88*((j*.7548)%1));
    q.push(pt(Math.max(.00055,s.s-sign*s.packetHalf*sigma),r*Math.cos(a),r*Math.sin(a)));
   }
   emit(sign>0?tail:core,q,.00076+.00098*drift-.00056*focus);
  }
 }
 function bunch(s){
  const gap=G.spb;
  splitPacket(s);
  const arrows={};
  for(const sign of sides){
   const q=[];
   for(let i=0;i<12;i++)q.push(pt(gap+sign*.0034*i,0,sign*.021));
   for(const k of sides)for(let j=0;j<5;j++)q.push(pt(gap+sign*(.038-.0027*j),0,sign*.021+.0018*j*k));
   arrows[sign]=q;
  }
  const active=Math.abs(s.s-gap)<s.packetHalf+.01;
  if(active)emit(s.s<gap?brake:fields,arrows[s.s<gap?-1:1],.00249);
 }
 function rf(s){
  const v=s.section,ds=(v.b-v.a)/v.n;
  const forward=[],backward=[];
  const range=Math.ceil(.48*s.distance/ds);
  for(let j=Math.max(0,Math.floor(s.phase)-range);j<Math.min(v.n,s.phase+range);j++){
   const a=v.a+(j+.5)*ds,force=drive(j,s.phase),q=force>0?forward:backward;
   for(let i=0;i<7;i++)q.push(pt(a+force*ds*(i-3)*.111,0,0));
   for(const sign of sides)for(let i=0;i<4;i++)q.push(pt(a+force*ds*(.34-i*.073),0,sign*ds*.046*i));
  }
  emit(fields,forward,.00156);emit(brake,backward,.00156);
  if(s.stage!=='fbu')packet(s,.9);
  else{
   splitPacket(s);
   const buckets=[],lit=[];
   fbuSlots(s.s).forEach((x,j)=>{
    for(let k=0;k<42;k++){
     const a=tau*k/42;
     (j===2?lit:buckets).push(pt(x,.021*Math.cos(a),.021*Math.sin(a)));
    }
   });
   emit(timegrid,buckets,.00118);emit(selectedSlot,lit,.00155);
  }
 }
 function sledPulse(s){
  const p=(x,y,z)=>around(split,x,y,z),input=[],charge=[],out=[];
  const t=s.f*5,rad=s.input.drivePhase;
  const wave=(k,phase=0)=>Math.sin(tau*(k-t)+phase);
  for(let i=0;i<95;i++){
   const a=i/94;input.push(a<.7?p(1.26,.597+.043*wave(6*a,rad),-1.38+1.38*a/.7):
    p(1.26-.59*(a-.7)/.3,.597+.043*wave(6*a,rad),0));
  }
  for(const d of sides){
   const amp=Math.sqrt(s.input.stored);
   for(let i=0;i<117;i++){
    const a=i/116,q=a*tau*5-s.f*18;
    charge.push(p(.675+.14*amp*Math.cos(q),.663+.398*a,d*.244+.14*amp*Math.sin(q)));
   }
   for(let i=0;i<138;i++){
    const a=i/137,offset=.046*Math.sqrt(s.input.power)*wave(8*a,s.input.outputPhase);
    const l=(G.acc[2].a-G.acc[1].a)/2;
    out.push(a<.09?p(.675-.322*a/.09,.59+offset,0):a<.785?p(.353,.59+offset,d*l*(a-.09)/.695):
     a<.875?p(.353*(1-(a-.785)/.09),.59+offset,d*l):p(offset,.59-.512*(a-.875)/.125,d*l));
   }
  }
  emit(fields,input,.019);emit(brake,charge,.017+.012*Math.sqrt(s.input.stored));emit(output,out,.013+.008*Math.sqrt(s.input.power));
 }
 function diagnostics(s){
  const out=cloud(90,s.s,.03,.00305).filter(p=>p[0]<L.at(G.screen)[0]||s.screen===0);
  if(!s.recorded||s.f>=.75)emit(core,out,.00298);
  if(s.recorded&&s.f<.75){
   const q=[];
   for(let j=0;j<141;j++){
    const a=2.4*j,r=.008*Math.sqrt(-Math.log((j+.86)/142)),x=r*Math.cos(a),y=r*.51*Math.sin(a);
    q.push(around(G.screen,x,y+.122*(1-s.screen),-x));
   }
   emit(spot,q,.00199*(.13+.87*s.screen));
  }
 }
 function compress(s){
  const v=G.corrector;
  for(const j of [-1,0,1]){
   const m=phaseSpace(s.s,j,0),slope=s.stage==='ecs'?.0088:.0057;
   const pos=s.s-m.t*slope;
   const a=cloud(65,pos,.012*s.distance,.0039*s.distance,j,z=>ecsRay(z,j));
   for(let i=0;i<42;i++)a.push(ecsRay(pos-.002*s.distance*i,j));
   emit(j===0?core:j>0?phaseTags:tail,a,.0036*s.distance);
  }
  if(s.stage==='rotate'){
   const pos=[],neg=[];
   for(const sign of sides){
    const m=phaseSpace(s.s,sign,0),p=s.s-.0057*m.t;
    if(p<v.a-.05||p>v.b+.05)continue;
    const q=sign>0?neg:pos;
    for(let j=0;j<17;j++)q.push(pt(p-sign*(j-8)*.0065,0,.031));
    for(const d of sides)for(let k=0;k<4;k++)q.push(pt(p-sign*(.052-.007*k),0,.031+d*.004*k));
   }
   emit(fields,pos,.00371);emit(brake,neg,.00371);
  }
 }
 function injection(s){
  packet(s,1.03);
  emit(ring,span(171,-3.68,2.22,BO.at),.00131*s.distance);
  const q=[],h=s.pulse*.079;
  if(h>.004){
   for(const z of [-.116,-.058,0,.058,.116]){
    for(let j=0;j<20;j++)q.push(around(G.kicker,h*(j/19-.5),0,z));
    for(const sign of sides)for(let j=0;j<5;j++)q.push(around(G.kicker,h*(.5-j*.06),0,z+sign*.004*j));
   }
  }
  emit(fields,q,.00457);
 }
 let chapter='';
 function update(id,f,s){
  if(chapter!==id){
   chapter=id;
   const index=stageIDs.indexOf(id);
   const alpha=area=>id==='overview'?1:index<0?area==='capture'&&['rampBR','clock'].includes(id)?1:area==='capture'&&id==='lattice'?.54:.105:
    Math.abs(index-stageIDs.indexOf(area))<2||id==='capture'&&area==='rise'?1:.17;
   for(const obj of hardware){
    const {mesh,lid}=obj,m=mesh.material,opacity=alpha(obj.id),transparent=opacity<1;
    mesh.visible=!(lid&&index>=0&&opacity===1);
    if(m.transparent!==transparent)m.needsUpdate=true;
    Object.assign(m,{opacity,transparent,depthWrite:!transparent});
   }
   for(const t of tubes)t.mesh.material.opacity=t.alpha*alpha(t.id);
   for(const g of guides)g.obj.visible=g.ids.includes(id);
   foil.visible=id==='diagnose'||id==='overview';
  }
  foil.position.y=-G.depth+.122*(1-(s?.screen||0));
  beam.visible=!!s;
  if(!s)return;
  for(const m of tracks)m.visible=false;
  if(id==='gun')gunPulse(s);
  else if(id==='spb')bunch(s);
  else if(id==='fbu'||id==='acc1'||id==='linac')rf(s);
  else if(id==='sled')sledPulse(s);
  else if(id==='diagnose')diagnostics(s);
  else if(id==='ecs'||id==='rotate')compress(s);
  else if(id==='rise')packet(s,1.31);
  else if(id==='capture')injection(s);
 }
 const tag=(en,zh,s,id,ids)=>mark(en,zh,L.at(s),id,ids||id);
 tag('Linac · 152 MeV','直线 · 152 MeV',11.92,'linac','overview');
 tag('ECS','能量压缩',24.53,'ecs','overview');
 tag('LTB · +6.582 m','输运 · +6.582 m',81.96,'rise','overview');
 tag('Grid','栅极',.008,'gun');tag('90 kV','90 kV',.084,'gun');
 tag('SPB · 500 MHz','预聚束 · 500 MHz',G.spb,'spb');
 tag('PBU · RF off','PBU · 射频关闭',G.pbu,'spb');
 tag('FBU · 14','末聚束器 · 14',1.103,'fbu');tag('WCM','壁流监视器',1.483,'fbu');
 tag('ACC1', '加速管 1',2.016,'acc1');tag('FCT', '快速电流互感器',7.088,'acc1');
 mark('SLED','SLED 储能腔',pt(split,.675,1.156),'sled');
 mark('Phase shifter','移相器',around(split,1.26,.682,-.716),'sled');
 tag('Q × 3','三联四极铁',8.107,'linac');
 for(const j of [1,2])tag('ACC'+(j+1),'加速管 '+(j+1),G.acc[j].a,'linac','sled linac');
 for(const [x,en,zh]of [[21.014,'ICT','积分电流互感器'],[21.369,'BPM','束位监视器'],[G.screen,'Screen','荧光屏']])tag(en,zh,x,'diagnose');
 for(let i=0;i<3;i++)tag('B'+(i+1),'弯铁 '+(i+1),G.ecs[i][0],'ecs');
 tag('ECS · RF','能量压缩腔',28.556,'rotate');
 tag('−6.582 m','地下 6.582 m',65.91,'rise');
 tag('Δy₁', '第一次抬升',79.3,'rise');tag('Δy₂','第二次抬升',85.9,'rise');
 tag('Septum','注入切割磁铁',G.septum,'capture');tag('Fast kicker','快踢磁铁',G.kicker,'capture');
 return {root,beam,update};
}
