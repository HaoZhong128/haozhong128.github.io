import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './pf-time.js';
import {AR as G,endStages,endPath,endPort as at,along,spot,sampleTimes,seriesData,fit,detection,spectrum,shiftSignal,holeSignal} from './ar-end.js';
const {slate,silver,steel,navy,teal,brass}=colors;
const violet=0x8244dc,ice=0x16b6df,mint=0x04b190,gold=0xffac14,red=0xe1524e,blue=0x1369c4,pink=0xd6387b;
const {X,Y,Z,out,pump,a,b,m1,m2,m3,C,P,end,screen,mirrors}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,post,shell,channel,pulse,trace,glass}=tools(kit,root);
 const body=group('NW14A · TR-XAFS',endStages[0]),active=group('NW14A · pump and probe',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('NW14A · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,h=.25){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,h]);});}
 function tube(a,b,i,r=.034){
  const n=Math.ceil((b-a)/2.26);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n);
   const L=hi-lo,g=part('beam transport',i,(lo+hi)/2);
   shell(g,r,L,steel,.14);
   for(const k of sides)flange(g,k*(L/2-.004),r+.006,slate,.004);
   if(L>.94){post(g,.392,.183,.14,-r-.026);
    if(j%2===0){
     rod(g,0,-.107,.215,.022,.16,steel);rod(g,0,-.187,.215,.041,.072,teal);
     for(let h=0;h<4;h++)rod(g,0,-.083-.014*h,.03,.038,.008,silver);
    }
   }cut(g,0,10,.35);
  }
 }
 for(const row of [[10,11.675,0],[12.325,15.81,1],[16.19,21.67,2],[22.03,24.6,3],
   [25.25,32.78,6],[33.98,34.75,7],[37.01,C-.62,9],[C-.34,C-.122,10,.011]])tube(...row);
 function tank(name,i,c,L,r){
  const g=part(name,i,c);
  shell(g,r,L,steel,.118);post(g,.37,r*2.1,L*.73,-r-.026);
  for(const k of sides)flange(g,k*L/2,r+.002,navy,.005);
  lids.push(box(g,0,r+.007,0,1.73*r,.018,L,slate));return g;
 }
 const inlet=tank('mask, position monitor and shutter',1,12,.65,.13);
 for(const j of sides){
  box(inlet,j*.032,0,-.245,.051,.089,.052,brass);
  box(inlet,0,j*.024,-.087,.067,.04,.01,steel);
  rod(inlet,0,j*.082,-.087,.004,.077,silver);
  box(inlet,j*.107,0,.152,.097,.105,.15,slate);
  rod(inlet,j*.158,0,.151,.009,.119,teal,'x');
 }
 cut(inlet,0,2);
 const heat=tank('graphite heat filter',2,16,.38,.106);
 for(let j=0;j<3;j++){
  const z=-.035+j*.035;
  box(heat,0,0,z,.061,.056,.001,navy,glass(.39));
  for(const k of sides){box(heat,0,.032*k,z,.079,.009,.008,brass);rod(heat,.037*k,0,z,.004,.066,steel);}
 }cut(heat,1,3);
 const slit=tank('white slits and Be window',3,21.85,.36,.11);
 for(const k of sides){
  box(slit,k*.024,0,-.013,.041,.089,.02,brass);rod(slit,k*.089,0,-.013,.008,.091,silver,'x');
  box(slit,0,k*.021,.013,.071,.037,.02,silver);rod(slit,0,k*.093,.013,.009,.113,teal);
 }
 rod(slit,0,0,.147,.034,.002,steel,'z',glass(.18));flange(slit,.147,.037,slate,.006);cut(slit,2,4);
 const mono=obj('LN₂ cooled double-crystal monochromator',4,mix(a.p,b.p,.5),X);
 box(mono,0,-.13,0,.33,.024,.65,navy);post(mono,.29,.22,.52,-.16);
 for(const k of sides){box(mono,k*.154,0,0,.012,.243,.65,silver,glass(.21));rod(mono,.095*k,-.099,0,.013,.64,ice,'z');}
 lids.push(box(mono,0,.128,0,.33,.021,.66,teal));cut(mono,3,6);
 const optics=mirrors.map(({label,p,t,n},j)=>{
  const g=bases(obj(label,j+4,p),t,n,mul(Z,Math.sign(n[1])));
  if(j<2){
   box(g,0,-.004,0,.062,.008,.041,teal);
   for(const k of sides){box(g,0,-.009,k*.026,.061,.021,.011,brass);rod(g,0,-.014,k*.026,.004,.09,ice,'x');}
   box(g,0,-.017,0,.068,.012,.059,steel);
   for(let k=0;k<4;k++)box(g,0,-.025-k*.005,0,.046,.003,.048,k%2?slate:silver);
   rod(g,0,-.056,0,.012,.035,teal);
  }else{
   box(g,0,-.00064,0,1,.00128,.10,silver);
   box(g,0,-.03564,0,1,.06872,.10,slate);
   for(const k of sides){
    box(g,.31*k,-.078,0,.129,.016,.117,teal);rod(g,.31*k,-.109,0,.019,.052,steel);
    for(let l=-1;l<=1;l++)rod(g,.31*k,-.111+.009*l,0,.026,.005,brass);
   }
  }
  cut(g,j+3,j+5,.43);return g;
 });
 for(const [s,L,j] of [[m1.s,1.2,6],[35.88,2.26,7]]) {
  const g=tank(j===6?'toroid':'double cut-off mirror',j,s,L,.151);cut(g,5,9);
 }
 const ion=tank('incident flux monitor',10,C-.48,.28,.087);
 for(const j of sides){
  box(ion,0,j*.012,0,.041,.004,.126,j>0?brass:teal);
  rod(ion,0,.047*j,0,.006,.068,steel);
 }cut(ion,9,12);
 const uv=obj('343 nm injection telescope',11,move(P,pump,-.14),pump);
 shell(uv,.027,.153,steel,.18);post(uv,.2,.062,.085,-.066);
 for(const j of sides){
  rod(uv,0,0,.065*j,.024,.006,violet,'z',glass(.31));flange(uv,j*.066,.026,teal,.004);
  rod(uv,0,.038,.066*j,.003,.026,slate);
 }
 cut(uv,10,15);
 const cell=part('sample and mounting stage',13,C);
 post(cell,.33,.11,.081,-.103);
 box(cell,0,-.078,0,.084,.023,.068,navy);
 for(const j of sides){
  rod(cell,j*.026,-.05,0,.007,.043,steel);box(cell,0,-.034+.006*j,0,.067,.005,.048,teal);
  box(cell,0,j*.013,0,.022,.011,.008,brass);
  if(j>0)box(cell,.0101,0,0,.002,.023,.008,silver);
  box(cell,0,0,j*.0004,.018,.015,.00008,steel,glass(.12));
 }
 box(cell,0,0,0,.018,.015,.00045,teal,glass(.13));
 cut(cell,10,22);
 const stop=part('transmitted beam stop',13,C+.106);
 rod(stop,0,0,0,.021,.022,slate,'z');flange(stop,-.013,.021,brass,.004);post(stop,.32,.067,.068,-.043);cut(stop,10,22);
 const arm=obj('fluorescence collimator and absorber',22,P,Z);
 for(let j=-5;j<=5;j++){
  const x=(j+.5)*.0032;box(arm,x,0,.054,.0004,.044,.051,steel);
 }
 for(const j of sides){
  box(arm,0,j*.024,.054,.049,.004,.052,teal);
  rod(arm,j*.023,0,.054,.002,.048,slate);
 }
 box(arm,0,0,.093,.051,.049,.00036,brass,glass(.31));
 flange(arm,.093,.027,slate,.003);cut(arm,9,23,.18);
 const detector=obj('fast scintillator and multiplier',23,move(P,Z,.181),Z);
 shell(detector,.035,.14,silver,.16);
 for(let j=0;j<6;j++)flange(detector,-.07+j*.028,.035,slate,.002);
 rod(detector,0,0,-.057,.025,.012,mint,'z',glass(.33));
 rod(detector,0,0,-.036,.023,.001,brass,'z',glass(.32));
 for(let j=0;j<7;j++){
  const k=j%2?1:-1,w=box(detector,0,k*.017,-.028+j*.014,.036,.003,.015,teal);
  w.rotation.x=.55*k;
 }
 rod(detector,0,0,.067,.03,.006,navy,'z');post(detector,.324,.087,.103,-.06);cut(detector,10,24,.29);
 const panel=obj('boxcar and kinetics display',24,screen);
 box(panel,0,0,-.013,.158,.097,.022,navy);box(panel,0,0,-.0014,.146,.085,.002,0x10324d);
 post(panel,.302,.123,.063,-.066);
 for(const k of sides)rod(panel,k*.043,0,-.04,.005,.047,steel,'z');
 cut(panel,10,24,.14);
 const board=obj('signal grid',24,screen,null,active);
 for(let j=-5;j<=5;j++)trace(board,[[.0125*j,-.034,0],[.0125*j,.034,0]],steel,.42);
 for(let j=-3;j<=3;j++)trace(board,[[-.062,j*.011,0],[.062,j*.011,0]],steel,.42);
 const marks=[
 ['794.64 kHz','794.64 kHz',at(7)],['Mask','固定光阑',at(12)],['C','石墨',at(16)],['XY','双向狭缝',at(21.85)],
 ['Si (111)','Si (111)',a.p],['θ','θ',b.p],['Rh','Rh',m1.p],['M₂','M₂',m2.p],['M₃','M₃',m3.p],
 ['Focus','聚焦',at(C-.71)],['I₀','I₀',at(C-.48)],['343 nm','343 nm',move(P,pump,-.12)],
 ['Δt','Δt',P],['TiO₂ · IrOₓ','TiO₂ · IrOₓ',P],['e⁻ + h⁺','e⁻ + h⁺',P],['h⁺ → Ir','h⁺ → Ir',P],
 ['TiO₂','TiO₂',P],['TiO₂:N,F','TiO₂:N,F',P],['Probe','探针',P],['2p → 5d','2p → 5d',P],['3d → 2p','3d → 2p',P],
 ['Ir Lα₁','Ir Lα₁',P],['Soller','索勒狭缝',move(P,Z,.055)],['PMT','光电倍增',move(P,Z,.154)],
 ...['Gates','I / I₀','Δμ','ΔE','5d','Δt','τ','τ₂ / τ₁'].map((x,j)=>[x,j?x:'门控',screen])];
 marks.forEach(([e,z,p],j)=>mark(e,z,j>=24?move(p,Y,.047):j>=13&&j<=20?move(p,Y,.000045):p,endStages[j],endStages[j]));
 const photons=dots(504,gold,.88),fan=dots(452,ice,.81),low=dots(130,red,.83),uvBurst=dots(135,violet,.87),
  head=dots(16,gold,1,19),electron=dots(154,blue,.98,20),flash=dots(135,mint,.97,18),
  holes=dots(150,gold,.94,21),vacancy=dots(26,pink,.97,22),dopant=dots(17,violet,.95,18);
 // Make the large and small length scales share one sample centre. Local
 // atom positions below are explicitly illustrative, enlarged in µm.
 const lattice=obj('rutile surface and IrOₓ cluster',13,P,null,active);
 lattice.scale.setScalar(.000001);lattice.rotation.z=G.pitch*2;
 function atom(parent,p,r,c,k=.84){
  const m=new TH.Mesh(new TH.SphereGeometry(r,12,10),new TH.MeshStandardMaterial({color:c,roughness:.34,metalness:.18,...glass(k)}));
  m.position.fromArray(p);parent.add(m);return m;
 }
 function bond(g,u,v){
  const q=group('coordination',endStages[13],mix(u,v,.5),sub(v,u),g);
  rod(q,0,0,0,.71,Math.hypot(...sub(v,u)),silver,'z',glass(.53));
 }
 const Ti=[-23,0,0],Ir=[18,0,0];
 for(let i=0;i<4;i++)for(let j=-2;j<=2;j++){
  const q=[Ti[0]-i*16,j*17,(j+i)%2?-5:0];atom(lattice,q,4,steel);
  for(const v of [[-8,2,-2],[1,-8.5,1],[-3,1,-8]]){
   const r=add(q,v);atom(lattice,r,2.17,red);bond(lattice,q,r);
   if(v[0]===-8&&i<3)bond(lattice,r,add(q,[-16,0,(i+j)%2?5:-5]));
  }
 }
 for(const v of [[0,0,0],[12,8,-6],[-10,15,-9],[-8,-13,-5],[7,-17,-9],[23,-8,-5]]){
  const q=add(Ir,v);atom(lattice,q,v[0]?4.71:5.2,navy);
  for(const u of [[-6,-2,3],[3,7,1],[-1,2,-7]]){
   const r=add(q,u);bond(lattice,q,r);atom(lattice,r,2.5,red);
  }
 }
 const orbitals=group('Ir transition levels',endStages[19],Ir,null,lattice);
 for(const [q,c] of [[7,ice],[12,blue],[18,violet]]){
  trace(orbitals,series(72,t=>[q*Math.cos(TAU*t),q*Math.sin(TAU*t),.5]),c,.76);
 }
 const barriers=group('back-transfer barrier',endStages[17],[-5,0,0],null,lattice);
 box(barriers,0,0,0,1.1,52,12,violet,glass(.27));
 for(let j=-4;j<=4;j++)box(barriers,0,5.85*j,6,.81,3.2,1,violet,glass(.81));
 function transport({i,t,s,distance}){
  const R=.0026*distance,L=Math.max(4,s-distance*.48),H=Math.min(C,s+distance*.51);
  const path=seq(L,H,200,at);
  pulse(photons,path,R);
  const tracks=[],size=x=>x<m1.s?x*.00012:(C-x)/(C-m1.s)*.00385+.00025;
  for(const j of sides)tracks.push(...seq(L,H,117,x=>move(at(x),Z,j*size(x))));
  if(i<=3||i>=6)pulse(fan,tracks,R*.55);
  pulse(head,series(3,(u,j)=>at(lerp(L,H,frac(t*2+j/3)))),R*2.8);
  if(i===1||i===3){
   const aperture=i===1?11.755:21.837;
   if(s<aperture+.16)pulse(low,series(94,(u,j)=>move(at(lerp(L,aperture,u)),Z,(j%2?-1:1)*(i===1?.012:.006))),R*.74);
  }
  if(i===2)pulse(low,seq(Math.min(15.94,L),15.965+t*.075,91,(x,j)=>move(at(x),Y,.005*Math.sin(j*.65))),.00092);
  if(i===4||i===5){
   pulse(low,seq(a.s,a.s+.165,75,x=>[x,0,0]),.0004);
   pulse(flash,seq(a.s,b.s,90,at),.00048);
  }
  if(i===7||i===8){
   const m=i===7?m2:m3;pulse(low,seq(.006,.41,92,x=>move(m.p,m.d,x)),.00064);
  }
  if(i===10){
   pulse(electron,series(32,(u,j)=>move(at(C-.48+(u-.5)*.117),Y,.01*frac(t*4+j*.17))),.00065);
  }
 }
 function sample({i,t,f,s,distance,delay}){
  lattice.visible=distance<.00174;
  orbitals.visible=i>=18;
  barriers.visible=i===17;
  const r=distance*.003;
  if(i<=13){
   const x=clamp(distance*.52,.00074,.235);
   pulse(photons,seq(-x,x*.7,199,q=>move(P,out,q)),r*.7);
   pulse(uvBurst,seq(-x,0,125,q=>move(P,pump,q)),r*.94);
   if(i===11||i===12){
    const k=i===11?frac(2*t):ease(f,.35,.85);
    pulse(dopant,[move(P,pump,x*(k-1))],4*r);
    pulse(head,[move(P,out,x*(i===11?frac(t*2+.81)-1:ease(f,.56,.99)-1))],4*r);
   }
  }
  if(i<14)return;
  const atQ=(q)=>spot(...q),h=[9,5,10],e=[-51,23,10],source=[-22,4,8],u=ease(f,.27,.82);
  if(i===14){
   const front=lerp(-91,0,ease(f,.06,.38));
   pulse(uvBurst,seq(front-37,front,94,x=>atQ(add(source,[x,3.6*Math.sin(.5*x-t*TAU),1]))),.0000012);
   pulse(electron,[atQ(mix(source,e,u))],.00000331);
   if(u>0)pulse(holes,[atQ(source)],.00000327);
  }
  if(i===15){
   pulse(electron,[atQ(e),atQ(add(mix(h,source,u),[0,-10*Math.sin(u*Math.PI),0]))],.0000032);
   pulse(holes,[atQ(add(mix(source,h,u),[0,11*Math.sin(u*Math.PI),0]))],.00000326);
  }
  if(i===16||i===17){
   const back=i===16?ease(delay,5,45):.54*Math.sin(Math.PI*t);
   if(i===17)pulse(dopant,[-29,-52,-68,-38,-22].map((x,j)=>spot(x,16*Math.sin(j*4.4),6)),.00000336);
   const v=i===16?ease(delay,45,64):0;
   if(v<1){
    pulse(electron,[atQ(mix(e,source,v))],.000003);pulse(holes,[atQ(mix(h,source,back))],.00000343);
   }
   const pool=[];
   for(let k=0;k<34*Math.exp(-delay/G.life[i-16]);k++){
    const q=k*2.399+t*.9,r=22+1.28*(k%7);pool.push(atQ(add(Ir,[r*Math.cos(q),r*Math.sin(q),3])));
   }
   pulse(head,pool.slice(0,16),.00000139);if(pool.length>16)pulse(photons,pool.slice(16),.00000139);
  }
  if(i>=18){
   const inner=[11,0,4],mid=[18,-12,4],outer=[2,8,4];
   const jump=i===18?0:i===19?u:1,fill=i<=19?0:i===20?u:1;
   if(i===18){
    const front=lerp(-93,11,ease(f,.05,.88));
    pulse(photons,seq(front-28,front,95,x=>spot(x,.79*Math.sin(x*2-t*TAU),3)),.000001);
    pulse(head,[spot(front,0,4)],.00000231);
   }
   pulse(electron,[atQ(mix(inner,outer,jump)),atQ(mix(mid,inner,fill))],.00000216);
   if(jump<.75)pulse(holes,[atQ(outer)],.00000246);
   if(jump>.5)pulse(vacancy,[atQ(fill<.68?inner:mid)],.00000211);
   if(i===21){
    const x=s-C+distance*.17*t;
    pulse(flash,seq(Math.max(0,x-.29*distance),x,107,z=>move(P,Z,z)),r*1.4);
    pulse(head,[move(P,Z,x)],3*r);
   }
  }
 }
 function count({i,t,f,s,distance}){
  const R=distance*.00236;
  if(i===22){
   pulse(flash,seq(0,Math.min(.123,s+.17*distance),110,z=>move(P,Z,z)),R);
   pulse(head,[move(P,Z,Math.min(.123,s))],R*3.2);
   pulse(low,sides.flatMap(k=>seq(0,.036,51,z=>move(move(P,Z,z),X,k*.13*z))),R);
  }
  if(i===23){
   const light=series(106,(u,j)=>{
    const z=frac(t*2+.81*u),q=j*2.4;
    return move(move(move(P,Z,.124+z*.022),X,Math.sin(q)*.019*z),Y,Math.cos(q)*.019*z);
   });
   pulse(flash,light,.00073);
   pulse(electron,series(143,(u,j)=>{
    const z=frac(u*.89+t*1.3);
    return move(move(move(P,Z,.146+z*.101),Y,.014*Math.cos(z*Math.PI*7.21)),X,z*Math.sin(2.4*j)*.013);
   }),.00094);
  }
 }
 function display({i,t,energy,delay,frame,data,gate}){
  board.visible=true;
  const pt=(u,v)=>move(move(screen,X,(u-.5)*.123),Y,(v-.5)*.066);
  const row=(n,u,c,w=.000611)=>pulse(c,series(n,(x,j)=>pt(x,u(x,j))),w);
  const E=u=>11204+32*u;
  if(i<26){
   if(i===24){
    const strip=x=>sides.flatMap(j=>series(30,u=>pt(x+j*.037,.08+.85*u)));
    pulse(uvBurst,[...strip(.26),...strip(.74)],.00047);
    const x=clamp(.26+.48*(gate.turn+1));
    const y=v=>.09+.228*(data.I0*Math.exp(-(((v-.26)/.019)**2))+data.I1*Math.exp(-(((v-.74)/.019)**2)));
    // A moving trace stops at the last acquired time instead of showing future gates.
    const trace=series(255,u=>pt(u*x,y(u*x)));
    pulse(photons,trace,.000611);pulse(head,[pt(x,y(x))],.00153);
    pulse(flash,gate.values.flatMap((v,k)=>v>0?series(50,u=>pt(.28+.48*k,.09+.222*v*u)):[]),.00077);
   }else{
    const levels=[[data.I0,data.I1],[data.I0-.003,data.I1-.003],[data.ref,data.signal]];
    for(const j of [0,1])pulse(j?photons:flash,levels.slice(0,1+Math.floor(2.999*t)).flatMap((v,k)=>series(44,u=>pt(.15+.31*k+.088*j,.08+v[j]*.21*u))),.00154);
   }
  }else if(i<29){
   const norm=v=>.5+v/.064;
   row(205,u=>norm(spectrum(E(u))),photons);
   row(113,u=>norm(i===27?shiftSignal(E(u)):i===28?holeSignal(E(u)):detection(E(u),.15,1).difference),flash);
   pulse(head,[pt((energy-11204)/32,norm(spectrum(energy)))],.00195);
  }else{
   for(const j of [0,1]){
    const points=seriesData[j].slice(0,i===29?Math.max(0,frame+1):sampleTimes.length).map(q=>pt(q.t/980,.06+.88*q.value));
    pulse(j?flash:photons,points,.00153);
    if(i>=30)row(130,u=>.06+.88*fit[j].amplitude*Math.exp(-u*980/fit[j].tau),j?fan:low);
   }
   if(i===29){
    if(frame>=0)pulse(head,seriesData.map(set=>pt(set[frame].t/980,.06+.88*set[frame].value)),.00197);
   }else pulse(head,fit.map(q=>pt(delay/980,.06+.88*q.amplitude*Math.exp(-delay/q.tau))),.00197);
   if(i===31){
    pulse(electron,series(71,u=>pt(.38+.497*u,.90)),.0014);
    pulse(vacancy,series(14,u=>pt(.38+.497*fit[0].tau/fit[1].tau*u,.80)),.0014);
   }
  }
 }
 function update(stage,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  body.visible=!(s&&i>=13&&i<=21&&s.distance<.00174);
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,k]of cuts){
   const on=i>=a&&i<=b;
   // The panel lies beyond the camera target until the readout reaches it.
   m.material.opacity=on?(i===24&&b===24?lerp(k,1,ease(f,.38,.44)):k):1;m.material.transparent=on;m.material.depthWrite=!on;
  }
  lattice.visible=board.visible=false;
  if(!s)return;
  if(i<=10)transport(s);
  if(i>=11&&i<=21)sample(s);
  if(i===22||i===23)count(s);
  if(i>=24)display(s);
 }
 update('',0,null);
 return {body,active,update,optics,board,detector,cell,lattice,streams,arm,panel};
}

