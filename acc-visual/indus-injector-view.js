import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,clamp,add,lerp,mix} from './indus-time.js';
import {injectorStages,micro,cathode,throat,captureOffsets,orbit,booster as ring,boosterGeometry as B,TL1,transport,extractorAt,extractorDir,train,bump,bumpPoint,boostField,injectionShift} from './indus-injector.js';

const {navy,steel,silver,slate,teal,blue,brass}=colors;
const purple=0x6745c1,red=0xc34e44,gold=0xf39815,ink=0x124894,azure=0x008ed0;
const at=(p,y)=>add(p,[0,y,0]);
const seq=(a,b,n,fn)=>series(n,u=>fn(lerp(a,b,u)));
const tf=(s,x,y)=>{const [dx,,dz]=TL1.dir(s);return add(TL1.at(s),[dz*x,y,-dx*x]);};
const injectStart=TL1.C-TL1.injL;
export function buildInjector(kit,root,mark=()=>{}){
 const {T,group,box,rod,flange,shell,post,trace,channel,pulse,glass}=tools(kit,root);
 const covers=[],tmp=new T.Object3D();
 const base=(name,i,p=[0,0,0],d=null,parent=root)=>group('Indus · '+name,injectorStages[i],p,d,parent);
 function roof(name,i,parent){
  const g=base(name,i,[0,0,0],null,parent);covers.push(g);return g;
 }
 function pipe(points,r,color=steel,opacity=.25){
  const mesh=kit.pipe(points,r,color,root);Object.assign(mesh.material,glass(opacity));return mesh;
 }
 // A single draw call for all rectangular steel, copper and coil pieces in a bank.
 function blocks(g,a){
  const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:.39}),a.length);
  a.forEach(([p,d,w,h,L,c],j)=>{
   tmp.position.fromArray(p);tmp.rotation.set(0,d?Math.atan2(d[0],d[2]):0,0);
   tmp.scale.set(w,h,L);tmp.updateMatrix();
   m.setMatrixAt(j,tmp.matrix);m.setColorAt(j,new T.Color(c));
  });
  g.add(m);return m;
 }
 function collars(g,dist,r,t=.004){
  for(const j of sides){flange(g,j*dist,r,silver,t);flange(g,j*(dist+t*2),r,slate,t*.69);}
 }
 function toroid(g,x,y,z,R,r,col,upper,axis='z'){
  const o=new T.Mesh(new T.TorusGeometry(R,r,9,46,Math.PI),new T.MeshStandardMaterial({color:col,roughness:.37,metalness:.5}));g.add(o);
  o.position.set(x,y,z);o.rotation.z=upper?0:Math.PI;
  if(axis==='y')o.rotation.x=Math.PI/2;
  return o;
 }
 // Plane of the pole gap is y = 0. The RF gap sits just inside the outer rim.
 const drum=base('22-orbit microtron',0,micro.centre);
 const lid=roof('Microtron upper pole',0,drum);
 for(const k of sides){
  const g=k>0?lid:drum;
  rod(g,0,k*.15,0,.539,.091,navy);
  rod(g,0,k*.095,0,.486,.052,brass);
  rod(g,0,k*.055,0,.447,.032,steel);
  rod(g,0,k*.034,0,.431,.013,silver);
  for(let j=0;j<14;j++){
   const a=j*TAU/14;
   rod(g,.507*Math.cos(a),k*.2,.507*Math.sin(a),.012,.025,silver);
  }
 }
 for(const k of sides){
  box(drum,-.566,0,k*.195,.107,.412,.16,slate);
  box(drum,-.514,-.224,k*.195,.205,.043,.201,navy);
 }
 post(drum,.227,1.06,.55,-.234);
 const gun=base('Cathode and 2.856 GHz gap',0,micro.gap,[-1,0,0]);
 const topGun=roof('Cavity upper faces',0,gun);
 for(const k of sides){
  const g=k>0?topGun:gun;
  box(g,.004,k*.011,0,.029,.004,.025,brass);
  for(const j of sides){
   box(g,0,k*.0066,j*.0064,.012,.0054,.0075,silver);
   box(g,0,k*.004,j*.0031,.009,.002,.002,brass);
  }
 }
 rod(gun,.0105,0,-.0075,.0027,.0152,slate,'x');
 rod(gun,.0037,0,-.0075,.0025,.0023,red,'x');
 for(const k of sides)rod(gun,.0115,k*.001,-.0075,.00045,.0122,gold,'x');
 box(gun,.023,0,0,.017,.025,.022,brass);
 box(gun,.067,0,0,.071,.019,.016,steel);
 box(gun,.055,0,0,.005,.025,.025,navy);
 // Tangential take-off with a thin shielding wall on the inner side.
 const exit=base('Extraction channel',6,TL1.at(.126),TL1.dir(0));
 for(const k of sides)box(exit,0,.0135*k,0,.037,.006,.249,brass);
 box(exit,.017,0,0,.004,.027,.249,steel);
 box(exit,-.017,0,.086,.003,.027,.078,slate);
 const outlet=base('Tangential pumping port',6,TL1.at(.414),TL1.dir(0));
 shell(outlet,.033,.34,silver,.29);collars(outlet,.151,.039,.007);
 pipe(seq(0,TL1.C,76,TL1.at),.019);
 pipe(seq(0,B.C,204,ring.at),.0285,steel,.33);
 pipe(seq(-B.exitL,0,22,extractorAt),.019);
 // 15° TL1 dipole and the six conventional sector magnets. C-yokes open
 // outwards, leaving clearance for the incoming and extracted trajectories.
 function dipole(path,s,L,i,index,joints){
  const g=base('B'+index+' · sector',i),top=roof('Upper pole and winding',i,g);
  const bank=[],bottom=[],rear=[];
  for(let j=0;j<joints;j++){
   const t=s+L*((j+.5)/joints-.5),d=path.dir(t),p=path.at(t),length=L/joints;
   const P=(x,y)=>add(p,[x*d[2],y,-x*d[0]]);
   for(const k of sides){
    const h=k>0?bank:bottom;
    h.push([P(0,k*.079),d,.26,.052,length*1.07,steel],
     [P(-.025,k*.155),d,.369,.072,length*1.1,i===16?blue:teal],
     [P(.134,k*.109),d,.049,.058,length*1.08,brass],
     [P(-.124,k*.109),d,.056,.058,length*.944,brass]);
   }
   rear.push([P(-.193,0),d,.058,.345,length*.928,navy]);
  }
  blocks(top,bank);blocks(g,[...bottom,...rear]);
  for(const f of joints>6?[-.32,.32]:[0]){
   const t=s+f*L;post(base('Girder',i,path.at(t),path.dir(t),g),.257,.368,.2,-.204);
  }
  return g;
 }
 dipole(TL1,TL1.bend,TL1.tlB,9,'M',5);
 const dipoles=B.bends.map(q=>dipole(ring,q.s,q.L,16,q.i+1,15));
 function quad(path,{s,L,sign},i){
  const g=base(sign>0?'QF':'QD',i,path.at(s),path.dir(s));
  const upper=roof('Quadrupole cutaway',i,g),col=sign>0?red:blue;
  const r=path===ring?.063:.037;
  for(const k of sides){
   const bank=k>0?upper:g;const a=[];
   for(const j of sides){
    a.push([[j*(r+.036),k*(r*.77),0],null,.052,.061,L*.88,col],
     [[j*(r*.82),k*(r*.74),0],null,.031,.029,L,steel],
     [[j*(r+.075),k*(r+.039)*.5,0],null,.032,r+.039,L*.87,navy]);
   }
   a.push([[0,k*(r+.049),0],null,2*(r+.092),.034,L*.88,col],
    [[0,k*(r+.071),0],null,.12,.011,L*.48,silver]);
   blocks(bank,a);
  }
  post(g,.31,.228,.127,-r-.089);return g;
 }
 const tlQuads=TL1.quads.map((q,i)=>quad(TL1,q,[7,7,8,8,10,10][i]));
 const ringQuads=B.quads.map(q=>quad(ring,q,16));
 const correctors=TL1.correctors.map((z,j)=>{
  const g=base('Steerer '+(j+1),z<4?7:z<8.5?8:z<10?9:10,TL1.at(z),TL1.dir(z));
  for(const k of sides){
   box(g,k*.056,0,0,.035,.117,.081,teal);
   box(g,0,k*.05,0,.111,.029,.069,slate);
   rod(g,k*.034,-.054,0,.011,.087,brass,'z');
  }
  collars(g,.049,.023,.003);return g;
 });
 for(const z of [.91,1.98,3.82,4.92,6.28,7.66,9.01,9.72,11.62,12.93]){
  const g=base('Vacuum cross',7,TL1.at(z),TL1.dir(z));
  shell(g,.028,.119,steel);collars(g,.059,.031);
  rod(g,0,-.077,0,.032,.11,slate);rod(g,0,-.13,0,.043,.017,silver);
  post(g,.306,.13,.116,-.146);
 }
 // Three slow bump magnets on the approach to S1. The fourth, violet
 // pulsed unit sits in S3 and is used only for fast extraction.
 function kicker(s,i,n,L,col){
  const g=base(n,i,ring.at(s),ring.dir(s)),cap=roof('Kicker cover',i,g);
  for(const k of sides){
   const bank=k>0?cap:g;
   box(bank,.012,k*.066,0,.192,.037,L,navy);
   box(bank,.012,k*.043,0,.164,.012,L*.92,col);
   rod(g,-.101,k*.035,0,.016,L+.027,brass,'z');
  }
  box(g,-.099,0,0,.028,.141,L*.87,col);
  post(g,.342,.186,L*.69,-.113);return g;
 }
 const kickers=B.injectionKickers.map((s,j)=>kicker(s,11,'IK'+(j+1),.17,teal));
 kicker(B.kick,20,'Extraction kicker',.47,purple);
 function septum(a,b,N,path,dir,i,shift,plate){
  const g=base(i===12?'Injection septum':'Extraction septum',i),cap=roof('Septum winding',i,g);
  const A=[],Z=[];
  for(let j=0;j<N;j++){
   const s=lerp(a,b,(j+.5)/N),p=path(s),d=dir(s),L=(b-a)/N;
   const P=(x,y)=>add(p,[x*d[2],y,-x*d[0]]);
   A.push([P(-plate(j/N),0),d,.0023,.068,L*1.02,brass],
    [P(shift,0),d,.019,.13,L*1.045,navy]);
   for(const k of sides)(k<0?A:Z).push([P(shift/2-.004,k*.041),d,shift+.017,.015,L*1.04,steel],
    [P(shift/2-.003,k*.067),d,shift+.025,.027,L*1.036,purple]);
  }
  blocks(g,A);blocks(cap,Z);
  const m=(a+b)/2;post(base('Septum base',i,path(m),dir(m),g),.346,.149,b-a,-.094);
  return g;
 }
 septum(injectStart,TL1.C,6,TL1.at,TL1.dir,12,.047,()=>B.offset-B.blade);
 septum(-B.exitL,0,15,extractorAt,extractorDir,21,.059,u=>.013+.016*u*u);
 const cavity=base('S6 · RF resonator',15,ring.at(B.rf),ring.dir(B.rf));
 const rfTop=roof('Upper half of resonator',15,cavity);
 for(const j of sides){
  const cap=j>0?rfTop:cavity;
  for(const k of sides){
   for(const z of [.055,.147,.207])toroid(cap,0,0,k*z,z===.055?.089:.163,z===.055?.027:.041,brass,j>0);
   toroid(cap,0,0,k*.255,.093,.022,silver,j>0);
  }
  toroid(cap,0,0,0,.195,.039,brass,j>0);
 }
 shell(cavity,.19,.42,brass,.23);post(cavity,.214,.389,.331,-.251);
 rod(cavity,-.296,0,0,.042,.196,steel,'x');
 rod(cavity,-.389,0,0,.064,.071,navy,'x');
 for(let j=0;j<6;j++){
  const s=B.cell*j-.043,g=base('S'+(j+1)+' · BPM',16,ring.at(s),ring.dir(s));
  if(j!==5){shell(g,.048,.084,silver);collars(g,.049,.05,.004);}
 }

 const stamp=(i,en,zh,p)=>mark(en,zh,p,injectorStages[i],injectorStages[i]);
 stamp(0,'Hot cathode','热阴极',add(micro.gap,[.0075,0,.002]));
 stamp(1,'Microwave gap','微波加速缝',micro.gap);
 stamp(2,'First return','第一次回到腔口',orbit(1).at(.5));
 stamp(3,'Same RF phase','同一射频相位',micro.gap);
 stamp(4,'One gap, larger radii','半径递增，共用加速缝',micro.gap);
 stamp(5,'Orbit 22','第 22 圈',micro.exit);
 stamp(6,'Exit channel','引出通道',TL1.at(.19));
 for(const [i,z,en,zh]of [[7,2.74,'QF · focuses x','QF · 水平聚焦'],[7,3.25,'QD · focuses y','QD · 竖直聚焦'],
  [8,6.77,'Second doublet','第二对四极铁'],[9,9.33,'15° dipole','15° 弯铁'],[10,11.23,'QD → QF','先散焦后聚焦']])
   stamp(i,en,zh,TL1.at(z));
 B.injectionKickers.forEach((s,i)=>stamp(11,'Kicker '+(i+1),'踢磁铁 '+(i+1),ring.at(s)));
 stamp(12,'Thin septum','薄隔板',bumpPoint(B.inj,B.blade));
 stamp(13,'S1 · successive turns','S1 · 逐圈注入',TL1.at(TL1.C));
 stamp(14,'S6 · h = 3','S6 · 谐波数 3',ring.at(B.rf));
 stamp(15,'31.6 MHz gap','31.6 MHz 加速缝',ring.at(B.rf));
 stamp(16,'60° sector','60° 扇形弯铁',ring.at(B.bends[2].s));
 stamp(16,'Focusing pair','四极铁对',ring.at(B.quads[2].s));
 stamp(17,'450 MeV cycle','450 MeV 周期',ring.at(B.bends[4].s));
 stamp(18,'S4 · common exit','S4 · 共用出口',extractorAt(0));
 stamp(19,'550 MeV cycle','550 MeV 周期',ring.at(B.bends[0].s));
 stamp(20,'S3 · fast kicker','S3 · 快踢磁铁',ring.at(B.kick));
 stamp(21,'S4 · 16° septum','S4 · 16° 引出隔板',extractorAt(-B.exitL/2));

 const active=base('Injector live beam',0),lines=[],live=[];
 function guide(points,col,opacity=.66){
  const v=trace(active,points,col,opacity);lines.push(v);return v;
 }
 function dots(color,max,alpha=1,order=14){
  const m=channel(active,color,max,alpha,order);live.push(m);return m;
 }
 const e=dots(ink,520),a=dots(azure,520,.84),wave=dots(gold,400,.93,12),
  hot=dots(red,380,.91,12),violet=dots(purple,460,.82,13),lost=dots(slate,54,.76,13),
  green=dots(teal,600,.81,12),glint=dots(0xf6feff,150,.98,15);
 const circles=Array.from({length:22},(_,j)=>guide(seq(0,j===21?.5:1,129,orbit(j+1).at),ink));
 const design=guide(seq(0,B.C,351,ring.at),steel,.76);
 const incoming=guide(seq(0,TL1.C,179,TL1.at),blue),outgoing=guide(seq(-B.exitFromKicker,0,154,extractorAt),purple);
 const bumped=guide(seq(-5,1.43,166,ring.at),teal,.93);bumped.frustumCulled=false;
 const rays=[];
 for(const plane of sides)for(const k of sides){
  const pts=seq(.54,13.55,340,s=>{
   const q=transport(s,1.4*k,0,plane)[0]*.010;
   return tf(s,plane>0?q:0,plane<0?q:0);
  });
  rays.push(guide(pts,plane>0?teal:purple,.72));
 }
 function launch(s){
  const {i,point,n,part,distance:d,f,frame}=s;
  const size=clamp(d*.00395,.00053,.0068);
  if(i===0){
   const src=series(31,(u,j)=>add(mix(point,cathode,u),[0,.00039*Math.cos(j*2.4)*u,.00029*Math.sin(j*2.4)*u]));
   if(f>.24)pulse(e,src,clamp(.0052*d,.000155,.00055));
   pulse(hot,series(33,(u,j)=>add(micro.gap,[.0075+.0017*Math.cos(TAU*u),.0017*Math.sin(TAU*u),.0026+.0003*Math.sin(j)])),Math.min(size*.74,d*.007));
   return;
  }
  circles.forEach((v,j)=>{
   v.visible=j<n;v.material.opacity=j===n-1?.87:.29;
   v.material.color.setHex(j===n-1?blue:teal);
  });
  // Vary the phase through each return, with a warm crest at the gap.
  const amp=Math.cos(frame),field=[],r=orbit(n);
  for(let j=0;j<7;j++){
   const sign=amp>=0?-1:1,x=sign*(-.0021+j*.0007);
   for(const k of sides){
    field.push(add(micro.gap,[x,k*.0016,0]));
    if(j===6)for(let h=1;h<=3;h++)for(const a of sides)field.push(add(micro.gap,[x-sign*h*.00031,k*.0016+a*h*.00023,0]));
   }
  }
  pulse(amp>=0?wave:violet,field,Math.max(.0004,size*.62)*(.44+.56*Math.abs(amp)));
  const P=series(55,u=>{
   if(i===1&&!part)return mix(point,throat,u);
   const q=part-u*.069;
   return q<0&&n>1?orbit(n-1).at(1+q):r.at(Math.max(0,q));
  });
  const markSize=i===1?Math.min(size,d*.0065):size;
  pulse(e,P,markSize);pulse(glint,[point],markSize*.61);
 }
 function transfer(s){
  const {i,z,distance:d}=s;
  incoming.visible=true;
  if(i>=7&&i<=10)rays.forEach(m=>{m.visible=true;});
  if(i===6){
   circles[21].visible=true;circles[21].material.color.setHex(blue);circles[21].material.opacity=.87;
  }
  const w=clamp(d*.0024,.001,.0054),spread=i===12?.00023:.010;
  const X=[],Y=[];
  for(let j=0;j<61;j++){
   const a=TAU*frac(j*.618034),x=z-.106*j/61;
   for(const p of sides){
    const t=transport(Math.max(0,x),Math.sin(a)*1.4,.39*Math.cos(a),p)[0]*spread;
    (p>0?X:Y).push(x<0?orbit(22).at(.5+x/(TAU*micro.radius)):tf(x,p>0?t:0,p<0?t:0));
   }
  }
  pulse(green,X,w*.84);pulse(violet,Y,w*.84);
  pulse(e,seq(z-.13,z,35,x=>x<0?orbit(22).at(.5+x/(TAU*micro.radius)):TL1.at(x)),w);
  pulse(glint,[s.point],w*.7);
 }
 function closedBump(s){
  design.visible=true;incoming.visible=true;bumped.visible=true;
  const arr=bumped.geometry.attributes.position;
  for(let j=0;j<arr.count;j++){
   const u=lerp(-5,1.43,j/(arr.count-1));
   arr.setXYZ(j,...bumpPoint(u,bump(u)*s.bumpScale));
  }
  arr.needsUpdate=true;
  const field=[];
  B.injectionKickers.forEach((q,k)=>{
   for(const sign of sides)for(let j=0;j<15;j++){
    const t=q+.146*(j/14-.5);
    field.push(at(bumpPoint(t,k===1?.019:0),sign*.033*s.bumpScale));
   }
  });
  pulse(wave,field,(.0024+.0042*s.bumpScale)*clamp(s.distance/1.1,.4,2.7));
 }
 function inject(s){
  const {i,distance:d,turns:t}=s;
  closedBump(s);
  if(i===11){
   pulse(e,seq(13.04,13.18,24,TL1.at),.0059);
   pulse(green,seq(-4.79,1.34,175,u=>bumpPoint(u,bump(u)*s.bumpScale)),.0105);return;
  }
  if(i===12){transfer(s);return;}
  // Sample by turn age using the horizontal tune measured at commissioning.
  // The lateral scale is fitted to leave each returning slice inside the blade.
  const p=[],q=[],fresh=[];
  for(let j=0;j<422;j++){
   const u=t*j/421,x=B.inj+B.C*u;
   const v=bumpPoint(x,injectionShift(u,s.bumpScale));
   (u<1?p:q).push(v);
  }
  const w=clamp(d*.00245,.0013,.036);
  if(i===13){
   pulse(e,p,w);pulse(a,q,w*.8);
   for(let j=0;j<55;j++)fresh.push(TL1.at(TL1.C-.4*frac(j/55-s.f*2.5)));
   pulse(violet,fresh,w);pulse(glint,[p[0]],w*.66);
  }
 }
 function bunches(s){
  const {i,distance:d,lead,capture,f}=s;
  design.visible=true;
  if(i===14&&s.bumpScale>.01)closedBump(s);
  const w=clamp(.0047*d,.0033,.066);
  const extraction=i===18||i>=20;
  if(extraction)outgoing.visible=true;
  const offsets=i===14?captureOffsets(capture):null;
  for(const b of train(s)){
   const first=b.kind==='first',second=b.kind==='second',M=first?e:second?a:extraction?lost:violet;
   if(i===14){
    const span=lerp(B.spacing,.41,capture);
    const px=series(122,(u,j)=>{
     const t=b.s+span*(u-.5),x=bump(t)*s.bumpScale+.011*Math.cos(13.7*j)*(1-capture);
     return bumpPoint(t,x);
    });
    pulse(M,px,w*.85);continue;
   }
   const len=clamp(d*.046,.086,.47);
   const path=!extraction?ring.at:b.kind==='lost'?x=>bumpPoint(B.kick+x,.0039*Math.max(x,0)):extractorAt;
   pulse(M,seq(b.s-len,b.s,40,path),w*(b.kind==='lost'&&extraction?.76:1));
  }
  if(i===15){
   const phase=TAU*(lead-B.rf)/B.spacing,amp=Math.cos(phase),P=[];
   for(const k of sides)for(let j=0;j<41;j++){
    const z=(j/40-.5)*.081,a=TAU*frac(j/13+f*3);
    P.push(at(bumpPoint(B.rf+z,.029*Math.cos(a)),k*(.014+.007*Math.sin(a))));
   }
   pulse(amp>=0?wave:hot,P,.004+.007*Math.abs(amp));
  }
  if(i===16||i===17||i===19){
   const P=[],g=s.B/boostField(550);
   B.bends.forEach(({s:q,L})=>{
    for(let j=0;j<33;j++){
     const z=q+(.9*j/32-.45)*L;
     P.push(at(bumpPoint(z,.109),.065+g*.113));
    }
   });
   pulse(wave,P,i===16?.017:.012+.035*g);
  }
  if(extraction){
   const P=[],h=s.kick;
   for(let j=0;j<44;j++){
    const t=B.kick-.199+j*.398/43;
    for(const k of sides)P.push(at(bumpPoint(t,k*.024),.012+h*.027));
   }
   pulse(wave,P,clamp(d*.0033,.0045,.026)*(.21+.79*h));
   if(s.time>B.arrivals[1])pulse(green,seq(-B.exitL,0,53,extractorAt),clamp(.0017*d,.0012,.011));
  }
 }
 function update(id,f,s){
  const i=s?.i??-1;active.visible=!!s;
  for(const cap of covers){
   const part=injectorStages.indexOf(cap.userData.chapter);
   cap.visible=!(part===0?i>=0&&i<=6:part<=10?i>=6&&i<=12:i>=11);
  }
  lines.forEach(v=>{v.visible=false;});
  live.forEach(m=>{m.visible=false;m.count=0;});
  if(!s)return;
  if(i<=5)launch(s);else if(i<=10)transfer(s);else if(i<=13)inject(s);else bunches(s);
 }
 update('overview',0,null);
 return {update,active,channels:live,lines,covers,dipoles,ringQuads,tlQuads,kickers,correctors};
}
