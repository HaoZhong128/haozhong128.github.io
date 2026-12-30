import {NS,nsMagnets,nsRing as ring,nsRF,nsKickers,nsIDs,nsPorts,track,offset,bump,chxWorld,optics} from './ns-ring-orbit.js';
import {nsStages,sweep,trajectory,visual,residual,sigmaX,aperture} from './ns-ring.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './ns-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7241ad,copper=0xba5c24,red=0xc14452,light=0xe89600,orange=0xe55715,deep=0x064eaa;
const {L,C,source:src}=NS,R=22*L,B=24*L,H=27*L,D=8*L;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'ns-'+k;
export function buildNsRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('NSLS-II · 15 × (2 DBA)',null),active=group('NSLS-II · electrons and photons',null);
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
 // +x on each carrier points OUTWARD. Keep the midplane open
 // on that side wherever photons leave a dipole.
 for(let k=0;k<30;k++){
  const a=k*L+(k%2?7.0886:8.33);
  const spans=[[k*L+(k%2?2.874:4.23),a-.11],[a-.03,a+2.65],[a+2.74,a+8.22],[a+8.33,a+11.02],[a+11.12,(k+1)*L-(k%2?4.25:2.76)]];
  for(const [j,[u,v]] of spans.entries()){
   const g=mount((u+v)/2,'C'+(k||30)+' · '+('ABCDE'[j]),'pair'),l=v-u;
   const rows=[[0,-.237,0,.472,.067,l,slate],[0,-.312,0,.391,.08,l,silver]];
   for(const n of sides){
    rows.push([n*.207,-.291,0,.04,.106,l*.991,0x237e92],[0,-.527,n*l*.36,.356,.343,.265,steel],
     [0,-.739,n*l*.36,.429,.073,.354,navy],[n*.166,-.202,0,.05,.015,l*.958,brass]);
   }
   batch(g,rows);frames.push(g);
  }
 }
 for(const m of nsMagnets){
  const {type,name,s,l,cell}=m;
  if(type==='COR'&&nsMagnets.some(d=>d.type==='SQ'&&Math.abs(d.s-s)<1e-6))continue;
  const key=type==='B'?'arc':type==='Q'?'gradient':type==='BPM'?'bpm':type==='SQ'?'skew':type==='COR'?'control':'sext';
  const g=mount(s,'C'+cell+' · '+name,key),up=[],low=[];
  const open=nsPorts.some(p=>{
   if(p.type==='ID')return false;
   const ds=s-p.s;
   return ds>1.7&&ds<4.5;
  });
  const skin=(x,y,z,w,h,d,c,roll=0,heading=0)=>{
   if(open&&x>.026&&type!=='B'){
    // Leave a horizontal photon slot through the outer return yoke.
    const height=(Math.abs(h*Math.cos(roll))+Math.abs(w*Math.sin(roll)))/2;
    if(Math.abs(y)<1e-5){
     if(height<.016)return;
     for(const n of sides)(n>0?up:low).push([x,n*(height+.018)*.5,z,w,height-.015,d,c,0,heading]);
     return;
    }
    if(Math.abs(y)<height+.016)y=Math.sign(y)*(height+.016);
   }
   (y>.0001?up:low).push([x,y,z,w,h,d,c,roll,heading]);
  };
  if(type==='B'){
   dipoles.push(g);
   const mid=ring.frame(s),gap=name==='B2'?.046:.031;
   for(let j=0;j<13;j++){
    const z=m.a+(j+.5)*l/13,f=ring.frame(z),d=sub(f.p,mid.p);
    const u=d[0]*mid.t[0]+d[2]*mid.t[2],w=-d[0]*mid.n[0]-d[2]*mid.n[2],h=mid.theta-f.theta;
    const row=(r,v,width,height,c)=>skin(w+r*Math.cos(h),v,u-r*Math.sin(h),width,height,l/13*.997,c,0,h);
    for(const n of sides){
     row(.001,n*(gap+.024),.225,.048,name==='B2'?0x406396:0x227aa9);
     row(.016,n*(gap+.069),.337,.042,brass);
     row(.018,n*(gap+.124),.426,.063,navy);
     row(-.167,n*.052,.061,.104,slate);
     row(.146,n*(gap+.027),.034,.05,copper);
    }
   }
  }else if(type==='BPM'){
   for(const n of sides){
    skin(n*.033,0,0,.009,.012,.051,brass);skin(0,n*.029,0,.013,.009,.051,brass);
    skin(n*.051,0,0,.019,.011,.034,steel);skin(0,n*.048,0,.013,.024,.038,steel);
   }
  }else if(type==='COR'){
   for(const n of sides){
    skin(n*.067,0,0,.054,.098,.097,teal);skin(0,n*.064,0,.107,.046,.096,0x4957a7);
    skin(n*.106,0,0,.019,.148,.083,navy);skin(0,n*.106,0,.229,.037,.104,steel);
    skin(n*.057,n*.061,0,.023,.029,.105,copper);
   }
  }else{
   const count=type==='S'?6:4,skew=type==='SQ';
   for(let j=0;j<count;j++){
    const a=(j+.5)*TAU/count+(skew?Math.PI/4:0),cs=Math.cos(a),sn=Math.sin(a);
    const radial=(r,w,h,d,c)=>skin(r*cs,r*sn,0,w,h,d,c,a);
    const tint=skew?violet:type==='S'?0x9e582c:m.g>0?teal:0x336aa7;
    radial(.059,.057,.148/count,l*.948,tint);radial(.094,.038,.325/count,l*.876,copper);
    if(skew)radial(.122,.015,.398/count,l*.785,cyan);
    radial(.143,.027,.652/count,l*.97,slate);
   }
   for(const n of sides){
    skin(0,n*.176,0,.371,.036,l,navy);
    skin(n*.164,n*.076,0,.038,.158,l*.98,steel);
   }
  }
  if(low.length)batch(g,low);
  if(up.length)cap(batch(g,up),s,Math.max(.055,l/2));
 }
 for(let j=0;j<30;j++){
  const a=j?j*L:NS.ip,b=j===29?C-.648:(j+1)*L;
  const m=kit.pipe(range(a,b,Math.ceil((b-a)*6)+1),.024,steel,body);
  Object.assign(m.material,glass(.14));
 }
 for(const d of nsKickers){
  const g=mount(d.s,'C30 · '+d.id,d.s>2?'k4':d.s>0?'k3':'bump');
  const ceramic=shell(g,.041,d.l,0x72c8d5,.23);ceramic.scale.y=.55;
  const top=[],base=[];
  for(const n of sides){
   const rows=n>0?top:base;
   rows.push([0,n*.036,0,.154,.019,.625,0x175e95],[0,n*.052,0,.166,.014,.616,brass]);
   for(let j=0;j<24;j++)rows.push([0,n*.078,-.308+(j+.5)*.616/24,.183,.039,.023,j%2?navy:slate]);
   for(const w of sides)rows.push([w*.082,n*.023,0,.013,.046,.631,steel]);
   const f=flange(g,n*.326,.045,steel,.003);f.scale.y=.583;
   rod(g,.121,-.077,n*.23,.021,.085,teal,'x');
  }
  post(g,.29,.184,.512,-.112);
  batch(g,base);cap(batch(g,top),d.s,.325);kickers.push(g);
 }
 const screen=mount(.8275,'ISVF1','blade');
 for(const n of sides)flange(screen,.031*n,.039,slate,.0019);
 rod(screen,-.01,.082,0,.019,.094,steel);
 box(screen,-.01,.036,0,.033,.009,.025,cyan);
 for(const [s,name] of [[.9067,'ISP3'],[.96385,'ISP4'],[2.26898,'ISP5']]){
  const g=mount(s,name,name==='ISP5'?'drift':'pick');injBPM.push(g);
  for(const n of sides){
   const c=flange(g,n*.024,.038,steel,.002);c.scale.y=.712;
   rod(g,n*.043,0,0,.007,.022,brass,'x');
   for(const j of sides)rod(g,j*.015,n*.028,0,.005,.011,brass);
   rod(g,n*.058,0,0,.0045,.009,teal,'x');
  }
 }
 // Three active CESR-B single-cell cavities, showing the meridian
 // of the niobium wall, enlarged beam tubes and external HOM loads.
 for(const {cell,id,s} of nsRF){
  const g=mount(s,'C'+cell+' · '+id,cell===22?'cell':'pairrf');rfs.push(g);
  shell(g,.374,1.44,steel,.113);
  const points=[[-.74,.119],[-.24,.119],[-.194,.111],[-.154,.116],[-.112,.146],[-.076,.198],[-.042,.222],[0,.228]];
  const meridian=points.concat(points.slice(0,-1).reverse().map(([z,r])=>[-z,r]));
  for(const j of [0,1]){
   const geo=new T.LatheGeometry(meridian.map(([z,r])=>new T.Vector2(r,z)),44,(j+.5)*Math.PI,Math.PI).rotateX(Math.PI/2);
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x68a4ba,side:T.DoubleSide,metalness:.53,roughness:.29}));
   g.add(m);if(!j)cap(m,s,.797);
  }
  for(const n of sides){
   flange(g,n*.69,.366,slate,.017);flange(g,n*.74,.122,brass,.009);
   for(let j=0;j<6;j++)flange(g,n*(.754+j*.024),.119,j%2?0x8d4c32:navy,.012);
   flange(g,n*.929,.126,teal,.012);
   box(g,0,-.41,n*.569,.674,.061,.111,slate);
   for(const k of sides)box(g,k*.28,-.557,n*.569,.062,.263,.069,steel);
   box(g,0,-.698,n*.569,.747,.034,.189,navy);
  }
  box(g,.417,0,-.37,.571,.181,.215,slate);
  box(g,.65,.352,-.37,.142,.621,.215,steel);
  for(let k=0;k<5;k++)box(g,.65,.1+.111*k,-.37,.162,.018,.238,k%2?navy:teal);
  for(const j of sides)rod(g,j*.222,.299,.192,.062,.371,teal);
 }
 const fingers=mount(B+3.43,'RF · contact fingers','contact');
 for(const n of sides){
  flange(fingers,.061*n,.039,slate,.005);flange(fingers,.053*n,.034,teal,.003);
  shell(fingers,.033,.046,silver,.15).position.z=n*.082;
 }
 for(let j=0;j<30;j++){
  const a=TAU*j/30,x=.031*Math.cos(a),y=.031*Math.sin(a);
  const finger=box(fingers,x,y,0,.002,.005,.106,j%2?copper:brass);finger.rotation.z=a;
  if(y>0)cap(finger,B+3.43,.053);
 }
 box(fingers,.032,.013,.022,.008,.008,.017,red);
 for(const d of nsIDs){
  const {cell,name,s,l,mm,type}=d,sc=type==='SCW',dw=type==='DW',elliptic=type==='EPU',chx=name==='CHX';
  const g=mount(s,cell+' · '+name+' · '+type+mm,chx?'field':sc?'hex':dw?'wigglers':'ports');
  const n=Math.round(2000*l/mm),bus=[],banks=[];
  for(const y of sides){
   const rows=[];
   for(let j=0;j<n;j++){
    const z=-l/2+(j+.5)*l/n,h=dw||sc?.064:chx?.018:.033,half=chx?.012:h*.56;
    for(const k of elliptic?sides:[0]){
     const c=(j+(y>0?1:0))%2?red:0x246db1;
     rows.push([k*.031,y*h,z,elliptic?.058:chx?.088:.128,2*half,l/n*.969,c]);
     if(sc||dw)rows.push([0,y*(h+half+.012),z,.149,.024,l/n*.956,copper]);
    }
   }
   const m=batch(g,rows);banks.push(m);if(y>0)cap(m,s,l/2);
   const plate=box(g,0,y*(dw||sc?.154:chx?.055:.083),0,.177,.044,l,sc?navy:teal);
   if(y>0)cap(plate,s,l/2);
   bus.push([y*.156,-.165,0,.03,.056,l*.99,slate],[y*.121,-.171,0,.037,.062,l*.99,steel]);
  }
  batch(g,bus);
  if(sc){
   shell(g,.271,l+.212,silver,.19);
   for(const n of sides){flange(g,n*(l/2+.083),.272,navy,.016);cap(rod(g,.153*n,.222,0,.067,.314,teal),s,l/2);}
  }
  if(type==='IVU'){
   const a=shell(g,.111,l+.061,steel,.127);a.scale.y=.93;
   for(const n of sides)flange(g,n*(l/2+.029),.106,steel,.006);
  }
  for(const n of sides){
   box(g,-.149,0,n*l*.367,.063,.412,.084,navy);
   box(g,-.023,-.204,n*l*.367,.306,.056,.103,teal);
   cap(rod(g,-.149,.242,n*l*.367,.037,.093,steel),s,l/2);
   cap(rod(g,-.149,.301,n*l*.367,.027,.024,brass),s,l/2);
  }
  post(g,.35,.371,l*.801,-.287);ids.push({g,d,banks});
 }
 for(const p of nsPorts){
  const {s,name,cell,type}=p,id=type==='ID',chx=name==='CHX',g=mount(s,cell+' · '+name,type==='3PW'?'tripole':chx?'exit':'ports');
  if(type==='3PW'){
   for(let j=0;j<3;j++){
    const l=j===1?.135:.07,z=(j-1)*.118;
    for(const n of sides){
     const pole=box(g,0,n*.059,z,.128,.058,l,(j===1)===(n>0)?red:0x216597);
     if(n>0)cap(pole,s,.186);
     const winding=box(g,0,n*.101,z,.151,.027,l,brass);if(n>0)cap(winding,s,.186);
    }
   }
   post(g,.441,.198,.385,-.154);
  }
  const length=chx?10:id?15:7.6,z=id?(cell%2?3.08:4.51):.281;
  shell(g,.012,length-z,steel,.29).position.z=(length+z)/2;
  if(!chx){
   for(let j=0;j<5;j++)flange(g,length-1.29+j*.286,.024,j%2?steel:brass,.005);
   for(const n of sides)box(g,0,n*.078,length-.112,.167,.121,.22,teal);
   post(g,.378,.182,.254,-.157);
  }
  const beam=trace(active,[p.p,add(p.p,mul(p.t,length))],light,.74);ports.push({p,g,beam,length});
 }
 const stored=channel(active,deep,172,.95,16),fresh=channel(active,orange,172,.9,17);
 const charge=channel(active,0x1369b5,1152,.94),photons=channel(active,light,604,.94,14);
 const pos=channel(active,teal,588,.95,14),neg=channel(active,violet,587,.89,14),aux=channel(active,red,383,.93,14);
 const channels=[stored,fresh,charge,photons,pos,neg,aux];
 const reference=trace(active,range(0,C,3253),deep,.6);
 const track1=trace(active,range(NS.ip,2*L,988,v=>track(v).p),orange,.9);
 const raised=trace(active,range(-3.998,3.998,192,v=>offset(v,bump(v).x*.001)),deep,.89);
 const oscillating=trace(active,range(-1.5,1.5,2401,x=>trajectory(x,visual)),deep,.89);
 const busPath=[offset(H+3.59,-.041),offset(H+3.59,-.34,.13),offset(H+5.6061,-.34,.13),offset(H+5.6061,-.109,.04)];
 const bus=trace(active,busPath,teal,.81);
 const scatter=series(151,(_,i)=>{
  const r=Math.sqrt(-2*Math.log(.024+.976*frac(i*.381966011+.413))),p=i*2.681;
  return [r*Math.cos(p),r*Math.sin(p),Math.sin(i*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(i*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.00039,.185)+.96*ease(d,85,375);
 function drawBeam(s){
  const {loc,distance:d,inject,key,onID,sourceX:x}=s,r=width(d),z=s.s+s.move;
  const focus=key==='spot'?s.u:key==='gap'?1-s.u:0;
  const sigma=clamp(r*.77,.00019,.022);
  const h=key==='equilibrium'?.012*Math.sqrt(s.emittance/2086):lerp(sigma,.007,focus),v=lerp(.59*sigma,.0019,focus);
  function beam(newer){
   const span=key==='length'?.011+.006*s.u:clamp(d*.027,.0011,onID?.013:.132);
   const pts=scatter.map(([a,b,t])=>{
    const l=t*span;
    let p=ring.at(z+l);
    if(inject){
     const q=track(z+l);
     p=newer?s.damp?offset(z+l,s.x*.001):z+l<NS.ip&&tr?tr.at(tr.C+z+l-NS.ip):q.p:q.stored;
    }else if(onID)p=trajectory(x+l,visual);
    else if(loc>=D-3.5905&&loc<=D-.1905){
     const u=loc-D+3.5905+l;
     p=offset(z+l,sweep(u).x);
    }else if(Math.abs(loc-H)<.55){
     const u=loc-H+l;p=offset(z+l,sweep(u+.55,true).x);
    }
    const n=ring.frame(z+l).n;
    return add(p,[n[0]*a*h,b*v,n[2]*a*h]);
   });
   pulse(newer?fresh:stored,pts,r*(newer?1:inject?.79:1));
  }
  beam(false);if(inject)beam(true);
  if(d>1.12){
   const pts=[],n=s.buckets,step=C/NS.slots;
   for(let i=1;i<n;i++){
    if(d<47&&key!=='topup'&&Math.min(i,NS.slots-i)*step>d*2)continue;
    pts.push(ring.at(z-i*step));
   }
   pulse(charge,pts,Math.min(.57,r*.97));
  }
 }
 function injection(s){
  const {i,key,u,distance:d}=s;
  if(i<=5&&i!==1&&i!==3){
   const a=[],b=[];
   for(const k of nsKickers)for(let j=0;j<38;j++){
    const f=frac(j/38+u*2*(k.k>0?1:-1));
    (k.k>0?a:b).push(offset(k.s+(f-.5)*.613,-.054,.043));
   }
   pulse(pos,a,Math.min(.015,d*.005));pulse(neg,b,Math.min(.015,d*.005));
  }
  if([1,3,6,41].includes(i)){
   const z=[.927,2.26898,4.935,H+3.59][[1,3,6,41].indexOf(i)],r=i===6||i===41?.033:.044;
   for(const n of sides){
    const scale=.72+.27*n*Math.sin(Math.PI*u);
    pulse(n>0?pos:neg,range(z-.018,z+.018,24,x=>offset(x,n*r,0)),.0024*scale);
   }
  }
  if(i===19){
   const pt=series(231,(v,j)=>{
    const a=v*TAU,b=.0095*s.envelope;
    return offset(s.loc+.025*Math.sin(a),b*Math.cos(a),b*.89*Math.sin(a));
   });
   pulse(neg,pt,.00049);
  }
  if(key==='topup'&&s.fill.visible){
   const a=s.fill.front;
   pulse(fresh,range(a-1.1,a,64,z=>z<NS.ip&&tr?tr.at(tr.C+z-NS.ip):track(Math.max(z,NS.ip)).p),Math.min(1.36,.0048*d));
  }
 }
 function lattice(s){
  const {key,loc,distance:d,u,i}=s;
  if(i===10||i===28){
   const x=ring.at(loc),r=ring.dir(loc);
   pulse(photons,series(68,t=>add(x,mul(r,t*Math.min(4,d*.69)))),Math.min(.011,d*.0033));
  }
  const a=[],b=[],span=Math.min(10,d*.79);
  for(let j=0;j<163;j++){
   const z=loc+span*(j/162-.5),m=optics(z);
   if([7,9,14,15].includes(i)){
    for(const n of sides){a.push(offset(z,n*.006*Math.sqrt(m.bx)));b.push(offset(z,0,n*.006*Math.sqrt(m.by)));}
   }else if(i===8){
    const p=TAU*j/162,x=.023*Math.cos(p),y=.008*Math.sin(p);
    a.push(offset(5.5325,x,y+.57*u*x));b.push(offset(5.5325,x,y));
   }else if(i===12){
    for(const n of sides){
     const x=n*.024,p=clamp((z-13.695)/.25);
     a.push(offset(z,x-.011*p*p));b.push(offset(z,x));
    }
   }else{
    const r=m.eta*.092;a.push(offset(z,r));b.push(offset(z,-r));
   }
  }
  pulse(pos,a,Math.min(d*.00238,.0098));pulse(neg,b,Math.min(d*.00238,.0098));
 }
 function sources(s){
  const {i,u,loc,distance:d}=s;
  if(i===22){
   const dots=[];
   for(const {p,length} of ports)for(let j=0;j<19;j++)dots.push(add(p.p,mul(p.t,50*frac(u+j/19))));
   pulse(photons,dots,.78);
  }
  if(i===23){
   const c=4*L+16.355,f=ring.frame(c);
   pulse(pos,range(-.157,.157,111,z=>offset(z+c,.014*Math.cos(z/.157*Math.PI/2)**2)),.0017);
   pulse(photons,series(53,t=>add(f.p,mul(f.t,t*.51))),.00283);
  }
  if(i>=24&&i<=26||i===39||i===40){
   const hex=i>30,x=hex?H-.55:D-3.5905;
   const dots=[],a=[],b=[];
   for(let j=0;j<383;j++){
    const z=lerp(Math.max(x,loc-.36*d),Math.min(x+(hex?1.1:3.4),loc+.36*d),j/382);
    const {x:y,slope}=sweep(z-x,hex);
    dots.push(offset(z,y));
    if(j%6===0){
     const v=(frac(j*.371+u*4))*Math.min(.67,d*.41),k=slope*v;
     a.push(offset(z+v,y+k));if(i===26)b.push(offset(z-.37*v,y-.37*k));
    }
   }
   pulse(pos,dots,Math.min(.00145,d*.00146));pulse(photons,a,Math.min(.01,d*.0047));pulse(neg,b,.00255);
  }
  if(i===27){
   const p=series(153,v=>offset(D+1.89,.028*Math.cos(v*TAU),.014*Math.sin(v*TAU)));
   pulse(neg,p,.00081);
  }
 }
 function rf(s){
  const {i,u,loc,distance:d}=s,a=[],b=[];
  if(i===29)return;
  if(i===30||i===35){
   const z=i===30?R:B-1.916;
   for(let j=0;j<144;j++){
    const f=frac(j/144+u*2),y=Math.max(0,.632-1.28*f),x=Math.max(.112,.65-Math.max(0,f-.49)*1.07);
    (j%12<6?a:b).push(offset(z-.37,-x,y));
   }
  }else if(i===34){
   for(let j=0;j<184;j++){
    const t=TAU*j/184,r=.121+.012*Math.sin(t*7+u*TAU*3);
    (Math.cos(t*7)>0?a:b).push(offset(R+.72+.19*frac(u+j/184),r*Math.cos(t),r*Math.sin(t)));
   }
  }else{
   const z=i===35||i===36?(loc>B?B+1.916:B-1.916):R;
   const phase=s.phase;
   for(let j=0;j<209;j++){
    const m=j%19,n=Math.floor(j/19),h=frac(2*u+m/19);
    const x=z+.143*Math.cos(n*.154)*(2*h-1)*Math.sin(phase),y=.015*n;
    (Math.sin(phase)>0?a:b).push(offset(x,.01,y));
   }
  }
  const r=Math.min(.016,d*.005);
  pulse(pos,a,r);pulse(neg,b,r);
 }
 function current(s){
  const {i,u}=s,z=B+3.43;
  if(i===37||i===38){
   const pts=[];
   for(let j=0;j<15;j++)for(let k=0;k<19;k++){
    const a=TAU*(j+.45)/30;
    pts.push(offset(z+.099*(frac(k/19+2*u)-.5),.031*Math.cos(a),-.031*Math.sin(a)));
   }
   pulse(aux,pts,.00045+.00069*(s.current/500)**2);return;
  }
  if(i>=41&&i<=43){
   const pts=[],prior=[],flow=[];
   for(let j=0;j<303;j++){
    const x=3.05+j*.031,before=residual(x,0)*.00195;
    pts.push(offset(H+x,before*(1-.965*s.correction)));prior.push(offset(H+x,before));
    const t=frac(j/303+u*1.5)*3;
    if(j%3===0)flow.push(mix(busPath[Math.floor(t)],busPath[Math.floor(t)+1],frac(t)));
   }
   pulse(neg,prior,Math.min(.012,s.distance*.0027));pulse(aux,pts,Math.min(.012,s.distance*.0036));
   if(i!==41)pulse(pos,flow,.009);
  }
 }
 function emit(s){
  const {i,u,sourceX:x,distance:d}=s;
  if(i===45){
   pulse(pos,series(161,t=>chxWorld([-1.5,.0039*Math.sin(t*TAU),.014*Math.cos(t*TAU)])),.000317);
  }else if(i===46||i===47){
   const a=[],b=[];
   for(let j=0;j<8;j++)for(let k=0;k<14;k++){
    (j%2?a:b).push(chxWorld([-1.495+j*.01,.024*(frac(k/14+u*(j%2?-2:2))-.5),.003]));
   }
   pulse(pos,a,.000394);pulse(neg,b,.000394);
  }else if(i>=48&&i<=50){
   const p=[],b=[],span=Math.min(.94,.36*d),r=.0031+.017*s.periods/150;
   for(let j=0;j<171;j++){
    const t=j/170,a=TAU*(3*t-u*2),z=x+span*t;
    p.push(chxWorld([z,0,r*Math.sin(a)]));
    if(j%7===0)b.push(chxWorld([z,.036*t*Math.cos(j*2.2),.051*t*Math.sin(j*2.2)]));
   }
   pulse(photons,p,width(d)*(.69+.43*s.periods/150));pulse(neg,b,width(d)*.42);
  }else if(i>=51){
   const p=[],q=[];
   for(let j=-3;j<=3;j++)for(let k=-2;k<=2;k++){
    for(let r=0;r<12;r++){
     const z=x+.54*(frac(r/12+u)-.32),a=j*.1,b=k*.1;
     if(aperture(a,b))p.push(chxWorld([z,b*.113,a*.118]));
     else if(i===51)q.push(chxWorld([z,b*.47,a*.45]));
    }
   }
   pulse(photons,p,width(d)*.74);pulse(neg,q,width(d)*.43);
  }
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const roof of roofs){
   const dist=s?Math.abs(s.loc-roof.s):Infinity;
   roof.m.visible=!s||s.distance>22||Math.min(dist,C-dist)>roof.r+Math.max(.136,s.distance*.93);
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s)return;
  const {i,key}=s;reference.visible=!s.onID||s.sourceX>1.5;
  track1.visible=i<=15;raised.visible=i<=5;
  oscillating.visible=s.onID&&s.sourceX<1.501;
  bus.visible=i>=41&&i<=43;
  ports.forEach(({p,beam})=>{beam.visible=i===22||i===23&&p.name==='XFM'||i===28&&p.name==='TES'||i===52&&p.name==='CHX';});
  drawBeam(s);
  if(i<=21||i===41)injection(s);
  if(i>=7&&i<=15||i===28)lattice(s);
  if(i>=22&&i<=28||i===39||i===40)sources(s);
  if(i>=29&&i<=36)rf(s);
  if(i>=37&&i<=43)current(s);
  if(i>=45)emit(s);
 }
 const labels=[
  ['ISVF1',.8275],['ISP3 · ISP4',.932],['K3',1.637],['ISP5',2.269],['K4',3.516],['K1–K4',0],['PH1',4.935],
  ['QH1',5.15],['SQHH',5.533],['QH2',6.316],['B1 · 6°',9.64],['ηₓ',13.62],['SM2',13.82],
  ['DBA',18.1],['C01',L],['C02',2*L],['791.958 m',C-2],['K1 · K2',C-1],['t + 2T',.65],['τₓ',.65],
  ['h = 1320',.65],['500 mA',.65],['NSLS-II',L],['04-BM · XFM',4*L+16.355],['08-ID · ISS',D-1.89],
  ['DW100',D-3.1],['Δp',D-1.514],['εₓ',D+1.89],['08-BM · TES',D+17.46],['U₀',R-2.22],
  ['C22',R-.37],['CESR-B',R],['φₛ',R],['eV',R+.19],['HOM',R+.79],['C24',B],['3 MV',B+1.916],
  ['RF',B+3.43],['I²',B+3.43],['27-ID · HEX',H],['σz',H+.55],['BPM',H+3.59],['CXYL2',H+5.6061],['UOFB',H+5.6061],
  ['11-ID · CHX',src-1.5],['σₓ',src-1.5],['IVU20',src-1.5],['Bᵧ',src-1.472],['K / γ',src-1.34],
  ['5λ',src-1.14],['3 m',src+1.5],['9.65 keV',src+3.16],['CHX · +4 m',src+4]
 ];
 labels.forEach(([name,z],i)=>{
  const small=i<5||i===19||i>=45&&i<=49;
  mark(name,name,offset(z,0,small?.014:.087),nsStages[i],nsStages[i]);
 });
 update('',0,null);return {update,body,active,frames,dipoles,rfs,kickers,injBPM,ids,ports,channels};
}
