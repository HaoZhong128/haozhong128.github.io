import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './tps-time.js';
import {TPS as G,endPort as at,endPath,endStages,cross,angle,scattering,point,center,position} from './tps-end.js';
const {navy,slate,steel,silver,brass,teal,blue,orange}=colors;
const pink=0xde3d72,ice=0x09bcdb,violet=0x7142c7,gold=0xffac21,red=0xde4550,green=0x069471;
const {D,H,V,C,P,lambda,c1,c2,hc,hf,stations:S,mirrors,card,ref,calibration,base,pitch,channels,L,sep,modules}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,shell,post,channel,pulse,glass,trace}=tools(kit,root);
 const body=group('TPS · 19A1 · transport',endStages[0]),active=group('TPS · 19A1 · interaction',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('TPS · 19A1 · '+name,endStages[i],p,d,g);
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
   if(len>.8){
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



 const rad=Math.PI/180;
 for(const q of [[10,21.44,0],[21.76,21.872,1],[22.27,22.48,1],[22.91,22.98,3],[23.26,23.42,4],[23.68,24.817,4],[25.395,26.067,6],[26.253,26.56,6],[26.84,26.985,7],[27.245,27.59,7],[29.41,30.86,9],[31.14,31.285,10],[31.545,31.919,10],[32.181,C-.178,10]])pipe(...q);
 const front=tank('fixed aperture',1,S.mask,.32,.142);
 for(const j of sides){
  box(front,j*.058,0,0,.089,.139,.059,brass);
  box(front,0,j*.045,0,.028,.066,.061,brass);
  for(const k of sides)rod(front,.077*j,.036*k,0,.008,.137,teal,'z');
 }
 cut(front,0,2,.457);
 const col=tank('bremsstrahlung collimator',1,S.collimator,.397,.121);
 for(const k of sides)box(col,k*.054,0,0,.079,.113,.326,slate);
 cut(col,0,2,.36);
 const filters=tank('filter carriage',2,S.filters,.235,.121);
 for(const k of sides){
  const g=group('F'+(k<0?1:2),endStages[2],[0,0,.047*k],null,filters);
  flange(g,0,.043,brass,.008);
  rod(g,0,0,0,.041,.0019,k<0?silver:teal,'z',glass(.372));
  for(const j of sides)rod(g,.049*j,.054,0,.004,.162,teal);
 }
 cut(filters,1,3,.45);
 const separator=tank('diamond window',3,S.window,.159,.099);
 flange(separator,0,.042,teal,.009);
 rod(separator,0,0,0,.038,.003,ice,'z',glass(.361));cut(separator,2,4,.451);
 for(const [i,x,y] of [[4,S.s1,S.scr1],[7,S.s2,S.scr2],[10,S.s3,S.scr3]]){
  aperture('slits',i,x,.008,.006,.28,.134);
  const g=tank('retracted screen',i,y,.26,.122);
  rod(g,0,.087,0,.005,.14,steel);
  box(g,0,.052,0,.046,.04,.004,violet);
  rod(g,0,.147,0,.021,.054,blue);
  cut(g,i-1,i+2,.35);
 }
 const shield=tank('secondary shielding',6,S.shield,.186,.144);
 for(const k of sides)box(shield,.067*k,0,0,.106,.161,.128,slate);
 box(shield,0,-.06,0,.029,.081,.091,brass);
 cut(shield,5,7,.48);
 const shutter=tank('photon shutter',10,S.shutter,.262,.119),blades=[];
 for(const k of sides){
  blades.push(box(shutter,0,k*.054,0,.095,.063,.109,navy));
  rod(shutter,0,k*.119,0,.019,.087,brass);
 }
 cut(shutter,8,11,.45);
 const chamber=tank('liquid nitrogen cooled DCM',5,25.106,.578,.155);
 cut(chamber,4,7,.213);
 const kb=tank('opposed horizontal mirrors',8,28.5,1.82,.16);
 cut(kb,7,10,.233);
 const optics=mirrors.map(({id,p,t,n},j)=>{
  const i=j+5+(j>1?1:0),g=bases(obj(id,i,p),t,n,cross(t,n));
  const l=[.05,.21,.585,.585][j],h=[.04,.03,.021,.021][j];
  box(g,0,-h/2,0,l,h,.04,navy);
  if(j<2){
   box(g,0,-.00064,0,l,.00128,.041,blue);
   box(g,0,-h/2,-.063,l,h,.04,slate);
   box(g,0,-.00064,-.063,l,.00128,.041,violet);
   for(const k of sides)rod(g,0,-.012,.024*k,.004,l+.011,teal,'x');
   for(let z=-2;z<=2;z++)box(g,0,-h-.0042,z*.009,l,.008,.0062,brass);
  }else for(let k=-1;k<=1;k++)box(g,0,-.00061,.0128*k,l,.00122,.012,k===0?ice:k<0?silver:slate);
  box(g,0,-h-.014,0,l+.007,.008,.065,steel);
  for(const k of sides){
   rod(g,l*.364*k,-h-.029,0,.007,.024,brass);
   box(g,l*.364*k,-h-.047,0,.024,.016,.043,teal);
  }
  cut(g,i-1,i+2,.558);return g;
 });
 const circles=bases(obj('triple circle',11,P),D,V,H);
 for(const [j,r] of [.109,.153,.197].entries()){
  flange(circles,-.201,r,j===1?teal:navy,.0174);
  flange(circles,-.183,r,silver,.0043);
  for(let k=0;k<18;k++)rod(circles,r*Math.cos(k*TAU/18),r*Math.sin(k*TAU/18),-.18,.0041,.0076,steel,'z');
 }
 box(circles,0,-.321,-.209,.276,.239,.133,slate);
 box(circles,0,-.447,-.089,.553,.045,.502,navy);
 for(const k of sides){
  rod(circles,k*.172,-.497,-.165,.034,.066,teal);
  box(circles,k*.172,-.535,-.165,.098,.019,.351,slate);
 }
 const holder=group('spindle',endStages[12],[0,0,0],null,circles);
 rod(holder,0,0,-.137,.038,.154,steel,'z');
 rod(holder,0,0,-.054,.026,.045,teal,'z');
 for(let k=0;k<4;k++)box(holder,.011*Math.cos(k*TAU/4),.011*Math.sin(k*TAU/4),-.026,.009,.009,.019,brass);
 const cap=group('capillary',endStages[12],[0,0,0],null,holder);
 shell(cap,.00395,.043,silver,.23);
 for(const z of [-.016,.019])flange(cap,z,.00387,navy,.00059);
 const powder=rod(cap,0,0,0,.0035,.027,violet,'z',glass(.251));
 const grains=series(137,(u,j)=>{
  const a=TAU*j*.618,r=.00318*Math.sqrt(frac(.9637*j));
  const m=box(cap,r*Math.cos(a),r*Math.sin(a),.024*(u-.5),.000477,.000343,.000385,[ice,violet,silver,teal][j%4],glass(.63));
  m.rotation.set(j*.413,j*.819,j*.683);return m;
 });
 const rotator=group('detector arm',endStages[17],[0,0,0],null,circles);
 const arm=group('radial support',endStages[17],[0,0,0],null,rotator);arm.rotation.z=47*rad;
 box(arm,.512,0,-.207,.69,.069,.079,navy);
 box(arm,.503,0,-.164,.593,.021,.008,teal);
 rod(arm,.837,0,-.129,.033,.187,steel,'z');
 for(const z of [-.047,.047])for(const k of [0,1]){
  const geo=new TH.TorusGeometry(L+.096+k*.019,.008,6,72,91*rad);
  const m=new TH.Mesh(geo,new TH.MeshStandardMaterial({color:k?slate:teal,metalness:.4}));
  m.position.z=z;m.rotation.z=4*rad;rotator.add(m);
 }
 const detector=series(modules,(u,j)=>{
  const b=center(j)-calibration,g=bases(obj('MYTHEN · '+(j+1),17,point(b)),angle(V,mul(D,-1),b*rad),H,scattering(b));
  // The inner face is exactly 64 mm by 8 mm. Engraving groups 40 strips per line.
  box(g,0,0,.001,.064,.008,.002,blue);
  for(let k=1;k<32;k++)box(g,.002*(k-16),0,.000012,.000168,.008,.000024,silver);
  box(g,0,0,.016,.064,.031,.027,j%2?slate:navy);
  box(g,0,0,.044,.063,.046,.031,steel);
  for(const k of sides){
   box(g,k*.019,0,.076,.019,.046,.031,teal);
   rod(g,k*.019,0,.095,.004,.059,silver);
  }
  box(g,0,0,.098,.049,.086,.011,slate);
  for(let k=-2;k<=2;k++)box(g,.009*k,0,.112,.003,.078,.017,steel);
  cut(g,10,38,.465);return g;
 });
 const spy=obj('capillary exchange',22,move(P,D,-.34),H);
 const baseRobot=bases(spy,D,V,H);
 rod(baseRobot,0,-.301,.269,.06,.199,slate);
 rod(baseRobot,0,-.194,.269,.048,.027,brass);
 const robot=group('transfer',endStages[22],[0,-.164,.269],null,baseRobot);
 box(robot,0,0,0,.073,.059,.079,teal);
 box(robot,.161,0,0,.276,.039,.053,silver);
 rod(robot,.316,0,0,.049,.056,navy,'z');
 box(robot,.316,.082,0,.039,.166,.04,teal);
 rod(robot,.316,.166,0,.036,.052,slate,'z');
 const hand=group('jaws',endStages[22],[.34,.164,0],null,robot);
 for(const j of sides)box(hand,.024*j,0,-.063,.009,.018,.112,brass);
 for(const j of sides)box(hand,.0146*j,0,-.116,.021,.013,.006,steel);
 box(hand,0,0,-.018,.067,.033,.026,steel);
 cut(spy,10,38,.309);
 const stop=part('transmission stop',16,C+.291);
 rod(stop,0,0,0,.012,.043,brass,'z');
 rod(stop,0,-.09,0,.006,.165,slate);
 cut(stop,10,38,.492);
 cut(circles,10,38,.469);
 const lamella=bases(obj('parallel LaB6 planes',15,P,null,active),D,V,H);
 const layerSpacing=.000533,thetaB=Math.asin(lambda/(2*ref));
 lamella.rotateZ(thetaB);
 for(let j=-3;j<=3;j++)box(lamella,0,j*layerSpacing,0,.00486,.000024,.00316,brass,glass(.622));
 const plot=obj('profile display',19,card,null,active);
 box(plot,0,0,-.003,.32,.171,.006,navy);
 box(plot,0,0,.0001,.303,.154,.0002,0xf2f9ff);
 for(let k=-2;k<=2;k++)box(plot,0,.029*k,.00034,.277,.0006,.00017,silver);
 box(plot,-.138,0,.00035,.001,.127,.00021,slate);
 box(plot,0,-.06,.00035,.279,.001,.00021,slate);

 const ray=dots(259,orange),dif=dots(322,violet),cones=dots(463,teal,.68),edge=dots(224,pink),flash=dots(126,gold);
 const A=dots(591,blue),B=dots(591,pink),T=dots(246,teal),cursor=dots(86,orange);
 function transport(s){
  const {i,distance:d,f}=s,a=Math.max(s.s-d,4),b=Math.min(s.s+d,C),r=clamp(.0023*d,.000112,.017);
  const dots=series(257,(_,j)=>at(lerp(a,b,frac(f+j/257))));
  pulse(ray,dots,r);
  if(i===1||i===4){
   const stop=i===1?S.mask-.0305:S.s1+.0065;
   for(const [k,m] of [[-1,dif],[1,cones]]){
    const pts=series(139,(_,j)=>{const u=frac(j/139+f);return move(at(lerp(stop-Math.min(1,d),stop,u)),V,k*(i===1?.018:.009)*u);});
    pulse(m,pts,r*.74);
   }
  }
  if(i===2){
   for(const [k,m] of [[-1,dif],[1,cones]]){
    const stop=S.filters+k*.047;
    pulse(m,series(149,(_,j)=>move(at(stop-.267*(1-frac(f+j/149))),V,k*.005)),r*.85);
   }
  }
  if(i===3){
   // Both sides pass through the transparent window.
   for(const [k,m] of [[-1,dif],[1,cones]])pulse(m,dots.map(p=>move(p,V,k*.0047)),r*.65);
  }
  if(i>=5&&i<=7){
   // Unreflected component of the incident spectrum. The fixed exit clears
   // the lower absorber and only the selected band reaches the second slit.
   const lo=Math.max(S.dcm-.28,a),hi=Math.min(S.shield-.0455,b);
   if(hi>lo)pulse(edge,series(205,(_,j)=>[lerp(lo,hi,frac(f+j/205)),0,0]),Math.min(.0012,r*.88));
   const p=[c1,c2].filter(q=>q.x>=a&&q.x<=b).map(q=>q.p);
   if(p.length)pulse(flash,p,Math.min(.0035,r*1.95));
  }
  if(i>=8){
   for(const [k,m] of [[-1,dif],[1,cones]]){
    const pts=series(131,(_,j)=>{
     const x=lerp(a,b,frac(j/131+f)),h=.007*Math.min(x/hc.x,1,(57-x)/(57-hf.x)),v=.00186*x/C;
     return move(move(at(x),V,v*k),H,h*k);
    });pulse(m,pts,Math.min(r*.62,.0014));
   }
  }
 }
 function diffract(s){
  const {i,distance:d,f,peak,step}=s,b=peak.b;
  if(s.swapping)return;
  pulse(ray,series(184,(_,j)=>move(P,D,-Math.min(.289,d*.447)*(1-frac(f+j/184)))),clamp(.00245*d,.000043,.00231));
  if(i<=14)return;
  const color=i===24||i===25&&step<.18?edge:dif;
  const j=Math.round((b+calibration-base)/sep-step/2),delta=(b+calibration-center(j,step))*rad;
  const hit=Math.abs(Math.tan(delta)*L)<.032;
  const stop=hit?L/Math.cos(delta):L+.047;
  const r=clamp(.00215*d,.000039,.00231);
  if(i===15){
   // Intersections of x = 0 with planes normal to -D sin(thetaB) + V cos(thetaB).
   // Their projection onto the outgoing direction advances by precisely one wavelength.
   const incoming=[],outgoing=[],hit=[],lambdaDisplay=2*layerSpacing*Math.sin(thetaB),phase=frac(7*f);
   for(let n=-2;n<=2;n++){
    const a=move(P,V,n*layerSpacing/Math.cos(thetaB));
    hit.push(a);
    for(let k=0;k<48;k++){
     incoming.push(move(a,D,-lambdaDisplay*(k+1-phase)));
     outgoing.push(move(a,scattering(b),lambdaDisplay*(k+phase)));
    }
   }
   pulse(ray,incoming,.000031);pulse(dif,outgoing,.000031);pulse(flash,hit,.000068);
   const normal=angle(V,mul(D,-1),b*rad);
   pulse(cones,seq(-.00157,.00157,49,y=>move(move(P,scattering(b),lambdaDisplay*(14+phase)),normal,y)),.000022);
   return;
  }
  pulse(color,series(217,(_,k)=>point(b,stop*frac(k/217+f))),Math.min(r,.00161));
  if(i===16||i===18||i===23||i===38){
   const cone=[];
   for(let k=0;k<16;k++)for(let j=0;j<16;j++)cone.push(point(b,L*frac(j/16+f),TAU*k/16));
   for(let j=0;j<157;j++)cone.push(point(b,L,j*TAU/157));
   pulse(cones,cone,Math.min(r,.00212));
  }
  if(s.moving)return;
  if(hit)pulse(flash,seq(-.004,.004,18,x=>move(point(b,stop-.0003),H,x)),Math.min(.00182,.00118+Math.sin(TAU*f*2)*.00055));
  else pulse(A,series(81,(v,j)=>point(b,lerp(L-.037,L+.017,frac(f+v)))),.000397);
  if(i===17||i===24||i===25||i===26){
   const K=Math.round((channels-1)*.5+Math.tan(delta)*L/pitch);
   if(hit)pulse(T,series(191,(u,k)=> {
    const z=clamp(K+(k-95)*.62,0,channels-1),dx=(z-K)/25;
    return move(position(j,z,step),scattering(b),-.0036*Math.exp(-.5*dx*dx));
   }),.000132);
  }
 }
 function read(s){
  const {i,data,t,peak}=s,pos=(u,v)=>add(card,[(u-.5)*.272,-.059+v*.118,.0016]);
  const m=data.cal;
  function profile(q,raw=false){
   const scale=x=>(x-q.x)/(q.w*5)+.5,signal=n=>(n-83)/q.height;
   const points=p=>q.trace.filter(r=>Math.abs(r.x-q.x)<=q.w*2.5&&r.p===p).map(r=>pos(scale(r.x),signal(r.n)));
   if(raw){pulse(A,points(0),.00175);pulse(B,points(1),.00175);}
   else pulse(A,points(0).concat(points(1)),.00183);
   pulse(T,series(183,u=>pos(u,Math.exp(-4*Math.LN2*((u-.5)*5)**2))),.00123);
   pulse(cursor,series(65,u=>pos(t,.995*u)),.00118);
  }
  if(i===19||i===26||i===28){profile(peak,true);return;}
  if(i===20||i===21){
   const scale=p=>i===20?(p.delta-.015)*500:(p.w-.019)/.003;
   pulse(A,m.peaks.map(p=>pos((p.b-8)/52,scale(p))),.00352);
   pulse(T,series(157,u=>pos(u,scale({delta:m.zero,w:Math.sqrt(m.correction.b+m.correction.m*Math.tan((8+52*u)*rad/2)**2)}))),.00154);
   pulse(cursor,[pos((peak.b-8)/52,scale(peak))],.0052);return;
  }
  if(i===27){
   const arr=[];
   for(const [j,q] of data.peaks.entries())if(j<=s.j)arr.push(...seq(0,q.height/13300,38,y=>pos((q.b-12)/55,y)));
   pulse(A,arr,.00139);return;
  }
  if(i===29||i===30){
   const dots=(i===30?data.used:[peak]).map((q,j)=>pos((j+1)/13,.5+(q.a-data.a)*5600));
   pulse(A,dots,.0045);pulse(T,series(173,u=>pos(u,.5)),.00128);
   pulse(cursor,[dots[s.j]],.00558);return;
  }
  if(i<=33){
   const bell=w=>series(215,u=>pos(u,Math.exp(-4*Math.LN2*((u-.5)*.45/w)**2)));
   pulse(A,bell(peak.w),.00152);pulse(B,bell(peak.instrument),.00156);
   pulse(T,bell(i===31?Math.sqrt(data.fit.b)/(rad*Math.cos(peak.b*rad/2)):i===32?4*data.strain*Math.tan(peak.b*rad/2)/rad:peak.net/rad),.00131);
   return;
  }
  const xy=q=>pos(q.X/5,q.Y*275000);
  pulse(A,data.used.map(xy),.00327);
  const v=i===34?t:1;
  pulse(T,series(167,u=>xy({X:5*u*v,Y:data.fit.b+data.fit.m*u*v*5})),.0016);
  if(i===35)pulse(cursor,[pos(0,data.fit.b*275000)],.00563);
  if(i===36)pulse(cursor,[pos(t,(data.fit.b+data.fit.m*t*5)*275000)],.00563);
  if(i>=37)pulse(B,data.check.map(xy),.00455);
 }
 const labels=[
 ['CU15','CU15',at(10)],['Mask','固定孔径',at(S.mask)],['F1 · F2','滤片组',at(S.filters)],['Diamond','金刚石窗',at(S.window)],
 ['S1','狭缝 1',at(S.s1)],['Si(111)','硅 (111)',c1.p],['25 mm','25 mm',c2.p],['S2','狭缝 2',at(S.s2)],
 ['HCM','水平准直镜',hc.p],['HFM','水平聚焦镜',hf.p],['ES1','第一实验站',at(44)],
 ['19A1','19A1',P],['LaB₆','六硼化镧',P],['Spinner','旋转台',P],['Crystallites','微晶',P],
 ['Bragg','布拉格条件',P],['Cone','衍射锥',point(10.7,.441)],['50 µm','50 µm',point(10.7)],['18K','18K',point(41)],
 ['LaB₆','六硼化镧',card],['Zero','零点',card],['Instrument','仪器展宽',card],['Exchange','更换样品',P],
 ['Si(111)','硅 (111)',P],['Gap','间隙',point(14.19)],['+2.5°','+2.5°',point(14.19)],['A + B','合并数据',card],
 ['14 lines','14 个峰',card],['FWHM','半高全宽',card],['d₁₁₁','面间距',card],['a','晶格常数',card],
 ['L','相干畴',card],['ε','微应变',card],['β','本征峰宽',card],['12 lines','12 个峰',card],
 ['Intercept','截距',card],['Slope','斜率',card],['711 · 642','711 · 642',card],['TPS 19A1','TPS 19A1',P]
 ];
 labels.forEach(([e,z,p],j)=>mark(e,z,p,endStages[j],endStages[j]));
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c] of cuts){
   const open=i>=a&&i<=b;m.material.transparent=open;m.material.opacity=open?c:1;m.material.depthWrite=!open;
  }
  plot.visible=i>=19&&i<22||i>=26;
  lamella.visible=i===15;
  for(const [j,m] of detector.entries()){
   const b=center(j,s?.step||0)-calibration;
   m.position.fromArray(point(b));bases(m,angle(V,mul(D,-1),b*rad),H,scattering(b));
  }
  rotator.rotation.z=(s?.step||0)*sep*rad*.5;
  holder.rotation.z=i>=13&&i<=18?f*TAU*2:i>=23&&i<=26?f*TAU*2:0;
  blades.forEach((m,j)=>m.position.y=sides[j]*(s?.swapping?.0315:.054));
  const swap=i===22?ease(f,.24,.47)-ease(f,.53,.76):0;
  cap.position.z=swap*.161;
  robot.position.z=.269-.144*(i===22?(ease(f,0,.24)-ease(f,.76,1)):0)+swap*.161;
  powder.material.color.setHex(s?.std===false?ice:violet);
  for(const m of grains)m.visible=i!==15;
  if(!s)return;
  if(i<=10)transport(s);
  if(i>=11&&i<=18||i>=22&&i<=26||i===38)diffract(s);
  if(plot.visible)read(s);
 }
 update('',0,null);
 return {body,active,update,streams,optics,detector,rotator,cap,plot,grains,lamella,blades};
}

