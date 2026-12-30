import {component} from './bepc-components.js';
import {align,torus,changingLine} from './esrf-components.js';
import {LINAC_Z,linacPoint,ringPoint,ringTangent,ringMagnets,RF_U,KICKER_U,injectionPoint,foilPoint,extractionPoint,TARGET,MODERATOR,WARM_TANKS,WARM_GAPS,SCL_MODULES,sample,tangent} from './sns-layout.js';
import {extractionKickY,RING_LENGTH,HEBT_DIPOLES,HEBT_Q,RTBT_BEND,RTBT_AXIS,RTBT_LENGTH,tankPoint} from './sns-layout.js';
export {align,torus,changingLine};
export const C={ion:0x008d94,proton:0xdb6838,electron:0x286dc7,neutron:0x8d50b1,steel:0x9eafbe,rf:0xcfa961,cryo:0x86a7bd};
export function pipe(kit,fn,parent,n=120,r=.085){const points=sample(fn,n),m=kit.pipe(points,r,C.steel,parent);m.material.transparent=true;m.material.opacity=.14;m.material.depthWrite=false;m.userData.beamPipe=true;kit.line(points,0x8ba3b6,parent,.4);return m;}
export function shell(kit,parent,p,r,length,color,axis='x'){const {THREE}=kit,m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,24,1,true,Math.PI/2,Math.PI),new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,metalness:.5,roughness:.35}));if(axis==='x')m.rotation.z=-Math.PI/2;else if(axis==='z')m.rotation.x=Math.PI/2;m.position.set(...p);parent.add(m);return m;}
function tube(kit,parent,x,length,r=.18,bore=.065){const {THREE}=kit,points=[[bore,-length/2],[r,-length/2],[r,length/2],[bore,length/2]].map(p=>new THREE.Vector2(...p)),m=new THREE.Mesh(new THREE.LatheGeometry(points,20),new THREE.MeshStandardMaterial({color:0xd2b68a,side:THREE.DoubleSide,metalness:.5,roughness:.3}));m.rotation.z=-Math.PI/2;m.position.x=x;parent.add(m);return m;}
export function buildSNSHardware(kit,groups,label){const {THREE}=kit,dipoles=[],quadrupoles=[],sextupoles=[],rf=[],kickers=[],warmTanks=[],cryomodules=[],sclCavities=[],fields=[];
 pipe(kit,ringPoint,groups.ring,400);for(const m of ringMagnets){const p=ringPoint(m.u),t=ringTangent(m.u);if(m.wide){
  // Wide open pole gap for the vertically moving envelope.
  const g=align(kit,groups.ring,p,t);g.userData.channel='NQ';
  for(const side of [-1,1]){
   kit.box(0,-.39,.47*side,.26,1.64,.22,0x995971,g);
   kit.box(0,-.39+.84*side,0,.26,.18,.72,0xa75e69,g);
   kit.box(0,-.39,.31*side,.18,1.15,.094,0xbb936c,g);
  }
  quadrupoles.push(g);
 }else if(m.type==='sextupole'){const g=align(kit,groups.ring,p,t);for(let i=0;i<6;i++){const a=i*Math.PI/3;kit.box(0,.27*Math.sin(a),.27*Math.cos(a),.18,.14,.14,0x689a8c,g);}sextupoles.push(g);}else{const g=component(kit,m.type,groups.ring,p,t,m.type==='dipole'?.367:.2);if(m.type==='quadrupole')g.scale.set(.2,.58,.58);(m.type==='dipole'?dipoles:quadrupoles).push(g);}}
 for(const [i,u]of RF_U.entries()){const g=align(kit,groups.confinement,ringPoint(u),ringTangent(u));g.userData.harmonic=i===3?2:1;g.userData.u=u;for(const side of [-1,1])for(let j=0;j<3;j++)torus(kit,g,side*(.12+j*.055),.4,.032,i===3?0xa98cae:0xb8a279);shell(kit,g,[0,0,0],.48,.65,0xacbbc7);const field=kit.arrow([-.17,0,0],[1,0,0],.32,0xdba53b,g);field.setLength(.32,.08,.045);g.userData.field=field;rf.push(g);}
 for(const u of KICKER_U){const g=align(kit,groups.extraction,ringPoint(u),ringTangent(u));const lower=extractionKickY(u+.19/RING_LENGTH)-.38;for(const y of [lower,.38])kit.box(0,y,0,.245,.15,.6,0x8a75a5,g);kickers.push(g);}
 const septum=align(kit,groups.extraction,[19,-.5,0],[0,0,1]);for(const z of [-.7,.7])kit.box(0,-.6,z,1.8,1.8,.2,0x8d7ca5,septum);kit.box(0,0,0,1.8,.11,1.1,0xc6ab76,septum);kit.box(0,-1.6,0,1.8,.16,1.6,0x8d7ca5,septum);
 pipe(kit,injectionPoint,groups.foil,240);pipe(kit,extractionPoint,groups.extraction,250);
 const hebt=HEBT_DIPOLES.map(u=>component(kit,'dipole',groups.foil,injectionPoint(u),tangent(injectionPoint,u),.54));
 for(const u of HEBT_Q)component(kit,'quadrupole',groups.foil,injectionPoint(u),tangent(injectionPoint,u),.3).scale.set(.3,.5,.5);
 const bend=component(kit,'dipole',groups.extraction,extractionPoint(RTBT_BEND),tangent(extractionPoint,RTBT_BEND),.77);
 const rtbt=[...Array.from({length:13},(_,i)=>3.6+2.13*i),...Array.from({length:17},(_,i)=>36.4+2.02*i)].map((s,i)=>{
  const u=s/RTBT_LENGTH,g=component(kit,'quadrupole',groups.extraction,extractionPoint(u),tangent(extractionPoint,u),.3);
  g.userData.spreader=i>=25;g.scale.set(.32,i>=25?.84:.59,i>=25?.84:.59);return g;
 });
 for(const d of [42,53]){
  const u=d/RTBT_LENGTH,g=align(kit,groups.extraction,extractionPoint(u),tangent(extractionPoint,u));
  for(const side of [-1,1])kit.box(0,.28*side,0,.34,.14,.69,0x788795,g);
 }
 const dumpStart=extractionPoint(.43),dumpEnd=dumpStart.map((v,i)=>v+[5.8,0,19.15][i]);
 kit.line([dumpStart,dumpEnd],0x8595a4,groups.extraction,.5);kit.box(...dumpEnd,1.25,1.1,1.5,0x818b95,groups.extraction);
 label('HEBT · 8 bends / 90°','HEBT · 8 弯铁 / 90°',injectionPoint(.21).map((v,i)=>v+(i===1?2:0)),groups.foil,['foil']);
 label('RTBT · 16.8° + 16.8°','RTBT · 16.8°＋16.8°',extractionPoint(RTBT_BEND).map((v,i)=>v+(i===1?2:0)),groups.extraction,['extraction']);
 label('Final five quadrupoles','末端五只四极磁铁',extractionPoint(.86).map((v,i)=>v+(i===1?2:0)),groups.extraction,['extraction']);

 const foil=align(kit,groups.foil,foilPoint(),[0,0,-1]);kit.box(0,0,0,.02,.7,.7,0xb59d79,foil,{transparent:true,opacity:.5,side:THREE.DoubleSide});for(const y of [-.43,.43])kit.box(0,y,0,.1,.08,.95,0x9daeb9,foil);kit.cylinder(1.7,-1.2,1.5,.3,.7,0x68879b,foil,'x');
 const painting=[-7.8,-5.6,-3.4,-1.2,1.2,3.4,5.6,7.8].map(d=>{
  const u=d/RING_LENGTH,g=align(kit,groups.foil,ringPoint(u),ringTangent(u));
  for(const y of [-.32,.32])kit.box(0,y,-.5,.5,.21,1.69,0x7d75a1,g);
  kit.box(0,0,.43,.49,.75,.17,0xa286ba,g);return g;
 });
 const waste=[[-20,0,0],[-20,0,-3],[-22,0,-7],[-24,0,-9]];kit.line(waste,0x9aadb8,groups.foil,.55);kit.box(-24,0,-9,1.1,1.1,1.1,0x8995a0,groups.foil);
 for(const u of [.25-.021,.25,.25+.021]){const g=align(kit,groups.ring,ringPoint(u),ringTangent(u));for(const y of [-.28,.28])kit.box(0,y,0,.55,.15,.65,0x8e9b9e,g);}
 pipe(kit,linacPoint,groups.context,260);const source=align(kit,groups.source,[-141,0,LINAC_Z],[1,0,0]);shell(kit,source,[0,0,0],.65,2.5,0xc5b59c);kit.pipe(sample(u=>[-.8+1.6*u,.38*Math.sin(u*7*Math.PI),.38*Math.cos(u*7*Math.PI)],90),.035,0xbf8d58,source);for(let i=0;i<8;i++){const a=i*Math.PI/4;kit.box(0,.73*Math.sin(a),.73*Math.cos(a),1.8,.1,.1,i%2?0xb26e78:0x6b92ad,source);}for(const x of [1.35,1.65,2])torus(kit,source,x,.23,.045,0xa5bac9);kit.box(1.6,-.9,0,.6,.4,.6,0x65869b,source);
 const lens=align(kit,groups.source,[-138,0,LINAC_Z],[1,0,0]);
 for(let i=0;i<4;i++){
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.30,.30,.49,20,1,true,i*Math.PI/2+.05,Math.PI/2-.1),new THREE.MeshStandardMaterial({color:i%2?0x7199aa:0xa89074,side:THREE.DoubleSide}));
  c.rotation.z=-Math.PI/2;lens.add(c);
 }
 torus(kit,lens,.55,.33,.113,0x758b97);
 const rfq=align(kit,groups.rfq,[-134,0,LINAC_Z],[1,0,0]);for(let i=0;i<4;i++){const g=new THREE.Group();g.rotation.x=i*Math.PI/2;rfq.add(g);const points=sample(u=>[-2.7+5.4*u,.25+.045*Math.cos(20*Math.PI*u+(i%2)*Math.PI),0],110);kit.pipe(points,.085,i%2?0xc5b28f:0xdcc9a3,g);kit.box(0,.5,0,5.6,.45,.22,0xcab78f,g);}
 const chopper=align(kit,groups.chopper,[-129,0,LINAC_Z],[1,0,0]);for(const z of [-.38,.38])kit.box(0,0,z,1.8,.6,.12,z>0?0xbc7b80:0x719cb9,chopper);kit.cylinder(2,0,1.3,.36,.7,0x748b9a,chopper,'x');const chopperField=kit.arrow([0,0,.27],[0,0,-1],.54,0xd6a447,chopper);chopperField.setLength(.54,.12,.08);
 for(const t of WARM_TANKS){const g=align(kit,groups.warm,[t.center,0,LINAC_Z],[1,0,0]);shell(kit,g,[0,0,0],.55,t.length,t.type==='DTL'?0xc4ac80:0xb99e72);warmTanks.push(g);for(const gap of WARM_GAPS.filter(x=>x.tank===t.index)){tube(kit,g,gap.x-t.center-.19,.31,t.type==='DTL'?.24:.20);if(t.type==='DTL')kit.cylinder(gap.x-t.center-.19,.38,0,.03,.3,0xbfae8b,g);else torus(kit,g,gap.x-t.center,.26,.03,0xd8bd89);const field=kit.arrow([gap.x-t.center,0,.01],[1,0,0],.11,0xe4a53c,g);field.setLength(.11,.035,.025);fields.push({field,x:gap.x,stage:'warm'});}kit.box(0,-.75,0,t.length,.13,1.1,0xc3d0d8,g);}
 const cellProfile=Array.from({length:13},(_,i)=>new THREE.Vector2(.066+.095*Math.sin(Math.PI*i/12),-.0225+.045*i/12)),cellGeometry=new THREE.LatheGeometry(cellProfile,16,Math.PI/2,Math.PI),cellMaterials=[0xc5cbd0,0xabc6d6,0xb8a6ce].map(color=>new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,metalness:.65,roughness:.25}));
 for(const mod of SCL_MODULES){const g=align(kit,groups.scl,[mod.center,0,LINAC_Z],[1,0,0]);g.userData.component='Cryomodule '+(mod.index+1);g.userData.ppu=mod.ppu;const body=shell(kit,g,[0,0,0],.42,1.56,mod.ppu?0xa99cb8:0x88a9bf);body.material.transparent=true;body.material.opacity=.28;body.material.depthWrite=false;cryomodules.push(g);kit.box(0,-.63,0,1.55,.1,.9,0xc7d4de,g);
  for(const c of mod.cavities){const cavity=new THREE.Group();cavity.position.x=c.x-mod.center;g.add(cavity);for(let j=0;j<6;j++){const m=new THREE.Mesh(cellGeometry,cellMaterials[mod.ppu?2:mod.beta===.61?0:1]);m.rotation.z=-Math.PI/2;m.position.x=(j-2.5)*.045;cavity.add(m);}kit.cylinder(0,.25,0,.025,.18,0xa3b6c5,cavity);sclCavities.push(cavity);}const field=kit.arrow([0,0,0],[1,0,0],.22,0xe0a43c,g);field.setLength(.22,.055,.03);fields.push({field,x:mod.center,stage:'scl'});
 }
 const target=align(kit,groups.target,TARGET,RTBT_AXIS);const targetShell=shell(kit,target,[0,0,0],.8,4,0x9caebb);const mercury=kit.box(0,-.12,0,3.7,.5,1.1,0x8c9eb0,target,{transparent:true,opacity:.45});const flow=sample(u=>{const a=2*Math.PI*u;return [1.65*Math.cos(a),-.12,.35*Math.sin(a)];},80);kit.line(flow,0x559db4,target,.7);for(const z of [-.9,.9])kit.cylinder(-2,-.5,z,.12,4,0x70a9b9,target,'x');
 const water=kit.box(...MODERATOR,1.65,1.1,1.4,0x71acbc,groups.moderator,{transparent:true,opacity:.15,depthWrite:false});for(const p of [tankPoint(-1,2.1,0),tankPoint(1,2.1,0),tankPoint(1,-2.1,0)])kit.box(...p,1.2,.9,1.2,0x798fba,groups.context,{transparent:true,opacity:.16,depthWrite:false});
 label('RF H⁻ source','RF H⁻ 源',[-141,1.8,LINAC_Z],groups.source,['overview','source']);label('RFQ · 2.5 MeV','RFQ · 2.5 MeV',[-134,1.3,LINAC_Z],groups.rfq,['rfq']);label('MEBT chopper','MEBT 斩波器',[-129,1.5,LINAC_Z],groups.chopper,['chopper']);label('6 DTL tanks → 4 CCL modules','6 个 DTL 腔罐 → 4 个 CCL 模块',[-111,1.5,LINAC_Z],groups.warm,['overview','warm']);label('SCL · 30 modules · 109 cavities','SCL · 30 个模块 · 109 个加速腔',[-65,1.5,LINAC_Z],groups.scl,['overview','scl']);label('Carbon foil · H⁻ → p','碳膜 · H⁻ → p',[-22,1.8,0],groups.foil,['overview','foil','accumulate']);label('Fixed-energy accumulator · 248 m','恒能量累积环 · 248 m',[0,1,0],groups.ring,['overview','accumulate']);label('3 × h1 + 1 × h2 RF','3 × 基频＋1 × 二次谐波 RF',[0,1.6,19],groups.confinement,['confinement']);label('14 kickers · septum · RTBT','14 个冲击磁铁 · 隔板 · RTBT',[21,2,-3],groups.extraction,['extraction']);label('FTS · flowing mercury','第一靶站 · 流动汞靶',tankPoint(0,3.65,0),groups.target,['overview','target']);label('Ambient water moderator','常温水慢化器',tankPoint(-1,-3.1,0),groups.moderator,['moderator']);
 return {hebt,lens,rtbt,bend,painting,dipoles,quadrupoles,sextupoles,rf,kickers,warmTanks,cryomodules,sclCavities,fields,source,rfq,chopperField,foil,targetShell,mercury,water};
}
