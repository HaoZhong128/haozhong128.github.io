import {mix,add,lerp,clamp,smooth,fraction} from './flash-time.js';
import {injectorLine as L,geometry as G,injectorState,wiggle,gunGaps,rfField,profile,formFactor,signal} from './flash-injector.js';
const navy=0x163955,iron=0x305975,steel=0x7c9bb3,ice=0xc4dce7,bronze=0xc78038,brass=0xe5ac5a,mint=0x10868f;
const violet=0x8c4cc9,blue=0x106bcc,tail=0xd36a12,head=0x008577,green=0x00a06d,magenta=0xbd4596,thz=0x00959c;
const pi=Math.PI,tau=pi*2,signs=[-1,1],cycle=t=>t-Math.floor(t),span=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const stations=[[19.89,'harmonic'],[29.82,'bc1'],[65.17,'modules'],[80.43,'bc2']];
export function buildInjector(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),beam=new T.Group(),v=p=>new T.Vector3(...p);
 root.name='FLASH · injector and SC linac';beam.name='FLASH · injector bunches';
 kit.equipment.add(root);kit.beam.add(beam);
 // The body turns about x. Separate the upper shell from each lower half
 // to show the same niobium cell from inside during beam transport.
 const shape={block:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,16),disc:new T.CylinderGeometry(1,1,1,28).rotateZ(pi/2)};
 const skin=(profile,n=24)=>new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),n,0,pi).rotateZ(-pi/2);
 shape.cell=skin(span(17,t=>[t-.5,.328+.672*Math.sin(pi*t)**.69]),16);
 shape.shell=skin([[-.5,1],[.5,1]]);shape.ring=skin([[-.5,.68],[-.5,1],[.5,1],[.5,.68]]);
 const batches=new Map(),object=new T.Object3D();
 function part(id,kind,p,scale,colour,roll=0,yaw=0,layer=0){
  const key=[id,kind,layer].join('/');
  if(!batches.has(key))batches.set(key,{id,kind,layer,parts:[]});
  object.position.fromArray(p);object.rotation.set(roll,yaw,0,'YXZ');object.scale.fromArray(scale);object.updateMatrix();
  batches.get(key).parts.push({mx:object.matrix.clone(),colour});
 }
 const box=(id,p,d,c,angle=0,layer=0)=>part(id,'block',p,d,c,0,angle,layer);
 function tube(id,x,r,length,c,kind='ring',z=0,y=0,cover=1){
  for(let side=0;side<2;side++)part(id,kind,[x,y,z],[length,r,r],c,pi*side,0,side*cover);
 }
 function stand(id,x,z,h=.27,w=.38){
  box(id,[x,-h,z],[.255,.034,w],iron);
  for(const s of signs)part(id,'rod',[x,-h-.14,z+s*w*.3],[.023,.26,.023],steel);
  box(id,[x,-h-.28,z],[.32,.044,w+.08],navy);
 }
 // The two laser benches are compact display models of the two independent
 // NEPAL channels. Their pulses share a final mirror before the RF gun.
 const lasers=[.45,.74];
 for(const [j,z]of lasers.entries()){
  box('burst',[.04,-.071,z],[1.24,.058,.262],navy);
  for(const x of [-.5,-.37,-.08,.08,.32,.46]){
   const width=x===-.37?.156:.072;
   box('burst',[x,-.014,z],[width,.055,.142],steel);
   for(const a of signs)box('burst',[x,.026,z+.063*a],[width,.064,.022],j?mint:iron);
  }
  box('burst',[-.37,.047,z],[.148,.08,.092],j?mint:iron);
  for(const x of [.08,.32])box('burst',[x,.042,z],[.053,.048,.058],x===.08?green:violet,pi*.16);
  box('burst',[.59,.042,z],[.015,.1,.148],brass,-pi/4);
 }
 box('burst',[.59,.042,.252],[.015,.09,.12],steel,-pi/4);
 box('burst',[1.09,.04,.252],[.015,.092,.114],steel,pi/4);
 box('burst',[1.09,0,.064],[.012,.047,.076],brass,-pi/4);
 const wall=kit.cylinder(-.013,0,0,.104,.025,bronze,root,'x');wall.userData.chapter='cathode';
 const film=kit.cylinder(-.00029,0,0,.014,.00052,0x4d3a64,root,'x');film.userData.chapter='cathode';
 for(const [x,d]of [[.0345,.069],[.1265,.115]]){
  tube('gun',x,.101,d,bronze,'shell');
  for(const s of signs)tube('gun',x+s*(d-.007)/2,.102,.007,brass);
  tube('gun',x+d/2,.059,.007,bronze);
 }
 for(let j=0;j<10;j++)tube('gun',.108+j*.021,.157,.017,j%2?bronze:brass);
 for(const x of [.085,.324])tube('gun',x,.176,.025,iron);
 tube('gun',.465,.053,.112,steel);stand('gun',.21,0,.192);
 for(const m of G.modules){
  const {a,b,band,id}=m,x=(a+b)*.5,H=band===1.3?.392:.255;
  tube(id,x,H,b-a,m.name==='ACC39'?0x995564:0x357e9b,'shell',0,0,2);
  for(const s of signs){
   tube(id,x+s*((b-a)/2-.048),H+.022,.09,iron,'ring',0,0,2);
   stand(id,x+s*(b-a)*.37,0,H+.025,H*2);
  }
  // Cryogenic return line, cavity couplers, bellows, tuners and end flanges.
  part(id,'disc',[x,-H*.46,-H*.62],[b-a,.055,.055],steel);
  part(id,'disc',[x,-H*.54,H*.59],[b-a,.03,.03],brass);
  for(const [j,q]of m.cavities.entries()){
   const R=band===1.3?.103:.037;
   for(let cell=0;cell<9;cell++)tube(id,q.a+(cell+.5)*q.cell,R,q.cell,cell%2?ice:0x8fb0c7,'cell');
   const left=q.a-.038;
   for(let h=-2;h<=2;h++)tube(id,left+h*.009,R*.49,.006,steel);
   for(const s of signs)tube(id,q.x+s*.49*(q.b-q.a),R*.67,.011,iron);
   box(id,[q.b+.052,-H*.26,-.01],[.047,H*.5,.047],steel);
   box(id,[q.b+.052,-H*.48,-.01],[.091,.047,.075],brass);
   for(const a of signs)box(id,[q.x,-R-.015,a*R*.72],[q.b-q.a,.015,.017],steel);
   tube(id,left,H+.002,.032,j%2?steel:navy,'ring',0,0,2);
  }
 }
 // Fitted stepped magnets leave a clear horizontal gap above and below
 // each orbit. The BC2 support rails also carry both central bends.
 for(const ch of G.chicanes){
  const id=ch.id,big=ch!==G.bypass,w=big?.344:.081,h=big?.18:.055;
  for(const {x,w:l}of ch.bends){
   const z=L.at(x)[2],yaw=-Math.asin(L.dir(x)[2]);
   for(const a of signs){
    const cover=a>0?1:0;
    box(id,[x,a*h*.82,z],[l,h*.51,w],iron,yaw,cover);
    box(id,[x,a*h*.46,z],[l*.95,h*.21,w*.86],bronze,yaw,cover);
    box(id,[x,a*h*.29,z],[l*.89,h*.11,w*.64],mint,yaw,cover);
   }
   stand(id,x,z,h*1.22,w*.88);
  }
  if(ch===G.bc2){
   const z=L.at(ch.mid)[2];
   box(id,[ch.mid,-.53,z],[2.1,.071,.66],mint);
   for(const side of signs){
    box(id,[ch.mid+.68*side,-.602,.3],[.116,.062,1],steel);
    const x=ch.mid+side*3.19;
    for(const o of [-.22,.22])quad(id,x+o,o>0);
    pickup(id,x);
   }
  }
 }
 function quad(id,x,skew=false){
  const z=L.at(x)[2],yaw=-Math.asin(L.dir(x)[2]);
  for(let j=0;j<4;j++){
   const phi=pi/2*j+(skew?pi/4:0),p=add(L.at(x),[.115*Math.sin(yaw)*Math.sin(phi),.115*Math.cos(phi),.115*Math.cos(yaw)*Math.sin(phi)]);
   part(id,'block',p,[.256,.093,.124],j%2?iron:mint,phi,yaw,p[1]>.05||p[2]>z+.05?1:0);
  }
  stand(id,x,z,.21);
 }
 function pickup(id,x){
  const z=L.at(x)[2],y=-Math.asin(L.dir(x)[2]);
  for(let j=0;j<4;j++){
   const a=tau*j/4;
   part(id,'block',add(L.at(x),[.067*Math.sin(y)*Math.sin(a),.067*Math.cos(a),.067*Math.cos(y)*Math.sin(a)]),[.104,.061,.046],j%2?steel:brass,a,y,j===0?1:0);
  }
 }
 for(const x of [1.77,2.67,31.8,33.3,36.1,38.2,65.82,81.24,82.79,85.33,87.36,139.33])quad(x<3?'gun':x<40?'modules':x<67?'eosd':x<90?'main':'crisp',x);
 for(const [x,id] of stations)pickup(id,x);
 for(const [x,id] of [[30.76,'bc1'],[81.92,'bc2']])tube(id,x,.113,.168,bronze);
 for(let i=0;i<3;i++)tube('harmonic',19.09+.16*i,.106,.143,bronze,'shell');
 const inc=G.bypass.mid;
 box('inCouple',[inc,0,0],[.005,.032,.034],brass,-pi/4);
 box('inCouple',[inc,0,.236],[.008,.071,.07],steel,-pi/4);
 box('inCouple',[inc-.31,0,.236],[.265,.095,.095],mint);
 for(let i=0;i<22;i++){
  const x=G.heater.a+(i+.5)*.0215;
  for(const side of signs)box('heater',[x,side*.035,0],[.0207,.042,.126],(i+(side>0))%2?0xc8545d:0x1e789c,0,side>0?1:0);
 }
 box('heater',[(G.heater.a+G.heater.b)/2,-.089,0],[.49,.055,.162],navy);
 for(const x of [21.76,22.60])tube('heater',x,.063,.076,steel);
 box('bc1',[24.03,0,0],[.007,.068,.077],brass,-pi/4);
 box('bc1',[24.03,0,-.279],[.105,.125,.13],mint);
 // Electro-optic crystal, analyser and wavelength bins along a nearby
 // optical rail. The crystal does not touch the electron axis.
 box('eosd',[66.98,-.075,.067],[.55,.039,.235],navy);
 box('eosd',[66.956,0,.039],[.024,.061,.029],0x36acb7);
 for(const x of [66.765,67.065])box('eosd',[x,0,.042],[.033,.059,.06],iron);
 box('eosd',[67.127,0,.043],[.012,.057,.064],brass,pi*.26);
 const bars=[];
 for(let j=0;j<31;j++){
  const o=kit.box(67.015+j*.006,-.028,.151,.005,.008,.012,magenta,root);o.userData.chapter='eosd';bars.push(o);
 }
 // CRISP test shot and schematic folded optical path.
 for(const a of signs)box('crisp',[137.29,.081*a,0],[.322,.054,.16],iron,0,a>0?1:0);
 box('crisp',[138.261,0,-.111],[.0014,.045,.049],brass,-pi/4);
 tube('crisp',138.26,.103,.186,steel,'shell',-.377,-.091);
 for(let j=0;j<5;j++)box('crisp',[138.131+.063*j,0,-.365],[.048,.043,.008],steel,(j-2)*.157);
 for(const [key,{id,kind,layer,parts}]of batches){
  const mesh=new T.InstancedMesh(shape[kind],new T.MeshStandardMaterial({roughness:.38,metalness:.32,side:T.DoubleSide}),parts.length);
  mesh.name='FLASH · '+key;mesh.userData.chapter=id;
  parts.forEach(({mx,colour},i)=>{mesh.setMatrixAt(i,mx);mesh.setColorAt(i,new T.Color(colour));});
  mesh.userData.section=layer;root.add(mesh);
 }
 batches.clear();
 for(const [a,b,id]of [[.185,3.45,'gun'],[3.45,15,'tesla'],[15,20,'harmonic'],[20,21.75,'inCouple'],[21.75,22.98,'heater'],[22.98,30,'bc1'],[30,66,'modules'],[66,68,'eosd'],[68,81,'bc2'],[81,136.4,'main'],[136.4,140,'crisp']]){
  const m=kit.pipe(span(Math.ceil((b-a)*(a>=20&&a<=23?46:7))+1,t=>L.at(lerp(a,b,t))),a>=15&&a<=22?.009:.022,steel,root);
  m.name='FLASH · vacuum';m.userData.chapter=id;
  Object.assign(m.material,{transparent:true,opacity:.17,depthWrite:false});
 }
 const all=[];
 function channel(c,count){
  const set=kit.particles(count,.001,c,beam);
  set.material.transparent=true;set.material.depthTest=false;set.material.depthWrite=false;set.renderOrder=8;
  all.push(set);return set;
 }
 const bunch=channel(blue,390),early=channel(head,240),late=channel(tail,240),uv=channel(violet,460),warm=channel(green,320),sample=channel(magenta,210),ctr=channel(thz,380),excited=channel(brass,135);
 const accelerate=channel(0x009d87,174),decelerate=channel(0xd86b2f,174),guide=channel(0x468fd3,326);
 const pos=new T.Matrix4();
 function dot(m,p,r){
  pos.makeScale(r*1000,r*1000,r*1000).setPosition(...p);m.setMatrixAt(m.count++,pos);
 }
 function line(m,p,q,n,r){
  for(let i=0;i<n;i++)dot(m,mix(p,q,i/(n-1)),r);
 }
 // Follow one illustrative UV pulse from the first NEPAL channel, off
 // the two folding mirrors and into the gun from its downstream side.
 const route=[[.379,.044,.45],[.59,.044,.45],[.59,.042,.252],[1.09,.04,.252],[1.09,0,.064],[.097,0,.059*.097]];
 function laserCentre(t){
  const stops=[0,.14,.27,.57,.68,1];
  let i=1;while(i<stops.length-1&&t>stops[i])i++;
  return mix(route[i-1],route[i],fraction(t,stops[i-1],stops[i]));
 }
 function lasersOn(s){
  if(s.stage==='burst'){
   for(const [j,z]of lasers.entries()){
    const from=j?350:0,spacing=j?10:1,count=j?40:300;
    const pace=(s.window-from)/spacing;
    for(let i=Math.max(0,Math.floor(pace)-36);i<count&&i<=pace;i++){
     const t=(pace-i)*spacing/24;if(t>1)continue;
     const x=lerp(-.47,.58,t),m=x<.08?excited:x<.32?warm:uv;
     line(m,[x,.044,z],[x+.024,.044,z],5,.0082);
    }
   }
   // The reference marker remains visible during the unfilled gap.
   const x=-.51+1.06*s.window/800;
   line(ctr,[x,.038,.272],[x,.038,.912],90,.004);
  }
  if(s.stage!=='cathode'&&!s.replay)return;
  const t=s.replay?1:1-smooth(fraction(s.f,0,.42));
  const p=s.replay?laserCentre(s.phase):[.097*t,0,.059*.097*t];
  if(s.replay&&s.phase<.975)for(let i=1;i<route.length;i++)line(guide,route[i-1],route[i],57,.00187);
  for(let i=0;i<182;i++){
   const j=cycle(i*.615);if(!s.replay&&s.laserTail>=1||j<s.laserTail)continue;
   const q=.015*(j-s.laserTail),r=.004+.0022*(1-s.phase);
   dot(uv,[p[0]+q,p[1]+r*Math.sin(i*2.39),p[2]+.059*q+r*Math.cos(i*2.39)],.00072+.0021*(1-s.phase));
  }
  if(s.replay)return;
  for(let i=0;i<65*smooth(fraction(s.f,.42,.46))*(1-smooth(fraction(s.f,.55,.72)));i++)dot(excited,[.0001,.006*Math.cos(i*2.4),.006*Math.sin(i*2.4)],.00064);
 }
 function drawBunch(s){
  if(s.charge===0||s.sampled&&s.f>.403)return;
  const width=Math.min(.176*Math.pow(s.C,-.49),s.distance*.16,s.x*.88);
  const size=clamp(s.distance*.0022,.00043,.015),sep=['chirp','harmonic','bc1','bc2'].includes(s.stage);
  for(let j=0;j<330*s.charge/250;j++){
   const u=cycle(j*.618033)*2-1,phi=j*2.39996,ell=Math.sqrt(1-u*u);
   const x=clamp(s.x-u*width,0,s.sampled?138.26:140),p=wiggle(x);
   const rad=Math.min(.0075,s.distance*.015)*(.18+.82*cycle(j*.715))*(s.stage==='gun'?1+2*Math.sin(pi*clamp((s.x-.036)/.56))**2:1);
   const e=(s.stage==='chirp'?s.chirp:s.stage==='harmonic'?1:0);
   const wave=s.stage==='heater'?.0052*s.heating*Math.sin(7*pi*u):0;
   const y=wave+rad*ell*Math.cos(phi)+e*.02*(profile(.00149896229*u,s.flat)-profile(0,s.flat));
   if(s.sampled)p[2]=-.111*fraction(x,137.29,138.26);
   p[1]+=y;p[2]+=rad*ell*Math.sin(phi);
   dot(sep&&Math.abs(u)>.32?u>0?late:early:bunch,p,size);
  }
 }
 function fields(s){
  if(s.stage==='gun'||s.stage==='cathode'&&s.f>=.415){
   // Opposite phase in adjacent cells. Arrow orientation is electron force.
   const phase=pi*(s.x-.0345)/.092;
   for(const [j,[a,b]] of gunGaps.entries()){
    const v=Math.cos(phase+j*pi);if(Math.abs(v)<.06)continue;
    const x=(a+b)/2,w=(b-a)*.35*v,mesh=v>0?accelerate:decelerate;
    for(const side of signs){
     const z=.026*side,r=.00139;
     line(mesh,[x-w,0,z],[x+w,0,z],31,r);
     for(const k of signs)line(mesh,[x+w,0,z],[x+.52*w,0,z+k*.0056],9,r);
    }
   }
   if(s.stage==='gun')for(const sign of signs)for(let j=0;j<125;j++){
    const x=.005+.699*j/124;
    dot(guide,[x,sign*(.004+.016*Math.sin(pi*clamp((x-.005)/.58))**2),0],.00143);
   }
  }
  if(!s.rf||s.stage==='heater')return;
  const q=s.rf,r=q.band===1.3?.053:.018;
  for(let j=0;j<9;j++){
   const gain=rfField(j,s.rfPhase-.5,q),m=gain>0?early:late;
   const x=q.a+(j+.5)*q.cell,w=gain*q.cell*.316;
   line(m,[x-w,r,0],[x+w,r,0],11,r*.048);
   for(const sign of signs)line(m,[x+w,r,0],[x+w*.51,r+r*.106*sign,0],4,r*.05);
  }
 }
 function interaction(s){
  const f=s.f;
  if(s.stage==='inCouple'||s.stage==='heater'||s.stage==='bc1'&&s.x<24.58){
   const pts=[[inc-.204,0,.236],[inc,0,.236],[inc,0,0],[24.03,0,0],[24.03,0,-.28]];
   for(let j=1;j<5;j++)for(let i=0;i<55;i++){
    const p=mix(pts[j-1],pts[j],cycle(f*2+i/55));dot(warm,p,.0017);
   }
   if(s.stage==='heater')for(let i=0;i<93;i++){
    const x=s.x-.073+.146*i/92;
    dot(warm,[x,0,.006*Math.sin(14*pi*i/92-13*f)],.00083);
   }
  }
  if(s.stage==='eosd'){
   const t=fraction(f,.27,.73),end=lerp(66.731,67.13,smooth(fraction(f,.06,.6)));
   for(let j=0;j<116;j++){
    const x=end-.118*cycle(j*.612+f*5);dot(sample,[x,.003*Math.sin(j),.041],.00145);
   }
   for(let j=0;j<32;j++){
    const x=67.015+j*.006;
    dot(sample,mix([67.127,0,.043],[x,-.03,.151],cycle(f*4+j/33)),.00148);
   }
   bars.forEach((b,i)=>{
    const h=.003+(i/30<=t?.065*signal(-3+6*i/30):0);
    b.scale.y=h/.008;b.position.y=-.046+h*.5;b.material.color.set(i/30<=t?magenta:steel);
   });
  }
  if(s.stage==='crisp'&&s.sampled&&f>=.4){
   const a=[138.26,0,-.111],b=[138.26,0,-.365];
   for(let j=0;j<140;j++){
    const t=cycle(5*f+j/140),p=mix(a,b,t),r=.028*t;
    p[0]+=r*Math.sin(j*2.4);p[1]+=r*Math.cos(j*2.4);dot(ctr,p,.0025);
   }
   for(let j=0;j<5;j++)for(let k=0;k<32;k++){
    const t=cycle(7*f+k/32),intensity=formFactor(.7+j*.67,s.width);
    const x=138.131+j*.063;
    dot(ctr,[x+.018*Math.sin(k*2),t*.09,-.365+t*.028],.0013+.003*intensity);
   }
  }
 }
 const tag=(en,zh,x,id,stages=id)=>mark(en,zh,L.at(x),id,stages);
 mark('NEPAL · F1','光阴极激光 F1',[-.37,.067,lasers[0]],'burst');
 mark('NEPAL · F2','光阴极激光 F2',[.32,.062,lasers[1]],'burst');
 tag('Cs₂Te · 257 nm','碲化铯 · 257 nm',0,'cathode','overview cathode');
 tag('1.6 cells','1.6 个腔室',.125,'gun');tag('Solenoid','螺线管',.29,'gun');
 tag('ACC1 · Nb','ACC1 · 铌腔',4.61,'tesla');
 tag('1.3 GHz','基频 · 1.3 GHz',10.78,'chirp');tag('ACC39','三次谐波 ACC39',16.86,'harmonic');
 mark('M1 · 532 nm','注入镜 · 532 nm',[inc,0,0],'inCouple');
 tag('11 × 43 mm','11 × 43 mm',22.167,'heater');
 tag('BC1 · 143 MeV','BC1 · 143 MeV',G.bc1.mid,'bc1','overview bc1');
 for(const i of [2,3])tag('ACC'+i,'加速模块 ACC'+i,G.modules[i].a+4.42,'modules');
 tag('EOSD','电光谱解码',66.956,'eosd');
 tag('BC2 · 560 MeV','BC2 · 560 MeV',G.bc2.mid,'bc2','overview bc2');
 tag('ACC4–7','加速模块 ACC4–7',108,'main','overview main');
 mark('CRISP','相干辐射光谱仪',[138.26,0,-.115],'crisp');
 let previous;
 function update(id,f,state){
  const s=state===undefined?injectorState(id,f):state;
  if(previous!==id){
   previous=id;
   for(const o of root.children){
    if(o.userData.section)o.visible=!s;
   }
   bars.forEach(o=>{o.visible=id==='eosd';});
  }
  beam.visible=!!s;
  for(const m of all){m.visible=false;m.count=0;}
  if(!s)return;
  lasersOn(s);drawBunch(s);fields(s);interaction(s);
  for(const m of all){m.visible=!!m.count;m.instanceMatrix.needsUpdate=true;}
 }
 update('overview',0,null);
 return {root,beam,update,channels:all,bunch,uv,accelerate,decelerate};
}
