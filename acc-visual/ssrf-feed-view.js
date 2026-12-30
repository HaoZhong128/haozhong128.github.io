import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,bunch,gate,injX,outX,exBump,secondary,Hslit,sepPulse,feedSpectro,gun,dispersive,layout,feedLine as L,feedLBT as B,feedBooster as R,feedTR as HBT,feedDump,exitS,kickS,injS,Lq,Lscm,lbtSlit,Lcorr,Hq,Hbpm,Hscm,Hcorrect,h0,hLimit,synC,synS,synQ,synBPM,bump} from './ssrf-feed.js';
import {clamp,lerp,unit,add,sub,mul,mix,ease,TAU,rad} from './ssrf-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('SSRF · injector',null),active=group('SSRF · injector motion',null);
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
  const dia=p===R&&[0,90,93.214285714].some(x=>Math.abs(m.s-x)<.04)?.216:p===R?.133:p===L?.081:.11;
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
   const a=j*PI/2+PI/4;
   bars.push([0,.72*r*cos(a),.72*r*sin(a),p===R?.075:.15,.094*r,.36*r,copper,a]);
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
 const grid=at('0.3 ns · grid',L,gun.grid),gridset=[];
 for(let j=0;j<6;j++)for(const k of sides){
  const h=(j+.5)*.001*k,w=2*sqrt(.0064**2-h*h);
  gridset.push([0,h,0,.000043,.000051,w,steel],[0,0,h,.000044,w,.000049,steel]);
 }
 bank(grid,gridset);face(grid,0,.0065,.00043,slate);
 for(let j=0;j<4;j++)face(grid,.011*j+.009,.013+.0024*j,.0012,ceramic);
 const g0=at('100 kV',L,gun.gap);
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
  const x=.145+k*.033,g=at('Vacuum',L,x);
  disk(g,0,.034,.025,thin,slate);
  box(g,0,-.036,0,.046,.044,.04,steel);
  box(g,0,-.086,0,.057,.063,.094,marine);
  for(let j=0;j<4;j++)box(g,0,-.104+.014*j,0,.061,.004,.098,brass);
 }
 for(const x of [.402,.51,.796,.913,1.03,1.157])coil(x,.091,.048);
 for(const [i,x]of gun.fct.entries())toroid(L,x,'WCM'+(i+1));
 for(const x of gun.bpm)bpm(L,x);
 toroid(L,18.469,'ICT');
 const collector=at('Faraday',L,18.92);
 const cup=group('Insertable collector','feed',[0,.088,0],null,collector);
 rod(cup,.017,0,0,.022,.036,copper,'x');
 for(let j=0;j<4;j++)disk(cup,-.003-.006*j,.005,.024,half,j%2?steel:copper);
 rod(cup,0,.06,0,.004,.112,slate,'y');
 const shb=at('TM010',L,gun.pb);
 disk(shb,0,.097,.063,half,copper);
 for(const k of sides){
  disk(shb,.048*k,.013,.060,cut,brass);disk(shb,.033*k,.026,.024,cut,brass);
 }
 rod(shb,0,-.041,-.086,.022,.13,navy,'z');
 const lip=wallShape(.27,1,PI);
 const map=[['TW',gun.b1,gun.l1,40],...[gun.c1,gun.c2,gun.c3,gun.c4].map((x,i)=>['S'+(i+1),x,gun.len,90])];
 for(const [k,[name,x,Lm,n]]of map.entries()){
  const g=at(name,L,x),r=[],t=[],l=Lm/n;
  for(let j=0;j<n;j++){
   const cell=j=>k!==0?j*l:j<=9?.023*j+.0005*j*j:.2475+(j-9)*(Lm-.2475)/31;
   const a=.5*(cell(j)+cell(j+1)),span=cell(j+1)-cell(j);
   r.push([a,0,0,span-.0008,.054,.054,k===0?(j%2?slate:brass):j%3?copper:brass]);
   t.push([a-.5*span,0,0,.002,.053,.053,j%6?brass:steel]);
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
 for(const [i,mid] of [5.087,12.804].entries()){
  const g=at('RF supply',L,mid),z=.814;
  rod(g,0,-.103,z,.098,.714,brass,'y');
  for(let k=0;k<9;k++)rod(g,0,-.405+.081*k,z,.134,.051,k%2?steel:navy,'y');
  box(g,0,-.548,z,.417,.288,.392,slate);
  const ports=i?[gun.c3,gun.c4]:[gun.c1,gun.c2,gun.b1];
  box(g,0,.27,.3,.058,.054,1.07,steel);
  for(const s of ports){
   const off=s-mid;
   box(g,off/2,.27,-.228,Math.abs(off),.049,.064,brass);
   box(g,off,.19,-.228,.031,.123,.06,steel);
  }
  drivers.push(g);
 }

 const jacket=at('Pancake coils',L,gun.b1);
 bank(jacket,Array.from({length:36},(_,j)=>[(j+.5)*gun.l1/36,0,0,.025,.093,.093,j%4?marine:teal]),half);
 for(const [i,x]of [10.045,10.316,10.577,14.112,14.313,14.523].entries())magnet(L,{name:'QT'+(i+1),s:x,L:.109});
 pipe(L,.068,L.C,.0095);pipe(B,0,B.C-.4,.012);pipe(feedDump,0,4.71,.014);pipe(feedSpectro,0,2.56,.014);
 pipe(R,2.19,exitS-.228,.0175);pipe(R,exitS+3.598,178,.0175);
 pipe(HBT,h0+.149,hLimit-2.08,.014);
 for(const p of [feedDump,feedSpectro]){
  const dump=at('Diagnostic dump',p,p.C-.251);
  for(let k=0;k<8;k++)disk(dump,k*.034,.03,.105,half,k%2?steel:navy);
  rod(dump,.182,0,0,.052,.174,copper,'x');
 }
 const rails=[],knives=[],slits=[];
 function rail(p,x,id,length=.078,w=.054){
  const m=at(id,p,x);
  const shapes=[];
  for(const j of sides)shapes.push([0,j*w,0,length,w*.212,2.06*w,marine],[0,j*w*.68,0,length*.94,w*.27,w*1.32,copper]);
  shapes.push([0,0,-.948*w,length,2*w,.215*w,slate]);bank(m,shapes);rails.push(m);
 }
 function jaw(x,v,p=B){
  const g=at(v?'SlitV':'SlitH',p,x);
  if(v)g.rotateX(PI/2);
  for(const j of sides){
   const b=box(g,0,0,j*.022,.024,.053,.03,steel);
   rod(g,0,0,j*.053,.004,.035,copper,'z');
   slits.push({b,j,v,p});
  }
 }
 function screen(p,x,k){
  const g=at('PRF',p,x);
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
    put((p===R&&m.name!=='BD25'||p===HBT?1:-1)*.882*r,r*.359,len,.735*r,.193*r,navy);
    for(let i=-2;i<=2;i++)put(i*.174*r,r*(.31+(0)),len,r*.205,r*.176,steel);
   }
  }
  const roof=bank(g,top);bank(g,base);plinth(g,Math.min(.93,m.L*.91),2*r,1.22*r);
  bends.push({g,p,m,roof});
 }

 for(const m of B.mag.slice(0,3))bend(B,m);
 jaw(lbtSlit,false);jaw(lbtSlit+.127,true);
 for(const x of Lq)magnet(B,{s:x,L:.149,name:'TLQ'});
 for(const [k,x]of Lscm.entries())screen(B,x,k);
 for(const [k,x]of gun.scm.entries())screen(L,x,k);
 toroid(B,2.905,'WCM1');toroid(B,16.32,'WCM2');
 for(const s of [1.735,5.878,15.363])bpm(B,s);
 for(const [k,x]of Lcorr.entries())rail(B,x,k%2?'VC':'HC');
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
 edge(B,B.mag[3],-1,.057,.009,.002);
 rail(R,injS,'KIN',.6,.048);
 for(const m of R.mag)bend(R,m);
 for(const [s,L,name]of synQ)magnet(R,{s,L,name});
 for(const [s,k]of synS)magnet(R,{s,L:.1,name:k>0?'SF':'SD'});
 for(const [s,k]of synC){
  // Build each corrector as a thin Helmholtz-like pair outside the pipe.
  const g=at(k>0?'HC':'VC',R,s),a=[];
  for(const j of sides)a.push([0,j*.091,0,.087,.031,.163,marine],[0,j*.069,0,.061,.009,.132,brass]);
  bank(g,a);if(k<0)g.rotateX(PI/2);
 }
 for(const x of synBPM)bpm(R,x);
 rail(R,kickS,'KEX',.784,.052);
 for(const [k,x]of bump.entries())rail(R,x,'BP'+(k+1),.27,.063);
 toroid(R,2.274,'WCM');toroid(R,38.274,'DCCT');
 for(const [k,x]of [12.294,57.283,102.324,147.323].entries())screen(R,x,k);
 rail(R,26.734,'TFBX',.3,.049);rail(R,27.063,'TFBY',.3,.049);
 const cavities=[];
 for(const s of [layout.rf,layout.rf2]){
  const rfbo=at('499.654 MHz',R,s),wall=[];cavities.push(rfbo);
 for(let k=-2;k<=2;k++)for(let j=0;j<17;j++){
  const r=.073+.185*(Math.sin(PI*(j+.5)/17))**.42;
  wall.push([k*.3+(j-8)*.0172,0,0,.0172,r,r,j===8?brass:copper]);
 }
 bank(rfbo,wall,half);
 for(const j of sides){
  disk(rfbo,.749*j,.025,.14,cut,steel);
  disk(rfbo,.811*j,.089,.061,thin,marine);
 }
 rod(rfbo,0,-.186,-.224,.055,.194,navy,'z');plinth(rfbo,1.357,.522,.301);
 }
 edge(HBT,HBT.mag[0],-1,.047,.005,.0015);
 for(const m of HBT.mag.slice(1,3))edge(HBT,m,-1,.068,.013,.003);
 for(const m of HBT.mag.slice(3,8))bend(HBT,m);
 for(const x of Hq)magnet(HBT,{s:h0+x,L:.355,name:'THQ'});
 for(const [k,x]of Hcorrect.entries())rail(HBT,h0+x,k%2?'VC':'HC');
 toroid(HBT,h0+4.615,'WCM1');toroid(HBT,h0+30.85,'WCM2');toroid(HBT,h0+38.31,'WCM3');toroid(HBT,h0+42.208,'ICT');
 for(const x of Hbpm)bpm(HBT,h0+x);
 for(const [k,x]of Hscm.entries())screen(HBT,h0+x,k);
 jaw(h0+Hslit,false,HBT);
 edge(HBT,HBT.mag[8],1,.064,.013,.007);edge(HBT,HBT.mag[9],1,.037,.0045,.0025);
 const foil=at('Magnetic shunt',HBT,hLimit);
 for(let j=0;j<19;j++){
  const u=(j+.5)/19;
  bank(foil,[[-.80*u,0,.006+.002*u,.042,.012,.0011+.004*u,steel]]);
 }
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
   const gateOpen=i===0?0:i===1?gate(.5*s.delay):1;
   for(let j=0;j<228;j++){
    const v=frac(f+j/228),angle=j*2.4,r=.0046*sqrt(frac(j*.681));
    const h=gun.grid*(.04+.94*v);
    const z=r*sin(angle),y=r*cos(angle);
    if(v<.86||i<2)c.push(L.local(h,z,y));
    if(i===1&&frac(j*.67)>gateOpen)continue;
    const w=i===0?.0011*t*v:i===1?.0023+.006*v*v:.0023+.073*v*v;
    const envelope=1-.48*ease(w,0,.063);
    a.push(L.local(w,z*envelope,y*envelope));
   }
   pulse(excite,c,size*.861);pulse(blueHead,a,size*1.13);
   pulse(field,line(-.005,.005,61,z=>L.local(gun.grid,z,.0055)),size*(.46+gateOpen));
   return;
  }
  if(i>=21&&i<=23){
   if(s.cup>.935){
    const advance=i===21?ease(t,.36,.77):1;
    const z=lerp(18.486,18.917,advance);
    for(let j=0;j<129;j++){
     const v=frac(f+j/129),q=.0037*sqrt(v),a=j*2.4;
     b.push(L.local(z-.032*v*(1-advance),q*cos(a),q*sin(a)));
     if(advance>.95)c.push(L.local(18.92,.006*sin(a)*v,.011+.082*frac(v+f)));
    }
    pulse(blueHead,b,size*1.18);pulse(excite,c,size*.95);
    pulse(trail,line(x-.059,Math.min(18.913,x+.047),56,z=>L.at(z)),size*.672);return;
   }
   if(i===23&&t<.39){pulse(excite,swirl(L,18.92,f,.019),.00102);return}
  }
  if(i===4||i===16){
   for(let j=0;j<210;j++){
    const u=frac(j/210+f),z=x+.267*(u-.5),r=.005+.027*(u-.71)**2,w=TAU*3*u;
    a.push(L.local(z,r*sin(w),r*cos(w)));b.push(L.local(z,-r*sin(w),-r*cos(w)));
   }
   pulse(head,a,size*.712);pulse(tail,b,size*.712);
  }
  if(i>=5&&i<=10){
   for(let j=0;j<405;j++){
    const u=frac(j*.06312)-.5,w=bunch(.30*u,x),z=j*2.4+TAU*f,r=.0034*sqrt(frac(j*.437));
    (u<-.176?a:u>.176?b:c).push(L.local(x-.353*w,r*sin(z),r*cos(z)));
   }
   pulse(head,a,size);pulse(tail,b,size);pulse(blueHead,c,size);
  }else packet(s,.0032,.031);
  if(i===5||i===6){
   for(let j=0;j<75;j++)for(const k of sides){
    d.push(L.local(gun.pb-.02+.04*frac(j/75+f),.013*k,.003*sin(j)));
   }
  }
  if(i===11||i===17){
   const mid=i===11?5.087:12.804;
   for(const end of i===11?[gun.b1,gun.c1,gun.c2]:[gun.c3,gun.c4]){
    for(let j=0;j<152;j++){
     const u=frac(2*f+j/152);
     d.push(L.local(lerp(mid,end,ease(u,.19,.87)),lerp(.81,-.228,ease(u,0,.197)),lerp(.27,.083,ease(u,.877,1))));
    }
   }
  }else for(const m of rf){
   if(x<m.x-.184||x>m.x+m.L+.207)continue;
   for(let j=0;j<336;j++){
    const w=x+s.distance*.58*(j/335-.5);
    if(w<m.x||w>m.x+m.L)continue;
    const phi=TAU*((w-m.x)/.10-4*f);
    d.push(L.local(w,.011+.004*cos(phi),.015*sin(phi)));
   }
  }
  if(i===3||i===14||i===20)pulse(excite,swirl(L,i===3?.291:i===14?6.558:18.469,f,.028),.00133);
  pulse(field,d,i===11||i===17?.011:Math.min(.0034,size*.783));
 }
 function transport(s){
  const {i,x,t,f}=s,a=[],b=[],c=[],bad=[],size=radOf(s,.00224,.004);
  if(i===24){
   for(let j=0;j<96;j++){
    const u=frac(j/96+f)*1.215;c.push(feedDump.at(u));bad.push(feedSpectro.at(u));
   }
   pulse(field,c,.00172);pulse(reject,bad,.00172);
  }
  for(let j=0;j<200;j++){
   const u=frac(f+j/200),d=clamp(x+(u-.5)*s.distance*1.038,0,B.C);
   const z=dispersive(d)*.0065;
   if(i<=30){
    a.push(B.local(d,z));b.push(B.local(d,-z));
    if(i===25&&d<=lbtSlit-.012)bad.push(B.local(d,z*2.95));
    if(i===26&&d<=lbtSlit+.115)bad.push(B.local(d,0,.0145));
   }else{
    nominal.visible=true;a.push(B.at(d));b.push(R.at(d-B.C+layout.inS));
   }
  }
  if(i===25||i===26){
   for(let j=0;j<64;j++){
    const v=.012+.008*frac(j*.774),w=.008*sin(j*2.41+f*TAU);
    bad.push(i===25?B.local(lbtSlit-.013,v,w):B.local(lbtSlit+.114,w,v));
   }
   pulse(reject,bad,size*.873);
  }
  pulse(head,b,size*.82);pulse(tail,a,size*.82);packet(s,.0028,.022);
 }
 function booster(s){
  const {i,x,t,f}=s,a=[],b=[],c=[],d=[],size=radOf(s,.00221,.264);
  if(i<=34){taken.visible=nominal.visible=true;pulse(excite,swirl(R,injS,f,.038),.00102+.00119*(i===34?1-t:1))}
  if(i===34||i===39||i===41){
   const target=i===34?2.274:i===39?15.555:38.274;
   pulse(field,swirl(R,target,f,.027),.00131);
  }
  if(i>=35&&i<=42){
   for(let j=0;j<184;j++){
    const v=frac(f+j/184),w=x+s.distance*.941*(v-.5);
    const z=.009+.006*cos((w-.2)*TAU/6.42857),y=.018-z;
    a.push(R.local(w,z*cos(j*2.4),y*sin(j*2.4)));
    b.push(R.local(w,-z*cos(j*2.4),-y*sin(j*2.4)));
   }
   pulse(head,a,size*.64);pulse(tail,b,size*.64);
  }
  if(i===36||i===43){
   const s0=i===36?layout.rf:layout.rf2;
   for(let j=0;j<510;j++){
    const k=Math.floor(j/102),w=(j%102)/102;
    c.push(R.local(s0+(k-2)*.3+(w-.5)*.208,.024,.046*sin(PI*k+TAU*f*3)));
   }
   pulse(excite,c,.00472);
  }
  if(i>=44&&i<=48){
   syn.visible=true;
   for(let j=0;j<129;j++){
    a.push(R.at(x-.037*j));b.push(R.at(x-.065*j));
   }
   for(const m of R.mag)for(let j=0;j<7;j++)d.push(R.local(m.a+m.L*j/7,0,.163+s.E*.000173));
   pulse(head,a,size*.79);pulse(trail,b,size*.352);pulse(field,d,size*(.36+s.E/4420));
   if(i===46){
    for(let j=0;j<139;j++){
     const v=frac(j/139+f);
     c.push(R.local(40.18+.153*cos(TAU*v),.021*sin(TAU*v),.013));
    }
    pulse(excite,c,.00284);
   }
  }
  if(i>=49){
   syn.visible=slow.visible=true;ejected.visible=i>49;
   const k=i===49?t:1;
   for(let j=0;j<174;j++){
    const u=frac(j/174+f),z=lerp(kickS,exitS,u);
    c.push(R.local(z,k*exBump(z)));d.push(R.local(z,i>49?outX(z):0));
   }
   pulse(halo,c,Math.min(size*.704,.00334));pulse(trail,d.slice(-174),Math.min(size*.61,.00302));
   if(i===50)pulse(excite,swirl(R,kickS,f,.043),.0018+.0011*sin(PI*t)**2);
  }
  packet(s,clamp(.0015*s.distance,.00219,.25),clamp(.103*s.distance,.011,2.62));
 }
 const yags=screens.filter(m=>m.p===HBT);
 function highBeam(s){
  const {i,x,t,f}=s,a=[],b=[],c=[],size=radOf(s,.0024,.0045);
  if(i<=56)ejected.visible=slow.visible=syn.visible=true;
  if(i>=67)ref.visible=axisT.visible=true;
  if(i>=58&&i<=60){
   const m=yags[1],mode=i-58;
   if(mode===1||mode===0&&t>.686){
    const u=mode===1?2*t-1:-1;
    for(let j=0;j<404;j++){
     const r=.00347*sqrt(-2*Math.log(.01+.99*frac(j*.618)));
     const z=r*sin(j*2.4)*Math.hypot(.352,1.35*u-.19),y=.66*r*cos(j*2.4);
     c.push(HBT.local(m.x-z-.001,z,y));
    }
    pulse(excite,c,size);pulse(halo,line(-.075,0,58,d=>HBT.local(m.x,d)),size*.86);return;
   }
   if(mode===2&&t<.36){pulse(excite,swirl(HBT,m.x,f,.019),.00086);return}
   if(mode===0){
    const r=lerp(h0+4.032,m.x,ease(t,.36,.686));
    pulse(blueHead,line(r-.027,r,74,d=>HBT.at(d)),size*1.29);
    pulse(halo,line(x-.067,Math.min(x+.047,m.x-.024),55,d=>HBT.at(d)),size*.89);return;
   }
  }
  for(let j=0;j<183;j++){
   const z=frac(j/183+f),u=clamp(x+s.distance*.92*(z-.5),0,HBT.C);
   if(i<=56){
    a.push(HBT.at(u));b.push(R.at(exitS+u));
   }else if(i>=67){
    a.push(HBT.at(u));b.push([u-HBT.C,0,0]);
   }else{
    const d=.008*secondary(u-h0);
    a.push(HBT.local(u,d));b.push(HBT.local(u,-d));
   }
  }
  if(i===57||i===66)pulse(excite,swirl(HBT,(i===57?4.032:41.571)+h0,f,.03),.00133);
  if(i===68||i===69||i===70){
   for(let j=0;j<134;j++){
    const v=frac(j/134+f);
    c.push([-.595+.584*v,.006,-.0182]);c.push([-.595+.584*(1-v),-.006,-.0182]);
   }
   pulse(field,c,.00048*(.51+sepPulse(60*t-30)));
  }
  pulse(tail,a,size*.783);pulse(head,b,size*.72);
  packet(s,i>=69?.00094:.00242,i>=69?.008:.028);
 }
 function update(id,f,s){
  active.visible=!!s;for(const m of curves)m.visible=false;
  for(const c of channels){c.visible=false;c.count=0}
  for(const q of bends)q.roof.visible=!(s?.p===q.p&&Math.abs(s.x-q.m.s)<2.38);
  for(const m of yags){
   const v=m.k===1?s?.screen||0:0;
   m.slab.position.y=.079*(1-v);m.shaft.position.y=.114-.047*v;
  }
  cup.position.y=.088*(1-(s?.cup||0));
  if(!s)return;
  for(const {b,j,v,p}of slits)b.position.z=j*(.022+.004*(s.i===(p===HBT?64:v?26:25)?1-s.t:0));
  if(s.p===L)linac(s);else if(s.p===B)transport(s);else if(s.p===R)booster(s);else highBeam(s);
 }
 const tags='e⁻|0.3 ns|100 kV|WCM1|Bz|499.654 MHz|Δv|PRF1|9 + 31|2π/3|14 MeV|45 MW|φ|S1|BPM|S2|QT|K2|S3|150 MeV|ICT|FC|∫ I dt|LT|LAB1|STH|STV|LTB1|η|LTB2|Q11|SI|28QD|KI|WCM|7.5°|5 × RF|FODO|SF|75 mm|νₓ|DCCT|48 B|2 × 5|300|2 Hz|0.7 mm|3.5 GeV|720|3 × BP|KE|14QF|SP1|SP1|14QD|SP2.1|SP2.2|BPM1|PRF2|σ²|HT|HTB1|η|HTB2 · 3|STX|HTB4 · 5|BPM5|52 mrad|60 µs|60 µT·m|24.5 mm'.split('|');
 for(const [j,id]of feedStages.entries()){
  const s=feedState(id,1);mark(tags[j],tags[j],add(s.focus,[0,s.distance*.148,0]),id,id);
 }
 update('',0,null);
 return {body,active,update,rf,screens,stations,yags,bends,knives,quadrupoles,drivers,cavities,cup};
}
