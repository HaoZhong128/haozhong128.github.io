import {beamWindow} from './pal-cutaway.js';
import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedState,allFeedStages,rayAt,uvRay,irRay,dispersion,PAL,slices} from './pal-feed.js';
import {feedLine as L,softLine as S,hardLine as H0,legs,heater,bc1,bc2,bcH,bcS,modules,columns,linearizer,compressors,qSwitch,softDBA,dogleg,analysers,deflectors} from './pal-feed-orbit.js';
import {clamp,lerp,unit,add,mul,mix,ease,TAU,rad} from './pal-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){
 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('PAL-XFEL · injector',null),active=group('PAL-XFEL · injector motion',null);
 const vec=p=>new T.Vector3(...p),quadrupoles=[],bends=[],stations=[],screens=[],rf=[],sources=[],roofs=[];
 const positions=[0,1,2].map(k=>[+(k===0),+(k===1),+(k===2)]);
 const basis=(p,s)=>new T.Matrix4().makeBasis(...positions.map(v=>vec(p.axis(s,v))));
 function at(name,p,s,host=body){
  const g=group(name,'feed',p.at(s),null,host);
  g.quaternion.setFromRotationMatrix(basis(p,s));return g;
 }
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
  for(const j of sides)flange(h,j*L*.48,r,steel,.035*r);return c;
 }
 function pipe(p,a,b,r){
  const pts=line(a,b,Math.ceil((b-a)*1.85)+2,s=>p.at(s));
  const obj=kit.pipe(pts,r,silver,body);Object.assign(obj.material,glass(.17));
 }
 const barrel=wallShape(.76,1,TAU,12),band=wallShape(.84,1,TAU,10);
 const lasers=group('Ti:sapphire · third harmonic','feed',[0,0,0],null,body);
 box(lasers,.67,-.047,-.59,.97,.063,.59,slate);
 box(lasers,.67,-.006,-.59,.97,.017,.59,silver);
 const optical=(point,c,j)=>{
  const [x,y,z]=point;
  rod(lasers,x,y*.44,z,.009,.072,slate);
  const g=box(lasers,x,y,z,.016,.082,.075,c);g.rotation.y=j;
  return g;
 };
 optical(uvRay[1],red,PI/4);
 optical(uvRay[3],steel,PI/4);
 optical(irRay[1],silver,-PI/4);
 box(lasers,1.052,.055,-.59,.244,.078,.108,navy);
 rod(lasers,.931,.055,-.59,.026,.034,teal,'x');
 for(let k=0;k<2;k++){
  const u=box(lasers,.563-.051*k,.055,-.59,.043,.064,.068,k?indigo:teal,glass(.47));
  u.rotation.y=k?.096:-.1;
 }
 const psrc=at('Cu · dual feed RF gun',L,0);
 rod(psrc,-.0025,0,0,.017,.005,copper,'x');
 face(psrc,0,.017,.0017,brass);
 for(const [a,L0]of [[0,.0263],[.0263,.0527]]){
  disk(psrc,a+L0/2,L0,.043,half,copper);
  disk(psrc,a+L0-.002,.004,.041,cut,brass);
  face(psrc,a,.043,.0021,steel);
 }
 for(const k of sides){
  box(psrc,.054,0,k*.064,.026,.038,.052,marine);
  box(psrc,.054,k*.062,0,.027,.044,.025,steel);
  box(psrc,.054,0,k*.092,.041,.047,.011,brass);
 }
 const sidelight=at('UV · optical port',L,.28);
 bank(sidelight,[[0,0,0,.007,.061,.061,steel,0,PI/4]],thin);
 disk(sidelight,0,.128,.039,half,steel);
 const windings=(x,len,R)=>{
  const g=at('Solenoid',L,x);
  disk(g,0,len,R,half,navy);
  bank(g,series(13,(t,j)=>[(t-.5)*len*.94,0,0,len*.066,.896*R,.896*R,j%2?brass:copper]),cut);
  for(const k of sides)face(g,.478*k*len,R,.0063,marine);
 };
 windings(.421,.161,.102);windings(3.51,.9,.117);windings(7.51,.9,.117);
 pipe(L,.079,2,.013);
 function rfColumn(m){
  const g=at(m.name,m.p,m.s);
  const R=m===linearizer?.031:.052;
  const grooves=[[0,0,0,m.L,R,R,copper]];
  for(const k of sides){
   grooves.push([k*(m.L/2-.052),0,0,.089,1.355*R,1.355*R,marine]);
   grooves.push([k*(m.L/2-.162),0,0,.027,1.25*R,1.25*R,steel]);
  }
  for(let j=1;j<9;j++)grooves.push([m.L*(j/9-.5),0,0,.021,1.037*R,1.037*R,brass]);
  const jacket=bank(g,grooves,barrel);
  const supports=[];
  for(const j of sides)for(const k of sides)supports.push([0,j*.042,k*.033,m.L*.866,.007,.006,steel]);
  supports.push([0,-.155,0,m.L*.98,.034,.204,slate]);
  for(const k of sides)supports.push([k*m.L*.355,-.101,0,.054,.082,.115,teal],[k*m.L*.355,-.309,0,.106,.278,.105,navy]);
  bank(g,supports);rf.push({g,m,jacket});
 }
 for(const m of [...columns,linearizer])rfColumn(m);
 // Swap in a cutaway at the nearest active travelling-wave section. Only
 // one full pitch-level mesh is needed for 174 identical accelerating columns.
 const detail=group('S band · iris profile','feed',[0,0,0],null,body);
 for(const [j,R] of [[0,.047],[1,.042]]){
  const rows=series(86,(t,k)=>[(t-.5)*2.97,0,0,j?.004:.030,R,R,j?brass:k%2?copper:0xbb6330]);
  bank(detail,rows,j?cut:half);
 }
 for(const mod of modules){
  const {x,p,sled,id}=mod,g=at('RF · '+mod.name,p,x),rows=[],supply=[];
  const side=p===S?1:-1;
  rows.push([0,-.034,side*.98,.465,.26,.416,marine],[0,.262,side*.98,.151,.362,.146,navy],
    [0,.586,side*.98,.197,.268,.207,steel],[0,.788,side*.98,.235,.135,.239,navy]);
  for(let j=0;j<7;j++)rows.push([0,.151+j*.065,side*.98,.184,.027,.18,copper]);
  rows.push([0,.479,side*.828,.096,.092,.304,steel]);
  if(sled){
   for(const k of sides){
    supply.push([0,.48+k*.118,side*.736,.493,.12,.12,brass]);
    for(const j of sides)supply.push([j*.226,.48+k*.118,side*.736,.052,.139,.139,steel]);
    rows.push([.25,.48+k*.117,side*.736,.064,.071,.091,navy]);
   }
   rows.push([.25,.48,side*.736,.077,.252,.06,teal]);
   bank(g,supply,barrel);
  }
  const reach=mod.columns.at(-1).a+.061-x;
  rows.push([reach*.5,.485,side*.647,reach+.072,.069,.079,marine]);
  rows.push([.024,.487,side*.714,.154,.077,.195,brass]);
  for(const col of mod.columns){
   const q=col.a+.061-x;
   rows.push([q,.485,side*.325,.071,.067,.643,steel],[q,.276,0,.067,.419,.069,brass]);
   rows.push([q,.494,0,.088,.087,.084,navy]);
  }
  bank(g,rows);sources.push({g,mod});
 }
 const BendNames={LH:jade,BC1:blue,BC2:marine,BC3S:teal,BC3H:marine,DBA:jade,DL:indigo};
 function dipole(p,m){
  const g=at(m.name,p,m.s),top=[],under=[],n=Math.ceil(m.L/.145);
  const narrow=m.family==='LH',r=narrow?.041:m.family==='DBA'?.115:.137,h=narrow?.018:.043;
  for(let j=0;j<n;j++){
   const q=m.x+m.L*(j+.5)/n,[X,,Z]=p.at(q),[x0,,z0]=p.at(m.s),t=p.heading(m.s),a=p.heading(q)-t;
   const x=(X-x0)*cos(t)+(Z-z0)*sin(t),z=(Z-z0)*cos(t)-(X-x0)*sin(t);
   for(const k of sides){
    const rows=k>0?top:under;
    const tile=(y,d,b,w,c)=>rows.push([x-w*sin(a),k*y,z+w*cos(a),m.L/n*.995,d,b,c,0,-a]);
    tile(h+.057,.061,r*1.92,0,BendNames[m.family]);
    tile(h+.012,.026,r*1.3,0,steel);
    for(const l of sides){
     tile(h+.013,.025,r*.214,l*r*.778,copper);
     tile(h*.5,h+.001,r*.123,l*r*.933,navy);
    }
   }
  }
  const roof=bank(g,top);bank(g,under);
  bends.push({g,p,m,roof});
  plinth(g,m.L*.65,r*2,h+.121);
 }
 for(const p of legs)for(const m of p.bends)if(m.name!=='Lambertson')dipole(p,m);
 for(const [p,a,b]of [[L,9,19.8],[L,26.13,27.4],[L,33.73,56],[L,196.59,222],[L,249.19,257],[H0,257,276],[H0,303.19,329],[H0,713.01,780],[S,273.16,352],[S,365,456]])pipe(p,a,b,.012);
 for(const m of modules){
  for(let j=0;j<m.columns.length-1;j++)pipe(m.p,m.columns[j].b,m.columns[j+1].a,.012);
  const next=m.p.modules.find(n=>n.id===m.id&&n.j===m.j+1);
  if(next&&m.id!=='L1')pipe(m.p,m.end,next.a,.012);
 }
 const hU=at('LH · 10 × 50 mm',L,heater.centre);
 for(const k of sides){
  const g=group('LH · jaw','feed',[0,0,0],null,hU);
  const rows=[];
  for(let j=0;j<20;j++){
   const x=(j-9.5)*.025;
   rows.push([x,.023*k,0,.024,.021,.049,(j+k+1)%2?red:blue]);
   rows.push([x,.039*k,0,.023,.012,.034,steel]);
  }
  rows.push([0,.051*k,0,.52,.019,.061,navy]);
  bank(g,rows);roofs.push(g);
 }
 for(const p of [13.86,14.68])face(at('IR port',L,p),0,.016,.003,teal);
 function quad(p,x,w=.156,name='Q'){
  const g=at(name,p,x),rows=[];
  for(let j=0;j<4;j++){
   const a=j*PI/2+PI/4;
   const bar=(r,h,d,c)=>rows.push([0,r*w*cos(a),r*w*sin(a),w*1.59,h*w,d*w,c,a]);
   bar(.67,.232,1.17,navy);bar(.369,.413,.192,steel);bar(.435,.194,.422,j%2?teal:brass);
  }
  bank(g,rows);quadrupoles.push({p,g,x});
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
  bank(g,bars);stations.push({p,x,g});
 }
 for(const [p,xs]of [
  [L,[1.662,5.47,9.54,11.51,17.13,18.48,34.48,37.895,51.19,55.354,198.48,199.72,219.34,220.26,249.95,253.73]],
  [H0,[259.14,264.04,267.31,270.44,274.93,304.31,305.29,324.81,328.33,715.72,718.81,721.94,725.13,731.64,735.14,738.82,744.73,749.15,756.21,762.59,766.25,770.16,774.41,777.94]],
  [S,[277.49,280.1,282.58,290.65,297.1,305.1,310.13,316.65,325.52,333.17,336.06,340.43,345.91,348.91,350.51,366.59,368.78,389.42,397.4,407.6,416.81,421.66,429.23,436.22,442.23,447.85,451.41,453.86]]])
  for(const x of xs)quad(p,x,x===274.93?.105:.156);
 for(const m of modules)if(m.id.startsWith('L3')||m.id==='L4'||m.id==='L2'){
  if(m.j<m.N-1){quad(m.p,m.end+.431,.127);bpm(m.p,m.end+.81);}
 }
 for(const [p,xs]of [[L,[1.34,11.12,17.55,34.94,38.34,51.51,199.41,218.43,249.52,254.55]],
  [H0,[258.22,262.32,269.62,274.29,305.64,325.1,328.67,721.4,735.58,745.19,754.9,764.25,774.89,778.65]],
  [S,[279.71,292.14,303.67,335.65,346.76,368.35,389.9,400.11,424.36,439.52,452.63,454.65]]])for(const x of xs)bpm(p,x);
 for(const [p,x]of [[L,13.973],[L,14.592],[S,275],[S,284]]){
  const g=at('Trim · V',p,x);
  for(const k of sides)box(g,0,k*.037,0,.079,.029,.078,steel);
 }
 const jaws=[];
 for(const [p,x,pair]of [[L,bc1.centre,true],[L,bc2.centre,false],[H0,bcH.centre,false],[S,bcS.centre,false],
  [S,280.62,true],[S,303.52,true],[S,312.2,true],[S,336.8,true],[H0,720.34,true],[H0,725.94,true]]){
  const g=at('Aperture · '+x.toFixed(1),p,x);
  for(const k of sides){
   if(pair){
    const j=box(g,0,0,k*.024,.059,.035,.04,copper);
    rod(g,0,0,k*.067,.008,.047,steel,'z');
    box(g,0,0,k*.098,.041,.051,.035,marine);
    if(x===bc1.centre)jaws.push(j);
   }else box(g,0,.035*k,0,.071,.026,.078,steel);
  }
  bpm(p,x-.333,.028,'X-BPM');
 }
 for(const [p,x,name]of deflectors){
  const g=at(name,p,x);
  disk(g,0,1.016,.067,half,marine);
  bank(g,series(28,(t,j)=>[(t-.5)*.988,0,0,.032,.055,.055,j%2?steel:copper]),cut);
  for(const k of sides)box(g,k*.41,k*.083,0,.071,.077,.062,teal);
 }
 for(const [p,x,name,side]of analysers){
  const g=at(name,p,x);
  for(const k of sides){
   box(g,0,k*.088,side*.063,.516,.078,.277,marine);
   box(g,0,k*.038,side*.071,.403,.022,.209,copper);
  }
  const ray=series(32,t=>[t*.893,0,side*(.14*t+.427*t*t)]);
  const branch=kit.pipe(ray,.013,silver,g);Object.assign(branch.material,glass(.26));
  const stop=group('BAS · e⁻ stop','feed',ray.at(-1),[1,0,side*.94],g);
  rod(stop,0,0,0,.121,.285,navy,'z');rod(stop,0,0,-.148,.115,.017,copper,'z');
  const scr=box(g,.605,.085,side*.284,.008,.039,.044,jade);
  scr.rotation.y=side*.392;rod(g,.605,.153,side*.284,.007,.104,steel);
  screens.push(scr);
 }
 const kick=at('Vertical switch',H0,257.39),kicker=[];
 for(const k of sides){
  kicker.push([0,0,k*.029,.71,.04,.006,copper],[0,0,k*.047,.721,.107,.019,marine]);
  for(let j=0;j<18;j++)kicker.push([(j-8.5)*.04,k*.041,0,.036,.018,.078,j%2?slate:navy]);
 }
 bank(kick,kicker);
 const sep=at('Pulsed selection · septum',H0,272.5);
 box(sep,0,.0045,.016,1,.00195,.078,brass);
 for(const k of sides){
  box(sep,0,.0045,k*.045+.014,.995,.041,.013,navy);
  box(sep,0,.0045+k*.021,.013,.993,.014,.077,steel);
  box(sep,0,.0045+k*.012,.013,.989,.0035,.062,marine);
 }
 const streams=[],traces=[];
 const particles=(n,c,a=.92,o=14)=>{const q=channel(active,c,n,a,o);streams.push(q);return q;};
 const draw=(pts,c,a=.78)=>{const q=trace(active,pts,c,a);traces.push(q);return q;};
 const head=particles(270,0x008a83),core=particles(320,0x136eca,.94,16),tail=particles(265,0xde7213),
  pos=particles(496,0xffb91f),neg=particles(496,0x8546bd),laser=particles(576,0xdb3d57),
  drift=particles(522,0x1779c9,.36),ring=particles(330,0x25b8bb),tip=particles(4,0xf3a500,.96,17),test=particles(256,0xc43656);
 const impact=particles(100,0xe83924,.99,17);
 const filament=(p,a,b,color,n)=>draw(line(a,b,n,p.at),color);
 const softGuide=filament(S,257,345,jade,563),mainGuide=filament(H0,257,287,marine,134);
 const heaterGuide=filament(L,12,16.54,teal,175),dogGuide=filament(H0,726,745,indigo,137);
 const bcGuides=compressors.map((m,i)=>filament([L,L,S,H0][i],m.start,m.end,marine,174));
 const laserGuide=draw(uvRay,indigo,.46),heaterLaser=draw(irRay,red,.67);
 const size=(D,q=.0029,max=.016)=>clamp(D*q,.000045,max);
 const traceBunch=(s)=>{
  const {p,x,dt,distance:D,bc,i,u}=s;
  const short=(i>=32&&i<=34)||(i>=46&&i<=47);
  const activeBC=x>bc.start-1&&x<bc.end+.5;
  const width=size(D,.00244,short?.00089:.107),q=activeBC?dt/bc.inFs:1;
  const spread=activeBC?Math.min(D*.19,.087)*q:short?width*4:Math.min(D*.016,.058);
  const A=[],B=[],C=[],blocked=[];
  const remove=(PAL.initialCharge-s.charge)/2;
  const pinch=bc===bc1?1-ease(Math.abs(x-bc1.centre),.055,.39):0;
  const aperture=lerp(width,Math.min(width,.00032),pinch),release=1-ease(x,0,.076);
  for(const {v,mm,index:j} of slices){
   if(j<remove||j>=PAL.initialCharge-remove){
    if(pinch>.45)blocked.push(L.local(bc1.centre-.004+.007*frac(j*.37),Math.sign(mm)*.004,.0044*sin(j*2.39)));
    continue;
   }
   const a=j*2.399963,r=lerp(aperture*1.08,.00436,release)*sqrt(frac((j+.5)*.718));
   const z=activeBC?lerp(-s.D*v*.004,mm*.001,pinch):0;
   const span=spread*lerp(.41,.267,pinch),dx=lerp(-v*span,0,release);
   const pt=p.local(clamp(x+dx,p.start,p.end),r*cos(a)*(1-.91*pinch)+z,r*sin(a));
   (v<-.32?A:v>.32?C:B).push(pt);
  }
  if(blocked.length)pulse(impact,blocked,.00046*pinch);
  pulse(head,A,aperture);pulse(core,B,aperture);pulse(tail,C,aperture);
  pulse(tip,[s.point],aperture*1.46);
  if(!(short||activeBC))pulse(drift,line(Math.max(p.start,x-Math.min(.43*D,13)),x,165,p.at),width*.825);
 };
 function light(s){
  const {ray,distance:D,f,i}=s;
  laserGuide.visible=true;heaterLaser.visible=i<=1;
  const pts=[[],[]],n=196;
  for(let k=0;k<n;k++){
   const q=Math.max(0,ray-k*.341/n),a=k*2.39996;
   const r=clamp(D*.004,.00007,.003)*sqrt(k/n);
   pts[+(q>=2)].push(add(rayAt(uvRay,q),[0,r*cos(a),r*sin(a)]));
  }
  pulse(laser,pts[0],size(D,.0026,.002));if(!s.emission||s.emission<1)pulse(neg,pts[1],size(D,.0026,.002)*(1-.88*s.emission));
  if(i===1)pulse(pos,line(0,s.t,92,t=>rayAt(irRay,t)),.00121);
  if(i===3){
   const electrons=slices.slice(0,Math.floor(PAL.initialCharge*s.emission)).map(({index:j})=>{
    const a=2.399963*j,r=.00436*sqrt(frac((j+.5)*.718));
    return [.000012,r*sin(a),r*cos(a)];
   });
   pulse(core,electrons,.000193);
  }
 }
 function microwave(s){
  const {x,p,distance:D,i,f}=s;
  const a=[],b=[];
  if(i===22||i===23){
   const reflect=i===23?1:.5*s.t;
   for(let j=0;j<96;j++){
    const v=TAU*((j/96+f*2)%1);
    for(const k of sides)a.push([54.98+.177*cos(v),.48+k*.118+.049*sin(v),-.736+.035*sin(2*v)]);
    const q=4*(j/96+f*1.8)%1;
    for(let k=0;k<4;k++)if(k===0||i===23)b.push([56.061+3.33*k,.48,q*.647-.647]);
   }
   pulse(pos,a,.00326);pulse(neg,b,.00246+reflect*.00213);
   if(i===22)pulse(tip,[s.focus],.0082);
   return;
  }
  const lo=Math.max(x-.37*D,0),hi=x+.29*D;
  const cells=i===16||i===17?[linearizer]:i===4?[{a:0,b:.079}]:p.columns;
  const pitch=(i===16||i===17)?.02624:.104969;
  for(const c of cells){
   const u=Math.max(lo,c.a),v=Math.min(hi,c.b);if(v<=u)continue;
   const N=Math.min(198,Math.ceil((v-u)/pitch*24));
   for(let j=0;j<N;j++){
    const z=lerp(u,v,j/N),F=cos(TAU*(z-x)/pitch+(c.phase||0)*rad);
    for(const k of sides)(F>=0?a:b).push(p.local(z,.003*k,k*(.012+.014*Math.abs(F))));
   }
  }
  const trim=arr=>arr.length<=482?arr:Array.from({length:482},(_,j)=>arr[Math.floor(arr.length*j/482)]);
  pulse(pos,trim(a),size(D,.00272,.00424));pulse(neg,trim(b),size(D,.00272,.00424));
 }
 function highlight(s){
  const {i,p,x,t,f,q,distance:D}=s,points=[],second=[];
  if([5,6,44,61].includes(i)){
   const u=i===5?.421:i===6?1.34:i===44?454.65:778.65;
   for(let j=0;j<188;j++){
    const a=TAU*frac(2*f+j/188),r=i===5?.087:.024;
    points.push(p.local(u+.039*sin(a*9),r*cos(a),r*sin(a)));
   }
   pulse(ring,points,size(D,.0031,.00226));
  }
  if(i>=10&&i<=13){
   heaterGuide.visible=true;heaterLaser.visible=true;
   for(let j=0;j<188;j++){
    const z=13.86+.82*frac(2*f+j/188),a=TAU*(z-14.02)/.05;
    points.push([z,.0037*sin(a*2),heater.peak]);
    if(z>=14.02&&z<=14.52)second.push([z,0,heater.peak+.0064*sin(a)]);
   }
   pulse(laser,points,.00074);pulse(ring,second,.000692);
  }
  if([18,19,20,26,27,28,39,40,41,49,50,51].includes(i)){
   const m=s.bc;
   bcGuides[compressors.indexOf(m)].visible=true;
   const max=m===bc1?m.centre:m.end;
   if(x<=max+.12){
    for(const k of sides)for(let j=0;j<125;j++){
     const u=clamp(x+D*(.23-j/238),m.start,max),d=-k*m.peak*.016*dispersion(u,m);
     (k<0?points:second).push(p.local(u,d,0));
    }
    pulse(test,points,size(D,.00252,.00128));pulse(pos,second,size(D,.00252,.00128));
   }
  }
  if(i===9||i===21||i===42||i===52){
   const a=analysers[i===9?0:i===21?1:i===42?2:3];
   for(let j=0;j<84;j++)for(const k of sides){
    const q=frac(f*1.33+j/84);points.push(p.local(a[1]+.416*(q-.5),k*.053,.039));
   }
   pulse(ring,points,size(D,.00228,.0032));
  }
  if(i===30||i===31||i>=32&&i<=37||i===46||i===47){
   softGuide.visible=true;mainGuide.visible=true;
   if(i>=32&&i<=34||i===46||i===47){
    for(let j=0;j<100;j++){
     const u=frac(j/100+f),v=257+(x-257)*u;
     points.push((i>=46?H0:S).at(v));

    }
    pulse(drift,points,size(D,.00249,.00109));
   }
   if(i===31||i===32){
    for(let j=0;j<132;j++){
     const u=frac(j/132+f),v=257.06+.65*frac(j*.618);
     second.push([v,.006,.043*(u-.5)]);
    }
    pulse(pos,second,size(D,.00202,.0016));
   }
  }
  if(i>=57&&i<=59){
   dogGuide.visible=true;
   for(let j=0;j<178;j++)for(const k of sides){
    const q=728+15.34*j/177;
    (k>0?points:second).push(H0.local(q,k*.00188*sin(PI*j/177)));
   }
   pulse(ring,points,size(D,.00211,.0012));pulse(pos,second,size(D,.00211,.0012));
  }
 }
 const expose=beamWindow(T,body,[...jaws,detail]);
 function update(id,f,s){
  active.visible=!!s;detail.visible=false;
  for(const c of streams){c.visible=false;c.count=0;}
  for(const c of traces)c.visible=false;
  for(const {m,jacket}of rf){
   jacket.visible=true;
   if(s&&m!==linearizer&&s.p===m.p&&s.distance<4.85&&Math.abs(s.x-m.s)<1.637){
    detail.visible=true;detail.position.fromArray(m.p.at(m.s));jacket.visible=false;
   }
  }
  for(const {m,p,roof}of bends)roof.visible=!(s&&s.p===p&&s.distance<6.1&&Math.abs(s.x-m.s)<Math.max(1.3,s.distance*.67));
  roofs[1].visible=!(s&&s.i>=10&&s.i<=13);
  for(const [j,o]of jaws.entries())o.position.z=sides[j]*(.02+(s?.bc===bc1?s.jaw:4)*.001);
  expose(s);
  if(!s)return;
  if(s.i<=3){light(s);return;}
  traceBunch(s);
  if([4,7,8,14,15,16,17,22,23,24,25,29,38,48,53,54,55,56].includes(s.i))microwave(s);
  highlight(s);
 }
 const tags=['Ti:sapphire','253 nm','UV','Cu','6 MeV',['Solenoid','螺线管'],'250 pC','2π / 3','138 MeV','BAS0',
  'LH','760 nm','10 × 50 mm',['Phase mixing','相位混合'],'L1','−11.6°','11.424 GHz','−20 MeV',
  'BC1 · 4.97°',['Collimation','准直'],'BC1','DF1 · BAS1','SLED',['RF pulse','射频脉冲'],'L2 · 5','2.50 GeV',
  'BC2 · 3°','R₅₆','100 fs','L3A','60 Hz','30 + 30 Hz',['SX · Kick','SX · 快踢'],'9 mm',['Septum','隔板'],
  'DBA 1',['Collimation','准直'],'DBA 2','L3S','BC3S','R₅₆','27 fs','DF2S · BAS3S',['Matching','匹配'],'BPM · S','SX1',
  'HX · 16.67 ms',['HX · Through','HX · 直行'],'L3B','BC3H','R₅₆','18 fs','DF2H · BAS3H','L4 · 1',
  'L4 · 9','L4 · 18','8.23 GeV','0.5°','BPM','DL','EMU','BPM · H','HX1'];
 for(const [j,id]of allFeedStages.entries()){
  const a=tags[j],s=feedState(id,1),tag=Array.isArray(a)?a:[a,a];
  mark(...tag,add(s.focus,s.p.axis(s.x,[0,s.distance*.151,s.direction[1]>.78?s.distance*.103:0])),id,id);
 }
 update('',0,null);
 return {body,active,update,channels:streams,lines:traces,impact,head,core,tail,quadrupoles,bends,stations,rf,sources,screens,roofs,jaws,detail};
}
