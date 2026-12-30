import {BO} from './diamond-track.js';
import {add,mul,lerp,fraction,smooth} from './diamond-time.js';
import {injectorLine as L,geometry as G,point as pt,side,force,disperse,accepts,envelope,transport,offsetAt} from './diamond-injector.js';
const pi=Math.PI,tau=2*pi,sides=[-1,1];
const ink=0x173750,iron=0x295072,slate=0x547590,steel=0xa4bacd,ice=0xe7eef6,ceramic=0xe5dbc3,cyan=0x167f92,
 gold=0xe6a958,copper=0xbc682d,blue=0x106bcc,teal=0x008577,violet=0x813cca,amber=0xd16b12;
const span=(n,a,b,fn)=>Array.from({length:n},(_,i)=>fn(lerp(a,b,i/(n-1)),i));
const ids=['gun','subharmonic','satellites','buncher','first','triplet','second','dispersionLTB','slitLTB','match','capture'];
export function buildInjector(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),beam=new T.Group();
 root.name='Diamond · thermionic injector and LTB';beam.name='Diamond · injector particles';
 kit.equipment.add(root);kit.beam.add(beam);
 const v=a=>new T.Vector3(...a),parts=new Map(),hardware=[],tubes=[],guides=[];
 const half=new T.CylinderGeometry(1,1,1,20,1,true,-pi/2,pi).rotateX(pi/2);
 const shapes={plate:new T.BoxGeometry(1,1,1),rod:new T.CylinderGeometry(1,1,1,14),
  barrel:new T.CylinderGeometry(1,1,1,20).rotateX(pi/2),half,
  face:new T.RingGeometry(.38,1,20,1,pi,pi),lip:new T.RingGeometry(.65,1,20,1,pi,pi)};
 const piece=new T.Object3D();
 function frame(s,id,p=L.at(s),d=L.dir(s)){
  const pose=new T.Matrix4().makeBasis(v(side(d)),v([0,1,0]),v(d));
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
   box(ink,0,-h-.285,0,w+.05,.06,.31);
  }
  return {box,ring,rod,body,stand};
 }
 function seal(){
  for(const [key,{items,id,shape,lid}]of parts){
   const mat=new T.MeshStandardMaterial({roughness:.42,metalness:.24,side:['half','face','lip'].includes(shape)?T.DoubleSide:T.FrontSide});
   const mesh=new T.InstancedMesh(shapes[shape],mat,items.length);mesh.name='Diamond · '+key;mesh.userData.chapter=id;
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c));});
   root.add(mesh);hardware.push({id,mesh,lid});
  }
  parts.clear();
 }

 function pipe(id,points,r,alpha=.34){
  const m=kit.pipe(points,r,steel,root);m.userData.chapter=id;m.name='Diamond · '+id+' pipe';
  Object.assign(m.material,{transparent:true,opacity:alpha,depthWrite:false});tubes.push({id,m,alpha});
 }
 function guide(stage,points,c,alpha=.6){
  const line=kit.line(points,c,beam,alpha);
  Object.assign(line.material,{depthTest:false,depthWrite:false});
  line.renderOrder=3;guides.push({line,stages:stage.split(' ')});
 }
 // EIMAC triode. The electric field changes with the cathode-grid
 // voltage. The grid itself remains in place throughout the pulse.
 const gun=frame(0,'gun');
 gun.body(ink,0,0,-.119,.054,.024);gun.body(ceramic,0,0,-.066,.032,.09);
 for(let i=0;i<8;i++)gun.body(ice,0,0,-.103+.011*i,.046,.0045);
 gun.body(slate,0,0,-.019,.032,.011);gun.body(copper,0,0,-.0075,.016,.012);
 gun.body(0xf57822,0,0,-.001,.011,.002);
 for(let i=0;i<6;i++){
  gun.ring(gold,-.003+i*.0014,.019+i*.003,.0015,'lip');
  gun.ring(i===3?gold:steel,.082+.002*i,.019+.004*Math.abs(i-3),.0022,'lip');
 }
 gun.ring(iron,.007,.015,.0014,'lip');
 for(let i=0;i<10;i++)gun.rod(ink,(i-4.5)*.0022,0,.007,.00018,.0205);
 gun.ring(steel,.044,.038,.073,null);
 for(const q of sides)gun.body(steel,q*.046,-.024,.039,.004,.117);
 gun.stand(.136,.055);
 // One gun solenoid, then a channel of 30 coils surrounding the bunchers
 // and the low-energy end of AS1, separately peeled away in the tour.
 for(const [j,s] of G.solenoids.entries()){
  const g=frame(s,!j?'gun':s<.812?'subharmonic':s<1.983?'buncher':'first');
  const r=!j?.069:Math.abs(s-G.shpb)<.156?.126:.102,w=!j?.04:.053;
  g.ring(cyan,0,r,w,'lip');
  for(const i of sides)g.ring(ink,i*w*.48,r+.003,.006,'lip');
  for(let i=-2;i<=2;i++)g.ring(i%2?gold:copper,w*.163*i,r+.003,.004,null);
  g.box(iron,0,-r-.014,0,r*1.02,.02,w*.83);
 }
 const sh=frame(G.shpb,'subharmonic');
 sh.ring(copper,0,.080,.124);
 for(const h of sides){
  sh.ring(gold,.057*h,.084,.009);sh.ring(copper,.036*h,.041,.03,'lip');
  sh.ring(steel,.024*h,.028,.009,'lip');
 }
 sh.rod(copper,.054,-.076,0,.011,.099);sh.rod(ink,.054,-.123,0,.026,.018);
 function structure(id,v){
  const ds=(v.b-v.a)/v.n,mid=frame((v.a+v.b)/2,id);
  for(let j=0;j<v.n;j++){
   const g=frame(v.a+(j+.5)*ds,id),r=v===G.pbu?.047:.057;
   g.ring(j%6?copper:gold,0,r,ds*.94,null);
   g.ring(gold,-.451*ds,r+.0014,.0025);
   g.ring(copper,-.35*ds,.027,.0038);
  }
  for(const s of [v.a,v.b]){
   const g=frame(s,id),sign=s===v.a?-1:1;
   g.ring(steel,sign*.009,.061,.008);
   g.ring(gold,sign*.001,.071,.011);
  }
  for(const j of sides)mid.body(copper,j*.044,-.047,0,.005,v.b-v.a);
 }
 structure('buncher',G.pbu);structure('buncher',G.fbu);
 G.acc.forEach((a,j)=>structure(j?'second':'first',a));
 // Matching triplet and four LTB doublets. Colour bands on alternate
 // coils distinguish the quadrupole polarities even in the section view.
 function quad(s,id,pol,r=.174,len=.248){
  const g=frame(s,id);
  for(let j=0;j<4;j++){
   const a=(j+.5)*pi/2,upper=Math.cos(a)>0;
   const bar=(c,t,w,h,d)=>g.box(c,-r*t*Math.sin(a),r*t*Math.cos(a),0,r*w,r*h,len*d,upper,a);
   bar(ink,.965,1.73,.15,1);bar(slate,.67,.25,.58,.95);
   bar(copper,.655,.68,.269,.84);bar(pol===(j%2)?teal:violet,.633,.7,.112,.87);
   bar(gold,.479,.49,.093,.87);bar(steel,.371,.391,.104,.88);
  }
  g.stand(r*2.37,r*1.55);
 }
 G.triplet.forEach((s,i)=>quad(s,'triplet',i%2,.184,.269));
 for(const pair of [[15.472,15.99],[18.152,18.712],[26.84,27.69],[34.9,35.765]])
  pair.forEach((s,i)=>quad(s,s<19?'dispersionLTB':'match',i,.168,.226));
 // Two klystrons. K1 distributes S band to both bunching units and AS1.
 // All waveguides meet actual input couplers on the far side of the cut.
 function source(id,s,arms){
  const g=frame(s,id),x=.798;
  g.box(iron,x,.037,0,.34,.587,.384);
  g.rod(steel,x,.56,0,.088,.472);
  for(let i=0;i<8;i++)g.rod(i%2?gold:copper,x,.377+.047*i,0,.121,.023);
  g.rod(ink,x,.799,0,.149,.072);g.rod(cyan,x,.873,0,.095,.081);
  g.box(steel,.639,.467,0,.303,.077,.082);
  const lo=Math.min(s,...arms),hi=Math.max(s,...arms);
  g.box(iron,.495,.467,(hi+lo)/2-s,.083,.076,hi-lo+.06);
  for(const z of arms){
   const a=frame(z,id);
   a.box(copper,.495,.293,0,.071,.394,.068);
   a.box(steel,.495,.475,0,.101,.109,.086);
   a.box(gold,.303,.112,0,.45,.078,.067);
   a.box(ceramic,.251,.112,0,.041,.091,.087);
   a.box(copper,.078,.07,0,.065,.106,.056);
  }
 }
 source('first',3.14,[1.041,1.239,2.146]);source('second',11.18,[9.846]);
 for(const [a,b,id]of [[.19,2.02,'buncher'],[2.023,7.3,'first'],[9.799,15,'second']]){
  const g=frame((a+b)/2,id);
  g.box(iron,0,-.198,0,.292,.052,b-a);
  for(const q of sides)g.box(slate,q*.111,-.242,0,.042,.045,b-a);
  const n=Math.ceil((b-a)/1.6);
  for(let j=0;j<n;j++)frame(lerp(a,b,(j+.5)/n),id).stand(.305,.281);
 }
 const monitors=[[.183,'gun','WCM'],[.702,'subharmonic','YAG'],[1.978,'buncher','YAG'],[7.495,'triplet','OTR'],
  [9.58,'triplet','gate'],[15.106,'second','BPM'],[15.24,'second','WCM'],[16.252,'dispersionLTB','BPM'],
  [16.448,'dispersionLTB','ICT'],[16.69,'dispersionLTB','OTR'],[19.153,'dispersionLTB','BPM'],
  [G.otr,'slitLTB','OTR'],[21.3,'slitLTB','YAG'],[24.36,'match','BPM'],[31.6,'match','BPM'],
  [33.443,'match','ICT'],[37.55,'match','BPM'],[39.26,'match','OTR']];
 for(const [s,id,type]of monitors){
  const g=frame(s,id),r=s<2?.046:.085,l=s<2?.021:.068;
  g.ring(type==='ICT'?gold:type==='WCM'?amber:type==='BPM'?teal:steel,0,r,l,'lip');
  for(const h of sides)g.ring(slate,h*l*.56,r+.003,.006,'lip');
  if(type==='BPM')for(const q of sides){
   g.box(gold,q*r*.82,0,0,.23*r,.38*r,l*.64);
   g.box(gold,0,q*r*.82,0,.38*r,.23*r,l*.64,q>0);
  }
  if(type==='OTR'||type==='YAG'||type==='gate'){
   // Screen is retracted for transport. The thin, visible plate near
   // OTR3 sits above the pipe on its actuator, never in the beam.
   g.rod(slate,0,1.66*r,0,.142*r,1.51*r);
   g.box(ink,0,2.52*r,0,1.05*r,.56*r,1.38*r);g.box(teal,0,2.85*r,0,.76*r,.32*r,.86*r);
   g.box(steel,0,1.47*r,0,.9*r,.61*r,.045*r);
  }
  if(s>2)g.stand(.256,.176);
 }
 // D1 and D2 include unpowered straight branches ending at FC3 and FC4.
 for(const [j,[s,l]]of G.bends.slice(0,2).entries()){
  const id=j?'match':'dispersionLTB';
  for(let i=0;i<12;i++){
   const g=frame(s+l*((i+.5)/12-.5),id);
   for(const h of sides)for(const [y,c,w,t]of [[.075,steel,.359,.045],[.134,copper,.423,.07],[.214,iron,.475,.095]]){
    g.box(c,0,h*y,0,w,t,l/12*1.017,h>0);
   }
  }
  frame(s,id).stand(.486,.309);
  const p=L.at(s-l/2),d=L.dir(s-l/2),end=j?4.32:2.79;
  const direct=z=>add(p,mul(d,z));
  pipe(id,[p,direct(end)],.029,.39);
  const stub=frame(0,id,direct(end),d);
  for(const q of [-.29,-.186])stub.ring(steel,q,.056,.027,'lip');
  stub.body(iron,0,0,.121,.103,.242);
  for(let i=0;i<6;i++)stub.body(slate,0,0,.031+i*.038,.116,.018);
  stub.body(steel,0,0,.256,.093,.041);stub.stand(.239,.174);
 }
 const jaw=frame(G.slit,'slitLTB'),gap=.04*disperse(G.slit,.3).mm;
 for(const h of sides){
  jaw.box(slate,h*(gap+.082),0,0,.129,.102,.115);
  jaw.box(gold,h*(gap+.009),0,0,.018,.083,.044);
  jaw.box(ink,h*(gap+.188),0,0,.084,.127,.138);
  jaw.box(steel,h*(gap+.26),0,0,.071,.043,.052);
  for(let j=0;j<4;j++)jaw.box(slate,h*(gap+.26+.019*j),0,0,.009,.072,.077);
 }
 jaw.stand(.565,.134);
 for(const [a,b]of [[22.62,26.48],[28.18,34.57],[36.09,39.81]]){
  const g=frame((a+b)/2,'match');
  for(const h of sides)g.box(slate,.114*h,-.375,0,.049,.05,b-a);
  for(let s=a+.27;s<b;s+=1.124){
   const g=frame(s,'match');g.ring(steel,0,.056,.043,'lip');g.ring(slate,.034,.054,.014,'lip');
  }
 }
 // The thin divider on the inner side of BIS separates incoming charge
 // from the empty booster orbit. The two paths share a chamber near BIK.
 for(let i=0;i<12;i++){
  const g=frame(41.5+.3*((i+.5)/12-.5),'capture');
  for(const h of sides){
   g.box(copper,.013,.035*h,0,.079,.023,.0255,h>0);
   g.box(ink,.013,.071*h,0,.107,.049,.0255,h>0);
  }
  g.box(gold,-.022,0,0,.003,.063,.0255);g.box(slate,.062,0,0,.017,.138,.0255);
 }
 frame(41.5,'capture').stand(.174,.125);
 const kicker=frame(G.K-.15,'capture',BO.at(1.85),BO.dir(0));
 for(const h of sides){
  kicker.box(teal,0,.043*h,0,.12,.028,.3,h>0);
  kicker.box(ink,0,.075*h,0,.142,.037,.325,h>0);
  kicker.box(gold,h*.059,0,0,.013,.081,.292);
  kicker.rod(steel,h*.05,-.147,0,.011,.116);
 }
 kicker.ring(steel,0,.115,.351,'lip');
 kicker.box(iron,0,-.265,0,.197,.109,.271);
 kicker.stand(.272,.362);
 seal();
 for(const [id,a,b,r,alpha,n=4]of [['gun',.092,.208,.013,.24],['subharmonic',.208,.971,.017,.24],['buncher',.971,2.063,.014,.2],
  ['first',2.063,7.336,.012,.125],['triplet',7.336,9.761,.036,.30],['second',9.761,15.027,.012,.14],
  ['dispersionLTB',15.027,16.94,.032,.39],['dispersionLTB',16.94,19.431,.054,.248,53],['slitLTB',19.431,21.58,.068,.198],
  ['match',21.58,23.2,.047,.28,36],['match',23.2,40.56,.036,.42],['capture',40.56,41.34,.024,.37],
  ['capture',41.34,43.903,.019,.34,56]]){
  pipe(id,span(n,a,b,L.at),r,alpha);
 }
 // A single racetrack-section vessel encloses both paths, then narrows
 // to the same 38 mm display radius as the adjacent booster pipe.
 {
  const vertices=[],faces=[],v=side(BO.dir(0));
  for(let i=0;i<=47;i++){
   const s=i*.05,dx=Math.max(0,offsetAt(43.9+s));
   for(let j=0;j<16;j++){
    const angle=tau*j/16;
    const p=add(BO.at(s),mul(v,.038*Math.cos(angle)+(Math.cos(angle)>0?dx:0)));
    vertices.push(p[0],.038*Math.sin(angle),p[2]);
    const a=i*16+j,b=i*16+(j+1)%16;
    if(i)faces.push(a-16,b-16,a,b-16,b,a);
   }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(faces);geometry.computeVertexNormals();
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color:steel,transparent:true,opacity:.27,side:T.DoubleSide,depthWrite:false}));
  m.name='Diamond · common injection chamber';m.userData.chapter='capture';root.add(m);
  tubes.push({id:'capture',m,alpha:.27});
 }
 const tracks=[],pose=new T.Matrix4();
 function batch(name,color,count=300,opacity=1,order=10){
  const m=kit.particles(count,1,color,beam);
  m.name='Diamond · '+name;m.renderOrder=order;
  Object.assign(m.material,{opacity,transparent:true,depthWrite:false,depthTest:false,toneMapped:false});
  tracks.push(m);return m;
 }

 const core=batch('core',blue,432,1,14),fast=batch('fast',violet),slow=batch('slow',teal);
 const satellites=batch('satellites',amber),impact=batch('impact',0xff8c10),hot=batch('hot',0xff9d27,144,.95);
 const forward=batch('forward',violet,625,.87,7),back=batch('backward',amber,625,.89,7);
 const rings=batch('timing',slate,336,.73,6),path=batch('path',blue,260,.57,6);
 const traceX=batch('horizontal',violet,330,.83,5),traceY=batch('vertical',teal,330,.85,5);
 function emit(mesh,points,r){
  if(!points.length)return;
  mesh.visible=true;mesh.count=Math.min(points.length,mesh.userData.capacity);
  for(let j=0;j<mesh.count;j++){
   const radius=typeof r==='number'?r:r[j];
   pose.makeScale(radius,radius,radius).setPosition(...points[j]);mesh.setMatrixAt(j,pose);
  }
  mesh.instanceMatrix.needsUpdate=true;
 }

 const ease=(x,a,b)=>smooth(fraction(x,a,b));
 function cloud(n,z,len,w,h=w,fn=L.at){
  return span(n,-1,1,(t,j)=>{
   const s=z+len*t,v=side(L.dir(s)),angle=j*2.4,r=Math.sqrt((j*.6313+.027)%1)*Math.sqrt(1-t*t);
   return add(add(fn(s),mul(v,w*r*Math.cos(angle))),[0,h*r*Math.sin(angle),0]);
  });
 }
 function packet(s,scale=1){
  const r=scale*s.distance;
  emit(core,cloud(95,s.s,r*.020,r*.0053),r*.00405);
  emit(path,span(82,s.s-r*.128,s.s,L.at),span(82,.00056,.0034,x=>x*r));
 }
 function emitGun(s){
  const pool=[],charge=[],reflected=[];
  for(let j=0;j<124;j++){
   const a=j*2.4,r=.00965*Math.sqrt((j+.01)/124),x=r*Math.cos(a),y=r*Math.sin(a),t=(j*.253+4.7*s.f)%1;
   pool.push(pt(.00041+.001*Math.sin(t*pi),x,y));
   if(s.gate<.5)reflected.push(pt(.00065+.0056*Math.sin(t*pi),x,y));
   if(s.s>.0001){
    const z=Math.max(.00052,s.s-(j/124)**1.38*(.006+.048*ease(s.s,.009,.092)));
    const k=1-.44*ease(z,.015,.124);
    charge.push(pt(z,x*k,y*k));
   }
  }
  emit(hot,pool,.00081);emit(slow,reflected,.00061);emit(core,charge,s.distance*.0049);
  if(s.gate>.05){
   const arrows=[];
   for(const y of [-.016,0,.016]){
    const end=.016+.061*s.gate;
    for(let j=0;j<30;j++)arrows.push(pt(lerp(.01,end,j/29),0,y));
    for(const q of sides)for(let j=0;j<8;j++)arrows.push(pt(end-j*.0013,0,y+j*q*.00082));
   }
   emit(forward,arrows,.00114);
  }
 }
 function velocity(s){
  for(const q of sides){
   const z=s.s-q*.051*s.width/1000;
   emit(q===1?slow:core,cloud(95,z,.052*s.width/1000,.0103,.0093),.00246);
  }
  const sign=s.s<G.shpb?-1:1;
  const k=1-ease(Math.abs(s.s-G.shpb),.069,.127),arrows=[];
  if(k>.06){
   for(const y of [-.027,.027]){
    for(let j=0;j<24;j++)arrows.push(pt(G.shpb+sign*.004*k*(j-12),0,y));
    for(const q of sides)for(let j=0;j<6;j++)arrows.push(pt(G.shpb+sign*(.045-.003*j)*k,0,y+q*j*.0025));
   }
   emit(sign>0?forward:back,arrows,.00249);
  }
 }
 function timing(s){
  const marks=[],extra=[];
  for(let j=-3;j<=3;j++){
   const z=s.s+j*.084;
   for(let i=0;i<38;i++)marks.push(pt(z,.025*Math.cos(tau*i/38),.025*Math.sin(tau*i/38)));
   if(!j||s.mode>=.986)continue;
   const weight=(1-s.mode)*[0,1,.63,.28][Math.abs(j)];
   extra.push(...cloud(Math.ceil(66*weight),z,.009*weight,.009*weight));
  }
  emit(rings,marks,.00121);
  emit(satellites,extra,.003*(1-s.mode)**.5);
  emit(core,cloud(88,s.s,.0135,.0072+.005*s.mode),.00255+.00121*s.mode);
 }
 function rf(s){
  const v=s.section,ds=(v.b-v.a)/v.n,pos=[],neg=[];
  const range=Math.min(32,Math.ceil(.48*s.distance/ds));
  for(let i=Math.max(0,Math.floor(s.phase)-range);i<Math.min(v.n,s.phase+range);i++){
   const z=v.a+(i+.5)*ds,amp=force(v,i,s.phase),q=amp>0?pos:neg;
   for(let j=0;j<11;j++)q.push(pt(z+amp*ds*(j-5)*.068,0,.018));
   for(const h of sides)for(let j=1;j<4;j++)q.push(pt(z+amp*ds*(.34-j*.077),0,.018+h*ds*.058*j));
  }
  emit(forward,pos,.001535);emit(back,neg,.001535);
  if(s.stage==='buncher'){
   const w=.002+.021*s.width/182;
   for(const h of sides)emit(h===1?core:slow,cloud(67,s.s+w*h*.51,w*.51,.00525),.00197);
  }else packet(s,.953);
 }
 function triplet(s){
  const raysX=[],raysY=[],bunch=[];
  for(const q of sides)for(let j=0;j<146;j++){
   const z=lerp(7.3,9.8,j/145);
   raysX.push(pt(z,q*.066*envelope(z,1),0));raysY.push(pt(z,0,q*.066*envelope(z,-1)));
  }
  for(let j=0;j<201;j++){
   const a=2.4*j,b=3.71*j,r=Math.sqrt(j/201);
   const x=transport(s.s,1,.94*r*Math.cos(a),.32*r*Math.sin(a))[0];
   const y=transport(s.s,-1,.68*r*Math.cos(b),.29*r*Math.sin(b))[0];
   bunch.push(pt(s.s+.017*Math.sin(j*.994),.055*x,.055*y));
  }
  emit(traceX,raysX,.0041);emit(traceY,raysY,.0041);emit(core,bunch,.00501);
 }
 for(const delta of [-.6,0,.6]){
  const last=accepts(delta)?21.52:G.slit;
  guide('dispersionLTB slitLTB',span(140,15.002,last,s=>disperse(s,delta).p),delta<0?teal:delta===0?blue:violet,.78);
 }
 function dispersion(s){
  const hit=[];
  for(const delta of [-.6,0,.6]){
   if(!accepts(delta)&&s.s>=G.slit){
    if(s.s<G.slit+.36){
     const p=disperse(G.slit,delta).p,t=ease(s.s,G.slit,G.slit+.36),r=.008+.026*t;
     for(let i=0;i<57;i++)hit.push(add(p,[r*Math.sin(2.4*i),r*Math.cos(2.4*i),r*.8*Math.sin(7.49*i)]));
    }
    continue;
   }
   const r=s.distance;
   const z=u=>disperse(accepts(delta)?u:Math.min(G.slit,u),delta).p;
   const bunch=cloud(65,s.s,.017*r,.004*r,.004*r,z);
   bunch.push(...span(63,s.s-.088*r,s.s,z));
   emit(delta<0?slow:delta===0?core:fast,bunch,.00376*r);
  }
  emit(impact,hit,.00513*(1-ease(s.s,G.slit,G.slit+.375)));
 }
 guide('match',span(254,21.49,41.5,L.at),blue,.68);
 guide('capture',span(190,-4.41,2.63,BO.at),teal,.82);
 guide('capture',span(179,40.595,L.C,L.at),blue,.77);
 function capture(s){
  packet(s,.88);const q=[];
  for(let j=0;j<208;j++)q.push(BO.at(lerp(-3.67,2.54,j/207)));
  emit(rings,q,.00162*s.distance);
  if(s.pulse<.04)return;
  const arrows=[];
  for(const y of [-.118,-.059,0,.059,.118]){
   const z=G.K-.15+y;
   for(let i=0;i<21;i++)arrows.push(pt(z,.004*s.pulse*(i-10),0));
   for(const h of sides)for(let i=0;i<6;i++)arrows.push(pt(z+h*.0035*i,s.pulse*(.04-.0048*i),0));
  }
  emit(forward,arrows,.00447*s.pulse);
 }
 let active='';
 function update(id,f,s){
  if(id!==active){
   active=id;
   const index=ids.indexOf(id);
   function alpha(area){
    if(id==='overview')return 1;
    if(index<0)return area==='capture'&&id==='ramp'?1:area==='capture'&&id==='fodo'?.66:.099;
    return Math.abs(index-ids.indexOf(area))<=1?1:.126;
   }
   for(const {mesh,id:area,lid}of hardware){
    const opacity=alpha(area),transparent=opacity<1;
    mesh.visible=!(lid&&index>=0&&!transparent);
    if(mesh.material.transparent!==transparent)mesh.material.needsUpdate=true;
    Object.assign(mesh.material,{opacity,transparent,depthWrite:!transparent});
   }
   for(const t of tubes)t.m.material.opacity=t.alpha*alpha(t.id);
   for(const {line,stages}of guides)line.visible=stages.includes(id);
  }
  beam.visible=!!s;if(!s)return;
  for(const t of tracks)t.visible=false;
  if(id==='gun')emitGun(s);
  else if(id==='subharmonic')velocity(s);
  else if(id==='satellites')timing(s);
  else if(id==='triplet')triplet(s);
  else if(id==='dispersionLTB'||id==='slitLTB')dispersion(s);
  else if(id==='capture')capture(s);
  else if(s.section)rf(s);
  else packet(s,1.13);
 }
 const label=(en,zh,s,id,stages=id)=>mark(en,zh,L.at(s),id,stages);
 label('Linac · 100 MeV','直线 · 100 MeV',6.7,'gun','overview');
 label('LTB · 30.9 m','输运线 · 30.9 m',30,'match','overview');
 label('Grid','栅极',.007,'gun');label('Anode','阳极',.087,'gun');
 label('SHPB · 500 MHz','预聚束腔 · 500 MHz',G.shpb,'subharmonic');label('Drift','漂移区',.696,'subharmonic');
 label('S band','S 波段',1.045,'satellites');label('PBU · 4','初聚束 · 4 格',1.048,'buncher');label('FBU · 16','末聚束 · 16 格',1.518,'buncher');
 label('AS1 · 3 GHz','加速管 1 · 3 GHz',2.29,'first');
 for(const [j,z]of G.triplet.entries())label(['QF','QD','QF'][j],['水平聚焦','垂直聚焦','水平聚焦'][j],z,'triplet');
 label('AS2','加速管 2',11.6,'second');label('WCM2','壁流监视器 2',15.24,'second');
 label('ICT1','电荷互感器 1',16.448,'dispersionLTB');label('D1','弯铁 1',17.25,'dispersionLTB');
 label('Momentum slit','动量狭缝',G.slit,'slitLTB');label('OTR3 · out','OTR3 · 已撤出',G.otr,'slitLTB');
 label('D2','弯铁 2',22,'match');label('Q × 2','双联四极铁',27.28,'match');label('BPM','束位监视器',37.55,'match');
 label('BIS','注入切割磁铁',41.5,'capture');label('BIK','快踢磁铁',G.K-.15,'capture');
 return {root,beam,update};
}
