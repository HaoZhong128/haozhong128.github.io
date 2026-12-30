import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,bunch,gate,timing,trainSize,screenPoints,signal,injX,outX,exBump,secondary,droop,gun,dispersive,layout,feedLine as L,feedLBT as B,feedBooster as R,feedTR as HBT,feedDump,exitS,kickS,injS,Lq,Lscm,lbtSlit,Lcorr,Hq,Hbpm,Hscm,Hcorrect,h0,hLimit,synC,synS,synQ,synBPM,bump} from './soleil-feed.js';
import {clamp,lerp,unit,add,sub,mul,mix,ease,TAU,rad} from './soleil-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('SOLEIL · injector',null),active=group('SOLEIL · injector motion',null);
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
  const pts=line(a,b,Math.ceil((b-a)*1.24)+2,s=>p.at(s));
  const obj=kit.pipe(pts,r,silver,body);Object.assign(obj.material,glass(.17));
 }
 const barrel=wallShape(.76,1,TAU,12),band=wallShape(.84,1,TAU,10);

 function magnet(p,m){
  const hex=/^S[FD]$/.test(m.name),skew=m.name==='QS',n=hex?6:4;
  const dia=p===R&&Math.abs(m.s-89.18875)<.04?.229:p===R?.133:p===L?.081:.11;
  const g=at(m.name,p,m.s),rows=[];
  for(let j=0;j<n;j++){
   const v=(j+(skew?0:.5))*TAU/n,r=dia;
   rows.push([0,r*cos(v),r*sin(v),m.L,.36*r,(n===4?1.97:1.31)*r,hex?indigo:navy,v],
    [0,.59*r*cos(v),.59*r*sin(v),m.L,.571*r,.253*r,steel,v],
    [0,.647*r*cos(v),.647*r*sin(v),m.L*.92,.244*r,(hex?.402:.59)*r,j%2?teal:brass,v]);
  }
  bank(g,rows);quadrupoles.push({g,m,p});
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
 const gunHead=at('Gridded cathode · cathode',L,0);
 rod(gunHead,-.001,0,0,.0058,.002,copper,'x');
 for(let k=0;k<7;k++)rod(gunHead,-.005-k*.0046,0,0,k%2?.013:.0118,.00451,k%2?ceramic:steel,'x');
 face(gunHead,0,.0064,.00042,brass);
 kit.pipe(series(98,t=>[-.00237,.004*t*sin(TAU*4*t),.004*t*cos(TAU*4*t)]),.00032,copper,gunHead);
 const grid=at('2 ns · grid',L,gun.grid),gridset=[];
 for(let j=0;j<6;j++)for(const k of sides){
  const h=(j+.5)*.001*k,w=2*sqrt(.0064**2-h*h);
  gridset.push([0,h,0,.000043,.000051,w,steel],[0,0,h,.000044,w,.000049,steel]);
 }
 bank(grid,gridset);face(grid,0,.0065,.00043,slate);
 for(let j=0;j<4;j++)face(grid,.011*j+.009,.013+.0024*j,.0012,ceramic);
 const g0=at('90 kV',L,gun.gap);
 for(let j=0;j<4;j++)disk(g0,.004*j,j===3?.009:.003,.009+.004*j,j===2?thin:whole,j===2?marine:copper);
 cover(g0,.024,.086);
 function coil(s,d,r){
  const m=at('Axial lens',L,s);
  for(const [t,j]of series(17,(u,k)=>[(u-.5)*d,k]))disk(m,t,d/18,j===0||j===16?r:r*.915,half,j===0||j===16?marine:brass);
  bank(m,[[0,-r,0,d,.31*r,2*r,navy],[0,-1.7*r,0,.66*d,1.16*r,r*.66,steel]]);
 }
 const toroid=(p,x,id)=>{
  const m=at(id,p,x);
  disk(m,0,.027,.033,whole,navy);face(m,0,.03,.006,copper);
  for(const k of sides)disk(m,k*.021,.009,.033,thin,silver);
  box(m,0,.041,0,.038,.029,.04,marine);rod(m,0,.063,0,.006,.023,brass,'y');
  stations.push({p,g:m,x});
 };



 // Two isolation valves and ion pumps behind the interchangeable gun head.
 for(const k of sides){
  const x=.145+k*.033,g=at('65 L/s',L,x);
  disk(g,0,.034,.025,thin,slate);
  box(g,0,-.036,0,.046,.044,.04,steel);
  box(g,0,-.086,0,.057,.063,.094,marine);
  for(let j=0;j<4;j++)box(g,0,-.104+.014*j,0,.061,.004,.098,brass);
 }
 const plates=at('Cleaner',L,gun.clean);
 for(const j of sides){
  box(plates,0,0,.014*j,.093,.027,.0039,copper);
  rod(plates,0,0,.027*j,.007,.024,ceramic,'z');
 }
 const stop=at('Aperture',L,gun.coll),cutout=wallShape(.224,1);
 disk(stop,0,.014,.039,cutout,steel);disk(stop,-.009,.004,.039,cutout,brass);
 for(const x of [.437,.603,.971,1.218])coil(x,.066,.047);
 coil(2.642,.189,.083);
 for(const [i,x]of gun.fct.entries())toroid(L,x,'FCT'+(i+1));
 const shb=at('TM010',L,gun.pb);
 disk(shb,0,.097,.063,half,copper);
 for(const k of sides){
  disk(shb,.048*k,.013,.060,cut,brass);disk(shb,.025*k,.057,.024,cut,brass);
 }
 rod(shb,0,-.041,-.086,.022,.13,navy,'z');
 const lip=wallShape(.27,1,PI);
 const map=[['SW',gun.b1,gun.l1,43],['S1',gun.c1,gun.len,135],['S2',gun.c2,gun.len,135]];
 for(const [k,[name,x,Lm,n]]of map.entries()){
  const g=at(name,L,x),r=[],t=[],l=Lm/n;
  for(let j=0;j<n;j++){
   const a=(j+.5)*l;
   r.push([a,0,0,l-.0008,.054,.054,k===0?(j%2?slate:brass):j%3?copper:brass]);
   t.push([a-.5*l,0,0,.002,.053,.053,j%6?brass:steel]);
  }
  bank(g,r,half);bank(g,t,lip);
  for(const j of sides){
   const shift=j<0?0:Lm;
   disk(g,shift,.012,.058,cut,steel);
   if(k<1)continue;
   face(g,shift,.067,.004,marine);
   box(g,shift,.062,-.043,.059,.092,.061,navy);
   box(g,shift,.108,-.176,.059,.057,.269,steel);
   const rail=group('Support','feed',[shift-j*.76,.005,0],null,g);plinth(rail,.47,.216,.154);
  }
  rf.push({g,x,L:Lm,n});
 }
 const drivers=[];
 for(const [i,mid] of [4.817,11.62].entries()){
  const g=at('RF supply',L,mid),z=.814;
  rod(g,0,-.103,z,.098,.714,brass,'y');
  for(let k=0;k<9;k++)rod(g,0,-.405+.081*k,z,.134,.051,k%2?steel:navy,'y');
  box(g,0,-.548,z,.417,.288,.392,slate);
  const ports=i?[gun.c2]:[gun.c1,gun.pb,gun.b1];
  box(g,0,.27,.3,.058,.054,1.07,steel);
  for(const s of ports){
   const off=s-mid;
   box(g,off/2,.27,-.228,Math.abs(off),.049,.064,brass);
   box(g,off,.19,-.228,.031,.123,.06,steel);
  }
  drivers.push(g);
 }

 const jacket=at('Buncher solenoid',L,gun.b1);
 bank(jacket,Array.from({length:29},(_,j)=>[(j+.5)*gun.l1/29,0,0,.027,.093,.093,j%4?marine:teal]),half);
 for(const [i,x]of [7.827,8.115,8.409].entries())magnet(L,{name:'QT'+(i+1),s:x,L:.179});
 pipe(L,.068,L.C,.0095);pipe(B,0,16.681,.0112);
 pipe(R,2.19,exitS-.228,.0175);pipe(R,exitS+5.44,R.C-1.853,.0175);
 pipe(HBT,h0+.149,hLimit-2.603,.014);pipe(feedDump,0,feedDump.C,.013);
 const dump=at('Diagnostic dump',feedDump,feedDump.C);
 for(let j=0;j<10;j++)disk(dump,.023*j,.024,j%2?.079:.081,whole,j%2?navy:brass);
 rod(dump,.17,0,0,.049,.177,copper,'x');plinth(dump,.411,.193);
 const rails=[],knives=[],slits=[];
 function rail(p,x,id,length=.078,w=.054){
  const m=at(id,p,x);
  const shapes=[];
  for(const j of sides)shapes.push([0,j*w,0,length,w*.212,2.06*w,marine],[0,j*w*.68,0,length*.94,w*.27,w*1.32,copper]);
  shapes.push([0,0,-.948*w,length,2*w,.215*w,slate]);bank(m,shapes);rails.push(m);
 }
 function jaw(x,v){
  const g=at(v?'SlitV':'SlitH',B,x);
  if(v)g.rotateX(PI/2);
  for(const j of sides){
   const b=box(g,0,0,j*.022,.024,.053,.03,steel);
   rod(g,0,0,j*.053,.004,.035,copper,'z');
   slits.push({b,j,v});
  }
 }
 function screen(p,x,k){
  const g=at('YAG',p,x);
  const slab=box(g,0,.079,0,.0014,.039,.042,0x7ec0b2);slab.rotation.y=PI/4;
  const shaft=rod(g,0,.114,0,.0036,.088,steel,'y');
  rod(g,0,0,-.089,.017,.049,slate,'z');box(g,0,0,-.133,.046,.046,.061,navy);
  screens.push({p,x,k,g,slab,shaft});
 }

 function bend(p,m){
  const r=p===R?.184:p===HBT?.162:.118;
  const g=at(m.name+' '+(p.mag.indexOf(m)+1),p,m.s),top=[],base=[];
  const w=p.heading(m.s),n=m.L<.55?9:14,len=m.L/n;
  for(let j=0;j<n;j++){
   const x=m.a+(j+.5)*len,dx=p.heading(x)-w,[u,,v]=sub(p.at(x),p.at(m.s));
   const a=u*cos(w)+v*sin(w),z=v*cos(w)-u*sin(w);
   for(const k of sides){
    const rows=k>0?top:base;
    const put=(off,y,l,h,d,c)=>rows.push([a-off*sin(dx),k*y,z+off*cos(dx),l,h,d,c,0,-dx]);
    put(.016,r*.791,len+.0001,r*.254,r*1.96,marine);
    put(0,r*.539,len,r*.192,r*1.43,brass);
    put((p===R||p===B?1:-1)*.882*r,r*.359,len,.735*r,.193*r,navy);
    for(let i=-2;i<=2;i++)put(i*.174*r,r*(.31+(0)),len,r*.205,r*.176,steel);
   }
  }
  const roof=bank(g,top);bank(g,base);plinth(g,Math.min(.93,m.L*.91),2*r,1.22*r);
  bends.push({g,p,m,roof});
 }

 for(const m of B.mag.slice(0,2))bend(B,m);
 jaw(lbtSlit,false);
 for(const x of Lq)magnet(B,{s:x,L:.15,name:'QP'});
 for(const [k,x]of Lscm.entries())screen(B,x,k);
 for(const [k,x]of gun.scm.entries())screen(L,x,k);
 screen(feedDump,3.171,0);
 toroid(B,1.078,'FCT');toroid(B,7.393,'Charge 1');toroid(B,10.903,'Charge 2');
 for(const [k,x]of Lcorr.entries()){
  rail(B,x,k%2?'CV':'CH',.071,.038);if(k%2)rails.at(-1).rotateX(PI/2);
 }
 // Face-accurate septum wall as an arc of plates along the injected ray.
 function edge(p,m,sgn,r,a=.008,thickness=.0016){
  const n=24,l=m.L/n,g=at(m.name,p,m.s),w=p.heading(m.s),b=[],c=[],z0=sgn*(-.5*r);
  for(let j=0;j<n;j++){
   const x=m.a+(j+.5)*l,dx=p.heading(x)-w,[u,,v]=sub(p.at(x),p.at(m.s));
   const pos=u*cos(w)+v*sin(w),dz=v*cos(w)-u*sin(w);
   const push=(out,z,y,h,d,color)=>out.push([pos-z*sin(dx),y,dz+z*cos(dx),l+.00001,h,d,color,0,-dx]);
   push(b,sgn*a,0,r*.75,thickness,copper);
   push(b,sgn*(a+.71*thickness),0,r*.721,thickness*.394,steel);
   push(b,2*z0,0,r*.87,r*.18,navy);
   for(const j of sides){
    const out=j>0?c:b;
    push(out,z0,j*.341*r,.093*r,r,brass);
    push(out,z0,j*.464*r,.152*r,1.133*r,marine);
   }
  }
  bank(g,b);const roof=bank(g,c);bends.push({g,p,m,roof});knives.push(g);
 }
 edge(B,B.mag[2],1,.075,.013,.003);
 rail(R,injS,'KIN',.6,.048);
 for(const m of R.mag)bend(R,m);
 for(const [s,L,name]of synQ)magnet(R,{s,L,name});
 for(const [s,k]of synS)magnet(R,{s,L:.15,name:k>0?'SF':'SD'});
 for(const [s,k]of synC){
  // Build each corrector as a thin Helmholtz-like pair outside the pipe.
  const g=at(k>0?'HC':'VC',R,s),a=[];
  for(const j of sides)a.push([0,j*.091,0,.087,.031,.163,marine],[0,j*.069,0,.061,.009,.132,brass]);
  bank(g,a);if(k<0)g.rotateX(PI/2);
 }
 for(const x of synBPM)bpm(R,x);
 rail(R,kickS,'KEX',.6,.052);
 for(const [k,x]of bump.entries())rail(R,x,'DOF'+(k+1),.6,.064);
 const rfbo=at('LEP · 352 MHz',R,layout.rf),wall=[];
 for(let k=-2;k<=2;k++)for(let j=0;j<17;j++){
  const r=.073+.185*(Math.sin(PI*(j+.5)/17))**.42;
  wall.push([k*.4256+(j-8)*.0247,0,0,.0247,r,r,j===8?brass:copper]);
 }
 bank(rfbo,wall,half);
 for(const j of sides){
  disk(rfbo,1.048*j,.025,.14,cut,steel);
  disk(rfbo,1.104*j,.089,.061,thin,marine);
 }
 rod(rfbo,0,-.186,-.224,.055,.194,navy,'z');plinth(rfbo,1.878,.522,.301);
 edge(HBT,HBT.mag[0],1,.051,.005,.00225);
 edge(HBT,HBT.mag[1],1,.079,.014,.007);
 for(const m of HBT.mag.slice(2,6))bend(HBT,m);
 for(const x of Hq)magnet(HBT,{s:h0+x,L:.4,name:'QP'});
 for(const [k,s]of Hcorrect.entries()){
  rail(HBT,h0+s,[2,4,5].includes(k)?'CH':'CV',.089,.042);
  if(![2,4,5].includes(k))rails.at(-1).rotateX(PI/2);
 }
 toroid(HBT,h0+3.722,'FCT-1');toroid(HBT,h0+36.672,'FCT-2');
 for(const [k,x]of Hbpm.entries())bpm(HBT,h0+x,.035,'BPM'+(k+1));
 for(const [k,x]of Hscm.entries())screen(HBT,h0+x,k);
 for(const m of HBT.mag.slice(6,8))edge(HBT,m,-1,.092,.0145,.0095);
 // Eddy-current septum, 600 mm effective length and 3.5 mm barrier.
 const foil=at('Passive · screen',HBT,HBT.C);
 bank(foil,[[-.3,0,-.00350,.60,.015,.002,copper],[-.3,0,-.00525,.60,.015,.0015,navy],
  [-.3,0,.024,.60,.038,.009,steel],[-.3,-.014,.006,.60,.011,.032,marine],
  [-.3,-.0087,.007,.60,.0024,.023,brass]]);
 const cap=bank(foil,[[-.3,.014,.006,.60,.011,.032,marine],[-.3,.0087,.007,.60,.0024,.023,brass]]);
 bends.push({g:foil,p:HBT,m:HBT.mag.at(-1),roof:cap});knives.push(foil);
 const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const blueHead=particles(540,0x0976e4,.97,18),tail=particles(248,0xfb8019,.95),
  head=particles(320,0x00846b,.93),excite=particles(535,0xf9a32f),field=particles(552,indigo),
  halo=particles(320,0x009bc8,.73),white=particles(248,0x008681,.93,20),trail=particles(229,blue,.56),
  reject=particles(312,0xd33549,.85);


 const syn=path(line(0,R.C,1810,x=>R.at(x)),blue,.64);
 const nominal=path(line(-1.45,2.43,145,x=>R.at(x)),navy,.68);
 const taken=path(line(layout.inS,injS,82,x=>R.local(x,injX(x))),teal);
 const ejected=path(line(kickS,exitS,191,x=>R.local(x,outX(x))),orange);

 const ref=path([[-5.2,0,0],[.515,0,0]],slate),axisT=path(line(hLimit-3.79,HBT.C,183,x=>HBT.at(x)),blue,.68);
 const slow=path(line(bump[0],bump[2],166,x=>R.local(x,exBump(x))),teal,.89);
 const radOf=(s,k=.0023,max=.65)=>clamp(s.distance*k,.000053,max);
 const swirl=(p,x,t,r,n=120)=>series(n,u=>p.local(x+.006*sin(TAU*5*(u+t)),r*sin(TAU*u),r*cos(TAU*u)));
 const tube=(p,d,z=0,y=0)=>p.local(d,z,y);
 function packet(s,r=.0031,depth=.036){
  const {x,p,f}=s;
  const a=series(149,(u,j)=>{
   const v=frac(u+1.17*f)-.5,angle=j*2.4,rho=r*sqrt(frac(j*.681))*sqrt(1-3.84*v*v);
   return tube(p,x+v*depth,s.off+rho*sin(angle),rho*cos(angle));
  });
  pulse(blueHead,a,radOf(s,.00285));
 }

 function linac(s){
  const {x,i,t,f}=s,a=[],b=[],c=[],d=[],size=radOf(s);
  if(i<3){
   const gateOpen=i===1?gate(s.delay):0;
   for(let j=0;j<228;j++){
    const v=frac(f+j/228),angle=j*2.4,r=.0046*sqrt(frac(j*.681));
    const h=gun.grid*(.04+.94*v);
    const z=r*sin(angle),y=r*cos(angle);
    if(i<2||v>.82*t)c.push(L.local(i===0?Math.max(.00003,h*t):h,z,y));
    const age=i===1?(s.delay-(2*frac(j*.67)-1))/2.9:1;
    if(i===0||age<=0)continue;
    // Once the grid shuts, admitted electrons remain downstream of it.
    const y0=gun.grid+.006*((1.9-(2*frac(j*.67)-1))/2.9)**2;
    const w=i===1?gun.grid+.006*age*age:lerp(y0,gun.gap+.003*(v-.5),s.q);
    const envelope=1-.48*ease(w,0,.063);
    a.push(L.local(w,z*envelope,y*envelope));
   }
   pulse(excite,c,size*.861);pulse(blueHead,a,size*1.13);
   pulse(field,line(-.005,.005,61,z=>L.local(gun.grid,z,.0055)),size*(.46+gateOpen));
   return;
  }

  if(i===4||i===5){
   for(let j=0;j<176;j++){
    const d=lerp(.18,gun.coll,frac(j/176+f)),k=gate(s.delay);
    a.push(L.local(d,.015*(1-k)*clamp((d-.277)/.21),.0018*cos(j)));
    b.push(L.local(d,.015*clamp((d-.277)/.21),.0014*sin(j)));
   }
   pulse(blueHead,a,size);pulse(reject,b.slice(0,Math.round((1-gate(s.delay))*b.length)),size*.776);return;
  }
  if(i===6){
   for(let j=0;j<402;j++){
    const v=frac(j*.04472+f),q=Math.floor(v*7);
    a.push(L.local(x+.177*(q/6-.5)+.012*(frac(j*.286)-.5),.002*cos(j),.002*sin(j)));
   }
   pulse(blueHead,a,size);return;
  }
  if(i>=7&&i<=11){
   for(let j=0;j<405;j++){
    const u=frac(j*.06312)-.5,w=bunch(.129*u,x),z=j*2.4+TAU*f,r=.0034*sqrt(frac(j*.437));
    (u<-.176?a:u>.176?b:c).push(L.local(x-.368*w,r*sin(z),r*cos(z)));
   }
   pulse(head,a,size);pulse(tail,b,size);pulse(blueHead,c,size);
  }else packet(s,.0032,.028);
  if(i===7||i===8){
   for(let j=0;j<50;j++)for(const k of sides){
    d.push(L.local(gun.pb-.039+.078*frac(j/50+f),.014*k,.006*sin(j)));
   }
  }
  for(const m of rf){
   if(x<m.x-.384||x>m.x+m.L+.207)continue;
   const lambda=m.L/m.n*(m.n===43?4:3);
   for(let j=0;j<336;j++){
    const w=x+s.distance*.58*(j/335-.5);
    if(w<m.x||w>m.x+m.L)continue;
    const a=TAU*((w-m.x)/lambda-4*f);if(m.n===43){d.push(L.local(w,.012,.022*Math.cos(TAU*(w-m.x)/lambda)*cos(4*TAU*f)));continue}
    d.push(L.local(w,.012+.006*cos(a),.017*sin(a)));
   }
  }
  if(i===12||i===17)for(let j=0;j<179;j++){
   const a=frac(j/179+f),w=x+.32*(a-.5),r=.009+.016*(a-.5)**2;
   (j%2?b:c).push(L.local(w,r*sin(a*TAU*6),r*cos(a*TAU*6)));
  }
  if(i===12||i===17){pulse(halo,b,.00151);pulse(tail,c,.0014)}
  if(i===16||i===21)pulse(excite,swirl(L,i===16?7.569:14.375,f,.029),.00147);
  if(i>=18&&i<=20){
   for(let j=0;j<162;j++){
    const u=frac(j/162+f);
    a.push(L.local(x+.462*(u-.5),.021+.005*droop(u,0),.013));
    b.push(L.local(x+.462*(u-.5),-.021-.005*droop(u,s.comp),.013));
   }
   pulse(tail,a,size*.713);pulse(head,b,size*.713);
  }
  pulse(field,d,Math.min(.0034,size*.713));
 }

 function transport(s){
  const {i,x,t,f}=s,a=[],b=[],c=[],bad=[],size=radOf(s,.00224,.004);
  const aperture=.007;
  for(let j=0;j<200;j++){
   const u=frac(f+j/200),d=clamp(x+(u-.5)*s.distance*1.038,0,B.C);
   const z=dispersive(d)*.0065,w=.0067*cos(1.07*d);
   if(i>=25&&i<=30){
    a.push(B.local(d,z));b.push(B.local(d,-z));
    if(i===27&&d<=lbtSlit)bad.push(B.local(d,z*2.95));
   }else if(i===23||i===24){
    a.push(B.local(d,w));b.push(B.local(d,-w));
   }else if(i===32){
    nominal.visible=true;a.push(B.at(d));b.push(R.at(d-B.C+layout.inS));
   }else c.push(B.at(d));
  }
  if(i===27)for(let j=0;j<64;j++)bad.push(B.local(lbtSlit-.016,.012+.008*frac(j*.774),.008*sin(j*2.41+f*TAU)));
  if(i===23)pulse(field,swirl(B,1.078,f,.031),.00155);
  pulse(reject,bad,size*.873);pulse(head,b,size*.82);pulse(tail,a,size*.82);pulse(halo,c,size*.73);
  packet(s,.0028,.022);
 }
 function booster(s){
  const {i,x,t,f}=s,a=[],b=[],c=[],d=[],size=radOf(s,.00221,.264);
  if(i<=35){
   taken.visible=nominal.visible=true;const k=timing(s.trigger);
   if(k>1e-6)pulse(excite,swirl(R,injS,f,.038),.00221*Math.sqrt(k));
  }
  if(i===36||i===41||i===42){
   const target=i===36?4.10955:i===41?17.64775:31.88595;
   pulse(field,swirl(R,target,f,.027),.00131);
  }
  if(i>=36&&i<=43){
   for(let j=0;j<184;j++){
    const v=frac(f+j/184),w=x+s.distance*.941*(v-.5);
    const z=.009+.006*cos((w-.2)*TAU/7.1191),y=.018-z;
    a.push(R.local(w,z*cos(j*2.4),y*sin(j*2.4)));
    b.push(R.local(w,-z*cos(j*2.4),-y*sin(j*2.4)));
   }
   pulse(head,a,size*.64);pulse(tail,b,size*.64);
  }
  if(i===42){
   const x0=31.88595;
   for(let j=0;j<=s.orbitSample;j++){
    const h=signal(j);
    c.push(R.local(x0-.14+j*.28/39,h*.055,.051));
    d.push(...line(0,h*.055,10,w=>R.local(x0-.14+j*.28/39,w,.051)));
   }
   pulse(white,c,.00173);pulse(excite,d,.00083);
  }
  if(i===44||i===45){
   for(let j=0;j<510;j++){
    const k=Math.floor(j/102),w=(j%102)/102;
    c.push(R.local(layout.rf+(k-2)*.4256+(w-.5)*.249,.034,.028*sin(PI*k+TAU*f*3)));
   }
   pulse(excite,c,.00472);
  }
  if(i>=45&&i<=49){
   syn.visible=true;
   // The 300 ns fill occupies only about 57% of a booster turn.
   // Follow the leading bucket while the RF stations cycle beneath it.
   for(let j=0;j<trainSize;j++){
    const at=x-j*R.C/184;
    a.push(R.at(at));b.push(R.at(at-.173));
   }
   for(const m of R.mag)for(let j=0;j<7;j++)d.push(R.local(m.a+m.L*j/7,0,.165+s.E*.000178));
   pulse(head,a,size*.83);pulse(tail,b,size*.367);pulse(field,d,size*(.41+s.E/4390));
   if(i===47){
    for(let j=0;j<139;j++){
     const v=frac(j/139+f);
     c.push(R.local(73.079+.153*cos(TAU*v),.021*sin(TAU*v),.013)); 
    }
    pulse(excite,c,.00284*s.ramp.eddy);
   }
  }
  if(i>=49){
   syn.visible=slow.visible=true;ejected.visible=i>49;
   const k=i===49?t:1;
   for(let j=0;j<174;j++){
    const u=frac(j/174+f),z=lerp(kickS,exitS,u);
    c.push(R.local(z,k*exBump(z)));d.push(R.local(z,i>49?lerp(exBump(z),outX(z),s.kex):0));
   }
   pulse(halo,c,Math.min(size*.704,.00334));pulse(trail,d.slice(-174),Math.min(size*.61,.00302));
   if(i===50&&s.kex>1e-6)pulse(excite,swirl(R,kickS,f,.043),.0029*Math.sqrt(s.kex));
   if(i===50&&s.kex>=1){
    const z=lerp(kickS,exitS,ease(f,.54,1));
    pulse(white,[R.local(z,outX(z))],Math.min(.004,size*1.8));
   }
  }
  packet(s,clamp(.0015*s.distance,.00219,.25),clamp(.103*s.distance,.011,2.62));
 }
 const yags=screens.filter(m=>m.p===HBT);
 function highBeam(s){
  const {i,x,t,f}=s,a=[],b=[],c=[],size=radOf(s,.0024,.0045);
  if(i<=55)ejected.visible=slow.visible=syn.visible=true;
  if(i>=68)ref.visible=axisT.visible=true;
  if(i>=59&&i<=61){
   const m=yags[1],mode=i-59;
   if(mode===1||mode===0&&t>.686){
    for(const [a,b] of screenPoints(s.lens)){
     // The tilted foil maps one transverse millimetre onto the same shift along the line.
     const z=a*.001,y=b*.001;
     c.push(HBT.local(m.x-z-.001,z,y));
    }
    pulse(excite,c,Math.min(.00019,size));pulse(halo,line(-.075,0,58,d=>HBT.local(m.x,d)),size*.86);return;
   }
   if(mode===2&&t<.36){pulse(excite,swirl(HBT,m.x,f,.019),.00086);return}
   if(mode===0){
    const r=lerp(h0+9.841,m.x,ease(t,.36,.686));
    pulse(blueHead,line(r-.027,r,74,d=>HBT.at(d)),size*1.29);
    pulse(halo,line(x-.067,Math.min(x+.047,m.x-.024),55,d=>HBT.at(d)),size*.89);return;
   }
  }
  for(let j=0;j<183;j++){
   const z=frac(j/183+f),u=clamp(x+s.distance*.92*(z-.5),0,HBT.C);
   if(i<=55){
    a.push(HBT.at(u));b.push(R.at(exitS+u));
   }else if(i>=68){
    a.push(HBT.at(u));b.push([u-HBT.C,0,0]);
   }else{
    const d=.010*secondary(u-h0);
    a.push(HBT.local(u,d));b.push(HBT.local(u,-d));
   }
  }
  if(i===64||i===67)pulse(excite,swirl(HBT,(i===64?24.03318:37.60589)+h0,f,.03),.00133);
  if(i===70||i===71||i===72){
   for(let j=0;j<134;j++){
    const v=frac(j/134+f);
    c.push([-.595+.584*v,.006,.0181]);c.push([-.595+.584*(1-v),-.006,.0181]);
   }
   pulse(field,c,.000552);
  }
  pulse(tail,a,size*.783);pulse(head,b,size*.72);
  packet(s,i>=70?.00094:.00242,i>=70?.008:.028);
 }
 // Cut the local shell only. The feed magnet bank uses a shared material.
 const cutaways=[];
 for(const g of body.children){
   if(!['FCT1','2 ns · grid','90 kV','65 L/s','Cleaner','Aperture','Axial lens','TM010'].includes(g.name))continue;
   if(g.name==='Axial lens'&&g.position.distanceTo(new T.Vector3(...L.at(0)))>1.3)continue;
   g.traverse(m=>{
    if(!m.isMesh||m.material.transparent)return;
    if(!m.isInstancedMesh&&g!==grid&&g.name!=='Cleaner'&&g.name!=='FCT1')return;
    if(m.material===mat)m.material=mat.clone();
    cutaways.push({m,g});
   });
 }
 function update(id,f,s){
  for(const {m,g} of cutaways){
   const close=s&&s.p===L&&Math.hypot(...s.focus.map((v,j)=>v-g.position.getComponent(j)))<.26;
   m.material.transparent=!!close;m.material.opacity=close?.23:1;m.material.depthWrite=!close;
  }
  active.visible=!!s;for(const m of curves)m.visible=false;
  for(const c of channels){c.visible=false;c.count=0}
  for(const q of bends)q.roof.visible=!(s?.p===q.p&&Math.abs(s.x-q.m.s)<2.38);
  for(const m of yags){
   const v=m.k===1?s?.screen||0:0;
   m.slab.position.y=.079*(1-v);m.shaft.position.y=.114-.047*v;
  }
  if(!s)return;
  if(s.p===L)linac(s);else if(s.p===B)transport(s);else if(s.p===R)booster(s);else highBeam(s);
 }
 const tags='e⁻|2 ns|90 kV|65 L/s|700 V|Ø|300 ns|TM₀₁₀|Δv|π/2|43|15 MeV|Bz|TH2100|2π/3|S1|FCT|QT|ΔE|S2|100 MeV|FCT|HELIOS|QP1|QP4|D1|η|COLL|QP5 · 6|D2|QP7|ECR3|SEPI|QPD|12.95 mrad|Δt|BPM|10°|D|QPF|SXD|BPM|νₓ|FODO|352 MHz|184|3 Hz|B(t)|2.75 GeV|DOF|KEX|Δx|19 mm|7 mrad|QPF|110 mrad|CV|QP1|B1|ECR|σₓ|LT2|B2|QP3 · 4|BPM1|B3 · 4|QP7|BPM3|55 mrad|110 mrad|3.5 mm|Iₑ|21 mm'.split('|');
 for(const [j,id]of feedStages.entries()){
  const s=feedState(id,1);mark(tags[j],tags[j],add(s.focus,[0,s.distance*.148,0]),id,id);
 }
 update('',0,null);
 return {body,active,update,rf,screens,stations,cutaways,blueHead,channels,curves,white,excite,yags,bends,knives,quadrupoles,drivers};
}
