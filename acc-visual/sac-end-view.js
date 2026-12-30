import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,rad,sub,unit,add,mix,mul,lerp,ease,clamp} from './sac-time.js';
import {SA as G,endStages,endPath,endPort as at,scatter,hit,panel,layer,powder,recover,phase,streak,traceStart,traceEnd} from './sac-end.js';
const {slate,silver,steel,navy,teal,brass}=colors;
const violet=0x8057d6,ice=0x07accf,green=0x09ae5a,gold=0xffa41b,red=0xee545f,blue=0x2765b8;
const {X,Y,Z,D,H,V,T,N,U,B,C,P,S,a,b,v,h,R,end,mirrors,width,height,rows,cols}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,post,shell,channel,pulse,trace,glass}=tools(kit,root);
 const body=group('BL3 · EH5 HERMES',endStages[0]),active=group('BL3 · probe and shock',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('BL3 · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,h=.25){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,h]);});}
 function pipe(a,b,i,r=.051){
  const n=Math.ceil((b-a)/5.64);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n),len=hi-lo,g=part('transport channel',i,(lo+hi)/2);
   shell(g,r,len,steel,.118);
   for(const k of sides)flange(g,k*(len/2-.005),r+.009,slate,.005);
   if(len>.8){
    post(g,.45,.21,.192,-r-.028);
    if(j%2===0){
     rod(g,0,-.137,.24,.032,.16,steel);rod(g,0,-.224,.24,.059,.092,teal);
     for(let h=0;h<3;h++)rod(g,0,-.092-.02*h,.24,.041,.009,silver);
    }
   }cut(g,0,13,.52);
  }
 }
 for(const q of [[10,37.81,0],[38.19,39.36,2],[39.64,56.94,2],[58.26,59.79,4],[60.41,b.s-.66,4],
  [b.s+.66,69.26,6],[69.64,74.6,7],[76,84.71,8],[85.29,114.83,9],[115.17,138.83,9],[139.17,159.83,9],
  [160.17,233,10],[233,259.63,10],[260.68,C-.334,13]])pipe(...q);
 function chamber(name,i,s,L,r){
  const g=part(name,i,s);
  shell(g,r,L,steel,.123);post(g,.461,r*2.05,L*.74,-r-.028);
  for(const k of sides)flange(g,k*L/2,r+.002,navy,.005);
  lids.push(box(g,0,r+.007,0,1.71*r,.018,L,slate));return g;
 }
 for(const [i,s,gap]of [[1,38,.005],[6,69.45,.0027]]){
  const g=chamber(i===1?'front-end aperture':'transport slit',i,s,.38,.103);
  for(const k of sides){
   box(g,k*(gap+.019),0,-.014,.038,.082,.019,brass);box(g,0,k*(gap+.019),.014,.082,.038,.019,silver);
   rod(g,.079*k,0,-.014,.009,.081,steel,'x');rod(g,0,.079*k,.014,.009,.081,steel);
   box(g,.131*k,0,-.014,.024,.042,.045,teal);box(g,0,.131*k,.014,.042,.024,.045,teal);
  }cut(g,i-1,i+1,.36);
 }
 const be=chamber('Be window',2,39.5,.28,.104);
 rod(be,0,0,0,.047,.001,ice,'z',glass(.32));flange(be,0,.051,brass,.006);
 for(const k of sides)rod(be,k*.064,0,0,.006,.22,steel,'z');cut(be,1,3);
 const mono=chamber('idle DCM',4,60.1,.62,.136);
 for(const k of sides){
  const g=box(mono,k*.057,-.043,k*.075,.047,.019,.073,steel);g.rotation.x=.196;
  rod(mono,k*.057,-.074,k*.075,.013,.046,brass);
 }
 box(mono,0,-.095,0,.18,.014,.24,teal);cut(mono,3,5);
 const optics=mirrors.map(({label,s,p,t,n,b},j)=>{
  const id=[3,5,11,12][j],g=bases(obj(label,id,p),t,n,b);
  const L=[1.1,1.1,.30,.40][j],w=j<2?.078:.05;
  box(g,0,-.00075,0,L,.0015,w,silver);box(g,0,-.02575,0,L,.0485,w,slate);
  for(const k of sides){
   box(g,k*L*.31,-.058,0,.052,.016,w*1.27,teal);rod(g,k*L*.31,-.087,0,.011,.055,steel);
   for(let m=0;m<3;m++)rod(g,k*L*.31,-.083-.011*m,0,.018,.006,brass);
  }
  if(j<2)cut(chamber(label+' plane mirror',id,s,1.32,.145),id-1,id+1);
  cut(g,id-1,id+1,.4);return g;
 });
 cut(chamber('KB alignment chamber',11,260.155,1.05,.148),10,13);
 const gas=chamber('gas scatter monitor',7,75.3,1.4,.104);
 for(const j of sides){
  box(gas,j*.047,0,0,.015,.061,.149,teal);
  rod(gas,.094*j,0,0,.015,.083,slate,'x');rod(gas,j*.131,0,0,.029,.051,brass,'x');
 }cut(gas,6,8);
 const screens=chamber('Si attenuators',8,85,.58,.114);
 for(let j=0;j<5;j++){
  const y=j%2?.051:0,z=(j-2)*.083;
  box(screens,0,y,z,.045,.052,.0015*(j+1),blue,glass(.31));rod(screens,0,y+.056,z,.008,.061,silver);
  box(screens,0,y+.111,z,.051,.054,.051,teal);
 }cut(screens,7,9);
 for(const x of [115,139,160]){
  const g=chamber('upstream stations parked clear',9,x,.34,.143);
  rod(g,0,-.069,0,.049,.017,teal,'y');rod(g,0,-.111,0,.018,.076,brass);
  box(g,0,.267,0,.29,.042,.1,slate);cut(g,8,11);
 }
 const vacuum=obj('EH5 chamber',13,P,D);
 shell(vacuum,.306,.672,silver,.088);post(vacuum,.25,.56,.43,-.332);
 for(const k of sides){
  flange(vacuum,.336*k,.311,slate,.012);
  const p=group('side port',endStages[13],[k*.299,0,0],X,vacuum);
  flange(p,0,.108,steel,.012);shell(p,.103,.079,slate,.12);
 }
 cut(vacuum,11,35,.12);
 const drive=obj('HERMES 532 nm',15,move(P,H,-.192),H);
 shell(drive,.056,.157,navy,.24);
 for(const j of sides){
  rod(drive,0,0,j*.069,.048,.008,green,'z',glass(.23));flange(drive,j*.069,.052,teal,.005);
  rod(drive,0,.068,.056*j,.006,.029,slate);
 }
 post(drive,.189,.119,.098,-.079);cut(drive,12,35);
 const leg=obj('VISAR objective',18,move(P,N,.154),N);
 shell(leg,.029,.123,teal,.19);
 for(const k of sides){
  rod(leg,0,0,k*.052,.025,.003,ice,'z',glass(.22));flange(leg,k*.052,.029,navy,.005);
  const splitter=box(leg,k*.041,0,.094,.003,.039,.042,ice,glass(.24));splitter.rotation.y=k*.5;
  rod(leg,k*.068,0,.119,.019,.063,steel,'z');
 }
 box(leg,0,0,.085,.002,.04,.052,teal,glass(.28)).rotation.y=.78;cut(leg,12,35,.16);
 const mount=bases(obj('free-surface target mount',14,P),N,T,V);
 rod(mount,0,0,-.151,.013,.263,slate,'z');
 box(mount,0,0,-.017,.019,.032,.018,teal);
 for(const k of sides){
  box(mount,0,k*.012,.001,.004,.004,.022,brass);
  box(mount,0,0,k*.011,.004,.024,.003,steel);
 }
 cut(mount,12,35,.18);
 const stack=bases(obj('target section in micrometres',14,P,null,root),N,T,V);
 stack.scale.setScalar(1e-6);
 const blocks=[];
 for(const [x,w,c,k]of [[-22,27,brass,.59],[-8,1,silver,.53],[0,15,teal,.55],[7.6,.2,steel,.65]]){
  blocks.push(box(stack,x,0,-29,w,283,58,c,glass(k)));
  for(const j of sides)box(stack,x,j*111,22,w,61,44,c,glass(.23));
 }
 const shock=box(stack,-35.5,0,0,.53,158,13,red,glass(.65));
 const front=box(stack,-35,0,-17,.1,154,35,red,glass(.25));
 const tracks=group('two VISAR fringes',endStages[19],[0,0,0],null,stack);
 for(const j of sides)box(tracks,57,j*32,0,51,56,1,navy,glass(.3));
 const detector=bases(obj('EH5 flat panel',28,S),H,U,mul(B,-1));
 box(detector,0,0,-.014,width+.015,height+.015,.026,navy);
 for(const j of sides){
  box(detector,j*(width*.5+.01),0,-.016,.01,height+.018,.036,teal);
  box(detector,0,j*(height*.5+.01),-.017,width+.015,.01,.031,slate);
  for(let k=0;k<7;k++)rod(detector,(k-3)*.031,j*(height*.5+.01),-.001,.0025,.003,silver,'z');
 }
 box(detector,0,0,-.042,.177,.179,.032,steel);
 cut(detector,11,28,.25);
 const board=bases(obj('single exposure',28,S,null,active),H,U,mul(B,-1));
 const rgba=new Uint8Array(cols*rows*4),tex=new TH.DataTexture(rgba,cols,rows,TH.RGBAFormat);
 tex.magFilter=TH.LinearFilter;tex.minFilter=TH.LinearFilter;
 const map=new TH.Mesh(new TH.PlaneGeometry(width,height),new TH.MeshBasicMaterial({map:tex,side:TH.DoubleSide}));
 board.add(map);
 let previous=-1;
 function paint(amount){
  const frame=Math.round(amount*22);if(frame===previous)return;previous=frame;
  const {ordered,glass}=recover();
  for(let j=0;j<rows*cols;j++){
   const w=lerp(glass.frame[j],ordered.frame[j],frame/22),t=clamp(Math.sqrt(w/840));
   rgba[4*j]=7+245*ease(t,.39,.9);rgba[4*j+1]=24+215*ease(t,.14,.82);
   rgba[4*j+2]=57+149*ease(t,.02,.45)-166*ease(t,.51,1);rgba[4*j+3]=255;
  }
  tex.needsUpdate=true;
 }
 const crystal=bases(obj('CaSiO₃ network',22,P,null,active),N,T,V);
 crystal.scale.setScalar(7.2e-8);
 const atoms=[],bonds=[];
 const sphere=new TH.SphereGeometry(1,12,9);
 const materials=[0x25a1bf,0xe79a31,0xd4556a].map(color=>new TH.MeshStandardMaterial({color,roughness:.4,metalness:.17}));
 function atom(p,j){
  const m=new TH.Mesh(sphere,materials[j]);crystal.add(m);m.scale.setScalar([.156,.129,.089][j]);
  const q=atoms.length+1,off=[1,2,3].map(i=>.42*Math.sin(q*4.18*i));
  atoms.push({m,p,off,j});return m;
 }
 const central=atom([0,0,0],1);
 for(const i of sides)for(const j of sides)for(const k of sides)atom([i*.5,j*.5,k*.5],0);
 for(let j=0;j<3;j++)for(const k of sides){
  const p=[0,0,0];p[j]=.5*k;atom(p,2);
  const link=group('Si–O',endStages[24],mul(p,.5),p,crystal);
  rod(link,0,0,0,.015,.5,silver,'z');bonds.push(link);
 }
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
  if(x||y||z)atom([x,y,z],1);
  for(const j of [0,1,2]){
   const p=[x,y,z];
   if(p[j]===1){p[j]=1.5;atom(p,2);}
   if([x,y,z][j]===-1){p[j]=-1.5;atom(p,2);}
   if([x,y,z][j]===0&&(x||y||z))for(const k of sides){p[j]=k*.5;atom([...p],2);}
  }
 }
 for(const x of [-1.5,-.5,.5,1.5])for(const y of [-1.5,-.5,.5,1.5])for(const z of [-1.5,-.5,.5,1.5]){
  if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1)atom([x,y,z],0);
 }
 const labels=[
 ['SASE','SASE',at(15)],['FE','前端',at(38)],['Be','Be',at(39.5)],['M₁','M₁',a.p],['DCM','双晶单色器',at(60.1)],
 ['M₂b','M₂b',b.p],['Slit','狭缝',at(69.45)],['Gas monitor','气体监视器',at(75.3)],['Si','Si',at(85)],
 ['BL3','BL3',at(126)],['EH5','EH5',at(235)],['KB-V','KB-V',v.p],['KB-H','KB-H',h.p],
 ['HERMES','HERMES',P],['CaSiO₃','CaSiO₃',P],['532 nm','532 nm',P],['Ablator','烧蚀层',P],
 ['Shock','冲击波',P],['515 nm','515 nm',P],['VISAR','VISAR',P],['u','u',P],['Δt','Δt',P],
 ['Glass','无序态',P],['Order','有序相',P],['SiO₆','SiO₆',P],['7 fs','7 fs',P],['(211)','(211)',P],
 ['2θ','2θ',P],['XRD','XRD',S],['2θ','2θ',S],['φ','φ',S],['hkl','hkl',S],['a','a',S],
 ['ρ','ρ',S],['CaSiO₃','CaSiO₃',S],['Release','卸载',S]];
 labels.forEach(([e,z,p],j)=>mark(e,z,p,endStages[j],endStages[j]));
 const photons=dots(634,gold,.93),fan=dots(462,ice,.76),hot=dots(250,red,.95),laser=dots(368,green,.91),
  pin=dots(56,gold,1,18),monitor=dots(498,green,.96,14),rays=dots(615,violet,.96),peak=dots(131,red,.92,21);
 function transport({i,t,s,distance}){
  const r=clamp(distance*.0033,.00027,.142),lo=Math.max(4,s-distance*.48),hi=Math.min(C,s+distance*.47);
  pulse(photons,seq(lo,hi,263,at),r*.86);
  pulse(pin,series(i<=8?4:2,(q,j)=>at(lerp(lo,hi,frac(j*.31+t*1.62)))),r*2.78);
  if(i===1||i===6){
   const x=i===1?37.986:69.436;
   if(lo<x)pulse(hot,sides.flatMap(k=>seq(lo,x,113,u=>move(at(u),Z,k*(i===1?.012:.0054)))),r*.76);
  }
  if(i===3||i===5){
   const m=i===3?a:b;
   pulse(hot,seq(0,.44,117,u=>move(m.p,m.d,u)),.00084);
  }
  if(i===7){
   pulse(monitor,sides.flatMap(k=>seq(0,.047,87,(q,j)=>move(move(at(75.3),Z,k*q),Y,Math.sin(j*8.31)*q*.22))),r*.7);
  }
  if(i===8)pulse(hot,seq(Math.min(lo,84.80),84.834,76,q=>move(at(q),Y,.008)),r*.65);
  if(i>=11){
   const plane=i===11?V:H,m=i===11?v:h;
   pulse(fan,sides.flatMap(k=>seq(lo,hi,212,x=>move(at(x),plane,k*.0006*(1-ease(x,m.s,C))))),r*.49);
  }
 }
 function impact({i,t,distance,velocity,front:f,record,time,probe}){
  const r=distance*.00243;
  if(i===13||i===14){
   const l=.43*distance;
   pulse(photons,seq(-l,l,250,q=>move(P,D,q)),r);
   pulse(laser,seq(-l,0,215,q=>move(P,H,q)),r);
   pulse(monitor,seq(0,l,137,q=>move(P,N,q)),r);
   return;
  }
  if(i<=17){
   const x=i===15?lerp(-143,-35.5,t):-35.5;
   const lines=[];
   for(let j=-3;j<=3;j++)lines.push(...seq(-131,0,49,q=>layer(x+q,j*8-q,.6)));
   pulse(laser,lines,r);
   if(i>=16){
    const p=i===16?t:1;
    const cloud=series(173,(u,j)=>layer(-35.5-p*53*frac(u+.5*t),Math.sin(52*j)*(.5+u)*48,Math.cos(j*4.3)*12));
    pulse(hot,cloud,r*2.1);pulse(pin,seq(-61,61,50,y=>layer(f,y,6)),2*r);
   }
  }else if(i<=21){
   if(i!==21)pulse(monitor,sides.flatMap(k=>seq(8,i===18?130:28,175,x=>layer(x,k*3+2.2*Math.sin(TAU*(x/11-3*t+(k>0?phase(velocity,0):0))),2))),r*.92);
   if(i===19||i===20){
    const z=[[],[]],cursor=[];
    for(let j=0;j<=1;j++){
     const y=(j?1:-1)*32;
     // Each plate holds four complete fringe periods. The moving
     // stripe marks the exact acquisition column used for inversion.
     for(let k=0;k<=96;k++){
      const frame=streak[Math.round(k*2.5)];
      for(let h=0;h<4;h++)z[j].push(layer(33+k*.5,y+(h+frame.shifts[j]-2)*12,3));
     }
     const x=33+48*(time-traceStart)/(traceEnd-traceStart);
     cursor.push(...seq(-25,25,78,v=>layer(x,y+v,5)));
    }
    pulse(fan,z[0],.00000072);pulse(laser,z[1],.00000072);pulse(hot,cursor,.00000063);
    pulse(pin,sides.flatMap((q,j)=>series(4,(_,h)=>layer(33+48*(time-traceStart)/(traceEnd-traceStart),q*32+(h+record.shifts[j]-2)*12,6))),.00000141);
   }
   if(i===21){
    // 1 fs corresponds to 0.2998 µm. At D the X-ray intersects the
    // mineral centre at the chosen zero, independently of VISAR light.
    pulse(photons,series(198,(_,j)=>{
     const v=(j+.5)/198,dx=.299792458*7/2.35482*Math.sqrt(-2*Math.log(v))*Math.cos(TAU*.618034*j);
     return move(move(P,D,(probe.offset+dx)*1e-6),V,.38e-6*Math.sin(j*4.83));
    }),r*1.24);
    pulse(hot,seq(-12,12,74,q=>layer(7.7,q,3)),r*1.02);
   }
  }
 }
 function atomsAt({i,t,distance,crystal:w}){
  crystal.visible=true;
  const amount=i===22?0:i===23?t:1;
  const cell=i===24?ease(t,.04,.72):i===25?1:0;
  for(const {m,p,off}of atoms){
   const inside=p.every(x=>Math.abs(x)<=.5);
   const scale=[.156,.129,.089][materials.indexOf(m.material)]*(inside?1:1-cell);
   m.visible=scale>.005;m.scale.setScalar(scale);
   m.position.fromArray(move(p,off,1-amount));
  }
  for(const l of bonds)l.visible=amount>.86;
 }
 function diffract({i,s,t,distance}){
  const r=Math.min(.00072,distance*.00255),u=Math.max(0,s-C);
  if(i<=26){
   const m=i===25?(ease(t,.34,.85)-.5)*.72:.45;
   pulse(photons,seq(-.44,m,271,x=>move(P,D,x*distance)),r);
   pulse(pin,[move(P,D,m*distance)],r*3.2);
   if(i===26){
    const q=powder[3].q*rad/2,axis=add(mul(D,Math.cos(q)),mul(V,Math.sin(q))),normal=add(mul(V,Math.cos(q)),mul(D,-Math.sin(q)));
    const points=[];
    for(let j=-2;j<=2;j++)points.push(...seq(-.19,.19,89,z=>move(move(P,axis,z*distance),normal,j*.031*distance)));
    pulse(fan,points,r*.88);
    pulse(rays,seq(0,.37,161,x=>move(P,scatter(powder[3].q),x*distance)),r);
   }
  }else{
   const points=[],heads=[];
   const lo=Math.max(0,u-distance*.42),hi=Math.min(R,u+.40*distance);
   for(const q of [powder[0].q,powder[2].q,powder[3].q]){
    for(const phi of [-19,-10,0,10,19]){
     const target=hit(q,phi).p,point=x=>mix(P,target,x/R);
     points.push(...seq(lo,hi,39,point));heads.push(point(lerp(lo,hi,frac(t*1.75))));
    }
   }
   pulse(rays,points,r*.87);pulse(pin,heads,r*2.23);
  }
 }
 function display({i,t,q,order,crystal:c}){
  board.visible=true;paint(c);
  if(i===28||i>=34)return;
  const angle=i===30?powder[3].q:q;
  const points=seq(-39,39,129,p=>hit(angle,p)).filter(v=>Math.abs(v.x)<width/2&&Math.abs(v.y)<height/2);
  const cut=i===30?Math.max(1,Math.round(points.length*t)):points.length;
  pulse(peak,points.slice(0,cut).map(q=>q.p),.00099);
  pulse(pin,recover().peaks.map(p=>hit(p.q).p),.00176);
  if(i===32||i===33){
   const p=recover().peaks[order];
   pulse(fan,seq(-.084,.084,118,x=>panel(x,hit(p.q).y)),.00067);
  }
 }
 function update(stageId,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c] of cuts){
   const open=i>=a&&i<=b;m.material.opacity=open?c:1;m.material.transparent=open;m.material.depthWrite=!open;
  }
  body.visible=!s||s.distance>.002;
  board.visible=crystal.visible=false;
  stack.visible=!s||i<22||i<=26&&s.distance>.000008;
  shock.visible=front.visible=i===16||i===17;tracks.visible=i===19||i===20;
  if(!s)return;
  shock.position.x=s.front;
  front.scale.x=Math.max(.0001,(s.front+35.5)*10);front.position.x=(s.front-35.5)*.5;
  if(i<=12)transport(s);
  if(i>=13&&i<=21)impact(s);
  if(i>=22&&i<=25&&s.distance<=.000008)atomsAt(s);
  if(i===22&&s.distance>.000008)pulse(photons,seq(-.4*s.distance,.4*s.distance,123,x=>move(P,D,x)),s.distance*.003);
  if(i>=25&&i<=28)diffract(s);
  if(i>=28)display(s);
 }
 update('',0,null);
 return {active,body,update,stack,crystal,detector,board,shock,drive,streams,tex,optics,blocks,atoms};
}
