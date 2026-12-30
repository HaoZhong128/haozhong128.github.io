import {SIRIUS,siriusRing as ring,siriusMagnets,siriusDevices,siriusIDs,siriusPorts,offset,track,optics,oscillation,carnaubaWorld,wires,kick} from './sirius-ring-orbit.js';
import {siriusStages,siriusState,turnOffset,damping} from './sirius-ring.js';
import {tsShot,feedTR} from './sirius-feed-orbit.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './sirius-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,R1,R2,inj,dp,nlk,bc}=SIRIUS;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'sirius-'+k;
export function buildSiriusRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('LNLS · Sirius',null),active=group('SI · 3 GeV',null);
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
 const blocks=new Map(),monitors=[],fcs=[];
 function row(s,x,y,w,h,l,c,a=0){
  const j=Math.floor(s/1.4);
  if(!blocks.has(j))blocks.set(j,[[],[]]);
  const f=ring.frame(s),p=offset(s,-x,y);
  blocks.get(j)[y>0?1:0].push([p[0],p[1],p[2],w,h,l,c,a,Math.PI*.5-f.theta]);
 }
 function open(s){
  for(const p of siriusPorts){
   const delta=s-p.s;
   if(delta<0||delta>13.4)continue;
   const d=sub(ring.at(s),p.p),z=p.t[0]*d[2]-p.t[2]*d[0];
   if(z>0&&z<.212)return true;
  }
  return false;
 }
 for(const m of siriusMagnets){
  const {s,l,type,family}=m;
  if(type==='B'){
   dipoles.push(m);
   const count=family==='BC'?22:13;
   for(let j=0;j<count;j++){
    const x=m.a+l*(j+.5)/count,f=ring.frame(x),w=l/count;
    const hot=family==='BC'&&Math.abs(x-s)<.061;
    for(const k of sides){
     row(x,.012,.035*k,.143,.028,w*.979,hot?red:family==='B2'?0x127f86:0x275b96);
     row(x,.013,.065*k,.197,.024,w*.999,hot?brass:copper);
     row(x,-.016,.108*k,.235,.049,w*.97,hot?violet:navy);
     row(x,-.114,.054*k,.034,.114,w*.986,slate);
     if(family==='BC')row(x,.011,.159*k,.164,.043,w*.977,f.field>1?red:steel);
    }
   }
  }else{
   const n=type==='Q'?4:6,clear=open(s);
   for(let j=0;j<n;j++){
    const a=(j+.5)*TAU/n,r=Math.cos(a),p=Math.sin(a);
    const pole=(x,w,h,c)=>{
     if(clear&&r>0&&Math.abs(x*p)<.011+(w*Math.abs(p)+h*Math.abs(r))/2)return;
     row(s,x*r,x*p,w,h,l*.955,c,a);
    };
    pole(.046,.053,.099/n,n===4?m.pol>0?teal:blue:m.pol>0?0xc56932:0x963e52);
    pole(.078,.021,.251/n,brass);pole(.099,.024,.502/n,slate);
   }
   for(const a of sides){
    row(s,0,.116*a,.236,.023,l*.969,navy);
    row(s,-.109,.055*a,.023,.113,l*.979,steel);
    if(!clear)row(s,.109,.055*a,.023,.113,l*.979,steel);
   }
  }
  const base=type==='B'?-.213:-.166;
  row(s,0,base,.258,.033,l*.982,slate);row(s,0,base-.085,.161,.158,l*.583,steel);row(s,0,base-.179,.238,.039,l*.752,navy);
 }
 for(const m of siriusDevices){
  const {s,family,l}=m;
  const bpm=family==='BPM'||family==='IDBPM',fc=family.startsWith('FC');
  if(bpm)bpms.push(m);
  else if(fc)fcs.push(m);
  else if(!/^(CV|ID[CQ]|DCCT|GBPM|BbB|Tune|Ping|Scrap)/.test(family))continue;
  const w=l>.004?l:.056;
  const r=family==='IDC5'?.119:family==='DCCT'?.083:.053;
  for(const a of sides){
   row(s,0,r*.8*a,r*1.97,r*.39,w*.94,bpm?silver:fc?0x9a6ec7:teal);
   row(s,0,r*1.16*a,r*.489,r*.36,w*.648,bpm?brass:steel);
   if(bpm){
    for(const j of sides)row(s,j*.027,a*.025,.008,.023,.013,copper);
   }else if(!open(s)){
    row(s,-r,.012*a,.012,.033,w,steel);
    row(s,r,.012*a,.012,.033,w,steel);
   }
  }
 }
 for(const [j,parts] of blocks){
  for(let k=0;k<2;k++){
   const list=parts[k];if(!list.length)continue;
   const m=batch(body,list);m.name='SI · '+(j*1.4).toFixed(2);
   if(k)cap(m,(j+.5)*1.4,1.481);
  }
 }
 const pipe=kit.pipe(range(.059,C-1.858,3873),.013,0xb96f49,body);
 Object.assign(pipe.material,glass(.207));
 // Standby dipole and pulsed nonlinear magnet are separate devices.
 const K0=mount(dp.s,'InjDpKckr','standby');kickers.push(K0);
 const dpTube=shell(K0,.035,dp.l,cyan,.318);dpTube.scale.y=.56;
 for(const n of sides){
  box(K0,0,n*.033,0,.117,.021,dp.l,teal);
  box(K0,n*.076,0,0,.027,.068,dp.l,steel);
  box(K0,0,n*.057,0,.176,.024,dp.l,slate);
  flange(K0,n*.197,.041,steel,.004);
 }
 post(K0,.215,.177,.28,-.113);
 const K1=mount(nlk,'InjNLKckr','wires');kickers.push(K1);
 const ceramic=shell(K1,.017,inj.l,0xe5dfc1,.247);ceramic.scale.y=.356;
 const carrier=group('NLK · 8 + 4',ch('trim'),[0,0,0],null,K1);
 for(const [x,y,t] of wires)rod(carrier,-x*.001,y*.001,0,.000433,inj.l,t>0?blue:copper,'z');
 for(const p of sides)for(const q of sides){
  rod(carrier,p*.0113,q*.0071,0,.000382,inj.l,violet,'z');
  rod(carrier,p*.0222,q*.0129,0,.0016,inj.l,steel,'z');
 }
 for(const n of sides){
  const lip=flange(K1,n*.226,.019,navy,.0012);lip.scale.y=.469;
  const c=box(K1,0,n*.016,0,.047,.003,.43,slate);
  if(n>0)cap(c,nlk,.226);
 }
 post(K1,.239,.125,.271,-.044);
 // Two single-cell CESR-B cryomodules share 03SP. The central marker in
 // the online model represents their combined voltage.
 const profile=[[-.284,.109],[-.138,.109],[-.095,.181],[-.076,.215],[-.033,.244],[0,.249]];
 const shellShape=profile.concat(profile.slice(0,-1).reverse().map(([z,r])=>[-z,r]));
 const halves=[0,1].map(j=>new T.LatheGeometry(shellShape.map(([z,r])=>new T.Vector2(r,z)),38,(j+.5)*Math.PI,Math.PI).rotateX(Math.PI/2));
 const niobium=new T.MeshStandardMaterial({color:0xbad9ec,side:T.DoubleSide,metalness:.604,roughness:.293});
 for(const z of [R1,R2]){
  const g=mount(z,'CESR-B · '+(z===R1?'A':'B'),z===R1?'rf1':'rf2');rfs.push(g);
  for(let j=0;j<2;j++){
   const m=new T.Mesh(halves[j],niobium);g.add(m);if(!j)cap(m,z,.36);
  }
  const bath=shell(g,.333,.771,cyan,.247),vessel=shell(g,.475,1.328,slate,.231);
  for(const n of sides){
   flange(g,n*.671,.461,steel,.024);flange(g,n*.484,.34,navy,.017);flange(g,n*.302,.118,brass,.009);
   const out=shell(g,.109,.669,steel,.293);out.position.z=n*.615;
   flange(g,n*.932,.152,navy,.019);
   for(let j=0;j<18;j++){
    const a=j*TAU/18,r=.137;
    box(g,r*Math.cos(a),r*Math.sin(a),n*.786,.026,.026,.171,0x58657b);
   }
   rod(g,0,.563,n*.278,.071,.247,steel);
   rod(g,0,.701,n*.278,.102,.048,navy);
  }
  box(g,.491,0,-.218,.747,.142,.226,steel);box(g,.883,.166,-.218,.149,.466,.218,navy);
  for(let j=0;j<4;j++)box(g,.881,.052+j*.091,-.218,.186,.024,.274,j%2?brass:teal);
  post(g,.256,.814,.947,-.529);
 }
 const sliders=[];
 for(const d of siriusIDs){
  const g=mount(d.s,d.name+' · '+d.type,d.sector===6?'vpu':'ports'),vpu=d.type==='VPU29',n=d.n?d.n*2:3;
  ids.push(g);
  for(const a of sides){
   const bank=group(d.type+' · '+a,null,[0,0,0],null,g),rows=[];
   if(vpu){
    bank.rotation.z=Math.PI*.5;
    if(d.sector===6)sliders.push({a,bank});
   }
   const l=vpu?1.479:d.l,r=vpu?.00485:.011;
   for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*l/n;
    rows.push([0,a*(r+.014),x,.061,.028,l/n*.947,i%2?0xcd4554:0x2076c0]);
    if(d.type==='DELTA52'||d.type==='UE44')rows.push([a*.046,0,x,.026,.045,l/n*.969,i%2?teal:brass]);
   }
   rows.push([0,a*.053,0,.121,.03,l,slate],[0,a*.082,0,.154,.026,l,teal]);
   for(let i=0;i<6;i++)rows.push([0,a*.103,l*(i-2.5)*.161,.171,.018,.029,navy]);
   batch(bank,rows);
   if(a>0&&!vpu)cap(bank,d.s,d.l/2);
   const rail=box(g,0,a*.183,0,.377,.037,d.l,navy);if(a>0)cap(rail,d.s,d.l/2);
   for(const j of sides){
    rod(g,j*.171,0,a*d.l*.37,.014,.388,steel);
    rod(g,j*.223,-.085,a*d.l*.37,.013,.199,teal);
    box(g,j*.211,.113,a*d.l*.37,.049,.049,.071,slate);
   }
   post(group('ID support',null,[0,0,a*d.l*.258],null,g),.226,.357,.181,-.237);
  }
 }
 for(const src of siriusPorts){
  const L=src.type==='B'?5.3:10,end=add(src.p,mul(src.t,L));
  const beam=trace(active,[src.p,end],light,.844);
  if(src.name==='CARNAÚBA'){
   const tube=kit.pipe([src.p,end],.012,steel,body);Object.assign(tube.material,glass(.157));
  }
  ports.push({beam,src,L});
 }
 const stored=channel(active,deep,332,.988,17),fresh=channel(active,orange,332,.985,18),train=channel(active,blue,966,.91);
 const photons=channel(active,light,916,.955,14),pos=channel(active,teal,547,.936,14),neg=channel(active,violet,517,.947,14),aux=channel(active,red,459,.926,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];
 const guide=trace(active,range(0,C,3164),deep,.69);
 const track1=trace(active,range(0,C,4297,z=>track(z).p),orange,.819);
 const orbit=trace(active,range(-.7395,.7395,1793,z=>oscillation(z,SIRIUS.gap,7850).p),deep,.753);
 const scatter=series(125,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000176,.406);
 function bunch(s){
  const {i,loc,u,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.681,.000186,.053);
  const span=clamp(.036*d,.001,onID?.0042:.129);
  const n=ring.frame(loc).n;
  const filled=d>4&&(i===29||i===38||i===39);
  for(const k of filled?[]:inject?[0,1]:[0]){
   const a=scatter.map(([a,b,c])=>{
    const z=s.s+span*c;
    let p=ring.at(z);
    if(k)p=s.damp||s.phase?offset(z,.001*s.x):z<0?tsShot(feedTR.C+z):track(z).p;
    if(onID&&X+span*c<=SIRIUS.L/2)p=oscillation(X+span*c,s.g,7850).p;
    return [p[0]+r*a*n[0],p[1]+r*b*.369,p[2]+r*a*n[2]];
   });
   pulse(k?fresh:stored,a,w*(.906+(inject?s.wide*(k?3.58:1.5):0)));
  }
  if(i===28){
   // First pass, followed by a stroboscopic view at the same azimuth on later turns.
   const returnPhase=ease(u,.57,1),v=.112*ease(u,.15,.57)-.071;
   pulse(fresh,scatter.map(([a,b,c])=>{
    const z=v*(1-returnPhase)+.008*c,p=z<0&&u<.57?tsShot(feedTR.C+z):offset(z,.001*track(Math.max(z,0)).x*Math.cos(TAU*3*returnPhase)*Math.exp(-4*returnPhase)*(1-returnPhase));
    return [p[0],p[1]+b*.000338,p[2]+a*.000639];
   }),w*1.13);
  }
  if(filled){
   const x=u*C*(i===29?1:2);
   pulse(train,Array.from({length:864},(_,j)=>ring.at(x-j*C/864)),.306);
   pulse(stored,range(x-2.4,x,33),1.18);
   if(i===39){
    const b=[];
    for(const {src,L} of ports)for(let h=0;h<29;h++)b.push(add(src.p,mul(src.t,L*frac(u*1.35+h*.011))));
    pulse(photons,b,.512);
   }
  }
 }
 function nlMotion(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[],c=[],p=[];
  for(const [x,y,t] of wires){
   for(let j=0;j<47;j++){
    const z=nlk+(frac(j/47+t*u*1.93)-.5)*.44;
    (t>0?a:b).push(offset(z,x*.001,y*.001));
   }
  }
  if(i===5||i===6||i===8){
   for(let j=0;j<=226;j++){
    const t=j/226,x=(t-.5)*28,y=kick(x)*s.pulse*.0013;
    c.push(offset(s.loc+.004,x*.001,y));
    if(i===6){
     const dz=.048*t; // Compare a field-free continuation with the kicked orbit.
     p.push(offset(nlk+dz,.001*(SIRIUS.xN+SIRIUS.incidence*dz)));
    }
   }
  }
  if(i===7){
   for(const q of sides)for(const y of sides)for(let j=0;j<48;j++){
    const z=nlk+(frac(j/48+q*u*2.13)-.5)*.44;
    c.push(offset(z,q*.0113,y*.0071));
   }
  }
  const r=Math.min(w*.789,.0012)*(.19+.81*s.pulse);
  if(s.pulse>1e-4){pulse(pos,a,r);pulse(neg,b,r);}
  pulse(aux,c,w*.754);pulse(photons,p,w*.694);
 }
 function transport(s){
  const {i,u,distance:d,loc}=s,w=width(d),a=[],b=[],p=[];
  const l=Math.min(16.4,.833*d);
  for(let j=0;j<=197;j++){
   const t=j/197,z=loc+(t-.5)*l,m=optics(z);
   if(i===9){
    for(const side of sides)(side>0?a:b).push(offset(loc,.025*side,.024+.008*Math.sin(2*TAU*t)));
   }else if(i===12||i===15||i>=17&&i<=20){
    const f=ring.frame(loc),q=ring.frame(z);
    a.push(offset(z,0,.033*q.field));
    b.push(offset(z,.186*m.eta));
    if(i>=18){
     const v=add(f.p,mul(f.t,t*.326*d));
     p.push(v);
     if(i===20)p.push(add(v,mul(f.n,t*.041*d*Math.sin(TAU*5*u))));
    }
   }else if(i===14){
    const x=.011*(1+.25*Math.sin(u*TAU));
    a.push(offset(z,x-.0058*t*t));b.push(offset(z,-x-.0058*t*t));
   }else if(i===22||i===23){
    a.push(offset(z,m.eta*1.21));b.push(offset(z,-m.eta*1.21));
   }else{
    for(const q of sides){
     a.push(offset(z,q*.0042*Math.sqrt(m.bx)));
     b.push(offset(z,0,q*.0042*Math.sqrt(m.by)));
    }
   }
  }
  pulse(pos,a,w*.673);pulse(neg,b,w*.665);pulse(photons,p,w*.763);
 }
 function rf(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[],p=[];
  const v=Math.sin(s.r);
  for(const z of [R1,R2])for(let row=0;row<7;row++){
   for(let j=0;j<27;j++){
    const t=frac(j/27-(v>0?1:-1)*u*2.3);
    (v>0?a:b).push(offset(z+.224*(t-.5)*Math.abs(v),(row-3)*.016,.022));
   }
  }
  if(i<=32||i===35){
   const path=[[.883,.411],[.883,0],[.38,0],[.132,0]];
   for(let j=0;j<149;j++){
    const t=frac(u*2.3-j*.0048)*3,k=Math.floor(t),[x,y]=mix(path[k],path[k+1],frac(t));p.push(offset((i<=32?R1:R2)-.218,-x,y));
   }
  }
  pulse(pos,a,Math.min(.012,w*.694));pulse(neg,b,Math.min(.012,w*.697));pulse(photons,p,Math.min(.029,w*1.276));
 }
 function vpu(s){
  const {u,i,X,distance:d}=s,w=width(d),a=[],b=[],p=[],c=[];
  const pt=(x,y,z=0)=>carnaubaWorld([x,y,z]);
  for(let j=0;j<=206;j++){
   const t=j/206,x=X+(t-.455)*Math.min(.773*d,.422);
   if(i===42){
    for(const q of sides)a.push(pt(-.732+.108*t,0,q*s.g*.0005));
   }else if(i===43){
    const y=.00143*s.error*Math.sin(Math.PI*t),r=.00043*s.error*t;
    a.push(pt(x,y,r));b.push(pt(x,.13*y,.085*r));
   }else if(i>=44&&i<=51){
    const o=oscillation(x,s.g,7850);a.push(o.p);
    if(i===44||i===45||i===47)b.push(pt(x,0,.009*o.b/.54));
    if(i===46){
     p.push(pt(X+t*.031,.028*Math.sin(TAU*(t-u))));
     c.push(pt(X,.029*t*Math.sin(-u*TAU)));
    }
    if(i===48){
     // One photon and one electron. Only the displayed axial lead is enlarged.
     const lead=s.lead*4.2e7;
     p.push(pt(X+lead*t,.032));c.push(pt(X+lead,.032*t));
    }else if(i===49){
     const z=X+.357*d*t;
     p.push(pt(z,.021*Math.sin(TAU*(t-u))));
     c.push(pt(z,.021*Math.sin(TAU*(7*t-7*u)),.009));
    }else if(i===50){
     p.push(pt(X+.31*d*t,.056*d*Math.sqrt(s.power)*Math.sin(TAU*(5*t-u))));
    }else if(i===51){
     const z=.242*d*t;
     p.push(pt(X+z,0));c.push(pt(X+z,z*s.theta*.0021));
    }
   }else if(i>=52){
    const z=lerp(X-.52*d,X,t);p.push(pt(z,0));
    b.push(pt(z,.023*d*Math.sin(TAU*(5*t-u))));
   }
  }
  if(i===50){
   let y=0,z=0;
   for(let j=0;j<51;j++){
    const phase=TAU*(j*s.detune-u);
    for(let k=0;k<4;k++){
     y+=Math.sin(phase)*.073*d/204;z+=Math.cos(phase)*.073*d/204;
     c.push(pt(X-.045*d,y,z));
    }
   }
  }
  pulse(pos,a,w*1.42);pulse(neg,b,w*.93);pulse(photons,p,w*1.13);pulse(aux,c,w*.88);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>9||Math.min(d,C-d)>r+Math.max(.142,s.distance*.788);
  }
  for(const {bank,a} of sliders){
   bank.position.x=-a*((s?.g||SIRIUS.gap)-9.7)*.0005;
   bank.visible=!(a>0&&s&&s.i>=44&&s.i<=51);
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s){guide.visible=track1.visible=orbit.visible=false;for(const p of ports)p.beam.visible=false;return;}
  const {i}=s;guide.visible=i<42;track1.visible=i<=25;orbit.visible=i>=44&&i<=51&&i!==49;
  ports.forEach(({beam,src})=>beam.visible=i===39||i>49&&src.name==='CARNAÚBA');
  bunch(s);
  if(i>=3&&i<=8)nlMotion(s);
  if(i>=9&&i<=23||i===40||i===41)transport(s);
  if(i>=30&&i<=37)rf(s);
  if(i>=42)vpu(s);
 }
 const names=['3 GeV','01SA','InjDpKckr','InjNLKckr','8','Bᵧ(x)','2.84 mrad','2 × 2','1.64 µs','BPM','QFA','QDA','B1','Q1','SFA1','B2','Q4','BC','3.28 T','19.6 keV','I₅',
  'B2 · B1','5BA','02SB','20 × 18°','1.729 µs','νₓ','τₓ','200 mA','864','03SP','CESR-B','130 kW','RF A','φₛ','500 MHz','RF B','ΣΔE','518.39 m','ID',
  '06SB','CARNAÚBA','VPU29','FF','51 × 29 mm','Bₓ','Eᵧ','1.46','λ₁','n = 7','10 keV','θ','γ','TARUMÃ'];
 siriusStages.forEach((id,i)=>{
  const v=siriusState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.006,.254),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,stored,fresh,orbit,sliders,dipoles,kickers,ids,rfs,bpms,ports,fcs};
}
