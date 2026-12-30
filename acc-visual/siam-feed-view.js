import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,gate,packetAt,lens,width,bridge,bumpAt,injectAt,extractAt,pulseShape,response,SPS} from './siam-feed.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as HBT,feedBTF as F,feedSpectrometer as D,cell,exitS,kickS,gun,syn,LQ,LSM,LSt,LCT,HQ,HSM,HSt,HCT,synQ,layout} from './siam-feed-orbit.js';
import {clamp,lerp,unit,add,mul,mix,ease,TAU,rad} from './siam-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('Siam · injector',null),active=group('Siam · injector motion',null);
 const vec=p=>new T.Vector3(...p),quadrupoles=[],bends=[],stations=[],screens=[],rf=[],sources=[],roofs=[];
 const positions=[0,1,2].map(k=>[+(k===0),+(k===1),+(k===2)]);
 const basis=(p,s)=>new T.Matrix4().makeBasis(...positions.map(v=>vec(p.axis(s,v))));
 function at(name,p,s,host=body){
  const g=group(name,'feed',p.at(s),null,host);
  g.quaternion.setFromRotationMatrix(basis(p,s));return g;
 }
 // Keep two fixed halves of a shell; hide only the foreground side in
 // close shots, restoring it for orbit and overview shots.
 const lids=[];
 function lift(m){lids.push({m,p:m.parent.position});return m;}
 const partial=(m,alpha=.204)=>{m.material=m.material.clone();Object.assign(m.material,glass(alpha));return m;};
 const face=(g,p,r,t,c)=>{
  const f=flange(g,0,r,c,t);f.rotation.y=PI/2;f.position.x=p;return f;
 };
 const cube=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({color:0xffffff,metalness:.39,roughness:.35,side:T.DoubleSide});
 const temp=new T.Object3D(),color=new T.Color();
 function bank(g,items,shape=cube){
  const model=new T.InstancedMesh(shape,mat,items.length);
  for(const [i,[x,y,z,l,h,d,c,a=0,yaw=0]]of items.entries()){
   temp.position.set(x,y,z);temp.scale.set(l,h,d);temp.rotation.set(a,yaw,0,'YXZ');temp.updateMatrix();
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
  for(const j of sides)partial(flange(h,j*L*.48,r,steel,.035*r),.36);return c;
 }
 function pipe(p,a,b,r){
  const pts=line(a,b,Math.ceil((b-a)*5.45)+2,s=>p.at(s));
  const obj=kit.pipe(pts,r,silver,body);Object.assign(obj.material,glass(.17));
 }
 const barrel=wallShape(.76,1,TAU,12),band=wallShape(.84,1,TAU,10);
 function quad(p,x,w=.156,name='Q',length=w*1.59){
  const g=at(name,p,x),rows=[];
  for(let j=0;j<4;j++){
   const a=j*PI/2+PI/4;
   const bar=(r,h,d,c)=>rows.push([0,r*w*cos(a),r*w*sin(a),length,h*w,d*w,c,a]);
   bar(.67,.232,1.17,navy);bar(.369,.413,.192,steel);bar(.435,.194,.422,j%2?teal:brass);
  }
  if(p===L){
   bank(g,rows.slice(6));partial(bank(g,rows.slice(0,6)));
  }else{bank(g,rows.slice(6,9));lift(bank(g,[...rows.slice(0,6),...rows.slice(9)]));}
  quadrupoles.push({p,g,x});
 }
 function bpm(p,x,r=.034,name='BPM'){
  const g=at(name,p,x);
  disk(g,0,.077,r,half,steel);
  for(const j of sides)face(g,j*.043,r,.003,marine);
  const bars=[];
  for(let j=0;j<4;j++){
   const a=j*PI/2;
   bars.push([0,.72*r*cos(a),.72*r*sin(a),.052,.094*r,.36*r,copper,a]);
   bars.push([0,1.25*r*cos(a),1.25*r*sin(a),.023,.64*r,.327*r,navy,a]);
  }
  bank(g,bars.slice(4));lift(bank(g,bars.slice(0,4)));stations.push({p,x,g});
 }

 // Thermionic triode. Separate heater, ceramic sleeves, grid and accelerating gap.
 const gunHead=at('Y646B · cathode',L,0);
 rod(gunHead,-.001,0,0,.0058,.002,copper,'x');
 for(let k=0;k<7;k++)rod(gunHead,-.005-k*.0046,0,0,k%2?.013:.0118,.00451,k%2?ceramic:steel,'x');
 face(gunHead,0,.0064,.00042,brass);
 kit.pipe(series(98,t=>[-.00237,.004*t*sin(TAU*4*t),.004*t*cos(TAU*4*t)]),.00032,copper,gunHead);
 const grid=at('3 µs · grid',L,gun.grid),gridset=[];
 for(let j=0;j<6;j++)for(const k of sides){
  const h=(j+.5)*.001*k,w=2*sqrt(.0064**2-h*h);
  gridset.push([0,h,0,.000043,.000051,w,steel],[0,0,h,.000044,w,.000049,steel]);
 }
 partial(bank(grid,gridset),.58);partial(face(grid,0,.0065,.00043,slate),.54);
 for(let j=0;j<4;j++)partial(face(grid,.011*j+.009,.013+.0024*j,.0012,ceramic),.41);
 const g0=at('100 kV',L,gun.gap);
 for(let j=0;j<4;j++)disk(g0,.004*j,j===3?.009:.003,.009+.004*j,j===2?half:cut,j===2?marine:copper);
 cover(g0,.024,.086);
 function coil(s,d,r){
  const m=at('Axial lens',L,s);
  for(const [t,j]of series(17,(u,k)=>[(u-.5)*d,k]))disk(m,t,d/18,j===0||j===16?r:r*.915,half,j===0||j===16?marine:brass);
  bank(m,[[0,-r,0,d,.31*r,2*r,navy],[0,-1.7*r,0,.66*d,1.16*r,r*.66,steel]]);
 }
 const toroid=(p,x,id)=>{
  const m=at(id,p,x);
  disk(m,0,.027,.037,cut,navy);
  const lip=face(m,0,.03,.006,copper);partial(lip);
  for(const k of sides)disk(m,k*.021,.009,.033,half,silver);
  lift(box(m,0,.041,0,.038,.029,.04,marine));lift(rod(m,0,.063,0,.006,.023,brass,'y'));
  stations.push({p,g:m,x});
 };

 for(const [x,n] of [[gun.CM1,'CM1 · WCM'],[gun.CM2,'CM2 · WCM'],[gun.CM3,'CM3 · ACCT']])toroid(L,x,n);
 toroid(B,LCT,'L-CT · 3100');toroid(R,syn.dc,'DCCT');
 HCT.forEach((s,j)=>toroid(HBT,s,['Turbo ICT','H-CM1','H-CM2'][j]));
 coil(.158,.082,.051);coil(.52,.121,.066);coil(.819,.088,.062);coil(gun.lens,.183,.106);
 const lip=wallShape(.25,1,PI),sideCells=[];
 for(const x of [gun.PB1,gun.PB2]){
  const m=at('Single gap · 1.4 kW',L,x);
  for(const j of sides){
   disk(m,.028*j,.009,.053,cut,copper);disk(m,.015*j,.019,.021,lip,brass);
  }
  disk(m,0,.056,.053,half,copper);box(m,0,.053,-.022,.032,.044,.021,marine);
 }
 const sideTank=at('8½ · SW',L,gun.b);
 const period=(gun.e-gun.b)/8.5;
 for(let j=0;j<9;j++){
  const d=j===0?period/2:period,x=j===0?period/4:period*j;
  sideCells.push(gun.b+x);
  disk(sideTank,x,d-.001,.055,half,j%2?copper:brass);
  disk(sideTank,x-d/2,.002,.047,lip,brass);
  if(j<8){
   const y=.055*(j%2===0?1:-1);
   rod(sideTank,x+d/2,y,-.019,.015,.033,copper,'z');
   rod(sideTank,x+d/2,y,-.043,.022,.019,marine,'z');
  }
 }
 for(const x of [gun.c1,gun.c2]){
  const g=at('2.3 m · 2π/3',L,x),ribs=[],teeth=[];
  const pitch=299.792458/(3*2856),margin=(gun.lin-60*pitch)/2;
  for(let i=0;i<60;i++){
   const a=margin+(i+.5)*pitch;
   ribs.push([a,0,0,pitch-.001,.059,.059,i%3?copper:brass]);
   teeth.push([a-pitch*.5,0,0,.005,.056,.056,i%3?brass:steel]);
  }
  bank(g,ribs,half);bank(g,teeth,lip);
  for(const x of [margin/2,gun.lin-margin/2]){
   disk(g,x,margin,.066,cut,steel);partial(face(g,x,.073,.014,blue),.51);
   box(g,x,.086,-.042,.081,.084,.046,slate);
  }
  for(let j=0;j<3;j++){
   const b=group('Girder','feed',[(j+.5)*gun.lin/3,-.028,0],null,g);plinth(b,.297,.187,.108);
  }
  rf.push(g);
 }
 const wave=at('2.856 GHz · 20 MW',L,gun.c1-.039);
 const driverZ=-.49;
 box(wave,1.72,.32,driverZ,3.32,.071,.041,steel);
 for(const x of [.086,3.341]){
  box(wave,x,.32,driverZ/2,.062,.071,.511,brass);box(wave,x,.218,-.04,.065,.226,.053,steel);
 }
 rod(wave,1.727,-.009,driverZ,.081,.662,copper,'y');
 for(let j=0;j<8;j++)rod(wave,1.727,.268-j*.081,driverZ,.105,.043,j%2?steel:navy,'y');
 box(wave,1.727,-.52,driverZ,.391,.315,.348,navy);sources.push(wave);
 for(const x of [4.542,4.832,5.124,7.835,8.12,8.367])quad(L,x,.129,'Matching triplet',.141);
 pipe(L,.075,L.C,.0104);pipe(B,0,B.C-.9,.0145);
 pipe(D,.06,D.C,.014);pipe(F,1.17,3.39,.016);
 pipe(HBT,.881,HBT.C-.92,.019);
 LQ.forEach((x,i)=>quad(B,x,.116,'L-Q'+(i+1),.10));
 HQ.forEach(([s,w,v],j)=>quad(HBT,s,.224,'H-Q'+(v>0?'F':'D')+(j+1),w));
 for(const [s,l,v] of synQ)quad(R,s,.229,v>0?'QF':'QD',l);
 const steelRail=(p,s,name,d=.123,r=.061)=>{
  const m=at(name,p,s);
  for(const j of sides){
   const roof=box(m,0,j*r,0,d,r*.209,2*r,slate);
   const coil=box(m,0,j*r*.69,0,d*.91,r*.34,r*1.32,copper);
   if(j>0){lift(roof);lift(coil);}
  }
  box(m,0,0,-r,d,2*r,.232*r,steel);
  return m;
 };
 LSt.forEach(x=>steelRail(B,x,'L steer',.076));HSt.forEach(x=>steelRail(HBT,x,'H steer',.10,.078));
 syn.bump.forEach(x=>steelRail(R,x,'Bump',.173,.087));steelRail(R,kickS,'Extraction kicker',.692,.106);
 steelRail(R,syn.strip,'Stripline',.255);bpm(R,syn.pickup,.048,'SYN · BPM');
 const plates=[];
 function jaw(p,x,r=.0075){
  const g=at('Slit',p,x);
  for(const j of sides){
   const m=box(g,0,0,j*(r+.014),.011,.041,.028,steel);
   const handle=rod(g,0,0,j*.052,.0043,.039,brass,'z');
   plates.push({m,x,p,j,r});
   if(p===L&&j===1){partial(m,.37);partial(handle,.43);}
  }
 }
 jaw(L,.086);jaw(L,8.521);jaw(L,8.822);jaw(D,.782);jaw(B,1.461);jaw(B,4.298,.010);
 for(const [p,x,id] of [[D,D.C,'FCM1'],[B,6.276,'L-FC']]){
  const o=p===D?D: {at:()=>B.local(B.mag[1].a,0),axis:(_,v)=>B.axis(B.mag[1].a,v)};
  const off=at(id+' · inactive',o,x);
  if(p===B){
   const y=.862;off.position.add(vec(B.axis(B.mag[1].a,[y,0,0])));
   const stub=kit.pipe([B.at(B.mag[1].a),off.position.toArray()],.012,steel,body);Object.assign(stub.material,glass(.19));
  }
  rod(off,.023,0,0,.036,.087,steel,'x');disk(off,-.014,.022,.041,whole,copper);
 }
 function screen(p,x,name){
  const g=at(name,p,x);
  const blade=box(g,0,.087,0,.0015,.038,.029,0x93bd96);blade.rotation.z=-Math.PI/4;
  const shaft=rod(g,0,.106,0,.0036,.113,steel,'y');
  const mirror=box(g,0,0,-.077,.044,.043,.003,silver);mirror.rotation.x=PI/4;
  rod(g,0,.091,-.078,.012,.066,slate,'y');
  box(g,0,.15,-.078,.051,.064,.046,navy);
  screens.push({p,x,name,blade,shaft,mirror});
 }
 screen(L,gun.sm,'SCM1');LSM.forEach((s,j)=>screen(B,s,'L-SCM'+(j+1)));
 syn.sm.forEach((s,j)=>screen(R,s,'SYN-SM'+(j+1)));
 HSM.forEach((s,j)=>screen(HBT,s,'HBT-SM'+(j+1)));
 // Every bend is sliced around its true reference arc. Upright and
 // horizontal bending magnets have different gap orientations.
 function bend(p,m,r){
  const amp=m.plane==='V'?PI/2:0;
  const lo=[],up=[],n=Math.ceil(m.L/.073);
  for(let j=0;j<n;j++){
   const x=lerp(m.a,m.b,(j+.5)/n);
   const g=at(m.name,p,x);
   g.rotateX(amp);
   const lower=[],upper=[];
   for(const k of sides){
    const v=k>0?upper:lower,w=m.L/n;
    v.push([0,k*r*.79,0,w+.00012,r*.258,r*2.04,marine],
     [0,k*r*.567,0,w,r*.186,r*1.58,brass],[0,k*r*.364,0,w,.218*r,r*.834,steel]);
    if(!(p===HBT&&m.name==='H-BV1'))v.push([0,k*r*.347,-r*.929,w,.689*r,.198*r,navy]);
   }
   lo.push(bank(g,lower));up.push(bank(g,upper));
  }
  const b=at(m.name+' · frame',p,m.s);
  if(p!==D)plinth(b,Math.min(m.L,.754),2.1*r,r*1.33);
  bends.push({p,m,lo,up});
 }
 R.mag.forEach(m=>bend(R,m,.198));B.mag.slice(0,2).forEach(m=>bend(B,m,.122));
 HBT.mag.slice(1,5).forEach(m=>bend(HBT,m,.197));
 bend(D,D.mag[0],.088);
 const blades=[];
 function blade(p,m,anchor,z,blade){
  const n=14;
  for(let j=0;j<n;j++){
   const x=lerp(m.a,m.b,(j+.5)/n),g=at(m.name+' · channel',p,x);
   const w=m.L/n;
   bank(g,[[0,-.041,z*.026,w,.046,.087,slate],[0,-.013,0,w,.004,.043,copper],
    [0,0,z*.026,w,.038,.007,navy]]);
   lift(bank(g,[[0,.016,0,w,.007,.043,brass]]));
  }
  const plate=at(m.name+' · blade',anchor[0],anchor[1]);
  blades.push(box(plate,0,0,blade,m.L,.027,.0016,copper));
 }
 blade(B,B.mag.at(-1),[R,.393-.447],-1,-.0195);
 blade(HBT,HBT.mag[0],[R,exitS+HBT.mag[0].L/2],-1,-.019);
 const storage={at:x=>[x,0,0],axis:(s,v)=>v};
 blade(HBT,HBT.mag.at(-1),[storage,-layout.Slen/2],1,layout.wall);
 for(const [a,b]of [[.46,exitS-.03],[exitS+.922,R.C-.544]])pipe(R,a,b,.023);
 const rfSyn=at('118 MHz · SYN',R,syn.RF);
 disk(rfSyn,0,.503,.236,half,copper);
 for(const j of sides){
  disk(rfSyn,.253*j,.013,.226,lip,brass);
  disk(rfSyn,.16*j,.17,.062,cut,copper);
  disk(rfSyn,.065*j,.032,.068,cut,brass);
 }
 box(rfSyn,0,-.243,0,.256,.061,.274,marine);
 rod(rfSyn,0,0,-.292,.046,.157,steel,'z');
 plinth(rfSyn,.35,.378,.324);
  const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const blueHead=particles(540,0x0976e4,.97,18),tail=particles(248,0xfb8019,.95),
  head=particles(320,0x00846b,.93),excite=particles(535,0xf9a32f),field=particles(552,indigo),
  halo=particles(320,0x009bc8,.73),white=particles(248,0x008681,.93,20),trail=particles(229,blue,.56),
  reject=particles(312,0xd33549,.85);

 blueHead.name='Siam · packet centre';head.name='Siam · packet front';tail.name='Siam · packet rear';
 excite.name='Siam · monitor light';white.name='Siam · camera light';
 const ref=path([[-1.47,0,0],[.632,0,0]],slate),bump=path([[-1.24,0,.018],[.47,0,.018]],teal);
 const slots=particles(17*20,slate,.92);
 slots.name='Siam · 17 RF intervals';
 const old=path(line(-2,2,82,x=>R.at(x)),steel),shifted=path(line(-2,2,158,x=>R.local(x,bumpAt(x))),teal);
 const closed=path(line(0,R.C,594,x=>R.at(x)),blue,.44);
 const rising=path(line(23,HBT.C,306,x=>HBT.at(x)),blue,.61);
 const testPort=path(line(0,F.C,18,x=>F.at(x)),slate);
 const unused=path(line(0,D.C,52,x=>D.at(x)),slate);
 const radOf=(s,k=.00221)=>clamp(s.distance*k,.000053,.084);
 function swirl(p,x,t,r,n=120){
  return series(n,u=>p.local(x+.006*sin(4*TAU*(u+t)),r*sin(TAU*u),r*cos(TAU*u)));
 }
 function cloud(s,spread=.0035,L=.029){
  const {x,p,f}=s,arr=[];
  for(let j=0;j<187;j++){
   const u=frac(f+j/187)-.5,v=j*2.39996,r=spread*sqrt(frac(.713*j))*sqrt(1-3.62*u*u);
   arr.push(p.local(x+L*u,r*sin(v),r*cos(v)));
  }
  pulse(blueHead,arr,radOf(s,.00266));
 }
 function primary(s){
  const {i,t,x,f,delay}=s,a=[],b=[],c=[];
  if(i<2){
   const g=i===0?0:gate(delay);
   for(let j=0;j<181;j++){
    const r=.00498*sqrt(j/181),angle=j*2.39996,z=r*cos(angle),y=r*sin(angle);
    a.push(L.local(.000028,z,y));
    if(i===0&&frac(.448*j)>t)continue;
    const phase=frac(.61803399*j),v=frac(phase+(i===1?3.6*f:0));
    const pass=frac(j*.367)<g;
    const w=i===0?.00196*t*phase:pass?.014*v:.00196*phase;
    b.push(L.local(w,z*(1-.26*w/.014),y*(1-.26*w/.014)));
   }
   pulse(excite,a,.000146);pulse(blueHead,b,Math.min(.000315,radOf(s,.0031)));
   if(i===1&&g>0){
    for(let j=0;j<38;j++){
     const angle=TAU*j/38;c.push(L.local(gun.grid,.00564*cos(angle),.00564*sin(angle)));
    }
    pulse(field,c,.000059+.00014*g);
   }
   return;
  }
  if(i<=8){
   for(let j=0;j<261;j++){
    const u=j/260,tau=206*(u-.5),position=packetAt(x,tau);
    const r=.00236*sqrt(frac(.433*j)),ang=j*2.4;
    (u<1/3?a:u<2/3?b:c).push(L.local(position,r*sin(ang),r*cos(ang)));
   }
   const h=radOf(s,.00281);
   pulse(head,a,h);pulse(blueHead,b,h);pulse(tail,c,h);
   let mode=[];
   if(i===2){
    for(const k of sides)for(let j=0;j<74;j++)mode.push(L.local(.054-.046*frac(j/74+1.25*f),k*.008,0));
   }else if(i===3||i===5){
    const gap=i===3?gun.PB1:gun.PB2;
    for(const k of sides)for(let j=0;j<51;j++)mode.push(L.local(gap+.008*(2*frac(j/51+f)-1)*cos(TAU*f),k*.0085,0));
   }else if(i===4)mode=swirl(L,gun.CM1,f,.028);
   else if(i>6){
    for(const [j,p]of sideCells.entries()){
     const e=cos(TAU*(2*f-j*.5));
     for(const k of sides)for(let a=0;a<18;a++)mode.push(L.local(p+.012*e*(a/18-.5),k*.009,0));
    }
   }
   pulse(field,mode,h*.82);return;
  }
  if(i===9){
   for(const k of sides)for(let j=0;j<135;j++){
    const u=frac(j/135+f),v=u*TAU*1.25,r=.005*lens(u);
    a.push(L.local(gun.lens+(u-.5)*.328,k*r*cos(v),k*r*sin(v)));
   }
   pulse(field,swirl(L,gun.lens,f,.084),.0016);pulse(head,a,.00082);
  }
  if(i===11||i===12){
   // A distinct new pulse enters from upstream after full withdrawal.
   const {at,hit,insert}=s.shot;
   if(at!==null&&!(i===11&&hit>.985)){
    for(let j=0;j<170;j++){
     const y=.00237*sin(j*2.4)*sqrt(j/170),z=.00346*cos(j*2.4)*sqrt(j/170);
     const d=at+.014*(j/169-.5);
     if(i===12||d<gun.sm-y-.0011)c.push(L.local(d,z,y));
    }
    pulse(blueHead,c,.00047);
   }
   if(hit>0){
    const n=Math.ceil(210*hit);
    for(let j=0;j<n;j++){
     const u=j/210,v=j*2.4,y=.00238*sqrt(u)*sin(v),z=.00455*sqrt(u)*cos(v)+.00135;
     a.push(L.local(gun.sm-y-.00115,z,y+.087*(1-insert)));
     const d=frac(f*2.41+u)*.198;
     if(i===11)b.push(L.local(gun.sm,-Math.min(.077,d),Math.max(0,d-.077)));
    }
    pulse(excite,a,.00026);pulse(white,b,.000374);
   }
   if(i===12&&!s.shot.next)pulse(white,swirl(L,gun.sm,f,.0136),.00053);
  }else cloud(s,.00259,i<=12?.008:.027);
  if(i===10||i===17){pulse(excite,swirl(L,i===10?gun.CM2:gun.CM3,f,.031),.00116)}
  if((i>12||i===12&&s.shot.next)&&i<=16){
   const m=i>=16?gun.c2:gun.c1;
   for(let j=0;j<60;j++){
    const step=299.792458/(3*2856),d=m+(gun.lin-60*step)/2+(j+.5)*step;
    const w=cos(TAU*((i===13?t-.5:2*f)-j/3));
    if(Math.abs(d-x)>.62*s.distance)continue;
    for(let k=0;k<8;k++){
     (w>0?a:b).push(L.local(d+.012*w*(k/7-.5),0,.011));
    }
   }
   pulse(excite,a,Math.min(.0031,radOf(s,.0031)));pulse(field,b,Math.min(.0031,radOf(s,.0031)));
   for(let j=0;j<220;j++){
    const u=frac(f+j/220),z=.014*cos(5.63*u);
    c.push(L.local(4.342+u*.965,z,.0032*sin(TAU*u)));
   }
   pulse(head,c,.0015);
  }
  if(i===18){
   unused.visible=true;
   pulse(head,line(L.C-.288,L.C+.48,75,v=>L.at(v)),.00335);
  }
 }
 function lowBeam(s){
  const {i,t,x,f}=s,a=[],b=[],c=[];
  if(i===26)old.visible=shifted.visible=true;
  cloud(s,.0032,.026);
  if(i===25)pulse(excite,swirl(B,LCT,f,.034),.00113);
  if(i===26){
   pulse(field,line(B.mag.at(-1).a,B.C,164,p=>B.local(p,0,.007)),.00185);
   pulse(head,line(-1,1.4,112,v=>R.local(v,bumpAt(v))),.0017);return;
  }
  for(let j=0;j<196;j++){
   const u=frac(j/196+.89*f),v=lerp(1.12,8.05,u);
   for(const k of sides){
    const e=i<20?0:k*(i===23?.013:.021);
    if(i===22&&Math.abs(e*bridge(4.298))>.01&&v>4.298)continue;
    (k>0?a:b).push(B.local(v,bridge(v)*e,0));
   }
   for(const k of sides)c.push(B.local(lerp(.42,10.12,u),k*width(lerp(.42,10.12,u),1),width(lerp(.42,10.12,u),-1)*.54*sin(j*1.21)));
  }
  if(i>=20&&i<=23){
   const sz=clamp(radOf(s),.00084,.0051);
   pulse(head,a,sz);pulse(tail,b,sz);
   if(i===22)pulse(reject,sides.map(k=>B.local(4.298,.012*k)),.00146);
  }else pulse(tail,c,Math.min(.00268,radOf(s,.00282)));
 }
 function ring(s){
  const {i,x,p,t,f,distance}=s,a=[],b=[],c=[];
  closed.visible=true;
  const size=radOf(s,.003);
  if(i<=28){
   old.visible=shifted.visible=true;
   for(let j=0;j<182;j++){
    const u=frac(j/182+f),d=lerp(-1.55,1.55,u);
    for(const k of sides)b.push(R.local(d,bumpAt(d)*(1-.36*t),k*.0018));
    const v=lerp(.393,cell,u);a.push(R.local(v,injectAt(v)));
   }
   pulse(head,b,size*.79);pulse(tail,a,size*.89);
   pulse(excite,syn.bump.flatMap(m=>swirl(R,m,f,.06,43)),.0062);
  }
  if(i===29){
   for(let j=0;j<209;j++){
    const u=frac(j/209+f),d=lerp(cell,cell*2,u),w=.041+.038*cos(2*TAU*u);
    for(const k of sides){
     a.push(R.local(d,k*w));b.push(R.local(d,0,k*(.082-w)));
    }
   }
   pulse(tail,a,.008);pulse(head,b,.008);
  }
  if(i===30||i===36||i===38){
   
   pulse(field,R.mag.flatMap(m=>line(m.a,m.b,31,d=>R.local(d,0,.074+.042*s.B))),clamp(.028*s.B,.008,.043));
   const off=i===30?.51:.77;
   for(let j=0;j<143;j++){
    const d=x-off*(j/143);
    a.push(R.at(d));b.push(R.local(d,.019*cos(j*2.4),.019*sin(j*2.4)));
   }
   pulse(tail,a,size*.73);pulse(halo,b,size*.52);
  }
  if(i===31||i===35){
   const station=i===31?syn.dc:syn.pickup;
   pulse(excite,swirl(R,station,f,.039),.00178);
  }
  if(i===32){
   const marks=[];
   for(let j=0;j<17;j++){
    const station=syn.RF+R.C*j/17;
    for(let k=0;k<20;k++){
     const a=TAU*k/20;
     marks.push(R.local(station+.31*cos(a),.31*sin(a),.044));
    }
   }
   pulse(slots,marks,.048);
   const h=clamp(.017*distance,.009,.41);
   pulse(excite,line(0,TAU,49,a=>R.local(s.x+h*cos(a),h*sin(a),.057)),h*.182);
  }
  if(i===33||i===39){
   for(const k of sides)for(let j=0;j<117;j++){
    const u=frac(f*2+j/117);
    b.push(R.local(syn.RF+.107*(u-.5)*cos(TAU*(t-.5)),k*.022,0));
   }
   pulse(field,b,.00266);
   for(let j=0;j<203;j++){
    const u=frac(f*1.85+j/203);
    a.push(R.local(syn.RF+.65*(u-.5),.00225*sin(j*.78),.0031*cos(j*1.77)));
   }
   pulse(tail,a,.00179);
  }
  if(i===34||i===35){
   const n=Math.floor(t*47),err=response(n);
   for(let j=0;j<144;j++){
    const u=frac(f+j/144);
    a.push(R.local(lerp(syn.strip-.192,syn.pickup+.154,u),.007*err*sin(TAU*(u-.28))));
   }
   pulse(tail,a,.00112);pulse(field,swirl(R,syn.strip,f,.049),.00163);
  }
  if(i===37){
   const m=R.mag[0];
   for(let j=0;j<176;j++)for(const k of sides){
    const u=frac(j/176+f);
    a.push(R.local(m.s+k*.36,.046*sin(j*1.28),.156*(u-.5)));
   }
   pulse(field,a,.0054);pulse(head,line(m.a,m.b,123,d=>R.at(d)),.0091);
  }
  if(i>=40){
   for(let j=0;j<198;j++){
    const u=frac(j/198+f),d=lerp(kickS-.146,exitS+.19,u);
    if(i>=41&&d<=exitS)a.push(R.local(d,extractAt(d)));
    b.push(R.at(d));
   }
   pulse(tail,a,clamp(size*.81,.00095,.013));pulse(head,b,clamp(size*.71,.00091,.012));
   if(i<42)pulse(field,swirl(R,kickS,f,.065),.0011+.0025*sin(PI*t)**2);
  }
  const coords=[s.point];
  for(let j=0;j<107;j++){
   const u=frac(j/107+f)-.5,d=x+u*clamp(.1*distance,.034,.26);
   const off=i<=28?injectAt(d):i>=41?extractAt(d):0,dev=Math.min(.011,.004*distance);
   coords.push(R.local(d,off+dev*cos(j*2.4),dev*sin(j*2.4)));
  }
  pulse(blueHead,coords,size*(1.11+1.73*ease(distance,11,24)));
 }
 function highBeam(s){
  const {i,t,f,x}=s,a=[],b=[];
  cloud(s,.0035,i===57?.012:.079);
  if(i===43)closed.visible=true;
  if(i>=49&&i<=54)rising.visible=true;
  if(i===49||i===50)testPort.visible=true;
  if(i>=55)ref.visible=bump.visible=true;
  if(i===44||i===47||i===55)pulse(excite,swirl(HBT,HCT[i===44?0:i===47?1:2],f,.031),.00111);
  for(let j=0;j<214;j++){
   const u=frac(f+j/214),d=clamp(x+(u-.5)*Math.min(s.distance*1.48,15),0,HBT.C);
   a.push(HBT.at(d));
   if((i===45||i===48||i===51||i===52))for(const k of sides)b.push(HBT.local(d,k*(.012+.010*sin(d*2.71)),0));
  }
  pulse(tail,a,radOf(s,.00175));pulse(head,b,radOf(s));
  if(i>=56)pulse(white,line(-1.228,.574,118,d=>[d,0,layout.bump]),.00147);
 }
 function update(id,f,s){
  active.visible=!!s;for(const c of channels){c.count=0;c.visible=false}for(const c of curves)c.visible=false;
  for(const {m,up,p}of bends){
   const off=(s&&s.distance<6.1)||(p===R&&(s?.p===R||s?.i===26||s?.i===43))||(p===s?.p||s?.i===18&&p===D);
   for(const q of up)q.visible=!off;
  }
  for(const {m,p} of lids){
   m.visible=!s||s.distance>8||(s.point[0]-p.x)**2+(s.point[1]-p.y)**2+(s.point[2]-p.z)**2>1.55;
  }
  const insert=s?.shot?.insert||0;
  const plate=screens[0];plate.blade.position.y=.087*(1-insert);plate.shaft.position.y=.14-.063*insert;
  if(!s)return;
  if(s.p===L)primary(s);else if(s.p===B)lowBeam(s);else if(s.p===R)ring(s);else highBeam(s);
 }
 const tags=['Y646B','3 µs','100 kV','PB1','CM1','PB2','Δt','8½ · SW','8 MeV','ML','CM2','SCM1','ACCT1','2π / 3','24 MeV','Q × 3','40 MeV','CM3','BM','L-SCM1','L-BM1','L-SCM2','L-SLIT1','L-BM2','L-SCM3','L-CT','IN','Bump × 4','SYN','QF · QD · QF','43.19 m','DCCT','h = 17','118 MHz','Stripline','BPM','2.1 kA/s','ρ = 3.03 m','442 A/s','U₀','K','Δx′','EX','15°','ICT','QD1 · QF2','H-BH1','H-CM1','QD3 · QF4','BTF','H-BV1','QF5 · QD6','Δy','H-BV2','H-BH2','H-CM2','IS','STR'];
 for(const [i,id] of feedStages.entries()){
  const s=feedState(id,1),w=tags[i];
  mark(w,w,add(s.focus,[0,.155*s.distance,0]),id,id);
 }
 update('',0,null);
 return {body,active,update,rf,stations,screens,blades,quadrupoles,bends,sources};
}
