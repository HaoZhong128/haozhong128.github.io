import {lerp,fraction,smooth,clamp} from './fermi-time.js';
import {injectorLine as L,geometry as G,ids,particle,offset,field,envelope,gain,storedField,wiggle} from './fermi-injector.js';
const pi=Math.PI,tau=2*pi,sides=[-1,1];
const ink=0x173750,iron=0x295072,slate=0x547590,steel=0xa4bacd,ice=0xe7eef6,ceramic=0xe5dbc3,cyan=0x167f92,
 gold=0xe6a958,copper=0xbc682d,blue=0x106bcc,teal=0x008577,amber=0xd16b12;
const span=(n,a,b,fn)=>Array.from({length:n},(_,i)=>fn(lerp(a,b,i/(n-1)),i));
export function buildInjector(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),beam=new T.Group();
 root.name='FERMI · photoemission, compression and RF';beam.name='FERMI · injector particles';
 kit.equipment.add(root);kit.beam.add(beam);
 const v=a=>new T.Vector3(...a),parts=new Map(),hardware=[],tubes=[],guides=[];
 const half=new T.CylinderGeometry(1,1,1,20,1,true,-pi/2,pi).rotateX(pi/2);
 const shapes={plate:new T.BoxGeometry(1,1,1),rod:new T.CylinderGeometry(1,1,1,14),
  barrel:new T.CylinderGeometry(1,1,1,20).rotateX(pi/2),half,
  face:new T.RingGeometry(.38,1,20,1,pi,pi),lip:new T.RingGeometry(.65,1,20,1,pi,pi)};
 const piece=new T.Object3D();
 function frame(s,id,p=L.at(s),d=L.dir(s)){
  const pose=new T.Matrix4().makeBasis(v([d[2],0,-d[0]]),v([0,1,0]),v(d));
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
  return {box,ring,rod,body,stand,item};
 }
 function seal(){
  for(const [key,{items,id,shape,lid}]of parts){
   const mat=new T.MeshStandardMaterial({roughness:.42,metalness:.24,side:['half','face','lip'].includes(shape)?T.DoubleSide:T.FrontSide});
   const mesh=new T.InstancedMesh(shapes[shape],mat,items.length);mesh.name='FERMI · '+key;mesh.userData.chapter=id;
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c));});
   root.add(mesh);hardware.push({id,mesh,lid});
  }
  parts.clear();
 }

 function pipe(id,points,r,alpha=.34){
  const m=kit.pipe(points,r,steel,root);m.userData.chapter=id;m.name='FERMI · '+id+' pipe';
  Object.assign(m.material,{transparent:true,opacity:alpha,depthWrite:false});tubes.push({id,m,alpha});
 }
 function guide(stage,points,c,alpha=.6){
  const line=kit.line(points,c,beam,alpha);
  Object.assign(line.material,{depthTest:false,depthWrite:false});
  line.renderOrder=3;guides.push({line,stages:stage.split(' ')});
 }

 const LH=G.heater;
 const c=frame(0,'cathode');
 c.body(ink,0,0,-.047,.033,.042);c.body(steel,0,0,-.021,.049,.011);
 c.body(gold,0,0,-.012,.045,.006);c.body(copper,0,0,-.005,.037,.01);
 c.body(0xeb9448,0,0,-.00051,.011,.00102);
 for(let i=0;i<10;i++)c.body(iron,.043*Math.cos(tau*i/10),.043*Math.sin(tau*i/10),-.013,.0027,.009);
 const g=frame(.04,'gun');
 for(const [z,w]of [[-.025,.029],[.015,.049]]){
  g.ring(copper,z,.043,w,'lip');
  for(const j of sides)g.ring(gold,z+j*(w*.5-.003),.045,.002,'lip');
  g.ring(copper,z,.045,.009,null);
 }
 g.ring(steel,.044,.036,.005);g.ring(iron,.049,.024,.005);
 g.box(0xd08235,.066,-.012,.016,.049,.027,.034);g.box(steel,.087,-.015,.016,.005,.038,.045);
 g.stand(.115,.062);
 // Compensation coil packs and a coaxial laser injection port.
 function solenoid(s,w,r,id,n){
  const a=frame(s,id);
  for(let i=0;i<n;i++){
   const z=w*((i+.5)/n-.5);
   a.ring(copper,z,r*.96,w/n*.81,'lip');a.ring(gold,z,r,.0016,null);
  }
  for(const sign of sides){
   a.ring(ink,sign*w/2,r*1.108,.012,'lip');
   a.box(cyan,sign*r,-r*.36,0,r*.13,r*.38,w);
  }
  a.box(iron,0,-r*1.16,0,2*r,.018,w+.016);
 }
 solenoid(.328,.212,.086,'solenoid',11);
 solenoid(-.034,.032,.066,'gun',3);
 const cross=frame(.86,'solenoid');
 cross.ring(steel,0,.058,.15,'lip');
 for(const j of sides){
  cross.body(iron,j*.068,-.012,0,.016,.011);
  cross.box(slate,j*.094,-.024,0,.086,.038,.075);
  cross.box(steel,j*.132,-.024,0,.009,.06,.092);
 }
 for(let i=0;i<2;i++){
  const s=i?.612:.138,a=frame(s,'gun');
  a.ring(cyan,0,.042,.058,'lip');a.ring(iron,-.026,.045,.01,'lip');a.ring(0xacbdc7,.026,.045,.01,'lip');
 }
 const spherics=[];
 function powerUnit(q){
  const early=q.mode==='BTW',x=early?q.b-.17:q.a+.135;
  const a=frame(x,q.id),hc=q.id==='k15';
  a.box(steel,.14,-.036,0,.151,.063,.106);
  a.box(ink,.15,-.036,0,.018,.089,.144);
  a.box(copper,.262,-.036,0,.126,.062,.103);
  a.box(iron,.338,-.036,0,.026,.1,.149);
  if(!early&&!hc)return;
  if(hc&&q===G.acc.at(-1))return;
  const z=hc?0:-.071;
  if(hc){
   // One spherical pulse compressor and a power split to the two HG sections.
   const b=frame(x,q.id);
   for(let j=-14;j<=14;j++){
    const h=j/15,r=.192*Math.sqrt(1-h*h);
    b.item('rod',j===0?gold:copper,.532,h*.192-.036,0,r,.0136,r);
   }
   b.rod(steel,.532,-.036,0,.198,.024);
   b.rod(iron,.532,.162,0,.048,.041);b.rod(gold,.532,.195,0,.065,.03);
   b.box(ink,.532,-.26,0,.12,.084,.113);
   const len=G.acc.at(-1).a-q.a;
   b.box(gold,.33,-.034,len*.5,.054,.057,len+.065);
  }else{
   for(const j of sides){
    const pos=.456;
    a.body(copper,pos,-.05,z+j*.193,.105,.285);
    for(const e of sides)a.body(gold,pos,-.05,z+j*.193+e*.13,.112,.017);
    a.body(steel,pos,-.05,z+j*.337,.043,.024);
   }
   a.box(iron,.453,-.054,z,.218,.093,.138);
   a.box(gold,.429,-.049,z,.163,.106,.059);
   a.box(ink,.462,-.187,z,.179,.054,.668);
   a.rod(steel,.46,-.268,z,.062,.149);
  }
  spherics.push(x);
 }
 for(const q of G.cavities){
  const {id,a,b,n,mode,band}=q,x=band==='X',r=x?.027:mode==='BTW'?.083:id==='k15'?.052:.064;
  const ds=(b-a)/n;
  for(let j=0;j<n;j++){
   const cell=frame(a+ds*(j+.5),id),end=j===0||j===n-1;
   cell.ring(end?0xd08235:j%6===0?gold:copper,0,r,ds*.968,null);
   cell.ring(end?steel:gold,-ds*.438,r*1.01,ds*.085,'face');
   if(mode==='BTW'&&j%2===1)cell.body(iron,r*1.08,-.014,0,.019,ds*.72);
  }
  const mid=frame((a+b)/2,id);
  for(const side of sides){
   mid.body(steel,side*r*.81,-r*.83,0,r*.105,b-a-.004);
   mid.ring(iron,side*((b-a)/2-.009),r*1.145,.015,'lip');
  }
  if(id==='l0')for(let j=0;j<7;j++)solenoid(a+.32+j*.444,.214,.102,id,4);
  for(let j=0;j<(x?2:4);j++){
   const station=frame(lerp(a,b,x?.13+j*.74:.059+.292*j),id);
   station.box(slate,0,-r-.05,0,r*1.73,.108,x?.048:.125);
   station.box(ink,0,-r-.111,0,r*2.53,.028,x?.077:.193);
   station.rod(steel,0,-.221-r,0,x?.024:.05,.202);
   station.box(iron,0,-.332-r,0,x?.116:.274,.028,x?.102:.238);
  }
  mid.box(iron,0,-r-.152,0,.167,.038,b-a+.059);
  if(!x)powerUnit(q);
  else{
   mid.box(slate,.063,-.023,-.341,.088,.038,.047);
   mid.box(steel,.119,-.023,-.341,.035,.049,.067);
  }
 }
 // The D1...D4 bodies follow the reference arcs. The opposite poles are
 // cut away only when viewing the bunch. The straight portions are open.
 for(const q of G.chicanes){
  const small=q.id==='heater',h=small?.027:.076,w=small?.128:.358;
  for(const [s,l,t]of q.bends){
   const a=frame(s,q.id);
   for(const sign of sides){
    const lid=sign>0;
    a.box(ink,0,sign*h*1.83,0,w,h*.94,l,lid);
    a.box(t>0?cyan:iron,0,sign*h*1.24,0,w*.828,h*.36,l*.93,lid);
    a.box(gold,0,sign*h*1.47,0,w*.906,h*.29,l*.965,lid);
   }
   a.box(slate,.446*w,0,0,w*.096,h*3.44,l);
   a.box(iron,0,-2.55*h,0,w*1.02,h*.48,l*.79);
   a.rod(steel,0,-.15-h*2.73,0,h*.82,.29);
   a.box(ink,0,-.30-h*2.73,0,w*1.15,.044,l*.81);
  }
  const c=frame(q.mid,q.id);
  if(!small){
   c.box(iron,0,-.286,0,.61,.041,q.b-q.a);
   for(let i=0;i<3;i++){
    const w=frame(q.mid+(i-1)*.132,q.id);
    w.ring(i===1?cyan:slate,0,.092,.076,'lip');
    w.ring(steel,-.036,.097,.009,'lip');w.ring(steel,.036,.097,.009,'lip');
   }
   for(const j of sides)c.body(steel,j*.169,-.232,0,.023,1.96);
  }
 }
 for(const sign of sides){
  const lid=sign>0,u=frame(LH.mid,'heater');
  for(let j=0;j<24;j++)u.box((j%2===0)===(sign>0)?0x287db4:0xe56369,0,sign*.029,(j-11.5)*.02,.071,.028,.0194,lid);
  u.box(ink,0,.052*sign,0,.097,.016,.514,lid);
  u.box(iron,0,.068*sign,0,.065,.016,.443,lid);
  const z=LH.mid+.382*sign,b=frame(z,sign>0?'spread':'heater');
  b.ring(steel,0,.041,.082,'lip');
  b.box(cyan,.067,-.012,0,.047,.029,.062);
  b.box(ice,.082,-.012,0,.006,.035,.054);
 }
 // Coupled magnets, non-intercepting pickups, observation cross and
 // diagnostic section. Passive screens stay out of the beam.
 function area(s){
  return s<10?'l0':s<25?'chirp':s<38?'xband':s<77?'l2':s<94?'l3':s<146?'sled':s<156?'k15':'diagnose';
 }
 for(const [j,s]of G.quads.entries()){
  const a=frame(s,area(s));
  for(const sign of sides){
   a.box(j%2?cyan:iron,.084*sign,-.021,0,.054,.167,.17,sign<0);
   a.box(copper,.07*sign,-.019,0,.04,.071,.194,sign<0);
   a.box(steel,0,.069*sign,0,.069,.046,.18,sign>0);
   a.box(ink,0,.103*sign,0,.217,.035,.211,sign>0);
  }
  a.stand(.278,.148);
 }
 for(const s of G.bpm){
  const p=frame(s,'diagnose');
  p.ring(steel,0,.062,.121,'lip');
  for(const j of sides){
   p.ring(iron,.068*j,.08,.017,'lip');p.ring(steel,.09*j,.052,.028,'lip');
   p.box(gold,j*.035,0,0,.007,.017,.059,j<0);
   p.box(cyan,j*.088,0,0,.069,.028,.041,j<0);
   p.box(steel,j*.114,-.034,0,.018,.067,.026,j<0);
  }
  p.stand(.244,.118);
 }
 const tube=(a,b,r,id)=>pipe(id,span(Math.min(400,Math.max(5,Math.ceil((b-a)*12))),a,b,L.at),r,.205);
 tube(.08,.86,.017,'gun');tube(.86,G.acc[0].a,.022,'solenoid');
 let start=G.acc[0].b;
 for(const q of [...G.cavities.slice(1),{a:L.C,b:L.C}]){
  if(start<q.a-.001){
   const zone=G.chicanes.find(c=>start<c.a&&q.a>c.b);
   const id=zone?.id||area((start+q.a)/2);
   if(zone){
    tube(start,zone.a,.025,id);tube(zone.a,zone.b,zone===LH?.013:.036,id);tube(zone.b,q.a,.025,id);
   }else tube(start,q.a,.024,id);
  }
  start=q.b;
 }
 seal();
 const tracks=[],pose=new T.Matrix4();
 function batch(name,color,count=300,opacity=1,order=10){
  const m=kit.particles(count,1,color,beam);
  m.name=name;m.renderOrder=order;
  Object.assign(m.material,{opacity,transparent:true,depthWrite:false,depthTest:false,toneMapped:false});
  tracks.push(m);return m;
 }


 const core=batch('electrons',blue,490,1,15),ultra=batch('UV',0xa05ad6,400,.96,10),ir=batch('IR',0xdf414c,360,.92,9);
 const head=batch('head',teal,400,.99,15),tail=batch('tail',amber,400,.99,15),tint=batch('shell',0x30a9e7,320,.32,5);
 const forward=batch('push',teal,720,.85,7),reverse=batch('pull',0xbc4d22,720,.87,7);
 const pulse=batch('RF pulse',0x29adcd,550,.87,8),pickup=batch('pickup',0xff930a,160,.96,9);
 const center=batch('trace',0x1649a7,390,.75,5),outline=batch('outline',0xffffff,380,.9,4);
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

 const frac=t=>t-Math.floor(t);
 function uv(s){
  // The violet pulse enters from the downstream six-way cross and travels
  // back along the axis. Its leading edge arrives before any charge appears.
  const light=[],surface=[];
  for(let j=0;j<165;j++){
   const p=j/164,z=Math.max(0,.103*(1-s.arrival)+.045*(p-s.shape));
   const a=2.4*j,r=.0056*Math.sqrt(frac(.624*j));
   if(z>0)light.push([z,r*Math.sin(a),r*Math.cos(a)]);
   if(s.shape>0&&s.shape<1)surface.push([.00024,.0061*Math.sin(a)*p,.0061*Math.cos(a)*p]);
  }
  emit(ultra,light,.00089);if(s.shape>0)bunch(s);emit(pickup,surface,.00046);
 }
 function bunch(s){
  const b=[],a=[],c=[],d=s.distance,w=clamp(.005*d,.0009,.024);
  for(let i=0;i<165;i++){
   if(i/164>s.shape)continue;
   const u=i/82-1,angle=2.39996*i,rho=Math.sqrt(1-u*u)*Math.sqrt(frac(i*.61827+.093));
   const low=s.s<1.78,r=low?Math.min(.008,.0033*envelope(s.s)):w;
   const z=s.stage==='heater'||s.stage==='spread';
   const delta=z?s.modulation*Math.sin(5*tau*u+(Math.sin(i*4.63)*13*s.mixing)):0;
   const p=particle(s,u,r*rho*Math.sin(angle)+.004*delta,r*rho*Math.cos(angle));
   const separate=['chirp','xband','bc1','l2','l3','bc2'].includes(s.stage);
   (separate&&u<-.42?a:separate&&u>.42?c:b).push(p);
  }
  const r=clamp(d*.0032,.00056,.015);
  emit(core,b,r);emit(head,a,r);emit(tail,c,r);
  if(['heater','spread'].includes(s.stage)){
   const pts=span(344,LH.start,LH.end,z=>offset(z,wiggle(z)));
   emit(outline,pts,.00132);emit(center,pts,.00076);
  }else if(!['bc1','bc2'].includes(s.stage)){
   const pts=span(114,Math.max(0,s.s-d*.136),s.s,t=>offset(t,0));
   if(s.stage!=='diagnose')emit(center,pts,d*.00153);
  }
 }
 function compensation(s){
  const focused=[],free=[],rot=[];
  for(let j=0;j<125;j++){
   const t=lerp(.09,1.775,j/124);
   for(const i of sides){
    focused.push(offset(t,0,i*.0035*envelope(t)));free.push(offset(t,0,i*.0035*envelope(t,false)));
   }
   const p=j/124;
   rot.push(offset(s.s,.0035*s.field*Math.sin(p*tau),.0035*s.field*Math.cos(p*tau)));
  }
  emit(tint,free,.00165*s.distance);emit(forward,focused,.00135*s.distance);emit(pulse,rot,.00147*s.distance);
 }
 function gradient(s){
  const plus=[],minus=[];
  const push=(v,x,len,y)=>{
   if(Math.abs(v)<.1)return;
   const ar=v>=0?plus:minus,w=Math.sign(v),e=x+.49*len*v;
   for(let j=0;j<14;j++)ar.push(offset(lerp(2*x-e,e,j/13),0,y));
   for(const k of sides)for(let i=0;i<5;i++)ar.push(offset(e-w*i*len*.042,0,y+i*k*len*.036));
  };
  let scale=.00113;
  if(s.stage==='gun'){
   const amp=Math.cos((s.s-.015)*pi/.04);
   push(amp,.015,.022,.011);push(-amp,.055,.037,.011);
  }else if(s.rf){
   const q=s.rf,dx=(q.b-q.a)/q.n;
   const j=Math.floor(s.phase),x=q.band==='X',phase=x?150:q.mode==='BTW'?144:120;
   scale=x?.00053:.0017;
   for(let i=Math.max(0,j-13);i<Math.min(q.n,j+14);i++){
    const amp=field(i+.5,s.phase,phase)*(x?-1:1);
    push(amp,q.a+dx*(i+.5),dx*.87,x?.008:.018);
   }
  }
  emit(forward,plus,scale);emit(reverse,minus,scale);
 }
 function heating(s){
  const points=[],envelope=[],f=s.stage==='heater'?s.f:1+s.f;
  const mid=clamp(s.s,LH.a,LH.b);
  const lo=Math.max(LH.a-.12,mid-.39),hi=Math.min(LH.b+.12,mid+.39);
  for(let j=0;j<226;j++){
   const p=lerp(lo,hi,j/225),wave=Math.sin(tau*((p-LH.start)/.04-6*f));
   points.push([p-(LH.mid-L.at(LH.mid)[0]),.0098*wave,LH.offset]);
   if(j%2===0)envelope.push([p-(LH.mid-L.at(LH.mid)[0]),.004*Math.sin(j*1.2),LH.offset+.004*Math.cos(j*1.2)]);
  }
  if(f<1.55){emit(ir,points,clamp(s.distance*.0022,.0008,.0033));emit(tint,envelope,.00193);}
 }
 for(const q of [G.bc1,G.bc2]){
  for(const j of [-1,0,1]){
   const pts=span(145,q.a-.144,q.b+.144,z=>particle({s:z,half:0},j));
   guide(q.id,pts,j===-1?teal:j===1?amber:slate,j?.77:.49);
  }
 }
 function compressionView(s){
  const m=[],q=s.stage==='bc1'?G.bc1:G.bc2;
  for(const [z,_,t]of q.bends){
   for(let j=0;j<=12;j++)m.push(offset(z+.21*Math.cos(tau*j/12),Math.sign(t)*.11+.028*Math.sin(tau*j/12),-.052));
  }
  const dots=[];
  for(let j=0;j<97;j++){
   const a=j/96;
   dots.push(particle(s,a*2-1,.032));dots.push(particle(s,a*2-1,-.032));
  }
  emit(tint,dots,.0035);emit(pulse,m,.0058);
 }
 function rfPulse(s){
  const dots=[],size=[],k=s.stage==='k15',sled=s.stage==='sled',entry=G.acc[sled?12:10];
  const unit=clamp(.0032*s.distance,.0021,.018);
  function push(p,r=1){dots.push(p);size.push(r*unit);}
  function train(a,b,y,z,groups,clock,scale){
   // Bright packets separated by a dark gap move along the guide.
   // A uniformly spaced line of particles would hide the power flow.
   for(let j=0;j<groups;j++)for(let u=0;u<23;u++){
    const t=frac((j+clock-.014*u)/groups);
    push([lerp(a,b,t),y,z],scale*(1.33-.035*u));
   }
  }
  if(k){
   const x=G.acc[17].a+.135,z=-.532;
   for(let n=0;n<105;n++){
    const a=tau*(n/105+s.f*3),b=.151*(.44+.56*Math.sin(s.f*pi)**2);
    push([x+b*Math.sin(a),-.036+b*Math.cos(a),z],.92);
   }
   train(x,x+3.9,-.035,-.33,8,5.7*s.f,1);
   for(const a of [x,x+3.9])for(let i=0;i<42;i++){
    const u=frac(4*s.f-i/70);
    push([a,-.035,-.33+.283*u],1.3-i/50);
   }
  }else{
   const q=s.rf?.mode==='BTW'?s.rf:entry;
   const x=q.b-.17,charge=sled?Math.abs(storedField(s.sledTime)):.85;
   const field=sled?Math.sqrt(gain(s.sledTime)):1;
   for(const sign of sides)for(let n=0;n<72;n++){
    const u=frac(n/88+4.56*s.f),a=tau*u;
    push([x-.071+sign*.193+.066*Math.cos(a),-.05+.058*Math.sin(a),-.456],.25+charge*.94);
   }
   // Backward travelling-wave structures are fed from their exit.
   // Phase crests travel with the electrons, power moves upstream.
   train(q.b-.11,q.a+.11,-.088,-.031,13,10*s.f,.51+.5*field);
   for(let n=0;n<57;n++){
    const a=frac(7*s.f-n/100);
    push([x,-.036,-.43+.376*a],(.25+.69*field)*(1.3-n/66));
   }
  }
  emit(pulse,dots,size);
 }
 function diagnostic(s){
  const g=[],z=G.bpm.reduce((a,b)=>Math.abs(b-s.s)<Math.abs(a-s.s)?b:a);
  for(const sign of sides){
   const side=.034*sign,ratio=1+.78*sign*s.kick/.009;
   for(let i=0;i<42*ratio;i++){
    const u=frac(i*.395+4*s.f);g.push(offset(z+.055*(u-.5),side,.016*(frac(i*.285)-.5)));
   }
  }
  if(Math.abs(z-s.s)<.288)emit(pickup,g,.00286);
  const q=span(260,156.85,L.C,x=>particle({s:x,half:0},0));emit(forward,q,Math.min(.0032,s.distance*.0018));
 }
 let active=null;
 function update(id,f,s){
  if(id!==active){
   active=id;
   const i=ids.indexOf(id);
   function opacity(part){
    if(id==='overview')return 1;
    if(i<0)return .088;
    const n=ids.indexOf(part);
    if(Math.abs(i-n)<=1)return 1;
    if(i===7&&n===6||i===2&&n===0)return 1;
    if(i===4&&n===6||i===6&&n===4)return .66;
    return .19;
   }
   for(const {id:area,mesh,lid}of hardware){
    const amount=opacity(area),alpha=amount<1;
    mesh.visible=!(lid&&i>=0);
    if(mesh.material.transparent!==alpha)mesh.material.needsUpdate=true;
    Object.assign(mesh.material,{transparent:alpha,opacity:amount,depthWrite:!alpha});
   }
   for(const m of tubes)m.m.material.opacity=m.alpha*opacity(m.id);
   for(const m of guides)m.line.visible=m.stages.includes(id);
  }
  beam.visible=!!s;
  for(const m of tracks){m.visible=false;m.count=0;}
  if(!s)return;
  if(id==='cathode'){uv(s);return;}
  bunch(s);
  if(['gun','l0','chirp','xband','l2','l3','sled','k15'].includes(id))gradient(s);
  if(id==='heater'||id==='spread')heating(s);
  if(id==='solenoid')compensation(s);
  if(id==='bc1'||id==='bc2')compressionView(s);
  if(id==='l3'||id==='sled'||id==='k15')rfPulse(s);
  if(id==='diagnose')diagnostic(s);
 }
 const label=(en,zh,s,id,stages=id)=>mark(en,zh,L.at(s),id,stages);
 label('Cu · 262 nm','铜阴极 · 262 nm',0,'cathode','overview cathode');
 label('1.6 cells','1.6 单元',.052,'gun');label('Solenoid','补偿螺线管',.35,'solenoid');
 for(let i=0;i<2;i++)label('S0'+(i?'B':'A'),'加速管 S0'+(i?'B':'A'),G.acc[i].a+.31,'l0');
 label('783 nm','近红外 783 nm',LH.mid,'heater');label('D4','第 4 弯铁',LH.b-.07,'spread');
 label('L1 · 3 GHz','L1 · 3 GHz',16.53,'chirp');label('12 GHz','X 波段',G.xBand.a+.17,'xband');
 for(const [n,q]of [G.bc1,G.bc2].entries()){
  label('BC'+(n+1)+' · '+Math.round(q.R56*1000)+' mm','压缩器 BC'+(n+1),q.mid,q.id,'overview '+q.id);
  for(const j of [0,3])label('D'+(j+1),'弯铁 D'+(j+1),q.bends[j][0],q.id);
 }
 label('L2 · FTW','L2 · 前向行波',57.43,'l2');
 label('L3 · BTW','L3 · 反向行波',G.acc[10].a+1.47,'l3');
 mark('SLED · K10','脉冲压缩器 K10',offset(spherics[2],-.456,-.05),'sled');
 mark('K15','高梯度模块 K15',offset(G.acc[17].a+.135,-.532,-.036),'k15','overview k15');
 label('BPM','束流位置监测器',G.bpm[0],'diagnose');
 return {root,beam,update,channels:tracks};
}
