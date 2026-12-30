import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {feedStages,feedState,bunch,gate,sourceParticle,current,deltaS,injX,outX,betaWave,durationAt,gun,dispersion,phase,SR} from './sirius-feed.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as HBT,tsShot,layout,exitS,kickS,injS,section} from './sirius-feed-orbit.js';
import {clamp,lerp,unit,add,sub,mul,mix,ease,TAU,rad} from './sirius-time.js';
const {sin,cos,sqrt,PI}=Math;
const {steel,silver,navy,slate,brass,orange,teal,blue,cyan,violet}=colors;
const red=0xbc4859,copper=0xcb7836,marine=0x1c5c99,dark=0x19385c,ceramic=0xf7eed9,jade=0x078679,indigo=0x7152ab;
const line=(a,b,n,fn)=>series(n,(u,j)=>fn(lerp(a,b,u),j));
export function buildFeed(kit,root,mark=()=>{}){

 const H=tools(kit,root),{T,group,box,rod,flange,shell,channel,pulse,trace,glass}=H;
 const body=group('Sirius · injector',null),active=group('Sirius · injector motion',null);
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
  const dia=p===R?.133:p===L?.081:.118;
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
 const grid=at('1 ns · grid',L,gun.grid),gridset=[];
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


 // Use longitudinal markers for the first lenses, SHB and each winding.
 for(const [x]of L.list.Lens)coil(x,.068,.050);
 const main=at('SHB · 500 MHz',L,gun.shb);
 disk(main,0,.156,.139,half,copper);
 for(const k of sides){
  disk(main,.077*k,.013,.134,cut,brass);disk(main,.053*k,.057,.024,cut,brass);
 }
 rod(main,0,-.091,-.119,.022,.13,navy,'z');
 const bun=at('S-band · buncher',L,gun.begin);
 const ribs=[],lip=wallShape(.27,1,PI);
 for(let i=0;i<44;i++){
  const m=(gun.finish-gun.begin)/44;
  ribs.push([m*(i+.5),0,0,m-.0007,.047,.047,i%3?copper:brass]);
 }
 bank(bun,ribs,half);
 for(const v of section){
  const g=at('AccStr '+v.n,L,v.x),r=[],t=[];
  const n=84,l=.299792458/(18*.499654);
  for(let j=0;j<n;j++){
   const a=(j-(n-1)/2)*l;
   r.push([a,0,0,l-.00073,.054,.054,j%3?copper:brass]);
   t.push([a-.5*l,0,0,.003,.053,.053,j%6?brass:steel]);
  }
  bank(g,r,half);bank(g,t,lip);
  for(const j of sides){
   disk(g,1.402*j,.057,.065,cut,steel);
   face(g,1.406*j,.067,.004,marine);
   box(g,j*1.4,.062,-.043,.059,.092,.061,navy);
   box(g,j*1.4,.108,-.176,.059,.057,.269,steel);
   const rail=group('Support','feed',[j*.972,.005,0],null,g);plinth(rail,.47,.216,.154);
  }
  rf.push({g,v});
 }
 const drivers=[];
 for(const [i,mid] of [6.301,13.75].entries()){
  const g=at('RF supply',L,mid),z=.814;
  rod(g,0,-.103,z,.098,.714,brass,'y');
  for(let k=0;k<9;k++)rod(g,0,-.405+.081*k,z,.134,.051,k%2?steel:navy,'y');
  box(g,0,-.548,z,.417,.288,.392,slate);
  const ports=[section[i*2].x+.955,section[i*2+1].x-1.4];
  box(g,0,.27,.3,.058,.054,1.07,steel);
  for(const s of ports){
   const off=s-mid;
   box(g,off/2,.27,-.228,Math.abs(off),.049,.064,brass);
   box(g,off,.19,-.228,.031,.123,.06,steel);
  }
  drivers.push(g);
 }
 const winding=wallShape(.812,1,PI),coils=[];
 for(const q of L.devices.filter(m=>m.name.startsWith('Slnd'))){
  const x=q.s;
  for(let j=0;j<6;j++)coils.push([x+(j-2.5)*.0126,0,0,.0107,.083,.083,j===0||j===5?slate:q.name.slice(-2)%2?marine:teal]);
 }
 bank(at('Solenoid packages',L,0),coils,winding);
 pipe(L,.074,L.C,.0092);pipe(B,0,18.862,.013);pipe(R,.042,exitS-.04,.0183);pipe(R,exitS+.628,R.C-.572,.0183);
 pipe(HBT,.611,26.366,.0173);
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
 for(const p of [L,B,R,HBT])for(const m of p.devices){
  const id=m.name,x=m.s;
  if(/^Q|^S[FD]$/.test(id))magnet(p,m);
  if(id==='BPM')bpm(p,x,p===R?.06:.041);
  if(id==='Scrn'&&!(p===HBT&&x>26))screen(p,x,m.k);
  if(['FCT','ICT','DCCT'].includes(id))toroid(p,x,id);
  if(id==='SlitV'||id==='SlitH')jaw(x,id==='SlitV');
  if(['CHV','CV','CH','TuneShkr','TunePkup','GSL'].includes(id)&&!(id==='CH'&&p===L))rail(p,x,id,p===R?.113:.054,p===L?.084:.064);
  if(id==='InjKckr'||id==='EjeKckr')rail(p,x,id,m.L,.102);
 }
 // The booster has 50 dipoles with a built-in field gradient. Each
 // yoke follows the local tangent through the segmented field model.
 function bend(p,m){
  const r=p===R?.184:p===HBT?.162:.118;
  const g=at(m.name+' '+(m.k+1),p,m.s),top=[],base=[];
  const w=p.heading(m.s),n=m.L<.55?9:14,len=m.L/n;
  for(let j=0;j<n;j++){
   const x=m.a+(j+.5)*len,dx=p.heading(x)-w,[u,,v]=sub(p.at(x),p.at(m.s));
   const a=u*cos(w)+v*sin(w),z=v*cos(w)-u*sin(w);
   for(const k of sides){
    const rows=k>0?top:base;
    const put=(off,y,l,h,d,c)=>rows.push([a-off*sin(dx),k*y,z+off*cos(dx),l,h,d,c,0,-dx]);
    put(.016,r*.791,len+.0001,r*.254,r*1.96,marine);
    put(0,r*.539,len,r*.192,r*1.43,brass);
    put(.882*r,r*.359,len,.735*r,.193*r,navy);
    for(let i=-2;i<=2;i++)put(i*.174*r,r*(.31+(p===R?.013*i:0)),len,r*.205,r*.176,steel);
   }
  }
  const roof=bank(g,top);bank(g,base);plinth(g,Math.min(.93,m.L*.91),2*r,1.22*r);
  bends.push({g,p,m,roof});
 }
 function partition(p,m,z){
  const n=11;
  for(let i=0;i<n;i++){
   const x=m.a+(i+.5)*m.L/n,g=at(m.name,p,x),l=m.L/n;
   bank(g,[[0,-.028,.012*z,l,.027,.064,marine],
    [0,.013,.007*z,l,.005,.043,brass],[0,-.011,.007*z,l,.004,.041,brass],
    [0,0,z*.025,l,.036,.004,navy]]);
   if(!m.name.endsWith('F')&&p!==B)bank(g,[[0,0,-z*.023,l,.031,.004,copper]]);
  }
 }
 for(const p of [L,B,R,HBT])for(const m of p.mag){
  if(m.name==='Spect'||m.name==='B')bend(p,m);
  else partition(p,m,m.name.startsWith('Eje')?-1:1);
 }
 for(const [p,s,L,z]of [[R,-.25,.50,.018],[R,exitS+.28865,.5773,-.0145]]){
  const b=at('Septum blade',p,s);knives.push(box(b,0,0,z,L,.018,.0015,copper));
 }
 const blade=group('TS · SI blade','feed',[-.25,0,layout.wall],null,body);
 knives.push(box(blade,0,0,0,.5,.019,.0012,copper));
 const petra=at('PETRA · 5 cells',R,layout.rf);
 for(let j=-2;j<=2;j++){
  const x=j*.30;
  disk(petra,x,.224,.212,half,copper);
  disk(petra,x,.018,.228,half,steel);
  for(const side of sides){
   disk(petra,x+side*.12,.031,.191,lip,brass);
   disk(petra,x+side*.139,.026,.069,cut,navy);
  }
 }
 rod(petra,0,0,-.212,.074,.29,steel,'z');plinth(petra,.938,.392,.318);
 const channels=[],curves=[];
 const particles=(n,c,a=.9,o=14)=>{const q=channel(active,c,n,a,o);channels.push(q);return q;};
 const path=(pts,c,opacity=.76)=>{const q=trace(active,pts,c,opacity);curves.push(q);return q;};
 const blueHead=particles(540,0x0976e4,.97,18),tail=particles(424,0xfb8019,.95),
  head=particles(424,0x00846b,.93),excite=particles(672,0xf9a32f),field=particles(672,indigo),
  halo=particles(320,0x009bc8,.73),white=particles(248,0x008681,.93,20),trail=particles(229,blue,.56),
  reject=particles(312,0xd33549,.85);


 const syn=path(line(0,R.C,1810,x=>R.at(x)),blue,.64);
 const nominal=path(line(-1,2.43,145,x=>R.at(x)),navy,.68);
 const taken=path(line(.001,injS,82,x=>R.local(x,injX(x))),teal);
 const ejected=path(line(kickS,exitS,191,x=>R.local(x,outX(x))),orange);
 const ref=path([[-1.9,0,0],[.75,0,0]],slate),axisT=path(line(24,HBT.C,83,x=>tsShot(x)),blue,.54);
 const radOf=(s,k=.0023,max=.65)=>clamp(s.distance*k,.000053,max);
 const swirl=(p,x,t,r,n=120)=>series(n,u=>p.local(x+.006*sin(TAU*5*(u+t)),r*sin(TAU*u),r*cos(TAU*u)));
 const tube=(p,d,z=0,y=0)=>p===HBT?tsShot(d,z,y):p.local(d,z,y);
 function packet(s,r=.0031,depth=.036){
  const {x,p,f}=s;
  const a=series(149,(u,j)=>{
   const v=frac(u+1.17*f)-.5,angle=j*2.4,rho=r*sqrt(frac(j*.681))*sqrt(1-3.84*v*v);
   return tube(p,x+v*depth,s.off+rho*sin(angle),rho*cos(angle));
  });
  pulse(blueHead,a,radOf(s,.00285)*(1+1.17*ease(s.distance,90,280)));
 }
 function source(s){
  const {x,i,t,f}=s,a=[],b=[],c=[];
  if(i<3){
   for(let j=0;j<224;j++){
    const ang=j*2.4,r=.0047*sqrt(frac(j*.73)),z=r*sin(ang),y=r*cos(ang);
    if(i===0&&j>=Math.max(1,224*t)||i===2&&j<224*s.q)continue;
    c.push(L.local(.000027+(.0001+.00186*frac(j*.186+f))*t**(i===0?1:0),z,y));
   }
   if(i>0)for(let j=0;j<330;j++){
    const d=sourceParticle(s,j);if(d==null)continue;
    const r=.0047*sqrt(frac(.614*j))*(1-.319*ease(d,0,gun.gap)),ang=j*2.4;
    a.push(L.local(d,r*sin(ang),r*cos(ang)));
   }
   pulse(excite,c,.000137);pulse(blueHead,a,radOf(s,.00341,.000273));
   if(i===1)for(let j=0;j<65;j++)b.push(L.local(gun.grid,.0057,(j/64-.5)*.009));
   if(i===2)for(const k of sides)for(let j=0;j<65;j++)b.push(L.local(.052-.042*frac(j/65+1.3*f),k*.009,0));
   pulse(field,b,i===1?.000055+.000163*gate(s.delay):.000241);return;
  }
  if(i===3)pulse(excite,swirl(L,.20,f,.027),.00048+.00111*current(2*t-1));
  const radius=radOf(s,.00216,.0026);
  for(let j=0;j<330;j++){
   const u=j/329,d=sourceParticle(s,j);
   const rho=.0032*sqrt(frac(.614*j)),a0=j*2.4+(x-gun.gap)*2.36;
   (u<1/3?a:u<2/3?b:c).push(L.local(d,rho*sin(a0),rho*cos(a0)));
  }
  pulse(head,a,radius);pulse(blueHead,b,radius);pulse(tail,c,radius);
  const waves=[];
  if(i===3)return;
  if(i===4||i===5){
   for(const j of sides)for(let k=0;k<114;k++){
    const u=frac(k/114+2*f);
    waves.push(L.local(gun.shb+.056*(u-.5)*(i===4?sin(TAU*(t-.5)*.8/SR.period):sin(TAU*t)),j*.012,0));
   }
  }else{
   for(let k=0;k<219;k++){
    const u=frac(f+k/219),ang=u*TAU*4;
    waves.push(L.local(x+.342*(u-.5),.015*sin(ang),.015*cos(ang)));
   }
  }
  pulse(field,waves,radius*.813);
 }
 function linac(s){
  const {x,i,f,t}=s,a=[],b=[],c=[];
  packet(s,.0031,.025);
  if(i===17){pulse(excite,swirl(L,17.924,f,.032),.00123);return}
  if(i===18){
   pulse(head,line(17.97,L.C,143,u=>L.at(u)),.00203);
   pulse(field,line(18.175,L.C,78,u=>L.local(u,0,.017)),.00256);
   return;
  }
  if(i===13||i===16||i===9){
   for(let k=0;k<155;k++)for(const j of sides){
    const u=frac(f+k/155),v=TAU*u*(i===9?2.2:.84),z=x+.85*(u-.5);
    if(i===9)a.push(L.local(z,j*.017*cos(v),j*.017*sin(v)));
    else{a.push(L.local(z,j*(.011+.006*cos(v))));b.push(L.local(z,0,j*(.011-.006*cos(v))))}
   }
   pulse(head,a,.00168);pulse(tail,b,.00141);return;
  }
  for(const g of section){
   const spacing=.299792458/(18*.499654);
   for(let k=0;k<84;k++){
    const d=g.x+(k-41.5)*spacing;
    if(Math.abs(d-x)>.47*s.distance)continue;
    const sign=cos(TAU*((i===10?t-.5:2*f)-k/3));
    for(let h=0;h<6;h++)(sign>0?a:b).push(L.local(d-.012*sign*h/5,0,.009));
   }
  }
  pulse(excite,a,radOf(s,.0023,.0035));pulse(field,b,radOf(s,.0023,.0035));
 }
 function transport(s){
  const {i,x,p,t,f}=s,a=[],b=[],c=[],w=radOf(s,.0022,.022);
  if(i===30){nominal.visible=taken.visible=true}
  packet(s,.00295,.028);
  for(let j=0;j<181;j++){
   const u=frac(j/181+1.5*f),d=lerp(x-.55*s.distance,x+.55*s.distance,u);
   if(i<=22){
    for(const k of sides){
     const z=k*dispersion(d)*.0194,y=k*.0105;
     if(i===21&&d<2.6315)a.push(B.local(d,z));
     if(i===22&&d<3.427)b.push(B.local(d,0,y));
    }
    c.push(B.local(d,.0031*sin(j*1.37),.0025*cos(j*1.18)));
   }else if(i===29){
    const ang=j*2.4,r=clamp((d-18.701)/.087);
    const z=.013*cos(ang),y=.004*sin(ang)+.58*z*(1-r);
    c.push(B.local(d,z,y));
   }else if(i===30){
    if(d<=B.C)c.push(B.local(d,-.0015,0));
   }else{
    const q=.006*cos(4*d),u=.009+q;
    for(const k of sides)a.push(B.local(d,k*u,0));
    for(const k of sides)b.push(B.local(d,0,k*(.018-u)));
   }
  }
  if(i===19||i===28)pulse(excite,swirl(B,i===19?.824:17.636,f,.035),.0012);
  pulse(tail,a,w);pulse(head,b,w);pulse(halo,c,w);
  if(i===21||i===22){
   pulse(reject,sides.map(k=>i===21?B.local(2.6315,k*.0106):B.local(3.427,0,k*.0105)),.00145);
  }
 }
 function crossSection(s,p,x,second=false){
  const {t,f,ex}=s,a=[],b=[],c=[];
  const mm=second?.012:.019;
  const [h,v]=second?s.shot.rms:deltaS(s.dtime);
  // Project onto a beam-normal readout after correcting for the 45° slab.
  const sample=(z,y)=>tube(p,x,z,y);
  for(let j=0;j<364;j++){
   const q=2.4*j,r=2*sqrt((j+.5)/364);
   if(second){
    const [z,y]=s.shot.points[j];a.push(sample(z*mm,y*mm));
   }else a.push(tube(p,x+.0076*(frac(.62*j+f)-.5),r*mm*h*cos(q),r*mm*v*sin(q)));
   if(j<120){
    const k=j/119*TAU;
    b.push(sample(2*mm*h*cos(k),2*mm*v*sin(k)));
    c.push(sample(2*mm*.372*cos(k),2*mm*.328*sqrt(.032)*sin(k)));
   }
  }
  pulse(blueHead,a,second?.000219:radOf(s,.00271,.00104));pulse(head,b,second?.00032:.00054);pulse(tail,c,second?.00024:.00034);
 }
 function ring(s){
  const {x,i,t,f,wide}=s,a=[],b=[],c=[];
  const size=radOf(s,.00303,.85);
  syn.visible=true;
  if(i>=47&&i<=50){crossSection(s,R,x);return}
  if(i<34){
   nominal.visible=taken.visible=true;
   const u=lerp(.49,2.49,t);
   for(let j=0;j<155;j++){
    const q=frac(j/155+f),d=4.3*q;
    a.push(R.local(d,injX(d)));
    b.push(R.at(d));
   }
   pulse(tail,a,radOf(s,.0021));pulse(head,b,radOf(s,.0018));
   if(i===32)pulse(field,swirl(R,injS,f,.069),.00232);
  }
  if(i===34||i===35||i===36||i===38||i===39){
   for(let j=0;j<212;j++){
    const u=frac(j/212+1.37*f),v=x+(.92*s.distance)*(u-.5);
    if(i===34||i===35){
     const z=(j%5-2)*.024;
     if(v>5.4&&v<6.84)c.push(R.local(v,z,.079*(frac(1.43*f+.126*j)-.5)*(1-z*2.16)));
    }
    const k=i===36?1+.66*cos(TAU*(u-.5))**2:1;
    for(const side of sides){
     a.push(R.local(v,.010*side*betaWave(v)*k));
     b.push(R.local(v,0,.010*side*betaWave(v,-1)));
    }
   }
   pulse(tail,a,size*.66);pulse(head,b,size*.66);pulse(field,c,size*.81);
  }
  if(i===37||i===40||i===45){
   const m=i===37?12.881749:i===40?32.583247:341.211466;
   for(let k=0;k<174;k++){
    const d=frac(k/174+f)*.627-.31,z=.012*(i===45?0:phase(32*t,.204));
    a.push(R.local(d+x,z));
   }
   pulse(head,a,.00112);pulse(excite,swirl(R,m,f,.047),i===45?.0004+.0024*t:.0023);
  }
  if(i===41||i===42){
   for(let j=-2;j<=2;j++)for(const k of sides){
    const e=cos(TAU*(f*1.53-.5*j));
    for(let d=0;d<43;d++)(e>0?a:b).push(R.local(layout.rf+j*.30-.091*e*d/43,k*.029,0));
   }
   pulse(excite,a,.00347);pulse(field,b,.00347);
  }
  if(i===43||i===44||i===46){
   const y=clamp(s.distance/250,.042,1);
   for(let j=0;j<211;j++){
    const u=j/210;a.push(R.at(x-12.5*y*u));if(j%6===0)b.push(R.at(x-u*27*y));
   }
   for(const m of R.mag)for(let j=0;j<8;j++)c.push(R.local(m.a+j*.196,0,.21+s.E*.000153));
   pulse(tail,a,size*.656);pulse(halo,b,size*.452);pulse(field,c,Math.min(.371,size*.519)*(.253+s.E/3088));
  }
  if(i>=51){
   ejected.visible=true;
   const n=lerp(kickS-.38,exitS,t);
   for(let j=0;j<179;j++){
    const u=frac(f+j/179),d=lerp(kickS,exitS,u);
    a.push(R.local(d,outX(d)));b.push(R.at(d));
   }
   pulse(tail,a,Math.min(.00335,size*.77));pulse(head,b,Math.min(.00335,size*.75));
   if(i===51)pulse(field,swirl(R,kickS,f,.068),.00157+.0015*sin(PI*t)**2);
  }
  packet(s,clamp(.0009*s.distance,.00246,.28),clamp(.107*s.distance,.015,2.37));
 }
 const yag=screens.find(q=>q.p===HBT&&q.k===0);
 const readout=new T.Group();active.add(readout);
 const screenPos=z=>vec(tsShot(yag.x,z));
 const normal=vec(HBT.axis(yag.x,[-1,0,0]));
 readout.position.copy(screenPos(0));readout.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
 const panel=(w,h,c,order)=>{
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
   color:c,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,toneMapped:false}));
  m.renderOrder=order;readout.add(m);
 };
 panel(.043,.033,0x3c617d,1);panel(.0425,.0325,0xf3f9fd,2);
 // A quarter millimetre per division with the same 12x transverse scale.
 for(let i=-6;i<=6;i++)for(const axis of [0,1]){
  if(axis&&Math.abs(i)>5)continue;
  const p=i*.003,r=axis?.021:.016;
  const l=kit.line(axis?[[-r,p,0],[r,p,0]]:[[p,-r,0],[p,r,0]],0x50799c,readout,i?.18:.58);
  Object.assign(l.material,{transparent:true,depthWrite:false,depthTest:false});l.renderOrder=3;
 }
 function highBeam(s){
  const {i,x,t,f}=s,a=[],b=[];
  if(i===54||i===55){syn.visible=true;ejected.visible=true}
  if(i>=63)ref.visible=axisT.visible=true;
  if(i===57&&f>=.64){
   crossSection(s,HBT,yag.x,true);
   return;
  }
  if(i===58&&t<.36){
   pulse(excite,swirl(HBT,yag.x,f,.016),.00078);return;
  }
  if(i===56||i===62)pulse(excite,swirl(HBT,i===56?3.128:23.101,f,.031),.00145);
  for(let j=0;j<184;j++){
   const u=frac(j/184+f),d=clamp(x+(u-.5)*.94*s.distance,0,HBT.C);
   if(i>=59&&i<=61){
    const z=.015*Math.sin(PI*d/25)**2;
    a.push(tsShot(d,z));b.push(tsShot(d,-z));
   }else if(i>=63){
    a.push(tsShot(d));b.push([d-HBT.C,0,0]);
   }else if(i!==57)a.push(tsShot(d));
  }
  const sz=radOf(s,.00196,.0074);
  pulse(tail,a,sz);pulse(head,b,sz);
  if(i===57){
   const d=x;
   pulse(blueHead,line(Math.max(3.08,d-.029),d,67,z=>tsShot(z)),radOf(s,.00268));
   pulse(halo,[s.point],radOf(s,.00232));
  }else packet(s,.00283,i>64?.012:.027);
 }
 // Inspect only solids along the view axis. Static envelopes are built once.
 const cutaways=[],caster=new T.Raycaster(),sight=caster.ray,origin=new T.Vector3(),direction=new T.Vector3();
 body.updateMatrixWorld(true);
 body.traverse(m=>{
  if(!m.isMesh||m.material.transparent||m.parent===gunHead)return;
  const bounds=new T.Box3().setFromObject(m);
  if(m.parent===yag.g)bounds.min.y-=.079;
  cutaways.push({m,bounds});
 });
 function reveal(s){
  const local=s&&s.distance<300;
  if(local){direction.fromArray(s.direction);origin.fromArray(s.focus);sight.set(origin,direction);caster.near=1e-7;caster.far=s.distance;}
  for(const {m,bounds} of cutaways){
   const along=!!local&&bounds.distanceToPoint(origin)<s.distance&&sight.intersectsBox(bounds);
   const open=along&&(m===yag.slab||m===yag.shaft||caster.intersectObject(m,false).length>0);
   if(open&&m.material===mat)m.material=mat.clone();
   if(open!==m.material.transparent){
    m.material.transparent=open;m.material.opacity=open?.215:1;m.material.depthWrite=!open;
   }
  }
 }
 function update(id,f,s){
  reveal(s);
  active.visible=!!s;readout.visible=s?.i===57&&s.f>=.64;for(const m of curves)m.visible=false;
  for(const c of channels){c.visible=false;c.count=0}
  for(const q of bends)q.roof.visible=!(s?.p===q.p&&Math.abs(s.x-q.m.s)<2.38);
  const v=s?.i===57?ease(s.f,.047,.244):s?.i===58?1-ease(s.t,0,.32):0;
  yag.slab.position.y=.079*(1-v);yag.shaft.position.y=.114-.047*v;
  if(!s)return;
  if(s.p===L){if(s.i<9)source(s);else linac(s)}
  else if(s.p===B)transport(s);
  else if(s.p===R)ring(s);
  else highBeam(s);
 }
 const tags=['EGun','1 ns','90 kV','ICT','SHB','6 ×','Lens','Bun','Δt','Solenoid','S-band','AccStr 1','AccStr 2','QF1','AccStr 3','150 MeV','QF3','ICT','Spect','BPM','QD1 · QF1','SlitH','SlitV','B1','QD2A','QD2B','B2','B3','FCT · ICT','QS','InjSept','QF','InjKckr','BO','B','∂B/∂x','SF','TuneShkr','QD','50 × B','TunePkup','P5Cav','499.654 MHz','BO · SI','2 Hz','DCCT','3 GeV','QD','ν₁ · ν₂','εₓ · εᵧ','σₓ','EjeKckr','7.2°','Δx','EjeSeptF','EjeSeptG','ICT','YAG','QF1B','B1','B2','B3','828 · 864','InjSeptG 1','InjSeptG 2','InjSeptF','SI'];
 for(const [j,id]of feedStages.entries()){
  const s=feedState(id,1);
  mark(tags[j],tags[j],add(s.focus,[0,s.distance*.148,0]),id,id);
 }
 update('',0,null);
 return {body,active,update,rf,blueHead,channels,cutaways,screens,stations,yag,readout,bends,knives,quadrupoles,drivers};
}
