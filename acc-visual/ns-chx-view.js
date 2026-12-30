import {tools,colors,series,sides} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './ns-time.js';
import {CHX as G,chxStages,chxPath as path,chxPort as at,halfWidth,qBands,analyse,
 detectorFrame,intensity,phasors,pixelTone,timeTone,atSample,onScreen,particleAt,motion} from './ns-chx.js';
const {slate,silver,steel,navy,teal,brass}=colors;
const violet=0x8052ca,ice=0x16bfdc,mint=0x00aa92,gold=0xffac24,red=0xe35356,blue=0x196ec3;
const {P,H,Y,N,F,sample,screen,pixel,end,grid,pitch,frames}=G;
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const move=(p,d,l)=>add(p,mul(d,l));
const seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
const bands=[0xfad558,0x38f3f7,0xff9879,0xa7f28e];
export function buildChx(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,post,shell,channel,pulse,trace,glass}=tools(kit,root);
 const body=group('CHX · coherent hard X-ray instrument',chxStages[0]),active=group('CHX · beam and measurement',chxStages[0]);
 const obj=(name,i,p,d,g=body)=>group('CHX · '+name,chxStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),path.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const rims=[],streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,opacity=.3){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,opacity]);});}
 function tube(a,b,i,r=.039){
  const n=Math.ceil((b-a)/3.24);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n);
   const L=hi-lo,g=part(i===20?'SAXS flight tube':'vacuum transport',i,(lo+hi)/2);
   shell(g,r,L,steel,i===20?.09:.13);
   for(const k of sides)rims.push(flange(g,k*(L/2-.004),r+.006,slate,.004));
   if(L>.9){
    rims.push(flange(g,0,r+.005,teal,.004));post(g,.395,.193,.14,-r-.026);
    if(j%2===0&&i!==20){
     rod(g,0,-.101,.215,.032,.13,steel);rod(g,0,-.187,.215,.048,.082,teal);
     for(let h=0;h<3;h++)rod(g,0,-.087-.018*h,.215,.04,.009,silver);
    }
   }
  }
 }
 for(const row of [[10,20.38,0],[20.62,26.84,2],[27.96,29.78,3],[30.02,31.36,4],
 [31.79,34.18,6],[34.42,35.24,8],[35.56,44.48,11],[44.72,44.88,12],[45.12,47.88,13],
 [48.12,48.57,15],[48.82,end-.24,20,.111]])tube(...row);
 function tank(name,i,c,L,r){
  const g=part(name,i,c);
  shell(g,r,L,steel,.15);
  for(const k of sides){
   rims.push(flange(g,k*L*.5,r,navy,.006));
   box(g,k*r*.85,-r*.6,0,.018,.054,L,silver);
   rod(g,k*.55*r,-r-.15,0,.021,.26,teal);
  }
  lids.push(box(g,0,r+.01,0,1.78*r,.021,L,slate));post(g,.32,2*r,L*.72,-r-.031);
  return g;
 }
 const jaws=[];
 for(const [j,[code,c,w,h]] of G.apertures.entries()){
  const i=[2,4,7,11,14][j],g=tank(code,i,c,.24,.1);
  // Insets depict two independently driven pairs of blades in one plane.
  for(const k of sides)for(const vertical of [false,true]){
   const a=obj(code+(vertical?' vertical':' horizontal'),i,[0,0,0],null,g);
   if(!vertical)a.rotation.z=Math.PI/2;
   const gap=(vertical?h:w)*.5e-6,b=box(a,0,k*(.006+gap),0,.018,.012,.000024,brass);
   b.position.z=vertical?.000014:-.000014;
   jaws.push({b,gap,code,vertical});
   box(a,0,k*.029,0,.043,.043,.002,steel);
   box(a,0,k*.061,0,.069,.028,.039,navy);
   rod(a,0,k*.111,0,.013,.093,silver);
   for(let n=0;n<5;n++)rod(a,0,k*(.092+n*.007),0,.019,.003,teal);
   box(a,0,k*.172,0,.063,.035,.049,teal);
  }
  cut(g,i-1,i+1,.37);
 }
 tank('HDM vessel',3,27.4,1.12,.144);
 tank('Si(111) monochromator',5,31.575,.43,.121);
 const reflectors=[];
 for(const [j,m] of path.mirrors.entries()){
  const i=[3,5,6][j],g=bases(obj(m.id,i,m.p),cross(m.n,m.t),m.n,m.t);
  const w=j?.036:.059,d=j?.005:.019;
  box(g,0,-d/2-.000073,0,w,d,m.L,slate);
  box(g,0,-.000045,0,w,.000071,m.L,j?0x41adc7:mint,{metalness:.23});
  if(j)for(let n=0;n<4;n++)box(g,0,-.00025-.0011*n,0,w*1.012,.00019,m.L*.97,ice);
  for(const k of sides){
   box(g,0,-1.41*d,.36*k*m.L,1.24*w,d,m.L*.074,steel);
   rod(g,0,-2.59*d,.36*k*m.L,d*.58,d*1.5,brass);
  }
  box(g,0,-3.38*d,0,w*1.27,d*.81,m.L*.95,navy);
  if(!j)cut(g,2,4,.43);reflectors.push({m,g});
 }
 const lenses=[],crl=tank('Be transfocator',9,35.4,.32,.127);
 for(const k of sides){
  rod(crl,k*.013,-.008,0,.0028,.18,teal,'z');
  box(crl,k*.017,-.037,0,.004,.058,.122,slate);
 }
 // Vertical parabolic profiles in y,z with R taken from the CHX example.
 for(const [j,R] of G.curvature.entries()){
  const g=part('Be '+(j+1),j?10:9,35.358+.012*j),crossSection=new TH.Shape();
  for(const k of sides)for(let n=0;n<=30;n++){
   const h=k*(n/15-1)*.00106,z=k*(.000094+h*h/(R*.002));
   crossSection[k===-1&&n===0?'moveTo':'lineTo'](z,h);
  }
  const mesh=new TH.Mesh(new TH.ExtrudeGeometry(crossSection,{depth:.007,bevelEnabled:false}),
   new TH.MeshStandardMaterial({color:ice,side:TH.DoubleSide,...glass(.45)}));
  mesh.rotation.y=-Math.PI/2;mesh.position.x=.0035;g.add(mesh);
  for(const k of sides)box(g,0,k*.00326,0,.018,.0044,.006,steel);
  for(const k of sides)box(g,k*.007,0,0,.004,.0036,.006,slate);
  cut(g,8,11,.33);lenses.push(mesh);
 }
 const mount=tank('Kinoform lens',12,45,.24,.092);
 box(mount,0,-.024,0,.052,.041,.049,navy);
 for(const k of sides)box(mount,.002*k,-.002,0,.001,.004,.006,teal);
 // Stepped horizontal silicon profile, magnified groove heights.
 const kl=part('Stepped silicon profile',12,45);
 for(const k of sides)for(let j=0;j<12;j++){
  const x=k*.000149*Math.sqrt(j),y=k*.000149*Math.sqrt(j+1),w=Math.abs(y-x);
  const prism=new TH.Shape();prism.moveTo(x,0);prism.lineTo(y,.000278);prism.lineTo(y,0);
  const m=new TH.Mesh(new TH.ExtrudeGeometry(prism,{depth:.0008,bevelEnabled:false}),
   new TH.MeshStandardMaterial({color:j%2?steel:teal,side:TH.DoubleSide,...glass(.56)}));
  m.rotation.x=Math.PI/2;m.position.y=.0004;kl.add(m);
  box(kl,(x+y)/2,0,-.000039,w,.00081,.000073,navy,glass(.46));
 }
 cut(mount,11,13,.38);
 const cap=part('SiO₂ in water',15,sample);
 rod(cap,0,0,0,.00065,.013,0x6ed5ff,'y',glass(.11));
 rod(cap,0,0,0,.000594,.013,0x3aa9ed,'y',glass(.12));
 for(const k of sides){
  rod(cap,0,k*.008,0,.00177,.004,brass);rod(cap,0,k*.011,0,.0022,.002,slate);
  rod(cap,0,k*.021,0,.00145,.019,steel);
 }
 rod(cap,0,-.044,0,.013,.028,navy);rod(cap,0,-.059,0,.047,.009,teal);
 rod(cap,0,-.071,0,.058,.014,slate);post(cap,.396,.203,.161,-.097);
 const stop=part('Beamstop',21,end-.104);
 rod(stop,0,0,0,pixel*G.beamstop,.0018,brass,'z');
 box(stop,0,-.031,0,.00053,.061,.00062,slate);
 box(stop,0,-.065,0,.015,.009,.045,steel);cut(stop,21,21,.6);
 const eiger=bases(obj('EIGER X 500K',22,screen),H,Y,N);
 box(eiger,0,0,-.079,.124,.091,.136,navy);
 box(eiger,0,0,-.008,.112,.078,.014,teal);
 box(eiger,0,0,-.00046,.07725,.03855,.00088,0x0c2647);
 for(const k of sides){
  box(eiger,0,k*.021,-.00041,.088,.002,.0011,steel);
  for(const b of sides)rod(eiger,k*.05,b*.032,.00012,.002,.003,silver,'z');
  for(let i=0;i<9;i++)box(eiger,k*.062,0,-.033-.012*i,.008,.059,.003,steel);
 }
 post(eiger,.325,.233,.19,-.093);

 const image=bases(obj('Sensor plane and two-time overlay',23,screen,null,active),H,Y,N);
 const pixels=[],focusSite=48;
 for(let y=-5;y<=5;y++)for(let x=-8;x<=8;x++){
  const p=box(image,(focusSite+x)*pixel,y*pixel,.000006,pixel*.945,pixel*.945,.000004,slate);
  p.name='Counting pixel';p.material.dispose();p.material=new TH.MeshBasicMaterial({color:navy});

  pixels.push({p,x,y});
 }
 const side=grid*pitch*pixel;
 function panel(n){
  const data=new Uint8Array(n*n*4),tex=new TH.DataTexture(data,n,n,TH.RGBAFormat);
  tex.colorSpace=TH.SRGBColorSpace;tex.minFilter=TH.NearestFilter;tex.magFilter=TH.NearestFilter;
  const m=new TH.Mesh(new TH.PlaneGeometry(side,side),new TH.MeshBasicMaterial({map:tex}));
  m.position.z=.000001;image.add(m);m.visible=false;
  return {m,data,tex,frame:-1};
 }
 const display=panel(grid),two=panel(frames);
 const palette=series(2049,u=>Uint8Array.of(...pixelTone(u*3.3),255));
 const ramp=series(513,u=>Uint8Array.of(...timeTone(.86+.64*u),255));
 function paint(target,frame){
  target.m.visible=true;if(target.frame===frame)return;target.frame=frame;
  const d=target.data;
  if(target===display){
   const buf=detectorFrame(frame);
   for(let i=0;i<buf.length;i++)d.set(palette[Math.min(2048,Math.round(buf[i]*2048/3.3))],i*4);
  }else{
   const cap=analyse(0).C;
   for(let x=0;x<frames;x++)for(let y=0;y<frames;y++)
    d.set(ramp[Math.round(clamp((cap[x][y]-.86)/.64)*512)],4*(x+y*frames));
  }
  target.tex.needsUpdate=true;
 }
 const beam=dots(156,0xff9a28),front=dots(6,0xffdf58,.95,18);
 const rejected=dots(212,red,.88),edge=[dots(302,ice,.74),dots(302,violet,.74)];
 const waves=dots(425,blue,.69);
 const diffuse=bands.map((c,k)=>dots(228,[0xfa9223,0x19b8b1,0xd54f76,0x6148ed][k],.82));
 const tracks=dots(636,mint,.62),marks=dots(G.size,0xffa121,.94,14),highlight=dots(7,0xf0604b,.91,16);
 const sel=bands.map(c=>dots(303,c,.97,18)),scan=dots(268,0xfffef8,.92,19);
 const colloids=obj('Silica beads',16,P,null,active);
 const beads=series(G.size,(_,j)=>{
  const m=new TH.Mesh(new TH.SphereGeometry(G.radius*1e-6,16,10),
    new TH.MeshStandardMaterial({color:j<3?gold:0x15a3ae,metalness:.15,roughness:.33,emissive:j<3?0x78380e:0x044673}));
  colloids.add(m);return m;
 });
 const ring=series(157,t=>atSample(5*Math.cos(t*TAU),5*Math.sin(t*TAU),0));
 trace(colloids,ring.map(p=>sub(p,P)),teal,.54);
 const labels=[
  ['11-ID','11-ID',at(9.1)],['IVU20','IVU20',at(18)],['WBS','白光狭缝',at(20.5)],
  ['HDM','水平反射镜',at(27.4)],['PBS','粉光狭缝',at(29.9)],['Si(111)','Si(111)',at(31.55)],
  ['Si(111) × 2','双晶',at(31.6)],['MBS','单色光狭缝',at(34.3)],['9.65 keV','9.65 keV',at(34.3)],
  ['R = 1.5 mm','R = 1.5 mm',at(35.358)],['Be × 8','铍透镜组',at(35.4)],['PKS','透镜前狭缝',at(44.6)],
  ['Si','硅透镜',at(45)],['H × V','水平 × 垂直',at(46.41)],['29 µm','29 µm',at(48)],
  ['Capillary','毛细管',P],['SiO₂','SiO₂',P],['Δt','Δt',P],['q','q',P],['Σ A','Σ A',P],
  ['16.715 m','16.715 m',at(55)],['Beamstop','挡光器',at(end-.104)],['75 µm','75 µm',onScreen(48,0)],
  ['I(q)','I(q)',onScreen(124,0)],['I(t)','I(t)',onScreen(48,0)],['q₁','q₁',onScreen(48,0)],
  ['C(t₁,t₂)','C(t₁,t₂)',screen],['τ','τ',screen],['g₂','g₂',onScreen(48,0)],
  ['Γ(q)','Γ(q)',onScreen(72,0)],['D','D',onScreen(124,0)]
 ];
 labels.forEach(([e,z,p],i)=>mark(e,z,p,chxStages[i],chxStages[i]));

 function transport(s){
  const {i,s:d,distance:r}=s,R=clamp(.00263*r,1e-8,.0054);
  const a=Math.max(4,d-.39*r),b=Math.min(sample,d+.33*r);
  const uc=Math.min(b,d);
  pulse(beam,seq(a,uc,140,at),R*.88);
  pulse(front,[s.point],R*1.75);
  const open=G.apertures[[2,4,7,11,14].indexOf(i)];
  if(open&&a<open[1]&&b>open[1]){
   const v=[];
   for(const k of sides)for(const j of [0,1]){
    const h=open[j+2]*.8e-6*k,dir=j?Y:H;
    v.push(...seq(a,open[1]-.00003,48,x=>move(at(x),dir,h*(1+(open[1]-x)/r))));
   }
   pulse(rejected,v,R*.56);
  }
  if(i<2||i===8){
   const h=i<2?.041:.029,arr=[];
   for(const k of sides)arr.push(...seq(a,b,188,x=>move(at(x),Y,h*r*Math.sin(TAU*8*(x-d)/r+(i===8?0:.08*k)))));
   pulse(waves,arr,.63*R);
  }
  if(i<=15){
   for(const j of [0,1]){
    const edges=[];
    const scale=clamp(r*(j?270:780),1,1550);
    for(const k of sides)edges.push(...seq(a,b,146,x=>{
     const dir=j?Y:H,offset=k*halfWidth(x,j)*1e-6*scale;
     return move(at(x),dir,offset);
    }));
    pulse(edge[j],edges,.59*R);
   }
   if(i===3&&a<27.4&&b>27.4){
    pulse(rejected,seq(27.4,b,108,x=>[x,0,0]),.46*R);
   }
   if(i===5&&a<31.55&&b>31.55){
    pulse(rejected,seq(31.55,b,108,x=>move(at(31.55),F,x-31.55)),.51*R);
   }
  }
 }
 function suspension(s){
  colloids.visible=true;
  const {i,time:t,frame}=s;
  beads.forEach((m,j)=>{
   const p=particleAt(t,j);m.position.fromArray(sub(p,P));
   m.material.color.setHex(i===19&&j<Math.round(s.t*G.size)?gold:j<3?0xf68431:0x14a9b2);
  });
  if(i===16||i===20)return;
  if(i===17){
   const pts=[],tip=[];
   for(let j=0;j<3;j++){
    for(let k=0;k<=Math.floor(t);k++)pts.push(particleAt(k,j));
    tip.push(particleAt(t,j));
   }
   pulse(tracks,pts,.041e-6);pulse(highlight,tip,.094e-6);
  }
  if(i===18||i===19){
   const n=i===18?3:Math.round(G.size*s.t);
   if(n)pulse(marks,series(Math.max(2,n),(_,j)=>particleAt(frame,j%n)),.081e-6);
   for(let j=0;j<3;j++){
    const p=particleAt(frame,j),arr=[];
    for(let h=0;h<4;h++){
     const r=(((s.t*4+h)%4)+.08)*1e-6;
     arr.push(...series(55,u=>move(move(p,H,r*Math.cos(TAU*u)),F,r*Math.sin(TAU*u))));
    }
    pulse(diffuse[j],arr,.029e-6);
   }
   const chain=phasors(frame);
   if(i===19){
    const n=Math.floor(s.t*G.size);
    pulse(tracks,chain.slice(0,n+1).map(([u,v])=>atSample(u*.18,v*.18,-2)),.045e-6);
   }
  }
 }
 function scatter(s){
  const {s:d,distance:r}=s,R=clamp(.00219*r,2e-8,.005);
  const a=Math.max(sample,d-.38*r),b=Math.min(end,d+.39*r),stop=end-.105;
  if(a<stop)pulse(beam,seq(a,Math.min(stop,d),138,at),R*.85);
  if(d<stop)pulse(front,[s.point],R*1.75);
  for(const [j,h] of qBands.entries()){
   const arr=[];
   for(const k of sides)arr.push(...seq(a,b,106,x=>{
    const q=(x-sample)/G.flight,v=j*Math.PI/4;
    const scale=1+clamp(r*312,0,46)*clamp((end-x)/.7);
    return move(move(mix(particleAt(frames-1,j),screen,q),H,k*h.r*pixel*q*scale*Math.cos(v)),Y,k*h.r*pixel*q*scale*Math.sin(v));
   }));
   pulse(diffuse[j],arr,.58*R);
  }
 }
 function readout(s){
  const {i,frame}=s;
  if(i===23||i===22&&s.f>.62)paint(display,frame);
  if(i===22||i===23&&s.f<.38){
   for(const {p,x,y} of pixels){
    const amp=intensity(frame,focusSite+x,y);
    p.visible=true;p.material.color.setRGB(...pixelTone(amp).map(v=>v/255),TH.SRGBColorSpace);
    if(!x&&!y&&i===22)p.material.color.setHex(s.t>.68?gold:mint);
   }
   if(i===22){
    const q=onScreen(48,0),u=(1-ease(s.f,.32,.84))*.006;
    pulse(front,[move(q,N,u)],clamp(s.distance*.004,9e-6,45e-6));
   }
   if(i===22||s.f<.38)return;
  }
  if(i===26||i===27){
   paint(two,0);
   const map=(x,y)=>onScreen((x/(frames-1)-.5)*grid*pitch,(y/(frames-1)-.5)*grid*pitch);
   if(i===26){
    const x=s.t*(frames-1),y=(1-s.t)*(frames-1);
    pulse(scan,series(126,t=>map(x,t*(frames-1))),.000067);
    pulse(sel[0],series(126,t=>map(t*(frames-1),y)),.000067);
    pulse(front,[map(x,y)],.000245);
   }else{
    const lag=s.lag;
    pulse(scan,seq(0,frames-1-lag,224,n=>map(n,n+lag)),.000075);
    pulse(sel[0],seq(0,frames-1-lag,224,n=>map(n+lag,n)),.000075);
   }
   return;
  }
  paint(display,frame);
  if(i===24||i===23)pulse(front,[onScreen(focusSite,0)],.000101);
  if(i===25||i>=28){
   for(const [j,b] of qBands.entries()){
    if(i===25&&j||i===28&&s.band!==j||i===29&&j>s.band)continue;
    const selected=i===25||i===28;
    const points=selected?analyse(j).px.map(([u,v])=>onScreen(u,v)):series(288,t=>onScreen(b.r*Math.cos(TAU*t),b.r*Math.sin(TAU*t)));
    pulse(sel[j],points,selected?.000079:.000068);
    if(i===25){
     const k=Math.round(s.t*(points.length-1));
     pulse(front,[points[k]],.00031);
    }
   }
  }
 }
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;colloids.visible=false;
  // Cut through the wall of the capillary once inside the liquid.
  // This also removes distant vacuum supports behind the magnified beads.
  body.visible=!(s&&i>=16&&i<=20&&s.distance<.00058);
  mount.visible=!(s&&i===12&&s.distance<.011);
  crl.visible=!(s&&i>=9&&i<=10&&s.distance<.034);
  for(const m of streams){m.count=0;m.visible=false;}
  for(const m of lids)m.visible=!s;
  for(const m of rims){m.material.transparent=!!s;m.material.opacity=i>=20 ? .21 : s ? .36 : 1;m.material.depthWrite=!s;}
  for(const [m,a,b,alpha] of cuts){
   const hide=i>=a&&i<=b;
   m.material.transparent=hide;m.material.opacity=hide?alpha:1;m.material.depthWrite=!hide;
  }
  for(const [j,m] of lenses.entries()){
   m.material.color.setHex((i===9||i===10)&&s.count>j?gold:ice);
   m.material.opacity=i===9||i===10?.53:.45;
  }
  for(const q of jaws)q.b.material.opacity=i===14&&q.code==='PSS'?.8:q.b.material.transparent?.37:1;
  stop.visible=i<=21;
  for(const {p} of pixels)p.visible=false;
  display.m.visible=two.m.visible=false;
  if(!s)return;
  if(i<16)transport(s);
  else if(i<20)suspension(s);
  else if(i<22){if(i===20&&s.f<.2)suspension(s);scatter(s);}
  else readout(s);
 }
 update('',0,null);
 return {body,active,update,reflectors,lenses,jaws,beads,eiger,pixels,display,two,stop};
}

