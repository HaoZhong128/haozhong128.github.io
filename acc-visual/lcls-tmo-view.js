import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {TAU,unit,add,sub,mul,clamp,ease,mix,lerp} from './lcls-time.js';
import {TMO as G,tmoStages,tmoPath as path,tmoPort as at,local,frames,eventAt,flightAt,pass,spot} from './lcls-tmo.js';
const {steel,slate,navy,silver,brass,teal}=colors;
const lavender=0x7446ce,amber=0xe78313,mint=0x00b2a3,azure=0x0866d0,red=0xcf465a;
const {H,V,out,centre:IP}=G;
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const radial=(p,d,r,a)=>add(p,add(mul(d[0],r*Math.cos(a)),mul(d[1],r*Math.sin(a))));
const seq=(a,b,n,fn)=>series(n,(w,k)=>fn(lerp(a,b,w),k));
const meters=(p,d,t)=>add(p,mul(d,t));
const shift=(p,y)=>add(p,[0,y,0]);
const length=(a,b)=>Math.hypot(...sub(a,b));
export function buildTMO(kit,root,mark=()=>{}){
 const {T,group,box,rod,post,flange,shell,glass,trace,channel,pulse}=tools(kit,root);
 const vec=p=>new T.Vector3(...p);
 const body=group('TMO · NEH 1.1',tmoStages[0]),active=group('TMO · photons and products',tmoStages[0]);
 const base=(name,i,p=[0,0,0],d=null,g=body)=>group('TMO · '+name,tmoStages[i],p,d,g);
 const station=(name,i,x)=>base(name,i,at(x),path.dir(x));
 const orient=(g,x,y,z)=>{g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(vec(x),vec(y),vec(z)));return g;};
 const opt=(name,i,p)=>orient(base(name,i,p),mul(H,-1),V,out);
 const covers=[],blades=[],guides=[],plates=[],cutRims=[];
 function mesh(g,geo,c,extra={}){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,metalness:.39,roughness:.37,side:T.DoubleSide,...extra}));
  g.add(m);return m;
 }
 function guide(pts,c,a=.6){
  const q=trace(active,pts,c,a);guides.push(q);return q;
 }
 function pipe(a,b,r,i){
  const p=at(a),q=at(b),g=base('Flight pipe',i,mix(p,q,.5),unit(sub(q,p))),L=length(p,q);
  shell(g,r,L,steel,.19);
  for(const k of sides)flange(g,k*(L/2-.005),r*1.12,slate,.0036);
  if(L>.8){
   flange(g,0,r*1.18,steel,.007);
   post(g,.31,.168,.125,-r*1.29);
  }
  return g;
 }
 function vessel(i,x,L=.24,r=.091,c=steel){
  const g=station('Vacuum chamber',i,x);
  shell(g,r,L,c,.17);
  for(const k of sides){
   flange(g,k*L/2,r*1.05,slate,.005);
   const y=k*(r+.006);
   const part=box(g,0,y,0,r*1.17,.014,L*.93,c);
   if(k===1)covers.push(part);
   for(const side of sides)rod(g,side*.72*r,k*r*.86,0,.005,L*.99,silver,'z');
  }
  post(g,.31,.211,L*.75,-r-.029);return g;
 }
 function crossPump(i,x){
  const g=station('Differential pumping',i,x);
  shell(g,.059,.17,steel,.3);for(const k of sides)flange(g,.085*k,.068,slate,.005);
  rod(g,0,-.111,0,.039,.139,slate);rod(g,0,-.196,0,.055,.031,teal);
  for(const y of [-.077,-.151,-.165])rod(g,0,y,0,.045,.007,silver);
  rod(g,0,.093,0,.021,.129,steel);box(g,0,.169,0,.066,.04,.046,navy);
  return g;
 }
 const edges=[
  [65,68.68,0],[69.32,70.43,1],[70.6,71,1],[77,77.35,1],[77.52,79.18,2],
  [79.82,82.45,3],[82.62,85.68,3],[85.85,89.16,3],[90.04,93.41,4],[93.69,96.84,5],
  [97.01,99.13,5],[99.30,101.77,5],[101.94,102.11,5],[102.39,103.03,6],
  [104.37,104.78,8],[104.95,105.37,8],[106.055,107.13,8],[107.30,108.67,8],[108.84,109.83,8],
  [110.97,111.24,8],[111.76,112.71,8],[112.88,113.6,8]
 ];
 for(const [a,b,i] of edges)pipe(a,b,.038,i);
 for(const [x,i] of [[70.515,1],[77.435,2],[82.535,3],[85.765,3],[96.925,5],[99.215,5],[101.855,5],[104.865,8],[107.215,8],[108.755,8],[112.795,8]])crossPump(i,x);
 // A photoionisation monitor samples a small fraction, leaving the line clear.
 for(const [i,x] of [[0,G.gmd1],[2,G.gmd2]]){
  const g=vessel(i,x,.64,.127),inner=base('Extraction plates',i,[0,0,0],null,g);
  for(const j of sides){
   box(inner,0,.047*j,0,.116,.009,.25,j===1?teal:brass);
   for(const z of [-.08,.08])rod(g,0,j*.104,z,.012,.104,steel);
   box(g,0,.177*j,0,.122,.046,.224,navy);
   for(const z of [-.089,0,.089])box(g,.061,.177*j,z,.007,.029,.012,silver);
  }
 }
 for(let j=0;j<6;j++){
  const g=pipe(71+j,72+j,.084,1);g.name='TMO · absorbing gas';
  for(const k of sides)rod(g,0,.123,k*.37,.016,.09,slate);
  box(g,0,.176,0,.055,.022,.811,j%2===0?teal:steel);
  for(const z of [-.3,-.1,.1,.3])cutRims.push([flange(g,z,.087,silver,.003),1,1]);
 }
 const slit=vessel(4,G.slit,.28,.109);
 for(const k of sides){
  for(const y of [false,true]){
   const blade=box(slit,0,0,y?.018:-.018,y?.091:.059,y?.059:.091,.022,y?brass:teal);
   blades.push({blade,k,axis:y?'y':'x'});
   rod(slit,y?0:k*.119,y?k*.119:0,y?.018:-.018,.012,.119,slate,y?'y':'x');
   box(slit,y?0:k*.192,y?k*.192:0,y?.018:-.018,.055,.055,.055,navy);
  }
 }
 const gate=vessel(5,102.25,.28,.119);
 rod(gate,0,.197,0,.031,.165,slate);
 box(gate,0,.285,0,.083,.041,.121,teal);
 box(gate,0,.087,0,.104,.084,.011,brass);
 // For a grazing ray n bisects the change of direction. Keep the substrate
 // on the far side of the reflecting plane and display the missed tangent.
 const reflectors=path.mirrors.map((m,j)=>{
  const i=[3,6,7,8,8][j],w=j===0?.076:.055;
  const g=orient(base(m.id,i,m.p),cross(m.n,m.t),m.n,m.t);
  const substrate=box(g,0,-.0101,0,w,.020,m.L,slate);substrate.name=m.id+' substrate';
  const face=box(g,0,-.000045,0,w,.00009,m.L,0x00a9b3);face.name=m.id+' surface';
  for(const k of sides){
   box(g,0,-.033,k*m.L*.39,w*1.45,.018,.045,steel);
   rod(g,0,-.069,k*m.L*.39,.013,.060,brass);
   box(g,0,-.1,k*m.L*.39,w*1.7,.019,.057,navy);
  }
  box(g,0,-.119,0,w*2,.018,m.L*.9,steel);
  const vessel=base(m.id+' vessel',i,m.p,m.t);
  shell(vessel,.132,m.L,silver,.093);
  for(const k of sides)flange(vessel,k*m.L/2,.137,steel,.005);
  post(vessel,.245,.251,m.L*.47,-.153);
  const tangent=guide([meters(m.p,m.d,-.46),meters(m.p,m.d,1.16)],0x627f96,.63);
  return {g,face,substrate,tangent};
 });
 const dream=vessel(8,G.ip2,.52,.245);
 for(const j of sides){
  rod(dream,.294*j,0,0,.113,.244,steel,'x');
  for(const t of [.2,.31,.395])rod(dream,t*j,0,0,.123,.014,slate,'x');
  rod(dream,j*.424,0,0,.071,.032,navy,'x');
 }
 const stopper=station('Terminal absorber',8,path.C);
 rod(stopper,0,0,.032,.074,.064,navy,'z');
 // The chamber opens for the IP1 sequence. Its coordinate axes are
 // [−H, V, beam] in the local frame of the third reflection.
 const chamber=opt('IP1 vacuum housing',11,local(-90));
 shell(chamber,.156,.33,silver,.11);
 for(const k of sides)cutRims.push([flange(chamber,k*.165,.162,steel,.009),9,20]);
 for(const k of sides)box(chamber,.134*k,-.171,0,.024,.044,.32,slate);
 post(chamber,.255,.313,.237,-.206);
 const tip=base('Ne jet · single skimmer',11,IP);
 const cone=mesh(tip,new T.CylinderGeometry(.012,.001,.029,36,1,true),brass);
 cone.position.y=.1345;
 rod(tip,0,.165,0,.009,.026,teal);
 rod(tip,0,.194,0,.031,.033,navy);
 for(const k of sides)rod(tip,.047*k,.197,0,.01,.056,slate,'x');
 // True through-holes. Each plate has a separately removable near half.
 function halfPlate(w,r,half){
  const s=new T.Shape();s.moveTo(0,r);s.lineTo(0,w);s.lineTo(half*w,w);s.lineTo(half*w,-w);s.lineTo(0,-w);s.lineTo(0,-r);
  for(let j=0;j<=40;j++){const u=j*Math.PI/40;s.lineTo(half*r*Math.sin(u),-r*Math.cos(u));}
  s.closePath();
  return new T.ExtrudeGeometry(s,{depth:.0005,bevelEnabled:false}).translate(0,0,-.00025);
 }
 const near=[];
 for(const [j,d] of G.electrodes.entries()){
  const i=j<3?10:j===3?14:j===4?14:15;
  const g=opt('Electrode '+(j+1),i,local(d.a));plates.push(g);
  for(const k of sides){
   const m=mesh(g,halfPlate(.06,d.diameter/2000,k),j===3?brass:j===4?teal:j%2?steel:silver);
   if(k<0)near.push(m);
   for(const y of sides){
    const spacer=rod(g,k*.052,y*.052,-.0025,.0032,.0045,slate,'z');
    if(k<0)near.push(spacer);
   }
  }
 }
 const annulus=(g,r,R,c,opacity=1)=>{
  const m=mesh(g,new T.RingGeometry(r,R,96),c,opacity===1?{}:glass(opacity));
  return m;
 };
 const mcp=opt('80 mm MCP',17,G.sensor),screen=opt('P47',18,G.screen);
 const mcpFace=annulus(mcp,.003,.04,0x264f69);
 const pore=orient(base('MCP · one enlarged channel',17,eventAt(0).hit,null,active),mul(H,-1),V,out);
 for(const k of sides)box(pore,0,k*.00039,-.001125,.00071,.00014,.00225,slate);
 for(const k of sides)rod(pore,0,k*.00032,-.001125,.000036,.00225,brass,'z');
 
 const p47=annulus(screen,.003,.04,0x183550);
 for(const g of [mcp,screen]){
  cutRims.push([flange(g,0,.041,steel,.0016),9,18]);flange(g,0,.0032,silver,.0002);
  shell(g,.04,.0022,slate,.51);
 }
 // The hole has a circular cross-section when viewed along the X-ray axis.
 const N=unit(add(out,H)),A=unit(sub(out,H));
 const reflector=orient(base('Perforated silver mirror',9,G.silver),A,V,N);
 const disc=annulus(reflector,.001,.055,silver,.84);disc.scale.x=Math.SQRT2;
 const clampRing=flange(reflector,0,.056,navy,.0025);clampRing.scale.x=Math.SQRT2;
 const bore=flange(reflector,0,.0011,teal,.0001);bore.scale.x=Math.SQRT2;
 const objective=base('Side camera',19,G.lens,H);
 flange(objective,0,.024,slate,.0025);
 rod(objective,0,0,0,.0225,.003,0x2694b7,'z',glass(.43));
 shell(objective,.024,.045,slate,.32);
 for(const z of [.012,.02,.04])flange(objective,z,.026,navy,.0023);
 box(objective,0,0,.071,.031,.031,.002,0x006c72);
 box(objective,0,0,.088,.064,.056,.031,slate);
 for(let j=0;j<5;j++)box(objective,0,0,.106+j*.003,.057,.048,.0016,navy);
 const tags=[
  ['GMD 1','气体监测器 1',shift(at(G.gmd1),.109)],['Gas attenuator','气体衰减器',shift(at(74),.092)],
  ['GMD 2','气体监测器 2',shift(at(G.gmd2),.108)],['M1K4 · 12 mrad','M1K4 · 12 mrad',at(89.6)],
  ['Scatter slits','散射狭缝',shift(at(G.slit),.045)],['Open shutter','快门开启',shift(at(102.25),.062)],
  ['M2K4 · H','M2K4 · 水平',at(103.4)],['M3K4 · V','M3K4 · 竖直',at(104)],
  ['IP1','第一焦点',IP],['Ag · ⌀ 2 mm','银镜 · 孔径 2 mm',G.silver],
  ['⌀ 6 mm','通孔 · 6 mm',G.sensor],['Ne jet','氖原子束',local(0,0,8)],
  ['Ne⁺','Ne⁺',IP],['2p · e⁻','2p · e⁻',IP],
  ['Repeller','推斥极',local(2.5,0,-6)],['Lens stack','静电透镜组',local(-22.5,0,-28)],
  ['One impact','同一落点',G.sensor],['MCP','微通道板',eventAt(0).hit],
  ['P47','荧光屏 P47',G.readout[0]],['CCD','CCD 相机',G.camera],
  ['Synthetic hits','合成事件',local(-62,0,-40)],['Masked centre','中心盲区',G.screen],
  ['Radius','像面半径',local(-62,-36)],['Ne 2p','氖 2p',local(-62,0,40)]
 ];
 for(const [i,[en,zh,p]] of tags.entries())mark(en,zh,p,tmoStages[i],tmoStages[i]);
 const streams=[];
 function dots(n,c,a=1,order=11){
  const m=channel(active,c,n,a,order);streams.push(m);return m;
 }
 const photons=dots(260,lavender,.94),lost=dots(200,red,.85),gas=dots(300,mint,.91),
       horizontal=dots(320,teal),vertical=dots(320,amber),charge=dots(220,azure,1,13),
       target=dots(42,red),echo=dots(320,0xf3a320,.94,14),halo=dots(540,0x0872c7,.55),
       light=dots(320,0x10c6a2,.88,15),hole=dots(180,0x19a1ce,.96,14);
 const map=channel(active,0x41f6d6,frames.length,.78,12);
 map.name='TMO · accumulated photoelectrons';
 // Upload the full point cloud once. Only the visible prefix changes when seeking.
 pulse(map,frames.map(q=>q.flash),.000417);map.count=0;
 const shellGuides=[G.H,G.V].map(d=>guide([meters(IP,d,-.010),meters(IP,d,.010)],0x2a4d6c,.68));
 const flightGuide=guide(seq(0,1,128,t=>flightAt(eventAt(0),t)),azure,.43);
 const returnGuide=guide(G.readout,0x009980,.78);
 const fieldLines=[...Array(5)].map((_,j)=>guide(seq(-48,2,60,a=>local(a,0,(j-2)*(1.4-.14*a))),teal,.54));
 const straight=guide([at(65),...path.mirrors.slice(0,3).map(m=>m.p),IP],lavender,.48);
 const transit=(s)=>{
  const {x,distance:D,i}=s,r=clamp(D*.0042,.000116,.016);
  const h=[],w=[];
  for(let j=0;j<245;j++){
   const a=TAU*j*.61803399,p=Math.max(65,x-frac(j*.41917)*Math.min(D*.144,.427));
   const spread=clamp(.018*D,.00018,.041)*Math.sqrt(frac(j*.9573));
   const k=i>=8?Math.min(spread,Math.max(.00014,spot(p,0)*2.1)) :i===4?Math.min(spread,.0032):spread;
   const q=radial(at(p),[H,V],k,a);
   if(frac(j*.3711)<pass(p))h.push(q);
   else if(i===1&&p<77&&p>71)w.push(meters(q,V,.055*(1-frac(j*.41917))));
  }
  if(i<=11||s.ion<.48)pulse(photons,h,i>=9?Math.min(r,.00022):r);
  pulse(lost,w,r*.62);
  straight.visible=i<9;
  if(i===0||i===2){
   const z=i===0?G.gmd1:G.gmd2;
   const L=i===0?79:24;
   const u=clamp((x-z+.08)/.31);
   const row=[];
   if(u>0)for(let k=0;k<L;k++){
    const a=frac(k*.3197),b=(k%2?1:-1)*.047*clamp(u*1.49-.5*frac(k*.819));
    row.push(shift(at(z+(a-.5)*.21),b));
   }
   pulse(gas,row,.0034);
  }
  if(i===1){
   pulse(gas,series(291,(u,j)=>radial(at(71+u*6),[H,V],.065*Math.sqrt(frac(j*.711)),j*2.4+1.3*s.t)),.0041);
  }
  if(i===3||i===6||i===7){
   const j=i===3?0:i-5,m=path.mirrors[j];
   reflectors[j].tangent.visible=true;
   if(x>m.x-.136)pulse(echo,seq(-.136,Math.min(x-m.x,.136),75,y=>meters(m.p,m.t,y)),.00165);
  }
  if(i===4){
   const trimmed=[];
   for(let k=0;k<60;k++){
    const a=k*2.4,b=frac(k*.614),p=Math.min(x,G.slit)-b*.073;
    if(p>G.slit-.19&&x<G.slit+.18)trimmed.push(radial(at(p),[H,V],.012+a*.00008,a));
   }
   pulse(lost,trimmed,.0017);
  }
  if(i===5){
   const a=clamp((x-101.45)/.79);
   const m=series(79,(u,k)=>shift(at(101.85+.12*(u-.5)),-.032-.16*frac(.74*k+a)));
   pulse(gas,m,.0026);
  }
  if(i>=6&&i<=9){
   const L=Math.max(103.03,x-.64*D),R=Math.min(G.ip,x+.31*D);
   for(const [j,c]of [horizontal,vertical].entries()){
    const rays=[];
    for(const k of sides)for(let t=0;t<133;t++){
     const p=lerp(L,R,t/132),scale=1+4*(1-ease(p,105.36,105.58));
     rays.push(meters(at(p),j?V:H,k*spot(p,j)*scale));
    }
    pulse(c,rays,clamp(D*.00152,.000034,.0018));
   }
  }
  if(i===9||i===10){
   const rings=[];
   const x0=i===9?-168:-55.75,rad=i===9?1:3;
   for(let j=0;j<100;j++){
    const h=rad*Math.cos(TAU*j/100);
    rings.push(local(x0-(i===9?h:0),h,rad*Math.sin(TAU*j/100)));
   }
   pulse(hole,rings,i===9?.00012:.000228);
  }
  if(i===11||i===12){
   pulse(gas,series(196,(u,j)=>{
    const d=.12-.15*frac(u+.73*(i===11?s.t:1+s.t*.36)),a=j*2.4,r=.00084*Math.sqrt(frac(j*.519));
    return add(IP,[r*Math.cos(a),d,r*Math.sin(a)]);
   }),.000215);
  }
 };
 function atoms(s){
  const {i,ion,shell:shellSize,target:q,flight:t}=s;
  if(i===12){
   pulse(target,[IP],.00087);
   pulse(halo,series(107,(v,j)=>{
    const a=j*2.4,y=1-v*2,m=Math.sqrt(1-y*y),r=.00216*(1-.19*ion);
    return add(IP,[r*m*Math.cos(a),r*y,r*m*Math.sin(a)]);
   }),.000154);
   if(ion>0)pulse(charge,[flightAt(q,ion*.039)],.00036);
  }
  if(i===13){
   shellGuides.forEach(g=>g.visible=true);
   const R=.0022+.0082*shellSize;
   // The dots here show possible directions in momentum space.
   const shell=series(490,(_,j)=>{
    const k=frames[j],w=R*Math.sqrt(1-k.u*k.u);
    return local(1e3*k.u*R,1e3*w*Math.cos(k.phi),1e3*w*Math.sin(k.phi));
   });
   pulse(halo,shell,.000171);
   pulse(charge,[local(1e3*q.u*R,1e3*q.h*R/G.rim,1e3*q.v*R/G.rim)],.00043);
   pulse(target,[IP],.00071);
  }
  if(i===14||i===15){
   pulse(target,[IP],.00068);fieldLines.forEach(g=>g.visible=true);
   const u=seq(Math.max(0,t-.245),t,70,z=>flightAt(q,z));
   pulse(halo,u,Math.min(.00052,s.distance*.0036));
   pulse(charge,[flightAt(q,t)],Math.min(.00124,s.distance*.0108));
  }
  if(i===16){
   flightGuide.visible=true;
   for(const [k,r]of [charge,echo,gas].entries()){
    const offsets=[-.00091,0,.00091];
    const row=seq(0,s.converge,78,w=>flightAt(q,w,offsets[k]));
    pulse(r,row,.00026);
   }
   pulse(halo,[flightAt(q,s.converge)],.00113);
  }
 }
 function amplify(s){
  const {i,target:q,gain,light:g,read}=s;
  if(i===17||i===18){
   const hops=[],avalanche=[];
   const n=7;
   for(let j=0;j<n;j++){
    const t=clamp(gain*n-j),a=j/n;
    if(t===0)break;
    const R=.00024*(j%2===0?1:-1);
    const p=meters(q.hit,out,-.00225*a),z=meters(q.hit,out,-.00225*(a+t/n));
    const start=meters(p,V,R),end=meters(z,V,R*(1-2*t));
    hops.push(...series(12,w=>mix(start,end,w)));
    for(let k=0;k<Math.min(1<<j,38);k++)avalanche.push(radial(end,[H,V],.00039*frac(k*.392),k*2.4));
   }
   pulse(charge,hops,.000091);pulse(echo,avalanche,.000124);
   if(!gain)pulse(charge,[q.hit],.00029);
   if(i===18){
    const p=meters(q.hit,out,-.00225);
    pulse(halo,series(122,(t,j)=>radial(mix(p,q.flash,g*t),[H,V],.00043*frac(.715*j),j*2.4)),.000106);
    if(g>.68)pulse(light,series(93,(u,j)=>radial(q.flash,[H,V],.00103*Math.sqrt(u)*(g-.68)*3.12,j*2.4)),.000157);
   }
  }
  if(i===19){
   returnGuide.visible=true;
   const pos=t=>{
    const knots=[0,.48,.83,1],n=t<.48?0:t<.83?1:2;
    return mix(G.readout[n],G.readout[n+1],(t-knots[n])/(knots[n+1]-knots[n]));
   };
   pulse(light,seq(Math.max(0,read-.18),read,85,pos),.00145);
   pulse(echo,[pos(read)],.00233);
  }
 }
 function analyse(s){
  const {i,projected:q,radius,trial}=s;
  if(i===21||i===22){
   const r=i===21?q.r:radius;
   const phi=i===21?q.phi:0;
   const pts=seq(0,1,98,w=>local(-62,Math.cos(phi)*r*w,Math.sin(phi)*r*w));
   pulse(charge,pts,.00026);
   if(r>=3)pulse(echo,[pts.at(-1)],.00133);
   pulse(hole,seq(0,TAU,98,a=>local(-62,3*Math.cos(a),3*Math.sin(a))),.00026);
  }
  if(i>=22){
   const r=i===22?radius:Math.sqrt(trial/G.scale);
   pulse(light,seq(0,TAU,294,a=>local(-62,r*Math.cos(a),r*Math.sin(a))),.000343);
   pulse(echo,seq(0,TAU,197,a=>local(-62,r*Math.cos(a),r*Math.sin(a))),.00028);
  }
 }
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;map.count=s?.written||0;map.visible=map.count>0;
  for(const c of covers)c.visible=!s;
  for(const m of near)m.visible=i<9||i>=20;
  for(const {blade,k,axis} of blades)blade.position[axis]=k*(.0295+(s?.aperture??4)*.001);
  for(const m of streams){m.count=0;m.visible=false;}
  guides.forEach(g=>g.visible=false);
  reflector.visible=i<20;pore.visible=i===17||i===18;
  for(const m of [mcpFace,p47]){
   const cut=i>=9&&i<=18;
   m.material.transparent=cut;m.material.depthWrite=!cut;
   m.material.opacity=cut?(m===mcpFace?.22:.36):1;
  }
  disc.material.opacity=i===9?.52:.84;
  for(const [m,first,last] of cutRims){
   const cut=i>=first&&i<=last;
   m.material.transparent=cut;m.material.depthWrite=!cut;m.material.opacity=cut?.29:1;
  }
  if(!s)return;
  if(i<=12)transit(s);
  if(i>=12&&i<=16)atoms(s);
  if(i>=17&&i<=19)amplify(s);
  if(i>=20)analyse(s);
 }
 update('',0,null);
 return {body,active,update,map,plates,reflectors,blades,screen,mcp,objective,reflector};
}

