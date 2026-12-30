import {PF,pfMagnets,pfRing as ring,pfRF,pfKickers,pfIDs,pfPorts,pfPoles,switchKickers,B16,track,offset,bump,vertical,bl14World,optics} from './pf-ring-orbit.js';
import {pfStages,pfState,bunchCurrent,tuneSignal,leak} from './pf-ring.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './pf-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src}=PF;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'pf-'+k;
export function buildPfRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('KEK · PF 2.5 GeV',null),active=group('PF · injection and light',null);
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

 // Plan angles are negative in this counter-clockwise ring.
 // A mounted group has local +x pointing inward. The outer return
 // yoke leaves a tangent channel for each extracted photon beam.
 const lenses=pfMagnets,points=pfPorts;
 function block(m){
  const {type,name,s,l}=m;
  const g=mount(s,name,type==='B'?'bend':type==='Q'?'quad':'sext');
  const low=[],high=[];
  const mid=ring.frame(s);
  const open=points.some(p=>{
   const ds=(s-p.s+C)%C;
   if(ds>11||ds<.45)return false;
   const r=sub(mid.p,p.p),a=p.t[0]*r[2]-p.t[2]*r[0];
   return a<=-.015&&a>-.28;
  });
  function skin(x,y,z,w,h,d,c,roll=0,heading=0){
   if(open&&x<-.017&&type!=='B'){
    const height=(Math.abs(h*Math.cos(roll))+Math.abs(w*Math.sin(roll)))/2;
    if(Math.abs(y)<1e-5){
     if(height<.019)return;
     for(const n of sides)(n>0?high:low).push([x,n*(height+.019)*.5,z,w,height-.018,d,c,0,heading]);
     return;
    }
    if(Math.abs(y)<height+.019)y=Math.sign(y)*(height+.019);
   }
   (y>.0001?high:low).push([x,y,z,w,h,d,c,roll,heading]);
  }
  if(type==='B'){
   dipoles.push(g);
   for(let j=0;j<12;j++){
    const f=ring.frame(m.a+(j+.5)*l/12),d=sub(f.p,mid.p),w=-d[0]*mid.n[0]-d[2]*mid.n[2],z=d[0]*mid.t[0]+d[2]*mid.t[2],h=mid.theta-f.theta;
    const row=(r,y,W,H,c)=>skin(w+r*Math.cos(h),y,z-r*Math.sin(h),W,H,l/12*.999,c,0,h);
    for(const n of sides){
     row(-.015,n*.056,.219,.056,0x237491);row(-.018,n*.101,.316,.031,brass);
     row(.011,n*.151,.394,.062,0x254760);row(.173,n*.077,.071,.154,slate);
     row(-.134,n*.058,.032,.061,copper);
    }
   }
  }else{
   const count=type==='S'?6:4;
   for(let j=0;j<count;j++){
    const a=(j+.5)*TAU/count,cs=Math.cos(a),sn=Math.sin(a);
    const radial=(r,w,h,d,c)=>skin(r*cs,r*sn,0,w,h,d,c,a);
    radial(.063,.062,.142/count,l*.941,type==='S'?0x965636:m.pol>0?teal:blue);
    radial(.106,.031,.336/count,l*.879,copper);radial(.145,.031,.658/count,l*.965,slate);
   }
   for(const n of sides){
    skin(0,n*.176,0,.387,.032,l,navy);
    skin(n*.174,n*.082,0,.037,.165,l*.982,steel);
   }
  }
  batch(g,low);cap(batch(g,high),s,l/2);
  const rack=[[0,-.224,0,.414,.046,l,slate],[0,-.268,0,.357,.041,l,teal]];
  for(const n of sides)rack.push([0,-.409,n*l*.311,.201,.259,l*.231,steel],[0,-.555,n*l*.311,.303,.031,l*.284,navy]);
  batch(g,rack);
 }
 for(const m of lenses)block(m);
 const pipe=(a,b,r=.024)=>{const m=kit.pipe(range(a,b,Math.ceil((b-a)*7)+1),r,steel,body);Object.assign(m.material,glass(.167));};
 pipe(.10,C-1.01);
 for(const d of pfKickers){
  const g=mount(d.s,'Injection · '+d.name,d.name==='K3'?'kick':d.name==='K4'?'restore':'three');
  const ceramic=shell(g,.049,d.l,0x70b9ce,.198);ceramic.scale.y=.599;
  for(const n of sides){
   const rows=[[0,n*.045,0,.159,.024,d.l,d.pol?teal:steel],[0,n*.069,0,.193,.019,.273,brass]];
   for(let j=0;j<14;j++)rows.push([0,n*.091,-.132+(j+.5)*.264/14,.218,.031,.016,j%2?navy:slate]);
   for(const w of sides)rows.push([w*.089,n*.028,0,.015,.056,.273,steel]);
   const slab=batch(g,rows);if(n>0)cap(slab,d.s,d.l/2);
   const f=flange(g,n*(.5*d.l+.004),.053,steel,.003);f.scale.y=.68;
   rod(g,.131,-.064,n*.069,.023,.081,teal,'x');
  }
  post(g,.306,.234,.251,-.136);kickers.push(g);
 }
 for(const z of [.286,2.514,4.94,6.63,54.71,58.334,59.46,136.93]){
  const g=mount(z,'BPM · '+z,'bpm');
  for(const n of sides){
   flange(g,n*.039,.038,slate,.003);
   rod(g,n*.041,0,0,.007,.018,brass,'x');rod(g,0,n*.042,0,.007,.021,brass);
  }
  bpms.push(g);
 }
 // PF single-cell copper cavities with two SiC beam ducts and
 // four side ports for RF power, a movable tuner and fixed tuners.
 for(const {s,name} of pfRF){
  const g=mount(s,name,({RF1:'rf1',RF2:'rf2',RF3:'copper',RF4:'balance'})[name]);
  const points=[[-.203,.071],[-.146,.076],[-.103,.104],[-.089,.167],[-.076,.202],[-.031,.226],[0,.228]];
  const meridian=points.concat(points.slice(0,-1).reverse().map(([z,r])=>[-z,r]));
  for(const j of [0,1]){
   const geo=new T.LatheGeometry(meridian.map(([z,r])=>new T.Vector2(r,z)),43,(j+.5)*Math.PI,Math.PI).rotateX(Math.PI/2);
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xc46a3d,side:T.DoubleSide,metalness:.424,roughness:.318}));
   g.add(m);if(!j)cap(m,s,.211);
  }
  for(const n of sides){
   for(let j=0;j<6;j++)flange(g,n*(.213+j*.035),.084,j%2?navy:0x395463,.0168);
   flange(g,n*.421,.094,steel,.012);
   rod(g,n*.253,0,0,.061,.114,slate,'x');rod(g,n*.328,0,0,.049,.051,brass,'x');
   const t=rod(g,0,n*.26,0,.061,.144,steel);if(n>0)cap(t,s,.116);
   const head=rod(g,0,n*.352,0,.075,.062,teal);if(n>0)cap(head,s,.113);
   rod(g,.216*n,.151,.09,.018,.113,teal,'z');
  }
  box(g,.446,.074,0,.174,.296,.186,steel);
  box(g,.448,.276,0,.132,.124,.137,teal);
  post(g,.232,.394,.356,-.421);rfs.push(g);
 }
 const polarRows=[],selectors=[];
 // This local bump belongs to BL-16. It does not fire the injection kickers.
 for(const k of switchKickers){
  const g=mount(k.s,'BL-16 · '+k.name,'flip');
  selectors.push(g);
  for(const t of sides){
   const pole=box(g,0,.046*t,0,.155,.029,k.l,teal);
   const wind=box(g,0,.071*t,0,.194,.019,k.l*.88,brass);
   const capstone=box(g,0,.093*t,0,.217,.025,k.l,navy);
   if(t>0)for(const obj of [pole,wind,capstone])cap(obj,k.s,.091);
   box(g,t*.102,0,0,.02,.171,k.l,slate);
  }
  post(g,.216,.14,.163,-.17);
 }
 const forces=[];
 for(const g of rfs){
  const a=new T.ArrowHelper(new T.Vector3(0,0,1),new T.Vector3(0,.034,0),.14,light,.036,.025);
  a.name='qE';g.add(a);forces.push(a);
 }
 const backward=new T.Vector3(0,0,-1),along=new T.Vector3(0,0,1);
 for(const d of pfIDs){
  const {s,name,l,n,type,mm,i}=d;
  const g=mount(s,name,i===16?name.endsWith('1')?'elliptic':'flip':i===17?'sgu':i===2?type==='U'?'beam':'split':type==='VW'?'coils':type==='SGU'?'short':type==='MPW'?'mpw':'epu');
  const rows=[];
  if(type==='VW'){
   for(const sign of sides){
    if(sign>0)shell(g,.344,1.294,silver,.114);
    flange(g,sign*.648,.353,slate,.019);
    flange(g,sign*.666,.087,teal,.011);
    rod(g,sign*.221,.273,0,.074,.389,slate);
    rod(g,sign*.221,.506,0,.101,.066,teal);
    for(const pole of pfPoles){
     const c=pole.h===0?steel:(pole.h>0)===(sign>0)?red:blue;
     const a=box(g,sign*.074,0,pole.z,.082,.137,pole.l,c);
     if(sign<0)cap(a,s,.576);
     for(const t of sides){
      const coil=box(g,sign*.107,t*.09,pole.z,.133,.026,.146,brass);
      if(sign<0)cap(coil,s,.576);
     }
     const yoke=box(g,sign*.179,0,pole.z,.058,.244,.144,navy);if(sign<0)cap(yoke,s,.576);
    }
   }
   post(g,.199,.531,.856,-.38);
  }else{
   const small=type==='SGU',epu=type==='EPU',h=small?.028:type==='MPW'?.071:.057,H=h-.017;
   if(small)shell(g,.104,l+.025,steel,.149);
   for(const sign of sides){
    for(const bank of epu?sides:[0]){
     const bars=[],pitch=mm*.0005;
     for(let j=0;j<2*n;j++){
      const z=-n*pitch+(j+.5)*pitch,c=(j%2===0)===(sign>0)?red:blue;
      bars.push([bank*.039,h*sign,z,epu?.073:.142,2*H,.953*pitch,c]);
     }
     const a=batch(g,bars);
     if(sign>0)cap(a,s,l*.5);
     if(i===16)polarRows.push({m:a,n:bank*sign,i:name.endsWith('1')?1:2});
    }
    const plate=box(g,0,sign*(h+H+.028),0,.198,.042,l,teal);
    if(sign>0)cap(plate,s,l*.5);
    for(const k of sides)rows.push([k*.113,-.208,sign*l*.372,.028,.079,.124,steel]);
    rows.push([.172,.031,sign*l*.372,.062,.384,.078,navy],[.021,-.184,sign*l*.372,.33,.056,.094,slate]);
    rod(g,.172,.24,sign*l*.372,.034,.094,teal);rod(g,.172,.304,sign*l*.372,.029,.033,brass);
   }
   batch(g,rows);post(g,.276,.337,l*.816,-.26);
  }
  ids.push({d,g});
 }
 for(const p of pfPorts){
  const d=p.type==='ID',n=d?10:5.2,first=d?2.01:.22;
  const g=group('BL'+p.i+' · '+p.type,ch('ports'),p.p,p.t,body);
  const m=shell(g,.0096,n-first,steel,.247);m.position.z=(first+n)*.5;
  if(!(p.i===14&&d)){
   for(const k of sides)box(g,0,k*.063,n,.151,.096,.157,teal);
   for(let j=0;j<3;j++)flange(g,n-.366-.141*j,.019,slate,.003);
   box(g,0,-.277,n,.124,.288,.165,steel);
  }
  const beam=trace(active,[p.p,add(p.p,mul(p.t,n))],light,.71);ports.push({p,g,beam,n});
 }
 const stored=channel(active,deep,185,.96,16),fresh=channel(active,orange,182,.92,17),train=channel(active,blue,600,.96);
 const photons=channel(active,light,633,.958,14),pos=channel(active,teal,457,.94,14),neg=channel(active,violet,434,.9,14),aux=channel(active,red,361,.96,13);
 const dense=channel(active,0x008fbe,250,1,19),ghosts=channel(active,0x1698be,118,.8,18);
 const isolated=channel(active,0xf17318,1,1,24),halo=channel(active,0xffc340,1,.39,23);
 const channels=[stored,fresh,train,photons,pos,neg,aux,dense,ghosts,isolated,halo];
 const guide=trace(active,range(0,C,1602),deep,.63);
 const track1=trace(active,range(0,81,1271,t=>track(t).p),orange,.882);
 const bumpLine=trace(active,range(-8.3,6.4,279,t=>offset(t,.001*bump(t))),deep,.89);
 const wiggle=trace(active,range(-.457,.455,101,t=>vertical(t).p),deep,.97);
 const ray=trace(active,[bl14World([0,0,0]),bl14World([10,0,0])],light,.881);
 const scatter=series(153,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000343,.152);
 function beam(s){
  const {i,u,loc,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.754,.000159,.019);
  const span=clamp(.025*d,.0013,onID?.009:.143);
  const n=ring.frame(loc).n;
  for(const k of inject?[0,1]:[0]){
   const a=scatter.map(([a,b,c])=>{
    const l=c*span,z=s.s+l;
    let p=ring.at(z);
    if(inject){
     const t=track(z);p=k?s.damp?offset(z,s.x*.001):z<0&&tr?tr.at(tr.C+z):t.p:t.stored;
    }
    if(onID)p=vertical(X+l).p;
    if(s.select)p=offset(z,13*s.select.orbit(z-B16));
    return add(p,[a*r*n[0],b*r*.524,a*r*n[2]]);
   });
   pulse(k?fresh:stored,a,w*.911);
  }
  if(i>=23&&i<=25){
   // An empty slot must be visible between pulses. Interpolate bucket charge
   // between fills, independently of the illustrative azimuthal motion.
   const shift=i===25?106*C/PF.slots+22*(s.f-.88):22*(i-23+u),posAt=j=>ring.at(s.s-j*C/PF.slots+shift);
   const main=[],last=[];
   for(let j=0;j<s.buckets;j++){
    if(i===24&&j===220)continue;
    if(i===24&&j>=131)last.push(posAt(j));else main.push(posAt(j));
   }
   stored.visible=false;
   pulse(dense,main,.238+.038*s.hybrid);
   if(s.hybrid<1){
    ghosts.material.opacity=.95*(1-s.hybrid);
    pulse(ghosts,last,.234*Math.sqrt(1-s.hybrid));
   }
   if(i===24){
    const point=[posAt(220)],scale=Math.sqrt(s.hybrid);
    pulse(isolated,point,.238+.61*scale);
    pulse(halo,point,.24+1.27*scale);
   }
   return;
  }
  if(d>1.26&&!s.onID&&!s.select){
   const pts=[],step=C/PF.slots;
   for(let j=0;j<s.buckets;j++){
    const z=s.s-j*step;
    if(!bunchCurrent(j,s.hybrid))continue;
    pts.push(ring.at(z-.025),ring.at(z+.025));
   }
   pulse(train,pts,w*.79);

  }
 }
 function injection(s){
  const {i,f,u,distance:d}=s,w=width(d);
  if(i<8||i===26||i===27){
   const a=[],b=[];
   for(const k of pfKickers){
    if(!k.pol)continue;
    for(let j=0;j<26;j++){
     const q=frac(j/26+k.pol*u*2.3);
     (k.pol>0?a:b).push(offset(k.s+(q-.5)*.272,.049,.058));
    }
   }
   pulse(pos,a,Math.min(.017,w));pulse(neg,b,Math.min(.017,w));
  }
  if(i===25&&f>.798){
   const a=22*(f-.88)-35.2*(1-ease(f,.798,.88));
   pulse(fresh,range(a-.615,a,21,z=>z<0&&tr?tr.at(tr.C+z):track(Math.max(z,0)).p),.373);
  }
  if(i===28||i===29||i===30){
   const k=i===30?s.corr:0,pts=[],origin=[];
   for(let j=0;j<162;j++){
    const z=2.514+d*.653*(j/161-.5),f=TAU*j/161;
    const q=.019*Math.cos(f*3-TAU*u);
    pts.push(offset(z,q*(1-.922*k)));origin.push(offset(z,q));
   }
   pulse(neg,origin,.821*w);pulse(pos,pts,.942*w);
  }
 }
 function lattice(s){
  const {i,u,loc,distance:d}=s,w=width(d),a=[],b=[];
  if(i===5||i===15||i===16||i===17||i===18||i===10){
   for(let j=0;j<173;j++){
    const z=loc+(j/172-.5)*Math.min(.852*d,7.7),m=optics(z);
    if(i===15){
     const q=.021*Math.sin(TAU*z/.12);
     a.push(offset(z,q));b.push(offset(z+.051,q+.019*Math.cos(TAU*z/.12)));
    }else if(i===17){
     for(const n of sides){a.push(offset(z,n*.019-.008*(j/172)**2));b.push(offset(z,n*.019));}
    }else if(i===5){
     const q=ring.frame(loc),t=lerp(0,.75,j/172);a.push(add(q.p,mul(q.t,t)));
    }else{
     for(const n of sides){
      a.push(offset(z,n*Math.sqrt(m.bx)*(i===10?.005:.008)));
      b.push(offset(z,0,n*Math.sqrt(m.by)*(i===10?.005:.008)));
     }
    }
   }
  }
  pulse(i===5?photons:pos,a,Math.min(.0071,w*.664));pulse(neg,b,Math.min(.0071,w*.663));
  if(i===31){
   const pts=[];
   for(const {p,n} of ports)for(let j=0;j<21;j++)pts.push(add(p.p,mul(p.t,n*frac(u+j/21))));
   pulse(photons,pts,.117);
  }
  if(i===34){
   const h=s.select;
   // Show the closed orbit, two photon tangents and which one is on axis.
   const track=range(-3.84,3.84,403,x=>offset(B16+x,13*h.orbit(x)));
   const width=Math.min(.018,w*.76),m=TAU*s.f*4;
   pulse(pos,track,width*.723);
   const upstream=[],downstream=[],coils=[];
   for(const [x,ang,points,sign] of [[-1.694,h.a,upstream,1],[1.694,h.b,downstream,-1]]){
    for(let j=0;j<298;j++){
     const t=j/297,y=lerp(x,6.42,t),amp=Math.min(.05,d*.012)*(1-.87*Math.abs(ang/.0003));
     const k=9*t*TAU-m;
     const r=t<.22?0:amp*Math.min(1,(t-.22)*7);
     points.push(offset(B16+y,13*(h.orbit(x)+(y-x)*ang)+r*Math.cos(k),sign*r*Math.sin(k)));
    }
   }
   for(const [j,k] of switchKickers.entries()){
    const kick=h.kicks[j];
    if(Math.abs(kick)<.000003)continue;
    for(let q=0;q<37;q++)coils.push(offset(k.s+(.5-frac(q/37+2*u))*.116,Math.sign(kick)*.063,.026));
   }
   pulse(photons,upstream,width*(1-.53*h.u));pulse(neg,downstream,width*(.47+.53*h.u));pulse(aux,coils,width*.74);
  }
  if([8,9,11,12,32,33,35].includes(i)){
   const p=[],q=ids.reduce((t,{d})=>Math.abs(d.s-loc)<Math.abs(t.s-loc)?d:t,ids[0].d),h=drag(s);
   for(let j=0;j<253;j++){
    const f=j/252,t=(f-.5)*Math.min(d*.672,.811),r=(loc-q.s+t)*TAU/(q.mm/1e3);
    p.push(offset(loc+t,.012*Math.cos(r),h*.012*Math.sin(r)));
   }
   pulse(pos,p,Math.min(.006,w*.669));
   pulse(photons,range(loc,loc+.435,72),Math.min(.012,w*.805));
  }
 }
 function drag(s){return s.i===33?s.u:s.i===34?1:s.i===12||s.i===8?.62:0;}
 function rf(s){
  const {i,u,distance:d,loc}=s,a=[],b=[];
  const z=pfRF.reduce((r,q)=>Math.abs(q.s-loc)<Math.abs(r.s-loc)?q:r,pfRF[0]).s;
  for(let j=0;j<216;j++){
   const k=TAU*j/216,f=frac(j/216+u*2);
   if(i===40){
    const r=.076+.009*Math.cos(7*k+TAU*u);
    (Math.cos(7*k)>0?a:b).push(offset(z+.193+f*.227,r*Math.sin(k),r*Math.cos(k)));
   }else{
    const direction=Math.sin(s.phase);
    const y=.012*(Math.floor(j/18)-5.5),x=z+Math.sign(direction)*.138*(frac(j/18+u*2)-.5)*2;
    (direction>=0?a:b).push(offset(x,0,y));
   }
  }
  pulse(pos,a,width(d));pulse(neg,b,width(d));
 }
 function lightFan(s){
  const {i,distance:d,u,X}=s,w=width(d),a=[],b=[];
  if(i===43||i===44||i===45){
   for(const m of pfPoles.filter(d=>d.h)){
    for(let j=0;j<47;j++){
     const x=.041*(frac(j/47+u*Math.sign(m.h)*2)-.5);
     (m.h>0?a:b).push(offset(src+m.z,x,.008));
    }
   }
   pulse(pos,a,w*.731);pulse(neg,b,w*.731);
   if(i===45){
    // The straight row gives a fixed 0 mm reference under the central pole.
    pulse(aux,range(-.26,.26,47,t=>offset(src+t,0,0)),.00059);
   }
  }
  if(i>=45&&X>=0){
   const pts=[],off=[];
   for(let j=0;j<117;j++){
    const t=j/116,z=lerp(X,X+.513*d,t);
    if(i===46){
     pts.push(bl14World([z,.004*Math.sin(TAU*u*2-3*TAU*t),0]));
    }else pts.push(bl14World([z,0,0]));
    if(i<=47&&j%5===0)off.push(bl14World([z,t*.011*Math.sin(j*2),t*.0017*Math.cos(j*2)]));
   }
   pulse(photons,pts,w*.774);if(i!==45)pulse(aux,off,w*.462);
  }
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,x,r,s:z} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>14||Math.min(d,C-d)>r+Math.max(.117,s.distance*.81);
  }
  for(const row of polarRows)row.m.position.z=row.n*(row.i===1?1:-1)*(s&&(s.i===33||s.i===34)?drag(s):0)*.007;
  forces.forEach((arrow,j)=>{
   arrow.visible=!!s&&(j===0?s.i===13:j===1?s.i===14:j===2?(s.i>=37&&s.i<=39):s.i===41);
   if(!arrow.visible)return;
   const g=Math.sin(s.phase),length=.315*Math.abs(g);arrow.visible=length>.002;
   arrow.setDirection(g>=0?along:backward);arrow.position.z=-.1575*g;
   arrow.setLength(length,Math.min(.027,.33*length),Math.min(.025,.32*length));
  });
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s)return;
  const {i}=s;guide.visible=i<43;track1.visible=i<=18;bumpLine.visible=i<=7||i===26||i===27;
  wiggle.visible=s.onID;ray.visible=i>=45;
  ports.forEach(({beam})=>{beam.visible=i===31;});
  beam(s);
  if(i<=7||i>=25&&i<=30)injection(s);
  if(i>=5&&i<=18||i>=31&&i<=35)lattice(s);
  if(i===13||i===14||i>=36&&i<=41)rf(s);
  if(s.onID)lightFan(s);
 }
 const names=['S2','BPM','K3','Q263','Q264','B27','K4','K1 · K3 · K4',
  'U28','SGU01','βᵧ','U02-1','U02-2','RF1','RF2','MPW05','Q051','S051','FODO','187 m','625 ns','νₓ',
  'τₓ','250 / 312','50 mA','450 mA','ΔI','Δt','BPM','FFT','νₓ','PF','U16-1','Δz','U16-2','SGU17','U₀',
  'RF3','500.1 MHz','φₛ','SiC','RF4','BL-14','3 / 5','5 T','6 mm','Eᵧ','20.8 keV','VW14','17.8 keV','BL-14C2'];
 pfStages.forEach((id,i)=>{
  const v=pfState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.073*v.distance,.008,.117),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,dense,ghosts,isolated,dipoles,kickers,ids,rfs,bpms,ports,selectors,polarRows,forces};
}
