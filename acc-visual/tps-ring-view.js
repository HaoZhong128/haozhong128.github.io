import {TPS,tpsRing as ring,tpsMagnets,tpsRF,tpsKickers,tpsCorrectors,tpsMonitors,tpsStraights,tpsIDs,tpsPorts,offset,track,optics,bump,oscillation,photon,powderWorld,periodSum} from './tps-ring-orbit.js';
import {tpsStages,tpsState} from './tps-ring.js';
import {feedTR} from './tps-feed-orbit.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './tps-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,R,first}=TPS;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'tps-'+k;
export function buildTpsRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('TPS · storage ring',null),active=group('TPS · 3 GeV',null);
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
  for(const p of tpsPorts){
   const delta=s-p.s;
   if(delta<0||delta>13.4)continue;
   const d=sub(ring.at(s),p.p),z=p.t[0]*d[2]-p.t[2]*d[0];
   if(Math.abs(z)<.264)return true;
  }
  return false;
 }
 for(const m of tpsMagnets){
  const {s,l,type,name}=m;
  if(type==='B'){
   dipoles.push(m);
   // Broad bending yoke on a shared base, with photon slot.
   const steps=12;
   for(let j=0;j<steps;j++){
    const x=m.a+(j+.5)*l/steps,w=l/steps;
    for(const k of sides){
     row(x,-.014,k*.078,.302,.092,w,m.s===first?0x714499:0x1e7492);
     row(x,-.017,k*.155,.352,.062,w,m.s===first?0xd57022:0xb86a39);
     row(x,-.154,k*.092,.104,.186,w,slate);
     row(x,.011,k*.218,.407,.064,w,navy);
     row(x,.184,k*.151,.053,.082,w,steel);
     if(m.s===first?j%5===1:j<2||j>=10)row(x,.012,k*.261,.318,.023,w,teal);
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
 for(const z of tpsMonitors){
  const r=.038;
  bpms.push(z);
  for(const a of sides){
   row(z,0,a*r,r*2,.018,.066,silver);
   for(const j of sides)row(z,j*.016,a*r*.775,.007,.012,.022,brass);
   row(z-.05,0,a*(r+.012),.111,.021,.021,teal);
  }
 }
 for(const z of tpsCorrectors){
  for(const k of sides){
   row(z,0,k*.056,.174,.027,.133,0x208184);
   row(z,0,k*.088,.198,.034,.145,slate);
   for(const w of sides)row(z,w*.054,k*.032,.039,.019,.112,brass);
  }
 }
 for(const [j,parts] of blocks){
  for(let k=0;k<2;k++){
   const list=parts[k];if(!list.length)continue;
   const m=batch(body,list);m.name='TPS · '+(j*2.36).toFixed(2);
   if(k)cap(m,(j+.5)*2.36,1.616);
  }
 }
 const pipe=kit.pipe(range(.10,C-1.71,7862),.0215,steel,body);Object.assign(pipe.material,glass(.211));
 for(const d of tpsKickers){
  const g=mount(d.s,d.name,d.name==='K3'?'k3':d.name==='K4'?'k4':'bump');kickers.push(g);
  const tube=shell(g,.046,d.l,0xbdd3e1,.274);tube.scale.y=.613;
  for(const a of sides){
   const rows=[[0,a*.026,0,.084,.018,d.l,d.pol>0?teal:blue],[0,a*.052,0,.118,.018,d.l,brass]];
   for(let j=0;j<22;j++)rows.push([0,a*.084,d.l*((j+.5)/22-.5),.134,.029,d.l/23,j%2?slate:navy]);
   const m=batch(g,rows);if(a>0)cap(m,d.s,d.l*.5);
   flange(g,a*(d.l*.5+.006),.045,steel,.003);
  }
  post(g,.191,.194,.452,-.131);
 }
 // Two KEKB cryomodules. The large and small beam pipes have
 // separate ferrite absorbers. Power enters through the radial coupler.
 const waveguides=[],fields=[],sliders=[];
 const reversing=new T.Vector3(0,0,-1),forward=new T.Vector3(0,0,1);
 for(const z of tpsRF){
  const g=mount(z,'KEKB · 499.654 MHz',z===R?'cell':'s2rf');
  rfs.push(g);
  const arrow=new T.ArrowHelper(reversing,new T.Vector3(0,.025,0),.16,light,.035,.023);
  arrow.name='E∥';g.add(arrow);fields.push(arrow);
  const bell=[[-.482,.125],[-.227,.125],[-.164,.134],[-.143,.117],[-.123,.161],[-.092,.208],[-.044,.242],[0,.247]];
  const metal=new T.MeshStandardMaterial({color:0x94adb8,roughness:.314,metalness:.578,side:T.DoubleSide});
  for(let half=0;half<2;half++){
   const profile=bell.concat(bell.slice(0,-1).reverse().map(([x,y])=>[-x,x<-.15?.082:y]));
   const geo=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(y,x)),32,(half+.5)*Math.PI,Math.PI).rotateX(Math.PI/2);
   const m=new T.Mesh(geo,metal);g.add(m);if(!half)cap(m,z,.487);
  }
  const cryostat=shell(g,.321,1.379,teal,.133);
  const guide=group('Fundamental coupler',ch(z===R?'power':'s2rf'),[0,0,-.269],null,g);
  waveguides.push(guide);
  for(const a of sides){
   flange(g,.574*a,.312,navy,.02);
   flange(g,.311*a,.113,brass,.007);
   shell(group('HOM · ferrite',ch(z===R?'hom':'s2rf'),[0,0,.746*a],null,g),.136,.181,steel,.392);
   for(let j=0;j<8;j++){
    const t=(j+.5)*TAU/8;
    const f=box(g,.113*Math.cos(t),.113*Math.sin(t),.746*a,.019,.076,.166,0x45536a);f.rotation.z=t;
    if(Math.sin(t)>0)cap(f,z+.746*a,.12);
   }
   box(guide,a*.097,.354,0,.025,.51,.158,teal);
   box(guide,0,.354,.078*a,.177,.51,.021,steel);
   rod(g,.214*a,.203,.154,.033,.241,brass);
  }
  box(guide,0,.614,0,.246,.041,.259,navy);
  post(g,.427,.329,.682,-.487);
 }
 const cold=[];
 for(const d of tpsIDs){
  const key=({5:'iu',7:'p7',9:'long9',13:'iu24',15:'cut',19:'cu15',21:'pair',23:'p23',25:'second',27:'epu66',39:'epu168',41:'tandem',45:'epu46'})[d.port];
  const g=mount(d.s,d.name,d.name==='EPU48 B'?'secondEpu':key),n=2*d.n,slot=d.type==='EPU'?.017:d.port===19?.005:.009;
  ids.push(g);
  if(d.type!=='EPU'){
   const vessel=shell(g,.114,d.l-.007,steel,.121);vessel.scale.x=1.37;
   for(const a of sides){
    flange(g,a*(d.l*.5+.004),.062,steel,.005);
    if(d.type==='CU'){
     if(a>0)cold.push(g);
     const cover=group('Cryogenic link',null,[0,0,0],null,g);
     for(const j of sides)rod(cover,j*.083,a*.063,0,.014,d.l-.023,0x41a7b2,'z');
     for(let j=0;j<17;j++)box(cover,.084,a*.086,(j-8)*.106,.032,.047,.017,brass);
     if(a>0)cap(cover,d.s,d.l/2);
    }
   }
  }
  for(const a of sides){
   const bank=group(d.type+' · '+a,null,[0,0,0],null,g),rows=[],moving=[];
   const l=d.l,r=slot,cu=d.port===19;
   for(let i=0;i<n+(cu?1:0);i++){
    const end=cu&&(i===0||i===n);
    // The field phase in oscillation() has a maximum at the entrance.
    const x=(i-(cu?n:n-1)*.5+(end?(i===0?.25:-.25):0))*l/n;
    if(d.type==='EPU'){
     for(const j of sides)(j===a?moving:rows).push([j*.036,a*(r+.016),x,.066,.032,l/n*.948,i%2?0xd24648:0x286bbb]);
    }else rows.push([0,a*(r+.014),x,.065,.028,l/n*(end?.474:.948),i%2?0xd24648:0x286bbb]);
   }
   if(moving.length)sliders.push({port:d.port,period:l/d.n,array:batch(bank,moving)});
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
 for(const src of tpsPorts){
  const L=src.name==='CU15'?10:11.68,display=src.port===19?46:27,end=add(src.p,mul(src.t,display));
  const beam=trace(active,[src.p,end],light,.818);
  if(src.name==='CU15'){
   const tube=kit.pipe([photon(0),photon(10)],.004,steel,body);Object.assign(tube.material,glass(.182));
  }
  ports.push({beam,src,L,display});
 }

 const stored=channel(active,deep,332,.988,17),fresh=channel(active,orange,332,.985,18),train=channel(active,blue,966,.91);
 const photons=channel(active,light,916,.955,14),pos=channel(active,teal,547,.936,14),neg=channel(active,violet,517,.947,14),aux=channel(active,red,459,.926,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];
 const guide=trace(active,range(0,C,7961),deep,.69);
 const track1=trace(active,range(0,C,8401,z=>track(z).p),orange,.819);
 const orbit=trace(active,range(-.9975,.9975,3946,z=>oscillation(z,2987).p),deep,.842);
 const scatter=series(125,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000126,1.86);
 function bunch(s){
  const {i,loc,u,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.681,.000119,.135);
  const span=clamp(.031*d,.00063,onID?.00357:.148);
  const n=ring.frame(loc).n;
  for(const k of i>=50&&i<=52?[]:inject?[0,1]:[0]){
   const a=scatter.map(([a,b,c])=>{
    const z=s.s+span*c;
    let p=ring.at(z);
    if(inject)p=s.settle||s.damp?offset(z,.001*(k?s.x:s.bumped)):k?z<0?feedTR.at(feedTR.C+z):track(z).p:track(z).stored;
    if(onID)p=oscillation(X+span*c,2987).p;
    if(s.ray&&X>.9975)p=ring.at(src+X+span*c);
    return [p[0]+r*a*n[0],p[1]+r*b*.369,p[2]+r*a*n[2]];
   });
   pulse(k?fresh:stored,a,w*.906);
  }
  if(s.ray)pulse(photons,range(X-.067,X+.02,42,x=>photon(x)),w*.847);
  if(s.pulses){
   const x=i>=50&&i<=52?s.pattern*C:s.loc;
   const occupied=[];
   for(let j=0;j<TPS.h;j++){
    if(i===50||i===51&&(j<155||j>TPS.h-155))continue;
    occupied.push(ring.at(x-j*C/TPS.h));
   }
   pulse(train,occupied,.552);if(i===50||i===51)pulse(fresh,scatter.slice(0,38).map(([a,b,c])=>offset(x+.21*c,.32*a,.32*b)),1.47);
   if(i===45){
    const b=[];
    for(const {src,display} of ports)for(let h=0;h<32;h++)b.push(add(src.p,mul(src.t,display*frac(u*2.6+h*.008))));
    pulse(photons,b,.917);
   }
  }
 }
 function magnet(s){
  const {i,u,distance:d,loc}=s,w=width(d),a=[],b=[],p=[];
  if(i<=4){
   for(const k of tpsKickers)for(let j=0;j<41;j++){
    const x=k.s+(frac(j/41+k.pol*u*1.71)-.5)*k.l;
    (k.pol>0?a:b).push(offset(x,.01,.014));
   }
   if(i===4)for(let j=0;j<=331;j++){
    const q=lerp(-6.58,5.08,j/331);a.push(offset(q,bump(q)*.001));
   }
  }else if(i===5){
   for(const k of sides)for(let j=0;j<48;j++)(k>0?a:b).push(offset(loc,k*.017,.021+j/48*(k>0?.029:.015)));
  }else if([6,7,8,9,12,13,20,21].includes(i)){
   for(let j=0;j<=141;j++){
    const t=j/141,z=loc+(t-.5)*.274;
    for(const k of sides){
     const r=.009+.001*Math.cos(TAU*u);
     const h=i===7||i===12||i===13?(i===13?1:-1)*79*(k*r)**2:(i===8||i===21?-1:1)*k*.009;
     (k>0?a:b).push(offset(z,.001*s.x+k*r+h*t*t));
    }
   }
  }else if([10,11,14].includes(i)){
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
   for(const k of sides){a.push(offset(z,k*r.sx*7.9e-5));b.push(offset(z,0,k*r.sy*7.4e-4));}
   if([17,18,19,24,25,27,28,29,30,31,40,41,43,44].includes(i))for(const {src,L} of ports)if(Math.abs(src.s-loc)<5) p.push(add(src.p,mul(src.t,t*L*frac(u*.95+.04))));
  }
  pulse(pos,a,Math.min(.042,w*.776));pulse(neg,b,Math.min(.042,w*.771));pulse(photons,p,w*.755);
 }
 function polarization(s){
  const a=[],phi=s.epuFraction*Math.PI/2,D=s.distance,r=.064*D;
  const z=s.loc+.124*D;
  const at=t=>offset(z,r*Math.cos(TAU*t),.102*D+r*Math.cos(TAU*t+phi));
  for(let j=0;j<=170;j++)a.push(at(j/170));
  const p=at(4*s.f),zero=offset(z,0,.102*D);
  for(let j=0;j<55;j++)a.push(mix(zero,p,j/54));
  pulse(aux,a,D*.003);
  pulse(neg,[p],D*.011);
 }
 function rf(s){
  const {i,u,distance:d}=s,R=tpsRF[i===38?1:0],w=width(d),a=[],b=[],p=[];
  for(let j=0;j<151;j++){
   const z=j/150,v=Math.sin(s.r);
   (v>0?a:b).push(offset(R+.237*(frac(z+u)-.5),.047*Math.sin(z*TAU*5),.042*Math.cos(z*TAU*5)));
   if(i===33)p.push(offset(R-.266,.046*Math.sin(z*TAU*3),.114+.485*frac(z-u)));
   if(i===36)for(const k of sides)p.push(offset(R+.746*k,.094*Math.cos(TAU*z),.094*Math.sin(TAU*z)));
  }
  pulse(pos,a,Math.min(.016,w*.74));pulse(neg,b,Math.min(.016,w*.714));pulse(photons,p,w*.78);
 }
 function undulator(s){
  const {i,X,u,distance:d}=s,w=width(d),a=[],b=[],p=[],c=[];
  const N=s.nPeriods;
  const central=periodSum(N),satellite=periodSum(N,12e-6);
  for(let j=0;j<208;j++){
   const t=j/207,x=X+(t-.5)*Math.min(.73*d,.587),o=oscillation(x,2987);
   if(x>=-.9975&&x<=.9975){
    a.push(o.p);b.push(powderWorld([x,o.b*.0072,0]));
   }
   if(i===57||i===58){
    const q=oscillation(X,2987),dx=.413*d*t;p.push(powderWorld([X+dx,0,q.z*2987+dx*q.slope*2987]));
   }else if(i>=59){
    const v=X+d*(t-.31)*.62,k=TAU*(4*t-u);
    p.push(photon(v));
    if(i===59||i===60){
     // Common stretched wavelength. Half-period contributions alternate signs.
     p.push(powderWorld([v,0,.024*d*Math.sin(k)]));
     c.push(powderWorld([v,0,.054*d*Math.sin(k/5)]));
    }else if(i<66){
     // Keep the field scale fixed in metres throughout the build-up.
     const A=.041/TPS.nPeriods;
     p.push(powderWorld([v,0,A*central.amplitude*Math.sin(k+central.phase)]));
     for(const j of sides)c.push(powderWorld([v,0,.071*d*t*j+A*satellite.amplitude*Math.sin(k+satellite.phase)]));
    }
   }
  }
  pulse(pos,a,w*.59);pulse(neg,b,w*.614);pulse(photons,p,w*.793);pulse(aux,c,w*.397);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>8||Math.min(d,C-d)>r+Math.max(.119,s.distance*.825);
  }
  for(const m of channels){m.count=0;m.visible=false;}
  for(const {array,period,port} of sliders)array.position.z=s&&((s.i===31&&port===27)||(s.i===44&&port===45))?s.epuFraction*period/4:0;
  fields.forEach((arrow,j)=>{
   arrow.visible=!!s&&(j===0?s.i>=32&&s.i<=36:s.i===38);
   if(!arrow.visible)return;
   const v=Math.sin(s.r),length=.48*Math.abs(v);
   arrow.visible=length>.001;
   arrow.position.z=.24*v;arrow.setDirection(v>=0?reversing:forward);
   arrow.setLength(length,Math.min(.028,length*.33),Math.min(.025,length*.29));
  });
  if(!s)return;
  const {i}=s;guide.visible=i<53||i>66;track1.visible=i<48;orbit.visible=i>=53&&i<=65;
  ports.forEach(({beam})=>beam.visible=i===45);
  bunch(s);
  if(i<=31||i>=40&&i<=44)magnet(s);
  if(i>=32&&i<=36||i===38)rf(s);
  if(i===31||i===44)polarization(s);
  if(i>=53)undulator(s);
 }
 const names=['24.5 mm','K3','4.5 mrad','K4','K1–K4','BPM','QD','SF','QF','QD','B1','θ','SD','SF','B2','DBA','03','IU22','07','09','QD','QF','βᵧ','3 × 8','IU24','CUT18','17','CU15','IUT22','23','25','EPU66','SRF 29','SSPA','Nb','φₛ','HOM','ΔE','SRF 35','3.2 MV','EPU168','EPU48 A','Δx','EPU48 B','EPU46','TPS','853 keV','1.729 μs','K(t)','εₓ','1','310 ns','864','19A','PrFeB','15 mm','x(s)','θ','λ₁','1·3·5','n = 5','N','N²','16 keV','ΔE','θ','X','19A1'];
 tpsStages.forEach((id,i)=>{
  const v=tpsState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.004,.254),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,dipoles,kickers,ids,rfs,bpms,ports,waveguides,cold,fields,sliders};
}
