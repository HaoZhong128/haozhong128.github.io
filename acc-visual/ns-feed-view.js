import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedState,feedStages,NS,slice,gunSlice,beta,energy,span,gate,field,fan,slowOffset,extractionOffset} from './ns-feed.js';
import {feedLine as L,ltb as T0,booster as R,feedTR as B,brStart,brEnd,slowBump,referenceAt,displacement,storageAt,storageLocal,gun,sections,triplets,linacBPM,dumps,brLocal} from './ns-feed-orbit.js';
import {clamp,lerp,unit,add,mul,mix,ease,TAU} from './ns-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){
 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('NSLS-II · injector',null),active=group('NSLS-II · injector motion',null);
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
  const pts=line(a,b,Math.ceil((b-a)*7)+1,s=>p.at(s));
  const obj=kit.pipe(pts,r,silver,body);Object.assign(obj.material,glass(.2));
 }

 const gunHead=at('YU-171 cathode',L,0);
 rod(gunHead,-.00091,0,0,.0068,.00182,copper,'x');
 rod(gunHead,-.0088,0,0,.009,.014,ceramic,'x');
 rod(gunHead,-.024,0,0,.014,.017,slate,'x');
 face(gunHead,0,.0073,.0007,brass);
 const coil=series(100,t=>[-.00183,.0056*t*sin(TAU*5*t),.0056*t*cos(TAU*5*t)]);
 kit.pipe(coil,.00027,brass,gunHead);
 const gateMesh=at('RF grid',L,gun.grid),wires=[];
 face(gateMesh,0,.0075,.00046,slate);
 for(let i=0;i<6;i++)for(const k of sides){
  const h=.0012*(i+.5)*k,d=2*sqrt(.0075**2-h*h);
  wires.push([0,h,0,.000054,.000068,d,steel],[0,0,h,.000051,d,.000066,steel]);
 }
 const mesh=bank(gateMesh,wires);mesh.instanceColor.setUsage(T.DynamicDrawUsage);cover(gunHead,.016,.055);
 const anode=at('DC extraction',L,gun.anode);
 face(anode,0,.011,.0023,brass);disk(anode,.014,.014,.016,whole,steel);
 for(const j of sides)rod(anode,-.035,j*.019,0,.003,.061,ceramic,'x');
 cover(anode,.026,.104);
 const front=(name,s,r,d)=>{
  const g=at(name,L,s);
  disk(g,0,d,r,half,brass);
  for(const j of sides){
   disk(g,j*.374*d,d*.187,r*.863,cut,copper);
   disk(g,j*.164*d,d*.195,r*.567,cut,steel);
   face(g,j*.429*d,r*.95,r*.043,slate);
  }
  rod(g,0,r*1.165,0,.014,r*.365,steel);
  box(g,0,r*1.377,0,.074,.033,.064,teal);
  plinth(g,d,r*1.76,r*1.16);cover(g,r*1.036,d*1.053);
 };
 front('500 MHz · subharmonic prebuncher',gun.shb,.151,.177);
 front('S-band · prebuncher',gun.pb,.087,.134);
 const solenoid=(s,d,r)=>{
  const g=at('Solenoid',L,s);
  disk(g,0,d,r,half,navy);
  bank(g,series(9,t=>[d*.865*(t-.5),0,0,.079*d,.837*r,.837*r,copper]),cut);
  for(const j of sides)face(g,d*.477*j,r*.86,.0029,steel);
 };
 for(const s of [.167,.416,.816,1.027,1.566])solenoid(s,.116,.062);
 for(const x of [1.739,1.934,2.498,2.885])solenoid(x,.171,.124);
 const walls=[.303,2.183];
 for(const s of walls){
  const g=at('Wall-current gap',L,s);
  disk(g,0,.016,.028,whole,ceramic);
  for(const j of sides)disk(g,j*.025,.031,.031,thin,navy);
  bank(g,series(10,(u,j)=>[0,.03*cos(TAU*j/10),.03*sin(TAU*j/10),.024,.006,.012,teal,TAU*j/10]));
 }
 pipe(L,.092,gun.buncher,.014);pipe(L,gun.capture,sections[0].a,.013);
 const twProfile=[[.009,-.5],[.052,-.5],[.057,-.389],[.057,.39],[.051,.5],[.009,.5],[.009,.401],[.046,.352],[.046,-.351],[.009,-.4],[.009,-.5]];
 const part=new T.LatheGeometry(twProfile.map(v=>new T.Vector2(...v)),19,PI/2,PI).rotateZ(-PI/2);
 const outer=wallShape(.011,.057,TAU,18);
 function travelling(name,a,b,N,open){
  const g=at(name,L,(a+b)/2),pitch=(b-a)/N;
  const tube=bank(g,series(N,(u,j)=>[pitch*(j-(N-1)*.5),0,0,pitch*.972,1,1,j%2?copper:0xda8c4e]),open?part:outer);
  if(open)cover(g,.061,b-a);
  for(const j of sides){
   face(g,.486*(b-a)*j,.058,.005,steel);
   box(g,j*((b-a)*.5-.051),.089,0,.089,.113,.079,navy);
  }
  box(g,0,-.125,0,b-a,.041,.175,slate);
  return tube;
 }
 const capture=travelling('Travelling-wave buncher',gun.buncher,gun.capture,14,true);
 function pickup(name,p,s,r=.034,d=.11){
  const g=at(name,p,s),items=[];
  for(let j=0;j<4;j++){
   const v=j*PI/2;
   for(const [h,w,c]of [[.69,.23,brass],[1,.35,teal]]){
    items.push([0,h*r*cos(v),h*r*sin(v),d*.225,w*r,.33*r,c,v]);
   }
  }
  bank(g,items);disk(g,0,d*.784,r*.8,thin,steel);cover(g,r*.64,d);
  return g;
 }
 linacBPM.forEach((x,j)=>pickup('LN · P'+(j+1),L,x,.038,.115));
 function quadrupole(g,len,r,name){
  const type=name==='SD'||name==='SF'?6:4;
  const items=[];
  for(let k=0;k<type;k++){
   const t=(k+.5)*TAU/type;
   function band(h,u,w,l,c){items.push([0,h*r*cos(t),h*r*sin(t),l*len,r*u,r*w,c,t]);}
   band(.91,.18,2*Math.tan(PI/type)*.98,1,slate);band(.56,.49,1.44/type,.89,navy);
   band(.51,.268,2.01/type,.78,copper);band(.274,.18,1.04/type,.94,k%2?marine:teal);
  }
  bank(g,items);quadrupoles.push(g);
 }
 for(const s of triplets)for(const j of [-1,0,1])quadrupole(at('LN · triplet',L,s+j*.265),.203,.12,'Q');
 for(const [i,m]of sections.entries()){
  rf.push(travelling(m.name,m.a,m.b,156,i===0));
  pipe(L,m.b,sections[i+1]?.a??L.C,.014);
  for(const j of sides){
   plinth(at('RF saddle',L,m.s+1.7*j),.32,.209,.161);
   const g=at('RF coupler',L,m.a+.055);
   if(j===1)box(g,0,.172,0,.094,.1,.079,steel);
  }
 }
 for(const [j,x]of [2.346,16.137,23.998].entries()){
  const g=at('M'+(j+1),L,x);sources.push(g);
  rod(g,0,.433,-.803,.061,.751,navy);
  for(let k=0;k<5;k++)rod(g,0,.221+.093*k,-.803,.107,.067,copper);
  rod(g,0,.786,-.803,.138,.172,steel);
  box(g,0,.074,-.803,.394,.161,.501,j===2?slate:marine);
  box(g,0,.011,-.803,.58,.043,.68,navy);
  if(j===2){box(g,0,.658,-.632,.179,.081,.253,slate);continue;}
  const a=sections[j*2].a+.055-x,b=sections[j*2+1].a+.055-x;
  const rows=[[0,.614,-.616,.128,.075,.361,teal],[0,.413,-.45,.119,.459,.124,steel],
   [(a+b)*.5,.202,-.443,b-a+.071,.093,.114,marine]];
  for(const y of [a,b])rows.push([y,.202,-.22,.083,.069,.448,brass]);
  bank(g,rows);
 }
 function magnet(p,m){
  const {name,type,s,L:d}=m,g=at(name,p,s);
  const storage=p===B&&s>=39,arc=p===R;
  const R0=arc?.188:storage?.043:name==='SP2'?.046:p===B?.138:.092;
  const h=storage?.014:arc?.039:.045;
  const n=Math.ceil(d/.24),tint=type==='BD'?0x1560a4:type==='BF'?0x008979:marine;
  const upper=[],lower=[];
  for(let j=0;j<n;j++){
   const z=(j+.5)*d/n-d*.5,a=m.angle*z/d,k=m.angle/d,X=sin(a)/k,Z=(cos(a)-1)/k;
   for(const sign of sides){
    const r=sign>0?upper:lower;
    const add=(v,w,t,u,c)=>r.push([X+u*sin(a),sign*v,Z+u*cos(a),d/n*.992,w,t,c,0,a]);
    add(h+.069,.066,1.94*R0,0,tint);
    add(h+.023,.046,1.33*R0,0,steel);
    for(const k of sides){
     add(h+.014,.028,R0*.237,k*.781*R0,brass);
     add(h*.5+.014,h+.028,R0*.158,k*.975*R0,navy);
    }
   }
  }
  const roof=bank(g,upper);bank(g,lower);bends.push({m,g,roof,p});
  plinth(g,Math.min(.78,d*.776),R0*2.1,h+.135);
 }
 function corrector(g,r,d){
  const parts=[];
  for(const j of sides)parts.push([0,j*.79*r,0,d,r*.325,r*1.92,steel],[0,0,j*.852*r,d*.95,r*1.16,r*.314,copper]);
  bank(g,parts);
 }
 function screen(g){
  rod(g,0,.067,0,.019,.0018,0x7adabe,'x');rod(g,0,.117,0,.007,.066,steel);
  box(g,0,.163,0,.049,.037,.056,teal);screens.push(g);
 }
 function transformer(g){
  face(g,0,.031,.0084,navy);face(g,.017,.037,.009,teal);
  face(g,-.013,.036,.003,brass);box(g,0,.045,0,.037,.024,.03,steel);
 }
 // Keep the injection, extraction and RF straights as separate hardware.
 for(const m of R.stations){
  if(m.angle){magnet(R,m);continue;}
  if(m.type==='BPM'){pickup('BR · BPM',R,m.s,.022,.048);continue;}
  const g=at(m.type,R,m.s);
  if(m.type[0]==='C')corrector(g,.073,m.L);
  else quadrupole(g,m.L,m.type[0]==='Q'?.174:.124,m.type);
 }
 for(let j=0;j<4;j++){
  const a=j*R.C/4;
  pipe(R,a+3.62,a+R.C/4-3.62,.018);
  if(j===1||j===3)pipe(R,a-3.62,a+3.62,.016);
  for(const k of sides)screen(at('BR · flag',R,a+2.828*k));
 }
 const dcct=at('DCCT',R,117.81),fct=at('FCT',R,118.394);transformer(dcct);transformer(fct);
 for(const q of [116.68,119.82]){
  const g=at('Tune electrodes',R,q);
  for(const j of sides){
   box(g,0,.031*j,0,.428,.005,.041,copper);
   box(g,0,0,.031*j,.428,.041,.005,brass);
  }
  cover(g,.054,.51);
 }
 const port=at('BR · diagnostic camera',R,120.51);
 box(port,0,.058,-.108,.126,.104,.082,slate);
 rod(port,0,.055,-.054,.033,.031,teal,'z');
 const petra=at('PETRA · 7 cells',R,39.6),pitch=.29999;
 const cup=[[.054,-.15],[.066,-.136],[.16,-.111],[.202,-.065],[.218,0],[.202,.065],[.16,.111],[.066,.136],[.054,.15]];
 const iris=new T.LatheGeometry(cup.map(v=>new T.Vector2(...v)),25,PI/2,PI).rotateZ(-PI/2);
 for(let j=0;j<7;j++){
  const mesh=new T.Mesh(iris,new T.MeshStandardMaterial({side:T.DoubleSide,color:j%2?brass:copper,metalness:.66,roughness:.37}));
  mesh.position.x=(j-3)*pitch;petra.add(mesh);face(petra,mesh.position.x-.15,.06,.005,steel);
 }
 face(petra,1.05,.06,.005,steel);cover(petra,.234,2.19,.077);plinth(petra,1.56,.491,.309);
 box(petra,0,.253,-.099,.191,.292,.147,navy);box(petra,0,.448,-.324,.205,.145,.55,steel);
 // SI kickers share a wide aperture with the approaching off-axis beam.
 const kickers=[],slow=[],septa=[],knife=[];
 function kicker(p,s,d,w,name,tint){
  const g=at(name,p,s),rows=[];
  for(const j of sides){
   rows.push([0,j*.031,0,d,.018,w*2,tint],[0,j*.019,0,d*.997,.004,w*1.79,brass]);
   for(let n=0;n<8;n++)rows.push([d*((n+.5)/8-.5),j*.049,0,d*.115,.018,w*2.094,n%2?navy:slate]);
   rows.push([0,0,w*j,d,.096,.013,slate]);
  }
  bank(g,rows);const h=group('Ceramic liner','feed',[0,0,0],[1,0,0],g);
  const liner=shell(h,w*.853,d*.985,ceramic,.207);liner.scale.y=.243;
  return g;
 }
 for(const s of [-3.5151,-1.3898,1.3898,3.5151])kickers.push(kicker(R,R.C/2+s,.207,.069,'BR · injection',indigo));
 for(const s of [.37,2.575131,4.254869,6.46])slow.push(kicker(R,brStart+s,.166,.033,'BR · slow bump',teal));
 for(const m of B.stations.filter(q=>q.name.startsWith('BRK')))kickers.push(kicker(R,brStart+m.s,m.L,.055,m.name,marine));
 function separator(p,x,d,h,start,end,j,name,t){
  const g=at(name,p,x),w=Math.abs(end-start),z=(start+end)*.5;
  for(const k of sides){
   box(g,0,k*(h+.009),z,d,.018,w,j>0?marine:indigo);
   box(g,0,k*(h+.002),z,d,.004,w*.81,steel);
   box(g,0,k*(h+.022),end-j*.008,d,.008,.008,copper);
  }
  box(g,0,0,end+j*.006,d,.062,.012,navy);
  const plate=box(g,0,0,start+j*t/2,d,2*h,t,brass);knife.push(plate);septa.push(g);
 }
 // Local z is outward-negative on the two booster channels.
 separator(R,R.C/2,.75,.013,-.020,-.089,-1,'SP1SI',.002);
 separator(R,.345,.60,.012,-.0236,-.065,-1,'SP1SE',.0022);
 const endRef={at:s=>storageAt(s),axis:(s,v)=>B.axis(B.C,v)};
 separator(endRef,.0011,1.298,.011,.0175,.096,1,'IS',.0031);
 // Nominal transport with the commissioning branches set aside.
 const slits=[];
 function slit(g){
  const bodies=[];
  for(const j of sides){
   const b=box(g,0,0,j*.018,.046,.043,.030,copper);
   rod(g,0,0,j*.058,.009,.053,steel,'z');bodies.push(b);
   box(g,0,0,j*.092,.049,.042,.039,teal);
  }
  slits.push(bodies);
 }
 slit(at('LTB · energy slit',T0,5.986));
 for(const [p,prefix]of [[T0,'LTB'],[B,'BTS']]){
  for(const m of p.stations){
   const {s,name,type,L:d}=m;
   if(p===T0&&['SP1SI','BU3SI','BU4SI','P2SI'].includes(name))continue;
   if(p===B&&(name==='IS'||name.startsWith('BRBU')||name.startsWith('BRK')||name==='BRSP1SE'))continue;
   if(type==='BEND'){magnet(p,m);continue;}
   if(type==='MONI'||type==='BPM'){
    const g=name==='BRP1SE'?pickup(name,R,brStart+s,.052,.091):pickup(prefix+' · '+name,p,s,p===B&&s<5?.018:.029,d||.069);
    stations.push(g);continue;
   }
   const g=at(prefix+' · '+name,p,s);stations.push(g);
   if(type==='QUAD')quadrupole(g,d,p===T0?(d>.2?.153:.088):.148,name);
   else if(name==='ESLIT')slit(g);
   else if(name.startsWith('VF'))screen(g);
   else if(type==='COR'||type==='HCOR'||type==='VKICK')corrector(g,.078,d||.102);
   else transformer(g);
  }
 }
 pickup('BRP2SI',R,R.C/2+2.71,.048,.074);
 pipe(T0,0,22.6238,.014);pipe(T0,23.3738,T0.C,.006);
 pipe(B,4.06,43.06254,.013);
 for(const [j,p]of dumps.entries()){
  pipe(p,.031,p.C-.175,.012);
  const g=at('Standby beam dump',p,p.C);
  rod(g,0,0,0,.114,.357,slate,'x');face(g,-.178,.094,.013,copper);
  rod(g,-.18,0,0,.066,.007,navy,'x');
  for(const k of sides)corrector(at('Diagnostic line',p,p.C*.59+.426*k),.062,.112);
  plinth(g,.32,.28,.18);
 }
 const channels=[],curves=[];
 const stream=(n,c,a=.9,r=13)=>{const q=channel(active,c,n,a,r);channels.push(q);return q;};
 const core=stream(432,0x095cbb,.95,17),tail=stream(336,0xd3681b,.92,14),head=stream(428,0x009383,.92,14),
 current=stream(370,0x00b9bf,.89),pos=stream(400,0xff9b19,.88),neg=stream(400,0x6c41a4,.89),
 pin=stream(3,0xe99614,1,19),halo=stream(350,0x2c8fd2,.44,12),light=stream(510,0xffb523);
 const draw=(pts,c,opacity)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const ln=draw(line(.003,L.C,69,L.at),steel,.38),lt=draw(line(0,T0.C,404,T0.at),steel,.45),
 ring=draw(line(0,R.C,1101,R.at),0x205c83,.67),out=draw(line(0,B.C,780,B.at),steel,.49);
 const slowGuide=draw(line(0,slowBump.C,154,slowBump.at),teal,.88);
 const transfer=draw(line(0,6.4,121,B.at),0xde7922,.82);
 const nominal=draw(line(-2,.72,27,s=>storageAt(s)),slate,.57),stored=draw(line(-1.32,.73,24,s=>storageAt(s,.015)),teal,.88);
 const guide=draw(line(77.5,83.23,29,R.at),teal,.75);
 const routes=dumps.map(p=>draw(line(0,p.C-.187,71,p.at),slate,.55));
 const r=(D,k=.005,max=.043)=>clamp(D*k,.000066,max);
 const bunch=(s,limit=.041)=>{
  const w=r(s.distance,.00286,limit);
  const points=series(93,(t,j)=>{
   const a=j*2.39996;
   return add(s.point,s.p.axis(s.s,[w*2.17*sin(2*a),w*sqrt(t)*sin(a),w*sqrt(t)*cos(a)]));
  });
  pulse(core,points,w*.856);pulse(pin,[s.point],Math.min(limit*1.45,w*1.38));
 };
 function linac(s){
  const {i,p,s:x,t,f,distance:D}=s,a=[],b=[],h=[],field=[],negField=[],hot=[];
  if(i<=3){
   for(let j=0;j<210;j++){
    if(i===0&&j/209>t)continue;
    const dt=NS.pulse*(j/209-.5),z=gunSlice(s,dt),phi=j*2.399967;
    const rho=.0037*sqrt(frac(2.399*j));
    const section=v=>lerp(.0012*Math.round(v/.0012),v,ease(z,gun.grid+.00056,gun.anode));
    (j<70?a:j>139?b:h).push(p.local(z,section(rho*cos(phi)),section(rho*sin(phi))));
    if(i===0&&t<.96)hot.push(p.local(.00001,.0054*cos(phi)*sqrt(j/210),.0054*sin(phi)*sqrt(j/210)));
   }
   const w=i<2?.000135:r(D,.0033,i===2?.00056:.00141);
   pulse(head,a,w);pulse(core,h,w);pulse(tail,b,w);
   if(hot.length)pulse(light,hot,.00019*(1-ease(t,.36,.98)));
   if(i===2){
    for(const sign of sides)for(let j=0;j<33;j++)field.push(p.local(.069-.065*frac(f*1.2+j/33),0,sign*.009));
    pulse(pos,field,.00041);
   }
   if(i<3)return;
  }
  if(i<=8){
   if(i!==3)for(let j=0;j<210;j++){
    const dt=300*(j/209-.5),z=x-slice(dt,x)*.000299792458*s.beta;
    const r=(i<7?.0037:.0025)*sqrt(frac(2.399*j)),phi=j*2.399967;
    (j<70?a:j>139?b:h).push(p.local(z,r*cos(phi),r*sin(phi)));
   }
   if(i===3||i===8){
    const z=walls[+(i===8)];
    for(let q=0;q<10;q++)for(let j=0;j<17;j++){
     const w=(q+.24*frac(f+j/17))*TAU/10;
     field.push(p.local(z+.049*(.5-frac(j/17+f*2)),.028*sin(w),.028*cos(w)));
    }
   }else{
    const z=i<=5?gun.shb:i===6?gun.pb:Math.max(gun.buncher,x-.023);
    for(let j=0;j<24;j++)for(let v=0;v<6;v++){
     const u=frac(j/24+f*1.27),phi=v*TAU/6;
     (sin(TAU*u)>0?field:negField).push(p.local(z+.101*(u-.5),.018*sin(phi),.018*cos(phi)));
    }
   }
   const w=r(D,.0033,.00141);
   pulse(head,a,w);pulse(tail,b,w);pulse(core,h,w);pulse(pos,field,w*.92);pulse(neg,negField,w*.92);
   return;
  }
  if(i===9||i===10){
   for(let j=0;j<104;j++){
    const u=frac(f*2+j/104);
    a.push(p.local(2.346,-.803,.196+.445*(u-.015*u*sin(u*7*TAU))));
    for(const [z1,z2,y1,y2]of [[-.803,-.45,.614,.614],[-.45,-.45,.614,.202],[-.45,0,.202,.202]]){
     field.push(p.local(2.346,lerp(z1,z2,u),lerp(y1,y2,u)));
    }
   }
   pulse(head,a,.0057);pulse(pos,field,.0061);
   if(i===9){pulse(pin,[s.focus],r(D));return;}
  }
  ln.visible=true;
  const reach=Math.min(D*.31,1.76);
  pulse(halo,line(x-reach,x,96,L.at),r(D,.0029,.013));
  if(i===10||i===11||i>=13){
   const section=sections[i===10||i===11?0:i-12],q=Math.max(section.a,x-D*.43),v=Math.min(section.b,x+D*.38);
   if(q<v){
    const waves=[[],[]];
    for(const z of line(q,v,132,w=>w)){
     const y=cos(TAU*(z-x)/.1);
     for(const j of sides)waves[+(y<0)].push(p.local(z,.002*j,j*(.013+.013*Math.abs(y))));
    }
    pulse(pos,waves[0],r(D,.002,.0038));pulse(neg,waves[1],r(D,.002,.0038));
   }
  }else{
   for(let j=0;j<166;j++){
    const u=frac(f*2+j/166),v=7.926+u*.936;
    for(const k of sides){
     a.push(p.local(v,k*(.016+.012*cos(TAU*u)),0));
     h.push(p.local(v,0,k*(.016-.012*cos(TAU*u))));
    }
   }
   pulse(head,a,.00129);pulse(tail,h,.00129);
  }
  bunch(s,.016);
 }
 function ltb(s){
  const {i,p,s:x,distance:D,f}=s;
  lt.visible=true;guide.visible=i>=22;
  if(i===17||i===18||i===19){routes[0].visible=true;routes[1].visible=true;}
  const start=Math.max(0,x-.47*D),aux=[];
  pulse(halo,line(start,x,115,T0.at),r(D,.0034,.012));
  if(i===16||i===21){
   const q=i===16?.96:19.7953;
   for(let k=0;k<166;k++){
    const u=TAU*frac(f*1.23+k/166),h=.032+.006*sin(18*u);
    aux.push(p.local(q+.014*cos(18*u),h*sin(u),h*cos(u)));
   }
  }
  if(i>=17&&i<=20){
   const lo=Math.max(0,x-D*.556),hi=Math.min(5.986,x+D*.26);
   for(const j of sides)if(lo<hi){
    const rays=line(lo,hi,141,z=>p.local(z,fan(z)*j*.0064,0));
    pulse(j<0?head:tail,rays,r(D,.0022,.00155));
   }
   if(i===18)for(const j of sides)for(let k=0;k<23;k++)aux.push(p.local(5.969+.014*frac(f+k/23),j*.0055,.004*cos(k*2.4)));
  }
  if(i>=23){
   const m=i===23?22.9988:i===24?24.3886:26.5139;
   const field=[];
   for(let k=0;k<14;k++)for(let j=0;j<10;j++){
    const q=m+(k/13-.5)*(i===23?.73:.195);
    field.push(p.local(q,0,.019*((i===25?-1:1)*(frac(f*2+j/10)-.5))));
   }
   pulse(neg,field,.00053);
   pulse(tail,line(Math.max(22.624,x-1.33),x,154,T0.at),r(D,.0029,.00145));
  }
  pulse(current,aux,r(D,.0022,.0015));
  bunch(s,i>=22?.00162:.009);
 }
 function booster(s){
  ring.visible=true;
  const {i,p,s:x,distance:D,t,f,wide}=s;
  // A compressed time base increases displayed turn speed while beta
  // is already near unity, with a single bunch on the closed orbit.
  const w=lerp(r(D,.00283,.018),.284,wide),span=lerp(.44*D,8,wide);
  pulse(halo,line(x-span,x,129,R.at),w);
  if(wide>.08){
   const trail=line(x-span,x,128,R.at);
   pulse(head,trail,w*.71);
   pulse(pin,[s.point],lerp(r(D,.0087,.039),.598,wide));
   if(i>=37&&i<=40){
    const pts=[];
    for(const m of R.turns){
     const p=R.at(m.s);
     pts.push(add(p,[0,.06+.493*s.beam.r,0]));
    }
    pulse(pos,pts,.058+.096*s.beam.r);
   }
   return;
  }
  if(i===27||i===28||i===29){
   const m=i===27?85.08:i===28?88.27:89.21;
   const rows=[],other=[];
   for(let k=0;k<13;k++)for(let j=0;j<18;j++){
    const h=(k-6)*.008,v=.069*(frac(f*2+j/18)-.5),q=i===29?cos(TAU*k/6):field(i===27?'BD':'BF',h);
    (q>0?rows:other).push(R.local(m+.043*sin(TAU*k/12),h,v));
   }
   pulse(pos,rows,.00163);pulse(neg,other,.00155);
  }
  if(i===31||i===32){
   const q=i===31?118.394:119.82;
   const wires=[];
   for(let j=0;j<122;j++){
    const a=TAU*frac(f*2+j/122);
    if(i===31)wires.push(R.local(q,.037*cos(a),.037*sin(a)));
    else for(const k of sides)wires.push(R.local(q+.4*(frac(a)-.5),k*.031,0));
   }
   pulse(current,wires,.00232);
  }
  if(i>=33&&i<=35){
   const left=[],right=[];
   for(let q=0;q<7;q++)for(let k=0;k<38;k++){
    const x0=R.rf+(q-3)*.29999,phi=TAU*k/38;
    const a=cos((x-x0)*PI/.29999);
    (a>=0?left:right).push(R.local(x0+.114*sin(phi),.014,.129*cos(phi)*Math.abs(a)));
   }
   pulse(pos,left,r(D,.0035,.0052));pulse(neg,right,r(D,.0035,.0052));
  }
  bunch(s,.014);
 }
 function bts(s){
  const {p,s:x,f,i,t,distance:D}=s;
  out.visible=i>=44;ring.visible=i<=47;
  slowGuide.visible=i<=46;transfer.visible=i>=44&&i<=47;
  const a=[],b=[];
  const path=i<=43?slowBump:B;
  const pause=i<=46&&x<5.891||i>=54;
  pulse(halo,line(Math.max(0,x-.58*D),x,130,path.at),r(D,.0028,pause?.00175:.018));
  if(i===42||i===43){
   for(let j=0;j<120;j++){
    const z=slowBump.C*frac(f*.83+j/120);
    a.push(slowBump.at(z));
   }
   pulse(current,a,r(D,.00186,.0025));
  }
  if(i===44||i===45||i===46){
   const z=i===44?1.283:i===45?3.76:5.29,length=i===44?1.45:i===45?.6:1.20;
   for(let j=0;j<16;j++)for(let k=0;k<12;k++){
    a.push(B.local(z+length*(j/15-.5),-.002,.018*(frac(f*1.3+k/12)-.5)));
   }
   pulse(pos,a,r(D,.0022,.00154));
   if(i===44)pulse(tail,line(.585,x,167,B.at),r(D,.0029,.002));
  }
  if(i===47)routes[2].visible=true;
  if(i===48||i===54){
   const q=i===48?17.75006:42.35506;
   for(const j of sides)for(let k=0;k<56;k++){
    const w=frac(1.94*f+k/56);
    (j<0?a:b).push(B.local(q-.053+.106*w,j*.019,.003*cos(w*TAU)));
   }
   pulse(head,a,.00092);pulse(tail,b,.00092);
  }
  if(i===50||i===49)for(const j of sides){
   const stop=Math.min(29.88569,x+.33*D),start=Math.max(23,x-.59*D);
   if(start<stop)pulse(j<0?head:tail,line(start,stop,146,z=>p.local(z,fan(z,'bts')*j*.0045,0)),r(D,.0025,.0018));
  }
  if(i>=55){
   nominal.visible=true;stored.visible=true;
   const z=storageLocal(s.point)[0];
   pulse(current,line(Math.max(-1.32,z-.396),z,112,w=>storageAt(w,.015)),r(D,.00291,.0018));
   const field=[];
   for(let j=0;j<13;j++)for(let k=0;k<12;k++)field.push(storageAt(-.632+1.26*j/12,.047,.019*(frac(f*1.7+k/12)-.5)));
   pulse(neg,field,.00077);
  }
  bunch(s,pause?.00173:.012);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const m of curves)m.visible=false;
  for(const m of channels){m.visible=false;m.count=0;}
  for(const {roof,p,m}of bends){
   const q=s?.s||0,delta=p===R?Math.abs((q+1.5*R.C-m.s)%R.C-.5*R.C):Math.abs(q-m.s);
   roof.visible=!(s?.p===p&&s.distance<5&&delta<Math.max(1.55,m.L));
  }
  for(const [j,pair]of slits.entries())for(const [k,b]of pair.entries()){
   const open=s&&s.i===(j?50:18)?.008-.005*s.t:.003;
   b.position.z=sides[k]*(.015+open);
  }
  const open=s?.i===1?gate(s.elapsed):0;
  if(mesh.userData.transmission!==open){
   mesh.userData.transmission=open;
   const ink=new T.Color(slate).lerp(new T.Color(0x06bf74),open);
   for(let j=0;j<wires.length;j++)mesh.setColorAt(j,ink);
   mesh.instanceColor.needsUpdate=true;
  }
  if(!s)return;
  core.material.color.setHex(s.i>=52?0xe55715:0x095cbb);
  current.material.color.setHex(s.i>=55?0x064eaa:0x00b9bf);
  if(s.i<16)linac(s);else if(s.i<26)ltb(s);else if(s.i<42)booster(s);else bts(s);
 }
 const tags=[
  ['YU-171'],['Grid','栅极'],['90 keV'],['WCM 1'],['500 MHz'],['Δt'],['3 GHz'],['TW · buncher','行波聚束器'],['WCM 2'],
  ['M1 · M2'],['L1'],['L1 · exit','L1 · 出口'],['Triplet','三联四极磁铁'],['L2'],['L3'],['L4 · 170 MeV'],
  ['ICT 1'],['LTB · B1'],['Slit','狭缝'],['B2'],['B3 → B4'],['FCT · ICT'],['Q15'],['SP1SI'],['BU3SI'],['BU4SI'],
  ['SI'],['BD'],['BF'],['SF'],['Arc 1','第一弧区'],['DCCT · FCT'],['Stripline','带状电极'],['RF · 500 MHz'],
  ['PETRA · 7'],['h = 264'],['158.4 m'],['170 MeV → 3 GeV'],['BF · BD'],['V sin φ'],['3 GeV'],['Extraction','引出区'],
  ['Bump × 4','四磁铁凸轨'],['0.3 µs'],['Kicker','快踢铁'],['48 mrad'],['106 mrad'],['B1 · B2'],['P4'],['B3 · B4'],
  ['BTS · slit','BTS · 狭缝'],['FT2 · IT1'],['Q13 · Q14'],['SP3'],['P8'],['100 mrad'],['C30 · 24.5 mm']
 ];
 for(const [j,[en,zh]]of tags.entries()){
  const id=feedStages[j],s=feedState(id,1),q=s.distance;
  const anchor=s.wide>.86?R.at([R.C/2,30,77,116,0][Math.max(0,j-36)]||0):add(s.focus,s.p.axis(s.s,[0,q*.171,s.direction[1]>.78?.12*q:0]));
  mark(en,zh||en,anchor,id,id);
 }
 update('',0,null);
 return {body,active,update,quadrupoles,bends,stations,screens,rf,sources,roofs,capture,petra,kickers,slow,septa,knife,slits};
}
