import {softState,softStages,softText,softOrbit} from './sac-soft.js';
import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedState,allFeedStages,gate,chopper,rfShift,beta,linError,energy,lengthAt,transfer,rfEnvelope,chargeAt,slide,csr,dba} from './sac-feed.js';
import {feedLine as L,bl1Line as U,bl2Line as A,bl3Line as B,xsbt as X,BC1,BC2,BC3,BC4,mid,compressors,dogleg,doglegQ,gun,modules,softModules,scssU,bl1First,bl1Second} from './sac-feed-orbit.js';
import {clamp,lerp,unit,add,mul,mix,ease,TAU,rad} from './sac-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('SACLA · injector',null),active=group('SACLA · injector motion',null);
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
  const pts=line(a,b,Math.ceil((b-a)*1.85)+2,s=>p.at(s));
  const obj=kit.pipe(pts,r,silver,body);Object.assign(obj.material,glass(.17));
 }
 const barrel=wallShape(.76,1,TAU,12),band=wallShape(.84,1,TAU,10);
 function quad(p,x,w=.156,name='Q'){
  const g=at(name,p,x),rows=[];
  for(let j=0;j<4;j++){
   const a=j*PI/2+PI/4;
   const bar=(r,h,d,c)=>rows.push([0,r*w*cos(a),r*w*sin(a),w*1.59,h*w,d*w,c,a]);
   bar(.67,.232,1.17,navy);bar(.369,.413,.192,steel);bar(.435,.194,.422,j%2?teal:brass);
  }
  bank(g,rows);quadrupoles.push({p,g,x});
 }
 function bpm(p,x,r=.034,name='BPM'){
  const g=at(name,p,x);
  disk(g,0,.077,r,half,steel);
  for(const j of sides)face(g,j*.043,r,.003,marine);
  const bars=[];
  for(let j=0;j<4;j++){
   const a=j*PI/2;
   bars.push([0,.72*r*cos(a),.72*r*sin(a),.052,.094*r,.36*r,copper,a]);
   bars.push([0,1.25*r*cos(a),1.25*r*sin(a),.023,.64*r,.327*r,navy,a]);
  }
  bank(g,bars);stations.push({p,x,g});
 }


 const scss=at('SCSS+ · BL1 · independent accelerator',U,U.lo);
 const ringBand=wallShape(.27,1,PI),iris=wallShape(.12,1,PI),cerulean=0x187aab;
 function ct(p,x,label='CT'){
  const g=at(label,p,x);
  disk(g,0,.023,.045,barrel,navy);
  for(const j of sides)disk(g,j*.018,.01,.041,band,copper);
  box(g,0,.059,0,.043,.043,.037,teal);
  rod(g,0,.088,0,.009,.023,silver,'y');
  stations.push({p,x,g});
 }
 function guide(p,x,d,c=brass){
  const g=at('Magnetic lens',p,x);
  bank(g,series(9,(t,j)=>[d*(t-.5),0,0,d/9,.071,.071,j===0||j===8?navy:c]),half);
  bank(g,[[0,-.085,0,d,.04,.19,slate],[0,-.183,0,d*.68,.176,.078,steel]]);
 }
 function thermionic(p,base){
  const emitter=at('CeB₆ · 500 kV',p,base);
  rod(emitter,-.00049,0,0,.0015,.00098,0x44346b,'x');
  face(emitter,0,.0021,.00027,copper);
  for(let j=0;j<7;j++)rod(emitter,-.0029-.004*j,0,0,.006+.00132*j,.0039,j%2?steel:ceramic,'x');
  kit.pipe(series(90,t=>[-.0017,.0033*t*cos(6*TAU*t),.0033*t*sin(6*TAU*t)]),.000211,orange,emitter);
  for(let i=0;i<7;i++)disk(emitter,.008+.005*i,.0031,.018+.0005*i,half,ceramic);
  const a=at('Extraction anode',p,base+gun.anode);
  for(let i=0;i<4;i++)disk(a,.005*i,.00492,.013+.007*i,ringBand,i%2?steel:copper);
  face(a,-.0007,.012,.001,slate);cover(a,.047,.106);
  ct(p,base+.352);
  const c=at('Fast chopper',p,base+gun.chopper);
  disk(c,0,.207,.051,half,marine);
  for(const k of sides){
   box(c,0,0,k*.018,.174,.039,.004,brass);
   box(c,0,-.053,k*.019,.104,.052,.036,navy);
   rod(c,-.049,.033,k*.023,.009,.062,ceramic);
   rod(c,-.049,.072,k*.023,.009,.022,copper);
  }
  const limit=at('Chopper collimator',p,base+gun.aperture);
  disk(limit,0,.039,.037,wallShape(.117,1,TAU,26),brass);
  face(limit,0,.038,.004,slate);
  guide(p,base+1.003,.058);
 }
 function cavity(p,name,x,d,r,color){
  const g=at(name,p,x);
  for(const k of sides){
   disk(g,d*.465*k,.07*d,r,iris,color);
   disk(g,d*.265*k,.37*d,.39*r,ringBand,brass);
   face(g,d*.51*k,.42*r,.026*r,slate);
   box(g,0,-r*.55,k*r*.84,.091*d,.93*r,.224*r,marine);
  }
  disk(g,0,.873*d,r,half,copper);cover(g,r*1.024,d,.105);
  rod(g,0,r*.917,-.416*r,r*.12,r*.664,silver);
  box(g,0,r*1.33,-r*.59,.24*d,.15*r,.47*r,teal);
  plinth(g,d*.758,r*1.84,r*1.18);return g;
 }
 for(const p of [L,U]){
  thermionic(p,p.lo);
  cavity(p,'SHB · 238 MHz',p.lo+gun.shb,.51,.294,navy);
  cavity(p,'Booster · 476 MHz',p.lo+gun.boost,.4,.168,marine);
  pipe(p,p.lo+.066,p.lo+1.129,.011);pipe(p,p.lo+1.667,p.lo+2.783,.012);
  guide(p,p.lo+2.203,.095);guide(p,p.lo+2.58,.127);
 }
 ct(L,1.849);ct(L,3.78);ct(L,11.78);
 for(const x of [2.763,4.529,7.481])bpm(L,x,.028);
 for(const x of [2.02,4.02,7.33,9.958,11.92]){
  const g=at('SCM · retracted',L,x);disk(g,0,.054,.038,barrel,steel);
  rod(g,0,.079,0,.017,.087,navy);box(g,0,.126,0,.056,.067,.059,teal);
 }
 const roundSlit=(p,x,r)=>{
  const g=at('Collimator',p,x);
  disk(g,0,.045,.039,wallShape(r/.039,1,PI,20),steel);face(g,0,r,.001,brass);
 };
 for(const x of [2.441,11.18,11.53])roundSlit(L,x,.0068);
 for(const x of [4.125,4.312])guide(L,x,.067);
 cavity(L,'L-COR · 1428 MHz',gun.lcor,.115,.084,teal);
 pipe(L,3.221,4.64,.012);pipe(L,6.714,7.623,.012);pipe(L,9.704,10.08,.012);pipe(L,10.76,13.02,.013);
 const aps=[];
 for(const [i,centre]of gun.aps.entries()){
  const g=at('L-APS '+(i+1),L,centre),cells=[],walls=[];
  for(let j=0;j<19;j++){
   const x=(j-9)*.105;
   cells.push([x,0,0,.103,.107,.107,j===9?marine:copper]);
   walls.push([x-.05,0,0,.005,.098,.098,j===9?navy:brass]);
  }
  bank(g,cells,half);bank(g,walls,iris);
  for(const k of sides){
   box(g,0,0,k*.147,.099,.092,.117,marine);
   box(g,0,0,k*.216,.124,.11,.023,brass);
   face(g,k*1.011,.098,.006,slate);
  }
  box(g,0,0,-.33,.096,.095,.207,steel);
  box(g,0,.148,-.392,.101,.343,.108,steel);
  plinth(g,1.85,.274,.192);aps.push(g);
 }
 for(const k of sides){
  const pts=[[.202,k*.35,-.376],[6.749,k*.35,-.376],[6.749,k*.35,.376],[.202,k*.35,.376],[.202,k*.35,-.376]];
  kit.pipe(pts,.0061,teal,body);
 }
 for(const x of [6.821,6.995,7.17,10.91,12.583,12.813])quad(L,x,.088,'Injector Q');
 const cor=at('C-COR · 5712 MHz',L,gun.ccor);
 bank(cor,series(26,(u,j)=>[(u-.5)*.547,0,0,.021,.04,.04,j%2?brass:copper]),half);
 bank(cor,series(26,u=>[(u-.5)*.547+.01,0,0,.002,.039,.039,brass]),iris);
 for(const j of sides)box(cor,j*.255,.071,0,.046,.083,.053,marine);
 cavity(L,'BATM · timing',gun.batm,.102,.054,navy);
 const choke=group('C-band · choke-mode cells','feed',[0,0,0],null,body);
 bank(choke,series(89,(u,j)=>[.034+1.731*u,0,0,.0192,.032,.032,j%2?brass:copper]),half);
 bank(choke,series(89,u=>[.042+1.731*u,0,0,.0024,.032,.032,copper]),iris);
 bank(choke,series(89,u=>[.034+1.731*u,0,0,.009,.042,.042,navy]),cut);
 const second=new T.Group();second.position.x=1.94;
 for(const m of choke.children)second.add(m.clone());
 choke.add(second);
 const softRF=[];
 function buildRF(p,m){
  const soft=p===U,C=m.band==='C',len=m.b-m.a;
  const g=at(m.name,p,m.a),rows=[],skin=[],rims=[];
  const r=C?.042:.058;
  for(const col of m.cols){
   const x=col.a-m.a;
   skin.push([x+col.L*.5,0,0,col.L-.041,r,r,copper]);
   for(let j=0;j<=10;j++)rims.push([x+.0192+(col.L-.0384)*j/10,0,0,j===0||j===10?.034:.006,r*(j===0||j===10?1.34:1.032),r*(j===0||j===10?1.34:1.032),j%2?brass:steel]);
   rows.push([x+.086,.106,0,.059,.125,.061,marine],[x+.086,.191,-.079,.066,.059,.216,brass],
    [x+col.L-.11,-.079,-.039,.101,.077,.064,navy]);
  }
  for(const j of sides)rows.push([len*(.50+j*.36),-.116,0,.068,.156,.161,steel],
   [len*(.5+j*.36),-.502,0,.11,.62,.128,marine],[len*(.5+j*.36),-.831,0,.202,.049,.327,slate]);
  rows.push([len*.5,-.202,0,len,.063,.242,slate],[len*.5,-.282,-.091,len,.096,.051,teal],
   [len*.33,.19,-.19,len*.68,.057,.063,brass],[1.38,.442,-.189,.06,.501,.062,copper],
   [1.38,.692,-.359,.083,.071,.389,brass],[.794,.717,-.523,1.177,.099,.075,brass],
   [.224,.493,-.523,.175,.533,.182,marine],[.224,.132,-.523,.348,.265,.351,navy]);
  const drivers=[];
  for(let j=0;j<6;j++)drivers.push([.224,.285+.073*j,-.523,.066,.113,.113,j%2?marine:slate]);
  for(const j of sides){
   drivers.push([1.38+j*.162,.849,-.524,.265,.126,.126,marine],
    [1.38+j*.162,.994,-.524,.043,.129,.129,steel],[1.38+j*.162,1.057,-.524,.089,.047,.047,brass]);
  }
  const conductors=bank(g,drivers,barrel);
  for(let i=0;i<drivers.length;i++){
   const [x,y,z,a,r1,r2]=drivers[i];
   temp.position.set(x,y,z);temp.rotation.set(0,0,PI/2);temp.scale.set(a,r1,r2);temp.updateMatrix();conductors.setMatrixAt(i,temp.matrix);
  }
  conductors.computeBoundingSphere();
  bank(g,rows);bank(g,rims,barrel);
  const wall=bank(g,skin,band);
  (soft?softRF:rf).push({p,m,g,wall});
  if(C&&p===L)sources.push(g);
  quad(p,m.b+.212,.104,'Lens · '+m.name);bpm(p,m.b+.413,.027);
 }
 for(const m of modules)buildRF(L,m);
 for(const m of softModules)buildRF(U,m);
 for(const [a,b]of [[17.31,50.09],[65.63,120.09],[135.49,193.32],[200.84,382]])pipe(L,a,b,.012);
 const kicker=at('Pulsed switch · 0° / ±1.5°',B,dogleg[0]);
 for(const k of sides){
  box(kicker,0,k*.075,0,1.101,.067,.228,navy);
  box(kicker,0,k*.038,0,1.081,.024,.152,brass);
  box(kicker,0,0,k*.147,1.101,.21,.069,marine);
 }
 plinth(kicker,1.064,.36,.137);
 function bend(p,m){
  const g=at(m.label,p,m.s),family=m.section,base=family==='DBA'?marine:family==='BL3'?0x17539b:teal;
  const r=m.L>1?.142:.101;
  const rows=k=>[[0,k*.048,0,m.L,.041,r*1.55,steel],
   [0,k*.081,0,m.L,.032,2.22*r,brass],[0,k*.119,0,m.L,.058,2.73*r,base]];
  bank(g,rows(-1));const roof=bank(g,rows(1));
  box(g,0,0,-r*1.179,m.L,.259,.39*r,base);
  plinth(g,m.L,r*2.45,.19);bends.push({p,m,g,roof});
 }
 for(const p of [L,A,B,X,U])for(const m of p.bends)if(m.label!=='Kicker')bend(p,m);
 const slits=[];
 function cutEnergy(p,c,gap){
  const g=at(c.name+' · dispersive slit',p,c.mid);
  for(const j of sides){
   box(g,0,0,j*(gap+.023),.023,.061,.046,copper);
   box(g,0,0,j*.108,.061,.085,.119,marine);
   rod(g,0,0,j*.184,.017,.078,steel,'z');
  }
  slits.push(g);
 }
 for(const c of [...compressors,mid,BC4,bl1First,bl1Second]){
  const p=c===BC4?B:c===bl1First||c===bl1Second?U:L;
  const v=kit.pipe(line(c.a,c.b,112,s=>p.at(s)),.0123,silver,body);Object.assign(v.material,glass(.223));
  for(const j of sides)quad(p,c.mid+j*(c===BC1?.265:.375),.105,c.name+' · Q');
  cutEnergy(p,c,c===BC1?.0038:c===BC4?.0033:.0056);
  const long=c.s[1]-c.s[0];
  for(const j of [0,2]){
   const atx=c.s[j]+long*.525;
   bpm(p,atx,.031);
   if(long>2.2){quad(p,atx+.47,.117,'Matching');ct(p,atx-.54);}
  }
 }
 const tds=[];
 for(let j=0;j<2;j++){
  const x=136.96+2.02*j,g=at('C-band deflector '+(j+1),L,x);
  bank(g,series(49,(u,k)=>[(u-.5)*1.78,0,0,.035,.077,.077,k%2?brass:copper]),half);
  for(const k of sides)box(g,k*.797,.114,0,.097,.11,.097,marine);
  plinth(g,1.731,.213,.147);tds.push(g);
 }
 const diag=at('YAG · diagnostic shots',L,140.58);
 const plate=box(diag,0,0,0,.003,.07,.066,teal);plate.rotation.y=-PI/4;
 rod(diag,.02,0,-.111,.033,.087,slate,'z');box(diag,.02,0,-.169,.086,.074,.063,marine);
 rod(diag,0,.127,0,.019,.105,steel);box(diag,0,.204,0,.091,.052,.075,navy);
 const alignment=at('Orbit alignment',L,379.83);
 const poles=[];
 for(const k of sides)for(let j=0;j<44;j++)poles.push([.038*(j-21.5),k*.046,0,.036,.058,.122,j%2?marine:brass]);
 bank(alignment,poles);
 const preline=at('C-band electronics · split trigger',L,346.31);
 for(let j=0;j<5;j++){
  const x=(j-2)*.158;
  box(preline,x,.163,.492,.146,.337,.114,marine);
  for(let k=0;k<3;k++)box(preline,x,.214-.062*k,.552,.121,.038,.023,k%2?teal:navy);
 }
 for(const p of [A,B,X]){
  const v=kit.pipe(line(382,p.hi,p===X?87:257,s=>p.at(s)),.017,silver,body);Object.assign(v.material,glass(.244));
 }
 for(const x of [...doglegQ,455.9,458.51,464.42,469.5,474.8,477.51]){
  quad(A,x,.123,'BL2 · Q');bpm(A,x+.38);
 }
 for(const x of [388.33,396.07,397.41,400.61,427.81,431.59,435.42,438.71,444.36,449.55,453.25,456.36,458.43]){
  quad(B,x,.139,'BL3 · Q');bpm(B,x+.427);
 }
 for(const x of [388.33,397.93,401.41])quad(X,x,.105,'XSBT · Q');
 for(const x of [399.71,413.37,424.36,447.81,471.52])ct(A,x);
 for(const x of [390.02,429.85,440.82,454.46])ct(B,x);
 roundSlit(B,436.51,.006);ct(B,457.48);ct(A,479.1);
 // BL1 starts at its own thermionic source in the undulator hall.
 pipe(U,390.23,399.29,.012);pipe(U,403.96,418.91,.012);pipe(U,425.24,598,.012);
 for(let j=0;j<19;j++){
  const x=436.8+7.57*j;quad(U,x,.118,'SCSS+ · Q');bpm(U,x+.776,.031);
  const g=at('BL1 · support',U,x+3.41);plinth(g,.32,.212,.162);
  box(g,0,-.086,0,.136,.12,.12,steel);
 }
 const undulators=[],upperPoles=[];
 for(const x of scssU){
  const g=at('BL1 · 18 mm pitch',U,x);
  for(const k of sides){
   const bars=[];
   bars.push([0,k*.156,0,4.68,.127,.294,slate],[0,k*.227,0,4.723,.052,.401,teal]);
   for(let j=0;j<518;j++)bars.push([.009*(j-258.5),k*.042,0,.00896,.074,.142,j%2?marine:copper]);
   const poles=bank(g,bars);if(k>0)upperPoles.push({poles,x});
  }
  plinth(g,4.44,.583,.34);undulators.push(g);
 }
 const softStop=at('BL1 · electron separation',U,598.64);
 for(const k of sides)box(softStop,0,0,k*.113,.91,.25,.11,teal);
 const softPipe=kit.pipe(series(48,u=>[598+u*3.74,-.56*u*u,6]),.017,silver,body);
 Object.assign(softPipe.material,glass(.48));
 box(body,601.89,-.599,6,.461,.363,.453,marine);box(body,602.33,-.633,6,.663,.587,.69,slate);
 const photons=kit.pipe([[598,0,6],[617,0,6]],.016,steel,body);Object.assign(photons.material,glass(.277));
 const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const blueHead=particles(540,0x0976e4,.97,18),tail=particles(248,0xfb8019,.95),
  head=particles(320,0x00846b,.93),excite=particles(535,0xf9a32f),field=particles(552,indigo),
  halo=particles(320,0x009bc8,.73),white=particles(248,0x008681,.93,20),trail=particles(229,blue,.56),
  reject=particles(312,0xd33549,.85);

 const size=(s,k=.00276,hi=.038)=>clamp(s.distance*k,.000037,hi);
 const tracks=compressors.map(c=>path(line(c.a,c.b,120,L.at),blue,.62));
 const guide2=path(line(382,480,220,A.at),teal,.69);
 const guide3=path(line(382,460,202,B.at),blue,.74);
 const guideX=path(line(382,406,56,X.at),slate,.55);
 const ring=(p,x,r,t)=>series(162,u=>p.local(x+.012*cos(9*TAU*(u+t)),r*cos(TAU*u),r*sin(TAU*u)));
 function source(s){
  const {x,i,t,q,f,distance:D,beta:v,span}=s,a=[],b=[],c=[],e=[];
  const w=size(s,.00236,.00176);
  if(i<=2){
   for(let j=0;j<178;j++){
    const u=j/178,h=.00144*sqrt(u),z=h*sin(j*2.4),y=h*cos(j*2.4);
    c.push(L.local(-.00026,z,y));if(i===0&&u>t)continue;
    const pos=i===0?.0066*t*frac(2*f+u):x+Math.min(.033,x)*(frac(2*f+u)-.5);
    a.push(L.local(pos,z,y));
   }
   pulse(excite,c,.000093);pulse(blueHead,a,w);if(i===2)pulse(field,ring(L,.352,.031,f),w);
   return;
  }
  if(i===3||i===4){
   const phase=i===3?lerp(-1.29,-.5,t):lerp(-.5,1.25,t);
   for(let j=0;j<218;j++){
    const u=frac(1.37*f+j/218),z=.35+.69*u,offset=chopper(phase)*ease(z,.536,.923);
    if(z>=.862&&Math.abs(offset)>.0043)continue;
    const outer=chopper(phase)>.0043;
    (outer?b:a).push(L.local(z,offset+.0015*sin(j*2.4),.00144*cos(j*2.4)));
   }
   for(let j=0;j<92;j++){
    const u=frac(j/92+f);
    c.push(L.local(.54+.154*frac(j*.782),.031*(u-.5),0));
   }
   pulse(blueHead,a,w);pulse(reject,b,w);pulse(field,c,w);return;
  }
  for(let j=0;j<246;j++){
   const u=j/245-.5,z=x-.000299792458*v*u*span;
   const r=.00241*sqrt(frac(j*.33)),ang=j*2.39996;
   (u<-.15?a:u<.15?c:b).push(L.local(z,r*sin(ang),r*cos(ang)));
  }
  pulse(head,a,w);pulse(blueHead,c,w);pulse(tail,b,w);
  if(i===10){
   for(let j=0;j<169;j++){
    const u=frac(f+j/169);e.push(L.local(x+.36*(u-.5),.027*u*u,.013*sin(PI*u)));
   }
   pulse(halo,e,w);return;
  }
  if(i===15){pulse(field,ring(L,gun.batm,.041,t),w);return;}
  const low=[],high=[];
  const atx=i<=6?1.398:i===7?x:i===8?2.99:i===9?3.48:i===14?10.43:x;
  const length=i===14?.0525:i>=11?.21:i===9?.21:i===8?.63:1.26;
  for(let j=0;j<197;j++){
   const u=(j/196-.5)*Math.min(.46,.58*D),E=cos(TAU*(u/length-f));
   for(const k of sides)(E>0?low:high).push(L.local(atx+u,k*(.009+.021*Math.abs(E)),.0061*sin(j)));
  }
  pulse(field,low,w);pulse(excite,high,w);
 }
 function stream(s){
  const {x,f,p,distance:D}=s;
  const r=size(s,.00224,.085);
  const w=Math.min(.088,r*3.32);
  const points=series(106,(u,j)=>p.local(x+w*(u-.5),r*1.47*sqrt(u)*sin(j*2.4),r*1.47*sqrt(u)*cos(j*2.4)));
  pulse(blueHead,points,r);
  pulse(trail,line(Math.max(p.lo,x-D*.421),x,164,p.at),r*.88);
 }
 function compressor(s,c,j){
  const {x,t,f,distance:D}=s,a=[],b=[],e=[],d=[];
  const r=size(s,.00231,.0068);
  if(j<3)tracks[j].visible=true;
  const early=j===0?9:j===1?3:.3;
  const time=transfer(c,early,x);
  const sep=Math.min(.063,.087*D)*time.after/early;
  for(let k=0;k<174;k++){
   const u=frac(j*.864+k/174+f),v=clamp(x+(u-.50)*Math.min(D*.71,4.53),c.a,c.b);
   const err=slide(c,v)*Math.min(.023,.014*D);
   a.push(L.local(v-err*.5,err,.002*sin(k)));
   b.push(L.local(v+err*.5,-err,.002*cos(k)));
  }
  for(let k=0;k<73;k++){
   const y=.00143*cos(k*2.4);
   a.push(L.local(x+sep,.0018*sin(k*2.4),y));
   b.push(L.local(x-sep,.0018*sin(k*2.4),y));
  }
  pulse(head,a,r);pulse(tail,b,r);
  if(s.key==='filter'){
   for(let k=0;k<138;k++)for(const h of sides){
    e.push(L.local(c.mid-.012-.036*frac(k/138+1.4*f),h*.006,.0013*sin(k*2.4)));
   }
   pulse(reject,e,.000397);
  }
  if(s.key==='csr'){
   for(let k=0;k<145;k++){
    const z=frac(k/145+1.84*f);
    d.push(L.local(x-.16*z,.059*sin(z*PI+.31),.013*cos(k*.913)));
   }
   pulse(field,d,r);
  }
 }
 function power(s){
  const {x,i,f,t,distance:D}=s,a=[],b=[],c=[];
  if(i===26||i===27&&s.q<.065){
   const amp=rfEnvelope(2.5*t),u=67.66;
   for(let k=0;k<133;k++){
    const theta=TAU*frac(k/133+f);
    for(const h of sides){
     const w=.075*Math.min(1,Math.abs(amp.cavity));
     a.push(L.local(u+.162*h+w*cos(theta),-.524+w*sin(theta),.778+.148*frac(k*.381)));
    }
    const v=frac(k/133+f*2),w=lerp(.699,.191,v);
    c.push(L.local(u,-.524+.334*ease(v,0,.26)+.017*amp.out*sin(6*theta),w));
   }
   pulse(excite,a,size(s,.00422));pulse(field,c,size(s,.00459)*(.34+Math.abs(amp.out)*.37));
   return;
  }
  if(i===25){
   for(let k=0;k<144;k++){
    const u=frac(1.3*f+k/144);
    const v=2*PI*frac(k*.271);
    c.push(L.local(66.776+.037*sin(v),(.008+.032*u)*cos(v),(.008+.032*u)*sin(v)));
   }
   pulse(halo,c,size(s,.00226));
  }
  if(i===40||i===41){
   for(let k=0;k<103;k++){
    const v=frac(k/103+1.4*f);
    const sx=346.31+(s.clock.id===2?-.21:.21);
    c.push(L.local(sx,.56,.054+.206*v));
   }
   pulse(s.clock.id===2?white:halo,c,size(s,.0031));
  }
  const pitch=i<24?.10497:.052486;
  for(let k=0;k<223;k++){
   const v=x+Math.min(.91,D*.43)*(k/222-.5);
   if(i===41&&v>334.2)continue;
   const amp=cos(TAU*(v-x)/pitch+(i===21?-22:i===28?-48:0)*rad);
   for(const h of sides)(amp>0?a:b).push(L.local(v,h*(.008+.018*Math.abs(amp)),.002*cos(.7*k)));
  }
  pulse(excite,a,size(s,.00236,.0041));pulse(field,b,size(s,.00236,.0041));
 }
 function deflect(s){
  const {i,f,t,x}=s,a=[],b=[];
  const end=i===34?140.574:x;
  for(let k=0;k<218;k++){
   const u=k/217-.5,xx=i===34?Math.min(x,140.57):x-u*.112;
   const y=u*.057*ease(xx,136.1,140.58)+.0016*sin(k*2.4);
   (u<0?a:b).push(L.local(xx,.0016*cos(k*2.4),y));
  }
  pulse(head,a,size(s,.003,.0038));pulse(tail,b,size(s,.003,.0038));
  if(i===34)pulse(white,series(80,(v,j)=>L.local(end,-.119*frac(1.8*f+v),.018*sin(j*2.4))),.000561);
 }
 function selector(s){
  const {x,i,idx,t,p,f,distance:D}=s,a=[],b=[];
  guide2.visible=idx!==3||i<=2;guide3.visible=idx!==2||i<=2;guideX.visible=idx===0||i<=1;
  if(idx===2&&i<=2||idx===0||idx===3&&i<=2){
   for(let j=0;j<159;j++){
    const u=frac(j/159+2*f);
    const q=382.114+.918*frac(j*.738);
    if(idx!==3)a.push(B.local(q,.094*sin(TAU*j/29),.06*(u-.5)));
    b.push(p.local(x+(u-.5)*Math.min(D*.74,4.23),.0024*cos(j*2.4)));
   }
   pulse(field,a,size(s,.00222,.0044));pulse(idx===3?halo:head,b,size(s,.00184,.0037));return;
  }
  if(idx===2){
   const d=.024*Math.min(D,4.89);
   for(let k=0;k<142;k++){
    const u=frac(k/142+1.61*f),v=clamp(x+(u-.5)*D*.88,382,480);
    const c=csr(v);
    a.push(A.local(v,d*.88*c[0],.002*cos(k)));
    b.push(A.local(v,-d*.88*c[0],.002*cos(k)));
   }
   if(i>7)for(let k=0;k<90;k++){
    const u=frac(k/90+f),z=x+Math.min(.57,D*.98)*(u-.5);
    a.push(A.local(z,.0043-.0035*u));b.push(A.local(z,-.0043+.0035*u));
   }
   pulse(head,a,size(s,.00251,.0086));pulse(tail,b,size(s,.00251,.0086));
  }else{
   const m=BC4;
   for(let k=0;k<132;k++){
    const u=frac(k/132+1.55*f),v=clamp(x+D*.881*(u-.5),382,460);
    if(v<m.mid-.009)a.push(B.local(v,-.0077*slide(m,v)));
    b.push(B.local(v,.00286*slide(m,v),.0013*sin(2.4*k)));
   }
   if(i===4)for(let k=0;k<81;k++)a.push(B.local(m.mid-.012-.041*frac(k/81+f),-.0065,.0014*cos(k*2.4)));
   pulse(reject,a,size(s,.00233,.00392));pulse(tail,b,size(s,.00263,.0043));
  }
 }
 const softGuide=path(line(387,598,3591,U.at),blue,.67);
 function softScene(s){
  const {i,f,u,q,x,distance:d}=s,b=[],a=[],c=[],em=[],w=clamp(d*.0033,.000091,.425);
  softGuide.visible=i>=2&&i<13;
  if(i===0||i===13){
   const v=381.18+.82*u;
   pulse(blueHead,series(87,t=>L.at(v-.16*t)),w*1.55);
   if(i===13)pulse(excite,series(115,t=>U.at(601+15*u-t*.72)),w*1.3);
   else pulse(head,series(92,t=>U.at(387+.026*t*u)),w*1.29);
   return;
  }
  if(i===12){
   const e=v=>[v,-.56*(Math.max(0,v-598)/3.74)**2,6];
   pulse(blueHead,line(x-2,x,148,e),w);
   pulse(excite,line(x-1.12,x+.61,127,U.at),w*.84);
   pulse(head,line(598,601.74,191,e),w*.46);return;
  }
  const hw=i<3?.036:i<9?.035+.2*clamp(s.span/10):.008;
  for(let j=0;j<192;j++){
   const v=j/191,h=(v-.5)*2,off=cos(j*2.713)*w*.62;
   const z=Math.max(387,x+hw*h);
   if(i===1&&z>387.615){
    const y=.019*(4*f-2)*clamp((z-387.615)/.266);
    if(z>387.881&&Math.abs(y)>.0095)continue;
    a.push(U.local(z,off,y));continue;
   }
   if(i===4||i===6){
    const m=i===4?bl1First:bl1Second;
    const y=.011*h*slide(m,z);
    if(i===4&&Math.abs(y)>.0056){if(z<=m.mid)c.push(U.local(z,y,off));continue;}
    (h>0?a:b).push(U.local(z,y,off));continue;
   }
   a.push(U.local(z,softOrbit(z)*740+off,off*.51));
  }
  if(i===1){
   for(let j=0;j<136;j++){
    const z=387.615+.266*frac(j/136+2*f),y=.019*(4*f-2)*(z-387.615)/.266;
    (Math.abs(4*f-2)>.5?c:a).push(U.local(z,0,y));
   }
  }
  if(i>=9&&x>=scssU[0]-2.331){
   const reach=Math.min(.67*d,2.48);
   for(let j=0;j<355;j++){
    const t=j/354,z=x+reach*t;
    if(i<11)b.push(U.local(x+d*(t-.5)*.69,softOrbit(x+d*(t-.5)*.69)*740));
    em.push(U.local(z,0,.027*reach*sin(TAU*(4*t-u))));
   }
  }
  pulse(blueHead,a,w*1.06);pulse(head,b,w*.784);pulse(reject,c,w*.93);pulse(excite,em,w*.83);
 }
 for(const id of softStages){
  const s=softState(id,1),tag=softText[id][4];
  mark(tag,tag,add(s.focus,[0,s.distance*.08,0]),id,id);
 }
 function update(id,f,s){
  active.visible=!!s;choke.visible=false;
  for(const q of channels){q.count=0;q.visible=false;}
  for(const q of curves)q.visible=false;
  for(const {p,m,roof}of bends)roof.visible=!(p===s?.p&&Math.abs(m.s-s.x)<Math.max(1,s.distance*.71));
  for(const {m,wall}of rf){
   const cut=s?.key==='choke'&&s.distance<2.45&&m.id===4;
   wall.visible=!cut;
   if(cut){
    const col=m.cols[0];
    choke.visible=true;choke.matrix.copy(basis(L,col.a).setPosition(vec(L.at(col.a))));
    choke.matrixAutoUpdate=false;choke.matrixWorldNeedsUpdate=true;
   }
  }
  plate.position.y=s?.key==='screen'?0:s?.key==='restore'?.108*ease(f,0,.195):.108;
  for(const {x,poles}of upperPoles)poles.visible=s?.p!==U||Math.abs(x-s.x)>Math.max(2.45,.79*s.distance);
  if(!s)return;
  if(s.p===U){softScene(s);return;}
  const {i,idx}=s;
  if(!idx&&i<16){source(s);return;}
  if(!idx&&(i===33||i===34)){deflect(s);return;}
  if(!idx&&i===35&&f<.19){pulse(head,ring(L,140.58,.029,f),.00071);return;}
  stream(s);
  if(idx||i===42)selector(s);
  else if(i<=19)compressor(s,BC1,0);
  else if(i>=22&&i<=24)compressor(s,BC2,1);
  else if(i>=29&&i<=32)compressor(s,BC3,2);
  else if(i===37||i===38)pulse(head,ring(L,mid.mid,.041,f),size(s,.0027,.0065));
  else power(s);
 }
 const labels=['CeB₆','500 kV','CT',['Chopper','切束器'],'1 ns','238 MHz','400 keV','Δt','476 MHz','L-COR','B⊥','L-APS','π / 2','35 MeV','C-COR','BATM',
  '7.45°','BC1 · η','BC1 · δ','3 ps','2856 MHz','400 MeV','3.13°','BC2 · η','300 fs','SiC','SLED','5712 MHz','1.4 GeV','1.41°',
  'BC3 · Q','CSR','18 fs','RF-TDS','YAG','RF off','3 GeV','0.16°','ΔE','6.5 GeV','60 Hz','30 Hz','BL2 · BL3',
  '+1.5°','Δz','DBA 1','η','π','CSR','DBA 2','Δx′','3 m','R₅₆','BL2 · Q','BL2',
  '7.8 GeV','0°','DC','0.362°','Δp','R₅₆','ΔE','BL3','BL3 · Q','BL3'];
 for(const [i,id]of allFeedStages.entries()){
  const q=feedState(id,1),tag=labels[i];
  mark(...(Array.isArray(tag)?tag:[tag,tag]),add(q.focus,q.p.axis(q.x,[0,.14*q.distance,.053*q.distance])),id,id);
 }
 update('',0,null);
 return {body,active,update,rf,softRF,bends,quadrupoles,stations,slits,sources,plate,aps,scss,undulators,choke};
}
