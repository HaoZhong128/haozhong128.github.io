import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {smallRing as ring,SI,smallIDs,smallLattice,RF,offsetAt,blochWorld,trackAt,fieldMIK,rfField} from './maxiv-small-orbit.js';
import {smallStages,blochRay,polarization,tangent} from './maxiv-small.js';
import {add,mul,TAU,clamp,lerp,ease} from './maxiv-time.js';
import {overviewRail} from './facility-overview.js';
const {navy,steel,slate,brass,silver,teal,blue}=colors;
const deep=0x06479d,newBeam=0xdb5916,light=0xed960e,violet=0x753cbd,poleA=0x1669ae,poleB=0xc33e50,copper=0xbc612c;
const sid=k=>'r1-'+k;
const pass=(a,b,n,fn=ring.at)=>series(n,u=>fn(lerp(a,b,u)));
const radius=(D,limit=.096)=>clamp(D*.0046,.0006,limit);
const a0=SI.ip-1.027;
export function buildSmall(kit,root,mark=()=>{},tr=null){
 const {T,group,box,flange,shell,channel,pulse,rod,glass,trace,post}=tools(kit,root);
 const body=group('R1 · 12 DBA',null),active=group('R1 · beams',null);
 const arcs=[],dipoles=[],ids=[],rfs=[],wires=[],roofs=[],exports=[];
 const place=(name,key,z,host=body)=>group(name,sid(key),ring.at(z),ring.dir(z),host);
 const cube=new T.BoxGeometry(),material=new T.MeshStandardMaterial({color:0xffffff,roughness:.4,metalness:.43});
 const temp=new T.Object3D(),tint=new T.Color();
 function bank(parent,rows,geo=cube){
  const m=new T.InstancedMesh(geo,material,rows.length);
  rows.forEach(([x,y,z,w,h,l,c,roll=0,yaw=0],i)=>{
   temp.position.set(x,y,z);temp.scale.set(w,h,l);temp.rotation.set(0,yaw,roll,'YXZ');temp.updateMatrix();
   m.setMatrixAt(i,temp.matrix);m.setColorAt(i,tint.setHex(c));
  });parent.add(m);return m;
 }
 function cover(m,a,b){roofs.push({m,a,b});return m;}
 // Curved vacuum tubes share the integrated survey. The actual septum is
 // built by the transfer model, including the field-free slot for top-up.
 function vacuum(a,b,key='pair'){
  const pipe=kit.pipe(pass(a,b,Math.ceil((b-a)/.062)+1),.022,silver,body);
  Object.assign(pipe.material,glass(.175));pipe.userData.chapter=sid(key);
 }
 vacuum(0,a0,'ip');vacuum(SI.ip,1.75,'ip');
 function multipole(m){
  const {id,L,s}=m,isQ=id.startsWith('SQ'),corr=id.startsWith('SC'),count=isQ?4:6;
  const g=place(id+' '+m.ls,isQ?'focus':'outer',s),low=[],up=[];
  for(let i=0;i<count;i++){
   const angle=TAU*(i+.5)/count,ca=Math.cos(angle),sa=Math.sin(angle);
   const bank=sa>.01?up:low,col=isQ?teal:corr?0x766cb9:0x3978a2;
   const at=(r,w,h,l,c)=>bank.push([r*ca,r*sa,0,w,h,l,c,angle]);
   at(.048,.039,isQ?.036:.022,L*.84,col);
   at(.077,.021,isQ?.053:.036,L*.72,brass);
   at(.097,.02,isQ?.071:.05,L*.93,slate);
   if(corr)at(.11,.007,.028,L*.62,teal);
  }
  bank(g,low);cover(bank(g,up),m.a,m.b);
 }
 function dipole(m){
  const g=place('DIP '+m.ls+(m.s%8<4?' A':' B'),'gradient',m.s),upper=[],lower=[];
  for(let j=0;j<12;j++){
   const theta=((j+.5)/12-.5)*m.turn;
   const x=(Math.cos(theta)-1)/m.turn,z=Math.sin(theta)/m.turn;
   const row=(side,r,y,w,h,c)=>side.push([x+r*Math.cos(theta),y,z+r*Math.sin(theta),w,h,.085,c,0,-theta]);
   for(const n of sides){
    const side=n===1?upper:lower;
    row(side,0,n*.052,.18,.046,n===1?0x3776a5:blue);
    row(side,.007,n*.086,.218,.022,brass);
    row(side,.002,n*.115,.225,.028,navy);
   }
   // The inner return leaves the photon channel clear on the outer side.
   row(lower,-.125,0,.042,.244,slate);
  }
  bank(g,lower);cover(bank(g,upper),m.a,m.b);g.userData.device=m;dipoles.push(g);
 }
 for(let j=0;j<12;j++){
  const base=j*8,g=place('DBA '+(j+1),'pair',base+4),a=base+1.75,b=base+6.25;
  arcs.push(g);vacuum(a,b);vacuum(b,Math.min(96,b+3.5),'slots');
  // The lower bed is shared by both bends and every corrector in a cell.
  const rails=[],covers=[];
  for(let k=0;k<36;k++){
   const ds=(k+.5)/8-2.25,m=ring.frame(base+4+ds),p=new T.Vector3(...m.p);
   p.sub(g.position).applyQuaternion(g.quaternion.clone().invert());
   for(const n of sides)(n>0?covers:rails).push([p.x,n*.148,p.z,.318,.037,.127,slate,0,ring.frame(base+4).theta-m.theta]);
  }
  bank(g,rails);cover(bank(g,covers),a,b);post(g,.42,.38,2.85,-.19);
  for(const m of smallLattice.slice(25*j,25*j+25)){
   if(m.id==='DIP')dipole(m);
   else if(m.id.startsWith('S'))multipole(m);
   else if(m.id==='BPM'){
    const t=place('BPM '+(j+1),'outer',m.s);
    flange(t,0,.034,steel,.006);
    for(const sign of sides){
     box(t,sign*.026,0,0,.005,.014,.032,brass);
     box(t,0,sign*.026,0,.014,.005,.032,brass);
    }
   }
  }
 }
 const dk=place('DK · off','dk',SI.dk);
 for(const n of sides){
  box(dk,0,n*.043,0,.124,.033,.41,slate);
  box(dk,0,n*.065,0,.143,.014,.39,brass);
 }
 post(dk,.12,.134,.32,-.089);
 const mik=place('MIK · 8 return conductors','wires',SI.mik);
 const ceramic=shell(mik,.021,.534,0x65bbb6,.18);
 ceramic.scale.y=.55;
 for(const n of sides){
  const f=flange(mik,n*.279,.025,steel,.002);f.scale.y=.65;
  for(const k of sides)for(const w of [0,1]){
   const x=n*(w?.014:.0037),y=k*(w?.0057:.0081);
   const bar=rod(mik,x,y,0,.00118,.546,w?brass:copper,'z');
   wires.push(bar);
   for(const end of sides)rod(mik,x,y,end*.276,.00153,.015,slate,'z');
  }
 }
 box(mik,0,-.023,0,.049,.007,.41,navy);post(mik,.136,.069,.25,-.041);
 const tubeGeo=new T.TorusGeometry(1,.092,6,28,Math.PI);
 for(const rf of RF){
  const g=place(rf.name,rf.name==='RF1'?'rf-one':rf.main?'rf-two':rf.name==='LC1'?'passive':'flat',rf.s);
  const R=rf.main?.228:.125,L=rf.L,neck=R*.29,rows=[];
  for(const n of sides){
   const z=n*L*.33;
   rows.push([0,0,z,R,R,R,copper,Math.PI],[0,0,n*L*.30,R,R,R,brass,Math.PI]);
   for(let k=0;k<7;k++){
    const r=lerp(neck,R*.94,k/6);
    rows.push([0,0,n*L*.377,r,r,R,brass,Math.PI]);
   }
   for(let k=0;k<10;k++)rows.push([0,0,n*lerp(L*.115,L*.376,k/9),neck,neck,R*.57,copper,Math.PI]);
   flange(g,n*L*.46,.042,steel,.006);
  }
  for(let j=0;j<13;j++)rows.push([0,0,L*.593*(j/12-.5),R,R,R,j%3===1?brass:copper,Math.PI]);
  bank(g,rows,tubeGeo);
  const lid=bank(g,rows,tubeGeo);lid.rotation.z=Math.PI;
  cover(lid,rf.s-L*.5,rf.s+L*.5);shell(g,R,L*.75,copper,.082);
  if(rf.main){
   box(g,-R*.73,-R*.83,0,.108,.146,.082,brass);
   rod(g,-R*1.02,-R*.96,0,.037,.14,steel,'x');
   box(g,-R*1.4,-R*.96,0,.094,.121,.15,navy);
  }else rod(g,-R*.91,-R*.65,0,.019,.13,steel,'x');
  post(g,R*.81,R*1.5,L*.6,-R-.032);rfs.push(g);
 }
 for(const d of smallIDs){
  const key=['flex','species','rows','ports','quiet'][ids.length];
  const g=place('LS'+d.ls+' · '+d.name,key,d.s),rows=[];
  for(const n of sides)for(const k of d.epu?sides:[0]){
   const half=Math.round(2*d.count),pitch=d.L/half,blocks=[];
   for(let j=0;j<half;j++){
    const z=-d.L/2+(j+.5)*pitch;
    blocks.push([0,0,z,d.epu?.038:.079,.034,pitch*.93,(j%2===0)===(n>0)?poleA:poleB]);
    blocks.push([0,n*.019,z,d.epu?.039:.081,.006,pitch*.96,steel]);
   }
   blocks.push([0,n*.029,0,d.epu?.039:.081,.015,d.L,slate]);
   const m=bank(g,blocks);m.position.set(.021*k,n*.031,0);
   rows.push({m,n,k});
  }
  for(const n of sides){
   box(g,-.095,0,n*d.L*.42,.033,.319,.043,steel);
   box(g,-.048,-.111,n*d.L*.42,.167,.05,.053,navy);
   rod(g,-.091,.17,n*d.L*.42,.025,.072,teal);
  }
  post(g,.195,.194,d.L*.77,-.152);
  const len=d.ls===10?4:5.5;
  const ch=place(d.name+' · tangent',key,d.s);
  const m=shell(ch,.014,len-1.65,steel,.37);m.position.z=(len+1.65)*.5;
  for(let j=0;j<4;j++)flange(ch,lerp(3.02,len-.28,j/3),.024,j%2?brass:teal,.003);
  if(d.ls!==10)for(const n of sides){
   box(ch,n*.054,0,len,.06,.142,.183,teal);
   box(ch,n*.054,0,len+.128,.019,.086,.073,brass);
  }
  ids.push({d,g,rows});
  exports.push(trace(active,[d.p,add(d.p,mul(d.d,len))],light,.68));
 }
 const core=channel(active,deep,300,1,15),fresh=channel(active,newBeam,300,1,17);
 const fill=channel(active,blue,258,.87,10),train=channel(active,newBeam,124,.87,12);
 const photons=channel(active,light,450,1,19),field=channel(active,violet,390,.86,13);
 const field2=channel(active,teal,340,.94,14),aux=channel(active,0x66accc,230,.45,10);
 const channels=[core,fresh,fill,train,photons,field,field2,aux];
 const polarPlane=new T.Mesh(new T.CircleGeometry(.064,80),new T.MeshBasicMaterial({color:0xf4f9fc,side:T.DoubleSide,toneMapped:false}));
 polarPlane.position.fromArray(blochWorld([-1.031,.143,0]));active.add(polarPlane);
 const band=group('R1 · low magnification','r1-slots',[0,0,0],null,active);
 const rail=overviewRail(T);
 rail(band,'r1-slots',ring.at,0,96,384,.44,0x709fb6,-.114,.15);
 for(let j=0;j<12;j++)rail(band,'r1-pair',ring.at,8*j+1.88,8*j+6.12,18,.83,teal,-.082,.18);
 for(const p of smallIDs)rail(band,'r1-ports',ring.at,p.a,p.b,3,.79,0x813d94,-.065,.19);
 for(const p of RF)rail(band,'r1-rf-one',ring.at,p.s-p.L/2,p.s+p.L/2,1,.94,copper,-.016,.35);
 const stored=trace(active,pass(0,96,1153),deep,.56);
 const injected=trace(active,pass(SI.ip,15.7,522,s=>offsetAt(s,trackAt(s).x*.001)),newBeam,.88);
 const upper=trace(active,pass(0,SI.ip,4),deep,.48);
 const wave=trace(active,pass(-1.176,1.176,750,x=>blochRay(x,0,470)),deep,.87);
 // The transfer group owns the incoming hardware. The optional path keeps
 // the remaining nine bunches moving through that same septum at 100 MHz.
 const samples=series(76,(u,j)=>[2*u-1,Math.sqrt(frac(j*.773)),j*2.3999]);
 function bunches(s){
  const {distance:D,key,inject}=s,r=radius(D,.163)+.146*s.wide,w=clamp(.01*D,.00091,.021);
  const x=s.topup?s.topup.head:key==='quiet'?lerp(SI.ip+5*96+21,s.s+3*96,s.u):key==='ports'?s.s+96*s.u:s.s;
  const inEPU=s.i>=32&&s.sourceX>=-1.176&&s.sourceX<=1.176;
  const compact=clamp(.071*D,.003,.57);
  const spot=key==='spot'?ease(s.f,.77,1):key==='rows'?1-ease(s.f,0,.49):0;
  const at=(a,newer)=>{
   const st=x+a;
   if(newer&&st<SI.ip)return tr?tr.at(tr.C+st-SI.ip):offsetAt(SI.ip,.017);
   if(newer&&s.inject){
    const z=trackAt(st).x*.001*(s.damping?1-ease(s.u):1);
    return offsetAt(st,z,s.electron[1]);
   }
   if(inEPU&&!newer)return blochRay(s.sourceX+a,s.shift,470);
   return ring.at(st);
  };
  function draw(src,beam){
   const v=samples.map(([q,h,phi])=>{
    const span=key==='length'?.0095*(1+s.u):inEPU?.009:compact;
    const p=at(q*span,src),scale=src?1:inject?.68:1;
    const rx=lerp(w*scale,.0148,spot),ry=lerp(w*.64*scale,.00104,spot);
    return add(p,add(mul(ring.frame(x).n,rx*h*Math.sin(phi)),[0,ry*h*Math.cos(phi),0]));
   });
   pulse(beam,v,r*(src?1.04:inject?.81:1));
  }
  draw(false,core);
  if(inject)draw(true,fresh);
  if(D>1||key==='slots'){
   const a=[],b=[];
   for(let j=1;j<s.buckets;j++){
    for(let k=0;k<5;k++)a.push(ring.at(x-3*j-.15+k*.075));
    if(inject&&j<10){
     const u=x-j*3;
     for(let k=0;k<6;k++){
      const z=u-.105+k*.042;
      if(z>=SI.ip)b.push(offsetAt(z,trackAt(z,j).x*.001*s.decay));
      else if(tr)b.push(tr.at(tr.C+z-SI.ip));
     }
    }
   }
   if(s.topup&&s.refill>0&&s.shots<4){
    for(let j=0;j<10;j++){
     const z=x-4*96-3*(10*s.shots+j);
     for(let k=0;k<7;k++){
      const v=z+(k-3)*.042;
      if(v>=SI.ip)b.push(offsetAt(v,trackAt(v,j).x*.001));
      else if(tr&&v>=SI.ip-tr.C)b.push(tr.at(tr.C+v-SI.ip));
     }
    }
   }
   pulse(fill,a,Math.min(.225,r*.76));pulse(train,b,r*1.04);
  }
 }
 function winding(s){
  const a=[],b=[];
  for(const [j,m] of wires.entries())for(let k=0;k<12;k++){
   const n=j%2?-1:1,p=m.position,l=.537*(frac(k/12+2*n*s.u)-.5);
   (j%2?a:b).push(dAt(SI.mik+l,p.x,p.y));
  }
  if(s.key==='wires'){
   pulse(field,a,.00108);pulse(field2,b,.00108);return;
  }
  const v=s.key.startsWith('kick')?s.u:1;
  const flow=series(97,u=>{
   const x=lerp(-12,12,u);return dAt(SI.mik,x*.001,fieldMIK(x)*s.g*v*.00253);
  });
  pulse(field,flow,.00041);
  const q=s.kick;
  const ticks=series(40,u=>dAt(SI.mik,q.x*.001,q.delta*v*u*.00253));
  pulse(field2,ticks,.00055);
 }
 const dAt=(z,x,y)=>offsetAt(z,x,y);
 function rfDraw(s){
  const rf=RF.find(m=>Math.abs(m.s-s.loc)<m.L*.56);if(!rf)return;
  const c=[],a=rf.main?1:3;
  for(let n=-4;n<=4;n++)for(let i=0;i<16;i++){
   const theta=TAU*i/16,r=(rf.main?.061:.034)*(.69+.23*Math.cos(TAU*(a*s.u-n/9)));
   c.push(offsetAt(rf.s+n*.015,r*Math.cos(theta),r*Math.sin(theta)));
  }
  pulse(field,c,rf.main?.0036:.0024);
  if(!rf.main)pulse(field2,series(75,u=>offsetAt(rf.s+.4*(u-.5),0,rfField((u-.5)*.9)*.000131)),.00175);
 }
 function emission(s){
  const {key,sourceX:l,distance:D}=s;
  if(['rows','shift','polar','linear'].includes(key)){
   const v=s.fieldTime;
   const pts=series(129,u=>{
    const [x,y]=polarization(s.shift,u+v),r=.047;
    return blochWorld([-1.03,.143+r*y,-r*x]);
   });
   pulse(field,pts,.00129);
   const p=blochWorld([-1.03,.143,0]);
    pulse(aux,series(122,(t,j)=>{const w=.115*((j%61)/60-.5);return blochWorld([-1.03,.143+(j<61?w:0),j<61?0:w]);}),.00068);
    pulse(photons,[pts[0]],.00345);
   pulse(field2,series(34,u=>mixPoint(p,pts[0],u)),.00159);return;
  }
  if(key==='period'){
   pulse(photons,series(96,u=>tangent(l,.085*u)),.00092);
   const streaks=[];
   for(let j=0;j<6;j++){
    const h=SI.period/2,z=-1.176+h*(Math.floor((l+1.176)/h-.5)+.5-j);
    if(z< -1.176+h/2-1e-7)continue;
    for(let k=0;k<=18;k++)streaks.push(tangent(z,(l-z)*(1+k/123)));
   }
   if(streaks.length)pulse(aux,streaks,.00081);
   return;
  }
  const waves=[],off=[];
  photons.material.color.setHex(light).lerp(new T.Color(0x794acc),ease(l,2.55,4));
  if(l<=1.176){
   const n=Math.min(6,Math.floor(s.c)+1);
   for(let k=0;k<n;k++)for(let j=0;j<43;j++){
    const u=j/42,d=u*.108;
    const z=.082*(.28+.72*s.c/28)*Math.sin(TAU*u);
    // Aligned contributions form a single growing crest. The amber
    // wave train is elongated on screen relative to the electron.
    waves.push(blochWorld([l+d+.024-.108*k,-.009,z]));
   }
   const damp=.025*(1-s.c/28);
   for(let k=1;k<=9;k++)off.push(blochWorld([l+.04+.015*k,Math.sin(k*3.83)*damp,Math.cos(k*9.5)*damp*1.5]));
   pulse(photons,waves,.0017+.0021*s.c/28);pulse(aux,off,.0022);
  }else{
   const w=clamp(D*.126,.047,.42);
   for(let i=0;i<94;i++){
    const u=i/93;waves.push(blochWorld([l-w*u,0,.020*Math.sin(TAU*u*2)]));
   }
   pulse(photons,waves,D*.0038);
  }
 }
 function mixPoint(a,b,t){return a.map((v,i)=>lerp(v,b[i],t));}
 function update(id,f,s){
  active.visible=!!s;
  polarPlane.visible=!!s&&['rows','shift','polar','linear'].includes(s.key);
  for(const {m,a,b}of roofs){
   const centre=(a+b)/2;const q=s?Math.abs(s.loc-centre):100;
   m.visible=!s||s.distance>14||Math.min(q,96-q)>Math.max(.15,s.distance*.68)+(b-a)/2;
  }
  for(const {d,rows} of ids)for(const {m,n,k} of rows){
   const close=s&&s.distance<8&&Math.abs(s.loc-d.s)<d.L/2+1.4;
   const expose=close&&(s.key==='polar'||s.i>=35);
   m.visible=!(close&&n>0&&(expose||d.ls!==10));
   m.position.z=d.ls===10&&k*n>0?(s?.shift||0)*d.period*.25:0;
   m.position.y=n*(.031+(close&&s.i>=32&&s.i<=34?.022:0));
  }
  if(!s)return;
  for(const m of channels){m.visible=false;m.count=0;}
  const {key,wide,distance:D}=s;
  photons.material.color.setHex(light);
  band.visible=wide>0;
  if(band.visible)for(const m of band.children)Object.assign(m.material,{transparent:true,depthWrite:false,opacity:.79*wide});
  stored.visible=s.i<32||s.i>39;upper.visible=s.inject&&s.loc<3;
  injected.visible=s.inject&&s.s<15.71;wave.visible=s.i>=35&&s.i<=39;
  exports.forEach((m,j)=>{m.visible=key==='ports'||key==='quiet'&&j===4||s.i>38&&j===2;});
  bunches(s);
  if(['wires','field','kick1','sample','kick2'].includes(key))winding(s);
  if(s.i>=21&&s.i<=25)rfDraw(s);
  if(s.i>=32)emission(s);
  if(['loss','gradient'].includes(key)){
   const m=ring.locate(s.s);
   if(m.k>0){
    const p=ring.at(s.s),d=ring.dir(s.s);
    pulse(photons,series(54,u=>add(p,mul(d,u*.58))),D*.0026);
   }
  }
  if(['quiet','ports','flex','species'].includes(key)){
   const sprays=[];
   for(const [j,d] of smallIDs.entries()){
    if(key==='quiet'&&j!==4||key==='flex'&&j!==0||key==='species'&&j!==1)continue;
    const L=d.ls===10?4:5.5;
    for(let k=0;k<46;k++){
     const pos=frac(s.u*1.5+k/46),p=add(d.p,mul(d.d,pos*L));
     sprays.push(p);
    }
   }
    pulse(photons,sprays,Math.min(.1,D*.0034));
  }
 }
 const tags=[
  ['IP · 17 mm','注入点 · 17 mm',1.41],['SQFo',null,1.90],['DIP · 15°',null,2.82],
  ['SQFi',null,4],['DBA 01',null,5.18],['DBA 02',null,12],
  ['DK · off','原偶极踢铁 · 关闭',14.8],['8 conductors','8 根导体',15.7],
  ['κ(x)',null,15.7],['K₁',null,15.7],['LS01 · return','LS01 · 回到隔板',.82],
  ['DBA 02',null,12],['t + 320 ns',null,15.7],['K₂',null,15.7],['MIK · off','MIK · 无场',15.7],
  ['LS03',null,16],['τᵧ · 7.5 ms',null,16.57],['32 buckets','32 个射频桶',16],
  ['500 mA',null,16],['FinEstBeAMS',null,88],['DIP · 04',null,26.82],
  ['LS05',null,31.2],['RF 1',null,RF[0].s],['RF 2',null,RF[1].s],
  ['LC 1',null,RF[2].s],['LC 2',null,RF[3].s],['R1 · 100 MHz',null,33.64],
  ['LS05 · RF',null,32],['Bloch',null,72],['FlexPES',null,48],['SPECIES',null,56],
  ['185 × 13 µm',null,70.79],['Bloch · APPLE II',null,71],
  ['Δz',null,70.91],['E(t)',null,70.96],['Linear','水平线偏振',70.9],
  ['84 mm',null,70.96],['λ · 59 nm',null,71.28],['21 eV',null,72],
  ['28 periods','28 个周期',73.14],['LS10',null,73.83],['DIP · 10',null,74.82],['Bloch → A',null,76]
 ];
 tags.forEach(([en,zh,s],i)=>mark(en,zh||en,i===42?blochWorld([4,.066,0]):i===34||i===35?blochWorld([-1.03,.203,0]):offsetAt(s,0,s>15.4&&s<15.9?.011:s>70&&s<73?.05:.09),smallStages[i],smallStages[i]));
 update('',0,null);
 return {update,body,active,arcs,dipoles,wires,rfs,ids,roofs,channels};
}
