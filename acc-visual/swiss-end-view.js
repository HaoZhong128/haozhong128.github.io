import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './swiss-time.js';
import {BN as G,STO,endPort as at,endPath,endStages,dot,cross,angle,pixel,crystal,bins,dynamics,control,response} from './swiss-end.js';
const {navy,slate,steel,silver,brass,teal,blue,orange}=colors;
const pink=0xde3d72,ice=0x09bcdb,violet=0x7142c7,gold=0xffac21,red=0xde4550,green=0x069471;
const {X,Y,Z,D,H,V,C0,C,P,c1,c2,kv,kh,mirrors,oap,pump,O1,O2,gas,grating,slit,window1,window2,pick,atten}=G;
const {S,U,W,J,A,B,L,det,mx,my,horizon,mDir}=STO;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,shell,post,channel,pulse,glass,trace}=tools(kit,root);
 const body=group('Bernina · transport',endStages[0]),active=group('Bernina · interaction',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('Bernina · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,h=.25){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,h]);});}
 function pipe(a,b,i,r=.051){
  let segment;
  const n=Math.ceil((b-a)/5.64);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n),len=hi-lo,g=part('transport channel',i,(lo+hi)/2);
   segment=g;shell(g,r,len,steel,.118);
   for(const k of sides)flange(g,k*(len/2-.005),r+.009,slate,.005);
   if(len>.8&&a!==33.2){
    post(g,.45,.21,.192,-r-.028);
    if(j%2===0){
     rod(g,0,-.137,.24,.032,.16,steel);rod(g,0,-.224,.24,.059,.092,teal);
     for(let h=0;h<3;h++)rod(g,0,-.092-.02*h,.24,.041,.009,silver);
    }
   }cut(g,0,15,.24);
  }
  return segment;
 }


 function tank(name,i,s,len,r){
  const g=part(name,i,s);
  shell(g,r,len,steel,.118);post(g,.437,r*2.35,len*.688,-r-.031);
  for(const j of sides)flange(g,j*len*.5,r+.007,navy,.005);
  lids.push(box(g,0,r+.008,0,r*1.62,.016,len,slate));return g;
 }
 function aperture(name,i,s,w,h,len,r){
  const g=tank(name,i,s,len,r);
  for(const j of sides){
   box(g,j*(.018+w),0,-.011,.036,.068,.009,brass);
   box(g,0,j*(.016+h),.011,.063,.032,.009,steel);
   rod(g,j*.064,0,-.011,.007,.061,silver,'x');rod(g,0,j*.069,.011,.006,.064,silver);
   box(g,j*.101,0,-.011,.024,.032,.042,teal);box(g,0,j*.103,.011,.041,.025,.04,teal);
  }
  cut(g,i-1,i+1,.37);return g;
 }



 for(const q of [[33.2,gas-.36,0],[gas+.36,grating-.41,1],[grating+.41,slit-.22,2],[slit+.22,O1-.52,3],
 [O1+.52,O2-.52,5],[O2+.52,97.56,6],[98.44,kv.x-.39,9],[kh.x+.39,window1-.111,11],[window1+.111,pick-.121,12],[window2+.072,C-.47,14]])pipe(...q);
 const gasMonitor=tank('split ion collector',1,gas,.72,.156);
 for(const j of sides)for(const k of sides){
  box(gasMonitor,k*.027,j*.065,0,.051,.009,.322,j>0?brass:teal);
  rod(gasMonitor,k*.028,j*.088,.103,.012,.041,steel);
 }
 cut(gasMonitor,0,2,.37);
 const grat=tank('single-shot grating',2,grating,.82,.172);
 for(let j=-6;j<=6;j++)box(grat,j*.004,0,0,.002,.071,.002,j%2?steel:ice,glass(.32));
 rod(grat,-.208,.011,.153,.055,.177,teal,'x');cut(grat,1,3,.27);
 aperture('four tungsten blades',3,slit,.004,.003,.44,.134);
 const om=[O1,O2].map((x,j)=>{
  const h=part('retracted offset mirror '+(j+1),5,x);
  shell(h,.181,1.04,steel,.135);post(h,.43,.453,.73,-.206);
  for(const k of sides)flange(h,.52*k,.188,navy,.007);
  const g=part('mirror carriage',5,x);
  for(let k=-1;k<=1;k++)box(g,k*.038,(j?1:-1)*.014,0,.035,.028,.711,k===0?silver:k<0?teal:blue);
  for(const k of sides)rod(g,k*.045,(j?1:-1)*.068,.257,.014,.084,brass);
  box(g,0,(j?1:-1)*.122,0,.16,.027,.71,slate);
  g.rotation.order='ZXY';
  g.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(mul(Z,-1)),vector(angle(Y,X,-.003)),vector(angle(X,Y,.003))));
  cut(h,4,9,.21);cut(g,4,7,.53);return g;
 });
 cut(tank('DCM · three pairs',7,98,.88,.157),6,9,.22);
 cut(tank('KB pair · B₄C/Mo',10,(kv.x+kh.x)/2,1.53,.173),9,12,.26);
 const optics=mirrors.map(({id,p,t,n},j)=>{
  const g=bases(obj(id,j<2?7:8+j,p),t,n,cross(t,n)),len=j<2?.042:.5;
  if(j<2){
   for(let k=-1;k<=1;k++){
    box(g,0,-.001,k*.028,len,.002,.024,k===0?ice:k===1?violet:teal);
    box(g,0,-.006,k*.028,len,.008,.024,navy);
   }
   box(g,0,-.015,0,.048,.01,.089,brass);
   rod(g,0,-.028,0,.023,.014,slate);
  }else{
   box(g,0,-.012,0,len,.02,.064,navy);box(g,0,-.001,0,len,.002,.064,teal);
   for(const k of sides){
    rod(g,k*.198,-.034,0,.01,.024,brass);
    box(g,k*.192,-.056,0,.072,.022,.083,steel);
   }
   box(g,0,-.078,0,.55,.025,.109,slate);
  }
  cut(g,j<2?6:9,j<2?9:12,.61);return g;
 });
 function window(x,i){
  const g=part('diamond window',i,x);shell(g,.046,.12,steel,.12);
  for(const k of sides)flange(g,k*.052,.056,navy,.006);
  rod(g,0,0,0,.047,.00065,ice,'z',glass(.21));post(g,.206,.172,.111,-.076);
  cut(g,11,15,.34);
 }
 window(window1,12);window(window2,14);
 const timing=part('spectral timing target',13,pick);
 box(timing,0,0,0,.029,.029,.001,ice,glass(.2));
 for(const j of sides)box(timing,.023*j,0,0,.013,.061,.018,slate);
 rod(timing,0,-.074,0,.014,.107,steel);
 const spect=part('optical reader',13,pick+.031);
 // Timing foil, disperser and a row of optical channels. Relay folded
 // into an enlarged horizontal plane to expose the transmitted edge.
 bases(spect,mul(H,-1),V,D);
 box(spect,-.139,0,0,.042,.037,.083,teal);
 box(spect,-.052,0,0,.004,.026,.021,slate).rotation.y=-.45;
 for(let j=0;j<17;j++)box(spect,-.116,0,(j-8)*.004,.005,.017,.0031,j%2?brass:silver);
 const attenuator=part('attenuator filters',14,atten);
 rod(attenuator,0,-.061,0,.013,.082,slate);
 for(let j=-1;j<=1;j++){
  flange(attenuator,0,.021,teal,.003).position.x=.045*j;
  rod(attenuator,.045*j,0,0,.019,.002,j===0?ice:brass,'z',glass(.26));
 }
 for(const g of [timing,spect,attenuator])cut(g,12,15,.35);
 const laser=obj('mid-IR input',15,pump,H);
 box(laser,0,0,-.117,.196,.127,.196,slate);box(laser,0,0,-.014,.154,.087,.02,teal);
 rod(laser,0,0,.021,.041,.062,navy,'z');flange(laser,.051,.042,brass,.005);
 for(const k of sides)rod(laser,.071*k,-.154,-.068,.016,.218,steel);
 cut(laser,14,18,.47);
 const face=unit(sub(D,H)),mirror=bases(obj('bored off-axis parabola',16,oap),mul(unit(add(D,H)),-1),V,face);
 // Segmented annulus with a through-hole for the XFEL axis.
 const parabola=obj('gold parabolic annulus',16,oap);
 const idx=[],vertices=[];
 for(let j=0;j<=52;j++)for(let k=0;k<=7;k++){
  const r=.009+.009*k,x=r*Math.cos(j*TAU/52),y=r*Math.sin(j*TAU/52);
  const a=.295,b=x*x+y*y;
  const z=x-b/(2*a);
  const p=add(add(mul(D,x),mul(V,y)),mul(H,z));
  vertices.push(...p);
  if(j&&k){const l=8*j+k;idx.push(l,l-8,l-9,l,l-9,l-1);}
 }
 const surf=new TH.BufferGeometry();surf.setAttribute('position',new TH.Float32BufferAttribute(vertices,3));surf.setIndex(idx);surf.computeVertexNormals();
 parabola.add(new TH.Mesh(surf,new TH.MeshStandardMaterial({color:brass,side:TH.DoubleSide,metalness:.61,roughness:.38})));
 flange(mirror,0,.089,slate,.006);flange(mirror,0,.01,teal,.0017);
 rod(mirror,0,-.156,0,.017,.14,steel);
 box(mirror,0,-.239,0,.174,.033,.163,slate);
 cut(mirror,15,18,.38);cut(parabola,15,18,.55);
 const cryo=obj('nitrogen cryostream',18,move(P,W,-.093),W);
 rod(cryo,0,0,-.042,.024,.129,silver,'z');rod(cryo,0,0,.036,.011,.032,teal,'z');
 for(const j of sides)flange(cryo,j*.021,.023,steel,.0033);
 cut(cryo,17,38,.42);
 const mount=bases(obj('STO six-axis mount',18,P),W,J,U);
 rod(mount,0,0,-.046,.032,.054,slate,'z');flange(mount,-.02,.033,teal,.004);
 rod(mount,0,0,-.012,.011,.019,brass,'z');
 for(const j of sides)box(mount,j*.016,0,-.01,.005,.019,.018,steel);
 cut(mount,17,38,.39);
 const sample=bases(obj('SrTiO₃ · (100)',19,P),W,J,U);
 box(sample,0,0,-.00075,.016,.016,.0015,blue,glass(.58));
 const panel=bases(obj('JUNGFRAU',27,pixel(.005,.009)),A,B,S);
 box(panel,0,0,.019,.115,.142,.033,slate);
 for(const j of sides){
  box(panel,.051*j,0,.002,.012,.137,.009,teal);
  box(panel,0,.065*j,.002,.096,.011,.009,navy);
 }
 for(let j=-1;j<=1;j++)for(const k of sides)box(panel,k*.0194,j*.0389,.001,.0384,.0384,.002,0x16415e);
 rod(panel,.079,0,.022,.017,.072,silver,'x');
 cut(panel,18,38,.58);

 const lattice=obj('connected TiO₆ octahedra',19,P,null,active),pitch=.00283;
 const atoms=[],links=[],faces=[];
 const atom=(q,r,color)=>{
  const m=new TH.Mesh(new TH.SphereGeometry(r,12,8),new TH.MeshStandardMaterial({color,metalness:.39,roughness:.37}));
  m.position.fromArray(q);lattice.add(m);return m;
 };
 const local=(x,y,z)=>add(add(mul(U,x*pitch),mul(W,y*pitch)),mul(J,z*pitch));
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
  if(i*j*k!==0)continue;
  atom(local(i,j,k),.000217,teal);
 }
 const oxygen=new Map();
 for(const i of sides)for(const j of sides)for(const k of sides){
  const center=local(i*.5,j*.5,k*.5);
  const ti=atom(center,.000284,violet),sgn=i*j*k;
  atoms.push({m:ti,q:center,v:mul(J,1.18),w:[0,0,0]});
  const corners=[];
  for(const n of [U,W,J])for(const side of sides){
   const q=move(center,n,side*pitch*.5),key=q.map(x=>Math.round(x*1e7)).join(':');
   if(!oxygen.has(key)){
    const m=atom(q,.000171,red);
    const o={m,q,v:mul(J,n===J?-.93:-.27),w:mul(cross(J,n),sgn*side)};
    oxygen.set(key,o);atoms.push(o);
   }
   const m=rod(lattice,0,0,0,.000036,1,0x677fa4,'y');
   const o=oxygen.get(key).m;
   links.push({m,a:ti,b:o});corners.push(o);
  }
  const g=new TH.BufferGeometry(),index=[];
  for(const x of [0,1])for(const y of [2,3])for(const z of [4,5])index.push(x,y,z);
  g.setIndex(index);g.setAttribute('position',new TH.BufferAttribute(new Float32Array(18),3));
  const face=new TH.Mesh(g,new TH.MeshBasicMaterial({color:sgn>0?0x08b5ac:0x6850c5,side:TH.DoubleSide,...glass(.132)}));
  face.frustumCulled=false;lattice.add(face);faces.push({face,corners});
 }
 const ray=dots(213,ice),infra=dots(256,red),reference=dots(185,violet),axis=dots(176,blue,.8),hit=dots(72,gold,.98,16),vessel=dots(118,teal,.62);
 const paths=dots(510,teal,.44),spot=dots(128,orange),controlSpot=dots(126,ice);
 const scales=[0x183b51,0x20597b,0x238fad,0x00beac,0x80d28a,0xffc04e,0xe85235].map(c=>dots(1300,c,.98,14));
 const span=(a,b,n,t)=>series(n,(_,j)=>mix(a,b,frac(j/n+t)));
 function trajectory(s){
  const {i,f,distance:d}=s,x=s.s,left=Math.max(4,x-d*1.1),right=Math.min(C,x+d);
  const r=clamp(d*.0031,.00026,.021);
  const pos=x=>i===5?x<O1?[x,0,0]:[x,.02*clamp((x-O1)/(O2-O1)),0]:at(x);
  const q=series(181,(_,j)=>pos(lerp(left,right,frac(j/181+f*.68))));
  if(i!==6)pulse(ray,q,r*.75);
  if(i===1){
   pulse(spot,series(115,(_,j)=>add(at(gas-.146+.283*frac(j*.86)),[0,.062*frac(f+j*.073)*(j%2?1:-1),.024*Math.sin(j)])),.0036);
  }
  if(i===2)pulse(reference,span(at(grating),move(at(grating+.156),Z,.191),75,f),.0021);
  if(i===5)pulse(hit,span(pos(O1),pos(O2),71,f),.0078);
  if(i===7||i===8){
   pulse(spot,span(c1.p,c2.p,53,f),.00039);
   pulse(reference,span(c2.p,at(98.101),63,f),.00046);
  }
  if(i===13){
   const t=at(pick);
   const place=(x,y,z)=>move(move(move(t,H,x),V,y),D,.031+z);
   const lens=place(.052,0,0),{timing}=s.row;
   pulse(infra,span(place(-.052,0,-.062),t,88,f),.00082);
   pulse(reference,span(t,lens,92,f),.00076);
   const fans=[],bars=[],edge=.064*(timing.x/160-.5);
   for(let j=0;j<=16;j++){
    const z=(j-8)*.004,transmit=timing.ratio[j*10];
    fans.push(...span(lens,place(.111,0,z),Math.round(20*transmit),f));
    bars.push(...seq(0,.039*(transmit-.55),9,y=>place(.112,y,z)));
   }
   pulse(paths,fans,.00068);pulse(axis,bars,.0014);
   pulse(hit,seq(.1,.126,36,x=>place(x,.018,edge)),.00119);
  }
 }
 function merge(s){
  const {i,f,distance:d}=s,r=clamp(d*.004,.00043,.0034);
  const spread=series(15,(t,j)=>{
   const x=.032*Math.cos(j*TAU/15),y=.032*Math.sin(j*TAU/15);
   return move(move(move(oap,D,x),V,y),H,x-(x*x+y*y)/.59);
  });
  const q=spread.flatMap((p,j)=>span(move(p,H,-.42),p,15,f*.84));
  pulse(infra,q,r*.66);
  pulse(paths,spread.flatMap(p=>span(p,P,28,f*.84)),r*.39);
  pulse(ray,span(at(C-.49),P,160,f),r*.51);
  pulse(hit,[mix(oap,P,f)],r*2.1);
  if(i===18)pulse(vessel,series(114,(_,j)=>move(move(P,W,-.045*(1-frac(f+j*.453))),U,.005*Math.sin(j))),.00063);
 }
 function phonons(s){
  const {i,f,time}=s,q=time,ir=i===20?Math.cos(TAU*17*q)*Math.exp(-.5*(q/.092)**2):0;
  const bend=i===21?.197*Math.cos(TAU*dynamics.freq*.5*q):i===22?.203*s.scale*Math.cos(TAU*dynamics.freq*.5*q):0;
  for(const {m,q,v,w} of atoms)m.position.fromArray(move(move(q,v,.000309*ir),w,bend*pitch*.5));
  for(const {face,corners} of faces){
   const attr=face.geometry.attributes.position;
   corners.forEach(({position:p},j)=>attr.setXYZ(j,p.x,p.y,p.z));
   attr.needsUpdate=true;
  }
  for(const {m,a,b} of links){
   const d=b.position.clone().sub(a.position);
   m.position.copy(a.position).lerp(b.position,.5);
   m.scale.y=d.length();m.quaternion.setFromUnitVectors(vector(Y),d.normalize());
  }
  if(i===20){
   const q=seq(-.006,.005,141,x=>move(move(P,D,x),H,.00071*Math.cos(TAU*(x/.0027-17*time))));
   pulse(infra,q,.000064);
  }
  if(i===22){
   const t=Math.cos(TAU*.5*dynamics.freq*time);
   for(const [j,m] of [ray,reference].entries())pulse(m,seq(0,1,27,k=>move(move(P,J,(j-.5)*.007),W,.0029*k*(j?1:-1)*t*s.scale)),.000077);
  }
 }
 function scatter(s){
  const {i,t,f,distance:d}=s,r=clamp(d*.0033,.00014,.00112);
  if(i===23||i===24){
   // The two packets use a common magnification. Delay scans sample
   // different shots; bnProbe runs once through a fixed-delay pair.
   const {fs,delay,ir,xray}=s.shot;
   const packet=(centre,width,n,radial)=>series(n,(_,k)=>{
    const kappa=Math.sqrt(-2*Math.log((k+.5)/n))*Math.cos(k*2.39996);
    return move(move(P,D,.000013*(centre+width*kappa/2.35482)),V,radial*Math.sin(29*k));
   });
   pulse(infra,packet(fs,150,146,.000207).filter(p=>dot(sub(p,P),D)<.00008),r*1.29);
   pulse(ray,packet(fs-delay,50,135,.000112),r);
   pulse(hit,[P],r*(1.15+3.8*ir));
   if(xray>.002)pulse(spot,seq(0,.004,71,x=>move(P,S,x)),r*(.48+1.57*xray));
   return;
  }
  pulse(ray,span(move(P,D,-.143),P,147,f),r);
  pulse(spot,span(P,det,88,f),r*.86);
  pulse(controlSpot,span(P,pixel(mx,my),81,f),r*.67);
  if(i===25){
   const e=move(P,D,.055);
   pulse(axis,span(P,e,65,.13*f),r*.57);
   pulse(reference,span(e,move(P,S,.055),99,f),r*.62);
  }
  if(i===26){
   const q=unit(sub(S,mul(U,dot(U,S))));
   pulse(reference,span(P,move(P,q,.097),92,f),r*.56);
   pulse(hit,span(move(P,q,.097),move(P,S,.097),26,f),r*.58);
  }
 }
 function onScreen(s){
  const {i,row,t}=s,on=i>=29&&(i!==32||t>=.5);
  const frame=on?row.on:row.off,marks=scales.map(()=>[]);
  for(let j=0;j<bins.length;j++){
   const p=bins[j],u=frame.pixels[j],v=i===31?(u-frame.bg*t)/(568-frame.bg*t):u/600;
   const h=Math.floor(6.98*Math.sqrt(clamp(v)));
   marks[h].push(p.p);
  }
  for(let j=0;j<scales.length;j++)pulse(scales[j],marks[j],.000286);
  if(i===28)pulse(reference,seq(-.004,.022,108,y=>pixel(horizon,y)),.000117);
  const roi=(m,x,y,r)=>pulse(m,seq(0,TAU,81,a=>pixel(x+r*Math.cos(a),y+r*Math.sin(a))),.000113);
  if(i===29||i>=31)roi(spot,0,0,.00224);
  if(i===30||i>=31)roi(controlSpot,mx,my,.00355);
  if(i===31)pulse(hit,bins.filter(p=>p.roi===0).map(p=>p.p),.00016);
  if(i>=35){
   const curve=(fn,color)=>pulse(color,seq(-1,9,161,x=>pixel(.0092+.012*(fn(x)-1),.0026*x-.0018)),.000136);
   if(i===36||i===37)curve(s.fit.pred,reference);
   pulse(axesForTrace,dataPoints(s),.00013);
  }
 }
 const axesForTrace=dots(111,gold,.98,16);
 const dataPoints=s=>s.data.rows.slice(0,s.i===35?s.row.j+1:101).map(q=>pixel(.0092+.012*(q.R-1),.0026*q.t-.0018));

 const labels=[
 ['Aramis','Aramis',at(12)],['Gas monitor','气体监测器',at(gas)],['Spectrum','光谱',at(grating)],
 ['Slits','狭缝',at(slit)],['Bernina','Bernina',at(79)],['Offset mirrors','偏移镜',at(O1)],
 ['Select DCM','切入单色器',at(O2)],['Si(111)','Si(111)',c1.p],['≈ 1 eV','约 1 eV',c2.p],['Transport','输运',at(121)],
 ['KB · vertical','KB 垂直镜',kv.p],['KB · horizontal','KB 水平镜',kh.p],['Diamond','金刚石窗',at(window1)],
 ['Time tool','到达时间',at(pick)],['Attenuator','衰减器',at(atten)],['Mid-IR','中红外',pump],
 ['Bored mirror','开孔反射镜',oap],['Collinear','共线',oap],['135 K','135 K',P],
 ['SrTiO₃','钛酸锶',P],['Ti–O','钛氧伸缩',P],['Opposite tilts','交替反向转动',P],
 ['Variance','涨落方差',P],['Pump and probe','泵浦与探测',P],['9 keV probe','9 keV 探测光',P],
 ['R point','R 点',P],['1.5° exit','1.5° 掠出',P],['JUNGFRAU','JUNGFRAU',det],
 ['Horizon','样品边界',pixel(horizon,0)],['R · diffuse','R 漫散射',det],['M · diffuse','M 漫散射',pixel(mx,my)],
 ['Baseline','本底',pixel(.004,my*.5)],['On / off','开泵与关泵',det],['Arrival time','到达时间',det],
 ['Delay scan','延迟扫描',det],['R and M','R 与 M',pixel(0,my*.5)],['Damped response','衰减振荡',det],
 ['2f','二倍频',det],['Bernina','Bernina',P]
 ];
 labels.forEach(([e,z,p],j)=>mark(e,z,j>=19&&j<=22?move(p,Z,.0042):p,endStages[j],endStages[j]));
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c] of cuts){
   const open=i>=a&&i<=b;m.material.transparent=open;m.material.opacity=open?c:1;m.material.depthWrite=!open;
  }
  const v=i===5?0:i===6?ease(f,.05,.48):1;
  om.forEach((g,j)=>g.position.fromArray([j?O2:O1,j?.02:0,.153*v]));
  const b=i===5?1:i===6?1-ease(f,.48,.96):0;
  for(let j=0;j<2;j++)optics[j].position.fromArray(move(mirrors[j].p,Z,-.177*b));
  lattice.visible=i>=19&&i<=22;
  sample.visible=mount.visible=cryo.visible=!lattice.visible;
  if(!s)return;
  if(i<=14)trajectory(s);
  if(i>=15&&i<=18)merge(s);
  if(i>=19&&i<=22)phonons(s);
  if(i>=23&&i<=27||i===38)scatter(s);
  if(i>=28)onScreen(s);
 }
 update('',0,null);
 return {body,active,update,streams,optics,lattice,atoms,oxygen,links,panel,sample,om,parabola};
}
