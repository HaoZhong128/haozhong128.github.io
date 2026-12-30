import {BO,PAR,injStations as Z,alphaAxis,linacAxis,gunAxis,ptbAxis,sections,extractionPath,capturePath,rfPitch,alphaSlice,arc,gunTrain,gunGate} from './aps-injector.js';
import {add,sub,mul,mix,unit,clamp,smooth,fraction} from './aps-time.js';
const PI=Math.PI,blue=0x116bc4,teal=0x00877d,rf=0x8344c3,amber=0xe6841e,
 navy=0x234362,steel=0x94aec3,ice=0xd0deea,iron=0x537590,coil=0xd38245,
 brass=0xefaf61,bend=0x276ba3,pole=0x233f59,red=0xb5465d;
const span=(n,a,b,fn)=>Array.from({length:n},(_,i)=>fn(a+(b-a)*i/(n-1)));
const slope=(at,s)=>unit(sub(at(s+.0005),at(s-.0005)));
const side=d=>[d[2],0,-d[0]];
const radial=(p,d,x,y,z=0)=>add(p,add(mul(side(d),x),add([0,y,0],mul(d,z))));
export function buildInjector(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),beam=new T.Group();
 root.name='APS · RG2 / linac / PAR / booster';beam.name='APS · injector packets';
 kit.equipment.add(root);kit.beam.add(beam);
 const pose=new T.Object3D(),piece=new T.Object3D(),matrix=new T.Matrix4();
 const parts=new Map(),hw=[],routes=[],guides=[],batches={};
 const geo={
  b:new T.BoxGeometry(1,1,1),
  c:new T.CylinderGeometry(1,1,1,14).rotateX(PI/2),
  shell:new T.CylinderGeometry(1,1,1,16,1,true,-PI/2,PI).rotateX(PI/2),
  post:new T.CylinderGeometry(1,1,1,12)
 };
 // Batch by geometry and chapter. Per-instance colours preserve the copper
 // windings, exposed pole faces and steel bases without a draw per pole.
 function frame(p,d,id,zone='linac'){
  pose.position.fromArray(p);pose.rotation.set(0,Math.atan2(d[0],d[2]),0);pose.updateMatrix();
  const local=pose.matrix.clone();
  function make(shape,x,y,z,w,h,l,c,az=0,cap=false){
   const key=[id,zone,shape,cap].join('/');
   if(!parts.has(key))parts.set(key,{id,zone,shape,cap,items:[]});
   piece.position.set(x,y,z);piece.rotation.set(0,0,az);piece.scale.set(w,h,l);piece.updateMatrix();
   parts.get(key).items.push([matrix.multiplyMatrices(local,piece.matrix).clone(),c]);
  }
  const box=(x,y,z,w,h,l,c,az=0,cap=false)=>make('b',x,y,z,w,h,l,c,az,cap);
  const half=(z,r,l,c,cap=false)=>make('shell',0,0,z,r,r,l,c,cap?PI:0,cap);
  const collar=(z,r,l,c)=>{half(z,r,l,c);half(z,r,l,c,true);};
  const cyl=(x,y,z,r,l,c)=>make('c',x,y,z,r,r,l,c);
  const post=(x,y,z,r,h,c)=>make('post',x,y,z,r,h,r,c);
  const support=(z,w,h=.43)=>{
   box(0,-h,z,w,.061,.22,iron);box(0,-h-.145,z,.102,.25,.125,steel);box(0,-h-.29,z,w,.055,.3,navy);
  };
  return {box,cyl,post,half,collar,support,p,d,id,zone};
 }
 const at=(fn,s,id,zone)=>frame(fn(s),slope(fn,s),id,zone);
 function finish(){
  for(const [key,{id,zone,shape,cap,items}]of parts){
   const mat=new T.MeshStandardMaterial({roughness:.39,metalness:.36,side:shape==='shell'?T.DoubleSide:T.FrontSide});
   const mesh=new T.InstancedMesh(geo[shape],mat,items.length);mesh.name=key;mesh.userData.chapter=id;
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c));});
   root.add(mesh);hw.push({mesh,zone,cap});
  }
  parts.clear();
 }
 function vacuum(points,id,zone,r=.063,opacity=.42){
  const tube=kit.pipe(points,r,steel,root);tube.name=id+' · vacuum';tube.userData.chapter=id;
  Object.assign(tube.material,{transparent:true,opacity,depthWrite:false});routes.push({mesh:tube,zone,opacity});
 }
 function guide(points,ids,c=blue,opacity=.7,depth=false){
  const line=kit.line(points,c,beam,opacity);line.material.depthTest=depth;line.material.depthWrite=false;line.renderOrder=8;
  guides.push({line,ids:ids.split(' ')});return line;
 }
 function quad(g,l,col,r=.224,n=4){
  const {box,collar}=g;
  for(let i=0;i<n;i++){
   const a=(i+.5)*2*PI/n,cap=Math.cos(a)>.04;
   const bar=(offset,w,h,L,c)=>box(-Math.sin(a)*r*offset,Math.cos(a)*r*offset,0,r*w,r*h,l*L,c,a,cap);
   bar(.945,1.68*Math.tan(PI/n),.237,1,col);bar(.62,.395,.58,.96,pole);
   bar(.655,.659,.285,.755,coil);bar(.34,.46,.124,.88,steel);
  }
  collar(-l*.49,r*.307,.022,ice);collar(l*.49,r*.307,.022,ice);
 }
 function steer(g,l,col=teal){
  for(const up of [-1,1]){
   g.box(0,up*.121,0,.265,.072,l,col,0,up>0);g.box(0,up*.076,0,.213,.018,l*.98,coil,0,up>0);
  }
  g.box(.125,0,0,.042,.21,l,iron);
 }
 function dipole(g,length,scale=1,color=bend){
  for(const h of [-1,1]){
   g.box(0,h*.255*scale,0,.765*scale,.16*scale,length,color,0,h>0);
   g.box(0,h*.14*scale,0,.61*scale,.089*scale,length*.88,coil,0,h>0);
   g.box(0,h*.102*scale,0,.33*scale,.066*scale,length*.98,pole,0,h>0);
  }
  g.box(-.366*scale,0,0,.081*scale,.62*scale,length,iron);
  for(const z of [-.33,.33])g.support(z*length,.76*scale,.38*scale);
 }
 function pulsar(g,length,septum=false,blade=.13){
  const {box,support}=g,w=septum?.57:.37;
  for(const h of [1,-1]){
   box(0,h*.186,0,w,.085,length,septum?iron:teal,0,h>0);
   box(0,h*.114,0,w*.77,.044,length*.94,brass,0,h>0);
  }
  for(const z of [-.443,.443])box(-w*.47,0,length*z,.065,.31,.04,navy);
  if(septum)box(blade,0,0,.022,.195,length*.93,coil);
  support(0,w+.087,.27);
 }
 function bpm(g,l=.132){
  for(const z of [-.45,.45])g.collar(z*l,.123,.021,steel);
  g.collar(0,.102,l*.7,brass);g.box(.106,0,0,.09,.084,l*.69,iron);
 }
 function rfTank(g,e,isBo){
  const n=isBo?5:e.id==='RF1'?1:2,r=isBo?.44:e.id==='RF1'?.36:.283;
  const {box,cyl,collar,post,support}=g,len=.81*e.length/n;
  for(let i=0;i<n;i++){
   const z=len*(i-(n-1)/2);
   collar(z,r*.95,.944*len,coil);collar(z,r,.65*len,brass);
   collar(z,r*.78,.967*len,rf);collar(z+len*.48,r*.68,.036,iron);
  }
  for(const away of [-1,1]){
   collar(e.length*.454*away,.156,.094,steel);cyl(.59*r*away,-.88*r,0,.027,e.length,iron);
  }
  post(.81*r,.93*r,0,.084,.23,iron);box(.81*r,.93*r+.145,0,.16,.096,.227,rf);
  support(0,r*2+.04,r+.062);
 }
 // Two thermionic gun branches. The short return arc inside the alpha yoke
 // starts and finishes at the same mouth, distinct from a 90° elbow.
 const origin=gunAxis(0);
 for(const dx of [0,-3.55]){
  const gun=t=>add(gunAxis(t),[dx,0,0]),active=dx===0;
  const g=at(gun,Z.gunS,'gun','gun');
  const {box,cyl,collar,support}=g;
  cyl(0,0,-.146,.111,.237,navy);cyl(0,0,-.038,.09,.051,brass);
  cyl(0,0,-.005,.062,.012,active?0xdf5923:iron);
  for(const z of [-.239,-.182,-.119,-.044])collar(z,.131,.022,steel);
  for(const [z,len]of [[.083,.15],[.304,.251]]){
   collar(z,.165,len,coil);collar(z,.15,len*.958,brass);
   for(const h of [-1,1])collar(z+h*.456*len,.18,.02,steel);
   collar(z,.108,len*.865,0xd48c51);
  }
  box(.167,.016,.287,.174,.091,.162,iron);box(.278,.016,.287,.07,.126,.19,brass);
  support(.13,.367,.23);
  const kc=at(gun,-1.929,'gun','gun');steer(kc,.3,teal);
  kc.box(.208,0,.432,.169,.348,.115,navy);kc.box(.134,0,.432,.038,.329,.12,coil);
  for(const [i,s]of [-1.297,-1.046,-.708,-.418].entries()){
   const q=at(gun,s,'gun','gun');quad(q,.098,i%2?red:teal,.16);if(i%2)q.support(0,.38,.206);
  }
  for(const s of [-2.131,-1.379,-.846])bpm(at(gun,s,'gun','gun'),.083);
  const a=frame(gun(0),[1,0,0],'alpha','alpha');
  for(const h of [-1,1]){
   a.box(.252,h*.18,-.248,1.07,.238,.98,red,0,h>0);
   a.box(.252,h*.093,-.248,.9,.082,.85,coil,0,h>0);
   a.box(.252,h*.067,-.248,.814,.044,.802,pole,0,h>0);
  }
  a.box(.254,0,-.734,1.01,.483,.077,iron);a.support(-.287,1.22,.347);
  vacuum([gun(Z.gunS+.4),gun(0)],'gun','gun',.043);
 }
 vacuum([[origin[0]-3.55,0,origin[2]],origin],'alpha','alpha',.053);
 for(const m of [-1,0,1])guide(span(120,0,1,t=>alphaAxis(t,m)),'alpha',m===1?blue:m===-1?teal:steel,m?.62:.53);
 guide(span(25,Z.gunS,0,gunAxis),'gun alpha',blue,.45);
 const glow=kit.cylinder(...gunAxis(.003+Z.gunS),.062,.009,brass,beam,'z');
 glow.rotation.y=Math.atan2(slope(gunAxis,0)[0],slope(gunAxis,0)[2]);glow.material.emissive.set(0xea6415);
 const fieldArrows=[];
 for(let i=0;i<3;i++){
  const a=kit.arrow(gunAxis(-2.222),mul(slope(gunAxis,0),-1),.266,rf,beam);
  a.position.y=(i-1)*.045;a.setLength(.26,.053,.024);fieldArrows.push(a);
 }
 // Hollow, cutaway travelling-wave structures. Ribs are grouped in the
 // display. A three-way set of SLED modules feeds L2, L4 and L5.
 const lin=x=>linacAxis(x);
 for(const [start,end,id]of [[Z.alphaX,Z.l2End,'linac'],[Z.l2End,Z.chicaneEnd,'chicane'],[Z.chicaneEnd,Z.parX,'ltp']]){
  const ps=span(105,start,end,lin);vacuum(ps,id,'linac');guide(ps,id,blue,.56);
 }
 for(const [j,x]of [-112.1,-111.67,-111.19,-110.78,-110.21,-82.86,-82.06,-81.14,-80.55,-79.87].entries()){
  const g=at(lin,x,x<-93?'linac':'ltp');quad(g,.182,j%2?teal:red,.228);g.support(0,.58,.31);
 }
 for(const {a,b,name,index} of sections){
  const id=name==='L2'?'linac':'ltp',g=at(lin,a,id),h=b-a;
  const {box,cyl,collar,support}=g;
  collar(h/2,.213,h,coil);collar(h/2,.165,h*.99,brass);
  for(let i=0;i<26;i++){
   const z=(i+.5)*h/26;
   collar(z,.227,.021,i%4===0?iron:brass);collar(z,.126,.025,coil);
  }
  for(const u of [-1,1])cyl(u*.236,-.075,h/2,.022,h,steel);
  for(const z of [.105,h-.105]){support(z,.67,.34);box(.26,0,z,.176,.109,.168,bend);}
  box(1.23,.015,.105,1.83,.112,.116,brass);box(2.157,.015,.105,.176,.188,.183,iron);
  if(index===1){
   const driver=at(lin,a+5.33,id),b0=driver.box,p0=driver.post;
   b0(2.16,.015,0,.113,.115,10.485,coil);b0(2.93,-.52,0,1.63,.122,1.72,navy);
   for(const z of [-.443,.443]){p0(2.8,.07,z,.32,1.044,steel);p0(2.8,.58,z,.275,.067,brass);}
   b0(2.49,.015,0,.629,.152,.186,iron);b0(3.087,.015,0,.859,.135,.194,brass);
   p0(3.52,.027,0,.207,1.14,coil);
   for(let i=0;i<6;i++)p0(3.52,i*.148-.243,0,.265,.067,bend);
  }
 }
 for(const x of [-93.2,-90.3,-87.35,-84.45])dipole(at(lin,x,'chicane'),.905,1.36);
 for(const x of [-94.33,-89.55,-83.17,-48.45,-45.97,-41.3])bpm(at(lin,x,x<-84?'chicane':'ltp'));
 const blade=at(lin,-88.85,'chicane');
 blade.box(-.553,0,0,.607,.47,.146,navy);blade.box(-.283,0,0,.073,.383,.16,amber);
 blade.box(-.915,0,0,.178,.25,.258,steel);blade.support(0,1.28,.31);
 guide(span(58,Z.l2End,-88.85,x=>linacAxis(x,1)),'chicane',amber,.72);
 const flag=at(lin,-88.16,'chicane');flag.collar(0,.17,.18,steel);flag.post(.026,.279,0,.104,.314,iron);
 flag.box(0,.351,0,.306,.132,.132,navy);
 dipole(at(lin,Z.ltp,'ltp'),.93);
 vacuum([lin(Z.ltp-.37),[Z.ptb1,0,Z.linZ]],'ltp','linac',.053,.28);
 for(const x of [-47.63,-43.18,-42.63,-40.27,-38.25])quad(at(lin,x,'ltp'),.26,x<-41?teal:red);
 const link=x=>ptbAxis(x);
 vacuum(span(62,Z.parX,Z.boJoinX,link),'ptb','ptb');
 for(const x of [Z.ptb1,Z.ptb2])dipole(at(link,x,'ptb'),.79,1.12);
 for(const [i,x]of [-31.59,-30.81,-28.43,-26.93,-24.34,-22.67,-19.78,-18.37].entries()){
  const g=at(link,x,'ptb','ptb');quad(g,.251,i%2?teal:red,.237);g.support(0,.64,.314);
 }
 for(const x of [-32.34,-29.27,-23.74,-19.04])bpm(at(link,x,'ptb','ptb'));
 guide(span(84,0,1,extractionPath),'ptb',blue,.72);
 guide(span(88,0,1,capturePath),'boCapture',blue,.78);
 // PAR and the booster use separate lattice integrations and opposite senses.
 for(const ring of [BO,PAR]){
  const bo=ring===BO,zone=bo?'bo':'par',id=bo?'boRamp':'parStack';
  const ps=span(bo?521:244,0,ring.C,ring.at);
  vacuum(ps,id,zone,bo?.096:.059,.49);
  guide(ps,bo?'boRamp boSync boCapture':'parStack parRF ptb',blue,.54);
  for(const e of ring.elements){
   const chapter=bo?(e.kind==='kicker'||e.kind==='septum'?'boCapture':id):
    e.kind==='rf'?'parRF':e.id==='EK'?'ptb':id;
   const g=frame(ring.at(e.s),ring.dir(e.s),chapter,zone);
   const l=e.length;
   if(e.kind==='bend'){
    // The PAR magnets bend 45°. Their faces follow the actual path, rather
    // than straight boxes bridging the vacuum arc.
    const n=bo?3:7;
    for(let i=0;i<n;i++){
     const s=e.s+l*((i+.5)/n-.5);
     const seg=frame(ring.at(s),ring.dir(s),chapter,zone),d=l/n;
     for(const h of [-1,1]){
      const w=bo?1:.69;
      seg.box(0,h*.301*w,0,.914*w,.142*w,d*.967,bend,0,h>0);
      seg.box(0,h*.18*w,0,.752*w,.112*w,d*.964,coil,0,h>0);
      seg.box(0,h*.115*w,0,.44*w,.073*w,d*.996,navy,0,h>0);
     }
     seg.box(bo?-.414:-.284,0,0,bo?.099:.067,bo?.61:.432,d*.98,iron);
    }
    if(bo){g.box(0,-.48,0,1.05,.092,l+.22,iron);for(const z of [-.92,.92])g.support(z,.92,.526);}
    else g.support(0,.79,.358);
   }else if(e.kind==='quad'||e.kind==='sext'){
    const quadType=e.kind==='quad';
    quad(g,l,quadType?(bo?e.family==='QF':e.s<PAR.C/2)?red:teal:0x9166a8,bo?quadType?.407:.325:.216,quadType?4:6);
    if(quadType)g.support(0,bo?.95:.58,bo?.54:.29);
   }else if(e.kind==='bpm')bpm(g,l);
   else if(e.kind==='steer')steer(g,l);
   else if(e.kind==='rf')rfTank(g,e,bo);
   else if(e.kind==='septum'){
    const offset=bo?-.236:.123;
    const h=frame(add(g.p,[0,0,offset]),g.d,chapter,zone);pulsar(h,l,true,bo?-.158:.13);
   }else if(e.kind==='kicker')pulsar(g,l);
  }
 }
 finish();
 // Dynamic packets are small opaque markers rendered above the opened bore.
 // A second, transparent halo is used only for the whole-booster camera.
 function dots(key,n,c,r,order=12,opacity=1){
  const mesh=kit.particles(n,r,c,beam);
  Object.assign(mesh.material,{transparent:true,opacity,depthWrite:false,depthTest:false,toneMapped:false});
  mesh.renderOrder=order;mesh.name=key;batches[key]=mesh;return mesh;
 }
 dots('head',192,blue,1);dots('early',72,teal,1);dots('stored',210,teal,1);
 dots('tail',72,amber,1);dots('rf',96,rf,1,10,.86);dots('halo',8,blue,1,9,.17);
 dots('timing',90,teal,1,11);dots('turn',82,blue,1,10,.56);
 const staging=new T.Matrix4();
 function particles(mesh,points,r){
  mesh.count=Math.min(points.length,mesh.userData.capacity);mesh.visible=mesh.count>0;
  for(let j=0;j<mesh.count;j++){
   const x=points[j],radius=Array.isArray(r)?r[j]:r;
   staging.makeScale(radius,radius,radius);staging.setPosition(...x);mesh.setMatrixAt(j,staging);
  }
  mesh.instanceMatrix.needsUpdate=true;
 }
 function cloud(p,d,count,sigma,spread,index=0){
  const points=[];
  for(let i=0;i<count;i++){
   const a=(i+index*7)*2.3999632,w=spread*Math.sqrt((i+.5)/count);
   const g=Math.sin(i*.514+index*7)*.85+Math.cos(i*4.167)*.69+Math.sin(i*1.37)*.42;
   points.push(radial(p,d,Math.sin(a)*w,Math.cos(a)*w,sigma*g));
  }
  return points;
 }
 function lineTrain(axis,x,size,radius,spacing,n=5){
  const arr=[];
  for(let j=0;j<n;j++){
   const s=x-j*spacing;
   arr.push(...cloud(axis(s),slope(axis,s),16,size,.77*radius,j));
  }
  particles(batches.head,arr,radius);
 }
 function helix(point,d,r,cnt=34){
  return span(cnt,0,2*PI,a=>radial(point,d,r*Math.sin(a),r*Math.cos(a)));
 }
 function activeFurniture(stage){
  const main=['gun','alpha','linac','chicane','ltp','parStack','parRF','ptb','boCapture','boRamp','boSync'].includes(stage);
  const opened=zone=>{
   if(zone==='bo')return ['boCapture','boSync','extraction','ptb'].includes(stage);
   if(zone==='par')return ['parStack','parRF','ptb','ltp'].includes(stage);
   if(zone==='ptb')return ['ptb','boCapture'].includes(stage);
   return main;
  };
  const opacity=zone=>{
   if(stage==='overview')return 1;
   if(stage==='extraction'&&zone==='bo')return .29;
   if(!main)return .21;
   if(['boCapture','boRamp','boSync'].includes(stage))return zone==='bo'||(stage==='boCapture'&&zone==='ptb')?1:.21;
   if(['parStack','parRF'].includes(stage))return zone==='par'?1:.38;
   if(stage==='ptb')return zone==='ptb'||zone==='par'?1:.46;
   return zone==='bo'?.23:1;
  };
  for(const {mesh,zone,cap} of hw){
   mesh.visible=!(cap&&opened(zone));const op=opacity(zone),m=mesh.material;
   m.opacity=op;m.transparent=op<1;m.depthWrite=op>=1;
  }
  for(const {mesh,zone,opacity:op}of routes)mesh.material.opacity=op*opacity(zone);
  for(const g of guides)g.line.visible=g.ids.includes(stage);
  glow.visible=stage==='gun';fieldArrows.forEach(a=>a.visible=glow.visible);
 }
 let last=null;
 function update(stage,f,state){
  if(last!==stage){activeFurniture(stage);last=stage;}
  beam.visible=!!state;if(!state)return;
  const s=state;
  for(const v of Object.values(batches))v.visible=false;
  const b=batches;
  if(stage==='gun'){
   const d=slope(gunAxis,0);
   glow.material.emissiveIntensity=.6+1.3*smooth(f/.16);
   const selected=[],rejected=[];
   for(const p of s.train){
    const centre=radial(gunAxis(p.u),d,p.deflect,0);
    // Four transverse markers per RF bucket. Nothing passes through the stop.
    const set=p.pass?selected:rejected;
    set.push(centre,...cloud(centre,d,3,0,.012,p.index));
   }
   if(!s.gate&&s.train.some(p=>!p.pass&&Math.abs(p.u-gunGate.kicker)<.17))
    particles(b.rf,helix(gunAxis(gunGate.kicker),d,.092,28),.009);
   for(let i=0;i<fieldArrows.length;i++){
    const a=fieldArrows[i];a.setLength(.16+.09*(.5+.5*Math.cos(f*19*PI)),.043,.023);
    a.visible=s.train.some(p=>p.u<Z.gunS+.39);
   }
   particles(b.head,selected,.011);particles(b.tail,rejected,.011);
  }else if(stage==='alpha'){
   const d=s.d,enter=smooth((d+.47)/.25),leave=smooth((d-arc-.33)/.24);
   for(const slice of [-1,0,1]){
    const path=t=>alphaSlice(t,slice),p=path(d);
    const packet=[p,...cloud(p,slope(path,d),25,.010,.014,slice)];
    particles(slice===-1?b.early:slice===1?b.head:b.turn,packet,slice?.011+.004*enter:.009);
   }
   // Select the front micropulse for magnification, then restore a section of the train.
   if(enter<1)particles(b.stored,gunTrain(1).train.slice(1).map(p=>gunAxis(p.u+d+.47)),.010*(1-enter));
   if(leave>0)particles(b.stored,span(4,1,4,j=>lin(Z.alphaX+d-arc-j*rfPitch)),.024*leave);
  }else if(stage==='linac'||stage==='ltp'){
   lineTrain(lin,s.x,.013,stage==='linac'?.022:.028,rfPitch);
   const waves=[];
   for(const e of sections){
    if(s.x<e.a-.61||s.x>e.b+.51)continue;
    for(let j=-6;j<=6;j++){
     const x=s.x+j*rfPitch;
     if(x<e.a||x>e.b)continue;
     for(let k=0;k<6;k++)waves.push(radial(lin(x),[1,0,0],.109*Math.cos(PI*k/5),-.109*Math.sin(PI*k/5)));
    }
   }
   particles(b.rf,waves,.024);
  }else if(stage==='chicane'){
   lineTrain(lin,s.x,.013,.025,rfPitch);
   const rejected=[];
   for(let j=0;j<4;j++){
    const x=s.x-rfPitch*j;
    if(x< -88.85)rejected.push(...cloud(linacAxis(x,1),slope(lin,x),12,.038,.031,j));
   }
   if(s.x>=-88.85&&s.x< -88.08){
    const v=(s.x+88.85)/.77,p=linacAxis(-88.85,1);
    for(let j=0;j<18;j++)rejected.push(add(p,[-.28*v*(j%3)/3,.35*v*Math.sin(5.3*j),.28*v*Math.cos(5.3*j)]));
   }
   particles(b.tail,rejected,.041);
  }else if(stage==='parStack'){
   const stored=[];
   for(const [i,c]of s.clouds.entries()){
    const d=c.age<0?slope(lin,c.point[0]):PAR.dir(c.s);
    const ps=cloud(c.point,d,43,.257,.069,i);
    if(c.fresh)particles(b.head,ps,.063);else stored.push(...ps);
   }
   particles(b.stored,stored,.055);
   const trail=span(36,0,2.9,u=>s.s-u<0?lin(Z.parX+s.s-u):PAR.at(s.s-u));
   particles(b.turn,trail,.026);
  }else if(stage==='parRF'){
   const ps=cloud(s.point,PAR.dir(s.s),140,s.sigmaPS*.000568,.076);
   particles(b.head,ps,.046);
   const rf12=PAR.elements.find(e=>e.id==='RF12');
   if(s.rf12>.005)particles(b.rf,helix(PAR.at(rf12.s),PAR.dir(rf12.s),.313),.034+.022*s.rf12/26);
  }else if(stage==='ptb'||stage==='boCapture'){
   const axis=stage==='ptb'?extractionPath:capturePath;
   particles(b.head,cloud(s.point,slope(axis,f),80,.133,.055),.055);
   particles(b.turn,span(31,0,.066,u=>axis(Math.max(0,f-u))),.028);
   if(stage==='boCapture'&&f>.36&&f<.45)particles(b.rf,helix(BO.at(-7.92),BO.dir(-7.92),.3),.034);
  }else if(stage==='boRamp'){
   const trail=span(66,0,19,u=>BO.at(s.s-u));
   particles(b.turn,trail,trail.map((_,i)=>.83*(1-i/70)));
   particles(b.halo,[s.point],2.95);particles(b.head,[s.point],1.56);
   const hot=BO.elements.filter(e=>e.kind==='rf').map(e=>e.s).filter(x=>Math.abs(Math.sin(PI*(s.s-x)/BO.C))<.102);
   particles(b.rf,hot.map(BO.at),1.19);
  }else if(stage==='boSync'){
   const d=BO.dir(s.s);
   particles(b.head,cloud(s.point,d,62,.043,.032),.031);
   particles(b.timing,helix(BO.at(s.targetS),BO.dir(s.targetS),.237,52),.019);
   particles(b.turn,span(25,0,.53,t=>BO.at(s.s-t)),.014);
  }
 }
 mark('RG2 · e⁻','RG2 · 电子枪',gunAxis(Z.gunS),'gun','overview');
 mark('Cathode','热阴极',gunAxis(Z.gunS),'gun');
 mark('Kicker','偏转器',gunAxis(-1.929),'gun');
 mark('Charge stop','挡束块',radial(gunAxis(-1.497),gunDirForStop(),.201,0),'gun');
 function gunDirForStop(){return slope(gunAxis,0);}
 mark('α magnet','α 磁铁',alphaAxis(.5),'alpha');
 mark('L2','L2',lin(-112.3),'linac','alpha');
 mark('SLED · L2','脉冲压缩器 · L2',add(lin(-103.67),[0,.63,-2.83]),'linac');
 for(const [i,e]of sections.entries())if(i<4)mark('AS'+(i+1),'加速结构 '+(i+1),lin(e.a+1.5),'linac');
 mark('Scraper','刮束器',linacAxis(-88.85,1),'chicane');
 mark('L3 · FS1','L3 · 观测屏',lin(-88.16),'chicane');
 for(const [n,x]of [['L4',-71.5],['L5',-56.24]])mark(n,n,lin(x),'ltp');
 mark('Linac · 425 MeV','直线 · 425 MeV',lin(-77.3),'linac','overview');
 mark('LTP:B1','注入弯铁 B1',lin(Z.ltp),'ltp');
 mark('PAR','粒子累积环',PAR.at(PAR.C*.5),'parStack','overview');
 for(const e of PAR.elements){
  if(e.kind==='rf')mark(e.id+(e.id==='RF1'?' · 9.78 MHz':' · 117 MHz'),e.id+(e.id==='RF1'?' · 基波':' · 十二次谐波'),PAR.at(e.s),'parRF');
  if(e.kind==='kicker')mark(e.id,e.id==='EK'?'引出冲击磁铁':e.id,PAR.at(e.s),e.id==='EK'?'ptb':'parStack');
 }
 mark('Shared septum','共用切割磁铁',lin(Z.parX),'parStack','parStack ptb ltp');
 mark('PTB:B1','输运弯铁 B1',link(Z.ptb1),'ptb');
 mark('PTB:B2','输运弯铁 B2',link(Z.ptb2),'ptb');
 mark('AC septum','脉冲切割磁铁',BO.at(-16),'boCapture','ptb boCapture');
 mark('Injection kicker','注入冲击磁铁',BO.at(-7.92),'boCapture');
 mark('RF pair','射频腔组',BO.at(4.68),'boCapture','boCapture boRamp');
 mark('RF pair','射频腔组',BO.at(188.68),'boRamp');
 mark('Booster · 368 m','增强器 · 368 m',BO.at(102),'boRamp','overview boRamp');
 mark('Extraction','引出点',BO.at(168),'extraction','boSync');
 return {root,beam,batches,hw,update};
}
