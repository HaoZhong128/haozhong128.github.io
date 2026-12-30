import {SIAM,siamMagnets,siamMonitors,siamSteerers,siamKickers,siamIDs,siamPorts,siamRing as ring,idOrbit,track,offset,bump,optics,angular,bl22World} from './siam-ring-orbit.js';
import {siamState,siamStages} from './siam-ring.js';
import {add,sub,mul,ease,lerp,mix,TAU,clamp} from './siam-time.js';
import {tools,colors,series,sides,frac} from './facility-hardware.js';
const {steel,navy,slate,teal,silver,brass,cyan,blue}=colors;
const violet=0x7342ac,copper=0xbc602d,red=0xc64453,light=0xeb9200,orange=0xdf5814,deep=0x0952aa;
const {C,source:src,R}=SIAM;
const range=(a,b,n,fn=ring.at)=>series(n,t=>fn(lerp(a,b,t)));
const ch=k=>'siam-'+k;
export function buildSiamRing(kit,root,mark=()=>{},tr=null){
 const {T,group,flange,box,rod,shell,post,trace,glass,pulse,channel}=tools(kit,root);
 const body=group('SLRI · Siam Photon Source',null),active=group('SPS · 1.2 GeV',null);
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


 // Clockwise. The local positive x axis of each magnet points outwards.
 const lenses=siamMagnets,points=siamPorts;
 function block(m){
  const {type,name,s,l}=m;
  const g=mount(s,name,type==='B'?'bend':type==='Q'?'doublet':'sext');
  const low=[],high=[];
  const mid=ring.frame(s);
  const open=points.some(p=>{
   const ds=(s-p.s+C)%C;
   if(ds>11||ds<.45)return false;
   const r=sub(mid.p,p.p),a=p.t[0]*r[2]-p.t[2]*r[0];
   return a>=.001&&a<.39;
  });
  function skin(x,y,z,w,h,d,c,roll=0,heading=0){
   if(open&&x>.005&&type!=='B'){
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
   for(let j=0;j<22;j++){
    const f=ring.frame(m.a+(j+.5)*l/22),d=sub(f.p,mid.p),w=-d[0]*mid.n[0]-d[2]*mid.n[2],z=d[0]*mid.t[0]+d[2]*mid.t[2],h=mid.theta-f.theta;
    const row=(r,y,W,H,c)=>skin(w+r*Math.cos(h),y,z-r*Math.sin(h),W,H,l/22*.999,c,0,h);
    for(const n of sides){
     row(.015,n*.056,.219,.056,0x107da2);row(.018,n*.101,.316,.031,brass);
     row(-.011,n*.151,.394,.062,0x254760);row(-.173,n*.077,.071,.154,slate);
     row(.134,n*.058,.032,.061,copper);
    }
   }
  }else{
   const count=type==='S'?6:4;
   for(let j=0;j<count;j++){
    const a=(j+.5)*TAU/count,cs=Math.cos(a),sn=Math.sin(a);
    const radial=(r,w,h,d,c)=>skin(r*cs,r*sn,0,w,h,d,c,a);
    radial(.079,.058,.142/count,l*.941,type==='S'?0x965636:m.pol>0?teal:blue);
    radial(.119,.024,.336/count,l*.879,copper);radial(.145,.031,.658/count,l*.965,slate);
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
 const pipe=(a,b,r=.034)=>{const m=kit.pipe(range(a,b,Math.ceil((b-a)*7)+1),r,steel,body);Object.assign(m.material,glass(.167));};
 pipe(.10,C-.91);
 for(const d of siamKickers){
  const g=mount(d.s,'Injection · '+d.name,d.name==='K2'?'three':d.name==='K3'?'close':'three');
  const ceramic=shell(g,.055,d.l,0x70b9ce,.198);ceramic.scale.y=.599;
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
 for(const z of siamMonitors){
  const g=mount(z,'Button BPM','centre');
  for(const n of sides){
   flange(g,n*.038,.053,slate,.003);
   rod(g,n*.063,0,0,.007,.018,brass,'x');rod(g,0,n*.063,0,.007,.021,brass);
  }
  bpms.push(g);
 }
 for(const q of siamSteerers){
  const g=mount(q.s,q.vertical?'V':'H','disperse');
  for(const n of sides){
   const x=q.vertical?.078*n:0,y=q.vertical?0:.066*n;
   box(g,x,y,0,q.vertical?.035:.148,q.vertical?.129:.029,.079,q.vertical?violet:slate);
   box(g,x*1.31,y*1.32,0,q.vertical?.013:.116,q.vertical?.101:.01,.06,brass);
  }
 }
 // Capacitive 118 MHz cell, two facing lips, 110 mm diameter beam port.
 // Cross section is revolved about the local beam axis. Upper half lifts
 // out of the cutaway when the active bunch crosses the gap.
 const g=mount(R,'118 MHz · 300 kV','gap');rfs.push(g);
 const left=[[-.385,.055],[-.328,.059],[-.295,.084],[-.073,.092],[-.066,.117],[-.076,.199],[-.292,.268],[-.29,.342],[-.273,.389],[-.23,.404],[0,.408]];
 const contour=left.concat(left.slice(0,-1).reverse().map(([z,r])=>[-z,r]));
 const copperSkin=new T.MeshStandardMaterial({color:0xd98040,side:T.DoubleSide,metalness:.51,roughness:.34});
 for(let j=0;j<2;j++){
  const geo=new T.LatheGeometry(contour.map(([z,r])=>new T.Vector2(r,z)),34,(j+.5)*Math.PI,Math.PI).rotateX(Math.PI/2);
  const m=new T.Mesh(geo,copperSkin);g.add(m);if(j===0)cap(m,R,.4);
 }
 for(const n of sides){
  flange(g,n*.384,.071,navy,.008);flange(g,n*.252,.4,steel,.012);
  rod(g,-.421,0,.112*n,.05,.181,brass,'x');
  rod(g,-.508,0,.112*n,.055,.027,navy,'x');
  for(let i=0;i<14;i++){
   const a=i*TAU/14;rod(g,.417*Math.cos(a),.417*Math.sin(a),n*.253,.011,.052,steel,'z');
  }
 }
 rod(g,.433,0,-.151,.071,.203,steel,'x');
 rod(g,.58,0,-.151,.049,.225,cyan,'x');
 rod(g,.685,.192,-.151,.049,.448,cyan);
 for(const y of [.036,.192,.37])rod(g,.685,y,-.151,.083,.024,navy);
 post(g,.198,.584,.416,-.459);
 const cryos=[],slides=[];
 for(const [i,d] of siamIDs.entries()){
  const q=mount(d.s,d.name,['mpw','u60','smpw','swls'][i]);ids.push(q);
  const l=d.l,n=d.n,each=l/n,cryo=i>=2,w=l+(cryo?.287:.037);
  for(const a of sides){
   const bank=group(d.name+(a<0?' lower':' upper'),null,[0,0,0],null,q);
   const rows=[[0,a*.103,0,.223,.041,w,slate],[0,a*.142,0,.247,.031,w,navy]];
   for(let j=0;j<n;j++){
    const z=(j-(n-1)/2)*each;
    const c=j%2?red:blue;
    rows.push([0,a*.036,z,.136,.046,each*.902,c],[0,a*.074,z,.186,.027,each*.97,cryo?brass:steel]);
    for(const side of sides)rows.push([side*.078,a*.05,z,.016,.029,each*.708,silver]);
   }
   batch(bank,rows);if(a>0)cap(bank,d.s,d.l/2);
   if(i===0)slides.push({bank,a});
   for(const b of sides){
    box(q,b*.198,a*.182,-.003,.028,.024,w,steel);
    if(!cryo)rod(q,-.215,0,b*w*.39,.025,.426,slate);
   }
  }
  if(cryo){
   const jar=shell(q,.234,w+.021,cyan,.335);cryos.push(jar);
   for(const a of sides){
    flange(q,a*w*.496,.234,navy,.018);flange(q,a*w*.405,.231,steel,.011);
    cap(rod(q,0,.275,a*w*.249,.066,.165,steel),d.s,w/2);
    cap(rod(q,0,.359,a*w*.249,.081,.029,teal),d.s,w/2);
    cap(rod(q,0,.407,a*w*.249,.039,.079,brass),d.s,w/2);
   }
  }
  for(const k of sides)post(group('Mount',null,[0,0,w*.297*k],null,q),.241,.399,.259,-.266);
 }
 for(const src of siamPorts){
  const L=src.type==='BM'?1.7:6.37,end=add(src.p,mul(src.t,L));
  const beam=trace(active,[src.p,end],light,.894);
  const tube=kit.pipe([src.p,end],.0188,steel,body);Object.assign(tube.material,glass(.237));
  if(src.type==='BM'){
   const fg=group('BL2.2 · tangent',ch('exit'),src.p,src.t,body);
   for(const z of [1.214,1.372,1.671])flange(fg,z,.039,teal,.005);
  }
  ports.push({beam,src,L});
 }
 const stored=channel(active,deep,328,.988,17),fresh=channel(active,orange,328,.985,18),train=channel(active,blue,350,.89);
 const photons=channel(active,light,919,.953,14),pos=channel(active,teal,526,.94,14),neg=channel(active,violet,482,.939,14),aux=channel(active,red,457,.93,13);
 const slope=channel(active,orange,140,.98,20),centre=channel(active,deep,104,.85,19);
 slope.name='Siam · injected angle';centre.name='Siam · local bump';
 const channels=[stored,fresh,train,photons,pos,neg,aux,slope,centre];
 const guide=trace(active,range(0,C,1189),deep,.684);
 const track1=trace(active,range(0,C,1857,z=>track(z).p),orange,.847);
 const bumpLine=trace(active,range(-11.4,11.4,479,t=>offset(t,.001*bump(t))),deep,.872);
 const scatter=series(129,(_,j)=>{
  const r=Math.sqrt(-2*Math.log(.027+.962*frac(j*.381966+.321))),p=j*2.647;
  return [r*Math.cos(p),r*Math.sin(p),Math.cos(j*1.802)*Math.sqrt(-2*Math.log(.039+.961*frac(j*.318+.207)))];
 });
 const width=d=>clamp(.004*d,.000284,.123);
 function bunch(s){
  const {i,loc,u,distance:d,inject,dev,X}=s,w=width(d),r=clamp(w*.738,.000398,.036);
  const span=clamp(.029*d,.003,dev?.011:.138);
  const n=ring.frame(loc).n;
  const filled=(i===15||i===16||i===37)&&d>3;
  for(const k of filled?[]:inject?[0,1]:[0]){
   const pts=scatter.map(([a,b,c])=>{
    const l=span*c,z=s.s+l;
    let p=ring.at(z);
    if(inject){
     const t=track(z);
     p=s.damp||s.settle?offset(z,(k?s.x:s.bumped)*.001):k?(z<0&&tr?tr.at(tr.C+z):t.p):t.stored;
    }
    if(dev)p=idOrbit(dev,loc+l).pos;
    return [p[0]+a*r*n[0],p[1]+b*r*.469,p[2]+a*r*n[2]];
   });
   pulse(k?fresh:stored,pts,w*(.888+(inject?s.wide*(k?2.92:1.38):0)));
  }
  if((i===12&&s.distance<.8&&C-s.s<.16)||s.settle||s.damp){
   // The dashed tangent is a glyph. Only the angular difference is enlarged.
   const arms=[],half=.035,k=s.xp*.001*140;
   const point=(l,extra=0)=>offset(s.s+l,.001*s.x+l*k+extra,.0021);
   for(let j=0;j<70;j++)if(j%6<4)arms.push(point(half*(j/34.5-1)));
   for(const sg of sides)for(let j=0;j<15;j++)arms.push(point(half-j*.00039,sg*j*.00019));
   pulse(slope,arms,.000321);
   pulse(centre,series(74,v=>offset(s.s+half*(2*v-1),s.bumped*.001,.0018)),.000264);
  }
  if(i<4||i===9){
   const a=[],b=[];
   for(const k of siamKickers){
    for(let j=0;j<38;j++){
     const q=frac(j/38+k.pol*u*2.9);
     (k.pol>0?a:b).push(offset(k.s+(q-.5)*.237,.051,.058));
    }
   }
   const r=Math.min(.019,w)*(i===2?.49+5.2*s.drive:1);
   pulse(pos,a,r);pulse(neg,b,r);
   if(i===2){
    const dots=[];
    for(const k of siamKickers)for(let j=0;j<46;j++){
     const angle=TAU*j/46,d=.26+.84*s.drive;
     dots.push(offset(k.s+d*Math.cos(angle),d*Math.sin(angle),.09));
    }
    pulse(aux,dots,.021+.061*s.drive);
   }
  }
  if(filled){
   const a=[],b=[],x=(i===15?1:2)*C*u;
   for(let j=0;j<32;j++)for(let h=0;h<6;h++)a.push(ring.at(x-j*C/32-.066*h));
   pulse(train,a,.225);
   if(i===37)for(const {src,L} of ports)for(let h=0;h<38;h++)b.push(add(src.p,mul(src.t,L*frac(u*1.818+h*.009))));
   pulse(photons,b,.106);
  }
 }
 function opticsMotion(s){
  const {i,loc,u,distance:d}=s,w=width(d),a=[],b=[];
  for(let j=0;j<195;j++){
   const t=j/194,z=loc+(t-.5)*Math.min(.774*d,12.45),m=optics(z);
   const delta=i===7?.022:.014;
   if(i===6||i===10){
    for(const k of sides)(k<0?a:b).push(offset(z,k*delta*m.eta));
   }else if(i===7){
    const r=.013+.009*Math.sin(u*TAU);
    for(const k of sides)(k<0?a:b).push(offset(z,k*r-16*r*r*t*t));
   }else if(i===5){
    const v=ring.frame(loc);a.push(add(v.p,mul(v.t,t*.684)));
   }else{
    for(const k of sides){
     a.push(offset(z,k*.00499*Math.sqrt(m.bx)));b.push(offset(z,0,k*.00499*Math.sqrt(m.by)));
    }
   }
  }
  pulse(i===5?photons:pos,a,w*.684);pulse(neg,b,w*.619);
 }
 function devices(s){
  const {i,loc,u,distance:d}=s,w=width(d),m=siamIDs[i<20?0:i<24?1:i<27?2:3];
  const a=[],b=[],p=[],c=[],z0=clamp(loc,m.a,m.b),scale=[12,390,37,1.4][siamIDs.indexOf(m)];
  for(let j=0;j<367;j++){
   const t=j/366,z=clamp(z0+(t-.434)*Math.min(d*.825,m.l*1.65),m.a,m.b),v=idOrbit(m,z);
   a.push(offset(z,v.z*scale));b.push(offset(z,0,Math.min(.034,d*.129)*v.field/m.field));
  }
  if(i===25){
   for(let j=0;j<172;j++){
    const q=frac(j/172+u),r=TAU*(q*8+u*.5);
    p.push(offset(m.s+(q-.5)*m.l,.076*Math.cos(r),.072*Math.sin(r)));
   }
  }else if(i===22||i===23){
   for(let j=0;j<274;j++){
    const t=j/273,z=z0+(t-.288)*.643*d;
    const q=TAU*(t*4.3-u);
    p.push(offset(z,.048*d*Math.sin(q)));c.push(offset(z,.048*d*Math.sin(q+.77*(1-u))));
   }
  }else if(i===19||i===35||i===36){
   for(const k of sides)for(let j=0;j<93;j++){
    const t=j/92;
    p.push(offset(z0+t*.411*d,k*t*.056*d));p.push(offset(z0+t*.411*d,0));
   }
  }
  pulse(pos,a,w*.648);pulse(neg,b,w*.663);pulse(photons,p,w*.797);pulse(aux,c,w*.679);
 }
 function rf(s){
  const {i,u,distance:d}=s,w=width(d),a=[],b=[],p=[];
  const v=i===31?Math.sin(s.phase):i===30?Math.sin(SIAM.phi):Math.sin(2*TAU*u+.69);
  for(let row=0;row<7;row++){
   const z=(row-3)*.0126;
   for(let j=0;j<34;j++){
    const t=frac(j/34+(v>0?1:-1)*u*2.3);
    (v>0?a:b).push(offset(R+.132*(t-.5),z,.034*Math.abs(v)));
   }
  }
  if(i===32){
   for(let j=0;j<162;j++){
    const t=j/161;
    b.push(offset(R+.438*(t-.5),0,.138*Math.cos(3*t*TAU)*Math.sin(4*u*TAU)));
   }
  }
  if(i===27||i===28){
   const q=[[.685,.402],[.685,0],[.38,0],[.207,0]];
   for(let j=0;j<149;j++){
    const t=frac(u*2.3-j*.0048)*3,k=Math.floor(t),[x,y]=mix(q[k],q[k+1],frac(t));p.push(offset(R-.151,-x,y));
   }
  }
  pulse(pos,a,Math.min(.009,w*.71));pulse(neg,b,Math.min(.009,w*.718));pulse(photons,p,Math.min(.017,w*1.347));
 }
 function bendLight(s){
  const {i,u,X,distance:d,loc}=s,w=width(d),p=[],a=[],b=[],c=[];
  const photon=(x,y=0,z=0)=>bl22World([x,y,z]);
  if(i<=41){
   for(let j=0;j<11;j++){
    const x=loc-j*.022,r=ring.frame(x);
    for(let k=0;k<34;k++){
     const z=frac(k*.0294+u*.81)*d*.427;
     p.push(add(r.p,mul(r.t,z)));
    }
   }
  }else if(i===42){
   for(let j=0;j<=18;j++){
    const v=(j-9)*.173,h=angular(1,v).total;
    for(let q=0;q<3+h*23;q++){
     const t=.168*frac(.81*u+q*.063);p.push(photon(t,v*.234*t));
    }
   }
   for(let j=0;j<113;j++){const t=.154*j/112;c.push(photon(t,s.angle*.234*t));}
  }else if(i===43||i===44){
   const n=Math.hypot(s.h,s.p),v=.024*s.p/n,h=.024*s.h/n;
   for(let j=0;j<227;j++){
    const t=j/226,q=TAU*(t*2-u);
    p.push(photon(.052*t,v*Math.sin(q),h*Math.cos(q)));
    a.push(photon(.021,v*Math.sin(TAU*t),h*Math.cos(TAU*t)));
    if(j<128)c.push(photon(.021,v*Math.sin(-TAU*u)*t,h*Math.cos(-TAU*u)*t));
   }
  }else if(i<=47){
   for(let j=0;j<15;j++){
    for(let k=0;k<30;k++){
     const t=.37*d*frac(k/30+u);
     const z=t*(j-7)*.037;
     (j<6?a:j<10?p:b).push(photon(t,0,z));
    }
   }
   for(let j=0;j<161;j++)c.push(photon(.37*d*j/160,0,.076*d*(s.eps/2.4-1)*j/160));
  }else{
   const x=Math.max(.1,X);
   for(let j=0;j<167;j++){
    const z=x*(1-j/168);
    p.push(photon(z));a.push(offset(src+z));
    if(i===48){
     for(const k of sides)b.push(photon(z,0,k*.0025*z*51));
    }
   }
  }
  pulse(photons,p,w*.809);pulse(pos,a,w*.755);pulse(neg,b,w*.726);pulse(aux,c,w*.947);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const {m,s:z,r} of roofs){
   const d=s?Math.abs(s.loc-z):Infinity;
   m.visible=!s||s.distance>6||Math.min(d,C-d)>r+Math.max(.142,s.distance*.806);
  }
  for(const {bank,a} of slides)bank.position.y=s&&s.i<=17?a*.058*(s.i===17?1-s.u:1):0;
  for(const m of channels){m.count=0;m.visible=false;}
  if(!s)return;
  const {i}=s;guide.visible=i<40;track1.visible=i<=12;bumpLine.visible=i<=10;
  ports.forEach(({beam,src})=>beam.visible=i===37||i>47&&src.type==='BM');
  bunch(s);
  if(i>=4&&i<=10&&i!==9)opticsMotion(s);
  if(i>=17&&i<=26||i>=34&&i<=36)devices(s);
  if(i>=27&&i<=33)rf(s);
  if(i>=38)bendLight(s);
 }
 const names=['1.2 GeV','K2','1.2 µs','MPW','QF1 · QD2','BM01','QF3','SF','QD4','K3','DBA','4 × 90°','271.2 ns','Δx','τₓ','32','150 mA',
  '23.5 mm','220 mm','2.2 T','U60','60 mm','λ₁','41','SMPW','3.5 T','ΔQ','80 kW','118 MHz','E∥','φₛ','200 kV','534.78 MHz','ΔE',
  'SWLS','6.5 T','∫B ds','81.3 m','BL2.2','1.44 T','2.78 m','45°','1/γ','σ','σ · π','F(x)','1.38 keV','4.966 keV','5 mrad','e⁻ · γ','TRXAS'];
 siamStages.forEach((id,i)=>{
  const v=siamState(id,1);mark(names[i],names[i],add(v.focus,[0,clamp(.067*v.distance,.008,.226),0]),id,id);
 });
 update('',0,null);return {update,body,active,channels,dipoles,kickers,ids,rfs,bpms,ports,cryos};
}
