import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,bunch,gate,injX,outX,secondary,alphaAt,sweep,delay,gun,dispersive,layout,feedLine as L,feedLBT as B,feedBooster as R,feedTR as HBT,feedDump,exitS,kickS,injS,Lq,Lbpm,Lcorr,Hq,Hbpm,Hcorrect,h0,hLimit,synS,synQ,synBPM} from './ssrl-feed.js';
import {clamp,lerp,unit,add,sub,mul,mix,ease,TAU,rad} from './ssrl-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('SPEAR3 · injector',null),active=group('SPEAR3 · injector motion',null);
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
  const pts=line(a,b,Math.ceil((b-a)*(p===R?3.6:8))+2,s=>p.at(s));
  const obj=kit.pipe(pts,r,silver,body);Object.assign(obj.material,glass(.17));
 }
 const barrel=wallShape(.76,1,TAU,12),band=wallShape(.84,1,TAU,10);

 function magnet(p,m){
  const hex=/^S[FD]$/.test(m.name),skew=m.name==='QS',n=hex?6:4;
  const dia=p===R&&[0,130.45,127.106].some(x=>Math.abs(m.s-x)<.04)?.216:p===R?.133:p===L?.081:.11;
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
 const gunHead=at('Gridded cathode · cathode',L,0);
 rod(gunHead,-.001,0,0,.0058,.002,copper,'x');
 for(let k=0;k<7;k++)rod(gunHead,-.005-k*.0046,0,0,k%2?.013:.0118,.00451,k%2?ceramic:steel,'x');
 face(gunHead,0,.0064,.00042,brass);
 kit.pipe(series(98,t=>[-.00237,.004*t*sin(TAU*4*t),.004*t*cos(TAU*4*t)]),.00032,copper,gunHead);
 const lip=wallShape(.24,1,PI);
 const g0=at('RF · π',L,0);
 for(const [j,c,l]of [[0,.013,.026],[1,.0525,.053]]){
  disk(g0,c,l-.003,.041,half,copper);
  disk(g0,c+l*.5,.002,.039,lip,brass);
  face(g0,c,.043,.002,j?marine:steel);
 }
 box(g0,.053,-.018,-.081,.031,.037,.117,navy);cover(g0,.049,.19);
 const toroid=(p,x,id)=>{
  const m=at(id,p,x);
  disk(m,0,.027,.033,whole,navy);face(m,0,.03,.006,copper);
  for(const k of sides)disk(m,k*.021,.009,.033,thin,silver);
  box(m,0,.041,0,.038,.029,.04,marine);rod(m,0,.063,0,.006,.023,brass,'y');
  stations.push({p,g:m,x});
 };
 const throat=at('α',L,gun.alpha);throat.rotateY(.860228);
 const magnetPlate=[];
 for(let j=0;j<32;j++){
  const v=(j+.5)/32;
  magnetPlate.push([0,-.014-.044*v,.205*v,.246,.013+.087*v,.00641,j%6?steel:brass]);
 }
 bank(throat,magnetPlate);
 bank(throat,[[0,-.142,.108,.321,.053,.235,navy],[.138,-.002,.109,.021,.294,.218,marine],[-.138,-.002,.109,.021,.294,.218,marine]]);
 const lid=bank(throat,magnetPlate.map(([x,y,...r])=>[x,-y,...r]));
 const jaw=box(throat,0,0,.193,.026,.026,.021,copper);
 rod(throat,0,0,.225,.005,.045,slate,'z');
 for(let j=0;j<3;j++)magnet(L,{name:'GT'+(j+1),s:[.239,.392,1.193][j],L:.108});
 const chopper=at('Travelling wave chopper',L,gun.chop);
 for(const j of sides)for(let k=0;k<18;k++){
  box(chopper,.023*k,.017*j,0,.019,.005,.052,k%3?brass:copper);
  box(chopper,.023*k,.036*j,-.019,.011,.034,.007,steel);
 }
 const slit=at('Chopper slit',L,gun.slit);
 for(const k of sides)box(slit,0,.021*k,0,.041,.029,.073,navy);
 const map=[gun.c1,gun.c2,gun.c3].map((x,i)=>['DLWG'+(i+1),x,gun.len,87]);
 for(const [k,[name,x,Lm,n]]of map.entries()){
  const g=at(name,L,x),r=[],t=[],l=Lm/n;
  for(let j=0;j<n;j++){
   const cell=j=>j*l;
   const a=.5*(cell(j)+cell(j+1)),span=cell(j+1)-cell(j);
   r.push([a,0,0,span-.0008,.054,.054,j%3?copper:brass]);
   t.push([a-.5*span,0,0,.002,.053,.053,j%6?brass:steel]);
  }
  bank(g,r,half);bank(g,t,lip);
  for(const j of sides){
   const shift=j<0?0:Lm;
   disk(g,shift,.012,.058,cut,steel);

   face(g,shift,.067,.004,marine);
   box(g,shift,.062,-.043,.059,.092,.061,navy);
   box(g,shift,.108,-.176,.059,.057,.269,steel);
   const rail=group('Support','feed',[shift-j*.76,.005,0],null,g);plinth(rail,.47,.216,.154);
  }
  rf.push({g,x,L:Lm,n});
 }
 const drivers=[];
 for(const [i,mid] of [5.106].entries()){
  const g=at('RF supply',L,mid),z=-.81;
  rod(g,0,-.103,z,.098,.714,brass,'y');
  for(let k=0;k<9;k++)rod(g,0,-.405+.081*k,z,.134,.051,k%2?steel:navy,'y');
  box(g,0,-.548,z,.417,.288,.392,slate);
  const ports=[gun.c1,gun.c2,gun.c3,1.3];
  box(g,0,.27,-.518,.058,.054,.605,steel);
  for(const s of ports){
   const off=s-mid;
   box(g,off/2,.27,-.228,Math.abs(off),.049,.064,brass);
   box(g,off,.19,-.228,.031,.123,.06,steel);
  }
  drivers.push(g);
 }

 const guide=[[1.3,-.228,.27],[1.3,-.692,.27]].map(([s,z,y])=>L.local(s,z,y));
 guide.push(L.local(.053,-.692,.27),L.local(.053,-.092,.27),L.local(.053,-.092,.046));
 kit.pipe(guide,.013,steel,body);
 pipe(L,.078,gun.alpha,.009);pipe(L,gun.exit,L.C,.009);pipe(B,0,4.611,.012);pipe(B,5.005,12.031,.012);
 pipe(R,1.13,7.126,.015);pipe(R,9.575,exitS-.389,.015);
 pipe(HBT,1.43,HBT.C-1.17,.015);
 const dump=at('Diagnostic',feedDump,4.02);
 for(let k=0;k<8;k++)disk(dump,k*.034,.03,.105,half,k%2?steel:navy);
 rod(dump,.182,0,0,.052,.174,copper,'x');pipe(feedDump,0,4,.013);
 const rails=[],knives=[],slits=[];
 function rail(p,x,id,length=.078,w=.054){
  const m=at(id,p,x);
  const shapes=[];
  for(const j of sides)shapes.push([0,j*w,0,length,w*.212,2.06*w,marine],[0,j*w*.68,0,length*.94,w*.27,w*1.32,copper]);
  shapes.push([0,0,-.948*w,length,2*w,.215*w,slate]);bank(m,shapes);rails.push(m);
 } function screen(p,x,k){
  const g=at('PRF',p,x);
  const slab=box(g,0,.079,0,.0014,.039,.042,0x7ec0b2);slab.rotation.y=PI/4;
  const shaft=rod(g,0,.114,0,.0036,.088,steel,'y');
  rod(g,0,0,-.089,.017,.049,slate,'z');box(g,0,0,-.133,.046,.046,.061,navy);
  screens.push({p,x,k,g,slab,shaft});
 }

 function bend(p,m){
  const r=p===R?.184:p===HBT?.162:.118;
  const g=at(m.name+' '+(p.mag.indexOf(m)+1),p,m.s),top=[],base=[];
  const w=p.heading(m.s),n=p===R?5:m.L<.55?9:14,len=m.L/n;
  for(let j=0;j<n;j++){
   const x=m.a+(j+.5)*len,dx=p.heading(x)-w,[u,,v]=sub(p.at(x),p.at(m.s));
   const a=u*cos(w)+v*sin(w),z=v*cos(w)-u*sin(w);
   for(const k of sides){
    const rows=k>0?top:base;
    const put=(off,y,l,h,d,c)=>rows.push([a-off*sin(dx),k*y,z+off*cos(dx),l,h,d,c,0,-dx]);
    put(.016,r*.791,len-.0012,r*.254,r*1.96,marine);
    put(0,r*.539,len,r*.192,r*1.43,brass);
    for(const a of p===R?sides:[p===B&&m.name==='B1'?1:-1])put(a*.882*r,r*.359,len,.735*r,.193*r,navy);
    if(p===R)for(const a of sides)put(a*.537*r,r*.457,len*.95,.046*r,.058*r,copper);
    for(let i=-2;i<=2;i++)put(i*.174*r,r*(.31+(0)),len,r*.205,r*.176,steel);
   }
  }
  const roof=bank(g,top);bank(g,base);plinth(g,Math.min(.93,m.L*.91),2*r,1.22*r);
  bends.push({g,p,m,roof});
 }

 for(const x of [5.718,9.196])rail(L,x,'Trim',.115);
 for(const m of B.mag.slice(0,3))bend(B,m);
 for(const [j,x]of Lq.entries())magnet(B,{s:x,L:.173,name:'Q'+(j+1)});
 for(const x of Lbpm)bpm(B,x);
 for(const x of Lcorr)rail(B,x,'Steering');
 toroid(B,1.312,'LTB charge');screen(B,2.143,0);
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
 for(const j of sides){rail(R,injS+j*.162,'KI',.30,.070);rail(R,kickS+j*.315,'KE',.60,.062)}
 for(const m of R.mag)bend(R,m);
 for(const [s,L,name]of synQ)magnet(R,{s,L,name});
 for(const [s,k]of synS)magnet(R,{s,L:.09,name:k>0?'SF':'SD'});
 for(const s of synBPM)bpm(R,s,.046);
 const girder=at('Chamber ribs',R,71.9);
 const ribs=Array.from({length:27},(_,j)=>[(j-13)*.0254,0,0,.003,.029,.029,j%5?silver:marine]);
 bank(girder,ribs,band);
 const cavities=[];
 for(const s of [layout.rf]){
  const rfbo=at('358.517 MHz',R,s),wall=[];cavities.push(rfbo);
 for(let k=-2;k<=2;k++)for(let j=0;j<17;j++){
  const r=.073+.185*(Math.sin(PI*(j+.5)/17))**.42;
  wall.push([k*.418+(j-8)*.02445,0,0,.02445,r,r,j===8?brass:copper]);
 }
 bank(rfbo,wall,half);
 for(const j of sides){
  disk(rfbo,1.05*j,.025,.14,cut,steel);
  disk(rfbo,1.13*j,.089,.061,thin,marine);
 }
 rod(rfbo,0,-.186,-.224,.055,.194,navy,'z');plinth(rfbo,1.357,.522,.301);
 }
 function raised(m,septum){
  const isLast=m.name==='B9V',thickness=isLast?.0025:.003;
  const top=[],bottom=[],n=24;
  // Place each slice on its local tangent. B2HV has both field components.
  for(let j=0;j<n;j++){
   const s=m.a+(j+.5)*m.L/n,g=at(m.name+' '+j,HBT,s),back=[],front=[],l=m.L/n;
   const push=(z,y,d,h,c)=>{(y>.001?front:back).push([0,y,z,l,h,d,c])};
   if(septum){
    const r=isLast?.004:.005;
    push(-r,0,thickness,.019,copper);push(.032,0,.009,.063,navy);
    push(-r-thickness*.74,0,.00091,.016,steel);
    for(const k of sides){
     push(.012,k*.011,.032,.009,marine);push(.014,k*.022,.024,.006,copper);
    }
   }else{
    for(const k of sides){
     push(k*.079,0,.021,.213,marine);push(k*.055,0,.012,.148,brass);push(k*.031,0,.022,.105,steel);
    }
    push(0,.113,.179,.028,navy);push(0,-.113,.179,.028,navy);
   }
   const upper=bank(g,front);bank(g,back);top.push(upper);bottom.push(g);
  }
  const roof={set visible(v){for(const c of top)c.visible=v}};
  if(septum)knives.push(bottom[0]);
  bends.push({p:HBT,m,g:bottom[0],roof});
 }
 for(const [j,m]of HBT.mag.entries()){
  if(j===0||j===9)raised(m,true);
  else if(m.dh)raised(m,false);
  else bend(HBT,m);
 }
 for(const [j,x]of Hq.entries())magnet(HBT,{s:x,L:j>=7?.54:.41,name:'Q'+(j+1)});
 for(const x of Hcorrect)rail(HBT,x,'Steering');
 for(const [j,x]of Hbpm.entries())bpm(HBT,x,j<7?.036:.023);
 toroid(HBT,25.724,'ACM');toroid(HBT,29.771,'ACM');
 const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const blueHead=particles(540,0x0976e4,.97,18),tail=particles(248,0xfb8019,.95),
  head=particles(320,0x00846b,.93),excite=particles(535,0xf9a32f),field=particles(552,indigo),
  halo=particles(320,0x009bc8,.73),white=particles(248,0x008681,.93,20),trail=particles(229,blue,.56),
  reject=particles(312,0xd33549,.85);


 const syn=path(line(0,R.C,1810,x=>R.at(x)),blue,.64);
 const nominal=path(line(5.87,10.26,145,x=>R.at(x)),navy,.68);
 const taken=path(line(layout.inS,injS,82,x=>R.local(x,injX(x))),teal);
 const ejected=path(line(kickS,exitS,191,x=>R.local(x,outX(x))),orange);

 const ref=path([[-5.2,0,0],[.515,0,0]],slate),axisT=path(line(hLimit-3.79,HBT.C,183,x=>HBT.at(x)),blue,.68);
 const alphaTrace=path(line(0,1,180,u=>alphaAt(u)),teal,.87);
 const elevation=path(line(0,HBT.C,522,s=>HBT.at(s)),orange,.73);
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

 function train(s,d,k=1){
  const a=[],b=[],c=[],size=radOf(s,.0029,.0068);
  for(let j=0;j<348;j++){
   const n=j%3-1,w=.00236*sqrt(frac(j*.381)),x=s.x-d*n*k+.017*(frac(s.f+j*.169)-.5);
   (n<0?a:n>0?b:c).push(s.p.local(x,s.off+w*sin(j*2.4),w*cos(j*2.4)));
  }
  pulse(head,a,size*.922);pulse(tail,b,size*.922);pulse(blueHead,c,size);
 }
 function linac(s){
  const {x,i,t,f}=s,size=radOf(s),a=[],b=[],c=[],d=[];
  if(i<4){
   for(let j=0;j<198;j++){
    const w=frac(j*.679+f),v=j*2.4,r=.004*sqrt(frac(j*.393));
    const z=r*cos(v),y=r*sin(v);
    b.push(L.local(.00025+.0016*w,z,y));
    const q=.0017*w+(x+.012)*w*w;
    if(i===0)a.push(L.local(.001*w,z,y));
    else if(cos(TAU*(f-w))>-.37)a.push(L.local(q,z,y));
    if(i>0)c.push(L.local(.004+.074*w,.013,.012*Math.cos(TAU*2*f)*Math.sin(TAU*w)));
   }
   pulse(blueHead,a,size*1.2);pulse(excite,b,size*.8);pulse(field,c,size*.79);return;
  }
  if(i===4){
   for(let j=0;j<462;j++){
    const u=frac(.478*f+j%7/7),q=x+.725*(u-.5)+.015*(frac(j*.186)-.5);
    if(q>gun.alpha)continue;
    a.push(L.local(q,.003*sin(j*2.4),.003*cos(j*2.4)));
   }
   pulse(blueHead,a,size);pulse(excite,swirl(L,x,f,.011),size*.82);return;
  }
  if(i<=10){
   alphaTrace.visible=true;
   const u=clamp((x-gun.alpha)/(gun.exit-gun.alpha));
   for(let j=0;j<206;j++){
    const k=frac(j*.683+f),w=j*2.4,r=.0024*sqrt(frac(.879*j));
    for(const [pol,row]of [[1,b],[-1,c]]){
     const h=pol*.087;
     row.push(alphaAt(k,h));
     const q=u+.012*pol*(1-u)+r*sin(w);
     row.push(add(alphaAt(q,h),[0,r*cos(w),0]));
    }
    const y=(x>=gun.exit?.001:.005)*cos(w);
    a.push(L.local(x+.00068*bunch((k-.5)*.04,x),r*sin(w),y));
   }
   pulse(head,b.slice(-234),size*.67);pulse(tail,c.slice(-234),size*.67);
   pulse(blueHead,a,size);
   if(i===8)pulse(reject,series(122,v=>alphaAt(.48+.04*frac(f+v),.104)),size*.884);
   return;
  }
  if(i<=14){
   const gateAt=(u,j,v)=>{
    const tau=delay(j),y=sweep(tau)*ease(u,gun.chop,gun.slit);
    if(!gate(tau)&&u>=gun.slit-.022)return;
    (gate(tau)?a:b).push(L.local(u,.0019*sin(v),y+.0012*cos(v)));
   };
   for(let j=-5;j<=5;j++)for(let k=0;k<26;k++){
    const u=lerp(1.22,2.491,frac(1.324*f-j*.0827+k*.00038));
    gateAt(u,j,j*2.739+k);
   }
   for(let j=0;j<166;j++){
    const u=frac(j/166+f),v=TAU*5*u;
    c.push(L.local(gun.chop+.42*(j/166),.007,.013*sin(v)));
   }
   pulse(blueHead,a,size);pulse(reject,b,size*.9);pulse(field,c,size*.883);
   pulse(trail,line(x-.046,x+.046,43,z=>L.at(z)),size*.54);return;
  }
  train(s,.10496935);
  if(i===15){
   for(const end of [gun.c1,gun.c2,gun.c3,1.3]){
    for(let j=0;j<125;j++){
     const u=frac(f+j/125);
     d.push(L.local(lerp(5.106,end,ease(u,.19,.87)),lerp(-.81,-.228,ease(u,0,.197)),lerp(.27,.083,ease(u,.877,1))));
    }
   }
  }else for(const m of rf){
   if(x<m.x-.115||x>m.x+m.L+.107)continue;
   for(let j=0;j<335;j++){
    const w=x+s.distance*.58*(j/335-.5);
    if(w<m.x||w>m.x+m.L)continue;
    const phi=TAU*((w-m.x)/.10497-4*f);
    d.push(L.local(w,.011+.004*cos(phi),.015*sin(phi)));
   }
  }
  if(i===18||i===21)pulse(excite,swirl(L,x,f,.028),.00133);
  pulse(field,d,i===15?.01:Math.min(size*.837,.0031));
 }
 function transport(s){
  const {i,x,t,f}=s,a=[],b=[],size=radOf(s,.00221,.0042);
  for(let j=0;j<173;j++){
   const u=frac(f+j/173),d=clamp(x+(u-.5)*s.distance*.96,0,B.C);
   const z=dispersive(d)*.012+.0025*sin(d*2.71)*sin(PI*t);
   if(i<31){
    a.push(B.local(d,z));b.push(B.local(d,-z));
   }else{nominal.visible=true;a.push(B.at(d));b.push(R.at(d-B.C+layout.inS))}
  }
  if(i===22)pulse(halo,line(.18,1.15,64,u=>feedDump.at(u)),.00197);
  if(i===23||i===26)pulse(excite,swirl(B,i===23?1.312:5.484,f,.032),.00136);
  pulse(head,a,size*.81);pulse(tail,b,size*.81);train(s,.105);
 }
 function booster(s){
  const {i,x,t,f}=s,a=[],b=[],c=[],d=[],size=radOf(s,.00221,.245);
  if(i<=34){
   taken.visible=nominal.visible=true;
   for(const k of sides)a.push(...swirl(R,injS+.162*k,f,.043));
   pulse(excite,a,.00111+.00154*(i===34?1-t:1));train(s,.105);return;
  }
  if(i<=40){
   for(let j=0;j<184;j++){
    const v=frac(f+j/184),w=x+s.distance*.941*(v-.5);
    const z=.009+.006*cos(w*TAU/6.6896),y=.018-z;
    a.push(R.local(w,z*cos(j*2.4),y*sin(j*2.4)));
    b.push(R.local(w,-z*cos(j*2.4),-y*sin(j*2.4)));
   }
   pulse(head,a,size*.64);pulse(tail,b,size*.64);packet(s,.0029,.028);
   if(i===39||i===40)pulse(excite,swirl(R,x,f,.028),.0014);
   return;
  }
  if(i===41||i===42){
   for(let j=0;j<510;j++){
    const k=Math.floor(j/102),w=(j%102)/102;
    c.push(R.local(layout.rf+(k-2)*.418+(w-.5)*.298,.032,.051*sin(PI*k+TAU*f*3)));
   }
   pulse(excite,c,.00443);train(s,.105,i===41?1:1-.92*t);return;
  }
  syn.visible=true;
  if(i<48){
   for(let j=0;j<128;j++){
    a.push(R.at(x-.025*j));b.push(R.at(x-.047*j));
   }
   for(const m of R.mag)for(let j=0;j<5;j++)d.push(R.local(m.a+m.L*(j+.5)/5,0,.163+s.E*.000179));
   pulse(head,a,size*.79);pulse(trail,b,size*.352);pulse(field,d,size*(.36+s.E/4333));
   if(i===45)for(let j=0;j<231;j++){
    const v=frac(j/231+f);c.push(R.local(71.898+.122*cos(TAU*v),.022*sin(TAU*v),.019));
   }
   if(c.length)pulse(excite,c,.000963);
  }else{
   ejected.visible=i>48;
   for(let j=0;j<170;j++){
    const u=frac(j/170+f),z=lerp(kickS,exitS,u);
    c.push(R.at(z));d.push(R.local(z,i>48?outX(z):0));
   }
   pulse(halo,c,Math.min(size*.704,.00334));pulse(trail,d,Math.min(size*.61,.00302));
   if(i===49)for(const k of sides)a.push(...swirl(R,kickS+.315*k,f,.041));
   if(a.length)pulse(excite,a,.00134+.0011*sin(PI*t)**2);
  }
  packet(s,clamp(.0014*s.distance,.00161,.218),clamp(.102*s.distance,.01,2.11));
 }
 function highBeam(s){
  const {x,i,t,f}=s,size=radOf(s,.00227,.00467),a=[],b=[],c=[];
  if(i<58){elevation.visible=syn.visible=true;ejected.visible=i<=53}
  if(i>62)ref.visible=axisT.visible=true;
  for(let j=0;j<175;j++){
   const u=clamp(x+s.distance*.87*(frac(f+j/175)-.5),0,HBT.C);
   if(i<58){a.push(HBT.at(u));b.push(R.at(exitS+u))}
   else if(i>=66){a.push(HBT.at(u));b.push([u-hLimit,0,0])}
   else{const dz=.016*secondary(u);a.push(HBT.local(u,dz));b.push(HBT.local(u,-dz))}
  }
  if(i===64||i===65||i===60)pulse(excite,swirl(HBT,x,f,.022),.00128);
  if(i===52||i===53||i>=67){
   const m=HBT.mag[i<54?0:9];
   for(let j=0;j<209;j++){
    const u=frac(j/209+f),z=m.a+(Math.floor(j/19)+.5)*m.L/11;
    c.push(HBT.local(z,-.002+.020*frac(u*11),.0048));
   }
   pulse(field,c,Math.min(size*.881,.00152));
  }
  pulse(head,b,size*.703);pulse(tail,a,size*.681);packet(s,i>=67?.000959:.00227,i>=67?.008:.024);
 }
 function update(id,f,s){
  active.visible=!!s;for(const m of curves)m.visible=false;
  for(const c of channels){c.visible=false;c.count=0}
  for(const q of bends)q.roof.visible=!(s?.p===q.p&&Math.abs(s.x-q.m.s)<2.38);
  lid.visible=!(s?.p===L&&s.i<=11);
  if(!s)return;
  if(s.p===L)linac(s);else if(s.p===B)transport(s);else if(s.p===R)booster(s);else highBeam(s);
 }
 const tags='e⁻|½|2 MeV|RF|2856 MHz|α|G|Δs|δ|α|Δt|TW|Δy|3|350 ps|5045|2π/3|DLWG 1|CH|DLWG 2|120 MeV|Δφ|41.569°|∫ I dt|Q1|Q2 · Q3|BPM|57.755°|ΔB|Q6|23.337°|SI|Δx|KI|200 ns|11.25°|5 × 2.25°|QF|S|BPM|Δx|358.52 MHz|3 → 1|160|10 Hz|0.2 mm|3 GeV|372|260 ns|4 mrad|Δx|EJS|Bx|EJS|B1V|B2HV|BTS|B3|B4 · B5|B6|Q6F|B7H|Q8 · Q9|8.792°|BPM8|BPM9|−8.792°|2.5 mm|B9V|20.5 mm'.split('|');
 for(const [j,id]of feedStages.entries()){
  const s=feedState(id,1);mark(tags[j],tags[j],add(s.focus,[0,s.distance*.148,0]),id,id);
 }
 update('',0,null);
 return {body,active,update,rf,screens,stations,bends,knives,quadrupoles,drivers,cavities};
}
