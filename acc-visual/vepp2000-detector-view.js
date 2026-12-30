import {TAU,C,clamp,smooth,trackPoint} from './vepp2000-physics.js';
import {CMD3,WIRES,SND,createDetectorEvent,decodeDrift,driftElectron,reconstructEvent,
 channelPosition,sndDirection,sndEvent,sndState} from './vepp2000-detector.js';

// All distances are metres in a right-handed IP frame (+z is the electron beam).
// Flight, gas response and the independent calorimeter replay use different
// time magnifications. Zero in each replay denotes the same selected collision.
export function detectorTimeNS(stage,f){
 const u=clamp(f);
 if(stage==='annihilation')return 2.6*clamp((u-.32)/.68);
 if(stage==='drift')return 2.6+217.4*u;
 if(stage==='calorimeter')return u<.6?2.6*u/.6:2.6+237.4*(u-.6)/.4;
 return stage==='event'?240:220;
}
const pionColor=q=>q>0?0xdb215a:0x007e93;
const light={lxe:0xe75d00,tof:0x6941ce,csi:0xb22657};
const radial=(a,r,z=0)=>[r*Math.cos(a),r*Math.sin(a),z];
const pointOnWire=(w,z)=>[w.x,w.y,z];
const blend=(a,b,u)=>a+(b-a)*clamp(u);
const phases=new Set(['annihilation','drift','transverse-fit','longitudinal','calorimeter','event']);

function primitives(T){
 const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,8),matrix=new T.Matrix4(),dummy=new T.Object3D();
 function add(parent,name,obj=new T.Group()){
  obj.name=name;parent.add(obj);return obj;
 }
 function solid(color){
  return new T.MeshStandardMaterial({color,metalness:.27,roughness:.43,transparent:true,depthWrite:false});
 }
 function ink(color,opacity=1){
  return new T.MeshBasicMaterial({color,opacity,toneMapped:false,transparent:true,depthTest:false,depthWrite:false});
 }
 function place(parent,name,geometry,mat,order=0){
  const obj=add(parent,name,new T.Mesh(geometry,mat));obj.renderOrder=order;return obj;
 }
 function lines(parent,name,points,color,overlay=false){
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  const mat=new T.LineBasicMaterial({color,toneMapped:false,transparent:true,depthWrite:false,depthTest:!overlay});
  const obj=add(parent,name,new T.LineSegments(geom,mat));obj.renderOrder=overlay?42:3;return obj;
 }
 function batch(parent,name,n,geometry=box,material=solid(0xffffff),order=0){
  const obj=add(parent,name,new T.InstancedMesh(geometry,material,n));
  obj.renderOrder=order;obj.count=0;return obj;
 }
 function stamp(mesh,p,size,angle=0,color){
  dummy.position.fromArray(p);dummy.scale.fromArray(size);dummy.rotation.set(0,0,angle);
  dummy.updateMatrix();
  mesh.setMatrixAt(mesh.count,dummy.matrix);
  if(color!==undefined)mesh.setColorAt(mesh.count,new T.Color(color));
  mesh.count++;
 }
 function signals(parent,name,n,color,order=60,geom=ball,opacity=1){
  const mesh=batch(parent,name,n,geom,ink(color,opacity),order);
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  function put(p,r,color){
   matrix.makeScale(r,r,r).setPosition(...p);
   mesh.setMatrixAt(mesh.count,matrix);
   if(color!==undefined)mesh.setColorAt(mesh.count,new T.Color(color));
   mesh.count++;
  }
  function copy(src,index,color){
   src.getMatrixAt(index,matrix);
   mesh.setMatrixAt(mesh.count,matrix);
   mesh.setColorAt(mesh.count++,new T.Color(color));
  }
  function finish(){
   mesh.visible=mesh.count>0;
   mesh.instanceMatrix.needsUpdate=true;
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {mesh,put,copy,clear(){mesh.count=0;},finish};
 }
 function openTube(parent,name,radius,length,color){
  const obj=place(parent,name,new T.CylinderGeometry(radius,radius,length,96,1,true),solid(color));
  obj.rotation.x=Math.PI/2;obj.material.side=T.DoubleSide;obj.material.forceSinglePass=true;return obj;
 }
 function hoops(parent,name,r,zList,thickness,color){
  const mesh=batch(parent,name,zList.length,new T.TorusGeometry(r,thickness,6,80),solid(color));
  for(const z of zList)stamp(mesh,[0,0,z],[1,1,1]);
  return mesh;
 }
 function setOpacity(mesh,alpha){mesh.visible=alpha>0;mesh.material.opacity=alpha;}
 // One family of instanced trapezoids per barrel, with local x pointing outwards.
 function wedge(inner,outer,angle){
  const geo=new T.BoxGeometry(),pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
   const r=pos.getX(i)<0?inner:outer;
   pos.setXY(i,r-(inner+outer)/2,pos.getY(i)*2*r*Math.tan(angle/2)*.965);
  }
  geo.computeVertexNormals();return geo;
 }
 return {T,box,ball,add,solid,ink,place,lines,batch,stamp,signals,openTube,hoops,setOpacity,wedge};
}

function cmdHardware(g,frame){
 const {add,batch,stamp,lines,openTube,hoops,setOpacity,wedge}=g;
 const body=add(frame,'CMD-3 barrel');
 const pipe=openTube(body,'CMD beam pipe',.018,1.28,0x4e7893);
 const drum=openTube(body,'DC vessel',CMD3.dcOuter,.8,0x85bad1);
 const rims=hoops(body,'DC end flanges',.30,[-.4,.4],.006,0x356788);
 const wires=[],honeycomb=[];
 for(const w of WIRES){
  wires.push(pointOnWire(w,-CMD3.dcHalfZ),pointOnWire(w,CMD3.dcHalfZ));
  const vertex=i=>[w.x+CMD3.cellSide*Math.cos((i+.5)*TAU/6),w.y+CMD3.cellSide*Math.sin((i+.5)*TAU/6),0];
  for(let i=0;i<3;i++)honeycomb.push(vertex(i),vertex(i+1));
 }
 const axial=lines(body,'Sense wires',wires,0x3e657f);
 const cells=lines(body,'Hex cells',honeycomb,0x33637d);
 const solenoid=hoops(body,'Solenoid',.342,Array.from({length:34},(_,i)=>(i-16.5)*.026),.0095,0xb86632);
 const winding=hoops(body,'Coil retaining bands',.346,[-.452,-.28,0,.28,.452],.012,0x536e87);
 // The 15 electrode cylinders delimit 14 ionization gaps. Thin front rims
 // reveal their spacing independently of the 264 depth-summed tower channels.
 const electrodes=batch(body,'LXe electrodes',15,new g.T.TorusGeometry(1,.0026,4,96));
 for(let i=0;i<15;i++){
  const r=.3688+i*.0102;
  stamp(electrodes,[0,0,.403],[r,r,r],0,i%2?0x256f86:0x759caa);
 }
 const lxe=batch(body,'LXe',264,wedge(.369,.512,TAU/33));
 const tof=batch(body,'TOF',168,wedge(.5265,.5335,TAU/168));
 const csi=batch(body,'CsI',1152,wedge(.54,.69,2*Math.atan(.5)));
 // IDs are azimuth-major, then z, matching the digitizer and reconstruction.
 for(let i=0;i<264;i++){
  const a=(Math.floor(i/8)+.5)*TAU/33;
  stamp(lxe,radial(a,.4405,((i%8)-3.5)*.1),[1,1,.097],a,(Math.floor(i/8)+i)%2?0x56b6ca:0x80cfda);
 }
 for(let i=0;i<168;i++){
  const a=(i+.5)*TAU/168;
  stamp(tof,radial(a,.53),[1,1,.8],a,i%2?0xd39b32:0xf7c66a);
 }
 const yoke=batch(body,'Yoke',8),panels=batch(body,'Muon counters',8),ribs=batch(body,'Yoke ribs',32);
 const bolts=batch(body,'Yoke fasteners',64,g.ball);
 for(let side=0;side<8;side++){
  const a=(side+.5)*TAU/8,apothem=.615;
  const face=(r,t,z)=>[r*Math.cos(a)-t*Math.sin(a),r*Math.sin(a)+t*Math.cos(a),z];
  for(let col=0;col<12;col++)for(let row=0;row<12;row++){
   // Project digitizer phi bins onto an octant face. A uniform rectangular
   // grid on that face would put hits near a corner into adjacent crystals.
   const lo=Math.tan((col-6)*TAU/96),hi=Math.tan((col-5)*TAU/96);
   const slope=(lo+hi)/2,width=hi-lo;
   const m=new g.T.Matrix4().set(
    1,0,0,apothem, slope,width,0,slope*apothem, 0,0,.064,(row-5.5)*.8/12, 0,0,0,1);
   m.premultiply(new g.T.Matrix4().makeRotationZ(a));
   csi.setMatrixAt(csi.count,m);
   csi.setColorAt(csi.count++,new g.T.Color((row+col)%2?0x7185bb:0x8fa6d5));
  }
  stamp(yoke,face(.76,0,0),[.116,.572,1.01],a,side%2?0x345775:0x264763);
  stamp(panels,face(.839,0,0),[.024,.644,.954],a,0x41819b);
  for(const sign of [-1,1]){
   stamp(ribs,face(.767,0,sign*.514),[.12,.574,.019],a,0x66849a);
   stamp(ribs,face(.849,.313*sign,0),[.02,.022,.976],a,0xb7c9d6);
   for(const t of [-.244,-.10,.10,.244])stamp(bolts,face(.768,t,sign*.529),[.011,.011,.007],a,0xc0d4de);
  }
 }
 const bgo=[];
 for(const sign of [-1,1]){
  const bank=batch(body,sign>0?'BGO north':'BGO south',340);
  const sites=[];
  for(let i=-13;i<13;i++)for(let j=-13;j<13;j++){
   const x=(i+.5)*.0258,y=(j+.5)*.0258,r=Math.hypot(x,y);
   if(r>.118)sites.push({x,y,r,i,j});
  }
  for(const {x,y,i,j} of sites.sort((a,b)=>a.r-b.r).slice(0,340))
   stamp(bank,[x,y,sign*.502],[.025,.025,.15],0,(i+j)%2?0x61b6ac:0x398f96);
  bgo.push(bank);
 }
 function show(mode){
  const close=mode==='dc',active=mode==='active',overview=mode==='overview';
  const shell=close?.055:active?.57:overview?.7:.16;
  for(const m of [yoke,ribs,bolts,panels])setOpacity(m,shell);
  setOpacity(bgo[0],close?.025:active?.11:overview?.45:.06);
  setOpacity(bgo[1],close?0:active?.018:overview?.24:.04);
  setOpacity(pipe,active||close?.1:.22);
  setOpacity(drum,close?.045:.09);setOpacity(rims,close?.28:active?.52:.32);
  setOpacity(axial,close?.032:active?.012:.004);
  setOpacity(cells,close?.21:active?.052:0);
  setOpacity(solenoid,close?.07:active?.26:overview?.48:.1);
  setOpacity(winding,close?.1:active?.36:overview?.5:.13);
  setOpacity(electrodes,close?.04:active?.33:overview?.28:.055);
  setOpacity(lxe,close?.026:active?.18:overview?.31:.07);
  setOpacity(tof,close?.046:active?.36:overview?.46:.1);
  setOpacity(csi,close?.049:active?.32:overview?.42:.1);
 }
 return {show,lxe,tof,csi};
}

function sndHardware(g,frame){
 const {T,add,batch,stamp,openTube,hoops,setOpacity}=g;
 const body=add(frame,'SND spherical calorimeter');
 const pipe=openTube(body,'SND beam pipe',.018,1.12,0x4e7893);
 const drift=openTube(body,'SND tracker',.148,.31,0x6da4b6);
 const ribs=hoops(body,'Tracker end flanges',.148,[-.155,.155],.005,0x334f66);
 const aperture=hoops(body,'SND polar collars',.228,[-.475,.475],.012,0x315773);
 const equator=hoops(body,'SND barrel joints',.54,[-.014,.014],.006,0x325c67);
 const banks=[],channels=[];
 const palette=[[0x51b5b6,0x72c9c4],[0x27958e,0x66b8a4],[0x377a7f,0x619c99]];
 for(let layer=0;layer<SND.layers;layer++){
  const r=SND.radii[layer],geometry=new T.BoxGeometry(),v=geometry.attributes.position;
  // Taper each NaI crystal towards the interaction point.
  for(let i=0;i<v.count;i++){
   const k=1+v.getZ(i)*.09/r;
   v.setXY(i,v.getX(i)*k,v.getY(i)*k);
  }
  geometry.computeVertexNormals();
  const back=batch(body,'NaI back '+layer,560,geometry),front=batch(body,'NaI front '+layer,560,geometry);
  for(let i=0;i<SND.polar;i++)for(let j=0;j<SND.azimuth;j++){
   const d=sndDirection(i,j),z=d[2],rho=Math.hypot(d[0],d[1]);
   const bank=d[0]*.45+d[1]*.35+d[2]>.055?front:back;
   const normal=new T.Vector3(...d),tangent=new T.Vector3(-d[1]/rho,d[0]/rho,0);
   const north=new T.Vector3().crossVectors(normal,tangent);
   const m=new T.Matrix4().makeBasis(tangent,north,normal);
   m.scale(new T.Vector3(r*rho*TAU/SND.azimuth*.943,r*(2*SND.cosMax/SND.polar)/rho*.936,.09));
   m.setPosition(normal.multiplyScalar(r));
   channels.push({bank,index:bank.count});
   bank.setMatrixAt(bank.count,m);bank.setColorAt(bank.count++,new T.Color(palette[layer][(i+j)%2]));
  }
  banks.push({front,back});
 }
 const cage=batch(body,'SND support rails',14);
 for(let i=0;i<14;i++){
  const a=i*TAU/14;
  stamp(cage,radial(a,.545),[.016,.016,.132],a,0x2d6871);
 }
 function show(mode){
  const active=mode==='active',overview=mode==='overview';
  for(const [i,{front,back}] of banks.entries()){
   setOpacity(front,active?.025:overview?.24:.049);
   setOpacity(back,active?[.71,.56,.47][i]:overview?.49:.12);
  }
  for(const m of [cage,equator,aperture,ribs])setOpacity(m,active?.43:overview?.57:.16);
  setOpacity(pipe,active?.14:.24);setOpacity(drift,active?.069:.145);
 }
 return {show,channels};
}

function marker(g,parent,name,color,size){
 const obj=g.add(parent,name);
 const core=g.place(obj,'Core',g.ball,g.ink(color),85);
 const rim=g.place(obj,'Rim',g.ball,g.ink(0xffffff,.93),84);
 const halo=g.place(obj,'Halo',g.ball,g.ink(color,.19),83);
 core.scale.setScalar(size);rim.scale.setScalar(size*1.25);halo.scale.setScalar(size*1.93);
 return obj;
}
function collision(g,parent,range){
 const bunches=[marker(g,parent,'e-',0x1374ed,.012),marker(g,parent,'e+',0xf56712,.012)];
 const flash=g.place(parent,'IP flash',new g.T.TorusGeometry(1,.052,6,56),g.ink(0xf48c15),73);
 for(const b of bunches)b.scale.z=3.1;
 return function update(u,t0){
  for(const [i,b] of bunches.entries()){
   b.visible=u<t0;b.position.z=(i?1:-1)*range*clamp(1-u/t0);
  }
  const elapsed=(u-t0)/.088;
  flash.visible=elapsed>=0&&elapsed<1;
  flash.scale.setScalar(.012+.107*clamp(elapsed));
  flash.material.opacity=1-clamp(elapsed);
 };
}

// The two coaxial strokes leave a pale border around a path on both dark
// hardware and the light scene background. Reveal only the traversed arc.
function path(g,parent,name,sample,color,radius){
 const n=144,sides=8;
 const curve=new g.T.CatmullRomCurve3(Array.from({length:49},(_,i)=>new g.T.Vector3(...sample(i/48))));
 const strokes=[1.57,1].map((scale,i)=>{
  const geometry=new g.T.TubeGeometry(curve,n,radius*scale,sides,false);
  return g.place(parent,i?name:name+' border',geometry,g.ink(i?color:0xffffff),i?51:50);
 });
 return (amount,opacity=1)=>{
  const count=Math.floor(n*clamp(amount))*sides*6;
  for(const m of strokes){
   m.visible=count>0;
   m.geometry.setDrawRange(0,count);
   m.material.opacity=opacity;
  }
 };
}
function pionFlight(g,parent,event,hardware){
 const root=g.add(parent,'Pion flight');
 const coming=collision(g,root,.73);
 const range=.724;
 const pions=event.tracks.map(t=>{
  const color=pionColor(t.charge),name=t.charge>0?'pi+':'pi-';
  const dot=marker(g,root,name,color,.015);
  const trail=path(g,root,name+' path',u=>trackPoint(t,u*range),color,.0066);
  const speed=C*1e-9*Math.hypot(t.momentum[0],t.momentum[1])/t.energyGeV;
  return {t,dot,trail,speed};
 });
 const flashes=g.signals(root,'Deposits',6,0xffffff,68);
 const counters=g.signals(root,'Calibrated channels',6,0xffffff,72);
 const blocks={};
 for(const k of ['lxe','tof','csi'])blocks[k]=g.signals(root,k+' response',2,0xffffff,55,hardware[k].geometry,.62);
 const measured=event.records.filter(r=>r.kind!=='dc').map(r=>({...r,position:channelPosition(r.kind,r.channelId)}));
 return (stage,u,ns)=>{
  const drift=stage==='drift',collisionStage=stage==='annihilation';
  root.visible=drift||collisionStage||stage==='calorimeter';
  if(!root.visible)return;
  coming(collisionStage?u:1,.32);
  for(const {t,dot,trail,speed} of pions){
   const arc=Math.min(ns*speed,drift?.301:range);
   dot.visible=!drift&&ns>0&&ns<=2.6;
   dot.position.fromArray(trackPoint(t,arc));
   trail(arc/range,drift?.22:ns>2.6?.66:1);
  }
  const layers=Object.values(blocks);
  for(const b of layers)b.clear();
  flashes.clear();counters.clear();
  if(!drift){
   for(const hit of event.calorimeter)if(hit.flightNS<=ns){
    blocks[hit.kind].copy(hardware[hit.kind],hit.channelId,light[hit.kind]);
    flashes.put(hit.truePoint,.012+Math.sqrt(hit.energyMeV)*.0011,light[hit.kind]);
   }
   for(const record of measured)if(record.readyNS<=ns)
    counters.put(record.position,.013+.000034*(record.adc-CMD3.adcPedestal),0x233d6a);
  }
  for(const b of layers)b.finish();
  flashes.finish();counters.finish();
 };
}

function driftResponse(g,parent,event){
 const root=g.add(parent,'Gas ionization and drift');
 const n=event.hits.length;
 const ions=g.signals(root,'Ionization',n,0xffffff,61);
 const electrons=g.signals(root,'Drifting electrons',n,0x005de0,75);
 const sparks=g.signals(root,'Avalanches',n,0xec6700,72,new g.T.TorusGeometry(1,.158,6,16));
 const cores=g.signals(root,'Avalanche cores',n,0xffb400,73);
 const recorded=g.signals(root,'DC readouts',n,0x143c70,74);
 const all=[ions,electrons,sparks,cores,recorded];
 const guides=[],fire=[];
 for(const h of event.hits){
  const w=WIRES[h.wireId],end=pointOnWire(w,h.truePoint[2]);
  guides.push(h.truePoint,end);
  for(let i=0;i<6;i++)fire.push(radial((i+.5)*TAU/6,CMD3.cellSide),radial((i+1.5)*TAU/6,CMD3.cellSide));
 }
 const guide=g.lines(root,'Drift vectors',guides,0x164477,true);
 guide.material.opacity=.66;
 // A cell outline is centred at the actual ionization z, not the endplate.
 const outline=g.lines(root,'Fired cells',fire.map((v,i)=>{
  const h=event.hits[Math.floor(i/12)],w=WIRES[h.wireId];
  return [v[0]+w.x,v[1]+w.y,h.truePoint[2]];
 }),0x176087,true);
 outline.material.opacity=.58;
 return (stage,ns)=>{
  root.visible=stage==='drift'||stage==='annihilation';
  if(!root.visible)return;
  const close=stage==='drift';
  for(const b of all)b.clear();
  guide.visible=outline.visible=close;
  for(const h of event.hits){
   if(ns<h.flightNS)continue;
   const w=WIRES[h.wireId],end=pointOnWire(w,h.truePoint[2]);
   const age=ns-h.flightNS-h.driftNS;
   ions.put(h.truePoint,close?.00172:.0058,pionColor(event.tracks[h.trackId].charge));
   if(age<0)electrons.put(driftElectron(h,(ns-h.flightNS)/h.driftNS),close?.0023:.003);
   else if(ns<h.readoutNS){
    const t=age/CMD3.electronicsNS;
    sparks.put(end,.002+.006*smooth(t));
    cores.put(end,.002+.0015*Math.sin(Math.PI*t));
   }else recorded.put(end,.00275);
  }
  for(const b of all)b.finish();
 };
}

function trackReconstruction(g,parent,reconstruction,records,hardware){
 const root=g.add(parent,'Reconstruction from readout');
 const fitted=g.add(root,'Measured trajectories');
 const dc=records.filter(r=>r.kind==='dc');
 const channels=dc.map(r=>({...decodeDrift(r),a:r.adcA,b:r.adcB}));
 const circles=g.signals(fitted,'Drift circles',dc.length,0x155382,56,new g.T.TorusGeometry(1,.087,6,28));
 const wireMarks=g.signals(fitted,'Measured wire locations',dc.length,0x133858,69);
 for(const p of channels){
  circles.put([p.x,p.y,p.z],p.driftM);
  wireMarks.put([p.x,p.y,p.z],.00132);
 }
 circles.finish();wireMarks.finish();
 const dots=g.signals(fitted,'Fitted hit positions',dc.length,0xffffff,70);
 const ends=[g.signals(root,'End A',dc.length,0xb25615,65),g.signals(root,'End B',dc.length,0x1746b7,65)];
 const conductors=g.lines(root,'Charge division',channels.flatMap(p=>[pointOnWire(p,-CMD3.dcHalfZ),pointOnWire(p,CMD3.dcHalfZ)]),0x2d6691,true);
 conductors.material.opacity=.32;
 const range=.694;
 const traces=reconstruction.tracks.map(t=>{
  const measured={...t,fieldT:CMD3.fieldT,vertex:[0,0,t.z0]},name='Fitted pi'+(t.charge>0?'+':'-');
  return {t,measured,draw:path(g,fitted,name,u=>trackPoint(measured,u*range),pionColor(t.charge),.0039)};
 });
 const vertex=marker(g,fitted,'Common vertex',0x542386,.0092);
 vertex.position.z=reconstruction.vertexZ;
 const pairs=g.add(root,'Track-cluster matching');
 const matched=g.signals(pairs,'Matched clusters',4,0xffffff,67);
 const timed=g.signals(pairs,'Matched TOF',2,0xffffff,67);
 const blocks={};
 for(const k of ['lxe','tof','csi'])
  blocks[k]=g.signals(pairs,k+' cluster',2,0xffffff,54,hardware[k].geometry,.72);
 const matches=records.filter(r=>r.kind!=='dc').map(r=>{
  const p=channelPosition(r.kind,r.channelId);
  const {measured}=traces.find(({t})=>t.momentum[0]*p[0]+t.momentum[1]*p[1]>0);
  const s=2*measured.radius*Math.asin(CMD3[r.kind+'Radius']/(2*measured.radius));
  const crossing=trackPoint(measured,s);
  if(r.kind==='tof')p[2]=crossing[2]; // a strip spans the barrel length
  const link=g.lines(pairs,'Residual',[crossing,p],light[r.kind],true);
  return {r,p,s,link};
 });
 return (stage,u)=>{
  const transverse=stage==='transverse-fit',long=stage==='longitudinal',complete=stage==='event';
  root.visible=transverse||long||complete;
  if(!root.visible)return;
  const lift=long?smooth((u-.42)/.46):complete?1:0;
  fitted.scale.z=lift;
  const span=complete?blend(.304,range,u/.68):.304*(transverse?clamp((u-.42)/.49):1);
  dots.clear();
  for(const {t,draw} of traces){
   draw(span/range);
   for(const p of t.coordinates)if(p.s<=span)dots.put([p.x,p.y,p.z],complete?.006:.0038,pionColor(t.charge));
  }
  dots.finish();
  pairs.visible=complete;
  if(complete){
   const all=[matched,timed,...Object.values(blocks)];
   for(const b of all)b.clear();
   for(const {r,p,s,link} of matches){
    link.visible=s<=span;
    if(!link.visible)continue;
    const deposited=(r.adc-CMD3.adcPedestal)*CMD3.adcGeVPerCount;
    blocks[r.kind].copy(hardware[r.kind],r.channelId,light[r.kind]);
    (r.kind==='tof'?timed:matched).put(p,.011+Math.sqrt(deposited)*.036,light[r.kind]);
   }
   for(const b of all)b.finish();
  }
  vertex.visible=span>0;
  wireMarks.mesh.visible=circles.mesh.visible=!complete;
  conductors.visible=long;
  for(const [i,pulse] of ends.entries()){
   pulse.clear();
   if(long)for(const p of channels){
    const z=blend(p.z,i?-CMD3.dcHalfZ:CMD3.dcHalfZ,smooth(u/.4));
    pulse.put([p.x,p.y,z],.0056*Math.sqrt((i?p.b:p.a)/1000));
   }
   pulse.finish();
  }
 };
}

function photonEvent(g,frame,hardware){
 const event=sndEvent(),root=g.add(frame,'Neutral event');
 const coming=collision(g,root,.64);
 const photons=event.photons.map(p=>{
  const at=r=>p.direction.map(v=>v*r);
  const head=marker(g,root,'Photon '+(p.id+1),0xef8600,.014);
  const draw=path(g,root,'Neutral ray '+(p.id+1),u=>at(u*.48),0xcf6900,.0056);
  return {at,head,draw};
 });
 const lit=g.signals(root,'NaI signals',6,0xffffff,63);
 const blocks=SND.radii.map((r,i)=>{
  const bank=hardware.channels[i*560].bank;
  return g.signals(root,'NaI pulses '+i,2,0xffffff,54,bank.geometry,.82);
 });
 const depositColors=[0xf1a213,0xf06e0e,0xc43628];
 return (stage,u)=>{
  root.visible=stage==='snd';
  if(!root.visible)return;
  coming(u,.18);
  const r=u<.36?blend(0,.28,(u-.18)/.18):blend(.28,.48,(u-.36)/.36);
  for(const {at,head,draw} of photons){
   head.visible=u>.18&&u<.72;
   head.position.fromArray(at(r));
   draw(r/.48);
  }
  const {records}=sndState(u,event);
  lit.clear();
  for(const b of blocks)b.clear();
  for(const signal of records){
   const {bank,index}=hardware.channels[signal.channelId];
   blocks[signal.layer].copy(bank,index,depositColors[signal.layer]);
   const energy=(signal.adc-SND.pedestal)*SND.gainGeV;
   const center=new g.T.Matrix4();
   bank.getMatrixAt(index,center);
   lit.put(new g.T.Vector3().setFromMatrixPosition(center).toArray(),.014+energy*.049,0x7d280b);
  }
  lit.finish();
  for(const b of blocks)b.finish();
 };
}

export function buildDetectorView(kit,cmdFrame,sndFrame){
 const g=primitives(kit.THREE),cmd=cmdHardware(g,cmdFrame),snd=sndHardware(g,sndFrame);
 // This one deterministic event is fit once. Only the reconstruction views
 // have access to the result. Flight and readout are replayable by time alone.
 const event=createDetectorEvent(),fit=reconstructEvent(event.records);
 const signalRoot=g.add(cmdFrame,'CMD-3 signals');
 const flight=pionFlight(g,signalRoot,event,cmd);
 const drift=driftResponse(g,signalRoot,event);
 const tracking=trackReconstruction(g,signalRoot,fit,event.records,cmd);
 const photons=photonEvent(g,sndFrame,snd);
 function update(stage,f){
  const u=clamp(f),active=phases.has(stage);
  const passive=stage==='overview'?'overview':'passive';
  const dc=stage==='drift'||stage==='transverse-fit'||stage==='longitudinal';
  cmd.show(active?(dc?'dc':'active'):passive);
  snd.show(stage==='snd'?'active':passive);
  signalRoot.visible=active;
  if(active){
   const ns=detectorTimeNS(stage,u);
   flight(stage,u,ns);drift(stage,ns);tracking(stage,u);
  }
  photons(stage,u);
 }
 update('overview',0);
 return {update,event,fit};
}
