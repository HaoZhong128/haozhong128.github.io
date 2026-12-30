import {component} from './bepc-components.js';
import {align,torus} from './esrf-components.js';
import * as L from './ithemba-layout.js';
import {MACHINES,DEG,TAU} from './ithemba-physics.js';
import {DETECTOR} from './ithemba-spectrometer.js';
import {PADDLES,DAQ} from './ithemba-experiment.js';
export const COLORS={proton:0xbd7b4d,primary:0x91a0b0,electron:0x377dc0,photon:0xd3ac45,signal:0x489878,steel:0x9eb1bf,coil:0xc29d75,spc2:0x9a91ad,ssc:0x769aaa,quad:0x9099b2,rf:0xcbb187,detector:0x88aaa6};
const C=COLORS,cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mat=(T,color,extra={})=>new T.MeshStandardMaterial({color,metalness:.4,roughness:.43,...extra});
export function openPipe(kit,parent,path,r=.045){const p=kit.pipe(L.sample(path.point,80),r,C.steel,parent);p.material.transparent=true;p.material.opacity=.14;p.material.depthWrite=false;kit.line(L.sample(path.point,120),0x9aaebb,parent,.32);return p;}
function shell(kit,parent,length,r,color=C.steel){const m=new kit.THREE.Mesh(new kit.THREE.CylinderGeometry(r,r,length,40,1,true,.2*Math.PI,1.6*Math.PI),mat(kit.THREE,color,{transparent:true,opacity:.2,side:kit.THREE.DoubleSide,depthWrite:false}));m.rotation.z=Math.PI/2;parent.add(m);return m;}
function sector(kit,parent,center,inner,outer,angle,span,y,depth,color){
 const T=kit.THREE,shape=new T.Shape();for(let i=0;i<=48;i++){const a=angle-span/2+span*i/48,p=[center[0]+outer*Math.cos(a),-center[2]-outer*Math.sin(a)];i?shape.lineTo(...p):shape.moveTo(...p);}
 for(let i=48;i>=0;i--){const a=angle-span/2+span*i/48;shape.lineTo(center[0]+inner*Math.cos(a),-center[2]-inner*Math.sin(a));}shape.closePath();const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});geometry.rotateX(-Math.PI/2);const mesh=new T.Mesh(geometry,mat(T,color));mesh.position.y=y;parent.add(mesh);return mesh;
}
function ribbon(kit,parent,path,width,field,offset,depth,color){
 const T=kit.THREE,vertices=[],indices=[],n=40;
 for(let i=0;i<=n;i++){const p=path.point(i/n),side=L.norm(cross(field,path.tangent(i/n)));for(const v of [[-1,0],[1,0],[-1,1],[1,1]])vertices.push(...L.add(p,L.add(L.mul(side,width*v[0]),L.mul(field,offset+depth*v[1]))));}
 for(let i=0;i<n;i++){const a=i*4,b=a+4;for(const [x,y]of [[0,1],[2,3],[0,2],[1,3]])indices.push(a+x,b+x,b+y,a+x,b+y,a+y);}indices.push(0,2,3,0,3,1,n*4,n*4+1,n*4+3,n*4,n*4+3,n*4+2);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();const mesh=new T.Mesh(geo,mat(T,color,{side:T.DoubleSide}));parent.add(mesh);return mesh;
}
function dipole(kit,parent,path,{id='',width=.4,gap=.26,color=C.ssc}={}){
 const root=new kit.THREE.Group();root.userData.part='curved-dipole';parent.add(root);let field=L.norm(cross(path.tangent(.05),path.tangent(.95)));if(Math.hypot(...field)<.5)field=[0,1,0];const dominant=field.map(Math.abs).indexOf(Math.max(...field.map(Math.abs)));if(field[dominant]<0)field=L.mul(field,-1);
 const lower=ribbon(kit,root,path,width,field,-gap/2-.18,.18,color),roof=ribbon(kit,root,path,width,field,gap/2,.18,color),coils=[ribbon(kit,root,path,width*.85,field,-gap/2-.24,.06,C.coil),ribbon(kit,root,path,width*.85,field,gap/2+.18,.06,C.coil)],yokes=[];
 for(const u of [.15,.5,.85]){const p=path.point(u),side=L.norm(cross(field,path.tangent(u))),support=L.add(p,L.mul(side,width+.09)),g=align(kit,root,support,path.tangent(u));const box=kit.box(0,0,0,Math.min(.4,path.length/4),gap+.55,.18,color,g);if(Math.abs(field[0])>.7)box.rotation.x=Math.PI/2;yokes.push(box);}
 return {id,root,path,lower,roof,coils,yokes,field,gap,width};
}
function plates(kit,parent,position,direction,length=.8,spacing=.12){const root=align(kit,parent,position,direction),faces=[];for(const z of [-spacing/2,spacing/2])faces.push(kit.box(0,0,z,length,.24,.025,C.rf,root));const field=kit.arrow([0,0,-spacing*.35],[0,0,1],spacing*.7,C.rf,root);field.setLength(spacing*.7,.025,.015);return {root,faces,field};}
function rfBuncher(kit,parent,station){const root=align(kit,parent,station.position,station.direction);root.userData.chapter='buncher';shell(kit,root,1.8,.48,C.rf);for(const x of [-.7,-.18,.18,.7])torus(kit,root,x,.22,.045,C.rf);kit.cylinder(0,.7,0,.075,.6,C.coil,root);const fields=[-.43,.43].map(x=>{const a=kit.arrow([x-.09,0,0],[1,0,0],.18,C.rf,root);a.setLength(.18,.05,.03);return a;});return {root,fields};}
function sourceHardware(kit,parent){
 const root=align(kit,parent,L.CENTERS.source,[1,0,0]);root.userData.chapter='source';shell(kit,root,2.6,.63);const solenoids=[],hexapoles=[],electrodes=[];
 for(const x of [-.9,0,.9]){const coil=new kit.THREE.Group();coil.position.x=x;root.add(coil);for(let j=0;j<4;j++)torus(kit,coil,(j-1.5)*.09,.75,.06,C.spc2);solenoids.push(coil);}
 for(let i=0;i<6;i++){const a=i*TAU/6;hexapoles.push(kit.box(0,.55*Math.cos(a),.55*Math.sin(a),2.1,.12,.12,C.steel,root));}
 for(const x of [1.45,1.8,2.15])electrodes.push(torus(kit,root,x,.22,.045,C.rf));kit.cylinder(-.6,1.0,0,.08,.9,C.coil,root);kit.box(-.6,1.5,0,.65,.28,.38,C.steel,root);
 const bends=L.SOURCE_BENDS.map(p=>dipole(kit,parent,p,{width:.4,color:C.spc2}));openPipe(kit,parent,L.PATHS.sourceLine);openPipe(kit,parent,L.PATHS.sourceTransport);
 const transportLenses=L.SOURCE_LENSES.map(({position,direction,id,polarity})=>{
  const lens=align(kit,parent,position,direction);lens.userData.chapter='source-extraction';lens.name=id;
  const turns=[];for(let i=-2;i<=2;i++)turns.push(torus(kit,lens,.077*i,.34,.035,polarity>0?0xbc8059:0x498994));
  return {root:lens,id,polarity,turns};
 });
 const slit=align(kit,parent,L.PATHS.sourceLine.point(.78),[1,0,0]);slit.userData.chapter='source-extraction';
 for(const z of [-.24,.24])kit.box(0,0,z,.06,.52,.3,C.steel,slit);
 return {root,solenoids,hexapoles,electrodes,bends,transportLenses,slit};
}
function spc2Hardware(kit,parent){
 const root=new kit.THREE.Group();root.userData.chapter='spc2-acceleration';parent.add(root);const c=L.CENTERS.spc2,r=MACHINES.spc2.extractionRadius*L.SCALE,upper=[],sectors=[],rf=[],boreRadius=.11;
 sector(kit,root,c,boreRadius,1.74,0,TAU,-.62,.2,C.spc2);upper.push(sector(kit,root,c,boreRadius,1.74,0,TAU,.42,.2,C.spc2));
 for(let i=0;i<4;i++){const a=(45+i*90)*DEG,lower=sector(kit,root,c,.2,1.65,a,45*DEG,-.42,.18,C.spc2),roof=sector(kit,root,c,.2,1.65,a,45*DEG,.24,.18,C.spc2);sectors.push({lower,roof});upper.push(roof);}
 for(const y of [-.72,.72]){const ring=new kit.THREE.Mesh(new kit.THREE.TorusGeometry(1.81,.11,10,80),mat(kit.THREE,C.coil));ring.rotation.x=Math.PI/2;ring.position.set(c[0],y,c[2]);root.add(ring);if(y>0)upper.push(ring);}
 for(const a of [0,Math.PI]){const dee=new kit.THREE.Group();root.add(dee);const lower=sector(kit,dee,c,.09,r+.05,a,90*DEG,-.12,.04,C.rf),roof=sector(kit,dee,c,.09,r+.05,a,90*DEG,.08,.04,C.rf);upper.push(roof);const p=L.polar('spc2',2.3,a),stem=align(kit,dee,p,[Math.cos(a),0,Math.sin(a)]);shell(kit,stem,1.5,.28,C.rf);kit.cylinder(0,0,0,.09,1.45,C.coil,stem,'x');rf.push({root:dee,lower,roof});}
 const inflector=new kit.THREE.Group();inflector.userData.chapter='axial';root.add(inflector);for(const side of [-1,1]){const p={point:u=>{const q=L.PATHS.inflector.point(u);return L.add(q,[0,0,side*.018]);},tangent:u=>L.PATHS.inflector.tangent(u)};kit.pipe(L.sample(p.point,40),.009,C.rf,inflector);}openPipe(kit,root,L.PATHS.axial,.025);
 const axialSolenoids=[];for(const y of [-4,-2]){const coil=new kit.THREE.Mesh(new kit.THREE.TorusGeometry(.26,.07,10,40),mat(kit.THREE,C.spc2));coil.rotation.x=Math.PI/2;coil.position.set(c[0],y,c[2]);root.add(coil);axialSolenoids.push(coil);}
 const extraction=[{id:'EEC',...plates(kit,root,L.PATHS.spc2Extraction.point(.04),L.PATHS.spc2Extraction.tangent(.04),.3,.08)}];for(const u of [.42,.78]){const path=L.functionPath(t=>L.PATHS.spc2Extraction.point(u-.06+.12*t));extraction.push({id:'magnetic-channel',...dipole(kit,root,path,{width:.13,gap:.13,color:C.spc2})});}openPipe(kit,root,L.PATHS.spc2Extraction,.025);
 const axialTriplets=[-7.55,-5.95].map(y=>[0,.47,.94].map(dy=>{
  const q=component(kit,'quadrupole',root,[c[0],y+dy,c[2]],[0,1,0],.26);q.userData.chapter='axial';return q;
 }));
 const steering=align(kit,root,[c[0],-3,c[2]],[0,1,0]);steering.userData.chapter='axial';
 for(const side of [-1,1]){kit.box(0,side*.24,0,.31,.07,.24,C.coil,steering);kit.box(0,0,side*.24,.31,.24,.07,C.spc2,steering);}
 return {root,sectors,rf,upper,boreRadius,inflector,axialSolenoids,axialTriplets,steering,extraction};
}
function sscHardware(kit,parent){
 const root=new kit.THREE.Group();root.userData.chapter='ssc-acceleration';parent.add(root);const c=L.CENTERS.ssc,sectors=[],upper=[],rf=[];
 for(let i=0;i<4;i++){
  const a=(45+i*90)*DEG,g=new kit.THREE.Group();root.add(g);const lower=sector(kit,g,c,1.0,13.9,a,34*DEG,-.62,.3,C.ssc),roof=sector(kit,g,c,1.0,13.9,a,34*DEG,.32,.3,C.ssc);upper.push(roof);
  const coils=[];for(const y of [-.78,.78]){const p=[];for(let j=0;j<=30;j++){const t=a-17*DEG+34*DEG*j/30;p.push([13.8*Math.cos(t),y,13.8*Math.sin(t)]);}for(let j=30;j>=0;j--){const t=a-17*DEG+34*DEG*j/30;p.push([1.0*Math.cos(t),y,1.0*Math.sin(t)]);}p.push(p[0]);const coil=kit.pipe(p,.13,C.coil,g);coils.push(coil);if(y>0)upper.push(coil);}
  const yoke=align(kit,g,L.polar('ssc',14.5,a),[Math.cos(a),0,Math.sin(a)]);kit.box(0,0,0,.8,2.2,5.0,C.ssc,yoke);
  const trimUpper=new kit.THREE.Group();g.add(trimUpper);upper.push(trimUpper);for(let j=0;j<29;j++){const r=1.25+j*(12.3/28),points=L.sample(u=>[r*Math.cos(a+(u-.5)*33*DEG),-.30,r*Math.sin(a+(u-.5)*33*DEG)],32);kit.line(points,C.coil,g,.7);kit.line(points.map(p=>[p[0],.30,p[2]]),C.coil,trimUpper,.7);}
  sectors.push({root:g,lower,roof,coils,yoke});
 }
 for(const a of [-Math.PI/2,Math.PI/2]){
  const g=new kit.THREE.Group();root.add(g);const lower=sector(kit,g,c,2.5,13.5,a,49*DEG,-.16,.08,C.rf),roof=sector(kit,g,c,2.5,13.5,a,49*DEG,.08,.08,C.rf);upper.push(roof);
  const vacuum=sector(kit,g,c,2.3,14.0,a,55*DEG,-.40,.8,C.steel);vacuum.material.transparent=true;vacuum.material.opacity=.1;vacuum.material.depthWrite=false;
  const stem=L.polar('ssc',12.8,a);for(const side of [-1,1]){const m=kit.cylinder(stem[0],side*3.2,stem[2],.72,5.3,C.rf,g,'y',{transparent:true,opacity:.22,depthWrite:false});kit.cylinder(stem[0],side*3.2,stem[2],.18,5.2,C.coil,g);if(side>0)upper.push(m,g.children.at(-1));}
  rf.push({root:g,lower,roof,vacuum,angle:a});
 }
 const flatRoot=new kit.THREE.Group();root.add(flatRoot);const flatCenter=[-8.8,0,-1.65];for(const y of [-.2,.2])kit.box(flatCenter[0],y,flatCenter[2],3,.10,1.1,C.rf,flatRoot);kit.cylinder(-9.3,1.3,-1.65,.25,2.2,C.coil,flatRoot);const flatTop={root:flatRoot,active:false};
 const injection=L.SSC_INJECTION_COMPONENTS.map(p=>dipole(kit,root,p,{id:p.id,width:p.id==='MIC'?.13:.20,gap:.16,color:C.ssc}));for(const p of injection)p.root.userData.chapter='ssc-injection';
 const extraction=L.SSC_EXTRACTION_COMPONENTS.map((s,i)=>({id:s.id,...(i===0?plates(kit,root,s.position,s.direction,.9,.13):{root:component(kit,'septum',root,s.position,s.direction,.36)})}));for(const p of extraction)p.root.userData.chapter='ssc-extraction';
 openPipe(kit,root,L.PATHS.sscInjection,.035);openPipe(kit,root,L.PATHS.sscExtraction,.035);
 return {root,sectors,upper,rf,flatTop,injection,extraction,trimPairsPerSector:29};
}
function collimator(kit,parent,station){
 const g=align(kit,parent,station.position,station.direction),T=kit.THREE,shape=new T.Shape();shape.absarc(0,0,.72,0,TAU,false);for(let i=0;i<6;i++){const a=i*TAU/6,hole=new T.Path();hole.absarc(.45*Math.cos(a),.45*Math.sin(a),.0275*L.SCALE,0,TAU,true);shape.holes.push(hole);}
 const geo=new T.ExtrudeGeometry(shape,{depth:.08,bevelEnabled:false});const disk=new T.Mesh(geo,mat(T,C.steel));disk.rotation.y=Math.PI/2;disk.position.z=.45;g.add(disk);return {root:g,holes:6};
}
function k600Hardware(kit,parent){
 const target=align(kit,parent,L.K600.target,[0,0,-1]);target.userData.chapter='target';const chamber=kit.cylinder(0,0,0,.42,.65,C.steel,target,'y',{transparent:true,opacity:.12,depthWrite:false});const foil=kit.box(0,0,0,.009,.25,.25,0xbaa98d,target);kit.box(0,-.45,0,.06,.65,.05,C.steel,target);
 // Apertures are enlarged for the explanatory dispersion rays. D2 accepts
 // both the selected ray and the higher-rigidity primary on its way to the stop.
 const quadrupole=component(kit,'quadrupole',parent,L.K600.quadrupole.position,L.K600.quadrupole.direction,.50),aperture=collimator(kit,parent,L.K600.collimator),dipoles=L.K600.bends.map((p,i)=>dipole(kit,parent,p,{width:i?1.65:.85,gap:.45,color:C.ssc})),trimCoils=L.K600.trimCoils.map(s=>{
  const g=align(kit,parent,s.path.point(s.u),s.path.tangent(s.u));g.userData.part=s.id+'-trim-coil';for(const z of [-.7,.7])kit.box(0,0,z,1.25,.15,.08,C.coil,g);return g;
 });openPipe(kit,parent,L.PATHS.spectrometer,.055);openPipe(kit,parent,L.K600.primaryExit,.063);const stop=align(kit,parent,L.K600.beamstop,L.K600.primaryExit.tangent(1));kit.cylinder(0,0,0,.25,.8,0x828b8d,stop,'x');kit.box(0,-.6,0,1,.3,1,C.steel,stop);
 return {target,chamber,foil,quadrupole,collimator:aperture,dipoles,trimCoils,beamstop:stop};
}
function detectorFrame(kit,parent,position){const T=kit.THREE,g=new T.Group(),m=new T.Matrix4();m.makeBasis(new T.Vector3(...L.K600.detector.width),new T.Vector3(0,1,0),new T.Vector3(...L.mul(L.K600.detector.normal,-1)));g.quaternion.setFromRotationMatrix(m);g.scale.z=-1;g.position.set(...position);parent.add(g);return g;}
function wirePlane(kit,parent,kind,z){const T=kit.THREE,count=kind==='X'?198:143,points=[],s=Math.sin(50*DEG),c=Math.cos(50*DEG);
 for(let i=0;i<count;i++){
  const u=-(count-1)*2+i*4;let x1,x2,y1=-50,y2=50;
  if(kind==='X'){x1=x2=u;}else{x1=(u+c*y1)/s;x2=(u+c*y2)/s;if(x1< -396){x1=-396;y1=(x1*s-u)/c;}if(x2>396){x2=396;y2=(x2*s-u)/c;}}
  points.push(x1*.003,y1*.003,z,x2*.003,y2*.003,z);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));const mesh=new T.LineSegments(geo,new T.LineBasicMaterial({color:kind==='X'?0x7c99ae:0x94b9b0,transparent:true,opacity:.7}));parent.add(mesh);return {mesh,wires:count,angleDegrees:kind==='X'?90:50};
}
function detectorHardware(kit,parent){
 const chambers=[];for(let station=0;station<2;station++){
  const root=detectorFrame(kit,parent,L.detectorPoint(station,0,0,0));root.userData.chapter='ionization';
  for(const x of [-1.22,1.22])kit.box(x,0,.024,.055,.40,.16,C.detector,root);for(const y of [-.19,.19])kit.box(0,y,.024,2.5,.045,.16,C.detector,root);
  const planes=[wirePlane(kit,root,'X',0),wirePlane(kit,root,'U',.048)],cathodeDepthsMm=[-8,8,24],cathodes=cathodeDepthsMm.map(z=>kit.box(0,0,z*.003,2.4,.3,.0007,C.steel,root,{transparent:true,opacity:.08,depthWrite:false}));
  const windows=[-.028,.076].map(z=>kit.box(0,0,z,2.4,.3,.0005,0xb1d2d8,root,{transparent:true,opacity:.07,depthWrite:false}));
  chambers.push({root,planes,cathodes,cathodeDepthsMm,windows,station});
 }
 const paddles=PADDLES.map((s,index)=>{
  const root=detectorFrame(kit,parent,s.center);root.userData.chapter='scintillation';const active=kit.box(0,0,0,3.6,.3,(index?.0127:.00635)*L.SCALE,0xb7ca9b,root,{transparent:true,opacity:.52,depthWrite:false}),pmts=[];
  for(const side of [-1,1]){const tube=align(kit,root,[side*2.05,0,0],[side,0,0]);shell(kit,tube,.48,.15,C.steel);kit.cylinder(-.20,0,0,.13,.015,0x6e8596,tube,'x');for(let j=0;j<5;j++)kit.box(-.12+j*.06,(j%2?1:-1)*.045,0,.025,.08,.12,C.coil,tube);pmts.push(tube);}
  return {root,active,pmts,station:s};
 });
 const daq=kit.box(...DAQ,.42,.55,.35,C.steel,parent);daq.userData.chapter='records';for(let i=0;i<5;i++)kit.box(DAQ[0],DAQ[1]-.2+i*.1,DAQ[2]+.185,.31,.018,.025,0x648a9d,parent);
 return {chambers,paddles,daq};
}
export function buildIThembaHardware(kit){
 const groups={},chapters={source:'source',spc2:'spc2-acceleration',transfer:'transfer',ssc:'ssc-acceleration',delivery:'delivery',k600:'analysis',detector:'ionization',context:'overview'};
 for(const [id,chapter]of Object.entries(chapters)){const g=new kit.THREE.Group();g.name='iThemba '+id;g.userData.chapter=chapter;kit.equipment.add(g);groups[id]=g;}
 const source=sourceHardware(kit,groups.source),spc2=spc2Hardware(kit,groups.spc2),ssc=sscHardware(kit,groups.ssc),transfer={bends:L.TRANSFER_BENDS.map(p=>dipole(kit,groups.transfer,p,{color:C.spc2})),quadrupoles:L.TRANSFER_QUADS.map(q=>component(kit,'quadrupole',groups.transfer,q.position,q.direction,.3)),bunchers:L.BUNCHERS.map(s=>rfBuncher(kit,groups.transfer,s))};
 const slit=align(kit,groups.transfer,L.PATHS.transfer.parts[2].point(.5),L.PATHS.transfer.parts[2].tangent(.5));for(const z of [-.23,.23])kit.box(0,0,z,.08,.45,.30,C.steel,slit);transfer.slit=slit;
 openPipe(kit,groups.transfer,L.PATHS.transfer);openPipe(kit,groups.transfer,L.PATHS.buncher);for(const u of [.72,.86])component(kit,'quadrupole',groups.transfer,L.PATHS.buncher.point(u),[1,0,0],.28);
 const deliveryBends=L.DELIVERY_BENDS.map(p=>dipole(kit,groups.delivery,p,{width:.48}));openPipe(kit,groups.delivery,L.PATHS.delivery);for(const index of [0,2,4]){const path=L.PATHS.delivery.parts[index];for(const u of [.23,.34,.72,.83])component(kit,'quadrupole',groups.delivery,path.point(u),path.tangent(u),.32);}
 const k600=k600Hardware(kit,groups.k600),detector=detectorHardware(kit,groups.detector);
 // Inactive context route: SPC1's internal PIG is not upstream of SPC2.
 const sc=L.CENTERS.spc1;for(const y of [-.6,.6])sector(kit,groups.context,sc,.1,1.75,0,TAU,y,.25,0xa3adb6);for(let i=0;i<4;i++)sector(kit,groups.context,sc,.2,1.6,(45+i*90)*DEG,45*DEG,.24,.2,C.steel);openPipe(kit,groups.context,L.PATHS.spc1Branch);
 return {groups,source,spc2,ssc,transfer,deliveryBends,k600,detector};
}
