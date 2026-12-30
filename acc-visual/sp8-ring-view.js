import {SP8,sp8Ring as ring,sp8Magnets,sp8RF,sp8Kickers,sp8Monitors,sp8IDs,sp8Ports,offset,track,optics,oscillation,nrsWorld,fill} from './sp8-ring-orbit.js';
import {sp8Stages,sp8State} from './sp8-ring.js';
import {feedTR} from './sp8-feed-orbit.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './sp8-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,R,first}=SP8;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'sp8-'+k;
export function buildSp8Ring(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('SPring-8 · storage ring',null),active=group('SPring-8 · 8 GeV',null);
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
  for(const p of sp8Ports){
   const delta=s-p.s;
   if(delta<0||delta>13.4)continue;
   const d=sub(ring.at(s),p.p),z=p.t[0]*d[2]-p.t[2]*d[0];
   if(z<0&&z>-.246)return true;
  }
  return false;
 }
 for(const m of sp8Magnets){
  const {s,l,type,name}=m;
  if(type==='B'){
   dipoles.push(m);
   // Broad bending yoke on a shared base, with photon slot.
   const steps=18;
   for(let j=0;j<steps;j++){
    const x=m.a+(j+.5)*l/steps,w=l/steps;
    for(const k of sides){
     row(x,-.014,k*.078,.302,.092,w,0x1e7492);
     row(x,-.017,k*.155,.352,.062,w,0xb86a39);
     row(x,.154,k*.092,.104,.186,w,slate);
     row(x,.011,k*.218,.407,.064,w,navy);
     row(x,-.184,k*.151,.053,.082,w,steel);
     if(j<2||j>=16)row(x,.012,k*.261,.318,.023,w,teal);
    }
   }
  }else{
   const clear=open(s),qa=type==='Q';
   function lens(n,z,l,c){
    const rad=qa?.078:.061;
    for(let j=0;j<n;j++){
     const a=(j+.5)*TAU/n,r=Math.cos(a),p=Math.sin(a);
     const part=(R,w,h,c)=>{
      if(clear&&r<0&&Math.abs(R*p)<.011+(w*Math.abs(p)+h*Math.abs(r))/2)return;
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
    row(s,D,.068*a,.022,.137,l*.981,steel);
   }
  }
  const y=type==='B'?-.294:-.183;row(s,0,y,.303,.024,l*.92,slate);row(s,0,y-.135,.168,.245,l*.56,steel);row(s,0,y-.292,.314,.061,l*.7,navy);
 }
 for(const z of sp8Monitors){
  const r=z<0?.056:.036;
  bpms.push(z);
  for(const a of sides){
   row(z,0,a*r,r*2,.018,.066,silver);
   for(const j of sides)row(z,j*.016,a*r*.775,.007,.012,.022,brass);
   row(z-.05,0,a*(r+.012),.111,.021,.021,teal);
  }
 }
 for(const [j,parts] of blocks){
  for(let k=0;k<2;k++){
   const list=parts[k];if(!list.length)continue;
   const m=batch(body,list);m.name='SPring-8 · '+(j*2.36).toFixed(2);
   if(k)cap(m,(j+.5)*2.36,1.616);
  }
 }
 const pipe=kit.pipe(range(.10,C-1.4,7178),.0215,steel,body);Object.assign(pipe.material,glass(.211));
 for(const d of sp8Kickers){
  const g=mount(d.s,d.name,d.name==='BP3'?'bp3':d.name==='BP4'?'bp4':'bump');kickers.push(g);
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
 for(const [j,z] of sp8RF.entries()){
  const g=mount(z,'508.58 MHz · '+(j+1),j%8?'orthogonal':'bell'),rot=j%2?Math.PI/2:0;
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
  post(g,.204,.427,.446,-.391);
 }
 for(const v of SP8.B){
  const z=v.s-.68;
  if(!sp8Ports.some(r=>Math.abs(r.s-z)<.01))continue;
  const out=mount(v.b+.306,'Absorber',v.name==='B1'?'dipole':'b2');
  for(const k of sides){
   box(out,-.143,k*.054,0,.125,.051,.219,brass);
   for(let j=0;j<9;j++)box(out,-.143,k*.085,(j-4)*.023,.147,.018,.012,steel);
  }
 }
 const shifters=[];
 const pairs=sp8IDs.filter(d=>d.port===7).sort((a,b)=>a.s-b.s);
 for(let j=1;j<pairs.length;j++){
  const z=.5*(pairs[j].s+pairs[j-1].s),g=mount(z,'Phase shifter','lssa');
  shifters.push(g);
  for(const k of sides)for(let j=-1;j<=1;j++)box(g,0,k*.074,j*.115,.15,.065,j?.066:.119,j?violet:teal);
 }
 for(const d of sp8IDs){
  const g=mount(d.s,d.name,d.port===35?'pole':d.port===43?'lssd':d.port===19?'lssb':d.port===7?'lssa':'close'),n=2*d.n;
  const slot=d.port===35?.0077:.0197;
  ids.push(g);
  for(const a of sides){
   const bank=group(d.type+' · '+a,null,[0,0,0],null,g),rows=[];
   const l=d.l,r=slot;
   // For BL35 two half-poles at the ends put the field crest at the origin.
   for(let i=0;i<n+(d.port===35?1:0);i++){
    const lo=d.port===35?Math.max(0,i-.5):i,hi=d.port===35?Math.min(n,i+.5):i+1;
    const x=(.5*(lo+hi)-.5*n)*l/n,wide=(hi-lo)*l/n;
    rows.push([0,a*(r+.014),x,.065,.028,wide*.948,(i%2===0)===(a<0)?0xd24648:0x286bbb]);
    if(d.type.endsWith('8')||d.type==='W'||d.type==='H'){
     for(const j of sides)rows.push([j*.052,a*(r+.016),x,.026,.032,l/n*.948,Math.floor(i/2)%2?0x28758b:0xb56345]);
    }
    if(d.port===35&&i%2===0)rows.push([0,a*(r+.0298),x,.071,.003,wide*.826,brass]);
   }
   rows.push([0,a*.058,0,.142,.031,l,slate],[0,a*.089,0,.17,.024,l,teal]);
   const risers=Math.max(2,Math.round(d.l/1.87));
   for(let i=0;i<risers*4;i++)rows.push([0,a*.106,l*((i+.5)/(risers*4)-.5),.19,.016,.031,navy]);
   if(d.type==='V8')bank.rotation.z=Math.PI/2;
   batch(bank,rows);if(a>0)cap(bank,d.s,l/2);
   const rail=box(g,0,a*.164,0,.413,.036,l,navy);if(a>0)cap(rail,d.s,l/2);
   for(let i=0;i<risers;i++){
    const z=d.l*((i+.5)/risers-.5);
    rod(g,a*.19,0,z,.02,.41,steel);
    if(a===1)post(group('Gap support',null,[0,0,z],null,g),.218,.416,.244,-.281);
    for(const k of sides)box(g,a*.19,k*.191,z,.093,.066,.103,k>0?teal:navy);
   }
  }
 }
 for(const src of sp8Ports){
  const L=src.type==='BM'?4.37:src.name==='BL35'?10:18.4,end=add(src.p,mul(src.t,L));
  const beam=trace(active,[src.p,end],light,.845);
  if(src.name==='BL35'){
   const tube=kit.pipe([src.p,end],.006,steel,body);Object.assign(tube.material,glass(.153));
  }
  ports.push({beam,src,L});
 }
 const stored=channel(active,deep,332,.988,17),fresh=channel(active,orange,332,.985,18),train=channel(active,blue,966,.91);
 const photons=channel(active,light,916,.955,14),pos=channel(active,teal,547,.936,14),neg=channel(active,violet,517,.947,14),aux=channel(active,red,459,.926,13);
 const channels=[stored,fresh,train,photons,pos,neg,aux];
 const guide=trace(active,range(0,C,7624),deep,.69);
 const track1=trace(active,range(0,C,7733,z=>track(z).p),orange,.819);
 const orbit=trace(active,range(-2.25,2.25,6076,z=>oscillation(z,16380).p),deep,.753);
 const scatter=series(125,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000126,1.86);
 function bunch(s){
  const {i,loc,u,distance:d,inject,onID,X}=s,w=width(d),r=clamp(w*.681,.000119,.135);
  const span=clamp(.031*d,.00063,onID?.00147:.148);
  const n=ring.frame(loc).n;
  for(const k of (s.pulses&&d>5)?[]:inject?[0,1]:[0]){
   const a=scatter.map(([a,b,c])=>{
    const z=s.s+span*c;
    let p=ring.at(z);
    if(inject)p=s.settle||s.damp?offset(z,-.001*(k?s.x:s.bumped)):k?z<0?feedTR.at(feedTR.C+z):track(z).p:track(z).stored;
    if(onID)p=oscillation(X+span*c,16380).p;
    return [p[0]+r*a*n[0],p[1]+r*b*.369,p[2]+r*a*n[2]];
   });
   pulse(k?fresh:stored,a,w*.906);
  }
  if(s.pulses&&d>5){
   const x=i===25?u*C*s.wide:i===26||i===27?u*C:s.loc;
   pulse(train,fill.slice(1).map(j=>ring.at(x-j*C/2436)),Math.min(1.57,.0071*d));
   pulse(fresh,range(x-Math.min(.41,.011*d),x+Math.min(.41,.011*d),7),Math.min(4.46,.013*d));
   if(i===27){
    const a=[];
    // Mark elapsed RF slots off the orbit. No particles occupy this gap.
    for(let j=0;j<=470;j++)a.push(offset(x-j/470*fill[1]*C/2436,15));
    for(const q of [x,x-fill[1]*C/2436])for(let j=0;j<23;j++)a.push(offset(q,10+j*.45));
    pulse(pos,a,1.54);
   }
   }
  if(i===35||i===21){
    const b=[];
    for(const {src,L} of ports)for(let h=0;h<24;h++)b.push(add(src.p,mul(src.t,L*frac(u*1.6+h*.019))));
    pulse(photons,b,Math.min(1.628,.003*d));
  }
 }
 function injector(s){
  const {i,u,distance:d,loc}=s,w=width(d),a=[],b=[],p=[];
  for(const k of sp8Kickers)for(let j=0;j<36;j++){
   const x=k.s+(frac(j/36+k.pol*u*2.12)-.5)*k.l;
   (k.pol>0?a:b).push(offset(x,.018,.027));
  }
  if(i===11)for(let j=0;j<=192;j++){
   const z=lerp(-12.58,10.78,j/192);a.push(offset(z,-.077*track(z).bump));
  }
  if(i===2)for(const k of sides)for(let j=0;j<48;j++){
   const x=s.x*.001,r=j/48;
   (k>0?a:b).push(offset(2.133,-.029*k,.018+r*(.033+k*x)));
  }
  if(i===4||i===6){
   for(let j=0;j<128;j++){
    const t=j/127,z=loc+(t-.5)*.334;
    for(const k of sides){
     const r=.005+.003*Math.cos(TAU*u),x=-.001*s.bumped;
     const deflect=34*(x+k*r)**2;
     (k>0?a:b).push(offset(z,x+k*r+deflect*t*t));
    }
   }
  }
  if(i===8||i===9){
   const q=ring.frame(loc);for(let j=0;j<165;j++){
    const t=j/164;
    p.push(add(q.p,mul(q.t,t*.557*d)));
    if(i===9)for(const k of sides){const h=ring.frame(first+k*.847);(k>0?a:b).push(add(h.p,mul(h.t,t*.482*d)));}
   }
  }
  pulse(pos,a,Math.min(.113,w*.776));pulse(neg,b,Math.min(.101,w*.771));pulse(photons,p,w*.755);
 }
 function lattice(s){
  const {i,u,loc,distance:d}=s,w=width(d),a=[],b=[],p=[];
  for(let j=0;j<245;j++){
   const t=j/244,z=loc+(t-.5)*Math.min(d*.86,31),r=optics(z);
   if(i===17){
    a.push(offset(z,0,.177*Math.sin(z*TAU/.486)));
    b.push(offset(z,.177*Math.cos(z*TAU/.486),0));
   }else if(i===18||i===20){
    const h=ring.frame(loc);
    p.push(add(h.p,mul(h.t,t*.478*d)));
   }else if(i===19){
    const h=ring.frame(loc),dt=frac(t*.157+u);
    p.push(add(h.p,mul(h.t,(.5-dt)*19.13)));
    b.push(add(h.p,mul(h.t,Math.max(0,u-.49)*t*28)));
   }else for(const k of sides){
    a.push(offset(z,k*r.sx*2e-4));b.push(offset(z,0,k*r.sy*4e-3));
   }
  }
  const r=Math.min(.052,w*.779);
  pulse(pos,a,r);pulse(neg,b,r);pulse(photons,p,w*.764);
 }
 function rf(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[],p=[],marks=[];
  for(let k=0;k<8;k++){
   const {z,done}=s.cells[k],v=Math.sin(s.r);
   if(i===33&&done>0){
    for(let j=0;j<24;j++)marks.push(offset(z,.127,.118+done*.238*j/23));
   }
   for(let row=-2;row<=2;row++)for(let j=0;j<12;j++){
    // Positive gain for e⁻ means that the electric force is along +X, E points upstream.
    const t=frac(j/12+(v>0?-1:1)*u*2.3);
    (v>0?a:b).push(offset(z+.237*(t-.5),row*.015,.118*Math.abs(v)));
   }
   if((i===29||i===32)&&k<2)for(let j=0;j<95;j++){
    const t=.168+.283*(1-frac(u*1.62+j*.003));p.push(offset(z,k?t:0,k?0:t));
   }
  }
  pulse(aux,marks,.017);pulse(pos,a,Math.min(.016,w*.74));pulse(neg,b,Math.min(.016,w*.714));pulse(photons,p,w*.78);
 }
 function nrs(s){
  const {u,i,X,distance:d}=s,w=width(d),a=[],b=[],p=[],c=[];
  for(let j=0;j<=221;j++){
   const t=j/221,x=X+(t-.485)*Math.min(.722*d,.158);
   if(i<51){
    const o=oscillation(x,16380);a.push(o.p);
    if(i>=37&&i<=43)b.push(nrsWorld([x,.016*o.b/SP8.peak,0]));
    if(i===44){
     p.push(nrsWorld([X+t*.038,0,.034*Math.sin(TAU*(t-u))]));
     c.push(nrsWorld([X,0,.036*t*Math.sin(-u*TAU)]));
    }
    if(i===45){
     // The short wave is a phase ruler. One cycle is stretched to a 20 mm period.
     const z=X+(t-.35)*.117,advance=s.lead/SP8.wavelength;
     p.push(nrsWorld([z,0,.0078*Math.sin(TAU*((z-X)/.02-advance))]));
     c.push(nrsWorld([X+.02*t*advance,.0105,0]));
    }else if(i>=46){
     const {re,im,n,angle}=s.light,q=TAU*(t*3.46-u),r=.065*d,z=X+.335*d*t;
     const centre=t*.086*d*angle/30e-6;
     // A fixed 225-period scale makes both build-up and cancellation visible.
     const wave=r*(re*Math.sin(q)+im*Math.cos(q))/SP8.nPeriods;
     p.push(nrsWorld([z,0,centre+wave]));
     p.push(nrsWorld([z,0,centre]));
     if(i===49)for(const k of sides)b.push(nrsWorld([z,0,t*k*.086*d]));
     if(i===46||i===47||i===48){
      // Trace the first and last terms of the complex sum separately.
      b.push(nrsWorld([z,.024*d,.015*d*Math.sin(q)]));
      c.push(nrsWorld([z,.024*d,.015*d*Math.sin(q+(n-1)*s.light.delta)]));
     }
    }
   }else{
    const z=lerp(X-.35*d,X+.12*d,t),p0=.413+.353*u;
    p.push(nrsWorld([z,0,0]));
    b.push(nrsWorld([z,0,.038*d*Math.sin(TAU*(6*t-u))*Math.exp(-((t-p0)**2)/.029)]));
   }
  }
  if(i===38||i===39||i===40||i===41){
   // Arrowheads make the sign of the vertical field explicit as a pole passes.
   for(let j=0;j<6;j++){
    const z=-2.25+.01*j,k=j%2?-1:1;
    for(let h=0;h<17;h++){
     const t=h/16;
     c.push(nrsWorld([z,k*.009*(2*t-1),.007]));
     for(const a of sides)c.push(nrsWorld([z+a*.0013*t,k*(.009-.0032*t),.007]));
    }
   }
  }
  pulse(pos,a,w*1.16);pulse(neg,b,w*.952);pulse(photons,p,w*.753);pulse(aux,c,w*.682);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>8||Math.min(d,C-d)>r+Math.max(.112,s.distance*.779);
  }
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s){guide.visible=track1.visible=orbit.visible=false;for(const p of ports)p.beam.visible=false;return;}
  const {i}=s;guide.visible=i<=36;track1.visible=i<=22;orbit.visible=i>=37&&i<=50;
  ports.forEach(({beam,src})=>beam.visible=i===21||i===35||i>=46&&src.name==='BL35'||i===18&&src.name==='BL19'||i===20&&src.name==='BL43');
  bunch(s);
  if(i<=11)injector(s);
  if(i>=12&&i<=20||i===3||i===5||i===7)lattice(s);
  if(i>=28&&i<=33)rf(s);
  if(i>=37)nrs(s);
 }
 const names=['XSBT','BP3','BPM','Q1','S1','Q2','S2','Q3','B1','0.679 T','BP4','16.5 m','S4','B2','DBA','7 m','SF-LSS','07LSU','19LXU','31LEP','43LXU','88 B','4.79 µs','8.4 µs','τₓ','2436','154 + 1','1486 ns','C02','509 MHz','500 kV','φₛ','H / V','4 MV','C14','C26','35XU','IVU20','Bᵥ','e⁻','10 mm','20 mm','γ','K ≈ 1.49','Eₕ','86.0 pm','N','14.4125 keV','N = 225','θ','4.5 m','5 mA','20–300 ns','NRS1'];
 sp8Stages.forEach((id,i)=>{
  const v=sp8State(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.004,.254),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,stored,fresh,train,photons,aux,dipoles,kickers,ids,rfs,bpms,ports,waveguides,shifters};
}
