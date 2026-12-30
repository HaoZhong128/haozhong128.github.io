import {component} from './bepc-components.js';
import {align,torus,changingLine} from './esrf-components.js';
import {DTL_TANKS} from './csns-linac.js';
import {ringPoint,ringTangent,ringMagnets,RING_LENGTH,RF_LOCATIONS,KICKER_U,LINAC_Z,linacPoint,injectionPoint,foilPoint,extractionPoint,TARGET,MODERATOR,SAMPLE,sample,tangent} from './csns-layout.js';
export {align,torus,changingLine};
export const C={ion:0x008b94,proton:0xd66a35,electron:0x3268cb,neutron:0x8750ad,steel:0x9fb3c3,rf:0xc6a96e};
export function pipe(kit,fn,parent,n=100,r=.09){const points=sample(fn,n),m=kit.pipe(points,r,C.steel,parent);m.material.transparent=true;m.material.opacity=.17;m.material.depthWrite=false;m.userData.beamPipe=true;kit.line(points,0x8aa4b8,parent,.48);return m;}
function cutCylinder(kit,parent,x,y,z,r,length,color){const m=new kit.THREE.Mesh(new kit.THREE.CylinderGeometry(r,r,length,32,1,true,Math.PI/2,Math.PI),new kit.THREE.MeshStandardMaterial({color,side:kit.THREE.DoubleSide,metalness:.5,roughness:.35}));m.rotation.z=-Math.PI/2;m.position.set(x,y,z);parent.add(m);return m;}
function hollowTube(kit,parent,x,length){const {THREE}=kit,points=[[.12,-length/2],[.30,-length/2],[.30,length/2],[.12,length/2]].map(p=>new THREE.Vector2(...p)),m=new THREE.Mesh(new THREE.LatheGeometry(points,24),new THREE.MeshStandardMaterial({color:0xd5b98b,side:THREE.DoubleSide,metalness:.5,roughness:.35}));m.rotation.z=-Math.PI/2;m.position.x=x;parent.add(m);return m;}
export function buildCSNSHardware(kit,groups,label){const {THREE}=kit,dipoles=[],quadrupoles=[],rf=[],kickers=[],dtlTanks=[],dtlFields=[];
 pipe(kit,ringPoint,groups.ring,420);for(const m of ringMagnets){const g=component(kit,m.type,groups.ring,ringPoint(m.u),ringTangent(m.u),m.type==='dipole'?.55:.28);if(m.type==='quadrupole')g.scale.set(.28,.75,.75);(m.type==='dipole'?dipoles:quadrupoles).push(g);}
 // Four absorbing secondary units. The primary is retracted in the one-stage example.
 const collimators=[-4,-2,0,2,4].map((s,i)=>{
  const u=.25+s/RING_LENGTH,g=align(kit,groups.ring,ringPoint(u),ringTangent(u));
  g.userData.kind=i?'secondary':'primary';g.userData.retracted=!i;
  const gap=i?.24:.45;
  for(const side of [-1,1]){
   kit.box(0,side*(gap+.12),0,i?.84:.12,.24,.97,i?0x637a89:0xbdad94,g);
   kit.box(0,0,side*(gap+.12),i?.84:.12,.45,.24,i?0x758a9a:0xbdad94,g);
   kit.box(0,side*.76,0,1,.12,1.6,0x91aab9,g);
  }
  return g;
 });
 label('Halo collimation','束晕准直',ringPoint(.25).map((v,i)=>v+(i===0?3:0)),groups.ring,['rcs']);
 for(const r of RF_LOCATIONS){const g=align(kit,groups.rf,ringPoint(r.u),ringTangent(r.u));g.userData.kind=r.type;g.userData.u=r.u;
  for(const side of [-1,1])for(let i=0;i<3;i++)torus(kit,g,side*(.10+i*.055),r.type==='MA'?.48:.38,.035,r.type==='MA'?0xa995b6:0xb4aa83);
  cutCylinder(kit,g,0,0,0,r.type==='MA'?.57:.47,.5,0xb6c1cb);const a=kit.arrow([-.1,0,0],[1,0,0],.2,0xdfaa39,g);g.userData.field=a;rf.push(g);
 }
 for(const u of KICKER_U){const g=align(kit,groups.extraction,ringPoint(u),ringTangent(u));for(const z of [-.4,.4])kit.box(0,.5,z,.22,1.5,.22,0x8c79ad,g);kickers.push(g);}
 const septum=align(kit,groups.extraction,ringPoint(.5),ringTangent(.5));septum.userData.component='Lambertson septum';kit.box(0,.55,0,1.8,.10,1.1,0xb9a476,septum);for(const z of [-.7,.7])kit.box(0,.6,z,1.8,1.8,.25,0x887da1,septum);kit.box(0,1.65,0,1.8,.2,1.65,0x887da1,septum);
 pipe(kit,injectionPoint,groups.injection,140);pipe(kit,extractionPoint,groups.extraction,170);for(const [name,fn]of [['injection',injectionPoint],['extraction',extractionPoint]])for(const [i,u]of [.14,.30,.46,.64,.81].entries())component(kit,i%2?'dipole':'quadrupole',groups[name],fn(u),tangent(fn,u),i%2?.6:.35);
 const foil=align(kit,groups.injection,foilPoint(),[1,0,0]);kit.box(0,0,0,.025,.85,.85,0xb9a574,foil,{transparent:true,opacity:.42,side:THREE.DoubleSide});for(const y of [-.53,.53])kit.box(0,y,0,.12,.1,1.15,0x8fa2b1,foil);kit.cylinder(2,-1.4,-1.8,.32,.8,0x697f90,foil,'x');
 // Painting correctors are representative of the redesigned injection system, not the obsolete magnet inventory.
 for(const u of [-.007,.007])component(kit,'kicker',groups.injection,ringPoint(u),ringTangent(u),.28);
 pipe(kit,linacPoint,groups.linac,160);const source=align(kit,groups.source,[-91,0,LINAC_Z],[1,0,0]);cutCylinder(kit,source,0,0,0,.62,2.6,0xc4b7a3);
 const coil=kit.pipe(sample(u=>[-1.2+2.4*u,.76*Math.sin(u*9*Math.PI),.76*Math.cos(u*9*Math.PI)],150),.045,0xb28b59,source);coil.userData.component='4.5-turn RF antenna';torus(kit,source,1.5,.22,.05,0xb3c2cc);kit.box(0,-1,0,3,.18,1.8,0xc8d6df,source);
 const chopper=align(kit,groups.chopper,[-83,0,LINAC_Z],[1,0,0]);for(const dx of [-3.3,-1.9])for(let i=0;i<5;i++)torus(kit,chopper,dx+i*.13,.34,.058,0x548e98);
 for(const z of [-.4,.4])kit.box(-.52,0,z,.96,.65,.12,z>0?0xc77b7e:0x6591ba,chopper);kit.cylinder(2.4,0,1.33,.45,1,0x798d9f,chopper,'x');const chopperField=kit.arrow([0,0,.25],[0,0,-1],.5,0xb68f34,chopper);
 const rfq=align(kit,groups.rfq,[-73,0,LINAC_Z],[1,0,0]);
 for(let pole=0;pole<4;pole++){const vertices=[],indices=[],phase=pole%2?Math.PI:0;for(let i=0;i<=96;i++){const x=-5+i*10/96,inner=.22+.055*Math.cos(i/96*20*Math.PI+phase);for(const [r,z]of [[inner,-.10],[.65,-.10],[inner,.10],[.65,.10]]){const a=pole*Math.PI/2;vertices.push(x,r*Math.cos(a)-z*Math.sin(a),r*Math.sin(a)+z*Math.cos(a));}if(i<96){const a=i*4;for(const [p,q]of [[0,1],[1,3],[3,2],[2,0]])indices.push(a+p,a+q,a+4+p,a+q,a+4+q,a+4+p);}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:pole%2?0xc2ac83:0xd6c49f,side:THREE.DoubleSide,metalness:.45,roughness:.4}));rfq.add(mesh);}
 const mebt=[],bunchers=[];
 for(const [i,x] of [-66.81,-66.42,-66.03,-64.99,-64.60,-63.91,-63.52,-62.48,-62.09,-61.70].entries()){
  const g=component(kit,'quadrupole',groups.linac,[x,0,LINAC_Z],[1,0,0],.18);
  g.scale.set(.18,.5,.5);g.userData.channel='MEBT Q'+(i+1);mebt.push(g);
 }
 for(const [i,x] of [-65.51,-63].entries()){
  const g=align(kit,groups.linac,[x,0,LINAC_Z],[1,0,0]);g.userData.channel='BCH'+(i+1);
  cutCylinder(kit,g,0,0,0,.56,.55,0xbc9359);
  for(const side of [-1,1])torus(kit,g,side*.14,.23,.06,0xc6a56a);
  g.userData.gap=torus(kit,g,0,.31,.032,0xefa42e);bunchers.push(g);
 }
 const em=align(kit,groups.linac,[-64.25,0,LINAC_Z],[1,0,0]);torus(kit,em,0,.23,.046,0x3a95a0);
 kit.box(0,-.46,0,.21,.42,.3,0x73a5ac,em);
 label('MEBT · 10 Q + 2 bunchers','MEBT · 10 四极＋2 聚束腔',[-64.25,1.1,LINAC_Z],groups.linac,['dtl']);
 for(const tank of DTL_TANKS){const {center,length,tubes}=tank,g=align(kit,groups.dtl,[center,0,LINAC_Z],[1,0,0]);cutCylinder(kit,g,0,0,0,.8,length,0xbaa981);dtlTanks.push(g);for(const [i,tube]of tubes.entries()){const {x,pitch}=tube;hollowTube(kit,g,x,tube.length);kit.cylinder(x,.50,0,.055,.4,0xb0a992,g);if(i<6){const gap=x+pitch/2,a=kit.arrow([gap,0,.02],[1,0,0],pitch*.22,0xe0ac3d,g);dtlFields.push({arrow:a,x:center+gap,pitch});}}kit.box(0,-1.1,0,length,.17,1.8,0xc6d2dc,g);}
 const target=align(kit,groups.target,TARGET,[-1,0,0]);const targetPlates=[];for(let i=0;i<9;i++){const x=(i-4)*.46,m=kit.box(x,0,0,.31,1.25,1.4,0x8e9baa,target);targetPlates.push(m);for(const side of [-1,1])kit.box(x,side*.67,0,.33,.035,1.4,0xbaaf8d,target);}
 for(const z of [-1.0,1.0])kit.cylinder(0,-.8,z,.12,5,0x61a6b4,target,'x');kit.box(0,-1.05,0,5,.16,2.4,0xc0cdd7,target);
 const moderators=[{id:'DWM',p:[TARGET[0]+1.35,2.1,TARGET[2]],temp:'300 K',color:0x69a9bd},{id:'DPHM',p:MODERATOR,temp:'20 K',color:0x7988bd},{id:'CHM',p:[TARGET[0],-2,TARGET[2]],temp:'20 K',color:0x788bb3}];for(const m of moderators){const box=kit.box(...m.p,2.1,1.4,2.2,m.color,groups.moderator,{transparent:true,opacity:.17,depthWrite:false});box.userData.moderator=m.id;label(m.id+' · '+m.temp,m.id+' · '+m.temp,m.p.map((v,i)=>v+(i===1?1.1:0)),groups.moderator,['overview','target','moderator']);}
 label('RF-driven H⁻ source','RF 驱动 H⁻ 离子源',[-91,2,LINAC_Z],groups.source,['overview','source']);label('LEBT · electric chopper','LEBT · 电斩波器',[-83,1.5,LINAC_Z],groups.chopper,['chopper']);label('RFQ · four modulated vanes','RFQ · 四根调制翼片',[-73,1.7,LINAC_Z],groups.rfq,['overview','rfq']);label('DTL · four tanks · 80 MeV','DTL · 四个腔罐 · 80 MeV',[-47,2,LINAC_Z],groups.dtl,['overview','dtl']);label('H⁻ → p + 2e⁻','H⁻ → p＋2e⁻',foilPoint().map((v,i)=>v+(i===1?2:0)),groups.injection,['overview','foil','painting']);label('RCS · 227.92 m · 25 Hz','RCS · 227.92 m · 25 Hz',[0,1,0],groups.ring,['overview','rcs']);label('8 ferrite + 3 MA cavities','8 个铁氧体腔＋3 个磁合金腔',ringPoint(.75).map((v,i)=>v+(i===0?-3:0)),groups.rf,['overview','rcs']);label('Vertical kick → Lambertson','竖直踢束 → Lambertson',ringPoint(.5).map((v,i)=>v+(i===1?3:0)),groups.extraction,['overview','extraction']);label('Water-cooled tungsten target','水冷钨靶',TARGET.map((v,i)=>v+(i===1?-4:0)),groups.target,['overview','target']);
 return {dipoles,quadrupoles,rf,kickers,dtlTanks,dtlFields,mebt,bunchers,collimators,source,chopperField,rfq,foil,targetPlates};
}
