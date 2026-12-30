import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,rad,sub,unit,clamp,add,mix,mul,lerp,ease} from './maxiv-time.js';
import {BLOCH as G,blochStages,blochPath as path,blochPort as at,transverse,dispersion,spectrum,passband,halfSize,events,fermiMap,electron,lab,lensAt,orbitAt} from './maxiv-bloch.js';
const {slate,silver,navy,steel,teal,brass}=colors;
const violet=0x794acc,orange=0xed8716,red=0xd64454,blue=0x1469be,mint=0x00ac9b,sky=0x008ed8;
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const {Y,N,U,P,R,target:q,lens}=G;
const move=(p,d,l)=>add(p,mul(d,l)),delta=(p,H,h,v)=>move(move(p,H,h),Y,v);
const seq=(a,b,n,fn)=>series(n,(w,j)=>fn(lerp(a,b,w),j));
const routes=[electron(8,.08),q,electron(8,.63)],fan=[electron(-12,.35),electron(-6,.35),electron(0,.35),q,electron(12,.35)];
export function buildBloch(kit,root,mark=()=>{}){
 const {T,group,box,rod,flange,post,shell,trace,channel,pulse,glass}=tools(kit,root);
 const body=group('Bloch · A branch',blochStages[0]),active=group('Bloch · VUV and photoelectrons',blochStages[0]);
 const base=(name,i,p=[0,0,0],d=null,parent=body)=>group('Bloch · '+name,blochStages[i],p,d,parent);
 const part=(name,i,s)=>base(name,i,at(s),path.dir(s));
 const V=p=>new T.Vector3(...p);
 const basis=(g,x,y,z)=>{g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(x),V(y),V(z)));return g;};
 const frame=(name,i,p)=>basis(base(name,i,p),U,Y,N);
 const covers=[],streams=[],lines=[],rims=[];
 function dots(n,c,a=1,r=11){
  const m=channel(active,c,n,a,r);streams.push(m);return m;
 }
 function guide(p,c,a=.58){const l=trace(active,p,c,a);lines.push(l);return l;}
 function tube(a,b,i,r=.046){
  const x=at(a),y=at(b),L=Math.hypot(...sub(y,x)),g=base('Beam pipe',i,mix(x,y,.5),unit(sub(y,x)));
  shell(g,r,L,steel,.18);
  for(const k of sides)rims.push(flange(g,k*(L/2-.004),r+.006,slate,.004));
  if(L>1){
   flange(g,0,r+.012,teal,.008);
   post(g,.31,.167,.115,-r-.029);
  }
  return g;
 }
 function chamber(x,L,r,i){
  const g=part('Diagnostic cross',i,x);
  shell(g,r,L,steel,.17);post(g,.297,r*2.18,L*.64,-r-.025);
  for(const k of sides){
   const m=box(g,0,k*(r+.004),0,1.46*r,.012,L,steel);if(k>0)covers.push(m);
   rims.push(flange(g,.5*k*L,r*1.04,slate,.006));
  }
  return g;
 }
 const pipeRanges=[[4,6.3,0],[6.52,7.02,0],[7.3,9.59,1],[9.81,12.94,1],[13.29,13.62,2],
  [14.38,15.76,3],[16.14,16.62,6],[17.38,19.67,8],[19.89,22.69,8],[22.91,25.93,8],[26.15,27.096,8],
  [27.304,27.348,10],[27.568,30.11,12],[30.33,33.27,12],[33.49,35.92,12],[36.14,36.89,13],[37.51,37.871,14]];
 for(const [a,b,i] of pipeRanges)tube(a,b,i);
 for(const [x,i] of [[6.41,0],[9.7,1],[19.78,8],[22.8,8],[26.04,8],[30.22,12],[33.38,12],[36.03,12]]){
  const g=part('Vacuum pumping',i,x);
  shell(g,.065,.22,steel,.21);
  for(const k of sides)flange(g,.11*k,.071,slate,.004);
  rod(g,0,-.117,0,.038,.126,slate);
  rod(g,0,-.198,0,.054,.051,teal);
  for(let j=0;j<4;j++)rod(g,0,-.081-.019*j,0,.044,.006,silver);
  rod(g,0,.115,0,.022,.101,steel);box(g,0,.184,0,.071,.039,.065,navy);
 }
 const gate=chamber(7.16,.28,.098,0);
 rod(gate,0,.161,0,.029,.153,steel);box(gate,0,.244,0,.098,.056,.133,teal);
 box(gate,0,.07,0,.082,.061,.018,brass);
 const mask=chamber(13.115,.35,.129,1);
 for(const k of sides){
  box(mask,k*.045,0,-.036,.065,.135,.036,brass);
  box(mask,0,k*.045,.036,.156,.071,.036,brass);
  for(const j of sides){
   rod(mask,k*.063,j*.045,-.067,.007,.095,silver,'y');
   rod(mask,j*.047,k*.082,.065,.006,.045,teal,'x');
  }
 }
 // Substrate normal points toward vacuum. Each ridge represents a group
 // of grooves, while the numerical diffraction uses the full line density.
 function mirror(m,i,name,p=m.p){
  const g=basis(base(name,i,p),cross(m.n,m.t),m.n,m.t);
  const fine=i===4||i===5,W=fine?.029:.078,T0=fine?.004:.016;
  const block=box(g,0,-T0/2-.00008,0,W,T0,m.L,slate);block.name=name+' · substrate';
  const surface=box(g,0,-.00003,0,W,.00006,m.L,0x26b6b4);
  for(const k of sides){
   box(g,0,-T0*1.58,m.L*k*.36,W*1.27,T0,m.L*.069,steel);
   rod(g,0,-T0*2.7,m.L*k*.36,T0*.6,T0*1.62,brass);
  }
  box(g,0,-T0*3.7,0,W*1.28,T0*.72,m.L*.92,navy);
  if(i===5){
   for(let j=0;j<45;j++){
    const z=(j-22)*.002;
    // Leave the central groove clear for the tracked ray.
    if(j!==22)box(g,0,.000055,z,W*.96,.00011,.00037,0xd1e9ed);
   }
  }
  const tangent=guide([move(m.p,m.d,-m.L*.63),move(m.p,m.d,m.L*.91)],slate,.6);
  return {g,block,surface,tangent};
 }
 const reflectors=path.mirrors.map((m,j)=>mirror(m,[2,4,5,7,13][j],m.id));
 for(const [j,i] of [[0,2],[3,7],[4,13]]){
  const m=path.mirrors[j],g=base(m.id+' tank',i,m.p,m.t),r=j===3?.235:.137,L=j===4?.62:.76;
  shell(g,r,L,silver,.11);post(g,.32,.275,L*.51,-r-.026);
  for(const k of sides)rims.push(flange(g,k*L/2,r,slate,.006));
 }
 const b=mirror({...G.m3,n:mul(G.m3.n,-1)},7,'M3b · parked',G.m3b);
 const holder=part('M3 selector',7,17);
 for(const j of sides)rod(holder,-.035,-.132,j*.135,.011,.485,steel,'x');
 box(holder,-.245,-.133,0,.052,.061,.318,teal);
 const coat=part('cPGM housing',5,15.791);
 box(coat,0,-.088,.154,.265,.024,.338,slate);
 for(const k of sides){
  box(coat,k*.112,.004,.155,.017,.196,.325,silver,glass(.17));
  rod(coat,.068*k,.007,.295,.008,.174,steel);
 }
 post(coat,.349,.242,.205,-.115);
 // Physical aperture positions are retained. Enlarged outlines track them
 // during selection, keeping the 20 µm gap legible on a desktop monitor.
 const slit=part('Exit slit',9,G.slit),slitV=[];
 for(const k of sides){
  box(slit,k*(.013+.00005),0,-.0016,.026,.054,.0029,teal);
  slitV.push(box(slit,0,k*(.013+.00001),.0016,.054,.026,.0029,brass));
  rod(slit,.052*k,0,-.003,.009,.056,silver,'x');
  rod(slit,0,.052*k,.003,.009,.056,silver);
  box(slit,.094*k,0,0,.038,.029,.038,navy);
  box(slit,0,.094*k,0,.029,.038,.038,slate);
 }
 post(slit,.29,.181,.128,-.135);
 for(const k of sides)flange(slit,.104*k,.059,steel,.004);
 const filter=chamber(27.458,.22,.085,10);
 for(let j=0;j<3;j++){
  const y=.047+j*.014;
  box(filter,0,y,.02*(j-1),.061,.006,.014,j===1?teal:steel);
 }
 rod(filter,0,.124,0,.009,.114,navy);
 // Two nested magnetic shields. Windows and the top service hatch are
 // opened during the experiment. Utility chamber positions are illustrative.
 const vessel=frame('A · double magnetic shield',15,P);
 for(const r of [.287,.312])shell(vessel,r,.481,steel,.097);
 for(const k of sides){
  const m=flange(vessel,k*.237,.306,slate,.012);rims.push(m);
  for(const j of sides)rod(vessel,k*.227,-.425,j*.181,.017,.403,slate);
 }
 box(vessel,0,-.648,0,.67,.054,.527,teal);
 const hex=base('Six-axis sample stage',15,P);
 for(const [y,r,L,c] of [[.037,.003,.045,brass],[.113,.009,.105,steel],[.201,.016,.071,navy],[.281,.024,.092,silver],[.358,.065,.064,steel],[.427,.084,.071,teal],[.505,.067,.082,navy]]){
  rod(hex,0,y,0,r,L,c);
 }
 for(const k of sides){
  box(hex,.067*k,.38,0,.036,.035,.23,slate);
  rod(hex,k*.044,.3,0,.012,.097,silver);
 }
 const sample=frame('Cleaved surface',16,P);
 box(sample,0,0,-.0029,.014,.019,.003,brass);
 box(sample,0,0,-.000675,.009,.011,.00135,0x375875);
 box(sample,0,.011,-.0037,.007,.015,.005,steel);
 for(let j=0;j<10;j++)box(sample,0,(j-4.5)*.00077,-.000006,.0087,.000038,.00001,0x59b4c9);
 const lensRings=[];
 for(const [j,z]of [.034,.046,.061,.086,.116,.141,.168,.195,.223,.249,.276].entries()){
  const g=frame('DA30-L · lens '+(j+1),j<3?18:19,lab(z));
  const r=[.014,.018,.024,.032,.039,.043,.044,.043,.038,.031,.024][j];
  const ring=flange(g,0,r+.0025,j%3===1?brass:steel,.0025);
  lensRings.push(ring);
  shell(g,r,.007,slate,.29);
  for(const k of sides)box(g,k*(r+.009),0,0,.006,.022,.007,j%2===0?teal:navy);
 }
 const deflector=frame('Polar deflection',29,lab(.129));
 for(const k of sides)box(deflector,k*.036,0,0,.004,.039,.081,brass,glass(.35));
 const entrance=frame('Straight entrance slit',20,lab(lens));
 for(const k of sides){
  box(entrance,k*.0091,0,-.001,.018,.047,.002,teal);
  box(entrance,0,k*.0188,-.001,.002,.0096,.002,steel);
 }
 // Two concentric hemispherical electrodes, opening in the +N direction.
 // Cut their upper halves away for the dispersive flight.
 const hemis=frame('DA30-L · concentric hemispheres',21,G.center);
 const spheres=[];
 for(const [j,r]of [.172,.228].entries()){
  for(const k of [0,1]){
   const geo=new T.SphereGeometry(r,64,20,0,Math.PI,k*Math.PI/2,Math.PI/2);
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:j?steel:brass,metalness:.41,roughness:.39,side:T.DoubleSide,...glass(k?.59:.29)}));
   hemis.add(m);spheres.push(m);if(!k)covers.push(m);
  }
  const rim=flange(hemis,0,r,slate,.003);rims.push(rim);
 }
 const detector=frame('DA30-L · MCP and screen',23,G.sensor);
 const screen=new T.Mesh(new T.PlaneGeometry(.036,.033),new T.MeshStandardMaterial({color:0x14374e,side:T.DoubleSide}));
 detector.add(screen);
 for(const k of sides){
  box(detector,k*.019,0,0,.0019,.036,.006,steel);
  box(detector,0,k*.0177,0,.040,.0024,.006,slate);
 }
 const mesh=frame('Field termination mesh',23,move(G.sensor,N,.003));
 for(let j=0;j<18;j++){
  box(mesh,(j-8.5)*.00189,0,0,.000056,.03,.000057,steel,glass(.42));
  box(mesh,0,(j-8.5)*.00165,0,.032,.000055,.000057,steel,glass(.42));
 }
 const CCD=frame('Basler CCD',24,lab(lens-.077,2*R));
 box(CCD,0,0,-.019,.038,.034,.036,navy);
 box(CCD,0,0,.0001,.022,.019,.002,0x1599a8);
 rod(CCD,0,0,.019,.015,.007,steel,'z',glass(.43));
 for(const z of [.011,.016,.021])flange(CCD,z,.017,slate,.0012);
 const cuts=[];
 function openSection(g,lo,hi,alpha=.28){
  g.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push({m,lo,hi,alpha});});
 }
 openSection(slit,9,9,.46);
 openSection(entrance,19,21,.25);
 for(const p of lensRings){
  openSection(p.parent,17,21,.24);
  for(const m of p.parent.children)if(m.isMesh&&m.geometry.type==='BoxGeometry')openSection(m,29,30,.29);
 }
 openSection(reflectors[3].g,7,7,.55);
 openSection(CCD,24,24,.3);
 const labels=[
  ['VUV','真空紫外光',at(7.16)],['Mask','限束孔',at(13.115)],['M1','M1',at(14)],
  ['Collimated V','竖直准直',at(14.74)],['M2','M2',G.m2.p],['800 mm⁻¹','800 线/mm',G.grating.p],
  ['21 eV','21 eV',at(16.14)],['M3a','M3a',G.m3.p],['A','A 支线',at(26.97)],
  ['20 µm','20 µm',at(27.2)],['Filter bay','滤片架',at(27.458)],['100 × 200 µm','100 × 200 µm',at(27.553)],
  ['M4a','M4a',at(36.79)],['10 ∶ 1','10 ∶ 1',G.m4.p],['Focus','焦点',P],['Sample','样品',P],
  ['e⁻','光电子',P],['8°','8°',lensAt(q,.065)],['DA30-L','DA30-L',lab(.089)],['10 eV','10 eV',lab(.215)],
  ['0.2 mm','0.2 mm',lab(lens)],['R = 200 mm','R = 200 mm',orbitAt(q,.35)],
  ['E','能量分离',orbitAt(q,.9)],['MCP','微通道板',q.hit],['CCD','CCD',G.sensor],
  ['θ · E','角度 · 能量',G.sensor],['Eᵦ','束缚能',q.hit],['k∥','平行动量',q.hit],
  ['E(k)','色散',G.sensor],['Deflector','偏转极',lab(.129)],['Eᶠ','费米能级',G.sensor]
 ];
 labels.forEach(([en,zh,o],i)=>mark(en,zh,o,blochStages[i],blochStages[i]));
 const photons=dots(360,violet,.97),fields=dots(270,mint,.89),heat=dots(170,orange,.89),edgeH=dots(250,teal,.83),
  edgeV=dots(250,orange,.86),energyColors=[red,0xdd6516,0xc08b15,violet,0x278b80,0x128fb8,0x1959b4],
  rays=energyColors.map(c=>dots(140,c,.84)),charge=dots(380,blue,1,13),secondary=dots(228,orange,.9,14),
  electrons=[dots(165,red),dots(165,blue),dots(165,mint)],flash=dots(220,0x21ebcf,.87,15),
  selected=dots(55,0xffb72f,1,16);
 const scanImage=dots(481,0x46f6cc,.74,12),energyGate=dots(190,orange,.74,14);
 const map=channel(active,0x46f6cc,events.length,.64,12);
 pulse(map,events.map(e=>e.hit),.000209);map.count=0;
 const strips=[guide([at(4),G.m1.p,G.m2.p,G.grating.p,G.m3.p,at(27.2),G.m4.p,P],violet,.59),
  guide([lab(0),lab(.302)],slate,.44),
  guide(seq(0,1,126,t=>orbitAt(q,t)),sky,.51)];
 function optics(s){
  const {i,s:x,distance:D}=s,r=clamp(D*.0041,.000029,.012),p=[];
  const z0=Math.max(4,x-Math.min(.63,D*.126));
  for(let j=0;j<220;j++){
   const a=j*2.4,u=lerp(z0,x,frac(j*.337)),v=frac(j*.697)*.91;
   const k=clamp(D*.016,.000082,.034);
   p.push(delta(at(u),transverse(u),Math.cos(a)*v*k,Math.sin(a)*v*k*.61));
  }
  pulse(photons,p,r);strips[0].visible=i<9;
  if(i===0){
   const field=seq(Math.max(4,x-.85),x,164,z=>move(at(z),transverse(z),.061*Math.sin(TAU*(z-x)*5)));
   pulse(fields,field,.0041);
  }
  if(i===1||i===2){
   const a=i===1?13.115:14;
   if(x>a-.14)pulse(heat,series(160,(u,j)=>move(move(at(a),Y,(u-.5)*.082),i===1?transverse(a):G.m1.t,
    i===1?(j%2?1:-1)*.017:Math.sin(j*.972)*.119)),.0022);
  }
  const activeIndex=({2:0,4:1,5:2,7:3,13:4})[i];
  if(activeIndex!==undefined)reflectors[activeIndex].tangent.visible=true;
  if((i>=2&&i<=4)||i===8||i>=11){
   const L=Math.max(4,x-D*.82),R0=Math.min(G.sample,x+D*.19);
   for(const [j,m]of [edgeH,edgeV].entries()){
    const row=[];
    for(const sign of sides)for(let k=0;k<115;k++){
     const u=lerp(L,R0,k/114),y=halfSize(u,j,s.vgap);
     const scale=Math.min(Math.max(2,D*.015/(y+1e-6)),8);
     row.push(move(at(u),j?Y:transverse(u),sign*y*scale));
    }
    pulse(m,row,clamp(D*.00172,.000019,.0036));
   }
  }
  if(i===5){
   const a=G.grating;
   pulse(heat,seq(-.037,Math.min(.038,x-16),108,z=>move(a.p,a.t,z)),.00041);
  }
  if(i>=6&&i<=9){
   const first=Math.max(16,x-D*.71);
   const stop=Math.min(G.slit+.024,x+D*.14);
   for(const [j,E]of spectrum.entries()){
    if(!passband(E,20)&&first>G.slit)continue;
    const last=E===21?stop:Math.min(stop,G.slit);
    const points=seq(first,last,130,z=>{
     const spread=dispersion(E,z),amplified=clamp(D/1.2,1,17);
     return move(at(z),Y,spread*amplified);
    });
    pulse(rays[j],points,clamp(D*.00142,.000015,.00121));
   }
   if(i===9){
    const clear=[];
    for(const k of sides)for(let j=0;j<=68;j++){
     clear.push(delta(at(G.slit),transverse(G.slit),(j/68-.5)*.004,k*.0004));
    }
    pulse(heat,clear,.000058);
   }
  }
  if(i===10){
   const rack=series(56,(u,j)=>move(at(27.441+.044*u),Y,.045+j%3*.014));
   pulse(heat,rack,.001);
  }
  if(i===11||i===14||i===15){
   const focus=i===11?G.slit:G.sample,scale=i===11?323:421;
   const hh=i===11?50:5,vv=i===11?s.vgap/2:10;
   const offset=i===11?27.563:focus;
   const area=series(217,(t,j)=>{
    const a=j*2.4,k=1e-6*scale*Math.sqrt(t);
    return delta(at(offset),transverse(offset),k*hh*Math.cos(a),k*vv*Math.sin(a));
   });
   pulse(fields,area,i===11?.0011:.000136);
  }
 }
 function sampleAndLens(s){
  const {i,l}=s;
  if(i===16){
   const a=seq(G.sample-.004,G.sample-.004*(1-s.charge),50,at);
   if(s.charge<1)pulse(photons,a,.00009);
   const positions=[];
   for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++)positions.push(lab(0,j*.00086,k*.00086));
   pulse(fields,positions,.000114);
   const e=lab(.0016*s.charge,0,Math.tan(q.angle*rad)*.0016*s.charge);
   if(s.charge>0){pulse(charge,[e],.000277);pulse(heat,[P],.000305);}
  }
  if(i>=17&&i<=20){
   strips[1].visible=true;
   for(const [k,a]of fan.entries()){
    const pts=seq(Math.max(0,l-.42),l,93,t=>lensAt(a,t));
    if(k===3)pulse(charge,pts,.00062);
    else pulse(rays[k],pts,.00021);
   }
   pulse(selected,[lensAt(q,l)],clamp(s.distance*.0101,.0003,.0018));
   if(i===19){
    const lines=[];
    for(let j=0;j<7;j++)for(const k of sides)for(let n=0;n<13;n++){
     const u=frac(j*.13+s.t);
     lines.push(lab(.144+.015*j-u*.015,.009*k,.003*(n-6)));
    }
    pulse(fields,lines,.00056);
   }
  }
 }
 function analyzer(s){
  const {i,phi}=s;
  if(i===21||i===22){
   strips[2].visible=true;
   for(const [j,e]of routes.entries()){
    const row=seq(Math.max(0,phi-.34),phi,161,t=>orbitAt(e,t));
    pulse(electrons[j],row,clamp(s.distance*.0043,.00049,.00275));
   }
   pulse(selected,[orbitAt(q,phi)],clamp(s.distance*.008,.0011,.0029));
  }
  if(i===23){
   const row=series(129,(v,j)=>{
    const r=(.00014+.00079*s.gain)*Math.sqrt(v),a=j*2.4;
    return delta(move(q.hit,N,.0032*(1-s.gain)),U,r*Math.cos(a),r*Math.sin(a));
   });
   pulse(charge,row,.000128);if(s.gain>.63)pulse(flash,row,.000164);
  }
  if(i===24){
   const u=clamp(s.camera),c=lab(lens-.058,2*R),e=lab(lens-.077,2*R,-q.h*.328);
   const row=seq(Math.max(0,u-.47),u,100,t=>t<.753?mix(q.hit,c,t/.753):mix(c,e,(t-.753)/.247));
   pulse(flash,row,.000396);pulse(selected,[row.at(-1)],.000731);
  }
  if(i>=25&&i<=28){
   const highlight=i===27?electron(s.theta,.35):q;
   pulse(selected,[highlight.hit],.00064);
   if(i===26||i===27){
    const A=i===26?electron(8,0):electron(0,.35);
    pulse(secondary,seq(0,i===26?s.channel:1,61,t=>mix(A.hit,highlight.hit,t)),.000132);
   }
   if(i===28){
    const selectedPts=events.filter(e=>Math.abs(e.angle)<=s.trial*13&&Math.abs(e.binding-(G.E0-G.A*e.k**2))<.002);
    pulse(secondary,selectedPts.slice(0,210).map(e=>e.hit),.000262);
   }
  }
  if(i>=29){
   const strip=fermiMap[s.scan];
   // The selected path belongs to this cut. Its height encodes the
   // resolved angle, its initial azimuth the new polar setting.
   const e=strip.points.at(-1);
   const pts=seq(0,1,145,t=>lensAt(e,t));
   pulse(charge,pts,.00076);
   pulse(selected,[lensAt(e,.43),e.hit],.00074);
   const bounds=[];
   for(const b of [0,.035])for(let j=0;j<92;j++){
    const p=electron(30*j/91-15,b,s.polar);
    bounds.push(move(p.hit,N,-.00018));
   }
   pulse(energyGate,bounds,.000127);
   pulse(scanImage,strip.strip.map(x=>x.hit),.00024);
   pulse(secondary,strip.points.map(x=>x.hit),.00048);
  }
 }
 function update(id,f,s){
  const i=s?.i??-1;active.visible=!!s;
  streams.forEach(m=>{m.count=0;m.visible=false;});lines.forEach(m=>m.visible=false);
  for(const c of covers)c.visible=!s;
  const selectedCuts=new Set();
  for(const {m,lo,hi,alpha} of cuts){
   if(selectedCuts.has(m))continue;
   const cut=i>=lo&&i<=hi;
   if(cut)selectedCuts.add(m);
   m.material.transparent=cut;m.material.depthWrite=!cut;m.material.opacity=cut?alpha:1;
  }
  for(const c of [...rims,...lensRings]){
   const cut=!!s;c.material.transparent=cut;c.material.depthWrite=!cut;c.material.opacity=cut?.34:1;
  }
  for(const [j,g]of slitV.entries())g.position.y=sides[j]*(.013+(s?.vgap||20)*.5e-6);
  const u=s?.m3Select??1;
  reflectors[3].g.position.fromArray(move(G.m3.p,[0,0,1],-.195*(1-u)));
  b.g.position.fromArray(move(G.m3b,[0,0,1],-.195*(1-u)));
  map.count=s?.written||0;map.visible=map.count>0;
  CCD.visible=i<23||i===24||i===29;
  mesh.visible=i<24;detector.visible=i!==24;
  if(!s)return;
  if(i<16)optics(s);else if(i<=20)sampleAndLens(s);else analyzer(s);
 }
 update('',0,null);
 return {body,active,update,map,energyGate,scanImage,reflectors,slitV,lensRings,hemis,detector,CCD};
}
