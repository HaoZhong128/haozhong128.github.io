import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,qScan,points,arrival,mainWave,gate,beta,driftOffset,kly,rfStorage,particleEnergy,twiss,opticsWidth} from './nt-feed.js';
import {gun,quads,chicane,feedLine,feedTR,rf,path,bends,length,beamEnergy,dispersion,achromats,localZ,ringLocal,transferQ,cells} from './nt-feed-orbit.js';
import {clamp,lerp,mix,unit,sub,add,mul,ease,TAU,rad} from './nt-time.js';
const {cos,sin,exp,sqrt,PI}=Math;
const {navy,steel,slate,silver,brass,orange,violet,teal,blue,cyan}=colors;
const copper=0xc67741,gold=0xf7b449,red=0xad3845,leaf=0x048269,sea=0x14599b,dark=0x133956,
 ceramic=0xf1eada,indigo=0x6855b9,phosphor=0x44dfae;
const line=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
const transverse=(R,t)=>[R*cos(t),R*sin(t)];
export function buildFeed(kit,root,mark=()=>{}){
 const H=tools(kit,root),{T,group,box,rod,shell,flange,channel,pulse,trace,glass}=H;
 const body=group('NanoTerasu · injector and BT',null),active=group('Injector · particles',null);
 const vec=p=>new T.Vector3(...p),quads3=[],lenses=[],mag=[],accelerators=[],monitors=[],sources=[],roofs=[];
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
  for(const [i,[x,y,z,l,h,d,c,a=0]]of items.entries()){
   temp.position.set(x,y,z);temp.scale.set(l,h,d);temp.rotation.set(a,0,0);temp.updateMatrix();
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
  const pts=line(a,b,Math.ceil((b-a)*7)+1,s=>p.at(s));
  const obj=kit.pipe(pts,r,silver,body);Object.assign(obj.material,glass(.2));
 }
 const gunHead=at('Y845 · cathode',feedLine,0);
 rod(gunHead,-.00105,0,0,.0051,.0021,0xe9925e,'x');
 rod(gunHead,-.0101,0,0,.008,.015,ceramic,'x');
 rod(gunHead,-.025,0,0,.011,.013,slate,'x');
 face(gunHead,-.0028,.0066,.00086,navy);
 const winding=series(108,u=>[-.00165,.00431*u*cos(26*u),.00431*u*sin(26*u)]);
 kit.pipe(winding,.00028,copper,gunHead);
 const grid=at('Transparent extraction grid',feedLine,gun.grid);
 face(grid,0,.00574,.00043,brass);
 const wires=[];
 for(const k of sides)for(let j=0;j<5;j++){
  const w=k*(j+.5)*.00116,L=2*sqrt(.00574**2-w*w);
  wires.push([0,w,0,.000071,.000071,L,steel],[0,0,w,.000067,L,.000067,slate]);
 }
 bank(grid,wires);cover(grid,.0136,.026);
 const gap=at('50 kV · anode',feedLine,gun.anode);
 disk(gap,0,.009,.0138,whole,steel);face(gap,-.005,.0109,.0022,copper);
 for(const j of sides)rod(gap,-.019,j*.016,0,.0024,.054,ceramic,'x');
 cover(gap,.022,.088);
 function cavity(name,s,L,R){
  const g=at(name,feedLine,s),parts=[];
  for(const k of sides){
   parts.push([k*L*.406,0,0,L*.147,R,R,copper],[k*L*.26,0,0,L*.12,R*.61,R*.61,brass],
    [k*L*.182,0,0,L*.049,R*.39,R*.39,steel]);
   face(g,k*L*.37,R,.022*R,slate);
  }
  bank(g,parts,cut);disk(g,0,L*.95,R,half,copper);cover(g,R*1.026,L);
  rod(g,0,R*1.21,0,R*.088,R*.51,navy);
  box(g,0,R*1.48,0,L*.29,R*.13,R*.31,teal);
  plinth(g,L*.81,R*1.65,R*1.23);return g;
 }
 cavity('238 MHz RF gun',gun.gunRF,.401,.218);cavity('476 MHz SHB',gun.shb,.202,.131);
 pipe(feedLine,.486,gun.sband,.017);
 for(const s of gun.lenses){
  const g=at('Independent lens',feedLine,s);lenses.push(g);
  disk(g,0,.133,.056,cut,navy);cover(g,.057,.13);
  bank(g,series(9,(t,i)=>[.102*(t-.5),0,0,.009,.039,.039,i%2?brass:copper]),cut);
  for(const j of sides)face(g,.061*j,.042,.0034,steel);
  plinth(g,.113,.141,.078);
 }
 const collim=at('Aperture after SHB',feedLine,gun.collimator);
 for(const k of sides){
  box(collim,0,k*.016,0,.064,.023,.052,copper);
  rod(collim,0,k*.041,0,.008,.029,steel);
  box(collim,0,k*.066,0,.034,.021,.038,teal);
 }
 for(const j of sides)box(collim,0,0,j*.015,.057,.009,.020,brass);
 const short=at('S-band · bunching and acceleration',feedLine,(gun.final+gun.sband)/2);
 const sCells=57;
 function tubeGeometry(cutAngle){
  const p=[[.011,-.5],[.041,-.5],[.045,-.365],[.045,.365],[.041,.5],[.011,.5],
   [.011,.373],[.035,.353],[.035,-.35],[.011,-.381],[.011,-.5]];
  return new T.LatheGeometry(p.map(v=>new T.Vector2(...v)),18,cutAngle?PI/2:0,cutAngle?PI:TAU).rotateZ(-PI/2);
 }
 const partial=tubeGeometry(true),closed=wallShape(.011,.045,TAU,14);
 bank(short,series(sCells,(u,i)=>[-1+(i+.5)*2/sCells,0,0,1.973/sCells,1.54,1.54,i<7?brass:i%2?copper:0xda9756]),partial);
 for(const j of sides)box(short,.944*j,.067,0,.085,.082,.069,steel);
 cover(short,.075,2.001);plinth(short,.56,.209,.114);
 const sectors=(p,b,small=false)=>{
  const {s,name,L,angle}=b,vert=name.startsWith('VB'),dc=name.startsWith('DC');
  const g=at(name,p,s);mag.push(g);
  const n=dc?3:small?5:Math.ceil(L/.28);
  const gap=dc?.011:small?.022:.046,w=dc?.026:small?.072:.128;
  for(let j=0;j<n;j++){
   const z=s+L*((j+.5)/n-.5),m=at(name+' · pole',p,z);
   if(vert)m.rotateX(PI/2);
   const h=dc?.026:small?.045:.069,items=[];
   for(const sign of sides){
    items.push([0,sign*(gap+h*.5),0,L/n*.971,h,w*1.83,dc?indigo:angle>=0?sea:teal],
     [0,sign*(gap+h*.18),0,L/n*.984,h*.35,w*1.32,steel],
     [0,sign*(gap+h*.46),w*.83,L/n*.994,h*.45,w*.19,brass]);
   }
   items.push([0,0,-w,L/n*.994,2*(gap+h),.26*w,navy]);
   bank(m,items);
  }
  if(!dc)plinth(g,Math.min(L*.63,.78),w*2.1,small?.12:.174);
 };
 for(const m of chicane)sectors(feedLine,m,true);
 function quad(p,s,L,r,index){
  const g=at('Q'+(index+1),p,s);quads3.push(g);
  const items=[];
  for(let j=0;j<4;j++){
   const a=.5*PI*j;
   const row=(d,h,w,l,c)=>items.push([0,cos(a)*d*r,sin(a)*d*r,L*l,h*r,w*r,c,a]);
   row(.89,.21,1.81,1,slate);row(.537,.50,.299,.88,j%2?red:sea);
   row(.622,.272,.604,.71,copper);row(.315,.149,.390,.96,j%2?0xdb6750:blue);
  }
  bank(g,items);
  if(s>10||p===feedTR)plinth(g,L*.92,r*2.21,r*1.18);
  return g;
 }
 quads.forEach((s,j)=>quad(feedLine,s,j<8?.146:.183,j<8?.074:.094,j));
 transferQ.forEach((s,j)=>quad(feedTR,s,.319,s>76?.137:.151,j));
 const screen=at('Ce:YAG · movable screen',feedLine,qScan.at);
 const target=rod(screen,0,0,0,.023,.000094,phosphor,'x',glass(.57));
 face(screen,0,.025,.002,navy);box(screen,0,.03,0,.008,.011,.016,slate);
 rod(screen,0,.06,0,.004,.056,steel);
 const ccd=at('Profile CCD',feedLine,qScan.at);
 rod(ccd,0,0,-.057,.017,.059,slate,'z');
 box(ccd,0,0,-.11,.068,.064,.057,navy);
 face(ccd,-.056,.035,.004,steel);
 pipe(feedLine,gun.final,rf[0].a,.014);
 // Microwave power comes from a different vacuum tube. 20 independent
 // sources, each feeding the two input couplers of one accelerating unit.
 for(let j=0;j<rf.length;j+=2){
  const m=rf[j],v=rf[j+1],g=at('C-band unit '+m.unit,feedLine,m.a);sources.push(g);
  const x=-.243,z=-.355,L=v.a-m.a;
  const hardware=[];
  for(let n=0;n<6;n++)rod(g,x,.155+n*.075,z,.055,.047,n===5?teal:copper);
  rod(g,x,.347,z,.022,.508,slate);
  rod(g,x,.067,z,.079,.102,navy);rod(g,x,.633,z,.072,.133,steel);
  for(const k of sides){
   rod(g,.347,.459,z+.084*k,.069,.363,copper,'x');
   rod(g,.347,.459,z+.084*k,.071,.027,slate,'x');
   for(const e of sides)rod(g,.347+e*.173,.459,z+.084*k,.084,.013,brass,'x');
  }
  hardware.push([x,.526,z+.100,.085,.066,.204,steel],[.166,.526,z+.206,.905,.064,.067,navy],
   [.593,.46,z,.082,.098,.489,slate],[.102,.459,z,.073,.114,.325,teal],
   [.103,.497,z+.152,.062,.092,.096,slate],[.604,.34,-.178,.082,.219,.081,steel],
   [L*.5,.211,-.147,L+.067,.074,.072,sea],[.60,.235,-.156,.08,.068,.095,brass],
   [.26,-.096,z,1.04,.047,.54,navy],[.159,.165,z-.194,.078,.531,.068,slate]);
  for(const a of [0,L]){
   hardware.push([a+.021,.207,-.057,.079,.066,.144,steel],[a+.021,.124,0,.072,.13,.065,brass]);
  }
  bank(g,hardware);
 }
 for(const m of rf){
  const g=at(m.name,feedLine,m.s),pitch=1.994/cells;
  const list=series(cells,(u,j)=>[-.997+pitch*(j+.5),0,0,pitch*.978,1,1,
   j===0||j===cells-1?teal:j%2?copper:0xd18a47]);
  const mesh=bank(g,list,m.i===0?partial:closed);
  accelerators.push(mesh);
  for(const j of sides)face(g,.962*j,.05,.0043,steel);
  for(const j of sides)box(g,.79*j,-.083,0,.113,.072,.124,slate);
  box(g,0,-.146,0,1.88,.046,.144,navy);
  if(m.i===0)cover(g,.052,1.995);
  pipe(feedLine,m.b,rf[m.i+1]?.a??length,.013);
 }
 pipe(feedTR,0,77.67,.022);pipe(feedTR,77.67,79.5,.008);
 for(const m of bends.slice(0,-1))sectors(feedTR,m);
 // Devices occupy schematic drifts; screens and current monitors stay open.
 function bpm(s,j,r=.044,L=.092){
  const g=at(j===8?'BPM-INJ01':'BPM '+(j+1),feedTR,s);monitors.push(g);
  cover(g,r*.67,L);disk(g,0,L*.66,r*.91,thin,steel);
  const items=[];
  for(let k=0;k<4;k++){
   const a=k*PI/2;
   items.push([0,cos(a)*r*.70,sin(a)*r*.70,L*.41,.33*r,.42*r,brass,a],
    [0,cos(a)*r,sin(a)*r,L*.17,.43*r,.214*r,teal,a]);
  }
  bank(g,items);
 }
 [3.32,8.43,16.01,26.95,35.03,44.58,52.86,74.291].forEach((s,j)=>bpm(s,j));
 bpm(79.29,8,.016,.11);
 for(const s of [2.09,29.2,57.9]){
  const g=at('Current transformer',feedTR,s);
  face(g,0,.053,.014,teal);face(g,.021,.042,.008,steel);
 }
 for(const s of [4.52,24.386,38.828,76.635]){
  const g=at('Retracted screen',feedTR,s);
  rod(g,0,.089,0,.033,.0015,phosphor,'x');rod(g,0,.162,0,.009,.084,steel);
  box(g,0,.213,0,.052,.071,.058,navy);
 }
 const correctors=[1.721,3.027,6.94,25.862,32.847,35.562,49.526,55.123,59.62,63.311,75.372];
 for(const s of correctors){
  const g=at('XY corrector',feedTR,s);
  for(const j of sides){
   box(g,0,j*.055,0,.141,.035,.136,copper);box(g,0,0,j*.055,.136,.071,.031,teal);
  }
 }
 const shield=at('Shield wall and floor step',feedTR,32.41);
 for(const j of sides)box(shield,0,0,j*.684,.26,1.206,1.079,steel,glass(.27));
 for(const j of sides)box(shield,0,j*.37,0,.26,.464,.29,steel,glass(.27));
 box(shield,-1.25,-.828,0,2.5,.056,1.95,slate);box(shield,1.25,-.628,0,2.5,.056,1.95,slate);
 // High-field region is on the inner side of the C04 orbit. The 0.5 mm
 // partition runs parallel to the displaced circulating trajectory.
 const septum=at('Pulsed septum',feedTR,80);
 const blade=box(septum,-.25,0,.00125,.50,.021,.00050,brass);
 for(const j of sides){
  box(septum,-.25,j*.017,-.017,.499,.012,.037,indigo);
  box(septum,-.25,j*.0102,-.014,.499,.0015,.028,steel);
  box(septum,-.25,j*.013,-.037,.499,.013,.009,copper);
  rod(septum,-.25,j*.01,.015,.0033,.499,slate,'x');
 }
 box(septum,-.25,0,-.043,.499,.048,.013,navy);
 const streams=[],curves=[];
 function beam(n,c,a=.9,order=12){
  const b=channel(active,c,n,a,order);streams.push(b);return b;
 }
 const stream=beam(426,0x1363bb,.95,15),fast=beam(446,0xef7822,.92,14),slow=beam(560,0x00887e,.89,14);
 const picked=beam(3,0xff9e2a,1,18),positive=beam(600,0xf49921,.91),negative=beam(600,0x7359d2,.9);
 const carrier=beam(430,0x0295ac,.72),read=beam(500,0x1387c4,.82,16),pile=beam(250,phosphor,.91);
 const visible=(list,c,a)=>{const l=trace(active,list,c,a);curves.push(l);return l;};
 const lineOrbit=visible(line(0,length,1126,feedLine.at),steel,.49),btAxis=visible(line(0,80,962,feedTR.at),steel,.55);
 const bump=visible(line(-1.03,.5,43,z=>ringLocal(z,-.0075)),teal,.87);
 const ringRef=visible(line(-2.07,.5,61,z=>ringLocal(z)),navy,.37);
 const spectra=[];
 for(const a of achromats)for(const j of sides){
  const branch=visible(line(a.a,a.b,161,x=>feedTR.local(x,dispersion(x)[0]*j*.055)),j<0?teal:0xc46b17,.74);
  spectra.push({a,branch});
 }
 const radius=(D,t=.0052,max=.04)=>clamp(D*t,.000045,max);
 const pathPoint=(x,y=0,z=0)=>feedLine.local(x,z,y);
 function source(s){
  const {i,f,t,s:x,distance:D}=s;
  const h=[],a=[],b=[],wave=[],other=[];
  const L=i<3?.00022:.00114;
  if(i<3){
   for(let j=0;j<141;j++){
    const r=.00436*sqrt(j/141),u=j*2.399964;
    const w=frac(f*2+j/141);
    const pos=i===0?clamp(t*2-j/141)*gun.grid*.82:
      i===1?(.18+w*.82)*gun.grid*(.7+.75*gate(s.gatePhase)):clamp(x-.009+w*.011,0,gun.anode+.003);
    if(i!==0||s.emitted>j/141)a.push(pathPoint(pos,r*sin(u),r*cos(u)));
   }
   for(let j=0;j<55;j++){
    const u=j/54,t0=TAU*3.1*u+f*TAU;
    h.push(pathPoint(-.0012,.0035*u*cos(t0),.0035*u*sin(t0)));
   }
   if(i===2)for(const r of [-.006,.006])for(let k=0;k<22;k++)wave.push(pathPoint(.038-.032*frac(f*2+k/22),r,0));
   pulse(stream,a,Math.max(.000138,D*.002));pulse(fast,h,L);pulse(positive,wave,D*.0028);return;
  }
  const p=clamp((x-.36)/.24),r0=.0036+.00174*cos((x-.38)*15)*p;
  const spread=i<5?ease(x,.04,.375):1;
  for(let j=0;j<189;j++){
   const dt=(j-94)/94*150,r=(x<gun.capture?r0:.0028)*sqrt(frac(j*.62451)),phi=j*2.39996;
   const rpos=x+spread*driftOffset(x,dt);
   const pt=pathPoint(rpos,r*sin(phi),r*cos(phi));
   if(j<63)a.push(pt);else if(j>125)b.push(pt);else h.push(pt);
  }
  if(i<=4||i===6||i===7||i===10||i===11){
   const mid=i<=4?gun.gunRF:i<=7?gun.shb:x,span=i<=4?.13:.057;
   for(let k=0;k<6;k++)for(let m=0;m<12;m++){
    const shift=span*(2*frac(t*1.65+m/12+k*.026)-1),v=TAU*k/6;
    const j=i<=4||i>=10||sin(TAU*shift/(2*span)+TAU*f)>0;
    (j?wave:other).push(pathPoint(mid+shift,.016*sin(v),.016*cos(v)));
   }
  }
  if(i===5||i===8)for(const m of gun.lenses)for(let j=0;j<38;j++){
   const a=frac(j/38+f*1.8);
   other.push(pathPoint(m+.061*sin(a*TAU),.046+.022*cos(a*TAU)));
  }
  if(i===9)for(const j of sides)for(let n=0;n<32;n++){
   const u=frac(n/32+f*2.1);
   wave.push(pathPoint(gun.collimator-.1+.068*u,j*(.002+.0055*u)));
  }
  const r=clamp(D*.0034,.00052,.0021);
  pulse(slow,a,r);pulse(fast,b,r);pulse(stream,h,r);
  pulse(positive,wave,r*1.16);pulse(negative,other,r);
 }
 function scan(s){
  const {i,f,t,k}=s,a=[],b=[],d=[],w=[];
  const q=qScan.a,L=qScan.L,x=s.s;
  // Each inserted-screen exposure is a fresh diagnostic pulse.
  for(let j=0;j<324;j++){
   const r=sqrt(-2*Math.log((j+.5)/324)),z=r*sin(j*2.399963),y=r*cos(j*2.399963);
   const v=clamp((x-q)/L),u=i===14?v:1;
   const spread=.0074*s.width;
   if(i===14||i===15||i===16){
    const y0=y*(.003+.0026*u),z0=z*lerp(.004,spread,u);
    a.push(pathPoint(q+u*L-.001,y0,z0));
    if(j%8===0&&u>.97)b.push(pathPoint(q+L-.002,y0,z0));
   }
   if(i===13||i===17){
    const p=i===17?lerp(qScan.at-.033,x,ease(f,.26,.48)):x;
    d.push(pathPoint(p-.013*sin(j*4.21),y*.0024,z*.0026));
   }
  }
  if(i>=14&&i<=16)for(const j of sides)for(let n=0;n<47;n++){
   const a=frac(n/47+f*1.1);
   w.push(pathPoint(q+L*a,0,j*.009*(1-a*k*L)));
  }
  pulse(read,a,.000365);pulse(pile,b,.00046);pulse(stream,d,.00083);pulse(positive,w,.00053);
 }
 function magnet(s){
  const {s:v,tr,distance:D,f,i}=s,bt=i>=38;
  const h=[],l=[],front=[],aux=[];
  const space=clamp(.27*D,.023,3.2),start=Math.max(0,v-space);
  const fan=bt&&tr>=9&&tr<=74;
  for(let k=0;k<119;k++){
   const t=k/118,x=lerp(start,v,t),d=i<21?-feedLine.at(x)[2]*.083:fan?dispersion(x-length)[0]*.055:0;
   if(i<21||fan){
    l.push(path.local(x,-d,0));h.push(path.local(x,d,0));
   }
   front.push(path.at(x));
  }
  const close=tr>=77.5;
  const r=radius(D,.0041,close?.0014:.031);
  pulse(stream,front,r*.79);pulse(fast,h,r*.73);pulse(slow,l,r*.73);
  pulse(picked,[s.point],radius(D,.008,close?.00154:.052));
  if(bt){
   for(const {a,branch}of spectra)branch.visible=tr>=a.a-.55&&tr<a.b+.16;
   if(i===43){
    for(const side of sides)for(let j=0;j<24;j++){
     const t=frac(j/24+f);
     aux.push(add(feedTR.at(40.53),[side*.056,.60*t,side*.045]));
    }
   }
   if(i===45||i===46||i===47){
    for(let j=0;j<66;j++){
     const t=frac(f+j/66),p=feedTR.at(lerp(53.35,62.87,t));
     aux.push([p[0],-.6,p[2]]);
    }
   }
   if(i>=50){
    ringRef.visible=true;bump.visible=i>=51;
    const h0=clamp(tr-79.5,-.93,.5);
    if(i>=51)for(let k=0;k<94;k++){
     const u=frac(f*1.8+k/94);
     aux.push(ringLocal(h0-.135*(1-u),-.0075,0));
    }
    if(i>=53){
     const field=[];
     for(let k=0;k<15;k++)for(let j=0;j<9;j++){
      const h=.494*(k/14-.5)-.25;
      field.push(add(feedTR.at(80),feedTR.axis(80,[h,.014*(frac(f+j/9)-.5),-.012])));
     }
     pulse(negative,field,.00069);
    }
    if(i===52){
     const rows=[];
     for(let n=0;n<4;n++)for(let j=0;j<12;j++){
      const u=frac(f*3+j/12),r=.011+.006*u,q=n*PI/2;
      rows.push(feedTR.local(79.29,r*sin(q),r*cos(q)));
     }
     pulse(positive,rows,.00052);
    }
   }
   pulse(carrier,aux,i>=51?.00088:r*.65);
  }
 }
 function power(s){
  const {i,f,q,distance:D}=s,a=[],b=[],w=[],e=[];
  const origin=rf[0].a,K=-.243,z=-.355;
  const local=(x,y,z)=>pathPoint(origin+x,y,z);
  if(i===22){
   for(let j=0;j<167;j++){
    const t=frac(f*1.7+j/167),y=.145+.421*(t-.019*t*sin(TAU*7*t)),r=.0075*sin(j*2.4);
    a.push(local(K,y,z+r));
   }
   for(let j=0;j<41;j++)w.push(local(K,.527,z+.203*frac(f+j/41)));
  }
  if(i>=23&&i<=25){
   for(const j of sides)for(let k=0;k<171;k++){
    const t=k/170,r=.057*cos(PI*2*t),phi=k*TAU/17+f*TAU*3;
    if(frac(k*.614)<s.fill*(1-.91*s.turn))a.push(local(.187+.322*t,.459+r*sin(phi),z+j*.084+r*cos(phi)));
    if(k<70){
     const u=frac(f*2+k/70);
     (i===24&&s.turn>0?b:w).push(local(.132+.459*u,.456+.053*sin(TAU*u),z+j*.084));
    }
   }
   for(let j=0;j<120;j++)e.push(local(.6,.46-.25*frac(j/120+f),z+.166));
  }
  if(i>=25){
   for(const m of rf.slice(0,2)){
    const pts=[[.60,.211,-.147],[m.a-origin+.022,.211,-.147],[m.a-origin+.022,.211,0],[m.a-origin+.022,.056,0]];
    for(let k=0;k<3;k++)for(let j=0;j<41;j++){
     const p=frac(f*2+j/41);
     w.push(local(...mix(pts[k],pts[k+1],p)));
    }
   }
  }
  pulse(stream,a,radius(D,.0048,.004));pulse(negative,b,.0021);
  pulse(positive,w,radius(D,.004,.0048));pulse(carrier,e,.00256);
  pulse(picked,[s.focus],radius(D,.0052,.005));
 }
 function linac(s){
  const {s:x,i,distance:D,f}=s;
  const a=[],b=[],bunch=[],rows=[],cloud=[],cold=[];
  const span=clamp(D*.34,.05,5.25),lo=Math.max(0,x-span),hi=Math.min(length,x+span*.21);
  if(i===12||i===26||i===27||i===28){
   const a0=i===12?gun.sband:rf[0].a,b0=i===12?gun.final:rf[0].b;
   const range=Math.min(hi,b0)-Math.max(lo,a0);
   if(range>0)for(let j=0;j<90;j++){
    const d=Math.max(lo,a0)+range*j/89;
    const E=mainWave((d-x)*(i===12?.5:1));
    for(let k=0;k<4;k++){
     const z=TAU*k/4,r=.012+.006*Math.abs(E);
     (E>0?a:b).push(pathPoint(d,r*cos(z),r*sin(z)));
    }
   }
   pulse(positive,a,.00097);pulse(negative,b,.00094);
  }
  if(i>=30&&i<37){
   const start=clamp(x-D*.62,4.913,length),stop=Math.min(length,x+D*.54);
   for(let j=0;j<216;j++){
    const z=lerp(start,stop,frac(j/216+f*.33)),h=twiss(z);
    for(const k of sides){
     cloud.push(pathPoint(z,0,k*.062*sqrt(h[0])));
     cold.push(pathPoint(z,k*.062*sqrt(h[1]),0));
    }
   }
   pulse(carrier,cloud,clamp(D*.0021,.00045,.037));pulse(fast,cold,clamp(D*.0022,.00046,.037));
  }
  if(i===37)for(let j=0;j<112;j++){
   const u=(j-56)/56,rad=.016*sqrt(-2*Math.log(.025+.974*(j+.5)/112));
   rows.push(pathPoint(x+.053*u,rad*cos(j*2.4),rad*sin(j*2.4)));
  }
  const w=clamp(D*.0021,.00042,.020);
  for(let j=0;j<102;j++){
   const a=TAU*.617*j,r=w*sqrt(j/102);
   bunch.push(pathPoint(x-4*w*cos(j*5.87),r*sin(a),r*cos(a)));
  }
  pulse(stream,bunch,w*.71);pulse(read,rows,.0027);
  pulse(picked,[s.point],radius(D,.0071));
  pulse(slow,line(lo,x,98,feedLine.at),radius(D,.0027));
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const l of curves)l.visible=false;
  for(const b of streams){b.visible=false;b.count=0;}
  // Cut away the adjacent quadrupole during the turn onto the screen.
  quads3[2].visible=!(s&&(s.i===14&&s.q>.83||s.i===17&&s.q<.17));
  screen.position.y=-.6+.081*(1-(s?.screenIn||0));
  if(!s)return;
  stream.material.color.setHex(s.i>=49?0xe55715:0x1363bb);
  carrier.material.color.setHex(s.i>=51?0x064eaa:0x0295ac);
  lineOrbit.visible=s.i>=12&&s.i<=38;btAxis.visible=s.i>=37;
  if(s.i<12)source(s);
  else if(s.i>=13&&s.i<=17)scan(s);
  else if(s.i>=18&&s.i<=21||s.i>=38)magnet(s);
  else if(s.i>=22&&s.i<=26)power(s);
  else linac(s);
 }
 const tags=[
  ['Y845'],['Grid','栅极'],['50 kV'],['238 MHz'],['500 keV'],['ML × 6'],['SHB · 476 MHz'],['ΔE(t)'],['Δt'],['Aperture','限束孔'],['S-band','S 波段'],['10 ps'],['40 MeV'],
  ['Q · 01'],['Ce:YAG'],['11 shots','11 次取样'],['ε, α, β'],['Retract','移开屏'],
  ['B1'],['B2 → B3'],['B4'],['Q × 4'],
  ['50 MW'],['SLED'],['Δφ = π'],['1 → 2'],['5.712 GHz'],['2π / 3'],['1.994 m'],['CB1-1'],
  ['CB1'],['CB2'],['CB3'],['FODO'],['CB4'],['CB5'],['CB6'],['2.998 GeV'],
  ['BT · Q'],['B1 · 10.5°'],['D(s)'],['BT1 · 42°'],['0.8 → 0.6 m'],['−0.6 m'],['BT2 · −30°'],
  ['VB1'],['Δy = 0.6 m'],['VB2'],['BT3 · 19.7°'],['Q34'],['DC1'],['DC2'],['BPM-INJ01'],['70 mrad'],['−11.5 mm']
 ];
 for(const [j,[en,zh]]of tags.entries()){
  const id=feedStages[j],s=feedState(id,1);
  const off=s.distance*(s.direction[1]>.84?.14:0);
  const anchor=add(s.focus,path.axis(s.s,[0,s.distance*.164,off]));
  mark(en,zh||en,anchor,id,id);
 }
 update('',0,null);
 return {body,active,update,quads:quads3,lenses,bends:mag,accelerators,monitors,sources,screen,blade,septum};
}
