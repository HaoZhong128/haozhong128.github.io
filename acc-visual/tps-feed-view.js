import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,feedLine as L,feedLBT as B,feedBooster as R,feedTR as HT,feedDump as D,
 gun as G,layout as P,Lq,Lcorr,Lbpm,Lscreen,Lct,Hq,Hcorrect,Hbpm,Hscreen,Hct,synQ,synS,synBPM,synScreens,
 injX,outX,injS,exitS,kickS,ki,slit,gateLevel,gateSlice,micro,arrive,dispLt,dispDump,dispTr,probe,tracks,sigma,sliceAt,gap} from './tps-feed.js';
import {clamp,lerp,unit,add,sub,mul,mix,ease,TAU,rad} from './tps-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('TPS · injector',null),active=group('TPS · injector motion',null);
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
  const pts=line(a,b,Math.ceil((b-a)*(p===R?2.5:p===HT?6:18))+2,s=>p.at(s));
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
  const g=at(id,p,x),rows=[],br=p===R,r=br?.052:.0375,len=br?.055:.091;
  disk(g,0,len,r,half,steel);
  for(const k of sides)face(g,k*(len*.5+.007),r,.0037,navy);
  for(let j=0;j<4;j++){
   const a=j*PI/2,s=sin(a),c=cos(a);
   rows.push([0,c*r*.859,s*r*.859,len,.002,.01,brass,a]);
   rows.push([0,c*r*1.341,s*r*1.341,.017,.024,.021,marine,a]);
  }
  bank(g,rows);stations.push({g,x,p,id});sectionCut(g,p,x,.48);return g;
 }

 function screen(p,x,id){
  const g=at(id,p,x);
  rod(g,0,.121,0,.005,.115,steel);
  const plate=box(g,0,.068,0,.0018,.045,.044,teal);plate.rotation.y=.702;
  rod(g,0,0,-.082,.019,.045,brass,'z');
  box(g,0,0,-.132,.052,.05,.06,navy);screens.push({plate,p,x});sectionCut(g,p,x,.414);return g;
 }
 // Sector halves share the same tangent and radii as their reference trajectory.
 function magnet(p,m,knife=null){
  const g=at(m.name,p,m.s),lo=[],hi=[];
  const count=knife?16:p===R?14:10,dx=m.L/count,rho=m.L/m.turn;
  for(let j=0;j<count;j++){
   const a=(j+.5-count/2)*dx/rho,c=cos(a),s=sin(a);
   const row=(y,z,h,w,color)=>[s*(rho-z),y,rho*(1-c)+c*z,dx*1.008,h,w,color,0,-a];
   if(knife){
    const [side,clear,thick,r]=knife;
    lo.push(row(0,side*clear,r*.629,thick,copper),row(0,-side*r,r*.914,.125*r,navy));
    for(const k of sides){
     const q=k>0?hi:lo;
     q.push(row(k*r*.321,-side*r*.461,r*.125,r*.971,brass));
     q.push(row(k*r*.478,-side*r*.466,r*.189,r*1.187,marine));
    }
   }else{
    const width=p===B?.149:.106;
    for(const k of sides){
     const q=k>0?hi:lo;
     q.push(row(k*.103,0,.054,width*2.52,marine));
     q.push(row(k*.043,0,.026,width*1.94,steel));
     for(const a of sides){
      q.push(row(k*.071,.49*a*width,.026,.958*width,copper));
      q.push(row(k*.054,1.154*a*width,.107,.21*width,slate));
     }
     if(p===R)for(const a of sides)q.push(row(k*(.029+a*.003),a*.038,.006,.052,teal));
    }
   }
  }
  const b={p,m,upper:[bank(g,hi)],lower:[bank(g,lo)]};bends.push(b);
  sectionCut(g,p,m.s,.465,.6*m.L+.215);
  if(knife)blades.push(b);
  else plinth(g,.876*m.L,p===B?.409:.342,.181);
 }
 const gun=at('90 kV DC · grid cathode',L,0);
 rod(gun,-.0013,0,0,.006,.00259,copper,'x');
 face(gun,-.001,.006,.0004,steel);
 const filament=series(125,u=>[-.003,.00426*Math.sin(u*TAU*4)*u,.00426*Math.cos(u*TAU*4)*u]);
 kit.pipe(filament,.000321,orange,gun);
 for(let j=0;j<7;j++)rod(gun,-.006-j*.0064,0,0,.013+(j%2)*.004,.00633,j%2?ceramic:steel,'x');
 const grid=[];
 for(let j=-3.5;j<=3.5;j++){
  const r=.00093*j,h=2*sqrt(.0051**2-r*r);
  grid.push(rod(gun,.00171,r,0,.000055,h,slate,'z'));
 }
 for(const x of [.007,.026,.046,.066,.086,.106])disk(gun,x,.00372,.034,aperture,x===.106?brass:steel);
 const vessel=at('Gun column',L,.052);cover(vessel,.039,.123);sectionCut(vessel,L,.052);
 mask(gun,0,2,.42);

 pipe(L,G.gap,L.C,.0112);
 pipe(B,0,B.C-.266,.0107);pipe(B,B.C-.266,B.C,.0041);
 pipe(R,0,R.C,.0166);
 pipe(HT,0,1.13,.00555);pipe(HT,1.13,HT.C-1.41,.0127);pipe(HT,HT.C-1.41,HT.C,.0036);
 pipe(D,.372,3.298,.012);
 const ct=[toroid(L,G.ct1,'WCM'),toroid(L,20.372,'FCT')];
 for(const [k,x]of G.lens.entries()){
  const g=at('Lens '+(k+1),L,x);
  disk(g,0,.081,.063,half,marine);
  for(let j=-4;j<=4;j++)face(g,j*.0076,.051,.00336,copper);
  mask(g,2,11,.487);
 }
 const pre=at('499.654 MHz · SHPB',L,G.pre);
 disk(pre,0,.125,.142,cut,copper);
 for(const j of sides)disk(pre,.064*j,.007,.142,aperture,steel);
 rod(pre,0,-.186,0,.027,.12,brass);rod(pre,0,-.262,0,.044,.055,marine);
 mask(pre,3,9,.431);cavities.push(pre);
 const cells=(x,length,n,r,id)=>{
  const g=at(id,L,x),rows=[],w=[],d=length/n;
  for(let j=0;j<n;j++){
   rows.push([(j+.5)*d,0,0,d*.992,r,r,j%3?copper:brass]);
   w.push([j*d,0,0,d*.104,.951*r,.951*r,steel]);
  }
  w.push([length,0,0,d*.104,.951*r,.951*r,steel]);
  rf.push(bank(g,rows,half),bank(g,w,aperture));
  for(const j of [0,length])face(g,j,r,.00321,navy);
  g.userData.cells=n;cavities.push(g);mask(g,5,18,.51);
  return g;
 };
 cells(G.pbu,G.lp,4,.048,'PBU · 120°');
 cells(G.fbu,G.lf,16,.052,'FBU · 160°');
 for(const [j,x]of G.tube.entries()){
  cells(x,G.len,156,.048,'ACC '+(j+1)+' · 156');
  const drive=at('RF station '+(j+1),L,x),rows=[];
  for(let k=0;k<12;k++)rod(drive,.08,-.413+k*.043,-.727,k%2?.081:.094,.038,k%2?brass:marine);
  box(drive,.84,-.17,-.756,1.033,.542,.421,slate);
  for(let k=0;k<8;k++)box(drive,.39+.129*k,-.161,-.496,.091,.441,.045,steel);
  box(drive,.08,.05,-.351,.079,.067,.648,marine);
  box(drive,.08,.05,-.351,.091,.012,.648,copper);
  if(!j)for(const v of [G.fbu,G.pbu]){
   box(drive,(v-x+.08)/2,.05,v===G.pbu?-.274:-.431,x-v+.158,.049,.052,teal);
   box(drive,v-x+.021,.05,v===G.pbu?-.149:-.201,.072,.061,v===G.pbu?.262:.389,brass);
  }
  for(let k=0;k<3;k++)plinth(at('RF base',L,x+.814+k*1.779),.571,.213);
  for(let k=0;k<9;k++)face(drive,G.len+.008*k,.066,.00319,steel);
  drivers.push(drive);mask(drive,7,18,.49);
 }
 for(const [j,x]of [.063,1.414,7.385,13.528].entries()){
  const g=at('Focusing coil '+j,L,G.fbu+x),rows=[];
  for(let k=0;k<18;k++)rows.push([k*.019,0,0,.017,.094,.094,k%2?teal:marine]);
  bank(g,rows,half);mask(g,7,18,.397);
 }
 for(const [p,xs,tag]of [[L,G.screens,'LINAC'],[B,Lscreen,'LTB'],[R,synScreens,'BR'],[HT,Hscreen,'BTS']])
  xs.forEach((x,k)=>screen(p,x,tag+' SM'+(k+1)));
 screen(D,3.157,'LTD · SME');
 for(const [j,x]of Lq.entries())lens(B,x,.15,4,.085,'LTB Q'+(j+1));
 for(const x of Lcorr)trim(B,x);
 for(const [j,x]of Lbpm.entries())pickup(B,x,'LTB BPM '+(j+1));
 for(const [j,x]of Lct.entries())ct.push(toroid(B,x,j%2?'FCT':'ICT'));
 magnet(B,B.mag[0]);magnet(B,B.mag[1],[-1,.0065,.0018,.057]);
 const jaws=at('HS',B,slit);
 for(const j of sides){
  box(jaws,0,0,j*.0215,.021,.042,.032,brass);
  rod(jaws,0,0,j*.061,.005,.058,steel,'z');
 }
 sectionCut(jaws,B,slit,.403);
 const absorber=at('LTD',D,3.43);
 rod(absorber,.02,0,0,.101,.302,copper,'x');
 for(let j=0;j<7;j++)face(absorber,-.115+.038*j,.121,.011,navy);
 box(absorber,.245,0,0,.136,.33,.385,slate);
 plinth(absorber,.418,.403);mask(absorber,23,28,.43);
 for(const [p,a,b,n,size,m]of [[R,synQ,0,4,.174,'Q'],[R,synS,0,6,.141,'S']])
  for(const [j,[x,l,name]]of a.entries())lens(p,x,l,n,size,name+' · '+(j+1));
 for(const m of R.mag)magnet(R,m);
 for(const [j,x]of synBPM.entries())pickup(R,x,'BR BPM '+(j+1));
 for(const [x,id]of [[1.11,'BR FCT'],[166.09,'DCCT']])ct.push(toroid(R,x,id,.046));
 const ks=[];
 for(const [j,x]of [ki,...kickS].entries()){
  const g=at(['KI','KE1','KE2'][j],R,x),rows=[];
  for(const k of sides){
   rows.push([0,k*.073,0,.5,.043,.178,navy],[0,0,.096*k,.5,.136,.022,slate]);
   for(const z of sides)rows.push([0,k*.039,z*.022,.492,.015,.043,copper]);
  }
  bank(g,rows);ks.push(g);sectionCut(g,R,x,.41,.437);
 }
 const petra=at('PETRA · 5 × 500 MHz',R,P.rf);
 const wall=new T.LatheGeometry(series(28,u=>new T.Vector2(.037+.193*(sin(PI*u)**.771),.299*(u-.5))),32,.54*PI,1.412*PI).rotateZ(-.5*PI);
 bank(petra,series(5,(u,j)=>[(j-2)*.3,0,0,1,1,1,j%2?brass:copper]),wall);
 for(let j=-2;j<=2;j++){
  face(petra,.3*j,.231,.0045,teal);
  rod(petra,.3*j,-.107,-.246,.027,.103,brass,'z');
 }
 for(const j of sides){
  disk(petra,j*.781,.059,.056,half,steel);
  face(petra,j*.822,.062,.0094,marine);
 }
 box(petra,0,-.146,-.376,.215,.135,.243,slate);
 rod(petra,0,-.264,-.44,.058,.312,teal);
 plinth(petra,1.446,.541,.283);
 sectionCut(petra,R,P.rf,.524,1.44);cavities.push(petra);
 for(const [j,m]of HT.mag.entries()){
  const a=j<2?[1,.0065,.002,.053]:j>=4?[-1,.003,.003,.042]:null;
  magnet(HT,m,a);
 }
 for(const [j,x]of Hq.entries())lens(HT,x,j<4?.30:.40,4,.128,'BTS Q'+(j+1));
 for(const x of Hcorrect)trim(HT,x);
 for(const [j,x]of Hbpm.entries())pickup(HT,x,'BTS BPM '+(j+1));
 for(const [j,x]of Hct.entries())ct.push(toroid(HT,x,j===1?'BTS FCT':'BTS ICT'));
 const streams=[],curves=[];
 const dots=(n,c,a=.91,z=15)=>{const o=channel(active,c,n,a,z);streams.push(o);return o;};
 const curve=(pts,c,a=.781)=>{const o=trace(active,pts,c,a);curves.push(o);return o;};
 const packet=dots(356,blue,.95,17),halo=dots(323,teal,.82),loss=dots(235,red,.85),field=dots(454,indigo,.81),heat=dots(850,orange),warm=dots(251,copper,.83);
 const front=dots(766,cyan,.82),back=dots(715,marine,.92),flash=dots(293,orange,.99,18),stored=dots(310,navy,.88),ref=dots(312,teal,.89);
 const path=(p,x0,x1,n,fn=()=>0)=>line(x0,x1,n,x=>p.local(x,fn(x)));

 const orbit=curve(path(R,0,R.C,1861),blue,.531);
 const injection=curve(path(B,20.65,B.C,77),teal),onAxis=curve(path(R,-2.12,1.17,72),slate),capture=curve(path(R,injS,ki+.27,68,injX),teal);
 const route=curve(path(R,kickS[0]-.61,exitS+2.3,173),slate),extraction=curve(path(R,kickS[0],exitS,164,outX),orange);
 const se=curve(path(HT,0,2.3,121),orange),si=curve(path(HT,22.36,HT.C,116),blue);
 const diagnostic=curve(path(D,0,3.299,106),violet),normal=curve(path(B,4.888,8.422,114),teal);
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

 function three(s,n){
  const points=[[front,61],[packet,133],[flash,54]];
  for(const [j,[o,count]]of points.entries()){
   const sl=sliceAt(j,n),pos=s.x-.299792458*sl.dt;
   const pts=series(count,(u,k)=>{
    const a=2.434*k,r=.0033*sqrt(frac(.743*k)),v=frac(u+s.f)-.5;
    const dz=r*cos(a),dy=r*sin(a)+1.784*sl.delta;
    return s.p.local(pos+.011*v,dz,dy);
   });pulse(o,pts,.001172);
  }
 }
 function linac(s){
  const {i,x,distance:d,t,f}=s,r=clamp(d*.00277,.000039,.0021);
  if(i<3){
   pulse(heat,series(147,(u,j)=>L.local(-.00033,.0048*sqrt(u)*sin(j*2.44),.0048*sqrt(u)*cos(j*2.44))),.00031);
   const a=series(185,(u,j)=>{
    const v=(j+.5)/185,q=(.0041-.00205*(i===2?t:0))*sqrt(frac(j*.7683));
    return L.local(gateSlice(i,t,v),q*cos(j*2.41),q*sin(j*2.41));
   });pulse(packet,a,r*.852);
   if(i===1&&gateLevel(2*t-1)>.012)pulse(field,span(L,.0014,.0019,61,f,(v,j)=>L.local(v,.00093*(j%9-4),.0039*sin(j))),.00017);
   return;
  }
  if(i===3||i===15||i===18)pulse(field,swirl(L,i===3?G.ct1:i===15?8.113:20.372,f,.031),.0017);
  if(i===4||i===10){
   const a=i===4?.252:1.595,b=i===4?.515:2.345;
   pulse(halo,span(L,a,b,237,f,v=>{
    const q=(v-a)/(b-a),w=(1.323-q)*.008;
    return L.local(v,w*cos(q*11),w*sin(q*11));
   }),.000681);
  }
  if(i>=5&&i<=7){
   for(const [j,o]of [front,packet,flash].entries()){
    const z=series(128,(u,k)=>{
     const dt=(j-1)*.278+(u-.5)*.242,err=arrive(dt,x);
     return L.local(x-.1578*err,.00232*cos(2.423*k),.00244*sin(2.423*k));
    });pulse(o,z,.000572);
   }
   pulse(field,span(L,G.pre-.059,G.pre+.059,72,f,u=>L.local(u,0,.021*sin(TAU*(f+3*u)))),.00122);return;
  }
  if(i>=8&&i<=17){
   const warm=[],cold=[];
   for(const [x0,N,len,step]of [[G.pbu,4,G.lp,1/3],[G.fbu,16,G.lf,4/9],...G.tube.map(q=>[q,156,G.len,1/3])]){
    for(let j=0;j<N;j++){
     const at=x0+(j+.5)*len/N;if(Math.abs(at-x)>Math.min(1.277,d*1.03))continue;
     const v=sin(TAU*((j+.5)*step-x*step*N/len+x0*step*N/len+.25));
     if(Math.abs(v)<.154)continue;
     for(let k=0;k<4;k++)(v>0?warm:cold).push(L.local(at,.013*cos(k*PI*.5)*v,.013*sin(k*PI*.5)*v));
    }
   }
   pulse(heat,warm,.00244);pulse(field,cold,.00222);
   if(i===11||i===16||i===17){
    const u=G.tube[i===11?0:i===16?1:2]+.08;
    pulse(halo,series(133,(q,k)=>L.local(u+.021*cos(k),lerp(-.708,-.022,frac(q+f)),.054+.008*sin(k))),.0025);
   }
  }
  if(i>=14){
   three(s,0);return;
  }
  bunch(s,.00205,.0163,r);
 }
 function switchyard(s){
  const {i,t,x,f,distance:d}=s,r=clamp(.00274*d,.000227,.00178);
  if(i===19||i===34)pulse(field,swirl(B,i===19?.817:20.675,f,.031),.00139);
  if(i>=20&&i<=22){
   const k=.05+(i===20?.5:t),sample=Math.min(4.314,x);
   const spot=(j)=>series(145,(u,h)=>{
    const v=sqrt(-2*Math.log(.002+.998*frac(h*.7387)))*cos(h*2.471);
    return B.local(4.314,.008*sigma(k)*v,.00311*sin(h*2.471));
   });
   for(const j of sides)pulse(j<0?halo:heat,span(B,1.756,4.313,147,f,a=>B.local(a,j*.008*sigma(k,Math.max(a-1.94,0)),0)),.000741);
   if(i>20)pulse(flash,spot(k),.000771);
   pulse(field,swirl(B,1.94,f,.052),.00206);
   if(i>20){pulse(packet,span(B,1.942,4.313,203,f,(u,j)=>B.local(u,.004*cos(j)*sigma(k,u-1.94),.00142*sin(j*2.45))),.000719);return;}
  }
  if(i===23||i===27||i===28){normal.visible=diagnostic.visible=true;}
  if(i===28)fieldGrid(B,B.mag[0],f);
  if(i>=28&&i<=32){
   for(const j of sides){
    const a=Math.max(4.91,x-Math.min(6,d*2.589)),b=Math.min(17.8,x+Math.min(4,d*2.37),slit);
    if(a<b)pulse(j<0?loss:heat,span(B,a,b,139,f,u=>B.local(u,-j*.0065*dispLt(u))),r*.629);
    pulse(j<0?front:halo,span(B,Math.max(a,4.91),Math.min(21,x+2.82),137,f,u=>B.local(u,-j*.00323*dispLt(u))),r*.664);
   }
   if(i===30||i===31)pulse(flash,[B.local(slit,-.00799),B.local(slit,.00799)],.0012);
  }
  if(i===33)readout(B,18.138,[.107,-.313],f);
  if(i===35){injection.visible=onAxis.visible=capture.visible=true;}
  bunch(s,.00159,.0151,.863*r);
 }
 function dump(s){
  const {i,f,x,distance:d}=s;
  diagnostic.visible=normal.visible=true;
  if(i===27){
   // New shot waiting upstream rather than particles moving backwards.
   pulse(packet,span(B,4.438,4.837,111,f),.00216);return;
  }
  if(i===24)fieldGrid(D,D.mag[0],f);
  for(const j of sides)pulse(j<0?front:heat,span(D,.332,i===25?3.157:3.283,141,f,u=>D.local(u,-.005*j*dispDump(u))),.000981);
  if(i===25)pulse(flash,series(124,(u,j)=>D.local(3.151,.00453*cos(j),.00119*sin(j*2.422))),.00084);
  if(i===26)pulse(loss,series(113,(u,j)=>D.local(3.305,.021*sqrt(u)*cos(j),.021*sqrt(u)*sin(j))),.00215);
  bunch(s,.00183,.0146,clamp(.00249*d,.000512,.00244));
 }
 function readout(p,x,xy,f){
  const levels=probe(...xy);
  const pts=levels.flatMap((v,j)=>{
   const a=j*PI/2;
   return series(46,u=>p.local(x+.056*(frac(u+f)-.5),.033*v*cos(a),.033*v*sin(a)));
  });pulse(field,pts,.00165);
 }
 function petraField(s){
  const a=[],b=[];
  for(let j=-2;j<=2;j++)for(let h=0;h<36;h++){
   const x=P.rf+j*.3,phase=(s.x-x)*PI/.3+s.phase;
   const scale=.074*Math.abs(sin(phase)),k=h*2.43;
   (sin(phase)>0?a:b).push(R.local(x+.182*(frac(h/36+s.f)-.5),scale*cos(k),scale*sin(k)));
  }
  pulse(heat,a,.00633);pulse(field,b,.00633);
 }
 function ring(s){
  const {i,t,x,z,f,distance:d}=s,r=clamp(d*.00282,.000172,.00218);
  if(i<39){
   injection.visible=onAxis.visible=capture.visible=true;
   pulse(halo,span(R,injS,.53,169,f,a=>R.local(a,injX(a))),.79*r);
   if(i>=37&&gap(i===37?466:970+450*t)>.06)pulse(field,swirl(R,ki,f,.034),.00151);
   if(i===38)pulse(heat,swirl(R,1.11,f,.035),.00164);
  }
  if(i===40||i===44)fieldGrid(R,R.mag[i===40?0:1],f);
  if(i===41)readout(R,5.75,[.432,-.557],f);
  if(i===39||i===42||i===43||i===44){
   const p=i===39?3.16:i===42?10.61:i===43?11.7025:15.945;
   for(const j of sides)pulse(j<0?front:halo,span(R,p-1.1,p+1.1,163,f,u=>{
    const a=clamp((u-p)/2.2+.5),w=.0132*sqrt(.092+(.57-a)**2);
    return R.local(u,j*(i===44?.0055+.007*a:w),j*(i===44?.005:.011-w));
   }),.000866);
  }
  if(i>=46&&i<=51||i===57)petraField(s);
  if(i>=48&&i<=51){
   const n=i===48?0:i===49?15*t:i===50?15+15*t:30+270*t;
   three(s,n);return;
  }
  if(i===45||d>10||i>=52&&i<=55||i===58||i===59){
   orbit.visible=true;
   const marker=i===59?P.rf:x;
   const v=series(216,(u,k)=>R.local(marker-.025*k,.033*cos(k*2.42),.033*sin(k*2.42)));
   pulse(halo,v,clamp(.00294*d,.0134,.89));
   pulse(flash,[R.at(marker)],clamp(.00627*d,.023,1.42));
   if(i>=53&&i<=55){
    const m=R.mag.flatMap(a=>series(13,v=>R.local(a.a+v*a.L,-.166,.181)));
    pulse(heat,m,.036+s.field*.128);
   }
  }
  if(i===56&&d<14){
   const p=P.rf+15.945;
   pulse(heat,series(163,(v,k)=>{
    const a=p+(k%9-4)*.129;
    return add(R.at(a),mul(R.dir(a),frac(v+f)*1.341));
   }),.00249);
  }
  if(i>=60){
   route.visible=extraction.visible=se.visible=true;
   if(i===60){
    if(gap(475*t-379)>.107)for(const [j,m]of [field,heat].entries())pulse(m,swirl(R,kickS[j],f,.036),.00161);
   }else{
    pulse(field,swirl(R,kickS[i===61?0:1],f,.035),.00188);
    pulse(heat,span(R,kickS[0]-.255,exitS,217,f,u=>R.local(u,outX(u))),r*.763);
   }
   if(i===64)pulse(ref,[R.at(exitS),R.local(exitS,outX(exitS))],.001023);
  }
  if(i!==59)bunch(s,.00165,.0162,r);
 }
 function transfer(s){
  const {i,x,distance:d,t,f}=s,r=clamp(.0027*d,.000177,.00221);
  if(i<=66){
   route.visible=extraction.visible=se.visible=true;
   pulse(front,span(R,exitS-.143,exitS+2.13,169,f),r*.674);
   pulse(heat,span(HT,.021,1.93,155,f,a=>HT.local(a,.00633)),r*.605);
  }
  if(i===67||i===74){
   const k=i===67?0:5;
   readout(HT,Hbpm[k],tracks[k],f);
  }
  if(i>=68&&i<=73){
   if(i===70||i===72)fieldGrid(HT,HT.mag[i===70?2:3],f);
   for(const k of sides)pulse(k>0?halo:warm,span(HT,Math.max(0,x-d*2),Math.min(HT.C,x+2*d),161,f,u=>HT.local(u,-.009*k*dispTr(u))),r*.681);
  }
  if(i===75)pulse(field,swirl(HT,22.206,f,.031),.00144);
  if(i>=76){
   si.visible=true;
   pulse(stored,series(211,u=>[lerp(-1.737,.205,frac(f+u)),0,.0162]),r*.81);
   pulse(ref,series(159,u=>[lerp(-1.737,.205,frac(f+u)),0,0]),r*.633);
   pulse(heat,span(HT,22.55,24.24,178,f,u=>HT.local(u,-.003)),r*.652);
  }
  bunch(s,.00129,.0164,r*.796);
 }
 const tags='e⁻|1 ns|90 kV|WCM|Bz|499.654 MHz|β|Δt|4 × 120°|16 × 160°|3 MeV|RF 1|156|2π/3|ACC 1|SM4|ACC 2|ACC 3|150 MeV|ICT · FCT|Q1A|σ²|ε|LTB · LTD|31°|SME|LTD|83 A|11°|ηₓ|HS|δ|Q3|BPM|ICT|12°|−16 mrad|KI|350 ns|Q1 · Q2|BH|BPM 1|SM|QF|BD|9BA|PETRA|π|3 → 1|15|30|300|496.8 m|3 Hz|Bρ|ΔE|U₀|φₛ|3 GeV|24 / 23|KE|1.3 mrad|2.6 mrad|BD41|SE|A|C|BPM 1|Q3|ηₓ|D1|Q5|D2|Q7|BPM 6|ICT|B|3 mm|24.5 mm'.split('|');
 feedStages.forEach((id,j)=>{
  const s=feedState(id,1);mark(tags[j],tags[j],add(s.focus,[0,.122*s.distance,0]),id,id);
 });
 function update(id,f,s){
  active.visible=!!s;
  for(const m of curves)m.visible=false;
  for(const m of grid)m.material.color.setHex(s?.i===1&&gateLevel(2*s.t-1)>.012?jade:slate);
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
  for(const {plate,x,p}of screens){
   const inUse=!!s&&(p===B&&x===4.314&&(s.i===21||s.i===22)||p===D&&s.i===25);
   plate.position.y=inUse?0:.068;
   plate.material.transparent=inUse;plate.material.depthWrite=!inUse;plate.material.opacity=inUse?.38:1;
  }
  if(!s)return;
  if(s.p===L)linac(s);else if(s.p===B)switchyard(s);else if(s.p===R)ring(s);else if(s.p===D)dump(s);else transfer(s);
 }
 update('',0,null);
 return {body,active,update,grid,cavities,stations,streams,curves,quadrupoles,blades,bends,drivers,rails,screens,rf,ct,ks};
}

