import {SSRL,ssrlRing as ring,ssrlMagnets,ssrlRF,ssrlKickers,ssrlCorrectors,ssrlMonitors,ssrlStraights,ssrlIDs,ssrlPorts,offset,track,optics,bump,fanRays,oscillation,photon,exafsWorld,fill} from './ssrl-ring-orbit.js';
import {ssrlStages,ssrlState} from './ssrl-ring.js';
import {feedTR} from './ssrl-feed-orbit.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './ssrl-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,R,first}=SSRL;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'ssrl-'+k;
export function buildSsrlRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('SSRL · storage ring',null),active=group('SSRL · 3 GeV',null);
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
  for(const p of ssrlPorts){
   const delta=s-p.s;
   if(delta<0||delta>13.4)continue;
   const d=sub(ring.at(s),p.p),z=p.t[0]*d[2]-p.t[2]*d[0];
   if(Math.abs(z)<.264)return true;
  }
  return false;
 }
 for(const m of ssrlMagnets){
  const {s,l,type,name}=m;
  if(type==='B'){
   dipoles.push(m);
   // Broad bending yoke on a shared base, with photon slot.
   const steps=18;
   for(let j=0;j<steps;j++){
    const x=m.a+(j+.5)*l/steps,w=l/steps;
    for(const k of sides){
     row(x,-.014,k*.078,.302,.092,w,m.name==='BDM'?0x714499:0x1e7492);
     row(x,-.017,k*.155,.352,.062,w,m.name==='BDM'?0xd57022:0xb86a39);
     row(x,-.154,k*.092,.104,.186,w,slate);
     row(x,.011,k*.218,.407,.064,w,navy);
     row(x,.184,k*.151,.053,.082,w,steel);
     if(m.name==='BDM'?j%5===1:j<2||j>=16)row(x,.012,k*.261,.318,.023,w,teal);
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
 for(const z of ssrlMonitors){
  const r=z<.2?.049:.032;
  bpms.push(z);
  for(const a of sides){
   row(z,0,a*r,r*2,.018,.066,silver);
   for(const j of sides)row(z,j*.016,a*r*.775,.007,.012,.022,brass);
   row(z-.05,0,a*(r+.012),.111,.021,.021,teal);
  }
 }
 for(const z of ssrlCorrectors){
  for(const k of sides){
   row(z,0,k*.056,.174,.027,.133,0x208184);
   row(z,0,k*.088,.198,.034,.145,slate);
   for(const w of sides)row(z,w*.054,k*.032,.039,.019,.112,brass);
  }
 }
 for(const [j,parts] of blocks){
  for(let k=0;k<2;k++){
   const list=parts[k];if(!list.length)continue;
   const m=batch(body,list);m.name='SSRL · '+(j*2.36).toFixed(2);
   if(k)cap(m,(j+.5)*2.36,1.616);
  }
 }
 const pipe=kit.pipe(range(.10,C-1.17,4308),.0215,steel,body);Object.assign(pipe.material,glass(.211));
 for(const d of ssrlKickers){
  const g=mount(d.s,d.name,d.name==='K3'?'k3':'bump');kickers.push(g);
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
 for(const [j,z] of ssrlRF.entries()){
  const g=mount(z,'476.315 MHz · '+(j+1),j?'second':'bell'),rot=j%2?Math.PI/2:0;
  rfs.push(g);
  const bell=[[-.263,.065],[-.192,.065],[-.151,.077],[-.134,.127],[-.124,.178],[-.09,.212],[-.043,.229],[0,.232]];
  const metal=new T.MeshStandardMaterial({color:0xca7d42,roughness:.314,metalness:.578,side:T.DoubleSide});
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
  for(let i=0;i<3;i++){
   const out=group('HOM '+(i+1),ch('hom'),[0,0,0],null,g);out.rotation.z=.854+TAU*i/3;
   box(out,0,.313,0,.118,.228,.129,0xc5814e);
   box(out,0,.416,0,.142,.025,.153,steel);
   for(let j=0;j<5;j++)box(out,0,.452+.017*j,0,.163,.012,.174,j===4?navy:teal);
  }
  post(g,.204,.427,.446,-.511);
 }
 const shifters=[];
 for(const d of [-3.131,-.825,.825,3.131]){
  const g=mount(SSRL.D+d,'9S chicane','axes');shifters.push(g);
  for(const k of sides)box(g,0,k*.079,0,.226,.089,.18,Math.abs(d)>1?violet:teal);
 }
 for(const d of ssrlIDs){
  const g=mount(d.s,d.name,d.port===4?'wiggler':d.port==='12-1'?'firstivu':d.port==='12-2'?'secondivu':'ports'),n=2*d.n;
  const slot=d.port===4?.019:.016;
  ids.push(g);
  for(const a of sides){
   const bank=group(d.type+' · '+a,null,[0,0,0],null,g),rows=[];
   const l=d.l,r=slot;
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*l/n;
    rows.push([0,a*(r+.014),x,.065,.028,l/n*.948,(i%2===(a<0?1:0))?0xd24648:0x286bbb]);
    if(['EPU','W'].includes(d.type)){
     for(const j of sides)rows.push([j*.052,a*(r+.016),x,.026,.032,l/n*.948,Math.floor(i/2)%2?0x28758b:0xb56345]);
    }
    if(d.port===4&&i%2===0)rows.push([0,a*(r+.0298),x,.071,.003,l/n*.826,brass]);
   }
   rows.push([0,a*.058,0,.142,.031,l,slate],[0,a*.089,0,.17,.024,l,teal]);
   const risers=Math.max(2,Math.round(d.l/1.87));
   for(let i=0;i<risers*4;i++)rows.push([0,a*.106,l*((i+.5)/(risers*4)-.5),.19,.016,.031,navy]);
   if(d.port===4){
    for(let i=0;i<n;i++){
     const z=d.l*((i+.5)/n-.5);
     rows.push([0,a*.046,z,.129,.021,.092,brass],[0,a*.117,z,.171,.022,.075,i%2?slate:navy]);
    }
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
 for(const src of ssrlPorts){
  const L=src.name==='BL4'?10:src.type==='BM'?4.1:9.65,end=add(src.p,mul(src.t,L));
  const beam=trace(active,[src.p,end],light,.818);
  if(src.name==='BL4'){
   const tube=kit.pipe([photon(0),photon(10)],.007,steel,body);Object.assign(tube.material,glass(.182));
  }
  ports.push({beam,src,L});
 }

 const stored=channel(active,deep,332,.988,17),fresh=channel(active,orange,332,.985,18),train=channel(active,blue,966,.91);
 const photons=channel(active,light,916,.955,14),pos=channel(active,teal,547,.936,14),neg=channel(active,violet,517,.947,14),aux=channel(active,red,459,.926,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];
 const guide=trace(active,range(0,C,7624),deep,.69);
 const track1=trace(active,range(0,C,7733,z=>track(z).p),orange,.819);
 const orbit=trace(active,range(-1.15,1.15,1597,z=>oscillation(z,18).p),deep,.842);
 const scatter=series(125,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000126,1.86);
 function bunch(s){
  const {i,loc,u,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.681,.000119,.135);
  if(s.meter){
   const {x,station,current,bucket,relative}=s.meter;
   const q=ring.frame(station),tail=fill.slice(1).map(j=>ring.at(x-j*C/SSRL.h));
   pulse(train,tail,.524);
   pulse(fresh,[ring.at(x)],1.26);
   // Brackets outside the orbit show the sampling point, not another bunch.
   const ticks=[];
   for(const sign of sides)for(let n=0;n<17;n++)ticks.push(add(q.p,mul(q.n,sign*(1.9+n*.143))));
   pulse(pos,ticks,.27);
   const glow=Math.max(0,1-Math.abs(relative-Math.round(relative))*2);
   if(current>0&&glow>.01)pulse(aux,[q.p],(.48+Math.sqrt(current)*.26)*glow);
   return;
  }
  const span=clamp(.031*d,.00063,onID?.00855:.148);
  const n=ring.frame(loc).n;
  for(const k of inject?[0,1]:[0]){
   const a=scatter.map(([a,b,c])=>{
    const z=s.s+span*c;
    let p=ring.at(z);
    if(inject)p=s.settle||s.damp?offset(z,.001*(k?s.x:s.bumped)):k?z<0?feedTR.at(feedTR.C+z):track(z).p:track(z).stored;
    if(onID)p=oscillation(X+span*c,s.scale).p;
    if(s.ray&&X>1.15)p=ring.at(src+X+span*c);
    return [p[0]+r*a*n[0],p[1]+r*b*.369,p[2]+r*a*n[2]];
   });
   pulse(k?fresh:stored,a,w*.906);
  }
  
  if(s.pulses){
   const x=s.loc;
   pulse(train,fill.slice(1).map(j=>ring.at(x-j*C/372)),.543);
   pulse(fresh,range(x-.14,x+.14,7),1.39);

   if(i===24){
    const b=[];
    for(const {src,L} of ports)for(let h=0;h<22;h++)b.push(add(src.p,mul(src.t,L*frac(u*1.6+h*.019))));
    pulse(photons,b,.611);
   }
  }
 }
 function magnet(s){
  const {i,u,distance:d,loc}=s,w=width(d),a=[],b=[],p=[];
  if(i===0)for(const k of sides)for(let j=0;j<45;j++){
   const x=s.x*.001,r=j/45;
   (k>0?a:b).push(offset(.1658,.029*k,.018+r*(.033+k*x)));
  }
  if(i===2||i===12||i===13){
   for(const k of ssrlKickers)for(let j=0;j<41;j++){
    const x=k.s+(frac(j/41+k.pol*u*2.12)-.5)*k.l;
    (k.pol>0?a:b).push(offset(x,.014,.017));
   }
   if(i===13)for(let j=0;j<=345;j++){
    const z=lerp(-13.2,10.8,j/345);a.push(offset(z,.082*bump(z)));
   }
   if(i===2)for(let j=0;j<115;j++){
    const t=j/114,z=.742+.181*t;
    a.push(offset(z,.016*t*t*Math.sin(TAU*u)));b.push(offset(z,0,.016*t*t*Math.cos(TAU*u)));
   }
  }else if(i===7||i===8||i===6){
   for(let j=0;j<113;j++){
    const t=j/112,z=loc+(t-.5)*.318;
    for(const k of sides){
     const r=.01+.004*Math.cos(TAU*u),x=.001*s.x;
     const deflect=i===6?k*.009:(i===7?-1:1)*24*(x+k*r)**2;
     (k>0?a:b).push(offset(z,x+k*r+deflect*t*t));
    }
   }
  }else if([4,5,10,16].includes(i)){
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
   for(const k of sides){a.push(offset(z,k*r.sx*1.3e-4));b.push(offset(z,0,k*r.sy*4.85e-3));}
   if([14,15,17,18,20,21,22,23].includes(i))for(const {src,L} of ports)if(Math.abs(src.s-loc)<5) p.push(add(src.p,mul(src.t,t*L*frac(u*.95+.04))));
  }
  pulse(pos,a,Math.min(.042,w*.776));pulse(neg,b,Math.min(.042,w*.771));pulse(photons,p,w*.755);
 }
 function rf(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[],p=[];
  for(let k=0;k<4;k++){
   const z=ssrlRF[k];
   const v=i===28?Math.sin(s.r):i===27?Math.sin(SSRL.phi):Math.sin(u*TAU+.617);
   for(let row=-2;row<=2;row++)for(let j=0;j<12;j++){
    const t=frac(j/12+(v>0?1:-1)*u*2.3);
    (v>0?a:b).push(offset(z+.237*(t-.5),row*.015,.118*Math.abs(v)));
   }
   if((i===26||i===30)&&k<2)for(let j=0;j<95;j++){
    const t=.168+.283*(1-frac(u*1.62+j*.003));p.push(offset(z,k?t:0,k?0:t));
   }
  }
  if(i===29)for(let k=0;k<3;k++)for(let j=0;j<75;j++){
   const h=.854+TAU*k/3,v=.17+.347*frac(u*1.2+j*.0043);
   p.push(offset(ssrlRF[0],v*Math.sin(h),v*Math.cos(h)));
  }
  pulse(pos,a,Math.min(.016,w*.74));pulse(neg,b,Math.min(.016,w*.714));pulse(photons,p,w*.78);
 }
 function wiggler(s){
  const {i,X,u,distance:d}=s,w=width(d),a=[],b=[],p=[],c=[];
  for(let j=0;j<211;j++){
   const t=j/210,x=X+(t-.5)*Math.min(.73*d,.637);
   if(i<49){
    const o=oscillation(x,s.scale);
    a.push(o.p);b.push(exafsWorld([x,o.b*.009,0]));
   }
   if(i>=48&&s.ray){
    const v=lerp(Math.max(SSRL.launch,X-.31*d),X,t);
    p.push(photon(v));
    if(i<=51)for(const k of [0,1])c.push(photon(v,.004*k));
   }
  }
  if(i>=42&&i<=48)for(const {v,dx,angle,start,z} of fanRays(X,s.scale)){
   for(let j=0;j<19;j++){
    const t=.56+.44*j/18;
    p.push(exafsWorld([v+dx*t,0,lerp(start,z,t)]));
   }
  }
  pulse(pos,a,w*.603);pulse(neg,b,w*.66);pulse(photons,p,w*.901);pulse(aux,c,w*.519);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>8||Math.min(d,C-d)>r+Math.max(.119,s.distance*.825);
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s)return;
  const {i}=s;guide.visible=i<40||i>50;track1.visible=i<34;orbit.visible=i>=39&&i<=46;
  ports.forEach(({beam,src})=>beam.visible=i===24||i===21&&src.name.startsWith('BL12-'));
  bunch(s);
  if(i<=23)magnet(s);
  if(i>=25&&i<=31)rf(s);
  if(i>=40)wiggler(s);
 }
 const names=['BPM','QF','H / V','QD','BND','10.59°','K₁','SD','SF','QFC','B2','QF','K3','3S','BL7','14 DBA','B34','9S','12-1','Q','12-2','10 mrad','BL5','BL17','SPEAR3','18S','476 MHz','Cu','φₛ','HOM','RF2','3.2 MV','U₀','781 ns','Qₓ','7 nm','372','4 × 69','60.9 ns','16S','2 T','e⁻','Bᵧ','230 mm','K / γ','γ','12 keV','20','−4 mrad','Cu K','4-1 / 4-2','0.75 mrad','BND','BL4-1'];
 ssrlStages.forEach((id,i)=>{
  const v=ssrlState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.004,.254),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,dipoles,kickers,ids,rfs,bpms,ports,waveguides,shifters};
}
