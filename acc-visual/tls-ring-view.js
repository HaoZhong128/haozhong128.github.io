import {TLS,tlsRing as ring,tlsMagnets,tlsRF,tlsKickers,tlsCorrectors,tlsMonitors,tlsStraights,tlsIDs,tlsPorts,offset,track,optics,bump,oscillation,photon,mottWorld,shifter,swlsPoles,sw6,wiggler,poleArray} from './tls-ring-orbit.js';
import {tlsStages,tlsState} from './tls-ring.js';
import {feedTR} from './tls-feed-orbit.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './tls-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,R,first}=TLS;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'tls-'+k;
export function buildTlsRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('TLS · storage ring',null),active=group('TLS · 3 GeV',null);
 const mount=(z,name,key)=>group(name,ch(key),ring.at(z),ring.dir(z),body);
 const dipoles=[],rfs=[],kickers=[],roofs=[],bpms=[],ids=[],ports=[];
 const cube=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({metalness:.36,roughness:.43});
 const paint=new T.Color(),part=new T.Object3D();
 function batch(g,list,geo=cube){
  const m=new T.InstancedMesh(geo,metal,list.length);
  list.forEach(([x,y,z,w,h,l,c,roll=0,heading=0],i)=>{
   part.position.set(x,y,z);part.scale.set(w,h,l);part.rotation.set(0,heading,roll,'YXZ');part.updateMatrix();
   m.setMatrixAt(i,part.matrix);m.setColorAt(i,paint.setHex(c));
  });
  g.add(m);return m;
 }
 function cap(m,s,r){roofs.push({m,s,r});return m;}


 // Group short sections into batches, keeping the upper halves removable.
 const blocks=new Map(),girders=[];
 function row(s,x,y,w,h,l,c,a=0){
  const j=Math.floor(s/2.36);
  if(!blocks.has(j))blocks.set(j,[[],[]]);
  const f=ring.frame(s),p=offset(s,-x,y);
  blocks.get(j)[y>0?1:0].push([p[0],p[1],p[2],w,h,l,c,a,Math.PI*.5-f.theta]);
 }
 function open(s){
  for(const p of tlsPorts){
   const delta=s-p.s;
   if(delta<0||delta>13.4)continue;
   const d=sub(ring.at(s),p.p),z=p.t[0]*d[2]-p.t[2]*d[0];
   if(Math.abs(z)<.264)return true;
  }
  return false;
 }
 for(const m of tlsMagnets){
  const {s,l,type,name}=m;
  if(type==='B'){
   dipoles.push(m);
   // Broad bending yoke on a shared base, with photon slot.
   const steps=18;
   for(let j=0;j<steps;j++){
    const x=m.a+(j+.5)*l/steps,w=l/steps;
    for(const k of sides){
     row(x,-.014,k*.078,.302,.092,w,m.s===TLS.B[1].s?0x714499:0x1e7492);
     row(x,-.017,k*.155,.352,.062,w,m.s===TLS.B[1].s?0xd57022:0xb86a39);
     row(x,-.154,k*.092,.104,.186,w,slate);
     row(x,.011,k*.218,.407,.064,w,navy);
     row(x,.184,k*.151,.053,.082,w,steel);
     if(m.s===TLS.B[1].s?j%5===1:j<2||j>=16)row(x,.012,k*.261,.318,.023,w,teal);
    }
   }
  }else{
   const clear=open(s),qa=type==='Q';
   function lens(n,z,l,c){
    const rad=qa?.078:.061;
    for(let j=0;j<n;j++){
     const a=(j+.5)*TAU/n,r=Math.cos(a),p=Math.sin(a);
     const part=(R,w,h,c)=>{
      if(clear&&Math.abs(R*p)<.011+(w*Math.abs(p)+h*Math.abs(r))/2)return;
      row(z,R*r,R*p,w,h,l,c,a);
     };
     part(rad,.031,.15/n,c);part(rad+.025,.019,.266/n,brass);part(rad+.052,.029,.526/n,slate);
    }
   }
   lens(type==='S'?6:4,s,l*.969,type==='S'?0xbb603a:m.k>0?teal:blue);
   if(type==='S'){
    for(const a of sides)row(s,0,a*.123,.113,.009,l*.434,brass);
   }
   for(const a of sides){
    const D=qa?.159:.137;
    row(s,0,D*a,D*2,.019,l*.987,navy);
    if(!clear)row(s,-D,.068*a,.022,.137,l*.981,steel);
    if(!clear)row(s,D,.068*a,.022,.137,l*.981,steel);
   }
  }
  const y=type==='B'?-.294:-.183;row(s,0,y,.303,.024,l*.92,slate);row(s,0,y-.135,.168,.245,l*.56,steel);row(s,0,y-.292,.314,.061,l*.7,navy);
 }
 for(const z of tlsMonitors){
  const r=.038;
  bpms.push(z);
  for(const a of sides){
   row(z,0,a*r,r*2,.018,.066,silver);
   for(const j of sides)row(z,j*.016,a*r*.775,.007,.012,.022,brass);
   row(z-.05,0,a*(r+.012),.111,.021,.021,teal);
  }
 }
 for(const z of tlsCorrectors){
  for(const k of sides){
   row(z,0,k*.056,.174,.027,.133,0x208184);
   row(z,0,k*.088,.198,.034,.145,slate);
   for(const w of sides)row(z,w*.054,k*.032,.039,.019,.112,brass);
  }
 }
 for(const [j,parts] of blocks){
  for(let k=0;k<2;k++){
   const list=parts[k];if(!list.length)continue;
   const m=batch(body,list);m.name='TLS · '+(j*2.36).toFixed(2);
   if(k)cap(m,(j+.5)*2.36,1.616);
  }
 }
 const pipe=kit.pipe(range(.10,C-.902,2942),.0215,steel,body);Object.assign(pipe.material,glass(.211));
 for(const d of tlsKickers){
  const g=mount(d.s,d.name,d.name==='K3'?'k3':d.name==='K4'?'k4':'bump');kickers.push(g);
  const tube=shell(g,.046,d.l,0xbdd3e1,.274);tube.scale.y=.613;
  for(const a of sides){
   const rows=[[0,a*.026,0,.084,.018,d.l,d.pol>0?teal:blue],[0,a*.052,0,.118,.018,d.l,brass]];
   for(let j=0;j<22;j++)rows.push([0,a*.084,d.l*((j+.5)/22-.5),.134,.029,d.l/23,j%2?slate:navy]);
   const m=batch(g,rows);if(a>0)cap(m,d.s,d.l*.5);
   flange(g,a*(d.l*.5+.006),.045,steel,.003);
  }
  post(g,.207,.181,.281,-.119);
 }
 // One single-cell CESR-B cavity and two beam-line higher mode loads.
 const waveguides=[];
 for(const z of tlsRF){
  const g=mount(z,'CESR-B · 499.654 MHz','bell');
  rfs.push(g);
  const bell=[[-.318,.097],[-.202,.097],[-.164,.099],[-.143,.117],[-.123,.161],[-.092,.208],[-.044,.242],[0,.247]];
  const metal=new T.MeshStandardMaterial({color:0x94adb8,roughness:.314,metalness:.578,side:T.DoubleSide});
  for(let half=0;half<2;half++){
   const profile=bell.concat(bell.slice(0,-1).reverse().map(([x,y])=>[-x,y]));
   const geo=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(y,x)),32,(half+.5)*Math.PI,Math.PI).rotateX(Math.PI/2);
   const m=new T.Mesh(geo,metal);g.add(m);if(!half)cap(m,z,.285);
  }
  const cryostat=shell(g,.31,1.047,teal,.133);
  const guide=group('Fundamental coupler',ch('feed'),[0,0,-.269],null,g);
  waveguides.push(guide);
  for(const a of sides){
   flange(g,.488*a,.312,navy,.02);
   flange(g,.311*a,.113,brass,.007);
   shell(group('HOM · ferrite',ch('hom'),[0,0,.623*a],null,g),.136,.181,steel,.392);
   for(let j=0;j<8;j++){
    const t=(j+.5)*TAU/8;
    const f=box(g,.113*Math.cos(t),.113*Math.sin(t),.623*a,.019,.076,.166,0x45536a);f.rotation.z=t;
    if(Math.sin(t)>0)cap(f,z+.623*a,.12);
   }
   box(guide,a*.097,.354,0,.025,.51,.158,teal);
   box(guide,0,.354,.078*a,.177,.51,.021,steel);
   rod(g,.214*a,.203,.154,.033,.241,brass);
  }
  box(guide,0,.614,0,.246,.041,.259,navy);
  post(g,.427,.329,.682,-.487);
 }
 const cold=[],movable=[];
 for(const d of tlsIDs){
  const key=({SWLS:'swls',U50:'undulator',EPU56:'epu',SW60:'sw60',W200:'w200',U90:'u90'})[d.name]||'iasw';
  const g=mount(d.s,d.name,key),n=2*d.n,slot=d.name==='SWLS'?.031:d.port===9?.014:.017;
  ids.push(g);
  if(d.type==='SC'){
   cold.push(g);const poles=poleArray(d),shield=shell(g,.176,d.l+.017,teal,.126);
   for(const a of sides){
    flange(g,a*(d.l/2-.005),.152,steel,.011);
    const rows=[];
    for(let j=0;j<n;j++){
     const pole=poles[j],z=pole.x,w=pole.l,eff=Math.abs(pole.b)/(d.name==='SWLS'?5:d.name==='SW60'?3.2:3.5);
     rows.push([0,a*(slot+.027*eff),z,.116,.054*eff,.904*w,pole.b*a>0?blue:red]);
     rows.push([0,a*.103,z,.143,.062,.845*w,brass],[0,a*.142,z,.175,.022,.978*w,slate]);
    }
    const q=batch(g,rows);if(a>0)cap(q,d.s,d.l*.5);
    const lid=box(g,0,a*.195,0,.324,.027,d.l,teal);if(a>0)cap(lid,d.s,.5*d.l);
   }
   post(g,.204,.224,d.l*.764,-.258);
   continue;
  }
  for(const a of sides){
   const bank=group(d.type+' · '+a,null,[0,0,0],null,g),rows=[];
   const l=d.l,r=slot;
   if(d.name==='U50')movable.push({bank,a});
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*l/n;
    rows.push([0,a*(r+.014),x,.065,.028,l/n*.948,((i%2)^(a<0?1:0))?0xd24648:0x286bbb]);
    if(['EPU','W'].includes(d.type)){
     for(const j of sides)rows.push([j*.052,a*(r+.016),x,.026,.032,l/n*.948,Math.floor(i/2)%2?0x28758b:0xb56345]);
    }
   }
   rows.push([0,a*.058,0,.142,.031,l,slate],[0,a*.089,0,.17,.024,l,teal]);
   const risers=Math.max(2,Math.round(d.l/1.87));
   for(let i=0;i<risers*4;i++)rows.push([0,a*.106,l*((i+.5)/(risers*4)-.5),.19,.016,.031,navy]);
   batch(bank,rows);if(a>0)cap(bank,d.s,l/2);
   const rail=box(g,0,a*.164,0,.413,.036,l,navy);if(a>0)cap(rail,d.s,l/2);
   for(let i=0;i<risers;i++){
    const z=d.l*((i+.5)/risers-.5);
    if(!open(d.s+z))rod(g,a*.19,0,z,.02,.41,steel);
    if(a===1)post(group('Gap support',null,[0,0,z],null,g),.218,.416,.244,-.281);
    for(const k of sides)box(g,a*.19,k*.191,z,.093,.066,.103,k>0?teal:navy);
   }
  }
 }
 for(const src of tlsPorts){
  const L=src.name==='U50'?10:6.79,end=add(src.p,mul(src.t,L));
  const beam=trace(active,[src.p,end],light,.818);
  if(src.name==='U50'){
   const tube=kit.pipe([photon(0),photon(10)],.007,steel,body);Object.assign(tube.material,glass(.182));
  }
  ports.push({beam,src,L});
 }

 const stored=channel(active,deep,332,.988,17),fresh=channel(active,orange,332,.985,18),train=channel(active,blue,1090,.91);
 const photons=channel(active,light,916,.955,14),pos=channel(active,teal,547,.936,14),neg=channel(active,violet,517,.947,14),aux=channel(active,red,459,.926,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];
 const guide=trace(active,range(0,C,3621),deep,.69);
 const track1=trace(active,range(0,C,2824,z=>track(z).p),orange,.819);
 const orbit=trace(active,range(-1.90,1.90,3161,z=>oscillation(z,632).p),deep,.842);
 const scatter=series(125,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000126,1.86);
 function bunch(s){
  const {i,loc,u,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.681,.000119,.135);
  const span=clamp(.031*d,.00063,(onID||s.sw?.x>=-.48) ? .00855 : .148);
  const n=ring.frame(loc).n;
  for(const k of inject?[0,1]:[0]){
   const a=scatter.map(([a,b,c])=>{
    const z=s.s+span*c;
    let p=ring.at(z);
    if(inject)p=s.settle||s.damp?offset(z,.001*(k?s.x:s.bumped)):k?z<0?feedTR.at(feedTR.C+z):track(z).p:track(z).stored;
    if(onID)p=oscillation(X+span*c,632,s.setting).p;
    if(s.sw)p=add(p,sub(wiggler(s.sw.x+span*c).p,ring.at(z)));
    if(s.ray&&X>1.9)p=ring.at(src+X+span*c);
    return [p[0]+r*a*n[0],p[1]+r*b*.369,p[2]+r*a*n[2]];
   });
   pulse(k?fresh:stored,a,w*.906);
  }
  if(s.ray)pulse(photons,range(X-.067,X+.02,42,x=>photon(x)),w*.847);
  if(s.pulses){
   const {values,head}=s,slot=C/TLS.h;
   const x=i===36?u*C:i>=37&&i<=39?(head+s.active-1)*slot:s.loc;
   const occupied=[],shot=[],level=[];
   for(let j=0;j<values.length;j++){
    const p=ring.at(x-j*slot),value=values[j];
    if(i===36){occupied.push(p);continue;}
    if(!value)continue;
    if(i>=37&&i<=39&&j>=head&&j<head+s.active)shot.push(p);
    else occupied.push(p);
    if(i===38||i===39){
     for(let j=2;j<=value;j+=3)level.push([p[0],.062*j,p[2]]);
    }
   }
   const close=clamp(d/42,.029,1);
   pulse(train,occupied,(i===36?.125:.244)*close);
   if(shot.length)pulse(fresh,shot,.286*close);
   if(level.length)pulse(train,occupied.concat(level),.225);
   if(i===31){
    const b=[];
    for(const {src,L} of ports)for(let h=0;h<22;h++)b.push(add(src.p,mul(src.t,L*frac(u*1.6+h*.019))));
    pulse(photons,b,.611);
   }
  }
 }
 function magnet(s){
  const {i,u,distance:d,loc}=s,w=width(d),a=[],b=[],p=[];
  if(i<=6){
   for(const k of tlsKickers)for(let j=0;j<41;j++){
    const x=k.s+(frac(j/41+k.pol*u*1.71)-.5)*k.l;
    (k.pol>0?a:b).push(offset(x,.01,.014));
   }
   if(i===3||i===4){
    // Compare the local bends to the straight bump through the same gap.
    for(let j=0;j<199;j++){
     const z=TLS.D-.241+j*.482/198,triplet=shifter(z-TLS.D);
     a.push(offset(z,.001*bump(z)));
     b.push(offset(z,.001*bump(z)+triplet.z));
    }
    // Only emit a tangent after the tracked bunch reaches that pole.
    for(const pole of swlsPoles){
     const z=TLS.D+pole.x,len=loc-z;if(len<0||len>.413)continue;
     const slope=shifter(pole.x).slope-.0173/1.485;
     const x=track(z).bump*.001;
     for(let j=0;j<72;j++){
      const dx=len*j/71;
      p.push(offset(z+dx,x+slope*dx));
     }
    }
   }
   if(i===6)for(let j=0;j<=331;j++){
    const q=lerp(-3.53,2.13,j/331);a.push(offset(q,bump(q)*.001));
   }
  }else if(s.sw&&s.sw.x>-.46&&s.sw.x<.47){
   const x=s.sw.x;
   for(let j=0;j<271;j++)a.push(wiggler(x+(j/270-.5)*Math.min(.9,.788*d)).p);
   for(let j=-25;j<=25;j++){
    const z=(j+.5)*sw6.period/4,travel=x-z;
    if(travel<0||travel>.164)continue;
    const q=wiggler(z);
    for(let k=0;k<52;k++){
     const dx=travel*k/51;
     p.push(offset(sw6.s+z+dx,(q.z+q.slope*dx)*sw6.scale));
    }
   }
  }else if(i===7){
   for(const k of sides)for(let j=0;j<48;j++)(k>0?a:b).push(offset(loc,k*.017,.021+j/48*(k>0?.029:.015)));
  }else if([8,9,10,13,15].includes(i)){
   for(let j=0;j<=141;j++){
    const t=j/141,z=loc+(t-.5)*.274;
    for(const k of sides){
     const r=.009+.001*Math.cos(TAU*u);
     const h=i===13||i===15?(i===13?-1:1)*79*(k*r)**2:(i===9?-1:1)*k*.009;
     (k>0?a:b).push(offset(z,.001*s.x+k*r+h*t*t));
    }
   }
  }else if([11,12,16,17].includes(i)){
   const q=ring.frame(loc);for(let j=0;j<168;j++){
    const t=j/167;
    p.push(add(q.p,mul(q.t,t*.507*d)));
    for(const k of sides){
     const h=ring.frame(loc+k*.325);
     (k>0?a:b).push(add(h.p,mul(h.t,t*.405*d)));
    }
   }
  }else if(i>0)for(let j=0;j<219;j++){
   const t=j/218,z=loc+(t-.5)*Math.min(d*.881,17),r=optics(z);
   for(const k of sides){a.push(offset(z,k*r.sx*3.7e-5));b.push(offset(z,0,k*r.sy*4.5e-4));}
   if([19,20,21,28,29,30].includes(i))for(const {src,L} of ports)if(Math.abs(src.s-loc)<5) p.push(add(src.p,mul(src.t,t*L*frac(u*.95+.04))));
  }
  pulse(pos,a,Math.min(.042,w*.776));pulse(neg,b,Math.min(.042,w*.771));pulse(photons,p,w*.755);
 }
 function rf(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[],p=[];
  for(let j=0;j<151;j++){
   const z=j/150,v=i===26?Math.sin(s.r):Math.sin(TAU*u);
   (v>0?a:b).push(offset(R+.237*(frac(z+u)-.5),.047*Math.sin(z*TAU*5),.042*Math.cos(z*TAU*5)));
   if(i===24)p.push(offset(R-.266,.046*Math.sin(z*TAU*3),.114+.485*frac(z-u)));
   if(i===27)for(const k of sides)p.push(offset(R+.623*k,.094*Math.cos(TAU*z),.094*Math.sin(TAU*z)));
  }
  pulse(pos,a,Math.min(.016,w*.74));pulse(neg,b,Math.min(.016,w*.714));pulse(photons,p,w*.78);
 }
 function undulator(s){
  const {i,X,u,distance:d}=s,w=width(d),a=[],b=[],p=[],c=[];
  const v=s.interference,n=Math.max(1,s.completed);
  const off=v?Math.sqrt(v.profile):1,carrier=v?v.phase:0;
  const angle=i===49?0:s.view;
  if(i===50){
   // Vertical gauge at the near edge of a pair of pole pieces.
   const half=.014-.00465*s.gap;
   for(let j=0;j<=44;j++)c.push(mottWorld([X,half*(j/22-1),.034]));
   for(const k of sides)for(let j=0;j<=22;j++)c.push(mottWorld([X+.00049*(j-11),half*k,.034]));
  }
  for(let j=0;j<208;j++){
   const t=j/207,x=X+(t-.5)*Math.min(.73*d,.587),o=oscillation(x,632,s.setting);
   if(x>=-1.90&&x<=1.90){
    a.push(o.p);b.push(mottWorld([x,o.b*.033,0]));
   }
   if(i===43||i===44){
    const q=oscillation(X,632),dx=.413*d*t;p.push(mottWorld([X+dx,0,q.z*632+dx*q.slope*632]));
   }else if(i>=45){
    const v=X+d*(t-.33)*.62,k=TAU*(4*t-u),amp=i<=48?n/38:1;
    p.push(photon(v));
    if(i<52&&i!==50){
     const scale=Math.min(.016,d*.043)*amp;
     const yellow=i===49?off:1;
     p.push(mottWorld([v,0,scale*yellow*Math.sin(k+(i===49?carrier:0))]));
     if(i<=48){
      // Draw the two opposite angular samples around a separate reference
      // plane so their changing amplitudes stay legible beside the orbit.
      const z=scale*off*Math.sin(k+carrier),a0=angle*(t-.12)*d*1420;
      for(const j of sides)c.push(mottWorld([v,d*.036,j*a0+z]));
     }
    }
   }
  }
  pulse(pos,a,w*.59);pulse(neg,b,w*.614);pulse(photons,p,w*.793);pulse(aux,c,w*.397);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {bank,a} of movable)bank.position.y=-a*.00465*(s?.gap||0);
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>8||Math.min(d,C-d)>r+Math.max(.119,s.distance*.825);
  }
  if(s?.i===50&&s.distance<.24)for(const {bank} of movable)bank.visible=true;
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s)return;
  const {i}=s;guide.visible=i<40||i>52;track1.visible=i<34;orbit.visible=i>=40&&i<=52&&i!==50;
  ports.forEach(({beam})=>beam.visible=i===31);
  bunch(s);
  if(i<=21||i>=28&&i<=30)magnet(s);
  if(i>=23&&i<=27)rf(s);
  if(i>=40)undulator(s);
 }
 const names=['28.7 mm','K3','−11.6 mrad','SWLS','5 T','K4','K1–K4','BPM','QD1','QF2','QD3','20°','B1','SD','η','SF','B2','B3','TBA','EPU56','IASW','U50','6 × 20 m','CESR-B','RF','Nb','φₛ','HOM','SW60','W200','U90','SR','ΔE','400 ns','K(t)','εₓ','200','25','+4','I(t)','09A2','U50','x(s)','θ','50 mm','E₁','1/N','N²','265 eV','ΔE','K','λ','09A','09A2'];
 tlsStages.forEach((id,i)=>{
  const v=tlsState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.004,.254),0]),id,id);
 });
 update('',0,null);return {update,body,active,movable,channels,dipoles,kickers,ids,rfs,bpms,ports,waveguides,cold};
}
