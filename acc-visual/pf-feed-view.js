import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,gunSlice,gate,opticalRms} from './pf-feed.js';
import {asRing,PF,AR,feedLine as L,modules,columns,target,gun,arcQ,arcS,AB,cSector,linacLength,pfBT as P,arBT as A} from './pf-feed-orbit.js';
import {clamp,lerp,unit,add,mul,mix,ease,TAU,rad} from './pf-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{},R=PF){
 R=asRing(R);const bt=R.tr;
 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('KEK · injector',null),active=group('KEK · injector motion',null);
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
 const gunHead=at('A1 · DC cathode',L,0);
 rod(gunHead,-.00091,0,0,.0068,.00182,copper,'x');
 rod(gunHead,-.0088,0,0,.009,.014,ceramic,'x');
 rod(gunHead,-.024,0,0,.014,.017,slate,'x');
 face(gunHead,0,.0073,.0007,brass);
 const coil=series(100,t=>[-.00183,.0056*t*sin(TAU*5*t),.0056*t*cos(TAU*5*t)]);
 kit.pipe(coil,.00027,brass,gunHead);
 const gateMesh=at('Pulsed grid',L,gun.grid),wires=[];
 face(gateMesh,0,.0075,.00046,slate);
 for(let i=0;i<6;i++)for(const k of sides){
  const h=.0012*(i+.5)*k,d=2*sqrt(.0075**2-h*h);
  wires.push([0,h,0,.000054,.000068,d,steel],[0,0,h,.000051,d,.000066,steel]);
 }
 const gridWires=bank(gateMesh,wires);gridWires.instanceColor.setUsage(T.DynamicDrawUsage);cover(gunHead,.016,.055);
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
 const solenoid=(s,d,r)=>{
  const g=at('Solenoid',L,s);
  disk(g,0,d,r,half,navy);
  bank(g,series(9,t=>[d*.865*(t-.5),0,0,.079*d,.837*r,.837*r,copper]),cut);
  for(const j of sides)face(g,d*.477*j,r*.86,.0029,steel);
 };
 front('SHB1 · 114.24 MHz',gun.sh1,.252,.345);
 front('SHB2 · 571.2 MHz',gun.sh2,.18,.226);
 front('PB · 2856 MHz',gun.pb,.094,.184);
 for(const s of [.39,.755,1.64,2.44,3.31,3.74,4.61,5.13,5.68,6.18,6.99,7.33])solenoid(s,.16,.108);
 const capture=at('TW · buncher',L,8.17);
 bank(capture,series(34,(t,j)=>[(t-.5)*1.14,0,0,.029,.053,.053,j%2?brass:copper]),half);
 cover(capture,.061,1.226);plinth(capture,.93,.171);
 pipe(L,.14,7.56,.011);
 const merge=at('Electron merger',L,9.21);
 for(const j of sides)box(merge,0,j*.049,0,.366,.04,.248,marine);
 const pick=series(65,u=>[0,0,0].map((_,j)=>[-.63*sin(u*PI/2),0,-.63*(1-cos(u*PI/2))][j]));
 const off=kit.pipe(pick,.017,silver,merge);Object.assign(off.material,glass(.32));
 const rfside=group('HER · RF gun','feed',[-.63,0,-.881],[1,0,0],merge);
 for(let j=0;j<6;j++)rod(rfside,0,0,.09-j*.051,.066,.045,j%2?steel:brass,'z');
 rod(rfside,0,0,-.261,.111,.15,navy,'z');
 const shells=[];
 for(const m of modules){
  const g=at(m.name,L,m.a),common=[],rows=[],power=[];
  for(const col of m.columns){
   const x=col.s-m.a;
   common.push([x,0,0,2,.053,.053,copper]);
   for(const k of sides){
    common.push([x+.916*k,0,0,.085,.068,.068,steel]);
    rows.push([x+.66*k,-.101,0,.069,.077,.118,teal]);
   }
   for(let k=0;k<6;k++)common.push([x+(k-2.5)*.293,0,0,.022,.055,.055,brass]);
   rows.push([x-.818,.194,0,.042,.271,.056,brass],[x-.818,.342,-.261,.071,.071,.522,steel]);
  }
  rows.push([4.18,-.166,0,8.44,.064,.21,slate],[3.35,.342,-.53,6.56,.079,.091,marine]);
  for(let j=0;j<3;j++)rows.push([.69+j*3.49,-.356,0,.143,.327,.16,navy]);
  rows.push([.114,.276,-.824,.16,.656,.181,marine],[.114,.653,-.824,.303,.165,.294,steel],
   [.114,.345,-.667,.083,.072,.294,brass],[.114,-.112,-.824,.42,.192,.468,navy]);
  for(const k of sides){
   power.push([.115,.343+k*.126,-.665,.418,.107,.107,brass]);
   for(const j of sides)power.push([.115+j*.195,.343+k*.126,-.665,.036,.124,.124,steel]);
  }
  bank(g,rows);bank(g,power,barrel);sources.push(g);
  rf.push({m,g,shell:bank(g,common,barrel)});shells.push(g);
  if(m.j<m.n-1){
   quad(L,m.b+.37,.136,'Quad · '+m.sector);
   bpm(L,m.b+.736,.027);
  }
 }
 const cutaway=group('S-band · copper cutaway','feed',[0,0,0],null,body);
 for(let i=0;i<4;i++){
  const bankOfCells=series(57,(t,j)=>[i*2.12+1+1.96*(t-.5),0,0,.032,.052,.052,j%2?copper:0xbd6529]);
  bank(cutaway,bankOfCells,half);
  bank(cutaway,bankOfCells.map(([x])=>[x+.014,0,0,.004,.046,.046,brass]),cut);
 }
 for(const [j,m]of modules.entries()){
  const n=modules[j+1];
  if(n&&n.a-m.b<10)pipe(L,m.b,n.a,.012);
 }
 const rArc=series(176,u=>L.at(AB-4+u*(cSector-AB+7)));
 const pipeArc=kit.pipe(rArc,.024,silver,body);Object.assign(pipeArc.material,glass(.209));
 for(const v of arcQ)quad(L,v,.18,'J · Q');
 for(const v of arcS){
  const g=at('J · S',L,v),rows=[];
  for(let j=0;j<6;j++){
   const a=TAU*j/6;
   for(const [r,h,w,c]of [[.094,.047,.087,navy],[.05,.042,.032,j%2?copper:marine]])rows.push([0,r*cos(a),r*sin(a),.164,h,w,c,a]);
  }
  bank(g,rows);
 }
 // The tungsten target is offset from the electron pass-through hole.
 const t0=at('W · target',L,target),W=.0035;
 const rim=wallShape(.146,1,TAU,42);
 bank(t0,[[0,0,0,.014,.011,.011,brass]],rim);
 rod(t0,0,0,W,.00144,.0143,navy,'x');
 face(t0,-.0072,.00161,.00013,silver);
 box(t0,0,-.021,0,.013,.023,.014,slate);
 const fc=at('Flux concentrator',L,target+.067),fcTurns=[];
 for(let j=0;j<12;j++)fcTurns.push([-.046+.0084*j,0,0,.0076,.0117+j*.0013,.0117+j*.0013,copper]);
 bank(fc,fcTurns,half);
 for(let j=0;j<5;j++){
  const g=at('LAS '+(j+1),L,target+1.85+2.96*j);
  bank(g,series(37,(t,k)=>[(t-.5)*2.58,0,0,.064,.078,.078,k%2?copper:brass]),half);
  bank(g,series(12,(t,k)=>[(t-.5)*2.69,0,0,.198,.119,.119,j%2?navy:steel]),cut);
  plinth(g,2.56,.224);
 }
 solenoid(target+.24,.205,.066);
 for(let j=0;j<4;j++)for(const k of sides){
  const g=at('e⁺ chicane',L,target+15.51+j*.783);
  box(g,0,k*.061,0,.482,.041,.182,teal);
  box(g,0,k*.027,0,.464,.019,.16,brass);
 }
 pipe(L,target-2.62,target-.01,.009);pipe(L,target+.16,target+18.94,.013);
 const dr=at('e⁺ damping transfer',L,cSector+219);
 for(const k of sides){
  const sidearm=kit.pipe(series(54,t=>[k*5.26*t,0,.918*t*t]),.017,silver,dr);
  Object.assign(sidearm.material,glass(.258));
  box(dr,0,k*.06,0,.623,.062,.28,marine);
  box(dr,k*5.251,-.077,.91,.163,.132,.212,teal);
 }
 const panel=at('Timing distribution',L,cSector+224.01);
 for(let j=0;j<4;j++){
  box(panel,j*.183,.072,.377,.168,.214,.161,marine);
  box(panel,j*.183,.084,.459,.133,.117,.012,j<2?teal:steel);
 }
 pipe(L,cSector+482.4,L.C,.015);
 bpm(L,L.C-2.118,.038,'Shot ID · BPM');
 const knives=[];
 function bent(p,m){
  const g=at(m.name,p,m.s),fac=m.family,sep=fac==='septum',switching=fac==='common'||fac==='pulse',main=fac==='arc';
  const n=Math.ceil(m.L/(sep?.061:.143)),r=main?.189:switching?.144:fac==='split'?.059:.128;
  const tint=main?marine:switching?indigo:fac==='split'?jade:p===P?0x316db2:teal;
  const top=[],bottom=[],blade=[];
  const d=m.L/n,k=m.turn/m.L;
  for(let j=0;j<n;j++){
   const w=(j+.5)*d-m.L*.5,a=k*w,X=sin(a)/k,Z=(1-cos(a))/k;
   const row=(arr,y,z,h,b,c)=>arr.push([X-z*sin(a),y,Z+z*cos(a),d*.997,h,b,c,0,-a]);
   for(const k of sides){
    const arr=k>0?top:bottom;
    if(sep){
     const sgn=R.ar?-1:1,h=R.ar?.005:.0043;
     row(arr,k*(h+.002),sgn*.005,.004,R.ar?.023:.019,steel);
     row(arr,k*(h+.009),sgn*.009,.01,.029,tint);
     row(arr,k*(h+.017),sgn*.019,.006,.008,copper);
    }else{
     row(arr,k*.103,0,.061,2*r,tint);
     row(arr,k*.052,0,.043,r*1.35,steel);
     for(const v of sides){
      row(arr,k*.046,v*r*.764,.033,r*.207,brass);
      row(arr,k*.036,v*r*.955,.072,r*.127,navy);
     }
    }
   }
   if(sep){
    const inner=R.ar?.010:-.00635;
    row(blade,0,inner+(R.ar?-.001175:.001175),.017,.00235,copper);
    row(blade,0,R.ar?-.021:.021,.032,.006,navy);
   }
  }
  const roof=bank(g,top);bank(g,bottom);
  if(sep){
   if(m===p.bends.at(-1)){
    const ext=R.ar?.04:.10,sgn=R.ar?-1:1;
    const end=at('S2 · extension',p,p.C);
    box(end,ext/2,0,sgn*(R.ar?-.008825:-.005175),ext,.017,.00235,copper);
   }
   knives.push(bank(g,blade));
  }else plinth(g,.79*m.L,r*1.991,.16);
  bends.push({p,m,roof,g});
 }
 for(const p of [L,P,A])for(const m of p.bends){
  if(p!==L&&p!==bt&&m.s>45)continue;
  if(p===A&&['pulse','common'].includes(m.family))continue;
  bent(p,m);
 }
 for(const p of [P,A]){
  const end=p===bt?p.bends.at(-2).a:45;
  const o=kit.pipe(line(1.09,end,Math.ceil(end*2.4),p.at),.015,silver,body);
  Object.assign(o.material,glass(.193));
 }
 const toCollider=kit.pipe([[0,0,0],[7,0,0],[14,0,.09],[26,0,1.95],[43,0,5.98]],.017,silver,body);
 Object.assign(toCollider.material,glass(.168));
 for(const x of [5,8.75,11.35,14.39,16.85])quad(P,x,.117);
 for(const x of [2.27,6.63,10.72,17.52])bpm(P,x,.033);
 for(const x of [12.68,15.28,26.04,29.77,32.07,43.85])quad(A,x,.098);
 for(const x of [11.16,14.62,25.62,31.66,41.68])bpm(A,x,.03);
 for(const x of [31.64,34.07,40.38,44.55])quad(P,x,.101);
 for(const x of [27.65,33.73,40.97])bpm(P,x,.029);
 const steer=[];
 for(const [n,x]of [25.36,22.58,23.39,24.82,30.41].entries()){
  const g=at('HS'+(n+1),P,x);
  for(const k of sides){
   box(g,0,k*.044,0,.227,.022,.092,steel);
   box(g,0,k*.028,0,.185,.01,.039,brass);
  }
  steer.push(g);
 }
 const bandMonitor=(p,x,r=.033)=>{
  const g=at('Wall monitor',p,x);
  for(let k=-2;k<=2;k++)face(g,k*.011,r,.005,k%2?navy:teal);
  box(g,0,r+.013,0,.03,.03,.042,slate);
 };
 const trims=[];
 if(!R.ar){
  for(const x of [48.82,53.06,60.75,73.17,78.46,83.14,94.81,108.2,111.14,115.9,127.31,133.96,139.54,148.89,161.11,164.59])quad(P,x);
  for(const x of [47.53,52.47,60.28,71.94,80.22,91.44,109.49,133.18,149.8,165.16])bpm(P,x);
  for(const x of [120,146]){
   const g=at('BV · vertical',P,x);
   for(const k of sides){
    box(g,0,0,.088*k,1,.18,.072,marine);box(g,0,0,.041*k,.93,.112,.024,copper);
   }
  }
  const g=at('Dispersive slit',P,54.022);
  for(const k of sides){
   trims.push(box(g,0,0,.023*k,.034,.052,.039,copper));
   rod(g,0,0,.075*k,.008,.065,steel,'z');
  }
  bandMonitor(P,43.07);
 }else{
  for(const x of [52,65,81,92,104,117,129,139,151,165,179,193,201,214,220,225.19,229.47,233.79,239,243,267,274,279,282.51,289.64,294.98,300.25,305.34,310.76,314.18]){
   const q=x>=286&&x<313?x+1.27:x;
   quad(A,q,.146,'AR · Q');bpm(A,q+.32,.033);
  }
  for(const x of [72,132,146,206]){
   const g=at('Vertical bump · BV',A,x);
   for(const k of sides){
    box(g,0,0,k*.071,.835,.13,.062,slate);box(g,0,0,k*.028,.76,.075,.022,brass);
   }
  }
  const tunnel=at('Utility crossing',A,139);
  box(tunnel,0,-.161,0,8.7,.133,.811,slate);
  for(const j of sides)box(tunnel,0,-.03,j*.292,8.7,.129,.075,steel);
  const bridge=at('Suspended chambers',A,253.5);
  for(let j=-1;j<=1;j++){
   bank(bridge,[[4*j,0,0,3.989,.028,.028,silver]],thin);
   for(const k of sides)box(bridge,4*j+.96*k,.257,0,.013,.47,.011,steel);
   face(bridge,4*j+1.984,.034,.005,slate);
  }
  const low=kit.pipe([[-4,-.6,-6],[4,-.6,6]],.026,marine,bridge);
  Object.assign(low.material,glass(.336));bpm(A,315.5,.032);
 }
 const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const core=particles(312,0x0c63bf,.97,18),hot=particles(304,0xef7b20),tealHead=particles(320,0x018777),
  pin=particles(4,0xffac1f,1,20),field=particles(416,0xff9e19),neg=particles(412,0x7353b2),sym=particles(321,0x12b5c8),trail=particles(284,0x1776c8,.45);
 const arcGuide=path(line(AB-4,cSector+3,173,L.at),marine);
 const pGuide=path(line(0,45,226,P.at),blue),aGuide=path(line(0,45,226,A.at),teal);
 const ref=path(line(-2.09,1.7,6,t=>R.world([t,0,0])),slate);
 const bump=path(line(-1.6,.279,6,t=>R.world([t,0,R.ar?-.025:.0125])),teal);
 const beam=path(line(bt.C-6.2,bt.C,138,bt.at),blue);
 const size=(D,m=.0029,b=.085)=>clamp(D*m,.000043,b);
 function source(s){
  const {i,t,f,s:x,elapsed,distance:D}=s;
  const left=[],right=[],mid=[],rf=[],other=[];
  for(let j=0;j<246;j++){
   if(i===0&&j/245>t)continue;
   const tau=1200*(j/245-.5),z=gunSlice(s,tau);
   const r=.0043*sqrt(frac(j*.2134)),a=j*2.39996;
   // Thread the 1.2 mm mesh through open cells before relaxing the sampled cross section.
   const cross=v=>lerp(.0012*Math.round(v/.0012),v,ease(z,gun.grid+.00061,gun.anode));
   (j<82?left:j<164?mid:right).push(L.local(z,cross(r*sin(a)),cross(r*cos(a))));
  }
  if(i===0&&t<.95){
   const glow=series(128,(u,k)=>L.local(.00001,.0056*sqrt(u)*cos(k*2.4),.0056*sqrt(u)*sin(k*2.4)));
   pulse(field,glow,.00015*(1-ease(t,.38,.96)));
  }
  const u=i<2?.000119:size(D,.0032,i===2?.00057:.00216);
  pulse(tealHead,left,u);pulse(core,mid,u);pulse(hot,right,u);
  if(i<3){
   if(i===2)for(const k of sides)for(let j=0;j<60;j++)rf.push(L.local(.077-.069*frac(j/60+2*f),k*.0084,0));
   if(i===2)pulse(field,rf,.00037);return;
  }
  const origin=i<5?gun.sh1:i===5?gun.sh2:i===6?gun.pb:clamp(x,7.64,8.72);
  for(const k of sides)for(let j=0;j<151;j++){
   const q=frac(j/151+t*1.75);
   (q<.5?rf:other).push(L.local(origin+.132*(q-.5),k*.016,k*.014*cos(TAU*q)));
  }
  pulse(field,rf,u);pulse(neg,other,u);
 }
 function walk(s){
  const {p,s:x,f,t,i,distance:D}=s,pts=[],a=[],b=[];
  const near=i===18||i===19||i>=46;
  const w=size(D,.00261,i===18||i===19?.000398:i>=46?.00109:.109);
  for(let j=0;j<105;j++){
   const u=j*2.399963,r=w*1.28*sqrt(j/105);
   pts.push(p.local(x+sin(3*u)*w*2.82,r*cos(u),r*sin(u)));
  }
  pulse(core,pts,w);pulse(pin,[s.point],w*1.37);
  pulse(trail,line(Math.max(0,x-Math.min(12,D*.457)),x,139,p.at),w*.986);
  if([9,10,11,16,17,21,22,25,26,27].includes(i)){
   const low=Math.max(0,x-D*.285),high=x+D*.235;
   const n=396,twist=!R.ar&&i>=26?-1:1;
   for(let j=0;j<n;j++){
    const v=lerp(low,high,j/n),F=twist*cos(TAU*(v-x)/.10497);
    for(const k of sides)(F>0?a:b).push(L.local(v,k*.021,k*(.014+.017*Math.abs(F))));
   }
   pulse(field,a.slice(0,408),size(D,.0027,.0048));pulse(neg,b.slice(0,408),size(D,.0027,.0048));
  }
  if(i>=12&&i<=15){
   arcGuide.visible=true;
   for(let j=0;j<146;j++){
    const v=clamp(x+D*(j/148-.55),AB,cSector);
    for(const k of sides)(k<0?a:b).push(L.local(v,k*.018*sin(PI*(v-AB)/(cSector-AB)),0));
   }
   pulse(tealHead,a,size(D,.00256,.0091));pulse(hot,b,size(D,.00256,.0091));
  }
  if(i===18||i===19){
   for(let j=0;j<116;j++){
    const v=TAU*j/116;
    a.push(L.local(target-.0072,.0035+.00135*cos(v),.00135*sin(v)));
    b.push(L.local(target-.0072,.0015*cos(v),.0015*sin(v)));
   }
   pulse(hot,a,.000077);pulse(sym,b,.000079);
  }
  if(i===20||i===24||i===28||i===37&&!R.ar||i===45){
   const centre=i===20?target+.067:i===24?cSector+224.01:i===28?L.C-2.118:i===37?43.07:R.ar?315.5:165.16;
   for(let j=0;j<164;j++){
    const v=TAU*frac(j/164+1.7*f),r=i===20?.021:i===24?.081:.039;
    a.push(p.local(centre+.034*sin(12*v),r*cos(v),r*sin(v)));
   }
   pulse(sym,a,size(D,.0038,.0045));
  }
  if(i>=29&&i<=36){
   pGuide.visible=true;aGuide.visible=true;
   if(i===30||i===31||i===33||i===34||i===35){
    const u=i===30?.52:i===31?9.15:i===33?21.05:i===34?24.82:33.72;
    for(let j=0;j<156;j++){
     const v=frac(j/156+2*f);
     a.push(p.local(u+(.84*(frac(j*.618)-.5)),0,.052*(v-.5)));
    }
    pulse(field,a,size(D,.00279,.0051));
   }
  }
  if(!R.ar&&(i===35||i===41)){
   const first=i===35?24.38:59.67,last=i===35?34.64:76.07;
   const mult=clamp(D*.0084,.008,.085);
   for(let j=0;j<151;j++){
    const v=clamp(x+D*.66*(j/150-.5),first,last);
    const z=opticalRms(v,1,i===35),y=opticalRms(v,-1,i===35);
    for(const k of sides){
     a.push(P.local(v,k*mult*y,0));b.push(P.local(v,0,k*mult*z));
    }
   }
   pulse(neg,a,size(D,.00153,.014));pulse(tealHead,b,size(D,.00153,.014));
  }
  if(i===39&&!R.ar){
   for(const k of sides)for(let j=0;j<112;j++){
    const v=53.079+frac(1.74*f+j/112)*.917;
    (k<0?a:b).push(P.local(v,k*.006,.0023*sin(j*.87)));
   }
   pulse(hot,a,size(D,.0022,.001));pulse(tealHead,b,size(D,.0022,.001));
  }
  if(i>=46){
   beam.visible=true;ref.visible=true;bump.visible=true;
   for(let j=0;j<110;j++){
    const w=frac(f*1.62+j/110);
    a.push(bt.local(Math.min(bt.C,x+D*(frac(j*.3819)-.5)),.003,.00755*(w-.5)));
   }
   pulse(neg,a,size(D,.00203,.000334));
  }
 }
 function update(id,f,s){
  const transmission=s?.i===1?gate(s.elapsed):0;
  if(gridWires.userData.gate!==transmission){
   gridWires.userData.gate=transmission;
   const ink=new T.Color(steel).lerp(new T.Color(0x02bd78),transmission);
   for(let i=0;i<wires.length;i++)gridWires.setColorAt(i,ink);
   gridWires.instanceColor.needsUpdate=true;
  }
  active.visible=!!s;cutaway.visible=false;
  for(const m of channels){m.visible=false;m.count=0;}
  for(const m of curves)m.visible=false;
  for(const {m,shell}of rf){
   const near=s?.p===L&&s.distance<3.95&&s.x>=m.a-.073&&s.x<m.b+.073;
   shell.visible=!near;
   if(near){cutaway.visible=true;cutaway.matrix.copy(atMatrix(m.a));cutaway.matrixAutoUpdate=false;cutaway.matrixWorldNeedsUpdate=true;}
  }
  for(const [k,m]of trims.entries())m.position.z=sides[k]*(.023+(s?.key==='slit'?.005*(1-s.t):0));
  for(const {roof,m,p}of bends){
   const same=p===s?.p||s?.p===A&&['pulse','common'].includes(m.family);
   roof.visible=!(same&&s.distance<10&&Math.abs(s.x-m.s)<Math.max(1.2,.74*s.distance));
  }
  if(!s)return;
  if(s.i<8)source(s);else walk(s);
 }
 const atMatrix=x=>basis(L,x).setPosition(vec(L.at(x)));
 const tags=['A1',['Grid','栅极'],'200 kV','114.24 MHz','Δt','571.2 MHz','2856 MHz','S band',
  ['Merger','汇合段'],'2π / 3','A','B',['Pulsed Q','脉冲四极铁'],'J · 180°',['Sextupoles','六极铁'],'1.5 GeV',
  'C','2.9 GeV','W','e⁻','FC','LAS','2',['e⁺ branch','正电子支路'],['Pulsed optics','脉冲光学'],'3',
  R.ar?'4 · PF-AR':'4 · PF',R.ar?'6.5 GeV':'2.5 GeV','50 Hz','SY3','BM58',R.ar?'BPAPS1 · 2':'PF-BT',
  'PFBT · ARBT','BPFS',R.ar?'5 / 6.5 GeV':'HS2–HS4',R.ar?'BPAA1 · 2':'QPFA','× 2',
  ...(R.ar?[['Tunnel','专用隧道'],'+60 mm',['Conduit','管线廊道'],'−28 mm','BA3','3 × 4 m',['Matching','匹配段'],'MA','BPM','SI','SII','PF-AR']:
    ['WCM','F4',['Slit','狭缝'],'BH11 · 12','QC','BH21 · 22','BV','BH31 · 32','BPM','S1','S2','PF'])];
 for(const [j,id]of feedStages(R).entries()){
  const s=feedState(id,1,R),a=tags[j],d=s.distance;
  mark(...(Array.isArray(a)?a:[a,a]),add(s.point,s.p.axis(s.x,[0,d*.144,s.direction[1]>.77?.085*d:0])),id,id);
 }
 update('',0,null);
 return {body,active,update,quadrupoles,bends,stations,rf,sources,knives,steer,trims,cutaway};
}
