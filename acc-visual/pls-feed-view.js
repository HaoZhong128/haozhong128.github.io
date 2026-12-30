import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,slice,timeGate,lens,dispersion,response,offAxis,verticalRay,climbDisp,hLimit,limit,PLS} from './pls-feed.js';
import {feedLine as L,feedTR as B,layout,modules,columns,gun,slits,btQ,btBPM,otr,mag} from './pls-feed-orbit.js';
import {clamp,lerp,unit,add,mul,mix,ease,TAU,rad} from './pls-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('PLS-II · injector',null),active=group('PLS-II · injector motion',null);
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

 // Thermionic triode. Separate heater, ceramic sleeves, grid and accelerating gap.
 const gunHead=at('Y-845 · cathode',L,0);
 rod(gunHead,-.001,0,0,.0058,.002,copper,'x');
 for(let k=0;k<7;k++)rod(gunHead,-.005-k*.0046,0,0,k%2?.013:.0118,.00451,k%2?ceramic:steel,'x');
 face(gunHead,0,.0064,.00042,brass);
 kit.pipe(series(98,t=>[-.00237,.004*t*sin(TAU*4*t),.004*t*cos(TAU*4*t)]),.00032,copper,gunHead);
 const grid=at('250 ps · grid',L,gun.grid),gridset=[];
 for(let j=0;j<6;j++)for(const k of sides){
  const h=(j+.5)*.001*k,w=2*sqrt(.0064**2-h*h);
  gridset.push([0,h,0,.000043,.000051,w,steel],[0,0,h,.000044,w,.000049,steel]);
 }
 bank(grid,gridset);face(grid,0,.0065,.00043,slate);
 for(let j=0;j<4;j++)face(grid,.011*j+.009,.013+.0024*j,.0012,ceramic);
 const g0=at('80 kV',L,gun.gap);
 for(let j=0;j<4;j++)disk(g0,.004*j,j===3?.009:.003,.009+.004*j,j===2?thin:whole,j===2?marine:copper);
 cover(g0,.024,.086);
 function coil(s,d,r){
  const m=at('Axial lens',L,s);
  for(const [t,j]of series(17,(u,k)=>[(u-.5)*d,k]))disk(m,t,d/18,j===0||j===16?r:r*.915,half,j===0||j===16?marine:brass);
  bank(m,[[0,-r,0,d,.31*r,2*r,navy],[0,-1.7*r,0,.66*d,1.16*r,r*.66,steel]]);
 }
 coil(gun.sol,.155,.101);coil(.521,.078,.053);coil(.815,.133,.093);coil(1.315,.197,.092);
 const toroid=(p,x,id)=>{
  const m=at(id,p,x);
  disk(m,0,.027,.037,whole,navy);face(m,0,.03,.006,copper);
  for(const k of sides)disk(m,k*.021,.009,.033,thin,silver);
  box(m,0,.041,0,.038,.029,.04,marine);rod(m,0,.063,0,.006,.023,brass,'y');
  stations.push({p,g:m,x});
 };
 toroid(L,gun.fct,'FCT 1');toroid(L,gun.fct2,'FCT 2');
 const pb=at('Re-entrant · PB',L,gun.pb);
 const lip=wallShape(.29,1,PI);
 for(const j of sides){
  disk(pb,j*.027,.009,.061,cut,copper);disk(pb,j*.016,.022,.019,lip,brass);
 }
 disk(pb,0,.051,.061,half,copper);
 box(pb,0,.065,-.029,.039,.084,.025,marine);box(pb,0,.112,-.068,.044,.026,.096,steel);
 const bunch=at('Travelling wave · 4 cells',L,gun.travel);
 for(const [j,x]of gun.cells.entries()){
  const d=[.0175,.0204,.0231,.0263][j];
  disk(bunch,x-gun.travel,d-.0015,.043,half,j%2?brass:copper);
  disk(bunch,x-gun.travel-d*.5,.002,.042,lip,brass);
 }
 for(const x of [gun.travel,gun.end])face(bunch,x-gun.travel,.046,.002,slate);
 pipe(L,.067,1.854,.009);
 const spare=group('3.048 m cutaway','feed',[0,0,0],null,body);
 const layer=series(84,(t,j)=>[.072+j*.034987,0,0,.0336,.045,.045,j%2?0xbd6326:copper]);
 bank(spare,layer,half);bank(spare,layer.map(([x])=>[x+.016,0,0,.002,.042,.042,brass]),lip);
 const cavitySkin=wallShape(.88,1,PI*1.97,16);
 const testStand=at('Quad scan · screen retracted',L,9.68);
 box(testStand,0,.138,-.067,.047,.13,.066,marine);
 rod(testStand,0,.11,0,.006,.099,silver,'y');
 box(testStand,0,.063,0,.003,.042,.042,copper);
 box(testStand,-.06,.016,-.093,.079,.068,.058,teal);
 quad(L,8.66,.152,'Q · pre-injector');bpm(L,9.16);
 for(const [idx,m]of modules.entries()){
  const core=at(m.name,L,m.a),d=m.b-m.a;
  const arms=[],pins=[];
  const rows=[[d/2,-.168,0,d,.039,.27,slate],[d/2,-.28,-.062,d,.197,.059,marine],
   [d/2,.242,-.19,d,.074,.041,brass],[d/2,.30,-.29,d,.026,.025,teal]];
  for(const col of m.columns){
   const j=col.k,h=col.a-m.a,n=col.L;
   for(const z of [0,n]){
    arms.push([h+z,0,0,.044,.068,.068,steel]);pins.push([h+z+.038*(z?-1:1),0,0,.018,.058,.058,brass]);
   }
   for(let k=0;k<18;k++)pins.push([h+.105+k*.167,0,0,.007,.049,.049,k%3?brass:steel]);
   for(const k of sides){
    rows.push([h+1.524+k*.949,-.098,0,.077,.132,.142,navy],
     [h+1.524+k*.949,-.538,0,.078,.655,.104,steel],[h+1.524+k*.949,-.86,0,.172,.046,.365,navy]);
   }
   // Feed down from the common distribution guide into each column.
   rows.push([h+.185,.244,-.097,.074,.076,.235,brass],[h+.185,.145,0,.073,.198,.067,brass],
    [h+.185,.081,0,.128,.058,.087,marine],[h+n-.159,.099,-.051,.068,.14,.049,steel],
    [h+n-.159,.174,-.051,.121,.047,.081,teal]);
   const skin=bank(core,[[h+n/2,0,0,n-.052,.046,.046,copper]],cavitySkin);
   rf.push({col,skin,core});
  }
  bank(core,rows);bank(core,arms,barrel);bank(core,pins,band);
  if(idx>=1){quad(L,m.b+.39,.147,'Q · '+m.name);bpm(L,m.b+.764,.032);}
  pipe(L,m.b+.018,idx===16?L.C:modules[idx+1].a-.018,.014);
  const gallery=at(m.name+' · klystron',L,m.driver),rr=[
   [0,.196,-.93,.725,.037,.679,slate],[0,-.107,-.946,.587,.558,.566,marine],
   [0,.76,-.759,.097,.102,.405,brass],[.589,.76,-.53,1.234,.101,.112,copper],
   [1.18,.54,-.53,.08,.427,.107,brass],[1.18,.33,-.39,.088,.069,.419,brass],
   [1.18,.293,-.192,.081,.127,.066,copper],[0,-.17,-.658,.497,.263,.019,navy]
  ];
  for(let j=0;j<8;j++){
   const h=.267+.068*j;
   rod(gallery,0,h,-.92,j%2?.144:.138,.06,j%2?steel:marine,'y');
   rr.push([-.21+.057*j,-.16,-.645,.018,.212,.014,j<4?teal:silver]);
  }
  rod(gallery,0,.925,-.92,.118,.312,slate,'y');
  box(gallery,0,1.064,-.92,.317,.073,.31,navy);
  if(idx){
   const chambers=[];
   for(const j of sides){
    rr.push([1.18+j*.137,.772,-.53,.254,.085,.122,brass]);
    const cx=1.18+j*.202;
    const tube=rod(gallery,cx,.983,-.53,.147,.373,marine,'y',glass(.40));
    const tuning=rod(gallery,cx,1.202,-.53,.052,.138,brass,'y');
    rod(gallery,cx,1.267,-.53,.074,.031,steel,'y');
    rod(gallery,cx,.817,-.53,.153,.035,copper,'y');
    for(let k=0;k<3;k++)rod(gallery,cx,.876+k*.12,-.53,.151,.006,steel,'y');
    chambers.push({tube,tuning});
   }
   sources.push({m,chambers});
  }
  bank(gallery,rr);
 }
 // The horizontal dogleg, three vertical lifts and a split-field Lambertson.
 pipe(B,0,84.52,.014);
 for(const [i,x]of btQ.entries())quad(B,x,.166,'QD'+String(i+1).padStart(2,'0'));
 for(const [i,x]of btBPM.entries())bpm(B,x,.035,'BPM T'+String(i+1).padStart(2,'0'));
 toroid(B,2.64,'ICT1');toroid(B,6.28,'BCM · BTL1');
 for(const m of B.bends.slice(0,-1)){
  const g=at(m.name,B,m.s),V=m.plane==='V',items=[],open=[];
  const rr=(k,d,h,w,c)=>V?[0,0,d*k,m.L,h,w,c]:[0,d*k,0,m.L,w,h,c];
  
  for(const k of sides){
   const pole=k===1?open:items;
   pole.push(rr(k,.095,.269,.121,steel),rr(k,.174,.478,.091,V?marine:teal),
    rr(k,.118,.382,.081,brass),rr(k,.055,.256,.025,slate));
  }
  items.push(V?[0,-.215,0,m.L,.085,.437,marine]:[0,0,-.217,m.L,.437,.085,teal]);
  bank(g,items);bends.push({g,m,roof:bank(g,open)});
  plinth(g,m.L*.91,.442,.305);
 }
 const junction=B.bends[0];
 const waste=at('BAS3 · inactive port',B,junction.a);
 const port=kit.pipe([[.02,0,0],[3.4,0,0]],.021,silver,waste);Object.assign(port.material,glass(.29));
 for(const x of [1.573,1.759,1.881])disk(waste,x,.093,.052,barrel,steel);
 box(waste,3.46,0,0,.28,.278,.255,slate);box(waste,3.66,0,0,.166,.349,.378,marine);
 const jaws=[];
 for(const [i,x]of slits.entries()){
  const g=at(i?'Vertical slit '+i:'Energy slit',B,x),vertical=i>0;
  disk(g,0,.084,.049,half,steel);
  for(const k of sides){
   const a=vertical?0:k*.046,b=vertical?k*.046:0;
   const block=box(g,0,b,a,.014,vertical?.039:.036,vertical?.036:.039,copper);
   box(g,0,b*1.77,a*1.77,.051,.05,.051,slate);
   rod(g,0,b*1.28,a*1.28,.013,.06,steel,vertical?'y':'z');
   jaws.push({g,i,k,block,vertical});
  }
 }
 const monitor=at('BTOTR1 · polyimide',B,otr);
 const foil=box(monitor,0,0,0,.00036,.032,.035,silver,glass(.44));foil.rotation.z=-PI/4;
 for(const k of sides)box(monitor,0,0,k*.018,.001,.041,.001,slate).rotation.z=-PI/4;
 rod(monitor,0,.061,0,.018,.009,cyan,'y',glass(.52));
 box(monitor,0,.101,0,.053,.044,.051,marine);rod(monitor,0,.082,0,.014,.019,navy);
 for(const [j,x]of [8.81,13.48,18.31].entries()){
  const g=at(j?'Paired beam stops':'Fast gate valve',B,x);
  for(const k of sides){
   disk(g,k*.048,.035,.089,thin,j?marine:teal);
   box(g,k*.048,.109,0,.042,.102,.102,brass);
   rod(g,k*.048,.187,0,.021,.089,silver);
   box(g,k*.048,.231,0,.059,.031,.064,navy);
  }
 }
 const collimator=at('900 mm · collimator',B,16.07);
 disk(collimator,0,.9,.135,half,copper);disk(collimator,0,.896,.084,cut,steel);
 for(const k of sides)face(collimator,k*.46,.137,.009,slate);
 for(const x of [16.99,17.38,24.96,33.14,41.94,46.78,59.91,67.08,77.5]){
  const h=at('Orbit corrector',B,x);
  for(const k of sides){
   box(h,0,k*.076,0,.191,.062,.176,teal);
   box(h,0,k*.054,0,.163,.029,.14,brass);
  }
 }
 // The injection field points in -z to turn the electrons down to the horizontal.
 // The channel on the opposite side of the blade remains open for the ring.
 const knife=at('Lambertson · 8.234°',B,86);
 const iron=[],polerows=[],blades=[];
 const z0=layout.offset;
 for(let j=0;j<42;j++){
  const s=B.C-layout.septum+layout.septum*(j+.5)/42,q=B.at(s),x=q[0],y=q[1];
  iron.push([x,y,-.0495-z0,.0337,.161,.025,marine],[x,y,-.076-z0,.0337,.157,.03,navy],
   [x,y-.049,-.029-z0,.03367,.023,.015,copper],[x,y-.083,-.017-z0,.0337,.034,.107,slate]);
  // The central wall is kept straight in z, with a vertical taper at the entry.
  blades.push([x,y,layout.wall-z0,.03336,.086,.0023,brass]);
  polerows.push([x,y+.062,-.048-z0,.03385,.039,.048,marine],[x,y+.041,-.049-z0,.03381,.013,.052,copper]);
 }
 bank(knife,iron);bank(knife,blades);const topPole=bank(knife,polerows);
 const passage=kit.pipe([[-1.49,0,-z0],[.09,0,-z0]],.016,silver,knife);Object.assign(passage.material,glass(.102));
 const lower=kit.pipe(line(84.60,86,39,s=>B.at(s)),.0069,steel,body);Object.assign(lower.material,glass(.14));

 const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const blueHead=particles(540,0x0976e4,.97,18),tail=particles(320,0xfb8019,.95),
  head=particles(320,0x00846b,.93),excite=particles(535,0xf9a32f),field=particles(552,indigo),
  halo=particles(320,0x009bc8,.73),white=particles(248,0x008681,.93,20),trail=particles(229,blue,.56),
  reject=particles(312,0xd33549,.85);
 const ref=path([[-1.96,0,0],[.6,0,0]],slate),bump=path([[-1.62,0,layout.bump],[.59,0,layout.bump]],teal);
 const incline=path(line(38,86,241,x=>B.at(x)),blue,.58);
 const transfer=path(line(0,11.75,142,x=>B.at(x)),blue,.63);
 const dumpRef=path([waste.localToWorld(vec([0,0,0])).toArray(),waste.localToWorld(vec([3.36,0,0])).toArray()],slate,.74);
 const radius=(s,d=.00252,min=.000055,max=.018)=>clamp(s.distance*d,min,max);
 const circle=(p,x,r,t,n=128)=>series(n,u=>p.local(x+.011*cos(6*TAU*(u+t)),r*cos(TAU*u),r*sin(TAU*u)));
 function source(s){
  const {x,t,f,i,elapsed}=s,a=[],b=[],c=[];
  if(i<3){
   for(let j=0;j<173;j++){
    const u=j/173,r=.00486*sqrt(u),v=j*2.399963,z=r*cos(v),y=r*sin(v);
    const h=frac(1.8*f+u);
    c.push(L.local(-.000087,z,y));
    if(i===0&&u>t)continue;
    const pass=i!==1||frac(.77*j)<timeGate(elapsed);
    const end=i===0?.0023*t:i===1?pass?.011:.0021:x;
    a.push(L.local(lerp(i===2?.0023:0,end,h),z*(1-.28*h),y*(1-.28*h)));
   }
   pulse(excite,c,.000182);pulse(blueHead,a,radius(s,.0032,.000047,.00036));
   if(i===2)for(const k of sides)for(let j=0;j<65;j++)b.push(L.local(.049-.043*frac(j/65+1.3*f),k*.009,0));
   pulse(field,b,.000268);
   return;
  }
  if(i===3){
   for(let j=0;j<145;j++){
    const u=frac(j/145+f*1.38),v=u*TAU*1.85,r=.005*lens(u),s=lerp(.065,.398,u);
    a.push(L.local(s,r*sin(v),r*cos(v)));b.push(L.local(s,-r*sin(v),-r*cos(v)));
   }
   pulse(head,a,.00083);pulse(tail,b,.00083);pulse(blueHead,[L.at(x)],.00192);
   pulse(field,circle(L,.24,.053,f),.00123);return;
  }
  for(let j=0;j<255;j++){
   const u=j/254,tau=250*(u-.5),z=x-.000299792458*slice(tau,x)*s.beta;
   const r=.00353*sqrt(frac(j*.437)),v=j*2.4;
   (u<1/3?a:u<2/3?b:c).push(L.local(z,r*cos(v),r*sin(v)));
  }
  const size=radius(s,.00237,.0001,.00123);
  pulse(head,a,size);pulse(blueHead,b,size);pulse(tail,c,size);
  if(i===4||i===8){
   const x1=i===4?gun.fct:gun.fct2;
   pulse(field,circle(L,x1,.028,t),radius(s,.00227));return;
  }
  const pos=[],neg=[];
  for(const u of i===7?gun.cells:[gun.pb]){
   const sign=cos(TAU*((x-u)/.0745+1.2*f));
   for(let j=0;j<55;j++)for(const k of sides){
    const q=frac(j/55+1.48*f);
    (sign>0?pos:neg).push(L.local(u+.014*(q-.5),k*(.009+.013*Math.abs(sign)),.0045*cos(q*TAU)));
   }
  }
  pulse(excite,pos,size);pulse(field,neg,size);
 }
 function pilot(s){
  const {p,x,distance:D,i}=s,w=radius(s,.00261,.000048,i>=46?.00085:.067);
  const q=series(103,(v,j)=>p.local(x+w*2.67*sin(31*v),1.36*w*sqrt(v)*cos(j*2.4),1.36*w*sqrt(v)*sin(j*2.4)));
  pulse(blueHead,q,w);pulse(trail,line(Math.max(0,x-D*.45),x,154,p.at),w*.83);
 }
 function gallery(s){
  const {i,t,f,rf}=s,a=[],b=[],c=[],d=[];
  const station=modules[1],k=station.driver,m=station.pair;
  if(i===14){
   for(let j=0;j<181;j++){
    const u=frac(j/181+1.57*f),along=u+.0139*u*sin(TAU*8*u);
    a.push(L.local(k,-.92+.011*cos(j*2.4),.205+.677*along));
    b.push(L.local(k+u*1.18,-.53,.76+.021*cos(12*TAU*u)));
   }
   pulse(blueHead,a,.00693);pulse(excite,b,.00597);
   if(s.q<.86)pulse(head,series(41,(v,n)=>L.local(9.68+.008*(v-.5),.0022*sin(n*2.4),.0021*cos(n*2.4))),.00154);
   return;
  }
  const energy=i===17?1:Math.min(1,Math.abs(rf.stored)/1.259);
  const direction=rf.drive>0?1:-1;
  for(let j=0;j<128;j++){
   const u=frac(j/128+1.2*f),v=TAU*u;
   for(const k of sides){
    const off=i===17?response(0,k*1.13*(1-t)):energy;
    const phi=v+TAU*(k*f+1.3*off);
    a.push(L.local(m+.202*k+.096*off*cos(phi),-.53+.096*off*sin(phi),.872+.221*frac(7*u)));
    b.push(L.local(m+.202*k,-.53+.058*cos(v),.82+.273*off*(.5+.5*cos(v+2*TAU*f))));
   }
   c.push(L.local(m-1.18*(1-u),-.53,.760+direction*.034*cos(TAU*(5*u-3*f))));
   if(i===16||i===18){
    const p=frac(2*f+u);
    const q=i===18?ease(p,.39,.81):0;
    const h=i===18?.751-.421*ease(p,0,.21)-.088*ease(p,.29,.39)-.188*ease(p,.9,1):.751-.409*p;
    const z=i===18?-.53+.34*ease(p,.21,.29)+.19*ease(p,.81,.9):-.53;
    d.push(L.local(lerp(m,station.a+.185,q),z+.009*cos(TAU*j/12),h));
   }
  }
  pulse(excite,a,radius(s,.00482));pulse(field,b,radius(s,.00355));pulse(halo,c,radius(s,.00455));
  pulse(white,d,radius(s,.00391)*Math.abs(rf.output));
 }
 function main(s){
  const {x,i,f,t,distance:D,k}=s,a=[],b=[],c=[];
  if(i>=14&&i<=18){gallery(s);return;}
  pilot(s);
  if(i===12||i===13||i===21){
   const m=i===21?modules[3].b+.39:8.66;
   const width=i===21?.008:.0054;
   for(let j=0;j<141;j++){
    const u=frac(j/141+f*1.28),v=lerp(-.4,1.02,u);
    const z=v<0?1:Math.hypot(1-1.8*k*v,.45*v);
    for(const q of sides){
     a.push(L.local(m+v,z*q*width,0));b.push(L.local(m+v,0,q*width*(1+.7*k*Math.max(0,v))));
    }
   }
   pulse(head,a,radius(s,.00244,.00028,.00176));pulse(field,b,radius(s,.00244,.00028,.00176));return;
  }
  if(i>=19&&i<=25){
   const h=i===20?modules[3]:i===23?modules[9]:modules.find(q=>q.a<=x&&q.b>=x);
   if(h){
    for(const col of h.columns)for(let j=0;j<60;j++){
     const u=frac(j/60+f*2.26);
     const v=col.a+.185;
     c.push(L.local(v,-.191+.191*ease(u,.45,.71),lerp(.242,.054,ease(u,.61,.99))));
    }
    pulse(white,c,radius(s,.00223,.0004,.016));
   }
  }
  if(i===26){pulse(field,circle(L,169.212,.028,t),.00162);return;}
  const d=Math.min(.87,D*.314);
  for(let j=0;j<200;j++){
   const v=lerp(x-d,x+d,j/199),am=cos(TAU*(v-x)/.10497);
   for(const k of sides)(am>0?a:b).push(L.local(v,k*(.009+.022*Math.abs(am)),0));
  }
  pulse(excite,a,radius(s,.00252,.00015,.0044));pulse(field,b,radius(s,.00252,.00015,.0044));
 }
 function horizontal(s){
  const {i,t,f,x,distance:D}=s;
  const a=[],b=[],c=[],d=[];
  if(i===27){pulse(excite,circle(B,2.64,.029,t),.00104);return;}
  if(i===28||i===35){transfer.visible=true;dumpRef.visible=i===28;}
  const lo=i===33?7.38:Math.max(3,x-D*.55),hi=i===33?8.12:x+D*.55;
  for(let j=0;j<92;j++){
   const u=frac(j/92+1.56*f),z=lerp(lo,hi,u);
   for(const k of sides){
    const q=k*(i<33?2.97:i===33?2.02:1.35);
    if(z>=slits[0]&&Math.abs(q)>hLimit)continue;
    (k<0?a:b).push(B.local(z,offAxis(z,q)));
   }
  }
  if(i===29||i===30){
   const offset=s.err*10*dispersion(6.09);
   for(let j=0;j<96;j++){
    const v=TAU*j/96;
    for(const k of sides)c.push(B.local(6.09+.026*cos(v),k*.024,.006*sin(v)*(1+k*offset*.46)));
   }
   pulse(field,c,.00081);
  }
  if(s.flash>0){
   for(let j=0;j<Math.floor(169*s.flash);j++){
    const v=frac(j/169+2*f),u=j*2.4;
    c.push(B.local(otr+.012*v*cos(u),.011*v*sin(u),v*.077));
    d.push(B.local(otr+.017*frac(j*.745)-.0085,.013*frac(j*.359)-.0065,.086));
   }
   pulse(excite,c,.00045);pulse(white,d,.0004);
  }
  if(i===33){
   for(let j=0;j<61;j++){
    for(const k of sides)c.push(B.local(slits[0]-.008-.017*frac(j/61+f),k*.0027,.0019*sin(1.68*j)));
   }
   pulse(reject,c,.00033);
  }
  if(i===34||i===36){
   for(let j=0;j<79;j++){
    const u=TAU*j/79;
    c.push(B.local(i===34?8.81:16.07,.031*cos(u),.031*sin(u)));
   }
   pulse(field,c,radius(s,.00194));
  }
  pulse(head,a,radius(s,.00175,.00016,.00123));pulse(tail,b,radius(s,.00175,.00016,.00123));
 }
 function selection(s){
  const {i,x,f}=s;
  const j=i===37?1:2,a=[],b=[],c=[];
  for(let n=0;n<132;n++){
   const v=frac(n/132+1.85*f);
   const u=i===38?lerp(slits[1],slits[2],v):slits[j]+.34*(v-.5);
   const scale=i===38?8.1:1;
   const ray=(r,q,ls)=>{
    const y=verticalRay(u,r,q);
    if(y!==null)ls.push(B.local(u,0,y*scale));
   };
   ray(1.16,1.25,a);ray(-1.16,-1.25,a);
   ray(3.24,0,b);ray(-3.24,0,b);ray(.46,3.59,c);ray(-.46,-3.59,c);
  }
  pulse(head,a,radius(s,.00139,.000132,.0046));pulse(reject,b,.000239);
  pulse(tail,c,radius(s,.00172,.00018,.00527));
 }
 function rise(s){
  const {x,f,i,t,distance:D}=s,a=[],b=[],c=[];
  if(i<=45){
   incline.visible=true;
   for(let j=0;j<147;j++){
    const u=frac(j/147+1.12*f);
    const v=clamp(x+D*.88*(u-.5),38,86),d=.0037*climbDisp(v)*Math.min(D,4.5);
    a.push(B.local(v,0,d));b.push(B.local(v,0,-d));
   }
   pulse(tail,a,radius(s,.00188,.00018,.0051));pulse(head,b,radius(s,.00188,.00018,.0051));
  }else{
   ref.visible=true;bump.visible=true;
   for(let j=0;j<166;j++){
    const u=frac(j/166+1.5*f),v=clamp(x+(u-.49)*D,84.6,86);
    a.push([lerp(-1.39,.015,u),0,layout.bump]);
    const z=TAU*frac(j*.3192+2*t);
    b.push(B.local(v,.0064*(1-2*frac(j*.6191+2*f)),.0035*sin(z)));
   }
   pulse(head,a,radius(s,.00179,.00018,.00127));pulse(field,b,radius(s,.00188,.00018,.00057));
  }
 }
 const transform=x=>basis(L,x).setPosition(vec(L.at(x)));
 function update(id,f,s){
  active.visible=!!s;spare.visible=false;
  for(const q of channels){q.count=0;q.visible=false;}
  for(const q of curves)q.visible=false;
  for(const {skin,col}of rf){
   const near=s?.p===L&&s.distance<2.1&&s.x>=col.a-.024&&s.x<=col.b+.024&&!(s.i>=14&&s.i<=17);
   skin.visible=!near;
   if(near){spare.visible=true;spare.matrix.copy(transform(col.a));spare.matrixAutoUpdate=false;spare.matrixWorldNeedsUpdate=true;}
  }
  for(const {m,roof}of bends){
   roof.visible=!(s?.p===B&&Math.abs(m.s-s.x)<Math.max(.96,s.distance*.78));
  }
  for(const {block,k,vertical}of jaws){
   const gap=vertical?limit*.001:hLimit*.001*dispersion(slits[0]);
   if(vertical)block.position.y=k*(.0195+gap);else block.position.z=k*(.0195+gap);
  }
  foil.position.y=.039*(1-(s?.foil||0));
  topPole.visible=!s||s.i<46;
  for(const [j,g]of sources[0].chambers.entries())g.tuning.position.y=1.202+(s?.i===17?.036*(1-s.t)*(j?1:-1):0);
  if(!s)return;
  if(s.i<9)source(s);
  else if(s.i<27)main(s);
  else{
   if(s.i!==32||f>=.27)pilot(s);
   if(s.i<=36)horizontal(s);
   else if(s.i<40)selection(s);
   else rise(s);
  }
 }
 const tags=['Y-845','250 ps','80 kV',['Solenoid','螺线管'],'FCT 1','PB','Δt','4 × TW','FCT 2','A1','2π / 3','100 MeV',
  ['Quad scan','四极扫描'],'σ²','MK02A','SLED','180°','Δf','A3','02A · 02B','MK03','Q','A30','09A · 09B','MK11B','MK12B','3 GeV',
  'ICT 1','HB1','T02','T02 → MK12B','BTOTR1','QD03','δ','V','HB2','900 mm','V1','π / 2','V2','VB1','ηᵧ','VB2','VB3','Δy','BPM',
  ['Septum','隔板入口'],'8.234°','PLS-II'];
 for(const [j,id]of feedStages.entries()){
  const q=feedState(id,1),label=tags[j];
  mark(...(Array.isArray(label)?label:[label,label]),add(q.focus,q.p.axis(q.x,[0,.144*q.distance,.04*q.distance])),id,id);
 }
 update('',0,null);
 return {body,active,update,channels,excite,white,rf,stations,quadrupoles,bends,sources,jaws,foil,knife,cutaway:spare};
}
