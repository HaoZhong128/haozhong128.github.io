import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,feedLine as L,feedLBT as B,feedBooster as R,feedTR as HT,feedDump as D,
 gun as G,layout as P,Lq,Lcorr,Hq,Hcorrect,Hbpm,Hscreen,synQ,synS,synBPM,injX,outX,bumped,bumps,ctB,injS,exitS,kickS,
 micro,linPhase,arrive,chop,pulseBump,dispLt,offsetAt,yAt,bpm,monitors,kickDown,pulseKick} from './tls-feed.js';
import {clamp,lerp,unit,add,sub,mul,mix,ease,TAU,rad} from './tls-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('TLS · injector',null),active=group('TLS · injector motion',null);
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
  const pts=line(a,b,Math.ceil((b-a)*(p===R?7:p===HT?6:18))+2,s=>p.at(s));
  const obj=kit.pipe(pts,r,silver,body);Object.assign(obj.material,glass(.17));
 }
 const barrel=wallShape(.76,1,TAU,12),band=wallShape(.84,1,TAU,10);

 const aperture=wallShape(.31,1,PI),diskCut=wallShape(.27,1,PI*1.18),cavities=[],rails=[],blades=[],masks=[],drivers=[];
 function mask(g,a,b,alpha=.32){
  g.traverse(c=>{
   if(c.isMesh&&!c.material.transparent){
    c.material=c.material.clone();
    masks.push([c,a,b,alpha]);
   }
  });
 }
 const nearby=[];
 function sectionCut(g,p,x,a=.39,r=.267){
  const list=[];
  g.traverse(c=>{
   if(!c.isMesh||c.material.transparent)return;
   c.material=c.material.clone();list.push(c);
  });
  nearby.push({list,origin:p.at(x),a,r});
 }
 const trim=(p,x,L=.091,r=.058)=>{
  const g=at('Steering coils',p,x),rows=[];
  for(const k of sides)for(const j of sides){
   rows.push([0,k*r,j*r*.362,L,.24*r,1.57*r,slate]);
   rows.push([0,k*.756*r,j*r*.347,L*.9,.211*r,1.14*r,copper]);
  }
  bank(g,rows);rails.push(g);sectionCut(g,p,x);return g;
 };
 function toroid(p,x,id,r=.036){
  const m=at(id,p,x);
  disk(m,0,.024,r,whole,navy);face(m,0,r,.0048,copper);
  for(const k of sides)disk(m,k*.016,.006,r,thin,silver);
  box(m,0,r+.009,0,.037,.026,.03,marine);
  rod(m,0,r+.029,0,.006,.021,brass);
  stations.push({p,g:m,x,id});sectionCut(m,p,x,.47);return m;
 }
 function lens(p,s,len,n,r,id){
  const g=at(id,p,s),rows=[];
  for(let j=0;j<n;j++){
   const a=(j+.5)*TAU/n,r0=n===4?r*.74:r*.86;
   const core=n===6?(.85*r):1.361*r;
   rows.push([0,r*cos(a),r*sin(a),len,r*.215,core,n===6?indigo:marine,a]);
   rows.push([0,r0*cos(a),r0*sin(a),len*.945,r*.407,.205*r,steel,a]);
   rows.push([0,(r0+.032*r)*cos(a),(r0+.032*r)*sin(a),len*.89,r*.202,.38*r,j%2?teal:brass,a]);
  }
  const rotor=bank(g,rows);
  quadrupoles.push({g,s,p,len,id,n});sectionCut(g,p,s,.48,.34);return g;
 }
 function pickup(p,x,id){
  const g=at(id,p,x),rows=[],br=p===R,r=br?.052:.0375,len=br?.055:.15;
  disk(g,0,len,r,half,steel);
  for(const k of sides)face(g,k*(len*.5+.007),r,.0037,navy);
  for(let j=0;j<4;j++){
   const a=j*PI/2,s=sin(a),c=cos(a);
   rows.push([0,c*r*.859,s*r*.859,len,.002,.01,brass,a]);
   rows.push([0,c*r*1.341,s*r*1.341,.017,.024,.021,marine,a]);
  }
  bank(g,rows);stations.push({g,x,p,id});sectionCut(g,p,x,.48);return g;
 }
 function screen(x,k){
  const g=at('BTS · screen '+k,HT,x);
  rod(g,0,.127,0,.006,.113,steel);
  box(g,0,.068,0,.0018,.045,.058,teal).rotation.y=.702;
  rod(g,0,0,-.082,.019,.045,brass,'z');
  box(g,0,0,-.132,.052,.05,.06,navy);screens.push(g);return g;
 }
 // A separate bending frame per slab preserves the tangent through vertical as well as horizontal arcs.
 function magnet(p,m,knife=null){
  const count=knife?18:p===R?14:9,dx=m.L/count,upper=[],lower=[];
  for(let j=0;j<count;j++){
   const x=m.a+(j+.5)*dx,g=at(m.name+' · '+(j+1),p,x);
   const lo=[],hi=[];
   if(knife){
    const [side,clear,thick,r]=knife;
    lo.push([0,0,side*clear,dx*1.008,r*.71,thick,copper],[0,0,-side*r,dx,r*.988,r*.145,navy]);
    for(const k of sides){
     const q=k>0?hi:lo;
     q.push([0,k*.336*r,-.371*side*r,dx,.15*r,1.103*r,brass]);
     q.push([0,k*.469*r,-.474*side*r,dx,.196*r,1.184*r,marine]);
    }
   }else{
    const v=!!m.dh,gap=p===R?.047:p===B?.031:.018,r=p===B?.111:p===R?.161:.149;
    for(const k of sides)for(const z of sides){
     const a=v?(-z*.117*.5):k*.109,b=v?k*.109:z*.119*.5;
     const u=a>0?hi:lo;
     u.push([0,a,b,dx*1.004,v?.123:.046,v?.046:.123,marine]);
     const yt=v?k*-.011:k*(gap+.014),zt=v?k*(gap+.014):z*.031;
     const h=v?(z===1?hi:lo):(k>0?hi:lo);
     h.push([0,v?z*.033:yt,v?zt:z*.033,dx,v?.067:.028,v?.028:.067,steel]);
     if(!v)h.push([0,k*(gap+.044),z*.044,dx*.987,.027,.086,copper]);
     else h.push([0,z*.044,k*(gap+.044),dx*.987,.086,.027,copper]);
     const shelf=z*r*.901;
     if(!v)(k>0?hi:lo).push([0,k*.051,shelf,dx,.109,.027,navy]);
     else if(m.name!=='B4')(k>0?hi:lo).push([0,k*.128,z*.055,dx,.025,.111,navy]);
    }
   }
   upper.push(bank(g,hi));lower.push(bank(g,lo));
   if(knife)sectionCut(lower.at(-1),p,x,.51,.269);
   if(!knife&&j===Math.floor(count/2)){
    const post=at('Arc stand',p,x);
    if(!m.dh||m.name!=='B4')plinth(post,Math.min(m.L*.76,.542),.349,.216);
   }
  }
  const b={p,m,upper,lower};bends.push(b);if(knife)blades.push(b);
 }
 const gun=at('140 kV DC · grid cathode',L,0);
 rod(gun,-.0013,0,0,.006,.00259,copper,'x');
 face(gun,-.001,.006,.0004,steel);
 const filament=series(125,u=>[-.003,.00426*Math.sin(u*TAU*4)*u,.00426*Math.cos(u*TAU*4)*u]);
 kit.pipe(filament,.000321,orange,gun);
 for(let j=0;j<7;j++)rod(gun,-.006-j*.0064,0,0,.013+(j%2)*.004,.00633,j%2?ceramic:steel,'x');
 for(let j=-4;j<=4;j++){
  const r=.00093*j,h=2*sqrt(.0051**2-r*r);
  rod(gun,.00171,r,0,.000055,h,slate,'z');
 }
 for(const x of [.007,.026,.046,.066,.086,.106])disk(gun,x,.00372,.034,aperture,x===.106?brass:steel);
 const vessel=at('Gun column',L,.052);cover(vessel,.039,.123);sectionCut(vessel,L,.052);
 mask(gun,0,2,.42);
 pipe(L,G.gap,L.C,.0123);
 pipe(B,0,B.C-.156,.012);
 pipe(B,B.C-.156,B.C,.0061);
 pipe(R,0,R.C,.0341);
 pipe(HT,0,.91,.00624);pipe(HT,.91,HT.C-1.01,.0131);pipe(HT,HT.C-1.01,HT.C,.0056);
 pipe(D,.708,D.C,.017);
 const ct=[toroid(L,G.ct1,'CT1'),toroid(L,G.ct2,'CT2'),toroid(L,G.ct3,'CT3'),toroid(B,2.977,'CT4',.027)];
 for(const [k,x] of [G.L1,G.L2,G.L3].entries()){
  const g=at('Lens '+(k+1),L,x);
  disk(g,0,.048,.045,half,marine);
  for(let j=-3;j<=3;j++)face(g,j*.0056,.039,.00236,copper);
  mask(g,2,7,.477);
 }
 trim(L,G.stem);
 const cavitiesLow=[G.chop,G.pre].map((x,k)=>{
  const g=at(k?'TM010 · prebuncher':'TM110 · chopper',L,x);
  disk(g,0,.054,.044,half,k?copper:marine);
  for(const j of sides)disk(g,.029*j,.004,.044,aperture,steel);
  box(g,0,-.074,0,.028,.08,.025,navy);
  box(g,0,-.115,-.087,.031,.032,.201,marine);
  mask(g,3,7,.394);return g;
 });
 const rfbank=at('S band · accelerating section',L,G.start),cells=[],walls=[],parts=[];
 const d=G.len/84;
 for(let j=0;j<84;j++){
  const x=(j+.5)*d;
  cells.push([x,0,0,d*.989,.048,.048,j%3?copper:brass]);
  walls.push([x-d*.5,0,0,.0023,.044,.044,steel]);
 }
 rf.push(bank(rfbank,cells,half),bank(rfbank,walls,aperture));
 for(const [j,a,b]of [[1,.172,.481],[2,.642,1.11],['3a',1.197,1.516],['3b',1.583,1.91],[4,2.022,2.564]]){
  const sol=at('Solenoid '+j,L,G.start+(a+b)*.5),turns=[];
  for(let k=0;k<14;k++)turns.push([(k-6.5)*(b-a)/14,0,0,.91*(b-a)/14,.079,.079,k%2?teal:marine]);
  rf.push(bank(sol,turns,half));
  for(const k of sides)face(sol,k*.5*(b-a),.075,.006,navy);
  mask(sol,7,12,.51);
 }
 for(let j=0;j<3;j++)plinth(at('Linac stand',L,G.start+.468+j*.929),.52,.297,.126);
 const rfDrive=at('S-band transmitter and modulator',L,G.start);
 for(const z of [-.614,-.453])rod(rfDrive,.097,-.251,z,.01,.51,silver);
 box(rfDrive,.08,-.012,-.308,.071,.05,.522,marine);
 box(rfDrive,.083,-.011,-.308,.044,.018,.523,brass);
 for(let k=0;k<12;k++)rod(rfDrive,.08,-.389+k*.03,-.612,k%2?.057:.076,.029,k%2?navy:brass);
 box(rfDrive,.784,-.19,-.627,1.04,.561,.462,slate);
 for(let k=0;k<7;k++)box(rfDrive,.372+.137*k,-.184,-.373,.088,.417,.037,marine);
 box(rfDrive,G.len-.087,-.138,0,.038,.179,.062,slate);
 for(let k=0;k<8;k++)face(rfDrive,G.len-.105+k*.008,.062,.0019,steel);
 drivers.push(rfDrive);
 mask(rfDrive,6,12,.43);
 const triplets=Lq.map((x,j)=>lens(B,x,j===3?.132:.156,4,j===3?.084:.102,'Q'+(j+1)));
 for(const x of Lcorr)trim(B,x);
 magnet(B,B.mag[0]);
 const slit=at('Energy slit',B,2.669);
 for(const a of sides){
  box(slit,0,0,a*.0198,.017,.046,.032,brass);
  rod(slit,0,0,a*.061,.004,.057,steel,'z');
 }
 mask(slit,15,17,.395);
 magnet(B,B.mag[1],[-1,.0105,.0018,.047]);
 for(const [j,x]of synQ.entries())lens(R,x[0],x[1],4,.156,x[2]+(Math.floor(j/2)+1));
 for(const [j,x]of synS.entries())lens(R,x[0],x[1],6,.131,x[2]+(Math.floor(j/2)+1));
 for(const m of R.mag)magnet(R,m);
 for(const [j,x]of synBPM.entries())pickup(R,x,'BPM '+(j>=11?j+2:j+1));
 const source=at('BPM 12 · light port',R,34.324);
 rod(source,0,0,-.143,.031,.175,steel,'z');
 box(source,0,0,-.279,.096,.094,.131,navy);
 box(source,0,.056,-.274,.069,.027,.091,cyan);
 for(const [j,x] of ctB.entries())toroid(R,x,j?'DCCT':'FCT',.059);
 const ks=[];
 for(const [j,x] of [injS,kickS,...bumps].entries()){
  const m=at(['KI','KE','Bump 1','Bump 2','Bump 3'][j],R,x),rows=[];
  for(const a of sides){
   rows.push([0,a*.078,0,j===3?.217:.326,.032,.181,j<2?navy:teal]);
   for(const k of [-1,1])rows.push([0,a*.046,k*.019,j===3?.206:.312,.011,.034,copper]);
   if(j!==3)rows.push([0,0,.089*a,.322,.159,.018,slate]);
  }
  bank(m,rows);ks.push(m);mask(m,17,44,.453);
 }
 const cavity=at('499.654 MHz · single accelerating cavity',R,P.rf);
 const wall=new T.LatheGeometry(series(34,u=>new T.Vector2(.041+.193*(sin(PI*u)**.754),.374*(u-.5))),48,.54*PI,1.412*PI).rotateZ(-.5*PI);
 const section=bank(cavity,[[0,0,0,1,1,1,copper]],wall);
 for(const k of sides){
  disk(cavity,k*.206,.047,.059,half,steel);
  face(cavity,k*.244,.064,.009,marine);
  face(cavity,k*.081,.212,.005,navy);
 }
 box(cavity,0,-.097,-.333,.078,.104,.253,slate);
 rod(cavity,0,-.269,-.447,.059,.301,teal);
 plinth(cavity,.571,.362,.265);
 mask(cavity,24,36,.45);cavities.push(cavity);
 for(const [j,x]of [18,23.5,29.6].entries()){
  const g=at(['White D','White QF','White QD'][j],R,x);
  box(g,0,-.193,1.221,1.423,.756,.647,slate);
  for(let k=0;k<7;k++)rod(g,-.583+k*.199,.368,1.323,.077,.367,j%2?brass:teal);
  for(let k=0;k<9;k++)box(g,-.589+k*.148,-.183,.887,.097,.584,.021,steel);
  for(let k=0;k<7;k++)face(g,.791+k*.018,.061,.008,copper).position.z=1.193;
  drivers.push(g);
 }

 for(const [j,m]of HT.mag.entries())magnet(HT,m,j===0?[1,.0035,.001,.052]:j===7?[-1,.0067,.002,.039]:null);
 for(const [j,x]of Hq.entries())lens(HT,x,.21,4,.139,'BTS Q'+(j+1));
 for(const x of Hcorrect)trim(HT,x,.119,.061);
 for(const [j,x]of Hbpm.entries())pickup(HT,x,'LR-BPM '+(j+1));
 for(const [j,x]of Hscreen.entries())screen(x,j+1);
 for(const [j,x]of [1.341,50.427,68.255].entries())toroid(HT,x,'BTS CT'+(j+1));
 const sleeve=at('Uninstrumented sleeve',HT,54.98),tunnel=group('Sleeve shell',null,[0,0,0],[1,0,0],sleeve);
 shell(tunnel,.364,7,slate,.125);
 for(const k of sides)flange(tunnel,k*3.5,.37,navy,.023);
 for(let j=-3;j<=3;j++)flange(tunnel,j,.367,steel,.006);
 const bypass=at('Beam dump with B4 off',D,3.48);
 rod(bypass,-.033,0,0,.096,.286,copper,'x');
 for(let j=0;j<9;j++)face(bypass,j*.046-.136,.126,.012,navy);
 box(bypass,.273,0,0,.156,.323,.356,slate);
 plinth(bypass,.432,.412,.187);mask(bypass,52,55,.41);
 // The vertical bypass is a separate diagnostic path. Only illuminated during the off example.
 const streams=[],curves=[];
 const dots=(n,c,a=.91,z=15)=>{const o=channel(active,c,n,a,z);streams.push(o);return o;};
 const curve=(pts,c,a=.781)=>{const o=trace(active,pts,c,a);curves.push(o);return o;};
 const packet=dots(356,blue,.95,17),halo=dots(323,teal,.82),loss=dots(235,red,.85),field=dots(454,indigo,.81),heat=dots(167,orange),warm=dots(251,copper,.83);
 const front=dots(766,cyan,.82),back=dots(715,marine,.92),flash=dots(293,orange,.99,18),stored=dots(310,navy,.88),ref=dots(312,teal,.89);
 const path=(p,x0,x1,n,fn=()=>0)=>line(x0,x1,n,x=>p.local(x,fn(x)));
 const orbit=curve(path(R,0,R.C,961),blue,.587),onAxis=curve(path(R,-1.48,6.62,143),slate);
 const take=curve(path(R,0,6,123,injX),teal),launch=curve(path(B,2.723,B.C,66),teal);
 const natural=curve(path(R,40,54.9,282),slate),bump=curve(path(R,41.41,54.6,189,bumped),teal),extracted=curve(path(R,kickS,exitS,112,outX),orange);
 const toB1=curve(path(HT,0,1.956,98),orange),toB8=curve(path(HT,67.989,HT.C,98),blue);
 const tunnelRay=curve(path(HT,44.98,61.98,111),blue),duplex=curve(path(D,.256,3.279,44),navy);
 const span=(p,a,b,n,f,fn=(x)=>p.at(x))=>series(n,(_,k)=>fn(lerp(a,b,frac(k/n+f)),k));
 const swirl=(p,x,f,r,n=92)=>series(n,u=>p.local(x+.0052*sin(TAU*5*(u+f)),r*sin(TAU*u),r*cos(TAU*u)));
 function bunch(s,r,w,skin,shift=0){
  const {p,f,x,off}=s;
  const pts=series(129,(u,k)=>{
   const t=frac(k*.372+f)-.5,rho=r*sqrt(frac(k*.673))*sqrt(1-3.82*t*t),a=2.452*k;
   return p.local(x+w*t+shift,off+rho*sin(a),rho*cos(a));
  });
  pulse(packet,pts,skin);
 }
 function fieldGrid(p,m,f){
  const pts=[];
  for(let j=0;j<9;j++)for(let k=0;k<21;k++){
   const v=frac(k/21+Math.sign(m.turn)*f),x=m.a+(j+.5)*m.L/9;
   pts.push(p.local(x,m.dh?.028*(v-.5):.011,m.dh?-.011:.028*(v-.5)));
  }
  pulse(field,pts,.00124);
 }
 function beamLinac(s){
  const {i,x,f,t,distance:d}=s,r=clamp(.00263*d,.000057,.0021);
  if(i<2){
   pulse(heat,series(136,(u,j)=>L.local(-.00033,.0048*sqrt(u)*sin(j*2.44),.0048*sqrt(u)*cos(j*2.44))),.00031);
   pulse(packet,series(187,(u,j)=>{
    const z=.00453*(1-.373*u)*sqrt(frac(j*.6371)),q=frac(j*.262+f);
    return L.local((i===0?.0064:.106)*q*q,z*cos(j*2.41),z*sin(j*2.41));
   }),r*.783);return;
  }
  if(i===2||i===12||i===6){
   const y=i===2?G.ct1:i===6?G.ct2:G.ct3;
   pulse(field,swirl(L,y,f,.031),.00184);
  }
  if(i===3){
   const v=span(L,.242,.715,237,f,(a,k)=>L.local(a,.009*cos(k*.94)*(1.38-1.74*a),.009*sin(k*.94)*(1.38-1.74*a)));
   pulse(halo,v,.000697);
  }
  if(i===4){
   const def=chop((f-.5)*micro);
   const v=span(L,.69,.854,188,f,a=>L.local(a,0,def*ease(a,.746,.846)));
   pulse(packet,v,.000434);
   pulse(heat,series(64,u=>L.local(.778,.0115,.018*(u-.5))),.00072);
   pulse(loss,span(L,.756,.853,56,f,a=>L.local(a,0,-.007*ease(a,.763,.852))),.00047);return;
  }
  if(i===5||i===6){
   for(const [k,m]of [back,halo,flash].entries()){
    const a=span(L,.842,1.14,152,f,(v,j)=>{
     const dt=(k-1)*.034+.009*cos(j*2.43),tt=arrive(dt,v);
     return L.local(v-.1906*tt,.00152*(k-1),.000891*cos(j));
    });pulse(m,a,.000346);
   }
   const q=series(133,(u,j)=>{
    const dt=(u-.5)*.085;
    return L.local(x-.1906*arrive(dt,x),.00136*sin(2.42*j),.00142*cos(2.42*j));
   });pulse(packet,q,.000312);return;
  }
  if(i===7){
   const a=series(147,(u,k)=>L.local(G.start+.08+.009*cos(k),-.614+.612*frac(u+f),-.011+.011*sin(TAU*9*u)));
   pulse(heat,a,.0026);
  }
  if(i>=8&&i<=11){
   const red=[],blue=[];
   for(let k=0;k<84;k++){
    const u=(k+.5)*G.len/84+G.start,t=TAU*(k/3-f),m=sin(t);
    if(Math.abs(u-x)>d*1.067)continue;
    for(let j=0;j<5;j++)(m<0?red:blue).push(L.local(u,.024*cos(j*2.54)*m,.024*sin(j*2.54)*m));
   }
   pulse(heat,red,.00183);pulse(field,blue,.00183);
   if(i===10){
    const z=span(L,G.start+.256,G.end-.198,224,f,(u)=>L.local(u,.01203*cos(TAU*u*3),.01203*sin(TAU*u*3)));
    pulse(halo,z,.0011);
   }
  }
  bunch(s,.00208,.0196,r);
  if(i>=8||i===2)pulse(front,series(217,(u,j)=>L.local(x-.1*(j%6-f)-.008*u,.000783*cos(j),.00099*sin(j))),Math.min(.00053,r));
 }
 function beamLt(s){
  const {f,i,x,distance:d}=s,r=clamp(.003*d,.000247,.00158);
  if(i<=14){
   for(const [m,j]of [[halo,-1],[heat,1]])pulse(m,span(B,.057,1.67,157,f,u=>B.local(u,j*(.009+.00551*cos((u-.467)*5)),.0023*sin(11*u))),.000849);
  }
  if(i>=15&&i<=17){
   if(i===15)fieldGrid(B,B.mag[0],f);
   for(const j of sides)pulse(j>0?loss:halo,span(B,1.698,2.659,157,f,(u,k)=>B.local(u,dispLt(u)*j*.014,.000653*cos(k))),r*.744);
   if(i===16)pulse(heat,[B.local(2.66,.0073),B.local(2.66,-.0073)],.00153);
  }
  if(i===17)pulse(field,swirl(B,2.977,f,.024),.00105);
  if(i===18){launch.visible=onAxis.visible=take.visible=true;
   pulse(heat,span(B,3.046,B.C,103,f,a=>B.local(a,-.0113,0)),.000747);
  }
  bunch(s,.00173,.0146,r*.732);
 }
 function beamRing(s){
  const {i,x,z,f,t,distance:d}=s,r=clamp(.00258*d,.000143,.00249);
  if(i<25){
   if(i===21)fieldGrid(R,R.mag[0],f);
   onAxis.visible=take.visible=launch.visible=true;
   pulse(halo,span(R,0,6,285,f,a=>R.local(a,injX(a))),r*.666);
   if(i===23||i===24){
    pulse(heat,span(R,5.571,6.436,87,f,a=>R.local(a,-.0092*(a-6))),.000792);
    if(i===23||kickDown(f*129)>.05)pulse(field,swirl(R,6,f,.034),.00137);
   }
   bunch(s,.00162,.019,r*.82);return;
  }
  if(i===25)fieldGrid(R,R.mag[1],f);
  if(i===26||i===27||i===33){
   const a=[];
   for(let j=0;j<8;j++)for(let n=0;n<22;n++){
    const ph=TAU*f+kPhase(j,s.phase);
    a.push(R.local(P.rf+.278*(frac(n/22+f)-.5),.025*sin(ph),.025*cos(ph)));
   }
   pulse(field,a,.00238);
   pulse(heat,span(R,P.rf-.232,P.rf+.232,71,f),.00198);
  }
  if(i===31)pulse(field,swirl(R,28.324,f,.034),.00233);
  if(i===32)pulse(heat,series(81,u=>R.local(34.324,-.248*frac(u+f),0)),.00242);
  if(i===28||i===29||i===30||i>=34&&i<=37||i===39||d>12){
   orbit.visible=true;
   const b=[],tails=[];
   for(let j=0;j<25;j++)for(let k=0;k<12;k++){
    const a=x-P.C/P.h*j-(k-5.5)*.008;
    const u=R.local(a,.021*cos(j+k*4),.019*sin(k*4));
    (j===0?b:tails).push(u);
   }
   pulse(halo,tails,clamp(.00403*d,.012,.131));pulse(flash,b,clamp(.00568*d,.015,.167));
   if(i===29||i===30){
    const m=R.mag.flatMap((v,j)=>series(14,t=>R.local(v.a+t*v.L,s.field*.114,.161)));
    pulse(heat,m,.062);
   }
  }
  if(i>=37){
   natural.visible=bump.visible=true;
   const a=i===37?pulseBump(t):1;
   pulse(ref,span(R,41.41,54.44,283,f,u=>R.local(u,a*bumped(u))),Math.min(.0021,r));
   if(i===39||i===40){
    if(pulseKick(f*158-50)>.1)pulse(field,swirl(R,kickS,f,.036),.0016);
   }
   if(i>=40){
    extracted.visible=toB1.visible=true;
    pulse(heat,span(R,kickS,exitS,231,f,u=>R.local(u,outX(u))),Math.min(.0015,.79*r));
   }
   if(i===38||i===42)pulse(stored,[R.at(exitS),R.local(exitS,-.022),R.local(exitS,-.029)],.001414);
  }
  bunch(s,.00159,.0164,r);
 }
 function kPhase(j,q){return j*TAU/8+q;}
 function beamBts(s){
  const {i,x,t,f,distance:d}=s,r=clamp(d*.00286,.000172,.00213);
  if(i===43){natural.visible=toB1.visible=extracted.visible=true;}
  const selected=HT.mag.find(m=>x>=m.a-.061&&x<=m.b+.191);
  if(selected&&!selected.name.match(/B[18]/))fieldGrid(HT,selected,f);
  if(i===45||i===46||i===48||i===50||i===52||i===57||i===63){
   const j=Hbpm.reduce((h,v,k)=>Math.abs(x-v)<Math.abs(x-Hbpm[h])?k:h,0),q=bpm(...monitors[j]);
   const obs=[];
   for(let a=0;a<4;a++){
    const w=a*PI*.5,b=PI*.5-w;
    for(let k=0;k<32;k++)obs.push(HT.local(Hbpm[j]+.15*(frac(f+k/32)-.5),.031*sin(b)*q[a],.031*cos(b)*q[a]));
   }
   pulse(field,obs,.00153);
  }
  if(i===53){
   duplex.visible=true;
   if(f<.543){
    pulse(heat,span(D,0,3.297,128,f),.00381);
    pulse(loss,[D.at(3.3)],.01311);return;
   }
  }
  if(i>=54&&i<=58)tunnelRay.visible=true;
  if(i>=44&&i<=62){
   const a=Math.max(0,x-Math.min(14,d*1.871)),b=Math.min(HT.C,x+Math.min(d*1.871,11));
   for(const k of sides)pulse(k>0?halo:warm,span(HT,a,b,177,f,u=>HT.local(u,k*.012*offsetAt(u),k*.012*yAt(u))),r*.788);
  }
  if(i>=64){
   toB8.visible=true;
   pulse(stored,series(207,u=>[lerp(-1.566,.233,frac(f+u)),0,.0173]),r*.877);
   pulse(ref,series(186,u=>[lerp(-1.566,.233,frac(f+u)),0,0]),r*.645);
   pulse(heat,span(HT,HT.C-.859,HT.C,172,f,u=>HT.local(u,-.0067,0)),r*.655);
  }
  bunch(s,.00154,.01761,r*.855);
 }
 const tags='e⁻|140 kV|CT1|L1 · L2|TM₁₁₀|TM₀₁₀|CT2|2.998 GHz|84|φ|1 · 2 · 3A · 3B · 4|50 MeV|CT3|Q1|Q2 · Q3|60°|δ|Q4 · CT4|20°|29.5 mm|QD|30°|QF|9.2 mrad|KI|FODO|499.654 MHz|6 → 1|25 / 120|White|D · QF · QD|BPM 10|BPM 12|U₀|φₛ|1.5 GeV|5 : 3|2 ms|22 mm|KE|Δx′|7 mm|1 mm|B1|Q1 · Q2|BPM 1|log(R/L)|B2|BPM 2|B3|BPM 3|Q8|BPM 4|B4 OFF|B4|Q11 · Q12|7 m|BPM 5|B5|Q14 · Q15|B6|B7|Q16 · Q17|BPM 7|B8|10°|28.7 mm'.split('|');
 feedStages.forEach((id,j)=>{
  const s=feedState(id,1);mark(tags[j],tags[j],add(s.focus,[0,.122*s.distance,0]),id,id);
 });
 function update(id,f,s){
  active.visible=!!s;
  for(const m of curves)m.visible=false;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of bends)for(const q of m.upper)q.visible=!(s&&s.p===m.p&&Math.abs(s.z-m.m.s)<2.733);
  for(const [m,a,b,alpha]of masks){
   const open=!!s&&s.i>=a&&s.i<=b;
   m.material.transparent=open;m.material.depthWrite=!open;m.material.opacity=open?alpha:1;
  }
  for(const {list,origin,r,a}of nearby){
   const open=!!s&&s.distance<11&&Math.hypot(...sub(s.focus,origin))<r;
   for(const m of list){m.material.transparent=open;m.material.depthWrite=!open;m.material.opacity=open?a:1;}
  }
  if(!s)return;
  if(s.p===L)beamLinac(s);else if(s.p===B)beamLt(s);else if(s.p===R)beamRing(s);else beamBts(s);
 }
 update('',0,null);
 return {body,active,update,cavities,stations,streams,curves,quadrupoles,blades,bends,drivers,rails,screens,rf,ct,ks};
}

