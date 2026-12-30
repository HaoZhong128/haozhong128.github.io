import {lin,BO,LTB} from './bessy-track.js';
import {geometry as G,channel,ray,drive,delay,sizeAt} from './bessy-injector.js';
import {add,sub,mul,unit,clamp,smooth,fraction} from './bessy-time.js';
const PI=Math.PI,blue=0x116bc4,teal=0x00877d,rf=0x8344c3,amber=0xe6841e,
 navy=0x234362,steel=0x94aec3,ice=0xd0deea,iron=0x537590,coil=0xd38245,
 brass=0xefaf61,bend=0x276ba3,pole=0x233f59;
const span=(n,a,b,fn)=>Array.from({length:n},(_,i)=>fn(a+(b-a)*i/(n-1)));
const slope=(at,s)=>unit(sub(at(s+.0005),at(s-.0005)));
const side=d=>[d[2],0,-d[0]];
const radial=(p,d,x,y,z=0)=>add(p,add(mul(side(d),x),add([0,y,0],mul(d,z))));
export function buildInjector(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),beam=new T.Group();
 root.name='BESSY II · linac, LTB and injection straight';beam.name='BESSY II · injector packets';
 kit.equipment.add(root);kit.beam.add(beam);
 const pose=new T.Object3D(),piece=new T.Object3D(),matrix=new T.Matrix4();
 const parts=new Map(),hw=[],routes=[],guides=[],batches={};
 const geo={
  b:new T.BoxGeometry(1,1,1),
  c:new T.CylinderGeometry(1,1,1,14).rotateX(PI/2),
  shell:new T.CylinderGeometry(1,1,1,24,1,true,-PI/2,PI).rotateX(PI/2),
  disc:new T.RingGeometry(.37,1,24,1,PI,PI),
  iris:new T.RingGeometry(1,2.36,24,1,PI,PI),
  post:new T.CylinderGeometry(1,1,1,12)
 };
 // Batch by geometry and chapter. Per-instance colours preserve the copper
 // windings, exposed pole faces and steel bases without a draw per pole.
 function frame(p,d,id,zone=id){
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
  const disc=(z,r,c)=>{for(const cap of [false,true])make('disc',0,0,z,r,r,1,c,cap?PI:0,cap);};
  const iris=(z,r,c)=>{for(const cap of [false,true])make('iris',0,0,z,r,r,1,c,cap?PI:0,cap);};
  const cyl=(x,y,z,r,l,c)=>make('c',x,y,z,r,r,l,c);
  const post=(x,y,z,r,h,c)=>make('post',x,y,z,r,h,r,c);
  const support=(z,w,h=.43)=>{
   box(0,-h,z,w,.061,.22,iron);box(0,-h-.145,z,.102,.25,.125,steel);box(0,-h-.29,z,w,.055,.3,navy);
  };
  return {box,disc,iris,cyl,post,half,collar,support,p,d,id,zone};
 }
 const at=(fn,s,id,zone)=>frame(fn(s),slope(fn,s),id,zone);
 function finish(){
  for(const [key,{id,zone,shape,cap,items}]of parts){
   const mat=new T.MeshStandardMaterial({roughness:.39,metalness:.36,side:shape==='shell'||shape==='disc'||shape==='iris'?T.DoubleSide:T.FrontSide});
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
 const linD=slope(lin,0),boD=BO.dir(30);
 const split=(g,x,y,z,w,h,l,c)=>g.box(x,y,z,w,h,l,c,0,y>0);
 // Eyelets, ferrules and girders are left in place when the cover opens.
 function quad(g,L,r,colour){
  for(let i=0;i<4;i++){
   const a=(i+.5)*PI/2;
   const bar=(t,w,h,l,c)=>g.box(-r*t*Math.sin(a),r*t*Math.cos(a),0,w*r,h*r,L*l,c,a,Math.cos(a)>0);
   bar(.93,1.72,.20,1,colour);bar(.633,.32,.46,.94,pole);
   bar(.642,.67,.28,.76,coil);bar(.372,.40,.111,.87,steel);
  }
  for(const sign of [-1,1])g.collar(sign*.49*L,.31*r,.012,steel);
  g.box(0,-r*1.29,0,2.05*r,.028,L*.83,iron);g.box(0,-r*1.52,0,r,.05,L*.63,steel);
 }
 function toroid(g,r,L,col){
  g.collar(0,r,L,col);g.disc(-L/2,r,col);g.disc(L/2,r,col);
  g.collar(-L*.42,r+.004,.006,steel);g.collar(L*.42,r+.004,.006,steel);
 }
 const sides=[-1,1];
 // Pierce geometry. A heated surface, tapered focusing cup, grid and
 // curved annular anode occupy the first 8 cm ahead of SL1.
 const dc=at(lin,0,'gun');
 dc.cyl(0,0,-.125,.062,.025,navy);dc.cyl(0,0,-.063,.035,.104,ice);
 for(let i=0;i<8;i++)dc.cyl(0,0,-.107+.012*i,.049,.004,0xf4eddb);
 dc.cyl(0,0,-.008,.025,.011,iron);dc.cyl(0,0,-.0014,.012,.0028,0xf77821);
 for(let j=0;j<7;j++){
  dc.collar(-.003+.0018*j,.0135+.0039*j,.0021,brass);
  dc.collar(.065+.002*j,.028-.0035*Math.sin(j*.28),.0023,iron);
 }
 for(let i=-3.5;i<=3.5;i++){
  const length=2*Math.sqrt(.014**2-(.0035*i)**2);
  dc.box(.0035*i,0,G.grid,.00025,length,.00035,navy);
  dc.box(0,.0035*i,G.grid+.0004,length,.00025,.00035,navy);
 }
 dc.collar(G.grid,.015,.003,teal);dc.disc(G.grid,.038,steel);
 dc.disc(.066,.028,brass);dc.collar(.041,.045,.061,steel);dc.collar(.078,.042,.008,brass);
 dc.collar(.086,.014,.016,iron);dc.support(-.058,.174,.116);
 for(let j=0;j<4;j++)dc.collar(.29+.019*j,.023,.008,steel);
 vacuum([lin(.077),lin(1.30)],'pb1','pb1',.0115,.20);
 function solenoid(z,l,r,id,shield=false){
  const g=at(lin,z,id),n=shield?15:9;
  g.collar(0,r*.89,l*.88,navy);
  for(let i=0;i<n;i++)g.collar(l*.81*((i+.5)/n-.5),r*.93,l*.67/n,shield?0xbc7040:coil);
  for(const side of sides){
   g.collar(l*.46*side,r,.075*l,iron);g.disc(l*.49*side,r,steel);
   g.cyl(r*.88*side,-.38*r,0,.063*r,l*.93,brass);
  }
  if(shield){g.collar(0,r,.77*l,iron);for(const v of [-.24,0,.24])g.collar(l*v,r*1.023,.041*l,steel);}
  g.box(0,-1.14*r,0,r*1.63,r*.27,l*.85,iron);
  g.box(r*.98,0,0,r*.34,r*.45,l*.55,teal);
 }
 for(const [j,z]of G.lenses.entries())solenoid(z,.074,.072,j===0?'gun':j===1?'pb1':'pb2');
 for(const [j,v]of G.pb.entries()){
  const g=at(lin,v.s,j?'pb2':'pb1'),r=j?.068:.125,l=j?.080:.154;
  toroid(g,r,l,coil);
  for(const k of sides){
   g.collar(l*.325*k,r*.405,l*.42,brass);g.disc(l*.12*k,r*.405,brass);
   g.collar(l*.13*k,r*.413,.006,0xab5429);g.collar(l*.58*k,.021,.013,steel);
   g.post(k*r*.77,-r*.98,0,.013,r*.57,steel);
  }
  g.box(r*1.19,0,0,r*.56,r*.38,l*.33,brass);g.post(r*1.47,.046,0,.019,.115,steel);
  g.box(r*1.47,.107,0,.056,.017,.043,iron);
  g.support(0,.213,.185);
 }
 for(const [a,b,h,id]of [[.11,1.27,.177,'pb1'],[1.30,2.49,.223,'standing'],[2.61,3.53,.203,'glazer'],[3.65,7.01,.183,'travelling']]){
  const mount=at(lin,(a+b)/2,id);mount.box(0,-h,0,.18,.021,b-a,navy);
  for(const i of sides)mount.box(.087*i,-h-.033,0,.017,.062,b-a,iron);
 }
 // The standing-wave section has two external shielded coils. The
 // constant-gradient section has a tapered sequence of iris openings.
 for(const v of [G.sw,G.tw]){
  const isSW=v===G.sw,id=v.kind,g=at(lin,v.a,id),L=v.b-v.a,r=isSW?.057:.047;
  for(const [i,{s,ds,r:hole}]of v.cells.entries()){
   const z=s-v.a,face=z-.47*ds;
   g.collar(z,r,.93*ds,i%2?0xcd7640:0xd28a48);g.collar(face,1.021*r,.10*ds,brass);
   g.disc(face,r,coil);g.iris(face+.00009,hole,brass);g.collar(face,hole,.13*ds,brass);
   if(isSW){
    g.collar(face,.068,.21*ds,iron);
    g.box(.051,-.041,face,.025,.019,.44*ds,steel,-.57);
   }
  }
  g.disc(L,r,brass);g.iris(L+.0001,v.cells.at(-1).r,brass);
  for(const z of [0,L]){
   g.collar(z,.069,.032,steel);g.collar(z+.004,.074,.015,navy);
  }
  const inputs=isSW?[L*.5]:[.058,L-.058];
  for(const z of inputs){
   g.box(.109,0,z,.125,.048,.066,coil);g.box(.177,0,z,.017,.085,.091,iron);
   g.box(.239,0,z,.115,.049,.065,brass);g.post(.292,.066,z,.023,.18,steel);
   g.box(.29,.147,z,.078,.013,.083,iron);
  }
  for(const k of sides){
   g.cyl(.043*k,-.051,L/2,.0047,L*.97,0xad5529);
   g.cyl(.032*k,-.057,L/2,.0035,L*.97,0xe6a860);
  }
  for(let z=.207;z<L;z+=isSW?.61:.718){
   if(!isSW)g.collar(z,.061,.026,iron);
   g.box(0,isSW?-.161:-.113,z,.083,isSW?.079:.113,.069,steel);
   g.support(z,.215,.254);
  }
 }
 for(const z of [1.594,2.207])solenoid(z,.492,.128,'standing',true);
 vacuum([lin(2.50),lin(3.60)],'glazer','glazer',.0205,.22);
 solenoid(3.30,.228,.121,'glazer');
 for(const k of sides){
  const g=at(lin,3.3,'glazer');
  g.collar(k*.09,.091,.069,navy);g.disc(k*.064,.091,steel);
  g.collar(k*.061,.037,.03,iron);g.collar(k*.049,.041,.009,steel);
 }
 for(const [z,id]of [[.341,'gun'],[1.222,'pb2'],[2.705,'glazer'],[3.494,'glazer']]){
  const g=at(lin,z,id);toroid(g,.051,.052,teal);g.cyl(.045,-.031,0,.009,.067,brass);
 }
 const group=u=>u<1.78?'junction':u<15.92?'achromat':'capture';
 // Retain all 23 quadrupole bodies. Grey yokes mean the coils in that
 // particular matching example are off. Fluorescent screens stay parked.
 for(const [j,{s,on}]of G.q.entries()){
  const g=at(channel,s,group(s)),len=j===0?.089:.122;
  quad(g,len,.119,on?j%2?teal:bend:0x8c9eac);
  if(!on)g.box(.128,-.048,0,.025,.027,.081,0xc9d6de);
 }
 for(const [i,u]of G.bends.entries()){
  const L=i<2?.143:.100;
  for(let j=0;j<8;j++){
   const g=at(channel,u+L*((j+.5)/8-.5),group(u)),l=L*.14;
   for(const k of sides){
    split(g,0,k*.101,0,.257,.043,l,0xab3c4e);
    split(g,0,k*.054,0,.127,.042,l,pole);
    split(g,-.089,k*.06,0,.038,.028,l,coil);
    split(g,.089,k*.06,0,.038,.028,l,coil);
   }
   g.box(.137,0,0,.022,.231,l,iron);
  }
  at(channel,u,group(u)).support(0,.29,.171);
 }
 for(const u of G.screens){
  const g=at(channel,u,group(u));
  toroid(g,.058,.066,iron);
  g.post(0,.129,0,.027,.14,steel);g.post(0,.239,0,.011,.099,navy);
  g.box(0,.297,0,.071,.075,.062,teal);g.box(0,.087,0,.038,.036,.005,0xa7cfa2);
 }
 for(const z of [2.55,3.94,5.22,7.25,8.91,10.55,11.29,12.44,15.37,15.94]){
  const g=at(channel,z,group(z));g.collar(0,.041,.022,steel);g.disc(0,.041,iron);
 }
 for(const [a,b]of [[0,.8],[.8,1.04],[1.04,2.08],[2.08,2.36],[2.36,13.26],[13.26,13.53],[13.53,14.68],[14.68,14.94],[14.94,16.03],[16.03,16.74],[16.74,17.20],[17.20,17.92]]){
  const id=group((a+b)/2);vacuum(span(24,a,b,channel),id,id,.024,.29);
  if(b>2.37&&a<16.03){
   const n=Math.ceil((b-a)/.57);
   for(let j=0;j<n;j++){
    const g=at(channel,a+(b-a)*(j+.5)/n,id);
    g.box(0,-.265,0,.245,.045,(b-a)/n*1.019,iron);
    if(j%3===1)g.support(0,.31,.335);
   }
  }
 }
 const sept=frame(BO.at(29.73),boD,'capture');
 for(const k of sides){
  split(sept,.095,.065*k,0,.16,.030,.46,0x704eb0);
  split(sept,.096,.043*k,0,.144,.012,.45,brass);
 }
 sept.box(.026,0,0,.005,.087,.45,0xf4ac26);sept.box(.179,0,0,.018,.16,.456,iron);
 sept.box(.082,-.109,0,.244,.039,.49,navy);sept.support(0,.284,.157);
 const kicker=frame(BO.at(30.41),boD,'capture');
 for(const k of sides){
  split(kicker,0,.058*k,0,.179,.029,.342,navy);
  split(kicker,0,.037*k,0,.142,.009,.327,brass);
  kicker.box(k*.096,0,0,.022,.139,.34,teal);
 }
 for(const z of [-.112,0,.112]){
  kicker.cyl(.129,0,z,.022,.041,ice);
  kicker.box(.156,0,z,.024,.048,.044,coil);
 }
 kicker.box(0,-.102,0,.23,.046,.356,iron);kicker.support(0,.285,.166);
 finish();
 function dots(key,n,c,r,order=12,opacity=1){
  const mesh=kit.particles(n,r,c,beam);
  Object.assign(mesh.material,{transparent:true,opacity,depthWrite:false,depthTest:false,toneMapped:false});
  mesh.renderOrder=order;mesh.name=key;batches[key]=mesh;return mesh;
 }
 const staging=new T.Matrix4();
 function particles(mesh,points,r){
  mesh.count=Math.min(points.length,mesh.userData.capacity);mesh.visible=mesh.count>0;
  for(let j=0;j<mesh.count;j++){
   const x=points[j],radius=Array.isArray(r)?r[j]:r;
   staging.makeScale(radius,radius,radius);staging.setPosition(...x);mesh.setMatrixAt(j,staging);
  }
  mesh.instanceMatrix.needsUpdate=true;
 }
 const b=batches;
 dots('head',240,blue,1,13);dots('tail',140,teal,1,14);dots('field',350,rf,1,9,.85);
 dots('hot',260,amber,1,12,.89);dots('trace',180,blue,1,9,.40);dots('accents',110,0x622d9c,1,12,.9);
 dots('ring',144,0x009c97,1,10,.81);dots('glow',16,blue,1,8,.18);
 const stations=['gun','pb1','pb2','standing','glazer','travelling','junction','achromat','capture'];
 const colours=[teal,blue,rf];
 const deltas=[-.0025,0,.0025];
 for(const k of sides)for(const axis of [0,1])guide(span(75,2.48,3.78,z=>{
  const r=sizeAt(z);return radial(lin(z),linD,axis?k*r:0,axis?0:k*r);
 }),'glazer',axis?blue:teal,.74);
 for(const [i,dp]of deltas.entries())guide(span(530,.08,16.55,u=>ray(u,dp)),'junction achromat',colours[i],.54);
 guide([BO.at(28.92),BO.at(30.81)],'capture',teal,.82);
 guide(span(90,16.03,17.92,channel),'capture',blue,.87);
 const frameMarkers=[-1,0,1].map(i=>kit.arrow(radial(lin(.021),linD,0,.014*i),linD,.035,blue,beam));
 for(const arrow of frameMarkers)for(const part of [arrow.line,arrow.cone]){
  Object.assign(part.material,{transparent:true,depthTest:false,depthWrite:false});part.renderOrder=11;
 }
 function furniture(id){
  const index=stations.indexOf(id);
  const contrast=zone=>id==='overview'?1:index<0?id==='fodo'&&zone==='capture'?.61:.09:
   Math.abs(index-stations.indexOf(zone))<2?1:.21;
  for(const {mesh,zone,cap}of hw){
   const opacity=contrast(zone),cut=opacity===1&&index>=0;
   mesh.visible=!(cut&&cap);
   const transparent=opacity<1,m=mesh.material;
   if(m.transparent!==transparent)m.needsUpdate=true;
   Object.assign(m,{opacity,transparent,depthWrite:!transparent});
  }
  for(const {mesh,zone,opacity}of routes)mesh.material.opacity=opacity*contrast(zone);
  for(const g of guides)g.line.visible=g.ids.includes(id);
 }
 const packet=(p,t,N,len,r,j=0)=>span(N,0,1,w=>{
  const a=(N-1)*w*2.4+j,h=r*Math.sqrt((.46+13.21*w)%1)*Math.sqrt(1-(2*w-1)**2);
  return radial(p,t,h*Math.cos(a),h*Math.sin(a),len*(2*w-1));
 });
 function gun(s){
  const hot=[],out=[];
  for(let j=0;j<120;j++){
   const a=j*2.4,r=.0104*Math.sqrt((j+.5)/120),phase=(j/120+s.f*3)%1;
   const x=r*Math.cos(a),y=r*Math.sin(a);
   if(j<60||s.gate<.1)hot.push(radial(lin(.0008+.0112*Math.sin(PI*phase)),linD,x,y));
   if(s.f>.19){
    const z=Math.max(.001,s.s-.072*(j%9)/8*smooth(fraction(s.f,.19,.7)));
    const rad=1-.50*smooth(fraction(z,.01,G.anode));
    out.push(radial(lin(z),linD,x*rad,y*rad));
   }
  }
  for(const arrow of frameMarkers){arrow.visible=s.gate>.05;arrow.setLength(.015+.031*s.gate,.008,.004);}
  particles(b.hot,hot,.00087);particles(b.head,out,.00123+.00066*s.f);
 }
 // Use time at the centre slice to lay out longitudinal positions.
 // The 1 ns amplitude envelope is wider than the central slices followed.
 function pre(s){
  const early=[],late=[];
  for(let k=0;k<147;k++){
   const dt=(k/146-.5)*410,a=k*2.398,r=.0098*Math.sqrt((.1+k*.752)%1);
   const z=s.s-.00053*delay(s.s,dt).t;
   (dt<=0?early:late).push(radial(lin(z),linD,r*Math.cos(a),r*Math.sin(a)));
  }
  particles(b.head,early,.00279);particles(b.tail,late,.00279);
  const g=G.pb[s.stage==='pb1'?0:1],pos=clamp((s.s-g.s)/.09,-1,1);
  const field=Math.sin(pos*1.32),k=field<0?-1:1;
  const mesh=field>0?b.field:b.hot,pts=[];
  if(Math.abs(pos)<1){
   for(const y of [-.024,.024]){
    const l=.064*Math.abs(field)+.004;
    for(let j=0;j<16;j++)pts.push(radial(lin(g.s+k*l*(j/15-.5)),linD,0,y));
    for(const v of sides)for(let j=0;j<6;j++)pts.push(radial(lin(g.s+k*(l/2-.002*j)),linD,0,y+v*.0015*j));
   }
  }
  particles(mesh,pts,.00171);
 }
 function cells(s){
  const v=s.stage==='standing'?G.sw:G.tw,forward=[],reverse=[];
  const range=v===G.sw?8:13;
  for(const [i,e]of v.cells.entries()){
   if(Math.abs(i-s.phase)>range)continue;
   const force=drive(v,i,s.phase),points=force>0?forward:reverse;
   if(Math.abs(force)<.067)continue;
   const k=Math.sign(force),len=e.ds*.71*Math.abs(force);
   for(let j=0;j<8;j++)points.push(radial(lin(e.s+k*len*(j/7-.5)),linD,0,-.019));
   for(const sign of sides)for(let j=1;j<=4;j++){
    const t=.00137*j;
    points.push(radial(lin(e.s+k*(len*.5-t)),linD,0,-.019+sign*t*.76));
   }
  }
  particles(b.field,forward,.00172);particles(b.hot,reverse,.00172);
  const n=s.distance>.9?.00272:.00161;
  particles(b.head,packet(s.point,linD,70,.00029*s.width,s.size),n);
  particles(b.trace,span(44,Math.max(v.a,s.s-.197),s.s,lin),n*.4);
  particles(b.glow,[s.point],n*3.62);
 }
 const tracer=dots('Larmor tracer',1,0x008c80,1,16);
 const turn=z=>.14+.76*smooth(fraction(z,3.155,3.445));
 const edge=z=>radial(lin(z),linD,sizeAt(z)*Math.cos(turn(z)),sizeAt(z)*Math.sin(turn(z)));
 function lens(s){
  const ghost=[],head=[];
  for(let j=0;j<8;j++){
   const z=s.s-.054*j,r=sizeAt(z);
   for(let i=0;i<16;i++){
    const a=i*PI/8+turn(z);
    const p=radial(lin(z),linD,r*Math.cos(a),r*Math.sin(a));
    (j===0?head:ghost).push(p);
   }
  }
  particles(b.head,head.concat(packet(s.point,linD,46,.013,s.size*.89)),.00263);
  particles(b.trace,ghost,.0017);
  particles(tracer,[edge(s.s)],.0042);
  particles(b.ring,span(70,Math.max(s.s-.34,2.5),s.s,edge),.00136);
 }
 function match(s){
  const d=slope(channel,s.u),r=s.distance;
  // The marker radius follows the lens, while each centre stays on its own ray.
  const split=smooth(clamp(s.dispersion*.0875/(.008*r),0,1));
  for(const [j,delta]of deltas.entries()){
   if(delta&&s.dispersion<=.00001)continue;
   const p=ray(s.u,delta),points=packet(p,d,35,.017*r,.0022*r,j);
   const radius=r*(delta?.0026*split:.0042-.0017*split);
   const sizes=points.map(()=>radius);
   for(let i=1;i<52;i++){
    points.push(ray(s.u-.00155*i*r,delta));sizes.push(radius*(1-.88*i/52));
   }
   particles([b.tail,b.head,b.field][j],points,sizes);
  }
  const glow=G.q.filter(v=>v.on&&Math.abs(v.s-s.u)<.131).map(v=>channel(v.s));
  particles(b.glow,glow,.039);
 }
 function capture(s){
  // Keep the three momentum groups visible across the LTB / septum
  // camera boundary. The two off-energy samples converge into the core.
  const d=slope(channel,s.u),blend=smooth(fraction(s.u,16.03,17.35));
  particles(b.head,packet(s.point,d,35+Math.round(38*blend),.027+.016*blend,.004+.005*blend),.00436);
  if(s.dispersion>.00001)for(const j of [0,2]){
   const points=packet(ray(s.u,deltas[j]),d,35,.027,.004,j);
   particles(j===0?b.tail:b.field,points,.00438*(1-blend));
  }
  particles(b.trace,span(105,s.u-.42,s.u,channel),.00208);
  const path=span(141,28.96,30.8,BO.at);
  particles(b.ring,path,.00197);
  const kick=[];
  for(const j of [-2,-1,0,1,2]){
   const g=BO.at(30.41+.056*j),w=.061*s.pulse;
   if(w>.002)for(let k=0;k<10;k++)kick.push(radial(g,boD,w*(1-k/6),.014));
   if(w>.002)for(const a of sides)for(let i=0;i<5;i++)kick.push(radial(g,boD,-w*.5+i*.003,.014+a*i*.0024));
  }
  particles(b.hot,kick,.00327);
 }
 let current='';
 function update(id,f,s){
  if(id!==current){current=id;furniture(id);}
  beam.visible=!!s;
  if(!s)return;
  for(const m of Object.values(b))m.visible=false;
  for(const a of frameMarkers)a.visible=false;
  if(id==='gun')gun(s);
  else if(id==='pb1'||id==='pb2')pre(s);
  else if(id==='standing'||id==='travelling')cells(s);
  else if(id==='glazer')lens(s);
  else if(id==='junction'||id==='achromat')match(s);
  else if(id==='capture')capture(s);
 }
 mark('Linac · 50 MeV','直线 · 50 MeV',lin(4.21),'travelling','overview');
 mark('LTB','注入线',channel(8.7),'achromat','overview');
 mark('Grid','栅极',lin(G.grid),'gun');mark('Anode','阳极',lin(G.anode),'gun');
 mark('SL1','螺线管 SL1',lin(.13),'gun');mark('Pierce','皮尔斯电子枪',lin(-.095),'gun');
 for(const [j,g]of G.pb.entries()){
  const id=j?'pb2':'pb1';mark('PB'+(j+1),'预聚束器 '+(j+1),lin(g.s),id);
  mark(j?'SL4':'SL2',j?'螺线管 SL4':'螺线管 SL2',lin(j?1.13:.50),id);
 }
 mark('β = 0.78','β = 0.78',lin(G.sw.cells[0].s),'standing');
 mark('Shield coil','屏蔽螺线管',lin(1.594),'standing');mark('5 MW','5 MW',lin(1.90),'standing');
 mark('15 MeV','15 MeV',lin(2.487),'glazer','standing glazer');
 mark('Glazer · 0.41 T','Glazer · 0.41 T',lin(3.30),'glazer');
 mark('RF · 8 MW','射频 · 8 MW',lin(3.672),'travelling','glazer travelling');
 mark('2π/3','2π/3',lin(4.347),'travelling');mark('50 MeV','50 MeV',lin(7.034),'travelling','travelling junction');
 mark('B1','弯铁 B1',channel(.902),'junction');mark('Q4','四极铁 Q4',channel(1.55),'junction','junction achromat');
 mark('B1P2I','共用弯铁 B1P2I',channel(2.198),'achromat');
 for(const n of [6,9,14,17,22])mark('Q'+n,'四极铁 Q'+n,channel(G.q[n-1].s),'achromat');
 mark('FOMZ6I','荧光屏已收起',channel(16.383),'capture');
 mark('Septum','切割磁铁',channel(16.965),'capture');mark('Fast kicker','快踢磁铁',BO.at(30.41),'capture');
 mark('Booster','增强器',BO.at(29.265),'capture');
 return {root,beam,update};
}
