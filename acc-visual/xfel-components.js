import {installKickers} from './xfel-switchyard.js';
import {MODULES,UNDULATORS,BC,linacPoint,chicanePath,sample,tangent,routePoint,ROUTES} from './xfel-layout.js';
import {component} from './bepc-components.js';
import {align,torus,changingLine} from './esrf-components.js';
export {align,torus,changingLine};
export const C={electron:0x196bdc,photon:0xe7a31d,laser:0x9563de,steel:0x91a8bb,north:0x4a8ba5,south:0x9c82bc,red:0xc87072,blue:0x529ab7};
export function pipe(kit,fn,parent,n=80,r=.08){const mesh=kit.pipe(sample(fn,n),r,C.steel,parent);mesh.material.transparent=true;mesh.material.opacity=.18;mesh.material.depthWrite=false;mesh.userData.beamPipe=true;return mesh;}
export function instances(kit,parent,geometry,items,color){const {THREE}=kit,m=new THREE.InstancedMesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.38,metalness:.48,side:THREE.DoubleSide}),items.length),d=new THREE.Object3D();items.forEach((v,i)=>{d.position.set(...v.p);d.rotation.set(...(v.rotation||[0,0,0]));d.scale.set(...(v.scale||[1,1,1]));d.updateMatrix();m.setMatrixAt(i,d.matrix);});parent.add(m);return m;}
function cavityGeometry(THREE,detailed){const profile=[],steps=detailed?108:36;for(let i=0;i<=steps;i++){const t=i/steps;profile.push(new THREE.Vector2(.09+.19*Math.sin(t*Math.PI*9)**2,t-.5));}const geo=new THREE.LatheGeometry(profile,detailed?14:6,Math.PI/2,Math.PI);geo.rotateZ(-Math.PI/2);return geo;}
export function buildAccelerator(kit,groups,label){const {THREE}=kit,cavities=[],modules=[],fields=[],bcMagnets=[];
 pipe(kit,u=>linacPoint(u*258),groups.linac,600);
 for(const section of MODULES){const parent=groups[section.id]||groups.linac,pitch=(section.end-section.start)/section.count,items=[],trays=[],backs=[],r=section.id==='A1'||section.id==='AH1'?.95:.65;
  for(let i=0;i<section.count;i++){const center=section.start+(i+.5)*pitch,length=pitch*.90;modules.push({section:section.id,x:center,length});trays.push({p:[center,section.y-.5*r,0],scale:[length,.10,r]});backs.push({p:[center,section.y+.01,-.48*r],scale:[length,.75*r,.04]});
   for(let j=0;j<8;j++){const x=center+(j-3.5)*length/8;items.push({p:[x,section.y,0],scale:[length/8*.88,r,r]});cavities.push({section:section.id,x,y:section.y,length:length/8*.88,cells:9,frequency:section.frequency});}
  }
  const mesh=instances(kit,parent,cavityGeometry(THREE,section.id==='A1'||section.id==='AH1'),items,0x9bacbd);mesh.userData.cavityCount=items.length;mesh.userData.cellsPerCavity=9;
  instances(kit,parent,new THREE.BoxGeometry(1,1,1),trays,0xbacbd8);instances(kit,parent,new THREE.BoxGeometry(1,1,1),backs,0xd6e1e9);
  label(section.id+(section.id.startsWith('L')?' · '+section.count+' modules':''),section.id+(section.id.startsWith('L')?' · '+section.count+' 个模组':''),[(section.start+section.end)/2,section.y+2,0],parent,['overview','linac',...(section.id==='A1'?['cavity']:section.id==='AH1'?['chirp']:[])]);
 }
 for(const c of cavities.filter(c=>['A1','AH1'].includes(c.section)))for(let cell=0;cell<9;cell++){const pitch=c.length/9,x=c.x+(cell-4)*pitch,a=kit.arrow([x,c.y,.025],[-1,0,0],pitch*.8,C.photon,kit.beam);a.userData={section:c.section,x,pitch};fields.push(a);}
 for(const bc of BC){for(const f of [.04,.28,.72,.96]){const p=chicanePath(bc,f),g=align(kit,groups.linac,p,tangent(u=>chicanePath(bc,u),f));g.userData.component='vertical chicane dipole';g.userData.bc=bc.id;
   // Side poles bend in the vertical x-y plane, leaving the beam aperture open.
   for(const z of [-.44,.44])kit.box(0,0,z,.75,.75,.28,0x56899f,g);kit.box(0,-.55,0,.85,.22,1.16,0xabc0cd,g);bcMagnets.push(g);
  }label(bc.id+' · '+(bc.energy*1000)+' MeV',bc.id+' · '+(bc.energy*1000)+' MeV',[(bc.start+bc.end)/2,-5,0],groups.linac,['overview','linac','compression']);}
 // Injector level-changing dogleg is separate from the first compressor.
 for(const x of [25,29])component(kit,'dipole',groups.linac,linacPoint(x),tangent(u=>linacPoint(24+6*u),(x-24)/6),.48);
 label('Injector dogleg','注入器高度转换段',[27,4,0],groups.linac,['compression']);
 return {cavities,modules,fields,bcMagnets};
}
export function buildUndulators(kit,groups,label){const all=[],uppers=[];for(const u of UNDULATORS){const parent=groups[u.id],pitch=(u.end-u.start)/u.segments,upper=new kit.THREE.Group();parent.add(upper);uppers.push(upper);const bins=new Map();
  const add=(name,p,scale,color)=>{const key=name+color;if(!bins.has(key))bins.set(key,{parent:name==='upper'?upper:parent,color,items:[]});bins.get(key).items.push({p,scale});};
  for(let j=0;j<u.segments;j++){const center=u.start+(j+.5)*pitch;all.push({line:u.id,type:'planar',center:[center,0,u.z]});for(let i=0;i<12;i++){const x=center+(i-5.5)*pitch*.84/12;for(const side of [-1,1])add(side===1?'upper':'lower',[x,side*.34,u.z],[pitch*.8/12,.32,.58],(i+(side===1?1:0))%2?C.red:C.blue);}
   add('base',[center,-.8,u.z],[pitch*.91,.14,1.05],0xc6d4de);
  }
  for(const bin of bins.values())instances(kit,bin.parent,new kit.THREE.BoxGeometry(1,1,1),bin.items,bin.color);
  if(u.afterburners)for(let j=0;j<u.afterburners;j++){const x=u.end+.65+j*1.2,g=new kit.THREE.Group();parent.add(g);all.push({line:u.id,type:'APPLE-X',center:[x,0,u.z]});for(let pole=0;pole<4;pole++)for(let i=0;i<8;i++){const a=pole*Math.PI/2+Math.PI/4;const m=kit.box(x+(i-3.5)*.12,.4*Math.cos(a),u.z+.4*Math.sin(a),.10,.2,.2,i%2?C.red:C.blue,g);m.rotation.x=a;} }
  label(u.id.toUpperCase()+' · '+u.segments+' × 5 m',u.id.toUpperCase()+' · '+u.segments+' × 5 m',[(u.start+u.end)/2,3,u.z],parent,['overview','distribution','separation']);
 }
 label('SASE3 · 4 APPLE-X','SASE3 · 4 个 APPLE-X',[386,3,-34],groups.sase3,['overview','distribution','separation']);return {segments:all,uppers};
}
export function buildDistribution(kit,groups,label){for(const name of ROUTES){const parent=groups.transport;pipe(kit,u=>routePoint(name,u),parent,150);const us=name==='south'?[.05,.23,.79,.95]:name==='t4'?[.08,.32]:name==='northDump'||name==='tld'?[.15,.7]:[];for(const u of us)component(kit,'dipole',parent,routePoint(name,u),tangent(v=>routePoint(name,v),u),.60);}
 const kicker=installKickers(kit,groups.transport,label);
 for(const [name,en,zh]of [['tld','TLD · linac dump','TLD · 直线束流收集器'],['south','T5D · south dump','T5D · 南侧收集器'],['northDump','T4D · north dump','T4D · 北侧收集器']]){const p=routePoint(name,1),g=align(kit,groups.transport,p,tangent(u=>routePoint(name,u),1));g.userData.component='electron dump';kit.cylinder(1,0,0,.85,2.0,0x667f91,g,'x');for(const yy of [-1,1])kit.box(1,yy,0,3,.3,2.3,0xc8d3da,g);label(en,zh,[p[0]+1,p[1]-2,p[2]],groups.transport,['overview','distribution','separation']);}
 label('T1 → SASE2','T1 → SASE2',[279,3,29],groups.transport,['distribution','overview']);label('T2 → SASE1 → T4 → SASE3','T2 → SASE1 → T4 → SASE3',[344,3,-16],groups.transport,['distribution','overview','separation']);return {kicker};
}
