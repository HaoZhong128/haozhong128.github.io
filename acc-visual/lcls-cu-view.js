import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {clamp,TAU,lerp,add,mix} from './lcls-time.js';
import {cu,split,hardware,station,localToWorld} from './lcls-orbit.js';
import {cuStages,cuState,laserAt,heaterAt,headTail,laserSamples,compressors} from './lcls-cu.js';

const {navy,steel,silver,slate,teal,blue,brass}=colors;
const copper=0xd58443,warm=0xf1ad62,cool=0x487eb7,amber=0xe48213,purple=0x8047c6,red=0xc23643,ink=0x06479d;
const seq=(a,b,n,fn=cu.at)=>series(n,u=>fn(lerp(a,b,u)));
const pt=(s,y=0,z=0)=>localToWorld(cu,s,[0,y,z]);
const stations=cuStages.map(id=>cuState(id,1).s);
const region=s=>Math.max(0,stations.findIndex(v=>s<=v+.00001));
const thickBends=new Set(['BX01','BX02','BX11','BX12','BX13','BX14']);
export function buildCu(kit,root,mark=()=>{}){
 const {T,group,box,rod,flange,shell,post,trace,channel,pulse,glass}=tools(kit,root);
 const cavities=[],bends=[],quads=[],covers=[],tmp=new T.Object3D();
 const active=group('Cu · travelling pulse',null);
 const pick=(name,i,s)=>group(name,cuStages[i],cu.at(s),cu.dir(s));
 const machine=(d,i=region(d.s))=>{const g=pick(d.name,i,d.s);g.userData.device=d;return g;};
 // Shared instanced copper ribs, ferrites and feed boxes. The near half of
 // the conducting wall can be opened without changing the vacuum axis.
 const cube=new T.BoxGeometry(),rib=new T.TorusGeometry(1,.093,5,16,Math.PI);
 const paint=new T.MeshStandardMaterial({color:0xffffff,metalness:.44,roughness:.38});
 const vcol=new T.Color();
 function bank(g,geometry,items){
  const m=new T.InstancedMesh(geometry,paint,items.length);
  items.forEach(([x,y,z,w,h,l,c,r=0],j)=>{
   tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.set(0,0,r);tmp.updateMatrix();
   m.setMatrixAt(j,tmp.matrix);m.setColorAt(j,vcol.setHex(c));
  });
  g.add(m);return m;
 }
 const blocks=(g,it)=>bank(g,cube,it);
 const halfRings=(g,it,near=false)=>bank(g,rib,it.map(([z,r,L,c])=>[0,0,z,r,r,L,c,near?Math.PI/2:-Math.PI/2]));
 function screen(g,z,ys=.06){
  box(g,0,ys,z,.039,.03,.035,steel);box(g,0,ys+.014,z,.026,.011,.023,navy);
  box(g,-.007,ys+.015,z-.013,.009,.007,.01,teal);
 }
 function roof(m,d){m.userData.device=d;covers.push(m);return m;}
 // Continuous pipe. Sample the curved portions exactly, including the
 // heater and the two same-sign injection bends. Straight sections stay
 // separate so that long-distance depth sorting does not hide the beam.
 let edge=.09601;
 function tube(a,b){
  if(b-a<.00001)return;
  const n=Math.ceil((b-a)/9);
  for(let j=0;j<n;j++){
   const u=lerp(a,b,j/n),v=lerp(a,b,(j+1)/n),g=pick('Cu · drift',region((u+v)/2),(u+v)/2);
   shell(g,u<11?.011:.017,v-u,silver,.25);
  }
 }
 for(const d of cu.bends){
  tube(edge,d.a);const m=kit.pipe(seq(d.a,d.b,12),d.s<11?.011:.017,silver,root);
  Object.assign(m.material,glass(.22));m.userData.chapter=cuStages[region(d.s)];edge=d.b;
 }
 tube(edge,split);
 const gun=pick('1.6-cell S band',2,0);
 rod(gun,0,0,-.011,.028,.022,copper,'z');flange(gun,-.009,.035,steel,.004);
 rod(gun,0,0,-.031,.011,.018,slate,'z');
 const faces=[[0,.039,.034,slate],[.009,.042,.04,warm],[.022,.042,.045,copper],[.033,.036,.04,brass],
  [.042,.047,.04,warm],[.055,.047,.055,copper],[.069,.047,.044,warm],[.081,.046,.044,copper],[.091,.031,.045,steel]];
 halfRings(gun,faces);roof(halfRings(gun,faces,true),{s:.045,L:.096});
 shell(gun,.039,.089,copper,.095).position.z=.047;
 for(const j of sides){
  box(gun,0,j*.062,.062,.036,.047,.028,brass);box(gun,0,j*.083,.062,.044,.011,.037,slate);
  box(gun,.032,j*.087,.062,.050,.021,.029,copper);
 }
 const mirrors=pick('AM00 · UV steering',0,.49061);
 for(const j of sides){
  const blade=box(mirrors,j*.014,0,0,.003,.012,.012,j===-1?purple:steel);blade.rotation.y=-j*Math.PI/4;
  box(mirrors,j*.025,0,0,.012,.02,.018,slate);
 }
 flange(mirrors,-.032,.024,steel,.002);flange(mirrors,.032,.024,steel,.002);
 const sole=machine(station('SOL1'),3);
 const coils=series(15,(u,k)=>[(u-.5)*.179,.052,.05,k%4?teal:navy]);
 halfRings(sole,coils);roof(halfRings(sole,coils,true),station('SOL1'));
 for(const j of sides)flange(sole,.098*j,.046,slate,.005);
 const sol2=machine(station('SOL2'),4);
 for(const j of sides)flange(sol2,.023*j,.084,teal,.007);
 const heater=machine(station('LH_UND'),8),poles=[],upper=[];
 for(const j of sides){
  const a=j<0?poles:upper;
  for(let i=0;i<18;i++){
   const z=(i-8.5)*.027;
   a.push([0,j*.028,z,.057,.020,.025,(i%2===(j>0?1:0))?cool:0xb64951]);
   a.push([0,j*.041,z,.069,.006,.024,steel]);
  }
  a.push([0,j*.051,0,.083,.012,.506,navy]);
 }
 blocks(heater,poles);roof(blocks(heater,upper),station('LH_UND'));post(heater,.104,.096,.20,-.071);
 for(const z of [9.02,10.75]){
  const m=group('IR turning mirror',cuStages[8],heaterAt(z),cu.dir(8.9));
  const glassPlate=box(m,0,0,0,.003,.016,.022,purple);glassPlate.rotation.y=Math.PI/4*(z<10?-1:1);
  box(m,0,-.018,0,.026,.013,.019,slate);
 }
 function accelerating(d){
  const g=machine(d),L=d.L,r=d.name==='L1X'?.043:d.s<10?.059:.071;
  const hot=d.Eout!==d.Ein;
  const rings=series(d.name==='L1X'?27:d.s<31?39:23,(u,j)=>[(u-.5)*(L-.024),r,r*1.8,j%7===0?slate:hot?j%2?copper:warm:steel]);
  halfRings(g,rings);roof(halfRings(g,rings,true),d);
  const b=[[0,-r*1.30,0,2.30*r,.025,L*.984,navy],[r*.7,r*.82,0,.015,.018,L*.975,teal]];
  for(const j of sides){
   b.push([0,-r*1.98,j*L*.34,r*.85,r*1.16,.075,steel],[0,-r*2.60,j*L*.34,r*2.75,.025,.146,slate]);
   b.push([r*1.27,0,j*(L/2-.073),r*1.22,r*.75,.081,hot?brass:slate],[r*1.92,r*.49,j*(L/2-.073),r*.53,r*1.73,.081,steel]);
   b.push([r*1.92,r*1.28,j*(L/2-.073),r*.8,r*.27,.108,navy]);
  }
  blocks(g,b);cavities.push(g);
 }
 function quadrupole(d){
  const g=machine(d),b=[],r=d.s<11?.03:.046;
  for(let n=0;n<4;n++){
   const a=n*TAU/4,x=Math.cos(a),y=Math.sin(a);
   b.push([r*x,r*y,0,r*.7,r*.86,d.L*.94,n%2?navy:teal,a],
    [r*1.36*x,r*1.36*y,0,r*.41,r*1.05,d.L*.73,brass,a],
    [r*1.76*x,r*1.76*y,0,r*.34,r*3.52,d.L,steel,a]);
  }
  blocks(g,b);quads.push(g);
 }
 function dipole(d){
  const g=machine(d),r=d.s<11?.041:thickBends.has(d.name)?.119:.19;
  const h=d.s<11?.018:.034;
  for(const n of sides){
   const m=blocks(g,[[0,n*(h+r*.19),0,r*1.72,r*.38,d.L*.97,n<0?blue:teal],
    [0,n*(h+r*.43),0,r*1.82,r*.13,d.L*.88,brass],
    [0,n*(h+r*.56),0,r*2,r*.17,d.L*.99,slate]]);
   if(n===1)roof(m,d);
  }
  box(g,r*.95,0,0,r*.18,h*2+r*1.26,d.L*.99,navy);
  if(d.s>11)post(g,.19,r*1.75,d.L*.65,-h-r*.72);
  bends.push(g);
 }
 for(const d of hardware.shared){
  if(d.kind==='Lcavity')accelerating(d);
  if(d.kind==='Quadrupole')quadrupole(d);
  if(d.kind==='SBend'&&d.angle)dipole(d);
  if(d.kind==='SBend'&&!d.angle){
   const g=machine(d);
   for(const j of sides)box(g,j*.039,0,0,.024,.075,d.L,blue);
  }
  if(d.kind==='RCollimator'){
   const g=machine(d);for(const j of sides){
    box(g,j*.054,0,0,.056,.084,.071,slate);box(g,j*.026,0,0,.008,.06,.062,brass);
    rod(g,j*.099,0,0,.014,.05,steel,'x');
   }
  }
  if(d.kind==='Crab_Cavity'){
   const g=machine(d),rings=series(15,u=>[(u-.5)*(d.L-.035),.063,.096,0x846c9c]);
   halfRings(g,rings);roof(halfRings(g,rings,true),d);
   for(const j of sides)box(g,0,j*.072,0,.056,.022,d.L*.93,slate);
  }
  if(d.kind==='Monitor'){
   const g=machine(d),bpm=d.name.startsWith('BPM'),r=d.s<11?.016:.024;
   if(bpm){
    blocks(g,sides.flatMap(n=>[[0,n*r,0,.012,.005,.022,amber],[n*r,0,0,.005,.012,.022,amber]]));
   }else{
    flange(g,0,r*1.37,silver,.003);screen(g,0,r*1.7+.016);
   }
  }
 }
 // Only the beam in the current stage emits light or particles. Colours
 // track the same head and tail even as the energy gradient changes sign.
 const purpleRay=trace(active,[laserAt(0),laserAt(1)],purple,.61);
 const irRay=trace(active,[heaterAt(9.02),heaterAt(10.75)],red,.67);
 const guide=trace(active,seq(8.9,10.85,120),blue,.53);
 const bendsGuide=[...compressors].map(c=>trace(active,seq(c.a,c.b,132),blue,.65));
 const across=[...compressors].map(c=>trace(active,[cu.at(c.a),cu.at(c.b)],slate,.36));
 const channels=[channel(active,ink,120),channel(active,teal,128),channel(active,amber,128),
  channel(active,purple,68),channel(active,red,84),channel(active,0x009bcc,192,.75,8)];
 const [core,head,tail,uv,ir,field]=channels;
 const samples=series(78,(u,i)=>[u*2-1,Math.sqrt(frac(i*.693147)),i*2.399963]);
 const periods=series(11,u=>u),coldRF=hardware.shared.filter(d=>d.kind==='Lcavity'&&d.Ein!==d.Eout);
 function draw(s){
  const {i,u,distance:D}=s;
  const radius=clamp(D*.004,.00052,.055),width=clamp(D*.011,.0015,.055);
  const spray=(a,b,r)=>samples.slice(0,52).map(([v,q,t])=>add(mix(a,b,clamp((v+1)*.5)),[0,Math.sin(t)*r*q,Math.cos(t)*r*q]));
  if(i<2){
   const progress=i===0?u:1,p=laserAt(progress);
   if(i===0||s.power<1)pulse(uv,spray(laserAt(Math.max(0,progress-.097)),p,.004*(1-.7*progress)),radius);
   if(i===0)return;
  }
  if(i===8||i===9){
   // Energy modulation is encoded by colour, not by deflecting the beam
   // vertically. Independent phases slip past one another after the heater.
   const a=[[],[],[]],hot=laserSamples(s.heater,s.mixing);
   hot.forEach(({z,dE},j)=>{
    const p=pt(s.s-z*.059,.004*Math.sin(j*1.29),.004*Math.cos(j*1.316));
    a[dE< -7?1:dE>7?2:0].push(p);
   });
   a.forEach((arr,j)=>pulse(channels[j],arr,.00195));
  }else{
   const a=[[],[],[]],from=i>=20?95:550;
   const span=i<=2?.0032:i===3?.019:i===15||i===16||i===17?.51*s.sigma/550:
      i>=20&&i<=22?1.25*s.sigma/from:clamp(D*.062,.016,1.63);
   const travel=i===1?Math.ceil(samples.length*s.power):samples.length;
   for(let j=0;j<travel;j++){
    const [v,q,t]=samples[j],part=headTail(s,v);
    const y=q*Math.cos(t),z=q*Math.sin(t);
    const amp=i<7?Math.min(.018,D*.022):width;
    const dy=y*amp*(i<7?s.sy/.48:1),dz=z*amp*(i<7?s.sx/.48:1)+part.lateral*8;
    const loc=clamp(s.s-v*span,0,split),color=i<12?0:v<-.25?1:v>.25?2:0;
    a[color].push(pt(loc,dy,dz));
   }
   a.forEach((arr,j)=>pulse(channels[j],arr,radius));
  }
  if(i>=7&&i<=9){
   const x=clamp(s.s,9.02,10.75);
   pulse(ir,series(58,(v,j)=>{const a=lerp(Math.max(9.02,x-.23),Math.min(10.75,x+.04),v);
    return add(heaterAt(a),[0,.008*Math.sin(9*TAU*(a-s.s)/.51),0]);}),.0017);
  }
  if(i===3||i===5){
   const amp=i===3?.032:.042;
   const shell=series(44,(q,j)=>pt(s.s,Math.cos(q*TAU)*amp*s.sy,Math.sin(q*TAU)*amp*s.sx));
   pulse(field,shell,Math.min(.0023,radius*.49));
  }else if(i===24||i===25||i===26){
   const a=[];for(let j=1;j<10;j++)for(let k=0;k<15;k++){
    const w=TAU*k/15,r=.042*(1-.052*j),x=s.s-(.2+.013*j)*j;
    a.push(pt(x,r*Math.cos(w),r*Math.sin(w)));
   }
   pulse(field,a,clamp(.00136*D,.003,.012));
  }else if(i===2||i===4||i===6||i>=12&&i<=14||i===18||i===19||i===23){
   const d=coldRF.find(q=>q.a<=s.s&&q.b>=s.s);
   if(!d&&i!==2)return;
   const L=i===2?.083:d.L,lo=i===2?.003:d.a,r=i===2?.012:i===14?.026:.041;
   const a=[];
   for(const v of periods){
    const x=lo+v*L,phase=TAU*((x-s.s)*(i===14?8:2));
    for(let k=0;k<11;k++){
     const t=k*TAU/11,rr=(.5+.34*Math.cos(phase))*r;a.push(pt(x,rr*Math.sin(t),rr*Math.cos(t)));
    }
   }
   pulse(field,a,clamp(.00134*D,.00072,.0043));
  }
 }
 const tags=[
 ['AM00 · UV', 'AM00 · 紫外光',.49061],['Cu photocathode','铜光阴极',0],['1.6 cells','1.6 腔电子枪',.057],
 ['SOL1','螺线管 SOL1',.196],['L0A · 64 MeV','L0A · 64 MeV',3.04],['QA01 / QA02','匹配四极铁',5.03],['L0B · 135 MeV','L0B · 135 MeV',6.89],
 ['BXH1–2','加热器前两弯',9.35],['758 nm · 9 periods','758 nm · 9 周期',9.875],['BXH3–4','加热器后两弯',10.49],
 ['TCAV0 · off','TCAV0 · 关闭',11.14],['BX01 / BX02','两次 17.5°',18.27],
 ['L1S · 2.856 GHz','L1S · 2.856 GHz',24.62],['K21–1D','K21–1D',27.86],['L1X · 11.424 GHz','L1X · 11.424 GHz',30.05],
 ['BC1 · BX11','BC1 · 第一弯',31.49],['CE11 / OTR11','CE11 / OTR11',34.71],['BC1 · BX14','BC1 · 第四弯',37.82],
 ['L2 · LI22','L2 · 22 区',165],['LI24 · 5 GeV','24 区 · 5 GeV',382],['BC2 · BX21','BC2 · 第一弯',398.98],
 ['CE21 / OTR21','CE21 / OTR21',410.22],['BC2 · BX24','BC2 · 第四弯',421.46],
 ['L3 · LI25','L3 · 25 区',474],['LI26 · 8 GeV','26 区 · 8 GeV',615],['LI28 · RF off','28 区 · 射频关闭',756],
 ['C29446','准直器 C29446',879.116],['Q50Q1','Q50Q1 匹配四极铁',1035.48],['Q50Q2 · BSY','Q50Q2 · 分配区',1041.75]
 ];
 tags.forEach(([en,zh,x],i)=>mark(en,zh,pt(x,x<.1?.021:x<1?.034:x<11?.068:.125),cuStages[i],cuStages[i]));
 function update(id,f,s){
  active.visible=!!s;
  for(const m of covers){
   const d=m.userData.device;
   m.visible=!s||Math.abs(s.s-d.s)>d.L/2+Math.max(.041,s.distance*.61);
  }
  if(!s)return;
  const i=s.i;
  purpleRay.visible=i<2;irRay.visible=guide.visible=i>=7&&i<=9;
  bendsGuide.forEach((m,k)=>{m.visible=across[k].visible=k?i>=20&&i<=22:i>=15&&i<=17;});
  channels.forEach(m=>{m.visible=false;m.count=0;});draw(s);
 }
 update('',0,null);
 return {update,active,cavities,bends,quads,covers,channels};
}
