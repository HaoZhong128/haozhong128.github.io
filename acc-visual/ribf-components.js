import {component} from './bepc-components.js';
import {align,torus,changingLine} from './esrf-components.js';
import {DEG,TAU,MACHINES,CYCLOTRON_GAPS,linacGaps} from './ribf-physics.js';
import * as L from './ribf-layout.js';
export {align,torus,changingLine};
export const RIBF_COLORS={uranium:0xcc8154,electron:0x3a83ce,fragment:0x3a9e9c,neutron:0xa4adbb,rf:0xd0a257,steel:0xa6bac6,rrc:0x6c9cbb,frc:0xc7a36c,irc:0x79a995,src:0x9b8fbc,quad:0x8aa5ab,field:0x5897af,hit:0xd8a340};
const C=RIBF_COLORS;
export function openPipe(kit,parent,path,r=.12){const p=kit.pipe(L.sample(u=>path.point(u),70),r,C.steel,parent);p.material.transparent=true;p.material.opacity=.13;p.material.depthWrite=false;p.userData.pipe=true;kit.line(L.sample(u=>path.point(u),90),0x9badb9,parent,.32);return p;}
function shell(kit,parent,length,r,color,opacity=.2){const {THREE}=kit,m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,32,1,true,0,TAU*.77),new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,transparent:true,opacity,depthWrite:false}));m.rotation.z=Math.PI/2;parent.add(m);return m;}
export function slit(kit,parent,position,direction,opening=.2){const g=align(kit,parent,position,direction);for(const z of [-1,1])kit.box(0,0,z*(.35+opening),.25,1.15,.7,C.steel,g);for(const y of [-.75,.75])kit.box(0,y,0,.32,.23,1.7,0xc7d1d7,g);return g;}
function wedgePole(kit,parent,centerDeg,halfDeg,r0,r1,y,depth,color){const {THREE}=kit,shape=new THREE.Shape(),pts=[];for(let i=0;i<=18;i++){const a=(centerDeg-halfDeg+2*halfDeg*i/18)*DEG;pts.push([r1*Math.cos(a),-r1*Math.sin(a)]);}for(let i=18;i>=0;i--){const a=(centerDeg-halfDeg+2*halfDeg*i/18)*DEG;pts.push([r0*Math.cos(a),-r0*Math.sin(a)]);}pts.forEach((p,i)=>i?shape.lineTo(...p):shape.moveTo(...p));shape.closePath();const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:1});geo.rotateX(-Math.PI/2);const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,metalness:.32,roughness:.46}));mesh.position.y=y;parent.add(mesh);return mesh;}
function electrostatic(kit,parent,position,direction,name,hand=1){const g=align(kit,parent,position,direction);g.name=name;g.userData.part='electrostatic-channel';for(const [z,width]of [[-.17,.015],[.24,.09]])kit.box(0,0,z*hand,1.25,.5,width,width<.02?0xbbc4c6:0xb69773,g);for(const x of [-.5,.5])kit.cylinder(x,.5,.24*hand,.065,.5,0xdadcd5,g);kit.box(0,-.45,.08*hand,1.6,.15,.9,C.steel,g);const field=kit.arrow([0,.01,-.10*hand],[0,0,hand],.26,C.rf,g);field.setLength(.26,.06,.035);return g;}
function magnetChannel(kit,parent,route,u,name,scale=.35){const g=component(kit,'dipole',parent,route.point(u),route.tangent(u),scale);g.name=name;g.userData.part='magnetic-channel';return g;}
function cyclotron(kit,parent,name){const {THREE}=kit,m=MACHINES[name],root=new THREE.Group(),sectors=[],upperPoles=[],cavities=[],fields=[];root.position.set(...L.CENTERS[name]);root.name=name.toUpperCase();parent.add(root);const r0=m.rin*L.SCALE*.68,r1=m.rout*L.SCALE+.55;
 kit.cylinder(0,-1.8,0,r1+3,.3,0xe0e7eb,root);kit.cylinder(0,-1.59,0,.6,.13,0xadbcc6,root);
 for(let i=0;i<m.sectors;i++){const angle=m.sectorOffset+i*360/m.sectors,a=angle*DEG,sector=new THREE.Group();sector.name=name+' sector '+(i+1);sector.userData.part='sector-magnet';root.add(sector);
  wedgePole(kit,sector,angle,m.sectorOpening/2,r0,r1,-1.3,.85,C[name]);const top=wedgePole(kit,sector,angle,m.sectorOpening/2,r0,r1,.45,.85,C[name]);top.userData.part='upper-pole';upperPoles.push(top);
  const back=align(kit,sector,[(r1+1.1)*Math.cos(a),0,(r1+1.1)*Math.sin(a)],[Math.cos(a),0,Math.sin(a)]),width=name==='src'?3.2:3.9;
  // Engineered extraction bore in the northeast fRC yoke. It is not an
  // accidental pipe drawn through a solid magnet.
  if(name==='frc'&&i===3){for(const y of [-1.3,1.3])kit.box(0,y,0,1.8,1.15,width,C[name],back);back.userData.part='shielded-extraction-bore';}
  else kit.box(0,0,0,1.7,3.6,width,C[name],back);
  for(const y of [-1.45,1.45]){kit.box(-.65,y,0,2.7,.2,width+.35,name==='src'?0xc8c3d9:0xb7987e,back);for(let j=0;j<3;j++)kit.box(-.65,y+(j-1)*.06,0,2.8,.018,width+.45,0xa9937b,back);}sectors.push(sector);
 }
 const specs=[...new Set(CYCLOTRON_GAPS[name].map(g=>g.cavity))].map(cavity=>{const gaps=CYCLOTRON_GAPS[name].filter(g=>g.cavity===cavity);return {name:cavity,gaps,angle:gaps.reduce((s,g)=>s+g.angleDeg,0)/gaps.length};});
 for(const s of specs){const a=s.angle*DEG,c=align(kit,root,[0,0,0],[Math.cos(a),0,Math.sin(a)]);c.name=s.name;c.userData={part:'rf-cavity',machine:name,gaps:s.gaps.length,flatTop:!!s.gaps[0].flatTop};const start=r0*.92,end=r1+.65,mid=(start+end)/2,color=s.gaps[0].flatTop?0xbbb1a0:C.rf;
  if(s.gaps.length===2){c.quaternion.identity();for(const y of [-.42,.42]){const p=wedgePole(kit,c,s.angle,8.7,start,end,y,.13,color);if(y>0)p.userData.part='rf-roof';}for(const g of s.gaps){const ag=g.angleDeg*DEG,side=align(kit,c,[0,0,0],[Math.cos(ag),0,Math.sin(ag)]);for(const y of [-.23,.23])kit.box(mid,y,0,end-start,.10,.18,0xd8c69f,side);}}
  else{for(const y of [-.48,.48]){const p=kit.box(mid,y,0,end-start,.17,1.15,color,c);if(y>0)p.userData.part='rf-roof';}for(const z of [-.49,.49])kit.box(mid,.72,z,end-start,.13,.12,color,c);for(const x of [start,end])kit.box(x,.18,.52,.13,.8,.14,C.steel,c);}
  const feed=align(kit,root,[(end+1)*Math.cos(a),0,(end+1)*Math.sin(a)],[Math.cos(a),0,Math.sin(a)]);kit.cylinder(0,0,0,.36,2,C.steel,feed,'x');torus(kit,feed,.5,.46,.07,color);torus(kit,feed,-.5,.46,.07,color);cavities.push(c);
 }
 for(const gap of CYCLOTRON_GAPS[name]){const arrow=kit.arrow([0,0,0],[1,0,0],.65,C.rf,kit.beam);arrow.setLength(.65,.13,.07);arrow.visible=false;fields.push(arrow);}
 const bArrow=kit.arrow(L.add(L.CENTERS[name],[0,-1.2,0]),[0,m.direction,0],2.4,C.field,kit.beam);bArrow.visible=false;
 const eic=electrostatic(kit,parent,L.INJECTIONS[name].point(1),L.INJECTIONS[name].tangent(1),'EIC',m.direction),edc=electrostatic(kit,parent,L.EXITS[name].point(0),L.EXITS[name].tangent(0),'EDC',-m.direction);
 eic.userData.chapter=name==='rrc'?'rrc-injection':name==='src'?'src-injection':name;edc.userData.chapter=({rrc:'helium',frc:'graphite',irc:'src-injection',src:'extraction'})[name];
 const magneticChannels=[magnetChannel(kit,parent,L.INJECTIONS[name],.40,'BM'),magnetChannel(kit,parent,L.INJECTIONS[name],.65,'MIC2'),magnetChannel(kit,parent,L.INJECTIONS[name],.84,'MIC1'),magnetChannel(kit,parent,L.EXITS[name],.32,'MDC1'),magnetChannel(kit,parent,L.EXITS[name],.58,'MDC2'),magnetChannel(kit,parent,L.EXITS[name],.87,'EBM',.5)];
 openPipe(kit,parent,L.INJECTIONS[name],.075);openPipe(kit,parent,L.EXITS[name],.08);
 return {root,sectors,upperPoles,cavities,fields,bArrow,magneticFieldDirection:[0,m.direction,0],eic,edc,magneticChannels};
}
function sourceHardware(kit,parent){const {THREE}=kit,root=align(kit,parent,L.SOURCE,[1,0,0]),solenoids=[],hexapoles=[],electrodes=[];const chamber=shell(kit,root,2.4,.50,C.steel,.23);
 for(const x of [-1.05,0,1.05]){const g=new THREE.Group();g.position.x=x;root.add(g);for(let j=0;j<5;j++)torus(kit,g,(j-2)*.065,.70,.055,0x9e8bb2);solenoids.push(g);}
 for(let i=0;i<6;i++){const a=i*TAU/6;hexapoles.push(kit.box(0,.59*Math.cos(a),.59*Math.sin(a),1.8,.15,.15,0x9faec3,root));}
 for(const x of [1.5,1.9,2.25])electrodes.push(torus(kit,root,x,.28,.06,0xd1b17a));kit.cylinder(-.65,1.2,0,.11,1.2,0xbca77e,root);kit.box(-.65,1.85,0,.75,.27,.46,0x9cb4c2,root);kit.cylinder(-1.5,.5,0,.09,1.1,0x9baab4,root,'x');
 return {root,chamber,solenoids,hexapoles,electrodes};
}
function rfqHardware(kit,parent){const {THREE}=kit,r=L.LINAC_ROUTES.rfq,root=align(kit,parent,r.point(.5),r.tangent(.5)),length=r.length,rods=[],gaps=linacGaps('rfq');
 shell(kit,root,length,.95,C.steel,.14);for(let j=0;j<4;j++){const a=j*Math.PI/2,points=Array.from({length:560},(_,i)=>{const u=i/559,phase=TAU*93*u,mod=.24+.038*Math.sin(phase+(j%2)*Math.PI);return [(u-.5)*length,mod*Math.cos(a),mod*Math.sin(a)];});const rod=kit.pipe(points,.075,C.rf,root);rod.userData.part='modulated-rfq-rod';rods.push(rod);}
 for(let i=0;i<8;i++){const x=(i/7-.5)*length;for(const z of [-.35,.35])kit.box(x,-.60,z,.13,.65,.12,C.rf,root);kit.box(x,-.90,0,.3,.1,.9,0xb6b4a3,root);}
 for(const x of [-length/2,length/2])torus(kit,root,x,.96,.08,C.steel);
 const fields=[0,1,2,3].map(i=>{const a=i*Math.PI/2;return kit.arrow([0,.15*Math.cos(a),.15*Math.sin(a)],[0,-Math.cos(a),-Math.sin(a)],.13,C.field,root);});
 return {root,rods,fields,gaps:gaps.map(g=>({...g,position:r.point(g.position)}))};
}
function dtlHardware(kit,parent,name){const {THREE}=kit,r=L.LINAC_ROUTES[name],root=align(kit,parent,r.point(.5),r.tangent(.5)),length=r.length,schedule=linacGaps(name),tubes=[];shell(kit,root,length,.95,C.steel,.16);for(const x of [-length/2,length/2])torus(kit,root,x,.98,.07,C.steel);
 for(let i=0;i<schedule.length-1;i++){const a=schedule[i].position*length,b=schedule[i+1].position*length,center=(a+b)/2-length/2,g=new THREE.Group();g.position.x=center;root.add(g);const lengthTube=Math.max(.05,b-a-.1),tube=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,lengthTube,24,1,true),new THREE.MeshStandardMaterial({color:C.rf,side:THREE.DoubleSide,metalness:.55,roughness:.36}));tube.rotation.z=Math.PI/2;g.add(tube);for(const x of [-lengthTube/2,lengthTube/2])torus(kit,g,x,.225,.035,C.rf);kit.box(0,-.58,0,.13,.70,.13,0xb8a779,g);tubes.push(g);}
 const gaps=schedule.map(g=>({...g,position:r.point(g.position)}));kit.box(0,-1,0,length,.14,.8,0xb6c5ce,root);kit.cylinder(length*.18,1.05,0,.13,.7,C.rf,root);return {root,tubes,gaps};
}
export function wheelHardware(kit,parent,position,direction,color=C.steel,radius=1.2){const {THREE}=kit,root=align(kit,parent,position,direction),wheel=new THREE.Group();wheel.position.y=-radius*.78;root.add(wheel);const disk=new THREE.Mesh(new THREE.RingGeometry(radius*.30,radius,64),new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,roughness:.8}));disk.rotation.y=Math.PI/2;wheel.add(disk);kit.cylinder(0,0,0,.18,.4,C.steel,wheel,'x');for(let i=0;i<8;i++){const a=i*Math.PI/4,spoke=kit.box(0,radius*.56*Math.cos(a),radius*.56*Math.sin(a),.05,.035,radius*.85,0x86929a,wheel);spoke.rotation.x=a+Math.PI/2;}kit.cylinder(-.6,-radius*.78,0,.32,1,C.steel,root,'x');kit.box(0,-2.4,0,1.5,.2,1.7,0xc4cfd6,root);return {root,wheel};}
function stripperHardware(kit,parent,name){const s=L.STRIPPERS[name],route=L.TRANSFERS[name==='helium'?'rrc-frc':'frc-irc'],root=align(kit,parent,s.position,s.direction),pumps=[];let wheel;
 if(name==='helium'){shell(kit,root,2.6,.48,0xa7bbca,.19);for(const x of [-1.5,-.8,.8,1.5]){torus(kit,root,x,.34,.06,C.steel);kit.cylinder(x,-.65,0,.13,.8,C.steel,root);pumps.push(kit.cylinder(x,-1.25,0,.37,.6,0x889ca9,root));}kit.box(0,1.02,0,.8,.45,.45,0xa9bfd0,root);kit.cylinder(0,.6,0,.075,.6,0xa4b7c3,root);}
 else{const w=wheelHardware(kit,parent,s.position,s.direction,0x5e696f,1.25);wheel=w.wheel;root.userData.wheelRoot=w.root;shell(kit,root,1.3,1.5,C.steel,.10);}
 const selection=route.point(s.selectorFraction),selectionSlit=slit(kit,parent,selection,route.tangent(s.selectorFraction),.12);labelPart(root,name+' stripper');return {root,pumps,wheel,slit:selectionSlit};
}
const labelPart=(g,name)=>{g.name=name;g.userData.part=name;};
export function buildRIBFHardware(kit,g,label){const cyclotrons={};for(const n of Object.keys(MACHINES))cyclotrons[n]=cyclotron(kit,g[n],n);
 const source=sourceHardware(kit,g.source),rfq=rfqHardware(kit,g.rfq),dtls={};for(const n of ['dtl1','dtl2','dtl3'])dtls[n]=dtlHardware(kit,g.dtl,n);
 openPipe(kit,g.source,L.SOURCE_LINE);openPipe(kit,g.charge,L.ANALYZER);openPipe(kit,g.buncher,L.BUNCH_LINE);openPipe(kit,g.dtl,L.LINAC_LINE,.09);
 const analyzer=component(kit,'dipole',g.charge,L.ANALYZER.point(.5),L.ANALYZER.tangent(.5),1.3),chargeSlit=slit(kit,g.charge,L.ANALYZER.point(.96),L.ANALYZER.tangent(.96),.11);
 const buncher=align(kit,g.buncher,L.BUNCH_LINE.point(.2),L.BUNCH_LINE.tangent(.2));for(const x of [-.25,.25])torus(kit,buncher,x,.54,.10,C.rf);for(const y of [-.5,.5])kit.box(0,y,0,.7,.12,.7,C.rf,buncher);
 for(const [name,route]of Object.entries(L.TRANSFERS)){openPipe(kit,g.transfer,route);const count=Math.max(3,Math.floor(route.length/10));for(let i=1;i<count;i++){const u=i/count;component(kit,i%5===0?'bpm':'quadrupole',g.transfer,route.point(u),route.tangent(u),.48);}for(const part of route.parts||[]){if(part.bends)for(const b of part.bends)component(kit,'dipole',g.transfer,b.point(.5),b.tangent(.5),.8);}for(const b of route.bends||[])component(kit,'dipole',g.transfer,b.point(.5),b.tangent(.5),.8);}
 const strippers={helium:stripperHardware(kit,g.helium,'helium'),graphite:stripperHardware(kit,g.graphite,'graphite')};
 // Contextual alternative injectors, never inserted into the uranium chain.
 const avf=[-31,12,-3];kit.cylinder(...L.add(avf,[0,-.5,0]),3.6,1.0,0xa7b9c2,g.context);kit.cylinder(...L.add(avf,[0,.7,0]),3.6,.7,0xb7c6ce,g.context);const rilac=align(kit,g.context,[-12,12,-52],[0,0,1]);for(let i=0;i<6;i++){shell(kit,rilac,3.3,.7,0xb4a48c,.35).position.x=-i*5;}label('AVF · alternative injector','AVF · 其他注入路线',L.add(avf,[0,2,0]),g.context,['overview']);label('RILAC / SRILAC','RILAC／SRILAC',[-12,15,-67],g.context,['overview']);
 label('28 GHz SC-ECR','28 GHz 超导 ECR',L.add(L.SOURCE,[0,2,0]),g.source,['overview','source']);label('U³⁵⁺ selection','U³⁵⁺ 电荷态选择',L.add(L.ANALYZER.point(.7),[0,2,0]),g.charge,['charge']);label('RILAC2','RILAC2',[-50,15,-7],g.dtl,['overview','rfq','dtl']);
 for(const [n,m]of Object.entries(MACHINES)){label(n==='rrc'?'RRC':n==='frc'?'fRC':n.toUpperCase(),n==='rrc'?'RRC':n==='frc'?'fRC':n.toUpperCase(),L.add(L.CENTERS[n],[0,4,0]),g[n],['overview',n]);label('EIC → circulating orbit','EIC → 闭合轨道',L.add(L.INJECTIONS[n].point(1),[0,1,0]),g[n],[n==='rrc'?'rrc-injection':n==='src'?'src-injection':n]);}
 for(const n of ['helium','graphite'])label(n==='helium'?'He gas · U³⁵⁺ → U⁶⁴⁺':'Graphite · U⁶⁴⁺ → U⁸⁶⁺',n==='helium'?'He 气体 · U³⁵⁺ → U⁶⁴⁺':'石墨 · U⁶⁴⁺ → U⁸⁶⁺',L.add(L.STRIPPERS[n].position,[0,2.2,0]),g[n],['overview',n]);
 return {cyclotrons,source,rfq,dtls,analyzer,chargeSlit,buncher,strippers};
}
