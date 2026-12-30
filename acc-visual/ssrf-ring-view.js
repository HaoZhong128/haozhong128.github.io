import {SSRF,ssrfRing as ring,ssrfMagnets,ssrfRF,ssrfKickers,ssrfMonitors,ssrfStraights,ssrfIDs,ssrfPorts,offset,track,optics,photon,laueWorld,fill,scw,wiggle,wiggleRay} from './ssrf-ring-orbit.js';
import {ssrfStages,ssrfState} from './ssrf-ring.js';
import {feedTR} from './ssrf-feed-orbit.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './ssrf-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,R,first}=SSRF;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'ssrf-'+k;
export function buildSsrfRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('SSRF · storage ring',null),active=group('SSRF · 3.5 GeV',null);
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
  for(const p of ssrfPorts){
   const delta=s-p.s;
   if(delta<0||delta>13.4)continue;
   const d=sub(ring.at(s),p.p),z=p.t[0]*d[2]-p.t[2]*d[0];
   if(Math.abs(z)<.264)return true;
  }
  return false;
 }
 for(const m of ssrfMagnets){
  const {s,l,type,name}=m;
  if(type==='B'){
   dipoles.push(m);
   // Broad bending yoke on a shared base, with photon slot.
   const steps=18;
   for(let j=0;j<steps;j++){
    const x=m.a+(j+.5)*l/steps,w=l/steps;
    for(const k of sides){
     row(x,-.014,k*.078,.302,.092,w,m.hb?0x714499:0x1e7492);
     row(x,-.017,k*.155,.352,.062,w,m.hb?0xd57022:0xb86a39);
     row(x,.154,k*.092,.104,.186,w,slate);
     row(x,.011,k*.218,.407,.064,w,navy);
     row(x,-.184,k*.151,.053,.082,w,steel);
     if(m.hb?j%5===1:j<2||j>=16)row(x,.012,k*.261,.318,.023,w,teal);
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
 for(const z of ssrfMonitors){
  const r=z<5?.054:.036;
  bpms.push(z);
  for(const a of sides){
   row(z,0,a*r,r*2,.018,.066,silver);
   for(const j of sides)row(z,j*.016,a*r*.775,.007,.012,.022,brass);
   row(z-.05,0,a*(r+.012),.111,.021,.021,teal);
  }
 }
 for(const [j,parts] of blocks){
  for(let k=0;k<2;k++){
   const list=parts[k];if(!list.length)continue;
   const m=batch(body,list);m.name='SSRF · '+(j*2.36).toFixed(2);
   if(k)cap(m,(j+.5)*2.36,1.616);
  }
 }
 const pipe=kit.pipe(range(.10,C-.8,4308),.0215,steel,body);Object.assign(pipe.material,glass(.211));
 for(const d of ssrfKickers){
  const g=mount(d.s,d.name,d.name==='KIK3'?'bp3':d.name==='KIK4'?'bp4':'bump');kickers.push(g);
  const tube=shell(g,.046,d.l,0xbdd3e1,.274);tube.scale.y=.613;
  for(const a of sides){
   const rows=[[0,a*.026,0,.084,.018,d.l,d.pol>0?teal:blue],[0,a*.052,0,.118,.018,d.l,brass]];
   for(let j=0;j<22;j++)rows.push([0,a*.084,d.l*((j+.5)/22-.5),.134,.029,d.l/23,j%2?slate:navy]);
   const m=batch(g,rows);if(a>0)cap(m,d.s,d.l*.5);
   flange(g,a*(d.l*.5+.006),.045,steel,.003);
  }
  post(g,.207,.181,.281,-.119);
 }
 const waveguides=[];
 for(const [j,z] of ssrfRF.entries()){
  const g=mount(z,'499.67 MHz · '+(j+1),j?'second':'bell'),rot=-.55;
  rfs.push(g);
  const bell=[[-.263,.065],[-.192,.065],[-.151,.077],[-.134,.127],[-.124,.178],[-.09,.212],[-.043,.229],[0,.232]];
  const metal=new T.MeshStandardMaterial({color:0xa2c2d9,roughness:.314,metalness:.578,side:T.DoubleSide});
  for(let half=0;half<2;half++){
   const profile=bell.concat(bell.slice(0,-1).reverse().map(([x,y])=>[-x,y]));
   const geo=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(y,x)),32,(half+.5)*Math.PI,Math.PI).rotateX(Math.PI/2);
   const m=new T.Mesh(geo,metal);g.add(m);if(!half)cap(m,z,.285);
  }
  for(const n of sides){
   flange(g,n*.158,.104,steel,.009);flange(g,n*.246,.078,brass,.006);
   flange(g,n*.048,.228,0xb46236,.007);
  }
  const power=group('RF coupler',ch('feed'),[0,0,0],null,g);
  power.rotation.z=rot;waveguides.push(power);
  rod(power,0,.314,0,.043,.181,steel);rod(power,0,.343,0,.061,.029,brass);
  box(power,0,.461,0,.177,.121,.294,slate);
  for(const n of sides){
   box(power,n*.121,.494,0,.099,.041,.246,navy);
   const tuner=group('Tuner',null,[0,0,0],null,power);tuner.rotation.z=n*2.03;
   rod(tuner,0,.273,0,.037,.131,steel);rod(tuner,0,.317,0,.051,.039,teal);
  }
  post(g,.204,.427,.446,-.391);
  shell(g,.355,1.62,teal,.118);
  for(const n of sides){
   flange(g,.67*n,.356,steel,.031);
   shell(group('HOM load',null,[0,0,n*.526],null,g),.11,.224,navy,.52);
   const coupler=group('Helium',null,[0,0,n*.452],null,g);rod(coupler,0,.276,0,.034,.338,silver);
   for(let i=0;i<6;i++)flange(g,n*(.337+.041*i),.124,brass,.013);
  }
 }
 const shifters=[];
 const H=mount(SSRF.H,'3 × RF','passive');
 shell(H,.159,.93,teal,.123);
 for(const k of sides){
  const bell=group('Harmonic cell',null,[0,0,k*.061],null,H);
  shell(bell,.085,.106,silver,.224);
  for(const j of sides)flange(bell,j*.05,.061,steel,.005);
  flange(H,.416*k,.162,navy,.021);
  rod(H,0,.188,.277*k,.023,.156,steel);
 }
 post(H,.215,.281,.306,-.2);
 const target=mount(SSRF.source,'BL03HB','field');
 for(const k of sides){
  const Y=k*.183;
  const rows=[];
  for(let i=0;i<13;i++)rows.push([.253,Y,(i-6)*.048,.054,.156,.035,i%2?brass:navy]);
  const w=batch(target,rows);if(k>0)cap(w,SSRF.source,.395);
  for(const side of sides)box(target,-.128,k*.093,side*.398,.324,.072,.034,violet);
 }
 let arm,headOn;
 for(const n of [3.5,13.5]){
  const g=mount(ssrfStraights.find(q=>q.n===n).s,'SS',n===3.5?'gamma':'short');
  if(n===3.5){
   shell(g,.08,1.69,steel,.114);
   // The rotating support and the axial path are distinct. Only the final
   // focusing elements are modelled. Keep the central aperture clear.
   rod(g,0,0,0,.316,.209,steel,'y',glass(.115));
   rod(g,0,-.101,0,.32,.018,slate);
   cap(rod(g,0,.101,0,.32,.018,slate),ssrfStraights.find(q=>q.n===n).s,.31);
   arm=group('SLEGS · slant optics',ch('gamma'),[0,0,0],null,g);
   headOn=group('SLEGS · axial beam',ch('gamma'),[0,0,0],null,g);
   for(const k of sides){
    const m=group(k<0?'f₁':'f₀',null,[0,0,k*.224],null,arm);
    flange(m,0,.043,navy,.014);
    rod(m,0,0,0,.032,.008,cyan,'z',glass(.325));
    box(m,0,-.057,0,.016,.067,.011,steel);
    const mirror=box(arm,0,0,k*.283,.048,.061,.008,brass);
    mirror.rotation.x=k*Math.PI/4;
    rod(arm,0,-.056,k*.283,.014,.079,navy,'y',glass(.42));
    flange(headOn,.309+.041*k,.082,k>0?teal:brass,.012);
   }
   box(arm,0,-.082,0,.047,.013,.591,navy);
   for(const k of sides){
    flange(g,k*.802,.092,steel,.021);
    for(let j=0;j<3;j++)flange(g,k*(.413+j*.056),.091,j===1?teal:navy,.027);
   }
   post(g,.171,.314,.259,-.115);
  }
 }
 for(const d of ssrfIDs){
  const g=mount(d.s,d.name,d.port===2?'canted':d.port===12?'scw':d.port===16?'twin':d.port===13.5?'short':'ports'),n=2*d.n;
  const slot=d.type==='SCW'?.012:.0173;
  ids.push(g);
  for(const a of sides){
   const bank=group(d.type+' · '+a,null,[0,0,0],null,g),rows=[];
   const l=d.l,r=slot;
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*l/n;
    const flip=(i%2)^(d.type==='SCW'&&a<0?1:0);
    rows.push([0,a*(r+.014),x,.065,.028,l/n*.948,flip?0xd24648:0x286bbb]);
    if(['EPU','SCW','W'].includes(d.type)){
     for(const j of sides)rows.push([j*.052,a*(r+.016),x,.026,.032,l/n*.948,Math.floor(i/2)%2?0x28758b:0xb56345]);
    }
    if(d.type==='CPMU'&&i%2===0)rows.push([0,a*(r+.0298),x,.071,.003,l/n*.826,brass]);
   }
   rows.push([0,a*.058,0,.142,.031,l,slate],[0,a*.089,0,.17,.024,l,teal]);
   const risers=Math.max(2,Math.round(d.l/1.87));
   for(let i=0;i<risers*4;i++)rows.push([0,a*.106,l*((i+.5)/(risers*4)-.5),.19,.016,.031,navy]);
   if(d.type==='SCW'){
    shell(g,.241,2.711,teal,.148);flange(g,a*1.321,.238,steel,.062);
    rod(g,0,.316,a*.864,.077,.299,silver);
   }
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
 for(const src of ssrfPorts){
  const L=src.name==='BL03HB'?2:src.type==='BM'?3.93:10.88,end=add(src.p,mul(src.t,L));
  const beam=trace(active,[src.p,end],light,.818);
  if(src.name==='BL03HB'){
   const tube=kit.pipe([src.p,end],.007,steel,body);Object.assign(tube.material,glass(.183));

  }
  ports.push({beam,src,L});
 }

 const stored=channel(active,deep,332,.988,17),fresh=channel(active,orange,332,.985,18),train=channel(active,blue,966,.91);
 const photons=channel(active,light,916,.955,14),pos=channel(active,teal,547,.936,14),neg=channel(active,violet,517,.947,14),aux=channel(active,red,459,.926,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];
 const guide=trace(active,range(0,C,7624),deep,.69);
 const track1=trace(active,range(0,C,7733,z=>track(z).p),orange,.819);
 const orbit=trace(active,range(src-.644,src+2.0,335),deep,.842);
 const scatter=series(125,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000126,1.86);
 function bunch(s){
  const {i,loc,u,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.681,.000119,.135);
  if(i===18||i===37)return;
  const span=i===34?.0032*(1+2*u):clamp(.031*d,.00063,onID?.00855:.148);
  const n=ring.frame(loc).n;
  for(const k of inject?[0,1]:[0]){
   const a=scatter.map(([a,b,c])=>{
    const z=s.s+span*c;
    let p=ring.at(z);
    if(inject)p=s.settle||s.damp?offset(z,-.001*(k?s.x:s.bumped)):k?z<0?feedTR.at(feedTR.C+z):track(z).p:track(z).stored;
    if(onID)p=ring.at(src+Math.min(.964,X)+span*c);
    return [p[0]+r*a*n[0],p[1]+r*b*.369,p[2]+r*a*n[2]];
   });
   pulse(k?fresh:stored,a,w*.906);
  }
  if(s.pulses&&d>8){
   const x=i>=23&&i<=25?u*C:s.loc,compact=clamp(d/119,.045,1);
   pulse(train,fill.slice(1).map(j=>ring.at(x-j*C/720)),.543*compact);
   pulse(fresh,range(x-.14,x+.14,7),1.39*compact);

   if(i===42||i===19){
    const b=[];
    for(const {src,L} of ports)for(let h=0;h<22;h++)b.push(add(src.p,mul(src.t,L*frac(u*1.6+h*.019))));
    pulse(photons,b,.611*compact);
   }
  }
 }
 function injector(s){
  const {i,u,distance:d,loc}=s,w=width(d),a=[],b=[],p=[];
  if(i<5){
   for(const k of ssrfKickers)for(let j=0;j<54;j++){
    const x=k.s+(frac(j/54+k.pol*u*2.12)-.5)*k.l;
    (k.pol>0?a:b).push(offset(x,.018,.017));
   }
   if(i===4)for(let j=0;j<=198;j++){
    const z=lerp(-6.41,4.41,j/198);a.push(offset(z,-.066*track(z).bump));
   }
  }
  if(i===8)for(const k of sides)for(let j=0;j<48;j++){
   const x=s.x*.001,r=j/48;
   (k>0?a:b).push(offset(7.182,-.029*k,.018+r*(.033+k*x)));
  }
  if(i===6)for(let j=0;j<128;j++){
   const t=j/127,z=loc+(t-.5)*.334;
   for(const k of sides){
    const r=.005+.003*Math.cos(TAU*u),x=-.001*s.x;
    const deflect=34*(x+k*r)**2;
    (k>0?a:b).push(offset(z,x+k*r+deflect*t*t));
   }
  }
  if(i===9||i===10||i===12){
   const q=ring.frame(loc);for(let j=0;j<165;j++){
    const t=j/164;
    p.push(add(q.p,mul(q.t,t*.557*d)));
    if(i===10||i===12)for(const k of sides){
     const h=ring.frame((i===10?first:SSRF.B[1].s)+k*.518);
     (k>0?a:b).push(add(h.p,mul(h.t,t*.48*d)));
    }
   }
  }
  pulse(pos,a,Math.min(.042,w*.776));pulse(neg,b,Math.min(.042,w*.771));pulse(photons,p,w*.755);
 }
 function scatterLaser(s){
  const g=s.gamma,w=clamp(.0031*s.distance,.002,.017);
  arm.rotation.y=g.arm*TAU/360;
  // On a new incidence setting the preceding electron exits before the next arrives.
  // The electron continues forward after emission. Its recoil is below 1% here.
  const travel=(p,v,r)=>scatter.map(([a,b,c])=>add(add(p,mul(v,w*c*r)),[a*w*.49,b*w*.41,0]));
  const line=(p,v,d)=>series(95,t=>add(p,mul(v,t*d)));
  if(g.live)pulse(stored,travel(g.electron,g.v,2.55),w);
  else pulse(stored,series(37,t=>add(g.p,mul(g.v,(t-.5)*.685))),w*.47);
  if(g.headOn)pulse(neg,line(g.p,g.incoming,-.542),w*.41);
  else{
   const lens=add(g.p,mul(g.incoming,-.283));
   pulse(neg,[...line(g.p,g.incoming,-.283),...line(lens,[0,1,0],-.097)],w*.41);
  }
  if(!g.live)return;
  if(!g.after)pulse(fresh,travel(g.laser,g.incoming,1.58),w*.93);
  else{
   pulse(photons,travel(g.photon,g.v,.716),w*1.22);
   pulse(pos,line(g.p,g.v,Math.max(0,g.s)),w*.533);
   if(g.t<.62){
    const r=.024*(g.t-.499)/.121;
    pulse(aux,series(48,t=>add(g.p,add(mul(g.v,r*Math.cos(TAU*t)),[0,r*Math.sin(TAU*t),0]))),.00149);
   }
  }
 }
 function superconducting(s){
  const {x}=s.wiggle,d=s.distance,w=clamp(.00272*d,.000577,.115);
  const radius=Math.min(.022,.026*d);
  const q=scatter.map(([a,b,c])=>add(wiggle(x+c*radius*.361).p,[0,a*w*.44,b*w*.39]));
  pulse(stored,q,1.217*w);
  if(Math.abs(x)>.55||d>3)return;
  const l=Math.min(.54,Math.max(-.54,x-.424*d)),h=Math.min(.54,x+.424*d);
  const path=series(421,t=>wiggle(lerp(l,h,t)).p);
  pulse(train,path,w*.331);
  if(s.f<.53)return;
  // Each photon packet travels freely from the point of emission. Keeping
  // equal path lengths ensures it follows the tangent rather than the magnet.
  const a=[],b=[];
  for(let i=-18;i<=18;i++){
   const z=i*.012+.0055,travel=x-z;
   if(travel<0||travel>.12)continue;
   const out=i%2?b:a;
   for(let j=0;j<44;j++)out.push(wiggleRay(z,travel*j/43));
   for(let j=0;j<9;j++)out.push(wiggleRay(z,Math.max(0,travel-j*.00055)));
  }
  pulse(photons,a,w*.811);pulse(aux,b,w*.692);
 }
 function lattice(s){
  if(s.gamma)return scatterLaser(s);
  if(s.wiggle)return superconducting(s);
  const {i,u,loc,distance:d}=s,w=width(d),a=[],b=[],p=[];
  for(let j=0;j<245;j++){
   const t=j/244,z=loc+(t-.5)*Math.min(d*.91,22),r=optics(z);
   if(i===38){
    const d=.0023*u;
    a.push(offset(z,0));b.push(offset(z,-r.eta*d*148));
   }else if([14,39,40,41].includes(i)){
    for(const {src,L} of ports)if(Math.abs(src.s-loc)<7) p.push(add(src.p,mul(src.t,t*L*frac(u*.95+.07))));
    for(const k of sides)b.push(offset(z,0,k*r.sy*4e-3));
   }else for(const k of sides){
    a.push(offset(z,k*r.sx*2e-4));b.push(offset(z,0,k*r.sy*4e-3));
   }
  }
  const r=Math.min(.035,w*.68);
  pulse(pos,a,r);pulse(neg,b,r);pulse(photons,p,w*.764);
 }
 function rf(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[],p=[];
  for(let k=0;k<4;k++){
   const z=k===3?SSRF.H:ssrfRF[k];
   const v=k===3?Math.sin(3*u*TAU):i===29?Math.sin(s.r):i===28?Math.sin(SSRF.phi):Math.sin(u*TAU+.617);
   for(let row=-2;row<=2;row++)for(let j=0;j<12;j++){
    const t=frac(j/12+(v>0?1:-1)*u*2.3),scale=k===3?.416:1;
    (v>0?a:b).push(offset(z+.237*(t-.5),row*.015*scale,.118*Math.abs(v)*scale));
   }
   if((i===27||i===30)&&k<2)for(let j=0;j<95;j++){
    const t=.168+.283*(1-frac(u*1.62+j*.003));p.push(offset(z,t*Math.sin(.55),t*Math.cos(.55)));
   }
  }
  pulse(pos,a,Math.min(.016,w*.74));pulse(neg,b,Math.min(.016,w*.714));pulse(photons,p,w*.78);
 }
 function radiate(s){
  const {u,i,X,distance:d}=s,w=width(d),a=[],b=[],p=[],c=[];
  if(i<48){
   const q=ring.frame(src+X);
   for(let j=0;j<184;j++){
    const t=j/183;
    a.push(offset(src+X,-t*d*.219));b.push(add(q.p,mul(q.t,t*d*.4)));
    p.push(photon(.511*t*d,X));
    if(i===44)for(const k of sides)c.push(offset(src+X+.04*k,0,.13*(t-.5)));
   }
  }else{
   for(let k=-5;k<=5;k++)for(let j=0;j<48;j++){
    const z=i===48?0:k*.037,a0=i===48?k*.006:0;
    const t=frac(j*.014+u*1.08+k*.219);
    const h=t*(i===48?.282:i===49?.54:i===50?.643:Math.min(1.73,.58+X));
    // Unaccepted directions continue through this field of view to the 18 m slit.
    (k===0?p:k%2?a:c).push(photon(h,z,a0));
   }
   if(i>=50){
    for(let j=0;j<225;j++){
     const x=Math.max(0,X+(j/224-.7)*d*.67),y=.0021*Math.sin(14*TAU*(j/224-u));
     p.push(photon(x));b.push(laueWorld([x,y,.0022]));c.push(laueWorld([x,-y,-.0022]));
    }
   }
  }
  pulse(pos,a,w*.666);pulse(neg,b,w*.733);pulse(photons,p,w*.983);pulse(aux,c,w*.566);
 }
 function update(id,f,s){
  active.visible=!!s;
  arm.visible=!s?.gamma?.headOn;
  headOn.visible=!!s?.gamma?.headOn;
  if(!s?.gamma)arm.rotation.y=TAU*.25;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>8||Math.min(d,C-d)>r+Math.max(.119,s.distance*.825);
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s)return;
  const {i}=s;guide.visible=i<43&&i!==37;track1.visible=i<=20&&i!==18;orbit.visible=i>=43;
  ports.forEach(({beam,src})=>beam.visible=i===19||i===42||i>=48&&src.name==='BL03HB'||i===14&&src.name.startsWith('BL02U'));
  bunch(s);
  if(i<=4||[6,8,9,10,12].includes(i))injector(s);
  if(i>=13&&i<=18||i>=36&&i<=41||[5,7,11].includes(i))lattice(s);
  if(i>=26&&i<=34)rf(s);
  if(i>=44)radiate(s);
 }
 const names=['SEP1','KIK3','Δx','KIK4','K1–K4','Q1','S1','Q2','BPM','B1','1.27 T','ηₓ','B2','DBA','02U1 / U2','βᵧ','EPU200','C03','SLEGS','40 B','1.441 µs','3.8 µs','5.98 ms','720','500 + 1','20 mA','ID06','500 MHz','Nb','φₛ','RF2','RF3','3 × RF','V₃','σz','1.70 MeV','ID11','4.2 T','ηₓ δ','13SSW','16U1','16U2','SSRF','C03','2.29 T','−e v × B','ρ','18.7 keV','1 / γ','BL03HB','7–30 keV','e⁻ / γ','θ','Laue'];
 ssrfStages.forEach((id,i)=>{
  const v=ssrfState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.004,.254),0]),id,id);
 });
 update('',0,null);return {update,body,active,arm,headOn,channels,dipoles,kickers,ids,rfs,bpms,ports,waveguides,shifters};
}
