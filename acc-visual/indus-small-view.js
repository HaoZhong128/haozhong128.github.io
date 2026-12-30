import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,lerp,clamp,add,mul} from './indus-time.js';
import {smallStages,smallGeometry as G,smallRing as R,smallLine as L,smallPort as P,smallOffset,smallEnvelope} from './indus-small.js';

const {navy,slate,steel,silver,brass,teal,blue}=colors;
const red=0xbf5340,violet=0x7951b8,ink=0x1350a8,cyan=0x00898e,gold=0xf99522,light=0x7337db;
const seq=(a,b,n,fn)=>series(n,u=>fn(lerp(a,b,u)));
const up=(p,y)=>add(p,[0,y,0]);
export function buildSmall(kit,root,mark=()=>{}){
 const {T,group,box,shell,rod,flange,glass,trace,pulse,channel}=tools(kit,root);
 const covers=[],tmp=new T.Object3D();
 const base=(name,i,p=[0,0,0],d=null,parent=root)=>group('Indus-1 · '+name,smallStages[i],p,d,parent);
 function upper(g,i){
  const a=base('Removable yoke',i,[0,0,0],null,g);covers.push(a);return a;
 }
 function blocks(g,a){
  const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({metalness:.41,roughness:.39}),a.length);
  a.forEach(([p,w,h,L,c,y=0,z=0],j)=>{
   tmp.position.fromArray(p);tmp.rotation.set(0,y,z);tmp.scale.set(w,h,L);tmp.updateMatrix();
   m.setMatrixAt(j,tmp.matrix);m.setColorAt(j,new T.Color(c));
  });
  g.add(m);
 }
 function stand(g,w=.25,L=.17,y=-.175,base=-.465){
  blocks(g,[[[0,y,0],w,.023,L,slate],[[0,base,0],w*1.15,.034,L*1.28,teal],
   ...sides.map(j=>[[j*w*.31,(base+y)/2,0],.038,y-base,L*.48,navy])]);
 }
 function pipe(points,r,alpha=.28){
  const o=kit.pipe(points,r,steel,root);Object.assign(o.material,glass(alpha));return o;
 }
 function axis(path,s,dx,y){
  const d=path.dir(s);
  return add(path.at(s),[d[2]*dx,y,-d[0]*dx]);
 }
 function yaw(path,s){const d=path.dir(s);return Math.atan2(d[0],d[2]);}
 pipe(seq(0,L.C,73,L.at),.018);
 pipe(seq(0,R.C,224,R.at),.026);
 pipe(seq(0,P.L,26,P.at),.017,.17);
 // The multipoles have distinct 4- and 6-pole cross sections and colours.
 // Each sector is built from pole shoes, copper windings and outer yoke.
 function multipole(path,q,n,i){
  const g=base(n===6?'Sextupole':q.sign>0?'QF':'QD',i,path.at(q.s),path.dir(q.s));
  const roof=upper(g,i),low=[],high=[];
  const c=n===6?teal:q.sign>0?red:blue;
  for(let j=0;j<n;j++){
   const a=(j+.5)*TAU/n,v=Math.sin(a),u=Math.cos(a);
   const bank=v>0?high:low,at=r=>[u*r,v*r,0];
   const w=.114*Math.tan(Math.PI/n);
   bank.push([at(.118),.029,1.68*w,q.L*.89,c,0,a],
    [at(.085),.053,w*.67,q.L*.74,brass,0,a],
    [at(.069),.051,w*.33,q.L*.99,steel,0,a],
    [at(.133),.008,w*.32,q.L*.42,navy,0,a]);
  }
  blocks(g,low);blocks(roof,high);stand(g,.214,q.L*.83,-.151);
  return g;
 }
 const doublet=L.quads.map(q=>multipole(L,q,4,0));
 const quads=G.quads.map(q=>multipole(R,q,4,6));
 const sexts=G.sexts.map(q=>multipole(R,q,6,6));
 for(const q of [.46,1.07,1.91,2.73,3.47]){
  const g=base('TL2 bellows',0,L.at(q),L.dir(q));
  shell(g,.022,.139,silver);for(const z of [-.069,-.055,.055,.069])flange(g,z,.029,slate,.004);
  rod(g,0,-.084,0,.028,.126,steel);rod(g,0,-.141,0,.041,.021,navy);
  stand(g,.131,.108,-.167);
 }
 const bends=G.bends.map(({s,L,i})=>{
  const g=base('Combined-function B'+(i+1),6),roof=upper(g,6),lo=[],hi=[];
  const N=19;
  for(let j=0;j<N;j++){
   const t=s+L*((j+.5)/N-.5),a=yaw(R,t),at=(x,y)=>axis(R,t,x,y),l=L/N;
   for(const k of sides){
    const bank=k>0?hi:lo;
    // Radial pole-face taper represents the field gradient of an n=0.5 bend.
    bank.push([at(.018,k*.148),.312,.067,l*1.1,blue,a],
     [at(-.113,k*.092),.048,.047,l*1.14,brass,a],
     [at(.092,k*.087),.043,.05,l*.94,brass,a],
     [at(0,k*.068),.175,.041,l*1.042,steel,a,k*-.041],
     [at(-.098,k*.171),.034,.011,l*1.09,silver,a]);
   }
   lo.push([at(.144,0),.047,.289,l*.872,navy,a]);
  }
  blocks(g,lo);blocks(roof,hi);
  for(const k of sides){
   const t=s+k*L*.305;
   stand(base('Sector plinth',6,R.at(t),R.dir(t),g),.304,.231,-.196);
  }
  return g;
 });
 // Inner blade separates the injection field from the circulating channel.
 const septum=base('S1 septum',1),cap=upper(septum,1);
 const lo=[],hi=[];
 for(let j=0;j<16;j++){
  const t=G.drift+(j+.5)*G.sepL/16,a=yaw(L,t),at=(x,y)=>axis(L,t,x,y),l=G.sepL/16;
  lo.push([at(G.offset-G.blade,0),.0018,.043,l*1.015,gold,a],
   [at(-.054,0),.014,.13,l,navy,a]);
  for(const k of sides){
   const bank=k>0?hi:lo;
   bank.push([at(-.021,k*.031),.052,.018,l*1.03,steel,a],
    [at(-.025,k*.056),.066,.028,l*1.04,violet,a],
    [at(-.043,k*.041),.012,.023,l*1.04,brass,a]);
  }
 }
 blocks(septum,lo);blocks(cap,hi);
 const sm=G.drift+G.sepL/2;
 stand(base('Septum support',1,L.at(sm),L.dir(sm),septum),.165,.314,-.092);
 // S3 is a single fast-decay ferrite magnet around a ceramic chamber.
 const frame=base('S3 ferrite kicker',3,R.at(G.kicker),R.dir(G.kicker));
 const lid=upper(frame,3),klen=G.brho*G.theta/.08;
 shell(frame,.039,klen+.057,0xe9e1c9,.5);
 for(const j of sides){
  const g=j>0?lid:frame;
  box(g,0,j*.067,0,.214,.047,klen,navy);
  box(g,0,j*.092,0,.249,.011,klen+.014,violet);
  box(frame,j*.082,0,0,.045,.124,klen,slate);
  box(frame,j*.052,0,0,.013,.079,klen-.015,brass);
  for(const k of sides)rod(frame,k*.077,j*.056,0,.007,klen+.061,silver,'z');
  flange(frame,j*(klen/2+.032),.043,steel,.006);
 }
 stand(frame,.256,.19,-.113);
 const rf=base('S4 cavity',5,R.at(G.rf),R.dir(G.rf)),rfLid=upper(rf,5);
 function torus(g,z,r,t,col,j){
  const o=new T.Mesh(new T.TorusGeometry(r,t,9,36,Math.PI),new T.MeshStandardMaterial({color:col,metalness:.48,roughness:.33}));
  g.add(o);o.position.z=z;o.rotation.z=j>0?0:Math.PI;
 }
 for(const k of sides){
  const g=k>0?rfLid:rf;
  for(const j of sides){
   torus(g,j*.052,.079,.022,brass,k);
   torus(g,j*.145,.147,.038,brass,k);
   torus(g,j*.196,.152,.036,brass,k);
   torus(g,j*.281,.069,.018,steel,k);
  }
  torus(g,0,.192,.031,brass,k);
 }
 shell(rf,.202,.415,brass,.24);
 rod(rf,.283,0,0,.046,.18,slate,'x');rod(rf,.375,0,0,.069,.063,steel,'x');
 stand(rf,.392,.31,-.24);
 for(let j=0;j<4;j++){
  const t=R.C/4*j+.52,g=base('BPM '+(j+1),6,R.at(t),R.dir(t));
  shell(g,.041,.127,slate);
  for(const k of sides){flange(g,k*.067,.046,steel,.006);rod(g,k*.051,0,0,.012,.021,brass,'x');}
 }
 // A representative open VUV aperture, with side jaws and a downstream
 // vacuum interface. No opaque material is placed on the optical axis.
 for(const s of [.71,G.stops[0],2.06,2.91,3.75,G.stops[1]]){
  const g=base('VUV port',8,P.at(s),P.d);
  const aperture=G.stops.includes(s);
  shell(g,.044,.16,silver,.26);for(const j of sides){
   flange(g,.084*j,.049,slate,.007);
   if(aperture){
    box(g,.051*j,0,0,.073,.159,.066,j>0?teal:navy);
    box(g,(G.halfGap*.001+.0045)*j,0,0,.009,.043,.053,brass);
    rod(g,.127*j,0,0,.013,.083,steel,'x');
   }
  }
  rod(g,0,-.108,0,.023,.111,slate);stand(g,.163,.104,-.173);
 }

 const stamp=(i,en,zh,p)=>mark(en,zh,p,smallStages[i],smallStages[i]);
 stamp(0,'TL2 · final doublet','TL2 · 末对四极铁',L.at(1.91));
 stamp(1,'18.3° injection septum','18.3° 注入隔板',L.at(sm));
 stamp(2,'S1 · second bunch','S1 · 第二束到达',L.at(L.C));
 stamp(2,'S3 · half a turn','S3 · 半圈处',R.at(G.kicker));
 stamp(3,'S3 · one ferrite kicker','S3 · 单台铁氧体踢磁铁',R.at(G.kicker));
 stamp(4,'S3 · falling pulse','S3 · 磁场衰减',R.at(G.kicker));
 stamp(5,'S4 · 31.6 MHz','S4 · 31.6 MHz 射频腔',R.at(G.rf));
 stamp(6,'One 90° bend','90° 联合功能弯铁',R.at(G.bends[2].s));
 stamp(6,'S1 · entrance','S1 · 入口',R.at(0));
 stamp(7,'50° light port','50° 出光口',P.p);
 stamp(8,'VUV aperture','真空紫外光阑',P.at(G.stops[1]));
 const active=base('Live bunches',0),lines=[],channels=[];
 function guide(path,col,a=.7){const v=trace(active,path,col,a);lines.push(v);return v;}
 function dots(c,n,a=1,o=13){const v=channel(active,c,n,a,o);channels.push(v);return v;}
 const circuit=guide(seq(0,R.C,285,R.at),steel,.74);
 const flow=guide(seq(0,L.C,117,L.at),blue,.84);
 const ray=guide(seq(0,P.L,56,P.at),light,.77);
 const osc=[0,1].map(j=>guide(seq(0,R.C,225,R.at),j?cyan:ink,.69));
 osc.forEach(o=>{o.frustumCulled=false;});
 const envelope=[];
 for(const k of sides)for(const j of sides){
  envelope.push(guide(seq(.34,3.65,151,z=>{
   const v=j*.013*smallEnvelope(z,k);return add(L.at(z),[0,k>0?0:v,k>0?v:0]);
  }),k>0?cyan:violet));
 }
 const bunch=[dots(ink,112),dots(cyan,112)],wave=dots(gold,365,.94,11),minus=dots(red,140,.8,11);
 const glint=dots(0xf6feff,10,1,16),ph=dots(light,380,.95,15),soft=dots(violet,250,.54,10);
 function update(id,f,s){
  const i=s?.i??-1;active.visible=!!s;
  for(const m of covers){
   const section=smallStages.indexOf(m.userData.chapter);
   m.visible=!s||(section===0?i>1:section===1?i>3:section===3?i<2||i>4:section===5?i!==5:i<2||i===8);
  }
  lines.forEach(v=>{v.visible=false;});channels.forEach(v=>{v.visible=false;v.count=0;});
  if(!s)return;
  const {distance:D,bunches}=s,sz=clamp(.0044*D,.00145,.041),len=clamp(.054*D,.034,.31);
  circuit.visible=i>=1&&i<=7;flow.visible=i<3;
  if(i===0)envelope.forEach(m=>{m.visible=true;});
  const heads=[];
  for(const {u,p,j} of bunches){
   const pts=series(66,(t,k)=>{
    const z=Math.max(-G.spacing,u-t*len),o=s.at(z,j);
    if(i!==0||z<=.3||z>=3.69||j)return o;
    const h=.0125*Math.sqrt(1-t)*Math.sin(2.38*k);
    return add(o,[0,h*smallEnvelope(z,-1),h*Math.cos(k*3)*smallEnvelope(z,1)]);
   });
   pulse(bunch[j],pts,sz);heads.push(p);
   if(i>=1&&i<=4&&u>=L.C){
    const m=osc[j],q=m.geometry.attributes.position;
    const lo=Math.max(L.C,u-R.C);
    for(let n=0;n<q.count;n++)q.setXYZ(n,...s.at(lerp(lo,u,n/(q.count-1)),j));
    q.needsUpdate=true;m.visible=true;m.material.opacity=.72*(1-s.cooled);
   }
  }
  pulse(glint,heads,sz*.59);
  if(i===1){
   const plate=[];
   for(const k of sides)for(let j=0;j<44;j++){
    const z=G.drift+G.sepL*j/43;
    if(z<=s.u)plate.push(axis(L,z,-.014,k*.019));
   }
   pulse(wave,plate,.00234);
  }
  if(i>=2&&i<=4){
   // Heights and the number of lit rows follow the field sampled at S3.
   const arrows=[],n=Math.ceil(9*s.kick);
   for(let j=0;j<14;j++)for(let h=0;h<n;h++)for(const k of sides)
    arrows.push(up(smallOffset(G.kicker+(j/13-.5)*klen*.87,k*.027),(.5-h/8)*.074*s.kick));
   pulse(wave,arrows,clamp(D*.0021,.0025,.019)*(.3+.7*s.kick));
  }
  if(i===5){
   const a=[],strength=s.rfVoltage;
   for(const k of sides)for(let j=0;j<46;j++){
    const u=j/45-.5,t=TAU*frac(j/14+f);
    a.push(up(smallOffset(G.rf+u*.071,.019*Math.cos(t)),k*.018+.007*Math.sin(t)));
   }
   pulse(strength>=0?wave:minus,a,.003+.0055*Math.abs(strength));
  }
  if(i===6){
   const b=[];
   for(const q of G.bends)for(let j=0;j<30;j++)b.push(smallOffset(q.s+q.L*(j/29-.5),.106));
   pulse(wave,b,.018);
  }
  if(i>=7){
   ray.visible=true;
   if(s.photon){
    const t=s.lightDistance;
    const photons=series(90,(u,j)=>{
     const r=Math.max(0,t-.21*u),h=.0036*Math.sin(j*2.4);
     return up(P.at(r),h);
    });
    pulse(ph,photons,clamp(D*.0033,.0039,.0089));
    const fan=[],blocked=[],normal=[-P.d[2],0,P.d[0]];
    for(const k of sides)for(let j=0;j<122;j++){
     const r=Math.min(t,G.stops[0])*j/121,v=t*j/121;
     blocked.push(add(P.at(r),mul(normal,k*.008*r)));
     fan.push(add(P.at(v),mul(normal,k*.001*v)));
    }
    pulse(wave,blocked,.00176);pulse(soft,fan,.0014);
   }
  }
 }
 update('',0,null);
 return {update,active,channels,lines,covers,bends,quads,sexts,doublet};
}
