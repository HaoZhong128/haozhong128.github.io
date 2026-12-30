import {PANEL,braggRings,diffractionState,grid,pixelMask} from './alba-diffraction.js';

const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),phase=t=>t-Math.floor(t);
const metal=0x9eaec3,navy=0x2a4662,cyan=0x149ca3,ink=0x19314d,copper=0xc47235;
const gold=0xffa126,hot=0xff6419,aqua=0x00b8bd;
const position=(r,a,z)=>[r*Math.cos(a),r*Math.sin(a),z];
const v3=(T,p)=>new T.Vector3(...p);
function group(T,parent,name,chapter){
 const o=new T.Group();o.name=name;o.userData.chapter=chapter;parent.add(o);return o;
}
function hardware(part,chapter){
 part.traverse(m=>{if(!m.userData.chapter)m.userData.chapter=chapter;});return part;
}
function lathe(kit,parent,profile,color,cut=false,segments=40,options={}){
 const T=kit.THREE,points=profile.map(([x,z])=>new T.Vector2(x,z));
 const geometry=new T.LatheGeometry(points,segments,cut?Math.PI*.82:0,cut?Math.PI*1.35:tau);
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.36,metalness:.48,...options}));
 m.rotation.x=Math.PI/2;parent.add(m);return m;
}
function washer(kit,parent,z,r1,r2,d,color,cut=false){
 const l=z-d/2,r=z+d/2;
 return lathe(kit,parent,[[r1,l],[r2,l],[r2,r],[r1,r],[r1,l]],color,cut);
}
function series(T,mesh,count,pose){
 const obj=new T.Object3D();
 for(let i=0;i<count;i++){
  const [p,d,angles,c]=pose(i);
  obj.position.fromArray(p);obj.scale.fromArray(d);obj.rotation.set(...angles);obj.updateMatrix();
  mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(c));
 }
 mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
}
function blocks(kit,root,count,pose,geometry){
 const T=kit.THREE,m=new T.InstancedMesh(geometry||new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({metalness:.33,roughness:.41}),count);
 series(T,m,count,pose);root.add(m);return m;
}
function makeCell(kit,upstream){
 const T=kit.THREE,station=group(T,upstream,'Diamond anvil cell · radial section','anvil');
 const gasket=washer(kit,station,0,.0036,.017,.0034,0xbe8747,true),anvils=[];
 for(const sign of [-1,1]){
  const block=group(T,station,'Diamond and backing plate','anvil');anvils.push(block);
  block.position.z=sign*.0017;block.rotation.y=sign<0?Math.PI:0;
  // Leave the +x side open on both ends. The central 24° exit remains clear.
  const body=group(T,block,'Half-cell','anvil');
  if(sign<0)body.rotation.z=Math.PI;
  const diamond=lathe(kit,body,[[0,0],[.0044,0],[.0127,.0095],[.0127,.0105],[.0102,.014],[0,.014]],0x55ccf5,false,12,
    {transparent:true,opacity:.46,metalness:.08,roughness:.18,depthWrite:false,flatShading:true});
  const rim=new T.LineSegments(new T.EdgesGeometry(diamond.geometry,18),new T.LineBasicMaterial({color:0x1688bc,transparent:true,opacity:.76}));
  rim.rotation.copy(diamond.rotation);body.add(rim);
  lathe(kit,body,[[.007,.014],[.0177,.014],[.022,.019],[.022,.025],[.0126,.025],[.007,.014]],navy,true);
  washer(kit,body,.0215,.0205,.032,.006,metal,true);
  washer(kit,body,.025,.023,.032,.0017,cyan,true);
  washer(kit,body,.016,.018,.0295,.0029,copper,true);
  washer(kit,body,.0132,.018,.0295,.0028,0x597c9b,true);
  for(const a of [1.32,2.18,3.04,3.9,4.76]){
   const [x,y]=position(.0265,a,0);
   kit.cylinder(x,y,.0261,.002,.003,navy,body,'z');
   kit.cylinder(x,y,.0277,.00093,.0004,metal,body,'z');
  }
 }
 // The two schematic seat shadows are also clipped in the numerical mask.
 for(const k of [-1,1]){
  const shade=kit.box(k*.0133*Math.SQRT1_2,k*.0133*Math.SQRT1_2,.028,.00823,.00291,.0006,navy,station);
  shade.rotation.z=Math.PI/4;
 }
 const grains=blocks(kit,station,118,i=>{
  const u=(i+.5)/118,p=position(.00315*Math.sqrt(u),i*2.39996,.00228*(phase(i*.357)-.5));
  return [p,[.00053,.00041,.0005],[i*.128,i*.362,i*.614],[0x9a441e,0xffb534,0xf37832,0xffdd66][i%4]];
 },new T.DodecahedronGeometry(1,0));
 // Pinhole, translation carriage, shaft and stepped sample support.
 for(const [z,r,d,c]of [[-.082,.023,.006,navy],[-.078,.015,.003,copper],[-.076,.007,.0016,metal]])
  washer(kit,station,z,.00155,r,d,c);
 kit.box(0,-.047,-.082,.012,.057,.011,metal,station);
 kit.box(0,-.044,0,.024,.044,.031,0x507491,station);
 for(const [y,w,h,d,c]of [[-.063,.076,.008,.072,metal],[-.073,.089,.012,.074,navy],[-.084,.099,.009,.082,metal],[-.094,.13,.01,.208,navy]])
  kit.box(0,y,-.012,w,h,d,c,station);
 kit.cylinder(.05,-.072,-.01,.006,.02,copper,station,'x');
 kit.cylinder(.064,-.072,-.01,.011,.014,ink,station,'x');
 hardware(station,'anvil');return {station,gasket,anvils,grains};
}

function makePanel(kit,root){
 const T=kit.THREE,body=group(T,root,'PILATUS4 · CdTe','pixels');
 const casing=group(T,body,'Detector carriage','pixels');
 // Overall housing 340 × 370 × 500 mm, with the readout behind the sensor.
 kit.box(0,0,.507,.338,.368,.486,navy,casing);
 kit.box(0,0,.258,.318,.341,.012,ink,body);
 for(const s of [-1,1]){
  kit.box(s*.132,0,.252,.029,.285,.008,metal,body);
  kit.box(0,s*.138,.252,.235,.029,.008,metal,body);
  kit.box(s*.155,0,.259,.009,.31,.008,cyan,body);
  kit.box(s*.171,0,.326,.005,.328,.119,0x547990,casing);
  kit.box(s*.171,0,.407,.005,.328,.016,cyan,casing);
  for(const y of [-.126,0,.126])kit.cylinder(s*.134,y,.246,.0038,.004,navy,body,'z');
  kit.box(s*.114,-.216,.502,.037,.066,.296,0xaabaca,casing);
 }
 kit.box(0,-.251,.46,.344,.024,.619,ink,casing);
 blocks(kit,casing,24,i=>[[(i%2?1:-1)*.1703,0,.448+Math.floor(i/2)*.021],[.005,.305,.009],[0,0,0],0x526e89]);
 const tiles=blocks(kit,body,18,i=>[[(i%3-1)*.078,(Math.floor(i/3)-2.5)*.04125,.2505],[.07695,.03825,.001],[0,0,0],0x234960]);
 blocks(kit,body,18,i=>[[(i%3-1)*.078,(Math.floor(i/3)-2.5)*.04125,.24994],[.00015,.03825,.0001],[0,0,0],ink]);
 const g=grid(),data=new Uint8Array(g.width*g.height*4),map=new T.DataTexture(data,g.width,g.height);
 map.colorSpace=T.SRGBColorSpace;map.minFilter=map.magFilter=T.LinearFilter;
 const face=new T.Mesh(new T.PlaneGeometry(PANEL.width*.00015,PANEL.height*.00015),new T.MeshBasicMaterial(
   {map,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 face.position.z=.25;body.add(face);
 const palette=Array.from({length:256},(_,i)=>{
  const t=clamp(Math.sqrt(i/95));
  // Low dark counts, cyan shoulders, yellow to white core.
  return [26+Math.round(229*clamp((t-.35)/.48)),53+Math.round(194*t),81+Math.round(130*Math.sin(2.6*t))];
 });
 let previousImage,previousSweep;
 function paint(s){
  const show=!!s?.image;
  face.visible=show;tiles.visible=!show;
  if(!show||s.image===previousImage&&s.sweep===previousSweep)return;
  previousImage=s.image;previousSweep=s.sweep;
  for(let i=0;i<s.image.length;i++){
   const j=i*4,shade=g.mask[i];
   const p=shade?[8,20,37]:palette[s.image[i]];
   const k=g.azimuth[i]<s.sweep?1:.36;
   data[j]=p[0]*k;data[j+1]=p[1]*k;data[j+2]=p[2]*k;data[j+3]=255;
  }
  map.needsUpdate=true;
 }
 hardware(body,'pixels');return {body,tiles,casing,face,paint};
}

function makeCone(kit,effects,ring,i){
 const T=kit.THREE,r=ring.radiusMM*.001,group3=group(T,effects,'('+ring.hkl+')','powder');
 const color=[hot,aqua,0xffac20,0x6a6fea,0x37a7ef][i];
 const wires=[],points=[];
 for(let j=0;j<840;j++){
  const a=j*tau/840,p=position(r,a,.24957);
  const x=Math.round(776+p[0]/.00015),y=Math.round(814.5+p[1]/.00015),m=pixelMask(x,y);
  if(!m)points.push(v3(T,p));
  if(j%42===0&&m!=='cell'&&m!=='stop')wires.push(v3(T,[0,0,0]),v3(T,p));
 }
 const flights=new T.LineSegments(new T.BufferGeometry().setFromPoints(wires),
  new T.LineBasicMaterial({color,transparent:true,opacity:i===0?.73:.32,depthWrite:false}));
 const hits=new T.Points(new T.BufferGeometry().setFromPoints(points),
  new T.PointsMaterial({color,size:2.6,sizeAttenuation:false,toneMapped:false}));
 const front=new T.Mesh(new T.RingGeometry(r-.0007,r+.0007,120),
  new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.76,depthWrite:false,toneMapped:false}));
 group3.add(flights,front,hits);
 return {flights,front,hits};
}

export function buildDiffraction(kit,root){
 const T=kit.THREE,upstream=group(T,root,'Sample translation and direct beam stop','anvil');
 const cell=makeCell(kit,upstream),panel=makePanel(kit,root);
 const stop=kit.cylinder(0,0,.176,.005,.009,ink,upstream,'z');stop.userData.chapter='powder';
 const arm=kit.box(0,-.076,.176,.00294,.152,.0032,navy,upstream);arm.userData.chapter='powder';
 const effects=group(T,root,'Incident photons and detector overlays','powder');
 const incoming=kit.line([[0,0,-.265],[0,0,0]],gold,effects,.88),primary=kit.line([[0,0,0],[0,0,.1715]],hot,effects,.88);
 const photons=kit.particles(30,.00088,gold,effects),outgoing=kit.particles(120,.00138,hot,effects);
 const cones=braggRings(4).map((r,i)=>makeCone(kit,effects,r,i));
 const sweep=group(T,effects,'Azimuthal sweep','integration');
 const fan=new T.Mesh(new T.RingGeometry(.035,.106,45,1,-.15,.15),
   new T.MeshBasicMaterial({side:T.DoubleSide,color:gold,transparent:true,opacity:.48,toneMapped:false,depthWrite:false}));
 sweep.add(fan);sweep.position.z=.2491;
 kit.line([[.035,0,0],[.106,0,0]],0xffed96,sweep,1);
 const guide=new T.Mesh(new T.RingGeometry(.987,1.013,128),
   new T.MeshBasicMaterial({side:T.DoubleSide,color:hot,transparent:true,opacity:.92,toneMapped:false,depthWrite:false}));
 guide.position.z=.2491;effects.add(guide);
 // Bracket the column rather than painting over its measured counts.
 const column=group(T,effects,'PILATUS4 · sampled column','pixels');
 for(const sign of [-1,1])kit.line([[sign*.00145,-.12,0],[sign*.00145,.12,0]],gold,column,.94);
 const cursor=new T.Mesh(new T.RingGeometry(.003,.0041,36),new T.MeshBasicMaterial(
   {side:T.DoubleSide,color:0xfff8b9,transparent:true,opacity:.98,toneMapped:false,depthWrite:false}));
 column.add(cursor);
 const baseline=group(T,effects,'PILATUS4 · ambient (111)','compression');
 const r0=braggRings(4)[0].radiusMM*.001;
 for(let i=0;i<36;i++)kit.line([position(r0,i*tau/36,.249),position(r0,(i+.59)*tau/36,.249)],0x7fcdfd,baseline,.97);
 const arrows=[];
 for(const sign of [-1,1])for(const side of [-1,1]){
  const a=kit.arrow([.017,.008*side,.039*sign],[0,0,-sign],.015,hot,effects);
  a.setLength(.015,.004,.0038);arrows.push(a);
 }
 function update(stage,f,state){
  const s=state??diffractionState(stage,f);
  const close=stage==='anvil'||stage==='compression'&&f<.53;
  const reading=stage==='pixels'||stage==='integration'||stage==='refine'||stage==='compression'&&!close;
  upstream.visible=!reading;
  panel.casing.visible=stage!=='powder'&&!close;panel.paint(s);
  effects.visible=!!s;
  if(!s)return;
  for(const [i,d] of cell.anvils.entries())d.position.z=(i?1:-1)*.0017*(1-.37*s.compression);
  cell.gasket.scale.y=cell.grains.scale.z=1-.37*s.compression;
  for(const [i,a] of arrows.entries()){
   a.visible=stage==='compression'&&close;
   a.position.z=(i<2?-1:1)*(.04-.009*s.compression);
  }
  const front=stage==='anvil'?.265+.1715*clamp(f/.64):.4365;
  incoming.visible=primary.visible=photons.visible=!reading;
  incoming.scale.z=clamp(front/.265);incoming.position.z=-.265*(1-incoming.scale.z);
  primary.scale.z=clamp((front-.265)/.1715);
  if(!reading){
   const cloud=[];
   for(let j=0;j<30;j++){
    const z=phase(j/30+2*f)*.4365;
    if(z<front)cloud.push([0,0,z-.265]);
   }
   kit.setParticles(photons,cloud);
  }
  const flights=[];
  for(const [i,c] of cones.entries()){
   const t=clamp((f-.065-i*.103)/.44),on=stage==='powder';
   c.flights.visible=on&&t>0;
   c.flights.scale.setScalar(t);
   c.hits.visible=on&&t===1;
   c.front.visible=on&&t>0&&t<1;c.front.scale.setScalar(t);c.front.position.z=.24957*t;
   if(on){
    for(let k=0;k<24;k++){
     const a=tau*phase(k*.618+i*.123),u=phase(3*f+k*.37);
     if(u>t)continue;
     const r=s.rings[i].radiusMM*.001;
     const m=pixelMask(Math.round(776+r*Math.cos(a)/.00015),Math.round(814.5+r*Math.sin(a)/.00015));
     if((m==='cell'&&u>.11)||(m==='stop'&&u>.7))continue;
     flights.push(position(u*r,a,u*.24957));
    }
   }
  }
  kit.setParticles(outgoing,flights);
  column.visible=!!s.probe;
  if(s.probe){column.position.set(s.probe.x*.001,0,.2488);cursor.position.y=s.probe.y*.001;}
  baseline.visible=stage==='compression'&&reading;
  sweep.visible=stage==='integration'&&s.sweep<1;sweep.rotation.z=tau*s.sweep;
  guide.visible=!!s.fit||stage==='compression'&&reading;
  if(guide.visible){
   // A narrow locator is drawn next to the ring, without replacing the pixels.
   const r=s.fit?.peaks.at(-1),rad=r?PANEL.distance*Math.tan(r.angleDeg*Math.PI/180):s.radiusMM;
   guide.scale.setScalar((rad+(r?2.6:1.2))*.001);
  }
 }
 update('overview',0);
 return {update,cell,panel,stop,upstream,effects,cones,primary,incoming,photons,sweep,guide,column,cursor,baseline};
}
