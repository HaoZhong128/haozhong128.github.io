import {beamWindow} from './sx-cutaway.js';
import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedState,allFeedStages,gainMap,SXFEL,heater,BC1,BC2,gun,modules,cStations,dbaQ,dogleg,
 chicanes,photonTime,compression,dispersion,eta,phaseAdvance,dbaDelay,transportQ,modulation,fodo,sled,csr,
 feedLine as L,softLine as A,hardLine as B,dumpLine as D} from './sx-feed.js';
import {clamp,lerp,unit,add,mul,mix,ease,TAU,rad} from './sx-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('SXFEL · injector',null),active=group('SXFEL · injector motion',null);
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
 const tds=[],lenses=[],coils=[];
 const emitter=at('SXFEL · RF photoinjector',L,0);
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
  // Representative irises along a full length structure, with the C-band stack around 4π/5 per cell.
  const n=isS?86:isX?36:86;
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
  const n=k==='MSEX'?6:k==='MCOR'?2:4,r=m.sec==='SXFEL'?.047:d>.23?.129:.086;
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
 function chicane(m,p,x,d){
  const g=at(m.id,p,x),id=m.section;
  const color=id==='LH'?teal:id==='BC2'?slate:p===A?jade:marine;
  const w=d<.17?.066:d<.65?.112:.142;
  const h=m.roll?.058:.034;
  const segment=k=>[[0,k*h,0,d,h*.64,w*1.34,steel],[0,k*h*1.64,0,d*.98,.56*h,w*1.86,brass],[0,k*h*2.53,0,d,h*1.19,w*2.37,color]];
  bank(g,segment(-1));const roof=bank(g,segment(1));
  bank(g,[[0,0,-w*1.14,d,5.91*h,.39*w,color]]);
  plinth(g,d,w*2.23,.068+h*2.74);bends.push({p,m,g,x,roof});
 }
 const solenoid=(x,d,r)=>{
  const g=at('Solenoid',L,x);fieldSolenoid(g,d,r);coils.push(g);
 };
 solenoid(.206,.156,.059);solenoid(-.067,.036,.05);
 solenoid(4.096,1.137,.104);solenoid(7.64,1.137,.104);
 const station=(p,x,name='Cavity BPM',d=.092)=>{
  const g=at(name,p,x);bpm({p,x,L:d,kind:'BPM'},g);
  return g;
 };
 const lens=(p,x,n=1,d=.181)=>{
  const g=at('Q · '+(n>0?'F':'D'),p,x);
  magneticLens({p,x,L:d,kind:'MQUA'},g);
  if(n<0)g.rotateX(PI/2);
  plinth(g,d,.171,.145);lenses.push(g);
 };
 const pickup=(p,x,name)=>{
  const g=at(name,p,x);
  disk(g,0,.083,.053,cut,slate);
  bank(g,series(11,(u,j)=>[.071*(u-.5),0,0,.005,.058,.058,j%2?brass:teal]),half);
  bank(g,[[0,-.033,-.05,.054,.038,.09,navy],[0,-.033,-.113,.041,.06,.05,marine]]);
 };
 const viewer=(p,x,insert=false)=>{
  const g=at('Screen and optical relay',p,x);
  disk(g,0,.132,.052,half,steel);const h=insert?0:.082;
  const pane=box(g,0,h,0,.003,.058,.079,jade);pane.rotation.y=-PI/4;
  const rows=[[0,.161,0,.022,.147,.022,steel],[0,.245,0,.087,.057,.063,navy],
   [0,.003,-.087,.041,.042,.082,brass],[0,0,-.155,.077,.066,.071,marine]];
  bank(g,rows);screens.push({p,g,pane});
 };
 pickup(L,.539,'ICT');station(L,gun.bpm);viewer(L,gun.screen);
 const entry=at('Laser injection',L,gun.mirror);
 bank(entry,[[0,-.019,-.084,.111,.066,.093,teal],[-.04,-.019,-.177,.029,.094,.133,steel,0,.606],
   [-.14,-.023,-.247,.127,.114,.14,navy]]);
 for(const m of modules){
  buildRF(m,false);
  if(m.band==='S'){
   const g=at('Twin input couplers',L,m.a+.13);
   for(const k of sides){
    bank(g,[[0,0,k*.097,.047,.041,.104,brass],[0,.076,k*.151,.054,.181,.047,copper],
     [0,.18,k*.073,.061,.05,.192,steel]]);
   }
  }
 }
 for(const [j,c]of cStations.entries()){
  const x=c.a+.68;
  const g=at('C-band SLED · '+c.id,L,x);
  const supports=[[0,.118,-.49,.496,.241,.382,navy],[0,-.281,-.49,.385,.619,.272,steel],
   [0,-.594,-.49,.613,.039,.51,teal],[0,.543,-.49,.141,.211,.141,brass],
   [.186,.679,-.49,.521,.075,.061,copper],[.224,.683,-.316,.072,.078,.354,brass],
   [.224,.449,-.146,.067,.51,.074,brass],[.224,.193,-.144,2.26,.068,.052,steel]];
  for(const k of sides){
   const u=.18+k*.17;
   supports.push([u,.74,-.49,.092,.153,.088,brass],
    [.224+1.096*k,.135,-.116,.067,.114,.094,brass]);
   const h=group('SLED resonator','feed',[u,.874,-.49],null,g);h.rotateZ(PI/2);
   disk(h,0,.284,.097,barrel,marine);
   bank(h,series(6,(u,i)=>[(u-.5)*.302,0,0,.023,.102,.102,i%5?teal:brass]),half);
   disk(h,.175,.053,.055,barrel,steel);
  }
  bank(g,supports);
  const tower=group('Klystron','feed',[0,.358,-.49],null,g);tower.rotateZ(PI/2);
  bank(tower,series(7,(v,n)=>[.287*(v-.5),0,0,.038,.103,.103,n%2?navy:marine]),whole);
  sources.push({c,g});
  station(L,c.b+.283);lens(L,c.b+.677,j%2?1:-1,.186);
 }
 for(const p of [L,A])for(const m of p.bends)if(m.id!=='K')chicane(m,p,m.x,m.L);
 const lh=at('Laser heater',L,heater.mid),rows=[];
 for(const k of sides){
  rows.push([0,k*.067,0,.632,.047,.178,navy],[0,k*.108,0,.648,.031,.203,marine]);
  for(let i=0;i<24;i++)rows.push([.025*(i-11.5),k*.027,0,.024,.036,.129,i%2?copper:teal]);
 }
 bank(lh,rows);plinth(lh,.637,.235,.156);
 for(const x of [12.066,15.09]){
  const g=at('Infrared port',L,x);
  bank(g,[[0,0,.059,.042,.038,.066,copper,0,-PI/4],[0,0,.143,.11,.091,.111,navy]]);
 }
 for(const [i,x]of [10.516,10.967,11.418,16.113,16.951,17.789,19.126,30.735,31.387,35.131,41.296,46.165,63.215,76.128,76.774].entries())lens(L,x,i%2?1:-1);
 for(const x of [2.261,5.812,9.416,11.745,13.096,14.067,15.51,18.637,20.047,23.651,27.336,29.752,31.926,35.464,41.679,45.728,63.698,75.695])station(L,x);
 pickup(L,45.318,'BC1 · compression');pickup(L,69.53,'BC2 · compression');
 const dispersive=at('BC1 · energy selection',L,38.266);
 for(const k of sides){
  bank(dispersive,[[0,0,k*.024,.016,.047,.036,brass],[0,0,k*.109,.069,.077,.104,navy],[0,0,k*.173,.029,.032,.056,steel]]);
 }
 buildRF({p:L,id:'C-band TDS',type:'C',x:122.133,L:1.756},true);
 const spectrometer=at('Diagnostic spectrometer',L,123.963);
 bank(spectrometer,[[0,-.096,-.054,.93,.113,.411,marine],[0,0,.131,.93,.211,.062,navy],
  [0,-.042,-.038,.935,.022,.314,copper]]);
 viewer(D,128.863,true);sink(at('Diagnostic dump',D,129.713));
 const rfMonitor=at('Transport pickup',L,130.897);
 disk(rfMonitor,0,.194,.022,half,steel);disk(rfMonitor,0,.053,.031,half,teal);
 for(const [i,x]of transportQ.entries()){
  lens(L,x,i%2?1:-1,.317);station(L,x+.562);
  const g=at('Steering',L,x-.552);
  magneticLens({p:L,x,L:.173,kind:'MCOR'},g);
  if(i%2)g.rotateX(PI/2);
  const shoulder=at('Transport support',L,x+3.634);
  bank(shoulder,[[0,-.081,0,.105,.102,.143,steel],[0,-.382,0,.117,.52,.074,navy],[0,-.653,0,.223,.073,.248,teal]]);
  disk(shoulder,0,.089,.041,cut,steel);
 }
 for(const x of [246.317,249.811,252.746])station(L,x);
 const pulser=at('Bunch distribution',L,252.746);
 const panels=[];
 for(let i=0;i<5;i++)panels.push([.147*(i-2),.142,-.312,.13,.38,.171,i%2?slate:navy],
  [.147*(i-2),.198,-.216,.092,.082,.023,teal],[.147*(i-2),.12,-.216,.092,.027,.023,brass]);
 bank(pulser,panels);
 const kicker=at('Pulsed bend · K',B,dogleg[0]);
 bank(kicker,[[0,-.043,.005,.61,.037,.154,brass],[0,-.112,.005,.61,.098,.238,marine],
  [0,0,-.132,.61,.297,.064,navy],[0,.132,-.012,.61,.042,.169,marine]]);
 for(const k of sides)bank(kicker,[[k*.214,.193,-.088,.081,.206,.083,brass],[k*.214,.288,-.197,.089,.082,.297,steel]]);
 plinth(kicker,.619,.286,.239);
 for(const [i,x]of dbaQ.entries())lens(A,x,i%2?1:-1,.163);
 for(const x of [257.411,262.13,265.822,269.432,275.44,281.425,286.391,291.296,294.659,295.893,298.672])station(A,x);
 for(const [i,x]of [295.089,296.364,297.348,298.221,299.473].entries())lens(A,x,i%2?1:-1);
 for(const [i,x]of [260.117,263.621,268.151,274.931,281.716,288.537,295.128,300.648,306.172,311.687,315.271,316.63,318.19,319.412].entries()){
  lens(B,x,i%2?1:-1);station(B,x+.368);
 }
 station(B,317.516);pickup(B,296.182,'SBP · ICT');
 for(const [p,a,b,w]of [[L,.143,121,.009],[L,121,L.hi,.0175],[A,254.77,A.hi,.012],
  [B,B.lo,B.hi,.012],[D,D.lo,129.377,.015]])pipe(p,a,b,w);
 const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const blueHead=particles(540,0x0976e4,.97,18),tail=particles(248,0xfb8019,.95),
  head=particles(320,0x00846b,.93),excite=particles(535,0xf9a32f),field=particles(552,indigo),
  halo=particles(320,0x009bc8,.73),white=particles(248,0x008681,.93,20),trail=particles(229,blue,.56),
  reject=particles(312,0xd33549,.85);

 const size=(s,k=.00276,hi=.038)=>clamp(s.distance*k,.000037,hi);
 const ring=(p,x,r,t)=>series(162,u=>p.local(x+.012*cos(9*TAU*(u+t)),r*cos(TAU*u),r*sin(TAU*u)));
 const guides=chicanes.map(c=>path(line(c.a,c.b,118,c.p.at),blue,.62));
 const up=path(line(A.lo,300,285,A.at),teal,.69),through=path(line(B.lo,320,198,B.at),blue,.6);
 const folded=(x,start,p,period)=>.0023*sin(TAU*(x-start)/period)*ease(x,start,start+.05)*(1-ease(x,p-.05,p));
 // One sample per equal-charge interval. Its incident photon and electron
 // share a transverse coordinate and meet at x=0 at the sampled arrival time.
 const packets=series(161,(_,j)=>{
  const h=.00123*sqrt(frac(.812*j)),u=photonTime((j+.5)/161);
  return [u,h*cos(j*2.39996),h*sin(j*2.39996)];
 });
 function light(s){
  const {x,t,i}=s,b=[],e=[],a=[];
  for(const [u,y,z] of packets){
   if(i===0||i===1&&u>t){
    b.push([.0029*u+(i===0?.0068*(1-t):-.0029*t),y,z]);
   }else{
    const h=i===1?.006*clamp((t-u)/(1-u)):x;
    const lead=(.5-u)*Math.min(.008,.058*s.distance)*ease(x,.006,.126);
    const r=1+.84*ease(x,.006,.063)-.48*ease(x,.063,.126);
    a.push([h+lead,r*y,r*z]);
    if(i===1&&t-u<.066)e.push([.00009,1.31*y,1.31*z]);
   }
  }
  pulse(field,b,size(s,.0027));pulse(blueHead,a,size(s,.0033));
  if(e.length)pulse(excite,e,size(s,.0024));
  if(i===2)rfField(s);
 }
 function rfField(s){
  const {x,p,f,distance:D}=s;
  const m=s.i===2?{freq:2.856,a:.0004,b:.078,phase:0}:gainMap.find(m=>m.p===p&&x>m.a-.12&&x<m.b+.12);
  if(!m)return;
  const a=[],b=[],pitch=.299792458/m.freq;
  for(let k=0;k<208;k++){
   const v=x+Math.min(.77,.61*D)*(k/207-.5);
   if(v<m.a||v>m.b)continue;
   const amp=s.i===2?(v<.024?1:-1)*cos(Math.PI*clamp((x-.006)/.072)):cos(TAU*(v-x)/pitch+m.phase*rad);
   for(const h of sides)(amp>0?a:b).push(p.local(v,h*(.004+.014*Math.abs(amp)),.002*cos(k)));
  }
  pulse(excite,a,size(s,.00256,.00431));pulse(field,b,size(s,.00256,.00431));
 }
 const diagnosticPath=path(line(D.lo,128.863,116,D.at),orange,.59);
 const peak=particles(333,0x0478d8,.96,18),optical=particles(330,0xa447d4,.92,13);
 function beam(s){
  const {p,x,i,f,distance:d}=s;
  const r=size(s,.00274,.059),w=clamp(.00137,r*.767,r*1.88);
  const envelope=x>121&&x<251,spread=envelope?fodo(x):1,height=envelope?fodo(x,1):1;
  const wave=v=>i===13||i===14?folded(v,13.275,13.875,.05):0;
  const points=series(161,(u,j)=>{
   const a=j*2.39996+f*TAU,h=w*sqrt(frac(.812*j)),v=clamp(x+Math.min(.126,.058*d)*(u-.5),p.lo,p.hi);
   return p.local(v,h*spread*sin(a)+wave(v),h*height*cos(a));
  });
  pulse(blueHead,points,r);pulse(trail,line(Math.max(p.lo,x-Math.min(d*.423,2.71)),x,192,u=>p.local(u,wave(u))),r*.62);
 }
 function modulationView(s){
  const {x,i,f,distance:d}=s,b=[],a=[];
  const w=Math.min(.641,.582*d),z=heater.p.at(heater.mid)[2];
  for(let j=0;j<169;j++){
   const u=frac(1.3*f+j/169),v=x+w*(u-.5);
   if(v>12.04&&v<15.122)a.push([v,.0037*modulation(u),z]);
   const shift=modulation(u)+1.7*ease(v,13.96,14.79)*sin(5.7*j);
   b.push(L.local(v,.00201*shift,.0014*cos(j*2.4)));
  }
  pulse(excite,a,size(s,.00219,.00407));pulse(head,b,size(s,.00224,.00377));
 }
 function chirp(s){
  const {x,i,f,distance:d}=s;
  const a=[],b=[],c=[],r=size(s,.00236,.005);
  const sep=.115*s.span/10;
  for(let j=0;j<174;j++){
   const v=frac(f*1.38+j/174),u=x+(v-.5)*Math.min(2.96,d*.686),h=.00132*sin(2.4*j);
   const shift=dispersion(BC1,u)*Math.min(.015,d*.012);
   a.push(L.local(u,shift,h));b.push(L.local(u,-shift,-h));
  }
  for(let j=0;j<65;j++){
   const h=.00151*cos(j*2.41),k=.00155*sin(j*2.41);
   a.push(L.local(x+sep,h,k));b.push(L.local(x-sep,h,k));
  }
  if(i===22)for(let j=0;j<127;j++)for(const k of sides)c.push(L.local(38.257-.097*frac(1.53*f+j/127),k*.008,.0017*cos(2.4*j)));
  pulse(head,a,r);pulse(tail,b,r);pulse(reject,c,size(s,.00237,.00062));
 }
 function power(s){
  const {i,f,t}=s,a=[],b=[],e=[],u=47.714;
  const amp=sled(s.rfTime);
  for(let j=0;j<172;j++){
   const v=frac(j/172+1.347*f),r=.082*sqrt(frac(j*.629)),theta=TAU*v;
   const y=.211+v*.353;
   a.push([u+r*cos(theta),y,-.49+r*sin(theta)]);
   const rr=.071*amp.stored;
   for(const k of sides)b.push([u+.18+k*.17+rr*sin(theta),.728+frac(j*.838)*.281,-.49+rr*cos(theta)]);
   const z=-.49+.344*ease(v,0,.43),h=.68-.489*ease(v,.43,.74);
   e.push([u+.224+.893*ease(v,.74,1),h,z+.014*cos(9*theta)]);
  }
  pulse(excite,a,size(s,.00278,.0069));pulse(field,b,size(s,.00342,.0077));
  pulse(optical,e,size(s,.00353,.009)*(.61+amp.power*.181));
 }
 function diagnostic(s){
  const {i,x,f,q}=s,a=[],b=[],d=[],photo=[];
  diagnosticPath.visible=i<39||q<.7;
  if(i===39){
   if(q<.69)pulse(excite,ring(D,128.86,.018,f),size(s,.00234));
   if(q>.27)pulse(blueHead,series(172,(u,j)=>L.local(128.863-.411*(1-q)+.056*(u-.5),.002*sin(j),.002*cos(j))),size(s,.00278));
   return;
  }
  for(let j=0;j<219;j++){
   const dt=j/218-.5,h=.00136*cos(2.4*j);
   const u=Math.min(x,128.86),v=i===36?u-.067*dt:u;
   const y=.045*dt*ease(v,121.313,128.72)+h;
   const z=.036*(.41*dt-1.61*dt*dt)*ease(v,124,128.82)+.00114*sin(2.4*j);
   (dt<0?a:b).push((v<D.lo?L:D).local(v,z,y));
   if(i===38&&q>.94)d.push(D.local(128.858,-.151*frac(f+j/219),y));
  }
  const r=size(s,.00246,.00414);
  pulse(head,a,r);pulse(tail,b,r);pulse(excite,d,r*.56);
 }
 function transport(s){
  const {x,i,f,distance:d}=s,a=[],b=[],c=[];
  const r=size(s,.00249,.022);
  const W=Math.min(.572*d,12);
  for(let j=0;j<192;j++){
   const v=x+(frac(j/192+1.36*f)-.5)*W,h=Math.max(.0024,Math.min(.029,d*.0087));
   const ang=j*2.39976;
   a.push(L.local(v,h*fodo(v)*sin(ang),h*fodo(v,1)*cos(ang)));
   if(i===42||i===43){
    const t=frac(1.34*f+j/192);
    b.push(L.local(x-.285*d*t,.013*sin(13*TAU*t),.013*cos(13*TAU*t)));
   }
  }
  if(i===44)for(let j=0;j<135;j++){
   const u=frac(f+j/135);c.push(L.local(x-d*.433*(1-u),.023*(1-u)**2));
  }
  pulse(halo,a,r);pulse(field,b,r);pulse(white,c,r);
 }
 function distribution(s){
  const {x,p,i,f,distance:d}=s;
  const a=[],b=[],e=[],h=[];
  up.visible=through.visible=i<=57||i<=66&&i>=62;
  const r=size(s,.00214,.0082);
  if(i===45||i===46){
   const j=s.shot.n;
   for(let k=0;k<124;k++){
    const v=frac(k/124+1.6*f);
    h.push([252.746+(j-2)*.147,.069+.154*v,-.197+.022*sin(k*2.4)]);
   }
   pulse(j%2?field:excite,h,size(s,.00272));return;
  }
  if(i<=48||i===62||i===63){
   for(let j=0;j<187;j++){
    const u=frac(1.34*f+j/187),x=dogleg[0]+.566*(frac(j*.387)-.5);
    if(i<=48)e.push(B.local(x,.024*sin(j*2.4),.083*(u-.29)));
   }
   pulse(field,e,size(s,.00311,.00515));
  }
  if(i>=49&&i<=60){
   const psi=phaseAdvance(x),amp=csr(psi),trim=i===50||i===56;
   for(let j=0;j<137;j++){
    const u=frac(j/137+f),v=x+(u-.5)*Math.min(.61*d,5.2),y=.0012*sin(j*2.4);
    const sep=eta(v)*Math.min(.037,d*.014);
    a.push(p.local(v,sep,y));b.push(p.local(v,-sep,-y));
    if(i>=52&&i<=54){
     const h=Math.min(.23,.051*d);
     e.push(p.local(v,amp[0]*h,.5*amp[1]*h));
    }
    if(trim)h.push(p.local(v+.062*d*dbaDelay(v,false),0,.018*d));
   }
   pulse(head,a,r);pulse(tail,b,r);pulse(excite,e,r);pulse(field,h,r*.84);
  }else if(i>=64){
   for(let j=0;j<188;j++){
    const v=x+(frac(j/188+f)-.5)*Math.min(.659*d,6.1),h=Math.min(.013,.006*d)*sin(2.4*j);
    a.push(p.local(v,h,.3*h*cos(j)));
   }
   pulse(halo,a,r);
  }
 }
 const reveal=beamWindow(T,body);
 function update(id,f,s){
  active.visible=!!s;
  for(const q of channels){q.count=0;q.visible=false;}
  for(const q of curves)q.visible=false;
  for(const {p,x,roof}of bends)if(roof)roof.visible=!(s&&s.p===p&&Math.abs(x-s.x)<Math.max(.98,s.distance*.67));
  reveal(s);
  if(!s)return;
  const {i,x,p,distance:d}=s;
  if(i<=2){light(s);return;}
  if(i>=36&&i<=39){diagnostic(s);return;}
  if(s.comp)guides[chicanes.indexOf(s.comp)].visible=true;
  beam(s);
  if(i>=45){distribution(s);return;}
  if(i>=26&&i<=28){power(s);return;}
  if(i>=20&&i<=24){chirp(s);return;}
  if(i>=12&&i<=15){modulationView(s);return;}
  if(i>=40){transport(s);return;}
  if([4,6,7,11,25].includes(i)){
   pulse(field,ring(p,x,.021,f),size(s,.00247,.0041));return;
  }
  if(i===3||i===10){
   const r=i===3?.023:.071;
   pulse(halo,series(219,u=>p.local(x+r*3*(u-.5),r*sin(TAU*(2*u+f)),r*cos(TAU*(2*u+f)))),size(s,.00269,.0041));return;
  }
  if(i===5||i===8){
   const twin=i===8;
   for(const h of twin?sides:[1]){
    const q=series(112,(u,j)=>{
     const v=frac(1.48*f+u);
     return twin?L.local(2.739,h*.159*ease(v,0,.79),.019*cos(3*v*TAU)):L.local(gun.mirror-.272*ease(v,.41,1),.119*(1-ease(v,0,.41)),.0015*sin(j));
    });
    pulse(h===1?optical:field,q,size(s,.00291));
   }
   return;
  }
  rfField(s);
 }
 const tags='UV|e⁻|1.6|Bz|600 pC|UV|BPM|σx|2 × RF|2.856 GHz|Bz|125 MeV|LH|ΔE|σE|MBI|−30.5°|250 MeV|11.424 GHz|235 MeV|3.968°|η|Δp|−48 mm|0.81 ps|700 A|5.712 GHz|SLED|2 × RF|4π / 5|640 MeV|BC2|0°|L3|ΔE|1.35 GeV|TDS|Δp|t × E|RF off|Ø 35 mm|FODO|RW|δ(t)|BPM|50 Hz|SUD · SBP|K|3.087°|βx|−0.174°|6°|CSR|π / 2|π|−3.087°|+0.174°|3 m|BPM|η|R₅₆|SUD|20 ms|K off|0°|SUD · SBP|SBP|ICT|Q|BPM|SBP'.split('|');
 for(const [i,id]of allFeedStages.entries()){
  const q=feedState(id,1);mark(tags[i],tags[i],add(q.focus,q.p.axis(q.x,[0,.146*q.distance,.044*q.distance])),id,id);
 }
 update('',0,null);
 return {body,active,update,rf,tds,bends,quadrupoles,stations,sources,kicker,coils,screens,dispersive};
}
