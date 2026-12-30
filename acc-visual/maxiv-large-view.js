import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {largeRing as ring,largeIDs,largeMagnets,LI,RF,offsetAt,trackAt,nanoWorld,fieldMIK,kicks,optics,rfField} from './maxiv-large-orbit.js';
import {largeStages,nanoTangent,nanoElectron} from './maxiv-large.js';
import {add,mul,TAU,clamp,lerp,ease,mix} from './maxiv-time.js';
import {overviewRail} from './facility-overview.js';
const {steel,navy,slate,silver,brass,teal,blue,cyan}=colors;
const copper=0xc46230,warm=0xa8491f,rose=0xb53f53,orange=0xd95817,purple=0x7140b2,light=0xe89409;
const {L,C,ip,mik}=LI,range=(a,b,n,fn=ring.at)=>series(n,u=>fn(lerp(a,b,u)));
const ch=name=>'r3-'+name,rad=(d,hi=.26)=>clamp(.00395*d,.00041,hi);
export function buildLarge(kit,root,mark=()=>{},tr=null){
 const {T,group,box,rod,flange,shell,post,glass,channel,pulse,trace}=tools(kit,root);
 const body=group('R3 · 20 × 7BA',null),active=group('R3 · charges & radiation',null);
 const place=(name,key,s)=>group(name,ch(key),ring.at(s),ring.dir(s),body);
 const yokes=[],dipoles=[],rfs=[],wires=[],ids=[],ports=[],roofs=[];
 const cube=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({metalness:.39,roughness:.37});
 const stub=new T.Object3D(),paint=new T.Color();
 function bank(g,rows,geometry=cube){
  const m=new T.InstancedMesh(geometry,mat,rows.length);
  rows.forEach(([x,y,z,w,h,l,c,roll=0,angle=0],i)=>{
   stub.position.set(x,y,z);stub.scale.set(w,h,l);stub.rotation.set(0,angle,roll,'YXZ');stub.updateMatrix();
   m.setMatrixAt(i,stub.matrix);m.setColorAt(i,paint.setHex(c));
  });
  g.add(m);return m;
 }
 function lid(m,a,b){roofs.push({m,a,b});return m;}
 // All radial and longitudinal coordinates follow the same soft-edge
 // survey. One pair of split iron halves per block, rather than an
 // independent vessel around each quadrupole and corrector.
 const blocks=[['MC1',2.321,4.623],['UC1',5.925,8.32189],['UC2',8.725,11.12189],
  ['UC3',11.525,14.875],['UC4',15.27811,17.675],['UC5',18.07811,20.475],['MC2',21.777,24.079]];
 function magnetBlock(j,[name,a,b]){
  const base=L*j,mid=base+(a+b)/2,p=ring.frame(mid),g=place('7BA '+(j+1)+' · '+name,'cell',mid);
  const low=[],high=[],longSlot=largeIDs.some(m=>m.ls===j+1)&&b<=11.13;
  const dot=(v,x)=>v[0]*x[0]+v[2]*x[2];
  function local(s){
   const {p:q,theta}=ring.frame(s),d=q.map((x,i)=>x-p.p[i]);
   const z=dot(d,p.t),x=dot(d,p.n),angle=p.theta-theta;
   return (r,y,w,h,l,c,roll=0)=>(y>1e-7?high:low).push([x+r*Math.cos(angle),y,z-r*Math.sin(angle),w,h,l,c,roll,angle]);
  }
  for(let k=0;k<9;k++){
   const at=local(base+lerp(a,b,(k+.5)/9)),span=(b-a)/9;
   for(const side of sides){
    at(0,.115*side,.35,.027,span*.999,slate);
    at(-.145,.053*side,.048,.103,span*.99,navy);
    at(-.099,.106*side,.018,.016,span*.99,steel);
    if(!longSlot)at(.151,.061*side,.033,.077,span*.99,steel);
   }
  }
  low.push([0,-.159,0,.366,.038,(b-a)*.953,steel],[0,-.406,0,.307,.423,(b-a)*.736,silver]);
  for(const n of sides){
   low.push([n*.13,-.187,0,.032,.037,(b-a)*.86,navy],[-.184,-.161,n*.925,.02,.036,.082,teal]);
   high.push([n*.097,.132,0,.022,.01,(b-a)*.89,steel]);
  }
  for(const m of largeMagnets){
   if(m.ls!==j+1||m.block!==name)continue;
   const {s,kind,l}=m,at=local(s);
   if(m.degrees){
    dipoles.push(m);
    for(let k=0;k<9;k++){
     const emit=local(m.a+l*(k+.5)/9);
     for(const side of sides){
      emit(0,side*.042,.147,.046,l*.1095,m.degrees<2?teal:blue);
      emit(0,side*.081,.202,.023,l*.1095,copper);
      emit(-.078,side*.048,.018,.052,l*.1095,brass);
      emit(.077,side*.048,.014,.042,l*.1095,brass);
     }
    }
   }else if(kind==='BPM'){
    for(const n of sides){
     at(0,n*.022,.018,.006,.038,brass);at(0,n*.036,.01,.022,.017,steel);
     at(n*.022,0,.006,.016,.038,brass);at(n*.039,0,.026,.009,.022,steel);
    }
   }else if(kind.startsWith('C')){
    const h=kind==='CH';
    for(const n of sides){
     at(h?0:n*.053,h?n*.048:0,h?.116:.033,h?.03:.09,.037,0x9065b4);
     at(h?0:n*.034,h?n*.028:0,h?.089:.009,h?.009:.081,.033,copper);
    }
   }else{
    const count=kind[0]==='Q'?4:kind[0]==='S'?6:8;
    const family=count===4?kind[1]==='F'?teal:0x2375af:count===6?0x6c5dae:0x227f9e;
    for(let k=0;k<count;k++){
     const roll=(k+.5)*TAU/count,c=Math.cos(roll),d=Math.sin(roll);
     const row=(r,w,h,depth,col)=>at(c*r,d*r,w,h,depth,col,roll);
     row(.036,.034,.076/count,l*.95,family);
     row(.061,.019,.224/count,l*.84,brass);
     row(.084,.023,.292/count,l*.94,slate);
    }
   }
  }
  bank(g,low);lid(bank(g,high),base+a,base+b);yokes.push(g);
 }
 function vacuum(a,b,r=.013){
  const m=kit.pipe(range(a,b,Math.max(3,Math.ceil((b-a)*6))),r,copper,body);
  Object.assign(m.material,glass(.147));
 }
 for(let j=0;j<20;j++){
  for(const block of blocks)magnetBlock(j,block);
  const z=L*j;
  if(j===0){vacuum(0,ip-1.027);vacuum(ip,3.4,.017);vacuum(3.4,L-2.321);}
  else if(j===1){vacuum(z-2.321,mik-.256);vacuum(mik+.256,z+L-2.321);}
  else if(j===3){vacuum(z-2.321,z+4.68);vacuum(z+5.79,z+L-2.321);}
  else vacuum(z-2.321,z+L-2.321);
 }
 vacuum(C-2.321,C);
 const det=place('BPM · LS01','bpm',2.346);
 for(const n of sides)flange(det,n*.021,.026,steel,.0023);
 // Ti-coated sapphire chamber. Its end flanges stay clear of the
 // incoming trajectory. Copper returns run in two mirrored pairs.
 const kicker=place('02-L · MIK','wire',mik);
 const sapphire=shell(kicker,.016,.512,0x3094c5,.20);sapphire.scale.y=.768;
 const ti=shell(kicker,.0154,.51,steel,.087);ti.scale.y=.768;
 for(const n of sides){
  const f=flange(kicker,n*.256,.0177,steel,.00135);f.scale.y=.78;
  for(const q of sides)for(const k of [0,1]){
   const x=n*(k?.0123:.0037),y=q*(k?.0059:.0086);
   const m=rod(kicker,x,y,0,.00101,.519,k?copper:brass,'z');wires.push(m);
   for(const end of sides)rod(kicker,x,y,end*.257,.00129,.008,slate,'z');
  }
 }
 box(kicker,0,-.017,0,.049,.006,.468,navy);post(kicker,.109,.09,.37,-.039);
 // Ring-04 S1 vacuum cutaway incl. the slot to the photon channel.
 const wall=place('04-S1 · NEG','neg',3*L+5.235);
 const vault=(r,l,c,start,angle)=>{
  const geometry=new T.CylinderGeometry(r,r,l,42,1,true,start,angle).rotateX(Math.PI/2);
  const o=new T.Mesh(geometry,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,metalness:.49,roughness:.41}));wall.add(o);return o;
 };
 for(const n of sides){
  flange(wall,n*.55,.015,steel,.002);
  for(const d of [.15,.28,.41])flange(wall,n*d,.014,brass,.00074);
 }
 vault(.0134,1.11,copper,-Math.PI/2,Math.PI*.92);vault(.011,1.11,0x477c86,-Math.PI/2,Math.PI*.92);
 lid(vault(.0134,1.11,copper,Math.PI/2,Math.PI*.88),3*L+4.68,3*L+5.79);
 for(const n of sides){
  box(wall,.020,n*.0085,0,.024,.004,1.08,copper);
  box(wall,.026,n*.012,.23,.018,.006,.43,teal);
 }
 // Each cavity has a hollow re-entrant profile with two nose cones.
 // LatheGeometry uses radius/axis coordinates and permits true half cuts.
 for(const d of RF){
  const main=d.main,g=place((main?'RF ':'LC ')+d.ls,main?'rf':'passive',d.s),r=main?.257:.139,l=main?.836:.51;
  const shape=[[.165,-.5],[.165,-.105],[.248,-.095],[.276,-.302],[.41,-.341],[.805,-.334],
   [.944,-.27],[1,-.18],[1,.18],[.944,.27],[.805,.334],[.41,.341],[.276,.302],[.248,.095],[.165,.105],[.165,.5]];
  const profile=shape.map(([a,b])=>new T.Vector2(r*a,l*b));
  for(const n of sides){
   const geo=new T.LatheGeometry(profile,36,-Math.PI*.5,Math.PI).rotateX(Math.PI/2);
   const half=new T.Mesh(geo,new T.MeshStandardMaterial({color:copper,side:T.DoubleSide,metalness:.47,roughness:.34}));
   g.add(half);if(n>0){half.rotation.z=Math.PI;lid(half,d.s-l/2,d.s+l/2);}
   flange(g,n*l*.465,r*.197,steel,r*.027);
   flange(g,n*l*.104,r*.223,brass,r*.018);
   for(const u of [.08,.145]){
    const ridge=new T.Mesh(new T.TorusGeometry(r*1.019,r*.024,6,24,Math.PI),mat.clone());
    ridge.material.color.setHex(brass);ridge.rotation.z=Math.PI;ridge.position.z=n*l*u;g.add(ridge);
   }
  }
  if(main){
   rod(g,-r*.96,-r*.42,0,.034,.267,steel,'x');rod(g,-r*1.22,-r*.42,0,.047,.081,brass,'x');
   box(g,-r*1.61,-r*.42,0,.112,.134,.113,navy);
  }else rod(g,-r*.87,-r*.53,0,.021,.115,brass,'x');
  post(g,r*.81,r*1.48,l*.564,-r-.031);rfs.push(g);
 }
 for(const d of largeIDs){
  const {ls,s,l,mm,name,type}=d,isNano=ls===3,epu=type==='EPU';
  const g=place(name+' · '+type,isNano?'rows':'ports',s),nPole=Math.round(l*2000/mm),step=l/nPole;
  const rows=[];
  for(const n of sides){
   const blocks=[];
   for(const k of epu?sides:[0]){
    const width=epu?.035:.068;
    for(let j=0;j<nPole;j++){
     const z=-l/2+(j+.5)*step;
     blocks.push([.019*k,n*.027,z,width,.032,.88*step,j%2?rose:blue]);
     blocks.push([.019*k,n*.009,z,width*.68,.004,step*.23,steel]);
    }
   }
   blocks.push([0,n*.052,0,.109,.015,l+.025,slate],[0,n*.076,0,.133,.028,l+.079,silver]);
   for(let j=0;j<7;j++)blocks.push([-.054,n*.077,(j-3)*l/7,.021,.053,.087,teal]);
   const m=bank(g,blocks);rows.push(m);if(n>0)lid(m,d.a-.23,d.b+.23);
  }
  const housing=isNano?2.8:Math.min(l+.47,4.38);
  for(const n of sides){
   box(g,-.115,0,n*l*.356,.032,.347,.046,navy);
   box(g,-.068,-.113,n*l*.356,.175,.035,.055,steel);
   rod(g,-.114,.183,n*l*.356,.029,.072,teal);
   flange(g,n*housing*.48,.029,steel,.004);
  }
  post(g,.268,.236,housing*.776,-.184);
  if(!epu)shell(g,.094,housing,steel,.086);
  // A short port only. NanoMAX downstream is built by the beamline.
  const length=isNano?4:14;
  const chm=shell(g,.009,length-3.42,steel,.34);chm.position.z=(length+3.42)/2;
  if(!isNano){
   for(let j=0;j<8;j++)flange(g,lerp(7.7,13.88,j/7),.022,j%2?steel:teal,.004);
   for(const n of sides){
    box(g,n*.098,0,13.51,.116,.223,.37,navy);
    box(g,n*.049,0,13.91,.05,.159,.18,brass);
   }
  }
  ids.push({g,d,rows});ports.push(trace(active,[d.p,add(d.p,mul(d.t,length))],light,.93));
 }
 const core=channel(active,0x0755b6,168,.9,16),injected=channel(active,orange,168,.91,18);
 const train=channel(active,orange,96),bucket=channel(active,blue,880,.82),uLine=channel(active,purple,448,.92);
 const vLine=channel(active,teal,448,.93),radiation=channel(active,light,630,.91,14),dots=channel(active,cyan,192,.91,14);
 const hot=channel(active,0xde3f42,160,.93,15);
 const channels=[core,injected,train,bucket,uLine,vLine,radiation,dots,hot];
 // Meter-scale sleeves keep magnets, RF and ports legible above 70 m.
 const band=group('R3 · low magnification','r3-buckets',[0,0,0],null,active);
 const rail=overviewRail(T);
 rail(band,'r3-buckets',ring.at,0,C,640,2.15,0x84a5c0,-.32,.23);
 for(let i=0;i<20;i++){
  const z=i*L;
  rail(band,'r3-cell',ring.at,z+3.55,z+20.65,18,3.15,teal,-.162,.24);
  rail(band,'r3-match',ring.at,z+21.7,z+23.46,5,3.15,teal,-.162,.24);
 }
 for(const p of largeIDs)rail(band,'r3-ports',ring.at,p.a-.66,p.b+.66,3,3.7,0x863e9a,-.142,.33);
 for(const p of RF)rail(band,p.main?'r3-rf':'r3-passive',ring.at,p.s-1,p.s+1,3,4.6,p.main?copper:0x7048b5,-.11,.33);
 const base=trace(active,range(0,C,2113),blue,.68);
 const incoming=trace(active,range(ip,mik,1057,s=>offsetAt(s,trackAt(s).x*.001)),orange,.78);
 const wave=trace(active,range(-.999,.999,2221,nanoElectron),blue,.84);
 const guides=RF.map(d=>trace(active,range(d.s-.8,d.s+.8,7),d.main?orange:purple,.99));
 const profiles=series(155,(t,i)=>{
  const angle=i*2.399963,r=Math.sqrt(-2*Math.log(.036+.963*frac(i*.6121+.91)));
  const z=Math.cos(i*1.719)*Math.sqrt(-2*Math.log(.033+.965*frac(i*.3178+.28)));
  return [r*Math.cos(angle),r*Math.sin(angle),z];
 });
 function transfer(s,j=0){
  if(s>=ip)return offsetAt(s,trackAt(s,j).x*.001);
  const q=tr?tr.at(tr.C+s-ip):null;return q?[q[0]-137,q[1],q[2]]:[s,0,.0135];
 }
 function bunch(s){
  const {key,injection,onID,sourceX:a,distance:d}=s;
  const final=s.train?.last??(key==='lap'&&s.q===0&&d<60?9:0),z=s.head-final*C/176,loc=z%C;
  const showSpot=key==='spot'?s.u:key==='rows'?1-s.u:0;
  const r=rad(d,.154)+s.wide*.84,w=clamp(r*.86,.00027,.016),sigma=lerp(w,.00431,showSpot);
  const height=lerp(.7*w,.000267,showSpot);
  const length=key==='length'?.0089*s.stretch:clamp(.027*d,.0011,onID?.023:.124);
  function charge(fresh){
   const pts=profiles.map(([x,y,t])=>{
    const ds=length*t;
    let p=ring.at(loc+ds);
    if(fresh)p=s.dwell?offsetAt(z+ds,s.x*.001):transfer(z+ds,final);
    else if(onID)p=nanoElectron(a+ds);
    const {n}=ring.frame(loc+ds);
    return add(p,[x*sigma*n[0],y*height,x*sigma*n[2]]);
   });pulse(fresh?injected:core,pts,r*(fresh?1:injection?.79:1));
  }
  charge(false);if(injection)charge(true);
  const rows=[],added=[];
  if(d>1.7||key==='buckets'||s.train){
   const drift=key==='ports'||key==='refill'?s.u*18:key==='buckets'?s.u*9:0;
   for(let j=0;j<s.buckets;j++){
    if(j!==final&&j<10&&injection&&!s.train)for(let k=0;k<5;k++)added.push(transfer(s.head-3*j+(k-2)*.048,j));
    if(!j&&!drift)continue;
    for(let k=0;k<4;k++)rows.push(ring.at(z-3*j+drift+(k-1.5)*.095));
   }
   if(s.train){
    for(const p of s.train.samples)if(p.j!==final){
     for(let k=0;k<7;k++)added.push(transfer(p.s+(k-3)*.022,p.j));
    }
   }
   if(s.refill>0&&s.refill<1){
    const front=ip+frac(20*s.refill)*64;
    for(let j=0;j<10;j++)for(let k=0;k<6;k++)added.push(transfer(front-3*j+k*.043,j));
   }
   pulse(bucket,rows,Math.min(r*.83,.26+s.wide*.35));pulse(train,added,Math.min(r*1.84,.45+s.wide*.63));
  }
 }
 function kickerPulse(s){
  const p=[],q=[];
  for(const [j,rod] of wires.entries()){
   const n=j%2===0?1:-1;
   for(let k=0;k<13;k++){
    const z=mik+.51*(frac(k/13+n*s.u*1.5)-.5);
    (n<0?q:p).push(offsetAt(z,rod.position.x,rod.position.y));
   }
  }
  const sign=s.key==='return'?s.g:1;
  pulse(dots,p,.00076*sign+.0001);pulse(hot,q,.00076*sign+.0001);
  if(s.key==='wire'||s.key==='tube')return;
  const size=s.key==='notch'?s.u:s.key==='return'?s.g:1;
  const a=kicks[s.train?.last??0],u=s.key==='kick'?s.u:s.key==='return'?1:0;
  pulse(uLine,series(102,t=>{const x=lerp(-10,10,t);return offsetAt(mik,.001*x,fieldMIK(x)*.0039*size);}),.00031);
  if(s.key==='kick'){
   const plot=slope=>range(0,.056,65,z=>offsetAt(mik+z,.001*(a.x+z*slope*36)));
   pulse(vLine,plot(a.before),.00032);
   pulse(radiation,plot(lerp(a.before,a.after,u)),.00052);
  }else pulse(vLine,series(31,t=>offsetAt(mik,a.x*.001,a.delta*.0039*size*t)),.00039);
 }
 // In the R3 7BA, each mark follows the same lattice and the same fixed
 // transverse scale. ±0.1% momentum slices converge in the long straight.
 function opticsDisplay(s){
  const a=[],b=[],span=Math.min(8,.74*s.distance),beta=s.key==='beta'||s.key==='cell';
  for(let j=0;j<182;j++){
   const z=s.loc+span*(j/181-.50),m=optics(z),tilt=TAU*(j/23+s.u);
   if(beta){
    const h=Math.sqrt(m.bx)*.019,w=Math.sqrt(m.by)*.016;
    for(const n of sides){
     a.push(offsetAt(z,n*h,.0017*Math.cos(tilt)));
     b.push(offsetAt(z,.0017*Math.sin(tilt),n*w));
    }
   }else{
    const x=m.eta*.001*1180;
    a.push(offsetAt(z,x));b.push(offsetAt(z,-x));
   }
  }
  pulse(uLine,a,.0049);pulse(vLine,b,.0049);
 }
 function copperDraw(s){
  if(s.key==='wall'){
   const a=[],b=[],start=largeIDs[1].s;
   for(let j=0;j<111;j++){
    const t=frac(j/111+s.u*.5),l=5.06+.65*t;
    a.push(add(ring.at(start),mul(ring.dir(start),l)));
    const v=5.056+.36*t;b.push(offsetAt(start+v,.022*t,.004*Math.sin(5*t)));
   }
   pulse(radiation,a,.0021);pulse(hot,b,.0017);return;
  }
  if(s.key!=='neg'&&s.loc<3*L+4.9)return;
  const a=[],b=[];
  for(let j=0;j<64;j++){
   const k=TAU*frac(j*.618)/2+.12,phase=s.key==='neg'?clamp((s.u-.33*frac(j*.711))/.64):0;
   const r=.0108*lerp(.27+.4*frac(j*.374),1,phase);
   const l=3*L+5.175+.058*(frac(j*.2463)-.5);
   (phase>.996?b:a).push(offsetAt(l,r*Math.cos(k),-r*Math.sin(k)));
  }
  pulse(uLine,a,.00049);pulse(vLine,b,.00052);
 }
 function fields(s){
  const d=RF.find(m=>Math.abs(m.s-s.loc)<.57);if(!d)return;
  const u=d.main?1:s.strength,rate=d.main?1:3,a=[],b=[];
  for(let j=0;j<9;j++)for(let i=0;i<17;i++){
   const phase=frac(s.u*rate+j/9),r=(d.main?.045:.025)*u*(1+.21*Math.sin(TAU*phase)),theta=TAU*i/17;
   a.push(offsetAt(d.s+(d.main?.148:.091)*(phase-.5),r*Math.cos(theta),r*Math.sin(theta)));
  }
  pulse(d.main?radiation:uLine,a,d.main?.0041:.0025);
  if(!d.main&&s.key==='flat'){
   for(let i=0;i<116;i++){
    const x=i/115-.5;b.push(offsetAt(d.s+x*.351,0,(rfField(x)-LI.U)*.000218));
   }
   pulse(vLine,b,.00151);
  }
 }
 function waves(s){
  const x=s.sourceX,d=s.distance;
  if(x<-.999)return;
  if(x<1){
   if(s.key==='period'){
    pulse(radiation,series(139,t=>nanoTangent(x,t*.027)),.00038);
    const recent=[];
    for(let j=0;j<6;j++){
     const h=LI.period*.5,k=Math.floor((x+.999)/h)-j,z=-.999+k*h;
     if(k<1)continue;
     for(let i=0;i<18;i++)recent.push(nanoTangent(z,(x-z)*(1+i/81)));
    }
    if(recent.length)pulse(dots,recent,.00025);
    return;
   }
   // Fixed phase alignment on axis. Wave spacing is stretched, while
   // the electron and all 222 half poles retain their longitudinal scale.
   const a=[],b=[],k=clamp(s.periods/111),extent=clamp(d*.35,.032,.45),size=clamp(d*.065,.002,.039);
   for(let j=0;j<194;j++){
    const u=j/193,theta=TAU*(5*u-2*s.u);
    a.push(nanoWorld([x+extent*u,-.0022,size*(.22+.78*k)*Math.sin(theta)]));
   }
   for(let i=0;i<12;i++){
    const u=frac(i/12+2*s.u),r=size*u*(1-.86*k);
    b.push(nanoWorld([x+extent*u,r*Math.cos(9*i),r*Math.sin(9*i)]));
   }
   pulse(radiation,a,rad(d)*(.76+.24*k));pulse(dots,b,rad(d)*.68);
  }else{
   const p=series(73,u=>nanoWorld([x-u*clamp(d*.17,.042,.33),0,0]));
   const gap=ring.at(x)[2];
   pulse(radiation,p,Math.min(rad(d),Math.max(.00078,gap*.245)));
  }
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,a,b} of roofs){
   const c=(a+b)/2,v=s?Math.abs(s.loc-c):Infinity;
   m.visible=!s||s.distance>27||Math.min(v,C-v)>Math.max(.24,s.distance*.97)+(b-a)/2;
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s)return;
  const {key,distance:d,loc,wide}=s;
  band.visible=wide>0;
  if(band.visible)for(const m of band.children)Object.assign(m.material,{transparent:true,depthWrite:false,opacity:.87*wide});
  base.visible=!s.onID||s.sourceX>1;incoming.visible=s.injection&&s.s<=mik+.38;wave.visible=s.onID&&s.sourceX<1;
  ports.forEach((m,j)=>{m.visible=key==='ports'||j===0&&(key==='select'||s.onID&&s.sourceX>1);});
  guides.forEach(m=>{m.visible=key==='balance';});
  bunch(s);
  if(['tube','wire','notch','kick','train','return'].includes(key))kickerPulse(s);
  if(['cell','beta','eta','close'].includes(key)&&d<16)opticsDisplay(s);
  if(['copper','neg','wall'].includes(key))copperDraw(s);
  if(['rf','gain','passive','flat','length'].includes(key)&&d<3)fields(s);
  if(s.onID)waves(s);
  if(key==='loss'||key==='soft'||key==='unit'){
   const v=key==='soft'?3.57:key==='unit'?7.14:3*L+7.09;
   if(loc>v){
    const a=[];
    for(let j=0;j<5;j++){
     const z=lerp(v,Math.min(v+.69,loc),j/5);
     for(let k=0;k<29;k++)a.push(add(ring.at(z),mul(ring.dir(z),(loc-z)*frac(k/29+s.u))));
    }
    pulse(radiation,a,rad(d)*.56);
   }
  }
  if(key==='ports'||key==='select'){
   const a=[];
   for(const p of largeIDs){
    if(key==='select'&&p.ls!==3)continue;
    const reach=lerp(p.ls===3?4:14,p.ls===3?55:37,wide);
    for(let i=0;i<59;i++)a.push(add(p.p,mul(p.t,frac(i/59+s.u*.83)*reach)));
   }
   pulse(radiation,a,Math.min(.15+.60*wide,d*.0036));
  }
  if(key==='balance'){
   const a=[],b=[];
   for(const {s:z,main} of RF)(main?a:b).push(...range(z-.46,z+.46,5));
   pulse(radiation,a,.76);pulse(uLine,b,.657);
  }
 }
 const labels=[
  ['SM3B · 13.5 mm',2.09],['BPM · CH · CV',2.37],['QFend',2.8],['OXY · QDend',3.275],
  ['DIPm · 1.5°',3.76],['UC1 · 3°',7.6],['SFi',11.8],['5 × 3°',16],['MC2 · 1.5°',22.62],
  ['LS02',26.4],['Ti · Al₂O₃',28.17],['8 Cu',mik],['Δx′(x)',mik],['MIK',mik],
  ['10 × 30 pC',mik+.17],['528 m',26],['t + 1761 ns',mik],['τₓ · 15.73 ms',mik],
  ['h = 176',26.4],['300 mA',ip],['MC1 · UC1',56],['βₓ · βᵧ',60.4],['δ = ±0.1%',65.4],['ηₓ ≈ 0',79.2],
  ['Ø 22 mm',84.25],['NEG',84.38],['Cu',84.59],['UC1',86.8],['LC · 299.793 MHz',RF[1].s],['V₁ + V₃',RF[1].s],
  ['σₜ',RF[1].s+.31],['RF · 99.931 MHz',RF[4].s],['eV(φₛ)',RF[4].s],
  ['6 RF · 3 LC',RF[4].s],['10 ID',79.2],['NanoMAX',51.53],['σₓ · σᵧ',51.761],
  ['IVU18',51.801],['λᵤ = 18 mm',51.832],['Δℓ = 5λ₅',51.9],['n = 5',52.04],['111 × 18 mm',53.7],['LS03',55.9],
  ['DIPm',56.64],['NanoMAX · +4 m',56.8]
 ];
 labels.forEach(([name,z],j)=>{
  const h=z>51.7&&z<52.1||Math.abs(z-mik)<.19||z>84.2&&z<84.46?.011:.074;
  mark(name,name,j===labels.length-1?nanoWorld([4,.023,0]):offsetAt(z,0,h),largeStages[j],largeStages[j]);
 });
 update('',0,null);return {body,active,yokes,dipoles,wires,rfs,ids,channels,roofs,update};
}
