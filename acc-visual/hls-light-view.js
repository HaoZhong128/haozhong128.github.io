import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {ring} from './hls-orbit.js';
import {add,sub,mix,mul,clamp,ease,lerp,TAU} from './hls-time.js';
import {lightAxes,insertions,LIGHT,orbitBuckets,burstRay,fieldAt,electron,emission,phase,interference,firstZero} from './hls-light.js';
const {steel,silver,slate,navy,teal,brass}=colors;
const red=0xc74c45,blue=0x126ec3,violet=0x733aca,orange=0xe87b14,purple=0x9267d5;
const {N,period,edge,scale,s:source,front}=LIGHT;
export function buildLight(kit,root,mark=()=>{}){
 const {T,group,box,rod,shell,post,flange,glass,trace,pulse,channel}=tools(kit,root);
 const base=(name,p,d,id='lightMap',parent=root)=>group('HLS light · '+name,id,p,d,parent);
 const devices=[],stations=[],roof=[],banks=[];
 const tmp=new T.Object3D();
 function poles(g,n,p,wide,h,j,k,helix){
  const count=helix?4*n:2*n,length=p*n;
  const o=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({metalness:.38,roughness:.43}),count);
  o.name='Magnet blocks';g.add(o);
  for(let i=0;i<count;i++){
   const u=helix?(i+(k===j?0:1)+(j<0?2:0))%4:(i+(j<0?1:0))%2;
   tmp.position.set(0,0,((i+.5)/count-.5)*length);
   tmp.scale.set(wide,h,length/count*(n===9?.80:.92));tmp.updateMatrix();
   o.setMatrixAt(i,tmp.matrix);
   o.setColorAt(i,new T.Color(helix?[red,silver,blue,brass][u]:[red,blue][u]));
  }
 }
 // Local z follows the electron beam, local x points outwards.
 function insertion(info){
  const {id,p,d,kind,n,period:P,span}=info,vuv=kind==='VUV',helical=vuv||kind==='EPU';
  const g=base(id+' · '+kind,p,d,vuv?'qpuField':'lightMap');devices.push(g);
  const L=vuv?2.232:kind==='WIG'?1.72:span+.085;
  const w=vuv?.425:helical?.39:.332;
  const gap=kind==='IVU'?.051:vuv?.058:.062;
  const upper=base('Upper bank',[0,0,0],null,'qpuField',g);
  if(vuv)roof.push(upper);else upper.userData.chapter='lightMap';
  for(const j of sides){
   const parent=j>0?upper:g,carrier=base('Pole carrier',[0,0,0],null,vuv?'qpuField':'lightMap',parent);
   if(vuv)banks.push([carrier,j]);
   for(const k of helical?sides:[0]){
    const a=base('Magnetic row',[k*.066,j*(gap+.033),0],null,vuv?'qpuField':'lightMap',carrier);
    poles(a,n,P,helical?.116:.183,.066,j,k,helical);
    box(a,0,j*.043,0,helical?.125:.209,.019,L-.006,slate);
    if(vuv)for(const u of sides)box(a,u*.056,j*.031,0,.006,.008,L-.013,brass);
   }
   box(carrier,0,j*(gap+.112),0,w*.78,.047,L,vuv?navy:kind==='WIG'?0x2d6072:teal);
   if(vuv||kind==='EPU')for(const k of sides)box(carrier,.148*k,j*(gap+.08),0,.012,.024,L*.994,steel);
   for(const k of sides)rod(carrier,k*w*.37,j*(gap+.149),0,.009,L*.98,steel,'z');
  }
  for(const j of sides){
   const z=j*L*.37;
   box(g,0,-.259,z,w,.045,.115,navy);
   box(upper,0,.257,z,w,.04,.115,slate);
   for(const k of sides){
    const parent=k<0?upper:g;
    if(k>0||vuv||kind!=='IVU'){
     rod(parent,k*w*.46,0,z,.012,.548,steel);
     for(const h of sides)rod(parent,k*w*.46,h*.213,z,.025,.053,brass);
    }
   }
   box(g,0,-.362,z,w*.64,.17,.064,slate);box(g,0,-.445,z,w*.97,.034,.196,teal);
   if(vuv){
    for(const k of sides){
     box(g,k*.127,-.303,z,.046,.061,.069,steel);
     rod(upper,k*.12,.304,z,.026,.062,navy);rod(upper,k*.12,.34,z,.021,.016,teal);
    }
   }
  }
  if(kind==='IVU'){
   shell(g,.138,L+.175,steel,.16);
   for(const k of sides)flange(g,k*(L/2+.08),.139,steel,.009);
  }
 }
 insertions.forEach(insertion);
 function duct(a,start,end,r=.041){
  const p=a.at(start),q=a.at(end),len=Math.hypot(...sub(p,q));
  const g=base(a.id+' · photon pipe',mix(p,q,.5),sub(q,p),a.id==='BL03U'?'vuvFront':'lightMap');
  shell(g,r,len,steel,.25);
  const m=Math.ceil(len/3.4);
  for(let k=0;k<=m;k++){
   const z=(k/m-.5)*len;
   flange(g,z,r,slate,.004);
   if(k&&k<m){
    rod(g,0,-r-.148,z,.024,.268,steel);
    box(g,0,-.335,z,.161,.029,.115,teal);
    box(g,0,-r-.021,z,.123,.032,.109,navy);
   }
  }
 }
 function station(a){
  const g=base(a.id+' · endstation',a.end,a.dir(a.L));stations.push(g);
  const id=a.id,magnetic=id==='BL12B-a',analyser=['BL10B','BL13U'].includes(id);
  const color=a.source==='bend'?0x2869a2:teal;
  post(g,.328,.624,.56,-.276);
  shell(g,.215,.56,steel,.31);
  for(const k of sides){
   flange(g,k*.275,.217,slate,.012);
   box(g,k*.214,-.182,0,.081,.16,.412,color);
  }
  // Different silhouettes indicate the type of experiment. Ports and
  // housings are schematic; the detailed experiment is on BL03U.
  if(id==='BL01B'||id==='BL07W'){
   box(g,0,.25,.049,.37,.097,.44,color);
   rod(g,0,.392,.031,.102,.21,steel);rod(g,0,.512,.031,.08,.055,navy);
   box(g,.197,.079,.041,.052,.30,.214,slate);
  }else if(analyser){
   const h=base('Electron analyser',[.21,.169,0],[.77,.65,0],'lightMap',g);
   rod(h,0,0,.082,.097,.233,steel,'z');rod(h,0,0,.223,.164,.174,color,'z');
   rod(h,0,0,.329,.136,.054,brass,'z');rod(g,-.128,.268,0,.059,.25,navy);
  }else if(id==='BL04B'||id==='BL09U'){
   rod(g,0,.429,0,.072,.56,steel);rod(g,0,.694,0,.108,.076,navy);
   for(let j=0;j<4;j++)rod(g,0,.274+j*.088,0,.087,.014,j%2?color:brass);
  }else if(magnetic){
   for(const k of sides){
    rod(g,.219*k,0,0,.182,.141,brass,'x');rod(g,.304*k,0,0,.191,.043,navy,'x');
   }
   box(g,0,.281,0,.684,.086,.27,slate);
  }else if(id==='BL05U-B'){
   const arm=base('Scattering arm',[.182,.001,.073],[.82,0,.57],'lightMap',g);
   rod(arm,0,0,.22,.073,.433,steel,'z');box(arm,0,0,.441,.241,.228,.065,teal);
   rod(g,0,.25,0,.069,.217,slate);
  }else{
   rod(g,0,.254,0,.105,.207,steel);rod(g,0,.369,0,.086,.04,color);
   for(const k of sides)rod(g,k*.267,.056,0,.082,.21,slate,'x');
  }
  rod(g,0,0,.385,.108,.147,navy,'z');rod(g,0,0,.47,.113,.024,brass,'z');
 }
 for(const a of lightAxes){
  if(a.id==='BL03U'){duct(a,a.start,front,.035);continue;}
  if(a.line==='BL12B'){
   if(a.id==='BL12B-a'){
    duct(a,a.start,2.79,.032);
    const split=base('BL12B · branching chamber',a.at(3.25),a.d);
    shell(split,.179,1,steel,.19);post(split,.26,.374,.55,-.225);
    for(const k of sides)flange(split,k*.498,.179,teal,.008);
   }
   duct(a,3.81,a.L-.28,.034);
  }else duct(a,a.start,a.L-.28);
  const t=a.id.startsWith('BL12B')?6.72:a.start+2.11;
  const end=base(a.id+' · optics housing',a.at(t),a.dir(t));
  shell(end,.121,.43,slate,.25);
  for(const k of sides)flange(end,k*.213,.12,steel,.009);
  box(end,0,-.162,0,.245,.054,.36,navy);rod(end,0,.135,0,.034,.118,teal);
  station(a);
 }
 const active=base('Radiation',[0,0,0],null,'lightMap');
 const e=channel(active,blue,540),B=channel(active,orange,440),V=channel(active,violet,860),soft=channel(active,purple,860,.58),aux=channel(active,teal,820);
 const live=[e,B,V,soft,aux],lines=[];
 const guide=(pts,col,opacity)=>{const l=trace(active,pts,col,opacity);lines.push(l);return l;};
 const plan=lightAxes.map(a=>guide(a.points,a.source==='bend'?blue:teal,.69));
 const ringPath=guide(series(200,u=>ring.at(ring.C*u)),blue,.52);
 const chicane=guide(series(89,u=>ring.at(source+front*u)),blue,.72);
 const ray=guide([emission(-edge),emission(front)],violet,.78);
 const orbit=guide(series(531,u=>emission(lerp(-edge,edge,u))),blue,.77);orbit.frustumCulled=false;
 const idle=m=>{m.count=0;m.visible=false;};
 const put=(m,p,r)=>{if(p.length)pulse(m,p,r);else idle(m);};
 const stamp=(name,zh,p,id,scene=id)=>mark(name,zh,p,id,scene);
 for(const id of ['BL01B','BL04B','BL05U-B','BL07W','BL08B','BL09U','BL10B','BL11U','BL12B-a','BL13U']){
  const a=lightAxes.find(v=>v.id===id),title=a.line==='BL12B'?'BL12B · a / b':id;
  stamp(title,title,a.end,'lightMap');
 }
 stamp('BL03U','BL03U',emission(.05),'lightMap','lightMap overview');
 stamp('B','旋转磁场',emission(-.88),'qpuField');
 stamp('e⁻','电子',emission(-.43),'qpuHelix');
 stamp('1 / γ','辐射锥',emission(.113),'vuvCone');
 stamp('9 × 250 mm','9 × 250 mm',emission(-.75),'vuvPhase');
 stamp('VUV','真空紫外光',emission(.85),'vuvPeak');
 stamp('e⁻','电子',ring.at(source+5.23),'vuvSplit');
 stamp('hν','光子',emission(5.07),'vuvSplit');
 stamp('BL03U','BL03U 前端',emission(5.11),'vuvFront');
 function panorama(s){
  ringPath.visible=true;
  const pulses=[[],[]],rate=Math.min(.083,.0048*s.distance);
  for(const [j,a] of lightAxes.entries()){
   plan[j].visible=true;plan[j].material.opacity=s.selected===j?1:.55;
   const arr=pulses[a.source==='id'?0:1];
   for(let k=0;k<4;k++)for(let m=0;m<5;m++)arr.push(a.at(a.L*frac(s.f*1.95+k/4-m*.006+j*.07)));
  }
  put(V,pulses[0],rate);put(aux,pulses[1],rate);
  put(e,series(185,(u,j)=>ring.at(source+ring.C*frac(s.f*2+orbitBuckets[Math.floor(j/5)]/45-.00086*(j%5)))),rate);
 }
 function arrows(s){
  const v=[],lens=s.i===1?7:1;
  for(let k=0;k<lens;k++){
   const z=s.i===1?s.z+(k-3)*period/12:s.z;
   if(Math.abs(z)>edge)continue;
   const b=fieldAt(z,s.K),p=emission(z),d=mul(b,1/Math.hypot(...b)),n=[-d[1],d[0],0];
   const length=s.i===1?.041:.027;
   for(let j=0;j<25;j++)v.push(add(p,mul(d,length*(j/24-.38))));
   for(const h of sides)for(let j=0;j<9;j++)v.push(add(add(p,mul(d,length*(.62-.21*j/8))),mul(n,h*.10*length*j/8)));
  }
  put(B,v,s.i===1?.00105:.00086);
 }
 function motion(s){
  const {z,i,f,K,charge}=s;
  const p=orbit.geometry.attributes.position;
  for(let j=0;j<p.count;j++)p.setXYZ(j,...electron(lerp(-edge,edge,j/(p.count-1)),K));
  p.needsUpdate=true;orbit.visible=i>1;
  if(i===1||i===2)arrows(s);
  if(charge){
   const size=clamp(s.distance*.0027,.00092,.004);
   const tail=series(58,u=>electron(Math.max(-edge,z-u*(i===4||i===5?.12:.059)),K));
   put(e,tail,size);
  }
  if(i===2||i===3){
   const v=[],background=[],b=s.slope,delta=1/LIGHT.gamma;
   const radius=i===2?.068:.11;
   for(let k=0;k<10;k++){
    const angle=k*TAU/10;
    for(let j=0;j<28;j++){
     const x=radius*frac(f*3+j/28),spread=delta*scale*x;
     background.push(add(charge,[x*scale*b[0]+spread*Math.cos(angle),x*scale*b[1]+spread*Math.sin(angle),x]));
    }
   }
   for(let j=0;j<42;j++){
    const x=radius*frac(f*3+j/42);v.push(add(charge,[x*scale*b[0],x*scale*b[1],x]));
   }
   if(i===3)for(let j=0;j<5;j++){
    const t0=(Math.floor(f*44)-j)/44;
    if(t0>=0)for(let m=0;m<9;m++)v.push(burstRay(t0,Math.max(t0,f-.00086*m)));
   }
   put(soft,background,.00048);put(V,v,.00091);
   const vec=[],angle=phase(z);
   for(let j=0;j<65;j++){
    const x=radius*j/64;vec.push(add(charge,[x*scale*(b[0]+s.theta*Math.cos(angle)),x*scale*(b[1]+s.theta*Math.sin(angle)),x]));
   }
   if(i===3)put(aux,vec,.00064);
  }
  if(i===4||i===5)waves(s);
 }
 function waves(s){
  const {i,K,f,energy,n}=s,ang=firstZero(K),on=[],off=[],sourceDots=[];
  const fraction=i===4?ease(f,.19,.9):1;
  const advance=lerp(-edge,edge+.3,fraction);
  for(let j=0;j<N;j++){
   const z=-edge+(j+.5)*period,p=emission(z);
   for(let k=0;k<16;k++){
    const a=TAU*k/16;
    const v=add(p,[.037*Math.cos(a),.037*Math.sin(a),0]);
    if(j<n)sourceDots.push(v);else off.push(v);
   }
  }
  for(let j=0;j<610;j++){
   const x=lerp(-edge,advance,j/609),count=Math.min(n,Math.max(1,Math.ceil((x+edge)/period)));
   const a=TAU*(8*x-f*5),u=Math.sqrt(interference(count,energy,K)),h=ang*.7*(x+edge)*scale*.12;
   const r=.034*u,side=.032*Math.sqrt(interference(count,energy,K,ang));
   if(n)on.push(add(emission(x),[r*Math.cos(a),r*Math.sin(a),0]));
   if(j%2===0)for(const k of sides)off.push(add(emission(x),[side*Math.cos(a),h*k+side*Math.sin(a),0]));
  }
  put(V,on,.0033);put(aux,off,.00119);put(soft,sourceDots,.00185);
 }
 function split(s){
  chicane.visible=s.i===6;ray.visible=true;
  const {f,i,z}=s;
  if(i===6){
   put(e,series(115,u=>ring.at(source+z-u*.231)),.00747);
   put(V,series(128,u=>add(emission(z-u*.28),[.0105*Math.sin(26*u),.0105*Math.cos(26*u),0])),.00576);
  }else{
   const photons=[],t=s.f;
   for(let j=0;j<23;j++)for(let k=0;k<12;k++){
    const range=Math.min(front,s.distance*.71);
    const x=front-range*(1-frac(j/23+t*1.7-k*.00143));
    photons.push(add(emission(x),[.000329*x*Math.sin(16*x-f*TAU),.000329*x*Math.cos(16*x-f*TAU),0]));
   }
   put(V,photons,clamp(s.distance*.00152,.00024,.0056));
   const fan=[];
   for(const sign of sides)for(let j=0;j<127;j++){
    const x=front-.495*(1-frac(j/127+t*.72));
    fan.push(add(emission(x),[0,sign*.0005*x,0]));
   }
   put(soft,fan,.00021);
  }
 }
 function update(id,f,s){
  const i=s?.i??-1;active.visible=!!s;
  for(const g of roof)g.visible=i<1||i>5;
  for(const [g,sign]of banks)g.position.y=sign*(s?clamp((s.energy-9.4)/1.4):1)*.007;
  if(!s)return;
  lines.forEach(g=>{g.visible=false;});live.forEach(idle);
  if(!i)panorama(s);else if(i<=5)motion(s);else split(s);
 }
 update('overview',0,null);return {update,active,devices,stations,roof,orbit};
}
