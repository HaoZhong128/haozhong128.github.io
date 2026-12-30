import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,bunch,gate,screenShot,injX,outX,scan,eta,gun,dispersive,layout,feedLine as L,feedLBT as B,feedBooster as R,feedTR as HBT,feedDump,exitS,kickS,injS,Lq,Lbpm,Lscm,LIct,lbtSlit,Hq,Hblm,Hbpm,Hscm,Hict,Hcorrect,hLimit,synC,synS,synQ} from './sls-feed.js';
import {clamp,lerp,unit,add,sub,mul,mix,ease,TAU,rad} from './sls-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('SLS 2.0 · injector',null),active=group('SLS 2.0 · injector motion',null);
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
  const dia=p===R&&Math.abs(m.s)<4?.078:p===R?.133:p===L?.081:.11;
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
 const grid=at('120 ps · grid',L,gun.grid),gridset=[];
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



 toroid(L,gun.wcm,'WCM');
 const shb=at('SPB · 500 MHz',L,gun.shb);
 disk(shb,0,.156,.139,half,copper);
 for(const k of sides){
  disk(shb,.077*k,.013,.134,cut,brass);disk(shb,.053*k,.057,.024,cut,brass);
 }
 rod(shb,0,-.091,-.119,.022,.13,navy,'z');
 const lip=wallShape(.27,1,PI);
 const map=[['TWB1',gun.b1,gun.l1,4],['TWB2',gun.b2,gun.l2,16],['AC1',gun.c1,gun.len,156],['AC2',gun.c2,gun.len,156]];
 for(const [k,[name,x,Lm,n]]of map.entries()){
  const g=at(name,L,x),r=[],t=[],l=Lm/n;
  for(let j=0;j<n;j++){
   const a=(j+.5)*l;
   r.push([a,0,0,l-.0008,.054,.054,j%3?copper:brass]);
   t.push([a-.5*l,0,0,.002,.053,.053,j%6?brass:steel]);
  }
  bank(g,r,half);bank(g,t,lip);
  for(const j of sides){
   const shift=j<0?0:Lm;
   disk(g,shift,.012,.058,cut,steel);
   if(k<2)continue;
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
  const ports=[i?gun.c2:gun.c1,i?gun.b2:gun.b1];
  box(g,0,.27,.3,.058,.054,1.07,steel);
  for(const s of ports){
   const off=s-mid;
   box(g,off/2,.27,-.228,Math.abs(off),.049,.064,brass);
   box(g,off,.19,-.228,.031,.123,.06,steel);
  }
  drivers.push(g);
 }

 coil(.236,.076,.061);coil(.326,.076,.061);
 const wind=[];
 for(let j=0;j<32;j++){
  const x=.65+j*.087;
  if(x>1.94&&x<2.21)continue;
  for(let k=0;k<5;k++)wind.push([x+(k-2)*.013,0,0,.012,.078,.078,k===0||k===4?steel:j%2?marine:teal]);
 }
 bank(at('Axial winding · 31',L,0),wind,half);
 toroid(L,gun.ict,'ICT1');toroid(L,gun.ict2,'ICT2');
 for(const [i,x]of [7.866,8.215,8.564].entries())magnet(L,{name:'QL'+(i+1),s:x,L:.204});
 pipe(L,.076,L.C,.0092);pipe(B,0,15.12,.011);pipe(R,1.717,exitS-.08,.013);pipe(R,exitS+.875,R.C-1.52,.013);
 pipe(HBT,1.454,hLimit-.988,.0123);pipe(feedDump,0,feedDump.C,.011);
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
    put((p===R?1:-1)*.882*r,r*.359,len,.735*r,.193*r,navy);
    for(let i=-2;i<=2;i++)put(i*.174*r,r*(.31+(p===R?(m.name==='BF'?.022:-.016)*i:0)),len,r*.205,r*.176,steel);
   }
  }
  const roof=bank(g,top);bank(g,base);plinth(g,Math.min(.93,m.L*.91),2*r,1.22*r);
  bends.push({g,p,m,roof});
 }

 for(const m of B.mag.slice(0,2))bend(B,m);
 jaw(lbtSlit,false);
 for(const x of Lq)magnet(B,{s:x,L:.18,name:x<2?'QA':x<6?'QB':x<13?'QC':'QI'});
 for(const x of Lbpm)bpm(B,x);
 for(const [k,x]of Lscm.entries())screen(B,x,k);
 for(const [k,x]of LIct.entries())toroid(B,x,'ICT-'+(k+1));
 screen(L,gun.sm,4);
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
 edge(B,B.mag[2],-1,.064);
 rail(R,injS,'KIN',.658,.043);
 for(const m of R.mag)bend(R,m);
 for(const [s,L,name]of synQ)magnet(R,{s,L,name});
 for(const [s,k]of synS)magnet(R,{s,L:.2,name:k>0?'SF':'SD'});
 for(const x of synC){
  if(x===.193||Math.abs(x-kickS)<.57||Math.abs(x-layout.rf)<.6)continue;
  const g=at('H/V',R,x),a=[];
  for(const j of sides)for(let i=0;i<2;i++){
   const u=i?0:j*.048,v=i?j*.048:0;
   a.push([0,u,v,.112,i?.092:.024,i?.024:.092,marine],[0,u*.73,v*.73,.089,i?.053:.011,i?.011:.053,brass]);
  }
  bank(g,a);
 }
 rail(R,kickS,'KEX',1,.047);
 const rfbo=at('500 MHz',R,layout.rf),wall=[];
 for(let j=0;j<23;j++){
  const r=.057+.143*(Math.sin(PI*(j+.5)/23))**.19;
  wall.push([(j-11)*.017,0,0,.0171,r,r,j%5?copper:brass]);
 }
 bank(rfbo,wall,half);
 for(const j of sides){
  disk(rfbo,.198*j,.021,.09,cut,steel);
  disk(rfbo,.244*j,.091,.046,thin,marine);
 }
 rod(rfbo,0,-.146,-.187,.039,.202,navy,'z');plinth(rfbo,.597,.407,.249);
 toroid(R,180,'Current');bpm(R,235.061);
 edge(HBT,HBT.mag[0],1,.063,.0075);
 for(const m of HBT.mag.slice(1,4))bend(HBT,m);
 for(const [s,L,name]of Hq)magnet(HBT,{s,L,name});
 for(const [k,s]of Hcorrect.entries()){
  rail(HBT,s,k%2?'CV':'CH',.087,.041);
  if(k%2)rails.at(-1).rotateX(PI/2);
 }
 toroid(HBT,Hict,'ICT');
 for(const [k,x]of Hbpm.entries())bpm(HBT,x,k===6?.015:.031,k===6?'Witness':'Stripline '+(k+1));
 for(const [k,x]of Hscm.entries())screen(HBT,x,k);
 for(const [k,x]of Hblm.entries()){
  const g=at('BLM '+(k+1),HBT,x);
  box(g,0,.077,.205,.142,.293,.077,navy);
  box(g,0,.082,.153,.101,.171,.021,jade);
  for(const k of sides)kit.pipe([[.043*k,.082,.226],[.09*k,.06,.276],[.063*k,-.271,.367]],.003,orange,g);
 }
 for(const m of HBT.mag.slice(4,6)){
  const g=at(m.name,HBT,m.s),blocks=[];
  for(let j=0;j<10;j++)for(const k of sides){
   blocks.push([.0349*(j-4.5),k*.023,.021,.0339,.033,.069,k>0?red:marine],
    [.0349*(j-4.5),k*.045,.023,.0349,.011,.076,steel]);
  }
  blocks.push([0,0,.062,.347,.102,.018,navy],[0,0,-.012,.348,.015,.002,steel]);bank(g,blocks);
 }
 rail(HBT,hLimit-.492,'DC trim',.176,.012);
 // Y3 foil is measured from the storage reference, not the curved ray.
 const y3=at('Y3',HBT,HBT.C);
 bank(y3,[[-.15,0,-.00167,.30,.008,.00066,copper],[-.15,0,-.00117,.30,.008,.00034,steel],
  [-.15,0,.015,.30,.024,.004,navy],[-.15,-.007,.006,.30,.006,.015,marine],
  [-.15,-.0048,.005,.30,.0014,.011,brass]]);
 const cap=bank(y3,[[-.15,.007,.006,.30,.006,.015,marine],[-.15,.0048,.005,.30,.0014,.011,brass]]);
 bends.push({g:y3,p:HBT,m:HBT.mag.at(-1),roof:cap});knives.push(y3);
 const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const blueHead=particles(540,0x0976e4,.97,18),tail=particles(248,0xfb8019,.95),
  head=particles(320,0x00846b,.93),excite=particles(535,0xf9a32f),field=particles(552,indigo),
  halo=particles(320,0x009bc8,.73),white=particles(248,0x008681,.93,20),trail=particles(229,blue,.56),
  reject=particles(312,0xd33549,.85);


 // Deterministic emission times with 120 ps Gaussian FWHM.
 const launched=series(228,(u,j)=>clamp(120/2.35482*sqrt(-2*Math.log((j+.5)/228))*sin(j*2.4),-179,179));
 const syn=path(line(0,R.C,1810,x=>R.at(x)),blue,.64);
 const nominal=path(line(-1,2.43,145,x=>R.at(x)),navy,.68);
 const taken=path(line(layout.inS,injS,82,x=>R.local(x,injX(x))),teal);
 const ejected=path(line(kickS,exitS,191,x=>R.local(x,outX(x))),orange);

 const ref=path([[-2.57,0,0],[.372,0,0]],slate),axisT=path(line(hLimit-1,HBT.C,183,x=>HBT.at(x)),blue,.68);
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
    if(i===0||i===1&&launched[j]>s.delay)continue;
    const z0=gun.grid+.009*((180-launched[j])/360)**2;
    const w=i===1?gun.grid+.009*((s.delay-launched[j])/360)**2:lerp(z0,gun.gap-.000018*launched[j],s.q);
    const envelope=1-.48*ease(w,0,.063);
    a.push(L.local(w,z*envelope,y*envelope));
   }
   pulse(excite,c,size*1.7);pulse(blueHead,a,size*2.25);
   pulse(field,line(-.005,.005,61,z=>L.local(gun.grid,z,.0055)),size*(.46+gateOpen));
   return;
  }
  if(i===3||i===9||i===16)pulse(excite,swirl(L,[gun.wcm,gun.ict,gun.ict2][i===3?0:i===9?1:2],f,.029),.00137);
  if(i>=4&&i<=9){
   for(let j=0;j<405;j++){
    const u=frac(j*.06312)-.5,w=bunch(180*u,x),z=j*2.4+TAU*f,r=.0034*sqrt(frac(j*.437));
    (u<-.176?a:u>.176?b:c).push(L.local(x-.000427*w,r*sin(z),r*cos(z)));
   }
   pulse(head,a,size);pulse(tail,b,size);pulse(blueHead,c,size);
  }else packet(s,.0032,.028);
  if(i===4||i===5){
   for(let j=0;j<50;j++)for(const k of sides){
    d.push(L.local(gun.shb-.039+.078*frac(j/50+f),.014*k,.006*sin(j)));
   }
  }
  for(const m of rf){
   if(x<m.x-.384||x>m.x+m.L+.207)continue;
   const lambda=m.L/m.n*(m.n===16?2.25:3);
   for(let j=0;j<336;j++){
    const w=x+s.distance*.58*(j/335-.5);
    if(w<m.x||w>m.x+m.L)continue;
    const a=TAU*((w-m.x)/lambda-4*f);
    d.push(L.local(w,.012+.006*cos(a),.017*sin(a)));
   }
  }
  if(i===11||i===13)for(let j=0;j<179;j++){
   const a=frac(j/179+f),w=x+.32*(a-.5),r=.009+.016*(a-.5)**2;
   (j%2?b:c).push(L.local(w,r*sin(a*TAU*6),r*cos(a*TAU*6)));
  }
  if(i===11||i===13){pulse(halo,b,.00151);pulse(tail,c,.0014)}
  pulse(field,d,Math.min(.0034,size*.713));
 }
 function transport(s){
  const {i,x,t,f}=s,a=[],b=[],c=[],bad=[],size=radOf(s,.00224,.004);
  const aperture=.007;
  for(let j=0;j<200;j++){
   const u=frac(f+j/200),d=clamp(x+(u-.5)*s.distance*1.038,0,B.C);
   const z=dispersive(d)*.0065,w=.0067*cos(1.07*d);
   if(i===19||i===20||i===21||i===22||i===23){
    a.push(B.local(d,z));b.push(B.local(d,-z));
    if(i===21&&d<=lbtSlit)bad.push(B.local(d,z*2.95));
   }else if(i===18||i===24){
    a.push(B.local(d,w));b.push(B.local(d,-w));
   }else if(i===26){
    nominal.visible=true;a.push(B.at(d));b.push(R.at(d-B.C+layout.inS));
   }else c.push(B.at(d));
  }
  if(i===21)for(let j=0;j<64;j++)bad.push(B.local(lbtSlit-.016,.012+.008*frac(j*.774),.008*sin(j*2.41+f*TAU)));
  if(i===25)pulse(field,swirl(B,14.601,f,.031),.00155);
  pulse(reject,bad,size*.873);pulse(head,b,size*.82);pulse(tail,a,size*.82);pulse(halo,c,size*.73);
  packet(s,.0028,.022);
 }
 function booster(s){
  const {i,x,f,t}=s,a=[],b=[],c=[],size=radOf(s,.0023,.319);
  if(i<29){taken.visible=nominal.visible=true;pulse(excite,swirl(R,injS,f,.037),.00177)}
  if(i>=29&&i<=34){
   for(let j=0;j<172;j++){
    const v=frac(j/172+f),d=x+s.distance*1.23*(v-.5),u=d-5.82;
    const z=.009+.006*sin(u*1.222),y=.009-.006*sin(u*1.222);
    for(const k of sides)(k<0?a:b).push(R.local(d,k*z*cos(j*PI),k*y*sin(j*PI/2)));
    if(i===32)c.push(R.local(12.583,.05*sin(TAU*v),.05*cos(TAU*v)));
   }
   pulse(head,a.slice(0,172),size*.79);pulse(tail,b.slice(0,172),size*.79);pulse(field,c,size*.8);
  }
  if(i===35||i===36){
   for(let j=0;j<193;j++)for(const k of sides){
    const u=frac(f*2+j/193),d=90+(u-.5)*.316;
    c.push(R.local(d,k*.022,.023*(i===36?s.work/s.voltage:sin(TAU*(u-f)))));
   }
   pulse(excite,c,size*.91);
  }
  if(i>=37&&i<=41){
   syn.visible=true;
   const k=clamp(s.distance/130,.006,1);
   for(let j=0;j<211;j++)a.push(R.at(x-9.1*k*j/210));
   for(const m of R.mag)for(let j=0;j<5;j++)b.push(R.local(m.a+m.L*j/5,0,.14+s.E*.000182));
   pulse(tail,a,size*.738);pulse(field,b,size*(.337+s.E/4356));
   if(i===39)pulse(excite,swirl(R,180,f,.031),.00143);
   if(i===41){
    for(let j=0;j<375;j++){
     const theta=j*2.4,r=.0034*sqrt(frac(j*.379));
     c.push(R.local(x+.009*(frac(f+j*.632)-.5),sqrt(s.ex.x)*r*sin(theta),sqrt(s.ex.y)*r*cos(theta)));
    }
    pulse(blueHead,c,size*1.25);return;
   }
  }
  if(i>=42){
   ejected.visible=syn.visible=true;
   for(let j=0;j<195;j++){
    const d=lerp(kickS,exitS,frac(j/195+f));
    a.push(R.local(d,outX(d)));b.push(R.at(d));
   }
   pulse(tail,a,Math.min(size*.7,.0037));pulse(head,b,Math.min(size*.65,.0034));
   if(i===42)pulse(excite,swirl(R,kickS,f,.038),.00173);
  }
  packet(s,clamp(.0013*s.distance,.00219,.25),clamp(.113*s.distance,.013,2.69));
 }
 const yags=screens.filter(m=>m.p===HBT);
 function highBeam(s){
  const {i,x,t,f}=s,a=[],b=[],c=[],size=radOf(s,.0024,.0045);
  if(i===45)ejected.visible=syn.visible=true;
  if(i>=60)ref.visible=axisT.visible=true;
  if(i>=50&&i<=52||i>=54&&i<=56){
   const q=i<53?0:1,mode=i-50-4*q,station=yags[q].x;
   const impact=mode===1||mode===0&&t>.684;
   if(impact){
    // Physical dimensions in mm. Separate the two contributions to SCRM2 in colour.
    const shot=screenShot(q,s.lens);
    for(const [delta,height,sign] of shot){
     const z=delta*.001,y=height*.001;
     const h=q?sign>0?a:b:c;
     h.push(HBT.local(station-z-.001,z,y));
    }
    const r=Math.min(.000126,size);
    pulse(head,a,r);pulse(tail,b,r);pulse(excite,c,r);
    if(i===55){
     const beta=screenShot(1,0,0);
     pulse(white,beta.slice(0,169).map(([z,y])=>HBT.local(station-z*.001-.001,z*.001,y*.001-.0025*t)),r*.69);
    }
    pulse(halo,line(-.079,0,65,d=>HBT.local(station,d)),size*.78);return;
   }
   if(mode===2&&t<=.40){pulse(excite,swirl(HBT,station,f,.017),.00087);return}
   if(mode===0){
    const d=lerp(q?13.43:9.197,station,ease(t,.37,.684));
    pulse(blueHead,line(d-.031,d,78,z=>HBT.at(z)),size*1.16);
    pulse(halo,line(x-.067,Math.min(x+.052,station-.025),51,z=>HBT.at(z)),size*.814);return;
   }
  }
  for(let j=0;j<194;j++){
   const d=clamp(x+s.distance*(frac(j/194+f)-.5),0,HBT.C);
   if(i>=47&&i<=57){
    const z=.00094*eta(d);
    a.push(HBT.local(d,z));b.push(HBT.local(d,-z));
   }else if(i===58||i===59){
    const z=.001*(.46-.124*(d-18.812));
    a.push(HBT.local(d,z*(1-(i===59?t:0))));b.push(HBT.at(d));
   }else if(i>=60){
    a.push(HBT.at(d));b.push([d-HBT.C,0,0]);
   }else a.push(HBT.at(d));
  }
  if(i===46||i===48||i===49||i===62){
   const z=i===46?3.49:i===48?7.961:i===49?Hict:hLimit+.013;
   pulse(excite,swirl(HBT,z,f,i===62?.012:.031),i===62?.000433:.00127);
  }
  pulse(tail,a,size*.769);pulse(head,b,size*.694);
  packet(s,i>=62?.000574:.00274,i>=62?.005:.029);
 }
 // Cut the local shell only. The feed magnet bank uses a shared material.
 const cutaways=[];
 for(const g of body.children){
   if(!['120 ps · grid','90 kV','WCM','Axial lens','SPB · 500 MHz','TWB1','TWB2'].includes(g.name))continue;
   if(g.name==='Axial lens'&&g.position.distanceTo(new T.Vector3(...L.at(0)))>1.3)continue;
   g.traverse(m=>{
    if(!m.isMesh||m.material.transparent)return;
    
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
   const v=m.k===(s?.i<53?0:1)?s?.screen||0:0;
   m.slab.position.y=.079*(1-v);m.shaft.position.y=.114-.047*v;
  }
  if(!s)return;
  if(s.p===L)linac(s);else if(s.p===B)transport(s);else if(s.p===R)booster(s);else highBeam(s);
 }
 const tags='e⁻|120 ps|90 kV|WCM|SPB|Δt|TWB1|TWB2|3 GHz|ICT1|2π/3|Bz|AC1|QL|AC2|100 MeV|ICT2|SM-5|QA|BY|η|HS|BI|QC|QI|ICT|YIN|Δz|KIN|QF|BD|BF|SD|H/V|120°|500 MHz|ΔE|h = 450|3 Hz|I|2.7 GeV|εₓ · εᵧ|KEX|BF-6D|BD-6E|YEX|BPM1|B1|BPM2|ICT|SCRM1|σₓ|YAG|B2 · B3|SCRM2|σδ|OTR|QC|BPM5 · 6|Δx′|Y12|DC|BPM7|QA|Y3|1 mm|7 mm'.split('|');
 for(const [j,id]of feedStages.entries()){
  const s=feedState(id,1);mark(tags[j],tags[j],add(s.focus,[0,s.distance*.148,0]),id,id);
 }
 update('',0,null);
 return {body,active,update,rf,screens,stations,cutaways,channels,curves,blueHead,excite,yags,bends,knives,quadrupoles,drivers};
}
