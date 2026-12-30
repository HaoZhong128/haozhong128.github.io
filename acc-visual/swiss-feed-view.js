import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedState,allFeedStages,gainMap,chicanes,modulation,separator,compression,dispersion,wake,linearizer} from './swiss-feed.js';
import {feedLine as L,softLine as A,hardLine as B,gunDump,lowDump,BC1,BC2,heater,athosChicane,modDelay,collimator,equipment} from './swiss-feed-orbit.js';
import {clamp,lerp,unit,add,mul,mix,ease,TAU,rad} from './swiss-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('SwissFEL · injector',null),active=group('SwissFEL · injector motion',null);
 const vec=p=>new T.Vector3(...p),quadrupoles=[],bends=[],stations=[],screens=[],rf=[],sources=[],roofs=[];
 const positions=[0,1,2].map(k=>[+(k===0),+(k===1),+(k===2)]);
 const basis=(p,s)=>new T.Matrix4().makeBasis(...positions.map(v=>vec(p.axis(s,v))));
 function at(name,p,s,host=body){
  const g=group(name,'feed',p.at(s),null,host);
  g.quaternion.setFromRotationMatrix(basis(p,s));return g;
 }
 const face=(g,p,r,t,c)=>{
  const f=flange(g,0,r,c,t);f.rotation.y=PI/2;f.position.x=p;return f;
 };
 const cube=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({color:0xffffff,metalness:.39,roughness:.35,side:T.DoubleSide});
 const temp=new T.Object3D(),color=new T.Color();
 function bank(g,items,shape=cube){
  const model=new T.InstancedMesh(shape,mat,items.length);
  for(const [i,[x,y,z,l,h,d,c,a=0,yaw=0]]of items.entries()){
   temp.position.set(x,y,z);temp.scale.set(l,h,d);temp.rotation.set(a,yaw,0,'YXZ');temp.updateMatrix();
   model.setMatrixAt(i,temp.matrix);model.setColorAt(i,color.setHex(c));
  }
  model.computeBoundingSphere();g.add(model);return model;
 }
 function wallShape(ri,ro,span=TAU,segments=24){
  return new T.LatheGeometry([[ri,-.5],[ro,-.5],[ro,.5],[ri,.5],[ri,-.5]].map(v=>new T.Vector2(...v)),
   segments,(TAU-span)/2,span).rotateZ(-PI/2);
 }
 const whole=wallShape(.65,1),cut=wallShape(.65,1,PI),thin=wallShape(.87,1),half=wallShape(.87,1,PI);
 const disk=(g,x,L,r,style,c=brass)=>bank(g,[[x,0,0,L,r,r,c]],style);
 function plinth(g,L,width,h=.174){
  const items=[[0,-h,0,L,.026,width,slate]];
  for(const j of sides)items.push([0,-h-.175,j*width*.31,L*.58,.33,.036,navy]);
  items.push([0,-h-.351,0,L*1.18,.024,width*1.11,teal]);bank(g,items);
 }
 function cover(g,r,L,opacity=.138){
  const h=group('Vacuum jacket','feed',[0,0,0],[1,0,0],g);
  const c=shell(h,r,L,silver,opacity);roofs.push(c);
  for(const j of sides)flange(h,j*L*.48,r,steel,.035*r);return c;
 }
 function pipe(p,a,b,r){
  const pts=line(a,b,Math.ceil((b-a)*4.72)+2,s=>p.at(s));
  const obj=kit.pipe(pts,r,silver,body);Object.assign(obj.material,glass(.17));
 }
 const barrel=wallShape(.76,1,TAU,12),band=wallShape(.84,1,TAU,10);
 const ringBand=wallShape(.27,1,PI),iris=wallShape(.12,1,PI),cerulean=0x187aab;
 const pickups=[],septa=[],poles=[],dcp=[],removable=[],slits=[],kickers=[],tds=[],devices=[];
 const ringG=wallShape(.26,1,PI*1.24,30);
 const emitter=at('SINEG01 · RF photoinjector',L,0);
 rod(emitter,-.000851,0,0,.0035,.0017,dark,'x');
 for(let j=0;j<4;j++)disk(emitter,-.0019-j*.003,.0027,.0033+.0031*j,barrel,j%2?copper:steel);
 bank(emitter,[[.011,0,0,.023,.042,.042,copper],[.052,0,0,.051,.042,.042,copper],
  [.097,0,0,.035,.019,.019,steel],[.149,0,0,.063,.017,.017,brass]],half);
 bank(emitter,[[.024,0,0,.003,.041,.041,brass],[.078,0,0,.003,.041,.041,copper]],iris);
 bank(emitter,[[.059,-.038,-.041,.041,.079,.04,brass],[.059,-.07,-.117,.047,.036,.185,copper],
  [.059,-.07,-.204,.063,.059,.016,marine]]);
 const fieldSolenoid=(g,d,r)=>{
  bank(g,series(17,(t,k)=>[d*(t-.5)*.94,0,0,.053*d,r,r,k%8===0?marine:k%2?copper:brass]),cut);
  bank(g,[[0,-r*1.16,0,d*.45,r*.4,r*2.1,steel],[0,-r*2,0,d*.46,r*1.26,r*.79,slate]]);
 };
 const sink=(g,a,b)=>{
  bank(g,[[0,-.31,0,.6,.27,.36,slate],[0,0,0,.71,.296,.285,navy]]);
  for(let j=0;j<8;j++)disk(g,-.41+j*.03,.016,.158,whole,j%2?brass:copper);
 };
 function buildRF(m,isTDS){
  const {p,x,L:d}=m,g=at(m.id,p,x),isS=m.type.startsWith('S'),isX=m.type.startsWith('X');
  const r=isS?.055:isX?.024:.036,rows=[],rim=[],windows=[];
  // Representative irises along a full length surveyed structure.
  const n=isS?42:isX?29:38;
  for(let i=0;i<n;i++){
   const v=d*((i+.5)/n-.5);
   rows.push([v,0,0,.95*d/n,r,r,isTDS?marine:copper]);
   rim.push([v-.47*d/n,0,0,.07*d/n,.93*r,.93*r,i%5===0?brass:copper]);
   if(!(i%5))windows.push([v,0,0,.111*d/n,1.12*r,1.12*r,steel]);
  }
  bank(g,rows,half);bank(g,rim,iris);bank(g,windows,half);
  const frame=[[0,-.185,0,d*.99,.046,.229,slate],[0,-.223,-.099,d*.99,.035,.031,teal]];
  for(const k of sides){
   frame.push([d*.37*k,-.113,0,.062,.123,.147,steel],[d*.37*k,-.52,0,.103,.671,.088,navy],
    [d*.37*k,-.841,0,.25,.069,.291,steel],
    [d*.464*k,.078,-.067,.048,.058,.138,brass],[d*.464*k,.054,-.024,.051,.066,.044,copper]);
  }
  frame.push([d*.464,.204,-.127,.061,.317,.049,brass],[d*.464,.354,-.263,.071,.071,.331,copper],
   [d*.464,.354,-.421,.117,.11,.013,navy],[d*.464,.354,-.464,.09,.086,.099,marine]);
  bank(g,frame);
  (isTDS?tds:rf).push({m,p,g,x});
 }
 function magneticLens(m,g){
  const {p,x,L:d,kind:k}=m,rows=[];
  const n=k==='MSEX'?6:k==='MCOR'?2:4,r=m.sec==='SINEG01'?.047:d>.23?.129:.086;
  const base=k==='MQSK'?0:k==='MCOR'?PI*.5:PI/n;
  for(let j=0;j<n;j++){
   const a=base+TAU*j/n;
   const bar=(u,h,w,c)=>rows.push([0,u*r*cos(a),u*r*sin(a),d,h*r,w*r,c,a]);
   bar(.89,.224,n===6?1.02:1.28,k==='MSEX'?jade:navy);
   bar(.595,.437,.217,steel);bar(.588,.282,.479,j%2?marine:brass);
  }
  bank(g,rows);
  if(k==='MQUA'||k==='MQSK')quadrupoles.push({m,p,x,g});
 }
 function bpm(m,g){
  const {p,x,L:d}=m,r=m.kind==='DBAM'?.047:.031;
  disk(g,0,d*.94,r,half,steel);
  bank(g,series(6,(u,j)=>[d*.87*(u-.5),0,0,d*.063,1.08*r,1.08*r,j%5?brass:navy]),half);
  const bars=[];
  for(let j=0;j<4;j++){
   const a=j*PI/2;
   bars.push([0,.79*r*cos(a),.79*r*sin(a),d*.53,.119*r,.31*r,copper,a]);
   bars.push([0,1.28*r*cos(a),1.28*r*sin(a),d*.26,.65*r,.316*r,navy,a]);
  }
  bank(g,bars);stations.push({p,x,g,m});
 }
 function screen(m,g){
  const r=m.type.includes('120')?.079:.028,d=m.L;
  disk(g,0,d*.84,r*1.21,half,steel);
  const rows=[[0,.135,0,.027,.127,.028,navy],[0,.219,0,.064,.072,.055,marine],
   [0,.004,-.146,.047,.043,.211,teal],[0,.004,-.274,.069,.061,.058,slate]];
  bank(g,rows);const plate=box(g,0,.071,0,.002,.047,r*1.29,jade);
  plate.rotation.y=-PI/4;screens.push({g,m,plate});
 }
 function chicane(m,p,x,d){
  const g=at(m.id,p,x),id=m.sec;
  const color=id==='SINLH02'?teal:p===A?jade:marine;
  const w=d<.17?.066:d<.65?.112:.142;
  const h=m.roll?.058:.034;
  const segment=k=>[[0,k*h,0,d,h*.64,w*1.34,steel],[0,k*h*1.64,0,d*.98,.56*h,w*1.86,brass],[0,k*h*2.53,0,d,h*1.19,w*2.37,color]];
  bank(g,segment(-1));const roof=bank(g,segment(1));
  bank(g,[[0,0,-w*1.14,d,5.91*h,.39*w,color]]);
  plinth(g,d,w*2.23,.068+h*2.74);bends.push({p,m,g,x,roof});
 }
 function res(m,g){
  const ac=m.kind==='MKAC',d=m.L;
  const bars=[[0,-.091,0,d,.047,.295,navy]];
  for(const k of sides){
   bars.push([0,0,.083*k,d,.131,.043,ac?marine:teal],[0,0,k*.049,d,.071,.024,copper],
    [k*d*.35,.139,-.089,d*.111,.239,.039,brass],[k*d*.35,.259,-.089,d*.142,.041,.091,steel]);
   if(ac)bars.push([k*.329,.292,-.183,.191,.074,.198,navy],[k*.329,.291,-.29,.101,.066,.06,brass]);
  }
  bank(g,bars);kickers.push({m,g});
 }
 const lam=at('Lambertson · AFS',B,274.531);
 disk(lam,0,.76,.005,wallShape(.8,1,PI,24),steel);
 bank(lam,[[0,-.027,0,.76,.044,.159,navy],[0,0,-.034,.76,.011,.055,steel],
  [0,.0055,-.009,.76,.001,.067,copper],[0,.021,-.012,.76,.012,.082,steel],
  [0,.047,-.012,.76,.039,.137,brass],[0,.093,-.012,.76,.052,.174,marine],
  [0,.026,-.093,.76,.188,.034,marine]]);
 plinth(lam,.708,.211,.105);septa.push(lam);
 for(const p of [L,A,B])for(const m of p.bends)if(m.sec!=='S20SY02')chicane(m,p,m.s,m.L);
 function aperture(m,g){
  const d=m.L,vertical=m.type==='VERT-COL'||m.kind==='DHVS',gap=m.kind==='VCOL'?.005:.006;
  const bars=[];
  for(const k of sides){
   bars.push([0,0,k*(gap+.018),d,.043,.036,copper],[0,0,k*.076,d*.849,.071,.064,navy],
    [0,0,k*.136,Math.max(.018,d*.236),.026,.059,steel],[0,0,k*.189,.071,.055,.058,marine]);
  }
  if(vertical)g.rotateX(PI/2);bank(g,bars);slits.push({m,g,vertical,gap});
 }
 function modulator(m,g){
  const h=m.kind==='UIND',d=m.L,n=h?16:2,rows=[];
  for(const k of sides){
   rows.push([0,k*.062,0,d,.037,.112,navy],[0,k*.094,0,d,.028,.143,teal]);
   for(let j=0;j<n;j++)rows.push([d*((j+.5)/n-.5),k*.024,0,.976*d/n,.037,.081,j%2?marine:copper]);
  }
  bank(g,rows);poles.push({m,g});
 }
 function corrugations(m,g){
  const d=m.L,z=m.type.endsWith('V');
  for(const k of sides){
   const a=[];
   for(let j=0;j<74;j++)a.push([d*((j+.5)/74-.5),0,k*.008,d*.0073,.039,.007,copper]);
   a.push([0,0,k*.021,d,.06,.019,brass],[0,0,k*.058,d*.607,.089,.05,navy],
    [0,0,k*.104,.127,.074,.061,steel]);
   bank(g,a);
  }
  if(z)g.rotateX(PI/2);dcp.push({m,g});
 }
 for(const m of gainMap)buildRF(m,false);
 for(const m of equipment){
  const {id,p,x,L:d,kind:k,sec}=m;
  if(!d||k==='RACC'||k==='RGUN'||k==='MREF')continue;
  if(k==='MBND'){
   if(m.roll||sec==='S10MA01')chicane(m,p,x,d);
   else if(sec==='SINEG01'||sec==='S10DI01'){
    const g=at(id,p,x);
    bank(g,[[0,-.08,0,d,.103,.337,teal],[0,-.162,0,d,.061,.376,navy],[0,.048,-(m.deg<0?.13:-.13),d,.165,.044,marine]]);
    disk(g,0,d,.028,half,steel);bends.push({p,m,x,g});
   }
   continue;
  }
  if(k==='RTDS'){buildRF(m,true);continue;}
  const g=at(id,p,x);devices.push({g,m});
  if(k==='MSOL')fieldSolenoid(g,d,x<0?.047:x<1?.074:.101);
  else if(['MQUA','MSEX','MQSK','MCOR'].includes(k))magneticLens(m,g);
  else if(k==='DBPM'||k==='DBAM')bpm(m,g);
  else if(k==='DSCR')screen(m,g);
  else if(k==='DCOL'||k==='VCOL'||k==='DHVS')aperture(m,g);
  else if(k==='MKDC'||k==='MKAC')res(m,g);
  else if(k==='UDCP')corrugations(m,g);
  else if(k==='UMOD'||k==='UIND')modulator(m,g);
  else if(k==='SDMP')sink(g);
  else if(['SSTP','DSFH','DSFV','DFCP','DWSC','DWSS','DCKR','MBNP'].includes(k)){
   disk(g,0,d*.976,.043,half,steel);
   bank(g,[[0,.112,0,.021,.12,.024,slate],[0,.188,0,.075,.034,.064,teal],
    [0,.064,0,d*.79,.027,.083,k==='SSTP'?brass:navy]]);
   removable.push({m,g});
  }else{
   disk(g,0,d,.045,cut,navy);disk(g,0,d*.54,.051,half,brass);
   bank(g,[[0,-.035,-.069,.028,.047,.093,steel],[0,-.035,-.139,.067,.064,.067,marine]]);
   pickups.push({m,g});
  }
 }
 const plate=screens.find(v=>v.m.id==='SINDI02-DSCR075').plate;
 for(const [p,a,b,w]of [[L,.18,L.hi,.009],[A,274.15,275.12,.0038],[A,275.12,A.hi,.008],
  [B,B.lo,274.15,.017],[B,274.15,275.12,.0038],[B,275.12,B.hi,.008],
  [gunDump,gunDump.lo,3.26,.01],[lowDump,lowDump.lo,118.659,.011]])pipe(p,a,b,w);
 const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const blueHead=particles(540,0x0976e4,.97,18),tail=particles(248,0xfb8019,.95),
  head=particles(320,0x00846b,.93),excite=particles(535,0xf9a32f),field=particles(552,indigo),
  halo=particles(320,0x009bc8,.73),white=particles(248,0x008681,.93,20),trail=particles(229,blue,.56),
  reject=particles(312,0xd33549,.85);

 const size=(s,k=.00276,hi=.038)=>clamp(s.distance*k,.000037,hi);
 const ring=(p,x,r,t)=>series(162,u=>p.local(x+.012*cos(9*TAU*(u+t)),r*cos(TAU*u),r*sin(TAU*u)));
 const irisTrail=particles(256,0xf7a826,.9,24),voltage=particles(256,0x105ce1,.9,23);
 const guides=chicanes.map(c=>path(line(c.a,c.b,118,c.p.at),blue,.62));
 const up=path(line(A.lo,338.9,285,A.at),teal,.69),through=path(line(B.lo,338.9,198,B.at),blue,.6);
 const folded=(x,start,p,period)=>.0023*sin(TAU*(x-start)/period)*ease(x,start,start+.05)*(1-ease(x,p-.05,p));
 function light(s){
  const {x,t,i,f}=s,b=[],e=[],a=[];
  for(let j=0;j<167;j++){
   const u=j/167,w=.00123*sqrt(u),y=w*sin(2.4*j),z=w*cos(2.4*j);
   const v=frac(j/167+1.1*f);
   if(i===0) {
    const d=.011*v*(1-.96*t);
    b.push([d,w*sin(j)*.789,z+.00086*d]);
   }else{
    b.push([.00008,y,z]);
    const h=x*(1-.36*frac(.797*j));
    const r=1+2*ease(h,.008,.152);
    a.push([h,r*y,r*z]);e.push([.0001+.016*v,.0028*sin(j),.0028*cos(j)]);
   }
  }
  pulse(field,b,size(s,.0027));pulse(blueHead,a,size(s,.0033));
  if(e.length)pulse(excite,e,size(s,.0024));
 }
 function beam(s){
  const {x,p,t,f,distance:D,i}=s;
  const radius=size(s,.00287,.048),span=Math.min(.15,D*.051);
  const spread=i<=4?.0027+Math.max(0,.28-Math.abs(x-.134))*.011:.00082;
  const lens=Math.max(.64,1+.406*cos(11*x)*ease(s.distance,.067,.567));
  const w=clamp(spread*1.092,radius*.69,radius*1.98);
  function wave(u){
   if(i===14||i===15)return folded(u,16.93,17.33,.05);
   if(i===59)return folded(u,340.72,342.53,.2);
   if(i===67)return folded(u,413.93,415.74,.2);
   return 0;
  }
  const points=series(133,(u,j)=>{
   const a=j*2.39996+f*TAU,r=w*sqrt(frac(.82*j)),v=clamp(x+span*(u-.5),p.lo,p.hi);
   return p.local(v,r*lens*sin(a)+wave(v),r/lens*cos(a));
  });
  pulse(blueHead,points,radius);
  pulse(trail,line(Math.max(p.lo,x-Math.min(D*.392,2.62)),x,201,u=>p.local(u,wave(u))),radius*.63);
  if(i===43||i===44||i===45){
   const a=series(107,(u,j)=>x+8.39419>B.lo?B.local(x+8.39419+span*(u-.5),w*cos(j),w*sin(j)):L.local(x+8.39419+span*(u-.5),w*cos(j),w*sin(j)));
   pulse(voltage,a,radius*1.17);
  }
 }
 function rfField(s){
  const {x,p,f,distance:D}=s;
  const m=gainMap.find(m=>m.p===p&&x>m.a-.12&&x<m.b+.12);
  if(!m||m.gain===0)return;
  const a=[],b=[],pitch=.299792458/m.freq;
  for(let k=0;k<208;k++){
   const v=x+Math.min(.77,.61*D)*(k/207-.5);
   if(v<m.a||v>m.b)continue;
   const amp=cos(TAU*((v-x)/pitch-f)+(m.gain<0?PI:0));
   for(const h of sides)(amp>0?a:b).push(p.local(v,h*(.004+.014*Math.abs(amp)),.002*cos(k)));
  }
  pulse(excite,a,size(s,.00256,.00431));pulse(field,b,size(s,.00256,.00431));
 }
 function heat(s){
  const {x,p,f,distance:D,i}=s,b=[],a=[];
  const d=i===14?.27:.69;
  for(let j=0;j<168;j++){
   const u=frac(1.53*f+j/168),v=x+d*(u-.5);
   if(i!==15||v<18.3)a.push([v,.0042*sin(TAU*8*u),.0200596]);
   const shift=modulation(u)+1.7*ease(v,17.6,18.33)*sin(5.7*j);
   b.push(p.local(v,.00181*shift,.0014*cos(j*2.4)));
  }
  if(i<15)pulse(excite,a,size(s,.00267));
  pulse(head,b,size(s,.00275));
 }
 function spread(s,c){
  const {x,p,t,f,i,distance:D}=s;
  const a=[],b=[],d=[],e=[],u=dispersion(c,x);
  const filter=i===23||i===57||i===77||i===85;
  const err=filter?.0032:Math.min(.012,D*.014);
  const off=c===BC1||c===BC2?compression(c,x):0;
  const split=Math.min(.084,D*.174)*(1-.87*off);
  const delta=c===athosChicane?-1:1;
  for(let j=0;j<149;j++){
   const v=frac(f+j/149),y=clamp(x+(v-.5)*Math.min(D*.622,4.14),p.lo,p.hi);
   const hz=delta*(i===57||i===77?1:dispersion(c,y))*err;
   a.push(p.local(y,hz,.00071*sin(j*.5)));b.push(p.local(y,-hz,.00071*cos(j*.5)));
  }
  for(let j=0;j<64;j++){
   const h=.00092*sin(j*2.409),z=.00091*cos(j*2.409);
   a.push(p.local(x+split*.5,h+u*err,z));b.push(p.local(x-split*.5,h-u*err,z));
  }
  if(filter){
   const atx=i===23?73.495:i===57?333.116:i===77?367.96:464.131;
   for(let j=0;j<98;j++)for(const h of sides){
    const v=frac(1.53*f+j/98),y=atx-Math.min(.324,D*.52)*v;
    d.push(i===77?p.local(y,.001*cos(j),h*.007):p.local(y,h*.007,.001*sin(j)));
   }
  }
  if(i===38)for(let j=0;j<135;j++){
   const v=frac(1.6*f+j/135);
   e.push(p.local(x-.264*v,.047*sin(v*PI),.013*cos(j*.917)));
  }
  const r=size(s,.0022,.0046);
  pulse(head,a,r);pulse(tail,b,r);pulse(reject,d,r);pulse(field,e,r);
 }
 function diagnostic(s){
  const {i,x,t,f,distance:D}=s,b=[],a=[],d=[];
  if(i===29){
   pulse(white,ring(L,x,.026,f),size(s,.00213));return;
  }
  for(let j=0;j<212;j++){
   const dt=j/211-.5,u=i===28?Math.min(x,90.467):x-.124*dt;
   const y=dt*.036*ease(u,84.5,90.466)+.00094*cos(j*2.4);
   (dt<0?a:b).push(L.local(u,.00076*sin(j*2.4),y));
  }
  if(i===28&&s.q>.95)for(let j=0;j<126;j++){
   d.push(L.local(90.469,-.161*frac(1.8*f+j/126),.019*sin(j*2.4)));
  }
  const r=size(s,.00231,.0047);
  pulse(head,a,r);pulse(tail,b,r);pulse(excite,d,size(s,.00234,.00232));
 }
 function switching(s){
  const {x,p,t,f,i,idx,distance:D}=s;
  const a=[],b=[],d=[],e=[],h=idx===3?-1:1;
  up.visible=through.visible=true;
  if(x<269){
   for(const {m}of kickers)for(let j=0;j<65;j++){
    const v=frac(j/65+1.18*f),w=m.x+m.L*.79*(frac(j*.61)-.5);
    const ac=m.kind==='MKAC';
    (ac?a:b).push(B.local(w,.033*(v-.5)*(ac?h:1)*2,.023+.018*cos(.41*j)));
    d.push(B.local(w,.0012*sin(2.4*j),.063*((ac?h:1)*(v-.5))));
   }
   pulse(irisTrail,a,size(s,.00247));pulse(halo,b,size(s,.00269));pulse(field,d,size(s,.00207));
  }else if(x<276){
   for(let j=0;j<127;j++){
    const y=x+(frac(j/127+1.27*f)-.5)*Math.min(.57,D*.712);
    if(y<274.15||y>274.91)continue;
    d.push(A.local(y,.0045*cos(j*2.4),.0074*(frac(.61*j+f)-.5)));
   }
   pulse(excite,d,size(s,.00243,.00117));
  }
  for(let j=0;j<178;j++){
   const v=x+Math.min(D*.453,.716)*(frac(j/178+f)-.5);
   e.push(p.local(v,.000424*sin(j*2.4),.00042*cos(j*2.4)));
  }
  pulse(idx===3?voltage:white,e,size(s,.00192,.00377));
 }
 function wakeField(s){
  const {x,p,f,distance:D}=s;
  const m=dcp.find(v=>v.m.p===p&&Math.abs(v.m.x-x)<.521);
  const vertical=m?.m.type.endsWith('V')??s.i===60;
  const b=[],d=[];
  for(let j=0;j<194;j++){
   const v=frac(j/194+1.7*f),u=x-v*Math.min(.86,D*.39),k=wake(v),z=.00383*sin(TAU*9*v)*k;
   (k>.51?d:b).push(vertical?p.local(u,.00068*sin(j),z):p.local(u,z,.00068*sin(j)));
  }
  pulse(excite,b,size(s,.00209,.00198));pulse(field,d,size(s,.00212,.00198));
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const q of channels){q.count=0;q.visible=false;}
  for(const q of curves)q.visible=false;
  for(const {p,x,roof}of bends)if(roof)roof.visible=!(s&&s.p===p&&Math.abs(x-s.x)<Math.max(.98,s.distance*.67));
  plate.position.y=s?.i===28?0:s?.i===29?.071*ease(f,0,.67):.071;
  if(!s)return;
  const {i,x,p,distance:D}=s;
  if(i<2){light(s);return;}
  if(i>=27&&i<=29){diagnostic(s);return;}
  if(s.comp)guides[chicanes.indexOf(s.comp)].visible=true;
  beam(s);
  if(i>=45&&i<=55||i>=70&&i<=74){switching(s);return;}
  if(i>=13&&i<=15){heat(s);return;}
  if(i>=21&&i<=25||i>=35&&i<=39||i===57||i===77||i>=83&&i<=88||i===65||i===66){
   spread(s,i<26?BC1:i<40?BC2:i<68?athosChicane:collimator);return;
  }
  if(i===60||i===61||i===63||i===80||i===81){wakeField(s);return;}
  if([4,6,8,12,20,26,40,82,89].includes(i)){
   pulse(field,ring(p,x,.022,f),size(s,.00247,.0041));return;
  }
  if(i===5){
   pulse(field,series(126,(u,j)=>L.local(x+.13*(.5-frac(u+1.4*f)),.00081*cos(j),.00081*sin(j))),size(s,.0027,.003));return;
  }
  if(i===3||i===10||i===41||i===86||i===90){
   const w=i===86?3:2,r=i===3?.027:.044;
   pulse(halo,series(218,u=>p.local(x+r*3*(u-.5),r*sin(TAU*(w*u+f)),r*cos(TAU*(w*u+f)))),size(s,.00229,.0042));
   return;
  }
  rfField(s);
 }
 const tags='260 nm|e⁻|6 MeV|Bz|WCM|UV|ICT|30°|28 ns|S1|Bz|125 MeV|BAM|4.1°|U50|σE|S3|335 MeV|12 GHz|320 MeV|Δt|BC1|η|δ|R₅₆|360 fs|THz|TDS|DSCR|RF off|5.7 GHz|S10CB01|20°|L1|2.1 GeV|BC2|η|Δt|CSR|20 fs|IR|Q|L2|8.39 m|3.15 GeV|28 ns|17.85 MHz|DC|1.8 mrad|Δy|10 mm|2°|1°|5°|0.108°|Δy = 0|2.5°|δ|3.759 m|U200|V|H|SATCB01|V + H|SSTP|2.3°|0°|U200|0.1°|Athos|100 Hz|0 mrad|Ø 8 mm|B ≈ 0|Δz|L3|S30CB06|V|5.8 GeV|TDS|H|V|BAM|1°|η|E-COL|S|η′|η ≈ 0|ICT|Q|Aramis'.split('|');
 for(const [i,id]of allFeedStages.entries()){
  const q=feedState(id,1);mark(tags[i],tags[i],add(q.focus,q.p.axis(q.x,[0,.143*q.distance,.045*q.distance])),id,id);
 }
 update('',0,null);
 return {body,active,update,devices,rf,bends,quadrupoles,stations,slits,poles,plate,screens,kickers,septa,tds,dcp};
}
