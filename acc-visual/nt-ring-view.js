import {NT,ntMagnets,ntRing as ring,ntRF,ntKickers,ntIDs,track,offset,bump,rixsWorld,optics} from './nt-ring-orbit.js';
import {ntStages,delayPS,tm020,rfNode,ray,wOrbit,chicane13,s13Wave} from './nt-ring.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './nt-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7241ad,copper=0xba5c24,red=0xc14452,light=0xe89600,orange=0xe55715,deep=0x064eaa;
const {L,C,rfS:R,diagnostic:D,source:src}=NT;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'nt-'+k;
export function buildNtRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('NanoTerasu · 16 × 4BA',null),active=group('NT · electrons and photons',null);
 const mount=(z,name,key)=>group(name,ch(key),ring.at(z),ring.dir(z),body);
 const frames=[],dipoles=[],rfs=[],kickers=[],roofs=[],injBPM=[],ids=[],ports=[];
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
 // Six supports repeat with each cell. In this counter-clockwise
 // model local +x in a mounting group points INWARD.
 const spans=[[2.635,4.078],[4.23,5.43],[5.68,10.105],[11.595,16.21],[16.38,17.58],[17.73,19.17]];
 for(let j=0;j<16;j++){
  const start=L*j,cell=(j+3)%16+1;
  for(const [k,[a,b]] of spans.entries()){
   const m=start+(a+b)/2,host=mount(m,'C'+cell+' · '+'ABCDEF'[k],k===2?'chrom':'four'),len=b-a;
   const rows=[[0,-.227,0,.398,.042,len,slate],[0,-.288,0,.341,.081,len*.97,silver]];
   for(const sign of sides){
    rows.push([sign*.156,-.248,0,.027,.097,len*.982,teal],[0,-.51,sign*len*.35,.275,.364,.21,steel]);
    rows.push([0,-.704,sign*len*.35,.357,.037,.315,navy]);
   }
   batch(host,rows);frames.push(host);
  }
 }
 for(const m of ntMagnets){
  const {s,name,kind,cell,l}=m;
  const key=kind==='B'?'bq':kind==='Q'?'lens':kind==='BPM'?'bpm':kind==='skew'?'skew':'chrom';
  const g=mount(s,'C'+cell+' · '+name,key),up=[],low=[];
  const skin=(x,y,z,w,h,d,c,roll=0,yaw=0)=>(y>.0001?up:low).push([x,y,z,w,h,d,c,roll,yaw]);
  if(kind==='B'){
   dipoles.push(g);
   const mid=ring.frame(s);
   for(let j=0;j<11;j++){
    const z=m.a+(j+.5)*l/11,f=ring.frame(z),d=sub(f.p,mid.p);
    const u=d[0]*mid.t[0]+d[2]*mid.t[2],w=-d[0]*mid.n[0]-d[2]*mid.n[2],y=f.theta-mid.theta;
    const row=(r,v,width,height,c,tilt=0)=>skin(w+r*Math.cos(y),v,u-r*Math.sin(y),width,height,l/11*.999,c,tilt,y);
    for(const n of sides){
     row(.014,n*.053,.185,.051,0x236f9c,n*.038);
     row(.035,n*.101,.268,.036,brass);
     row(.031,n*.152,.319,.051,navy);
     row(.155,n*.065,.066,.131,slate);
     row(-.084,n*.061,.018,.044,copper);
    }
   }
  }else if(kind==='BPM'){
   for(const n of sides){
    skin(n*.024,0,0,.009,.012,.034,brass);skin(0,n*.024,0,.012,.009,.034,brass);
    skin(n*.04,0,0,.022,.009,.026,steel);skin(0,n*.04,0,.009,.022,.026,steel);
   }
  }else if(kind==='STR'){
   // The short straight contains a compact five-pole device in 08W
   // and 09W, with the photon channel on the open outer side.
   for(const n of sides){
    skin(.009,n*.068,0,.155,.038,.09,teal);skin(.004,n*.042,0,.118,.01,.081,brass);
    skin(.073,n*.031,0,.021,.062,.091,slate);
   }
  }else{
   const count=kind==='S'?6:4,skew=kind==='skew';
   for(let j=0;j<count;j++){
    const a=(j+.5)*TAU/count+(skew?Math.PI/4:0),cs=Math.cos(a),sn=Math.sin(a);
    const radial=(r,w,h,d,c)=>skin(r*cs,r*sn,0,w,h,d,c,a);
    const tint=skew?violet:kind==='S'?0x96692d:m.g>0?teal:0x3b73ae;
    radial(.055,.06,.136/count,l*.93,tint);
    radial(.097,.034,.334/count,l*.87,copper);
    if(m.steer)radial(.121,.01,.411/count,l*.71,cyan);
    radial(.14,.025,.67/count,l*.97,slate);
   }
   for(const n of sides){
    skin(0,n*.163,0,.341,.029,l,navy);
    // Leave the median plane open for a straight-through photon port.
    skin(n*.158,n*.095,0,.03,.108,l*.985,steel);
   }
  }
  if(low.length)batch(g,low);
  if(up.length)cap(batch(g,up),s,Math.max(.045,l/2));
 }
 function tube(a,b){
  const m=kit.pipe(range(a,b,Math.ceil((b-a)*6)+1),.0176,steel,body);
  Object.assign(m.material,glass(.17));
 }
 for(let j=0;j<16;j++)tube(j?L*j:.5,j===15?C-1.89:(j+1)*L);
 for(const d of ntKickers){
  const g=mount(d.s,'04U · '+d.id,d.s>1.5?'close':'slope');
  const ceramic=shell(g,.022,.30,0x72c8d5,.25);ceramic.scale.y=.69;
  const top=[],base=[];
  for(const n of sides){
   const rows=n>0?top:base;
   rows.push([0,n*.033,0,.114,.016,.3,0x176e8b],[0,n*.05,0,.137,.013,.29,brass]);
   for(let j=0;j<18;j++)rows.push([0,n*.072,-.146+(j+.5)*.292/18,.149,.026,.015,j%2?navy:slate]);
   for(const w of sides)rows.push([w*.056,n*.021,0,.011,.042,.296,steel]);
   const f=flange(g,n*.153,.026,steel,.0016);f.scale.y=.72;
  }
  batch(g,base);cap(batch(g,top),d.s,.154);kickers.push(g);
  rod(g,-.081,-.027,0,.046,.019,navy,'x');
  for(let j=0;j<6;j++){
   const a=j*TAU/6,blade=box(g,-.092,-.027+.024*Math.cos(a),.024*Math.sin(a),.004,.032,.009,steel);
   blade.rotation.x=a;
  }
  box(g,0,-.097,0,.148,.019,.28,steel);
 }
 for(const [s,id] of [[.718,'02'],[1.903,'03']]){
  const g=mount(s,'BPM-INJ'+id,id==='02'?'separation':'track');injBPM.push(g);
  for(const n of sides){
   flange(g,n*.035,.023,steel,.0022);
   rod(g,n*.024,0,0,.005,.012,brass,'x');rod(g,0,n*.024,0,.005,.012,brass);
  }
 }
 // C16U TM020 resonators. Eight flange positions on each end plate.
 // Use the commissioning ferrite pattern from PRAB 28 Table V.
 const damping=[[2,3,4,5,6,7,8],[2,4,5,6,8],[2,4,5,8],[2,5,8]];
 const splitters=mount(R-.565,'1 → 2 → 4','split');
 for(const n of sides){
  box(splitters,.604,.29,n*.884,.126,.113,1.98,steel);
  box(splitters,.84,.29,n*.438,.105,.097,.876,slate);
  box(splitters,.732,.29,n*.884,.319,.098,.11,teal);
 }
 box(splitters,.999,.29,0,.37,.132,.132,navy);
 for(const d of ntRF){
  const g=mount(d.s,'16U · '+d.id,'station'),r=.381,low=[],up=[];
  for(const n of sides){
   const occ=d.n===3&&n>0?[2,5,8]:damping[d.n-1];
   for(let j=0;j<8;j++){
    const a=(j+.5)*TAU/8,c=Math.cos(a),b=Math.sin(a),v=occ.includes(j+1);
    const rows=b>0?up:low;
    rows.push([c*r*rfNode,b*r*rfNode,n*.146,.069,.135,.066,steel,a]);
    rows.push([c*r*rfNode,b*r*rfNode,n*.113,.036,.121,.013,v?navy:silver,a]);
    if(v)for(let k=0;k<4;k++){
     const x=c*r*rfNode+.025*(k-1.5)*b,y=b*r*rfNode-.025*(k-1.5)*c;
     rows.push([x,y,n*.122,.032,.016,.021,0x674542,a]);
    }
   }
   const profile=[[.028,.244],[.028,.103],[.052,.103],[.073,.151],[.103,.156],[.197,.156],
    [.227,.137],[.324,.137],[.364,.121],[r,.08],[r,0]];
   const shape=profile.map(([x,y])=>new T.Vector2(x,y*n));
   for(const k of sides){
    const geo=new T.LatheGeometry(shape,36,-Math.PI/2,Math.PI).rotateX(Math.PI/2);
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:copper,metalness:.48,roughness:.32,side:T.DoubleSide}));
    g.add(m);if(k>0){m.rotation.z=Math.PI;cap(m,d.s,.267);}
   }
   flange(g,n*.219,.042,steel,.007);
   flange(g,n*.202,.037,brass,.003);
  }
  batch(g,low);cap(batch(g,up),d.s,.22);
  box(g,.306,.29,0,.607,.113,.117,steel);
  rod(g,.417,.29,0,.081,.126,brass,'x');
  rod(g,.473,.29,0,.083,.044,teal,'x');
  rod(g,-.387,-.146,0,.039,.143,steel,'x');
  post(g,.26,.481,.324,-.409);rfs.push(g);
 }
 const bb=mount(NT.feedback,'16U · LBBF','correct'),pick=mount(NT.pickup,'16U · BPM','detector');
 for(const n of sides){
  flange(bb,n*.119,.045,steel,.006);flange(pick,n*.06,.031,steel,.0031);
  rod(pick,n*.035,0,0,.009,.029,brass,'x');rod(pick,0,n*.035,0,.009,.029,brass);
  for(const k of sides){
   box(bb,n*.129,k*.041,0,.146,.045,.112,slate);
   box(bb,n*.199,k*.041,0,.012,.063,.133,brass);
  }
 }
 for(let i=0;i<11;i++)flange(bb,(i-5)*.013,.078,i%3?copper:brass,.0072);
 post(bb,.21,.22,.12,-.118);
 kit.pipe([offset(NT.pickup,-.042),offset(NT.pickup,-.32,.13),offset(NT.feedback,-.33,.15),offset(NT.feedback,-.199,.04)],.008,teal,body);
 const pulser=mount(NT.pickup-.12,'LBBF · DSP','detector');
 box(pulser,.344,.138,0,.097,.113,.161,navy);box(pulser,.291,.144,0,.01,.053,.126,teal);
 // APPLE-II rows, in-vacuum planar rows, a segmented source and two
 // compact five-period wigglers occupy distinct U and W stations.
 function magnetArray(g,d,begin,end,count,dual,flip=0){
  const rows=[],pitch=(end-begin)/count;
  for(const n of sides)for(const side of dual?sides:[0]){
   const poles=[];
   for(let k=0;k<count;k++){
    const z=begin+pitch*(k+.5);
    poles.push([0,n*.032,z,dual?.031:.072,.033,pitch*.9,((k+flip)%2)^(n<0?1:0)?red:deep]);
    poles.push([0,n*.012,z,dual?.025:.053,.008,pitch*.31,steel]);
   }
   poles.push([0,n*.059,(begin+end)/2,dual?.034:.08,.017,end-begin,slate]);
   const m=batch(g,poles);m.position.x=side*.018;
   rows.push({m,n,side});if(n>0)cap(m,d.s+(begin+end)*.5,(end-begin)*.5);
  }
  return rows;
 }
 function wiggler(g,d,count){
  const walls=[];
  for(const n of sides){
   const rows=[];
   for(let j=0;j<count;j++){
    const z=(j-(count-1)/2)*d.mm/2000;
    rows.push([0,n*.046,z,.172,.048,.048,j%2?deep:red],[0,n*.085,z,.212,.024,.056,brass]);
   }
   rows.push([0,n*.116,0,.232,.03,d.l,slate]);
   const m=batch(g,rows);walls.push({m,n,side:0});if(n>0)cap(m,d.s,d.l/2);
  }
  return walls;
 }
 const shifters=[];
 for(const d of ntIDs){
  const {id,type,mm,l,s}=d,short=type==='MPW';
  const g=mount(s,d.name,id==='02U'?'apple':short?'wiggler':'ports');
  let rows=[];
  if(short)rows=wiggler(g,d,2*d.periods);
  else if(type==='segmented'){
   for(let j=0;j<4;j++){
    const z=.96*(j-1.5);rows.push(...magnetArray(g,d,z-.28,z+.28,20,true,j%2));
    if(j<3){
     const ps=group('PS'+(j+1),ch('phase'),[0,0,z+.48],null,g);
     shifters.push(ps);
     for(const n of sides){
      const coils=[];
      for(const k of sides){
       const x=k*.061;
       coils.push([0,n*.108,x,.085,.145,.091,slate],[0,n*.057,x,.149,.022,.11,navy]);
       for(let m=0;m<7;m++)coils.push([0,n*(.084+.013*m),x,.146,.011,.113,m===5?teal:brass]);
      }
      coils.push([0,n*.207,0,.33,.074,.28,teal],[0,n*.265,0,.305,.04,.25,navy]);
      const bank=batch(ps,coils);if(n>0)cap(bank,s+z+.48,.149);
     }
    }
   }
  }else if(type==='twin'){
   for(const n of sides)rows.push(...magnetArray(g,d,n*.992-.924,n*.992+.924,66,true,n>0?1:0));
  }else rows=magnetArray(g,d,-l/2,l/2,Math.round(l*2000/mm),type!=='IVU');
  if(!short){
   for(const n of sides){
    box(g,.116,0,n*l*.42,.05,.343,.061,steel);
    box(g,.029,-.126,n*l*.42,.217,.039,.067,navy);
    rod(g,.116,.19,n*l*.42,.031,.08,teal);
    box(g,n*.051,-.014,0,.006,.009,l,brass);
   }
   if(type==='IVU')shell(g,.096,l+.19,steel,.125);
  }
  post(g,.304,short?.196:.231,l*.78,-.166);
  const len=id==='02U'?4:short?7.8:9;
  if(id!=='02U'){
   const z=short?2.59:5.25;
   const m=shell(g,.012,len-z,steel,.29);m.position.z=(z+len)*.5;
   for(let i=0;i<5;i++)flange(g,lerp(z+.21,len-.21,i/4),.022,i%2?teal:brass,.004);
   for(const sign of sides)box(g,sign*.088,0,len,.087,.194,.198,teal);
  }
  ports.push(trace(active,[d.p,add(d.p,mul(d.t,len))],light,.8));ids.push({g,d,rows,len});
 }
 const diag=mount(D,'16W · 3PW','camera');wiggler(diag,{s:D,l:.494},3);
 const diagPipe=shell(diag,.011,2.24,steel,.32);diagPipe.position.z=3.35;
 for(const n of sides)box(diag,n*.024,0,3.72,.046,.105,.026,navy);
 box(diag,0,0,5.43,.211,.157,.037,slate);box(diag,0,0,5.404,.184,.128,.015,teal);
 const stored=channel(active,deep,176,.9,16),fresh=channel(active,orange,176,.9,17);
 const charge=channel(active,0x1870bd,1100,.93),photons=channel(active,light,572,.93,14);
 const pos=channel(active,teal,420,.94,14),neg=channel(active,violet,420,.92,14),aux=channel(active,red,242,.96,14);
 const channels=[stored,fresh,charge,photons,pos,neg,aux];
 const reference=trace(active,range(0,C,2417),deep,.6);
 const track1=trace(active,range(.5,L,721,v=>track(v).p),orange,.9);
 const bumped=[0,NT.T].map(t=>trace(active,range(-2.665,2.665,183,v=>offset(v,bump(v,t).x*.001)),deep,.89));
 const oscillating=trace(active,range(-1.988,1.988,1421,x=>ray(x,2270)),deep,.87);
 const bus=trace(active,[offset(NT.pickup,-.036),offset(NT.pickup,-.34,.13),offset(NT.feedback,-.34,.13),offset(NT.feedback,-.197,.04)],teal,.67);
 const scatter=series(151,(_,i)=>{
  const r=Math.sqrt(-2*Math.log(.024+.976*frac(i*.439+.582))),p=i*2.399963;
  return [r*Math.cos(p),r*Math.sin(p),Math.sin(i*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(i*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.00039,.153)+.31*ease(d,48,166);
 function drawBeam(s){
  const {loc,distance:d,inject,key,onID,sourceX:x}=s,r=width(d),z=s.s;
  const focus=key==='source'?s.u:key==='apple'?1-s.u:0;
  const sigma=clamp(r*.79,.00019,.017),h=lerp(sigma,.006,focus),v=lerp(sigma*.69,.000288,focus);
  function beam(newer){
   const span=key==='stabilise'?.008:clamp(d*.026,.0011,onID?.012:.116);
   const pts=scatter.map(([a,b,t])=>{
    const l=t*span;
    let p=ring.at(z+l);
    if(inject){
     const q=track(z+l);
     p=newer?s.damp?offset(z+l,s.x*.001):z+l<.5&&tr?tr.at(tr.C+z+l-.5):q.p:q.stored;
    }else if(onID)p=ray(x+l,2270);
    else if(s.mpw)p=wOrbit(s.mpw.x+l).p;
    else if(s.ps){
     const x=.28*(frac(3*s.f)-.5)+l;
     p=offset(9*L+x,1500*chicane13(x,s.ps.delay[1]).z);
    }
    const n=ring.frame(z+l).n;
    return add(p,[n[0]*a*h,b*v,n[2]*a*h]);
   });
   pulse(newer?fresh:stored,pts,r*(newer?1:inject?.79:1));
  }
  beam(false);if(inject)beam(true);
  if(d>1.21||key==='fill'||key==='stabilise'){
   const pts=[];
   const n=s.buckets,step=C/592,move=key==='fill'||key==='ports'||key==='topup'?s.u*45:0;
   for(let i=1;i<n;i++){
    const a=z-i*step+move;
    const t=key==='stabilise'?delayPS(i,s.u)*.009:0;
    if(d<47&&Math.min(i,592-i)*step>d*2.1)continue;
    pts.push(ring.at(a+t-.023),ring.at(a+t+.023));
   }
   pulse(charge,pts,Math.min(.214,r*.82));
  }
 }
 function injection(s){
  if(s.key==='current'){
   const a=[],b=[];
   for(let j=0;j<4;j++)for(let i=0;i<25;i++){
    const k=ntKickers[j],v=frac(i/25+s.u*2*(k.k>0?1:-1));
    (k.k>0?a:b).push(offset(k.s+(v-.5)*.3,-.047,.045));
   }
   pulse(pos,a,.009);pulse(neg,b,.009);
  }
  if(s.key==='topup'&&s.f>.83){
   const q=ease(s.f,.83,.993),a=lerp(-43,38,q);
   pulse(fresh,range(a-.95,a,14,z=>z<.5&&tr?tr.at(tr.C+z-.5):track(Math.max(z,.5)).p),.318);
  }
  if(['separation','track','bpm'].includes(s.key)){
   const v=s.key==='separation'?.718:s.key==='track'?1.903:2.665,signal=track(v).x/17.6;
   const pts=n=>series(23,u=>offset(v,n*(.018+.024*u*(1+n*signal)*s.u),0));
   pulse(pos,pts(1),.00073);pulse(neg,pts(-1),.00073);
  }
 }
 function lattice(s){
  const {key,loc,distance:d}=s;
  if(key==='lens'||key==='skew'||key==='chrom'||key==='middle'||key==='four'){
   const a=[],b=[],span=Math.min(12,d*.69);
   for(let i=0;i<142;i++){
    const z=loc+span*(i/141-.5),m=optics(z);
    if(key==='lens'){
     for(const n of sides){a.push(offset(z,n*.014*Math.sqrt(m.bx)));b.push(offset(z,0,n*.014*Math.sqrt(m.by)));}
    }else if(key==='skew'){
     const p=TAU*i/141,cos=Math.cos(s.u*Math.PI/4),sin=Math.sin(s.u*Math.PI/4),x=.03*Math.cos(p),y=.011*Math.sin(p);
     a.push(offset(7.4,x*cos-y*sin,y*cos+x*sin));
     b.push(offset(7.4,x,y));
    }else{
     const r=m.eta*.001*527;a.push(offset(z,r));b.push(offset(z,-r));
    }
   }
   pulse(pos,a,Math.min(d*.0033,.0083));pulse(neg,b,Math.min(d*.0033,.0083));
  }
  if(key==='bq'||key==='loss'){
   const z=key==='bq'?4.265:R-L+16.4077;
   if(loc<z)return;
   const rays=[];
   for(let k=0;k<6;k++){
    const v=z+(loc-z)*k/6;
    for(let i=0;i<32;i++)rays.push(add(ring.at(v),mul(ring.dir(v),frac(i/32+s.u)*(loc-v))));
   }
   pulse(photons,rays,.0033);
  }
 }
 function activeSources(s){
  const {key,u,distance:d}=s;
  if(key==='ports'||key==='long'||key==='hard'||key==='pair'){
   const pts=[];
   // All ten tangents are prolonged in the overview to show their direction.
   for(const {d:m,len}of ids){
    if(key!=='ports'&&m.id!==({long:'08U',hard:'09U',pair:'14U'}[key]))continue;
    for(let j=0;j<42;j++)pts.push(add(m.p,mul(m.t,(key==='ports'?26:len)*frac(j/42+u))));
   }
   pulse(photons,pts,Math.min(.36,.004*d));
  }
  if(s.mpw&&Math.abs(s.mpw.x)<.64){
   const {x}=s.mpw,light=[],locus=series(337,t=>wOrbit(.60*(t-.5)).p);
   for(let i=-19;i<20;i++){
    const z=i*.015+.0075,h=x-z;if(h<0||h>.189)continue;
    const p=wOrbit(z);
    for(let j=0;j<39;j++){
     const step=h*j/38;
     light.push(offset(4.5*L+z+step,p.z+step*p.slope));
    }
   }
   pulse(pos,locus,.000994);
   pulse(photons,light,.00124);
  }
  if(key==='segment'&&s.distance<6){
   const h=[];
   for(const centre of [-.96,0,.96]){
    for(let j=0;j<126;j++){
     const q=j/125;
     h.push(offset(9*L+centre+(q-.5)*.28,.038*Math.sin(TAU*(q-s.u)),.064));
    }
   }
   pulse(pos,h,.0038);
  }
  if(s.ps){
   const q=s.ps,flight=frac(3*s.f),rad=.046;
   const curved=series(173,t=>{
    const x=(t-.5)*.28;
    return offset(9*L+x,1500*chicane13(x,q.delay[1]).z);
   });
   const photon=series(135,t=>offset(9*L+.28*(t-.5)));
   const ellipse=t=>{const [a,b]=s13Wave(q.phi,t);return offset(9*L+.18,rad*a,rad*b);};
   pulse(pos,curved,.00115);pulse(photons,photon,.00152);
   pulse(neg,series(173,ellipse),.00161);
   pulse(aux,series(44,t=>mix(offset(9*L+.18),ellipse(flight),t)),.00226);
  }
 }
 function rf(s){
  const {key,u,loc}=s;
  if(key==='split'){
   const a=[];
   for(const m of ntRF){
    const centre=R-.565,branch=centre+(m.s<centre?-.884:.884);
    const route=[[centre,-1.13],[centre,-.84],[branch,-.84],[branch,-.604],[m.s,-.604],[m.s,-.299]];
    for(let j=0;j<42;j++){
     const v=frac(u+j/42)*5,k=Math.floor(v),w=v-k;
     a.push(offset(lerp(route[k][0],route[k+1][0],w),lerp(route[k][1],route[k+1][1],w),.29));
    }
   }
   pulse(photons,a,.013);return;
  }
  if(key==='mode'||key==='slots'){
   const z=ntRF[0].s,a=[],b=[];
   for(let j=0;j<11;j++)for(let k=0;k<36;k++){
    const t=k*TAU/36,r=(j+.5)/11,e=tm020(r).E;
    (e>0?a:b).push(offset(z+.115*e*Math.cos(TAU*u),r*.376*Math.sin(t),r*.376*Math.cos(t)));
   }
   pulse(pos,a,.0086);pulse(neg,b,.0086);
   if(key==='slots'){
    const q=series(144,t=>offset(z-.11,.381*rfNode*Math.sin(TAU*t),.381*rfNode*Math.cos(TAU*t)));
    pulse(photons,q,.006);
   }
   return;
  }
  if(key==='gain'||key==='rfphase'||key==='voltage'){
   const c=ntRF.reduce((a,b)=>Math.abs(a.s-loc)<Math.abs(b.s-loc)?a:b);
   if(Math.abs(loc-c.s)>.365)return;
   const a=[];
   for(let i=0;i<12;i++)for(let j=0;j<24;j++){
    const q=frac(i/12+2*s.u),r=.018+.012*(1-Math.cos(TAU*q));
    a.push(offset(c.s+.202*(q-.5),r*Math.cos(TAU*j/24),r*Math.sin(TAU*j/24)));
   }
   pulse(photons,a,.0039);
  }
 }
 function feedback(s){
  const {key,u}=s;
  const a=[],b=[];
  if(key==='hom'||key==='stabilise'){
   for(let i=0;i<9;i++){
    const dt=delayPS(i,key==='stabilise'?u:0);
    for(let j=0;j<15;j++){
     const w=lerp(-.16,.16,j/14);
     (dt>0?a:b).push(offset(s.loc+.59*(i-4)+dt*.012+w*.06,w*.076,.032*u));
    }
   }
   pulse(neg,a,.004);pulse(pos,b,.004);
  }
  if(key==='detector'||key==='correct'){
   const v=key==='detector'?NT.pickup:NT.feedback;
   for(let j=0;j<129;j++){
    const t=j/128,phase=TAU*(t*2-u*2);
    a.push(offset(v+.174*(t-.5),.034,.029*Math.sin(phase)));
    b.push(offset(v+.174*(t-.5),-.034,-.029*Math.sin(phase)));
   }
   pulse(pos,a,.00137);pulse(neg,b,.00137);
  }
 }
 const imager=(l,x=0,y=0)=>add(offset(D,x,y),mul(ring.dir(D),l));
 function image(s){
  const lines=[];
  for(let j=0;j<5;j++)for(let i=0;i<83;i++){
   const l=5.405*frac(i/83+s.u);
   lines.push(imager(l,(3.72-l)*(j-2)*.0095,0));
  }
  pulse(photons,lines,s.key==='profile'?.0031:.0098);
  if(s.key==='profile'||s.key==='choose')pulse(aux,scatter.slice(0,s.key==='choose'?151:Math.floor(151*ease(s.f,.12,.91))).map(([x,y])=>imager(5.405,.03*x,.00325*y)),.00186);
 }
 function emission(s){
  const {key,u,distance:d,sourceX:x}=s;
  if(['apple','polar','horizontal'].includes(key)){
   const v=u;
   const p=series(111,t=>{
    const a=TAU*(t+v);
    return rixsWorld([-1.995,.055*s.shift*Math.sin(a),.055*Math.cos(a)]);
   });
   pulse(pos,p,.00132);pulse(neg,series(32,t=>mix(rixsWorld([-1.995,0,0]),p[0],t)),.00171);return;
  }
  if(key==='bend'||key==='slip'||key==='stack'){
   const n=s.periods/71,span=clamp(d*.31,.061,.562),r=clamp(d*.055,.011,.083),k=key==='stack'?n:.226;
   if(key==='bend'){
    const h=1e-6,dr=mul(sub(ray(x+h,2270),ray(x-h,2270)),.5/h),pt=ray(x,2270);
    pulse(photons,series(149,t=>add(pt,mul(dr,t*.36*d))),width(d)*.874);
    return;
   }
   const p=series(201,t=>rixsWorld([x+span*t,-.002,Math.sin(TAU*(3*t-u*2))*r*k]));
   const out=series(18,(t,j)=>rixsWorld([x+span*t,r*t*Math.sin(j*2.38)*.51,r*t*Math.cos(j*2.38)*.73]));
   if(key==='stack'){
    // Compare the same coherent sum an energy E₁ / 71 above resonance.
    // The full 71-period field sum cancels in this channel.
    const m=Math.floor(s.periods+1e-8),phi=Math.PI/71;
    const amp=Math.sin(m*phi)/(71*Math.sin(phi));
    pulse(aux,series(201,t=>rixsWorld([x+span*t,r*.54,r*amp*Math.sin(TAU*(3*t-u*2)+(m-1)*phi)])),width(d)*.53);
   }
   pulse(photons,p,width(d)*(.65+n*.31));pulse(neg,out,width(d)*.44);
  }
  if(key==='share'||key==='exit'){
   const p=series(71,t=>rixsWorld([x-.228*t,0,0]));
   pulse(photons,p,width(d)*.83);
  }
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const roof of roofs){
   const dist=s?Math.abs(s.loc-roof.s):Infinity;
   roof.m.visible=!s||s.distance>22||Math.min(dist,C-dist)>roof.r+Math.max(.159,s.distance*.93);
  }
  for(const row of ids.at(-1).rows)row.m.position.z=row.side*row.n>0?(s?.shift||0)*.014:0;
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s)return;
  const {i,key}=s;reference.visible=!s.onID||s.sourceX>1.988;
  track1.visible=i<=11;bumped[0].visible=i<=5;bumped[1].visible=key==='tail';
  oscillating.visible=s.onID&&s.sourceX<1.989;
  bus.visible=i>=35&&i<=38;ports.forEach((m,j)=>{m.visible=key==='ports'||key==='exit'&&j===9;});
  drawBeam(s);
  if(i<=17)injection(s);
  if(i>=6&&i<=11||i===26)lattice(s);
  if(i>=18&&i<=25)activeSources(s);
  if(i>=27&&i<=33)rf(s);
  if(i>=34&&i<=38)feedback(s);
  if(key==='profile'||key==='camera'&&s.u>.5||key==='choose'&&s.f<.53)image(s);
  if(s.onID)emission(s);
 }
 const labels=[
  ['BPM-INJ02',.718],['K3',1.1],['BPM-INJ03',1.903],['K4',2.35],['K1–K4',.01],['BPM01',2.665],
  ['Q01 · Q02',3.88],['B01 · 5.625°',4.83],['S03 · S04',6.84],['Skew Q',7.4],['04W',L/2],['05U',L],
  ['348.843 m',C-1],['K1 · K2',C-1.1],['t + 2T',.5],['τₓ',.5],['h = 592',.5],['400 mA',.5],
  ['8 U + 2 W',4*L],['08U',4*L],['08W',4.5*L],['120 mm × 5',4.5*L],['09U',5*L],['13U',9*L],['Δφ',9*L],['14U',10*L],
  ['B04',R-4.83],['C16U',R-1.78],['1 → 4',R-1.891],['TM020',R-1.891],['HOM',R-1.891],['206 mm',R-1.891],
  ['RF2',R-1.007],['RF3 · RF4',R+.761],['1.9 GHz',NT.feedback],['BPM',NT.pickup],['LBBF',NT.feedback],['ΔE',NT.feedback],
  ['σₜ = 0.5 ps',NT.feedback],['16W · 3PW',D],['XPC',D],['BL02U',src-1.988],['121 × 5.8 µm',src-2],
  ['APPLE-II',src-1.988],['Δz',src-1.988],['Eₓ',src-1.988],['56 mm',src-1.84],['1.454 nm',src-1.55],
  ['71 × 56 mm',src+1.81],['853 eV',src+3.04],['BL02U · +4 m',src+4]
 ];
 labels.forEach(([name,z],i)=>{
  const small=i<4||i===15||i>=42&&i<=47;
  mark(name,name,i===40?imager(5.405,.025,.07):offset(z,0,small?.014:.087),ntStages[i],ntStages[i]);
 });
 update('',0,null);return {update,body,active,frames,dipoles,rfs,kickers,injBPM,ids,channels,shifters};
}
