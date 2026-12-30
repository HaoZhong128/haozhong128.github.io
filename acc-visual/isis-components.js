import {component} from './bepc-components.js';
import {align,torus,changingLine} from './esrf-components.js';
import {LINAC_Z,EPB2_Q,EPB2_H,EPB2_V,EPB2_LENGTH,TS2_T,TS1,TS2,GRAPHITE,SPLIT,DTL,RF_STATIONS,RING_MODEL_LENGTH,dipoleIntervals,ringPoint,ringTangent,injectionPoint,extractionPoint,epbPoint,linacPoint,sample,tangent} from './isis-layout.js';
export {align,torus,changingLine};
export const C={ion:0x008e98,proton:0xe3713d,electron:0x3679ce,neutron:0x8959ba,muon:0x059b8c,positron:0xe57774,photon:0xd6a43a,steel:0xa2b5c5,rf:0xcaa865};
export function pipe(kit,fn,parent,n=90,r=.07){const pts=sample(fn,n),m=kit.pipe(pts,r,C.steel,parent);m.material.transparent=true;m.material.opacity=.12;m.material.depthWrite=false;m.userData.beamPipe=true;kit.line(pts,0x829bac,parent,.45);return m;}
export function shell(kit,parent,p,r,length,color,axis='x'){const {THREE}=kit,m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,24,1,true,Math.PI/2,Math.PI),new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,metalness:.5,roughness:.3}));m.position.set(...p);if(axis==='x')m.rotation.z=-Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;parent.add(m);return m;}
function tube(kit,parent,x,length,r=.27,bore=.09){const {THREE}=kit,profile=[[bore,-length/2],[r,-length/2],[r,length/2],[bore,length/2]].map(p=>new THREE.Vector2(...p)),m=new THREE.Mesh(new THREE.LatheGeometry(profile,18,Math.PI/2,Math.PI),new THREE.MeshStandardMaterial({color:0xc9b18b,side:THREE.DoubleSide,metalness:.5,roughness:.3}));m.rotation.z=-Math.PI/2;m.position.x=x;parent.add(m);return m;}
export function buildISISHardware(kit,g,label){const {THREE}=kit,dipoles=[],quadrupoles=[],rf=[],kickerPairs=[],tanks=[],dtlFields=[],ts1Plates=[],rampFields=[];
 pipe(kit,ringPoint,g.ring,300);pipe(kit,linacPoint,g.context,140);pipe(kit,injectionPoint,g.injection,100);pipe(kit,extractionPoint,g.extraction,100);for(const b of ['ts1','ts2'])pipe(kit,u=>epbPoint(b,u),g.distribution,110);
 for(const [i,[a,b]]of dipoleIntervals.entries()){const group=new THREE.Group();group.name='ISIS bending magnet '+i;g.ring.add(group);for(let j=0;j<16;j++){const u=a+(b-a)*(j+.5)/16,sub=align(kit,group,ringPoint(u),ringTangent(u));for(const y of [-.5,.5]){const pole=kit.box(0,y,0,(b-a)*RING_MODEL_LENGTH/16+.015,.32,1.35,0x548aa4,sub);pole.userData.ringCutaway=y>0;}const back=kit.box(0,0,-.72,(b-a)*RING_MODEL_LENGTH/16+.015,1.2,.18,0x548aa4,sub);back.userData.ringCutaway=true;}dipoles.push(group);const p=ringPoint((a+b)/2),field=kit.arrow([p[0],-.3,p[2]],[0,1,0],.7,0x4d85b0,g.ring);field.setLength(.7,.14,.09);rampFields.push(field);}
 for(let sp=0;sp<10;sp++)for(const offset of (sp===1?[-2.7,1.8,2.65]:[-2.6,-1.65,2.6])){
  const u=sp/10+offset/RING_MODEL_LENGTH;
  if(sp===1&&offset>0){
   const q=align(kit,g.ring,ringPoint(u),ringTangent(u));
   for(const side of [-1,1]){
    kit.box(0,.36,.51*side,.41,1.82,.22,0x9f5863,q);
    kit.box(0,.36+1.01*side,0,.41,.21,1.13,0x9f5863,q);
    kit.box(0,.36,.35*side,.34,1.47,.084,0xc49168,q);
   }
   quadrupoles.push(q);continue;
  }
  const q=component(kit,'quadrupole',g.ring,ringPoint(u),ringTangent(u));q.scale.set(.38,.72,.72);quadrupoles.push(q);
 }
 const septum=align(kit,g.extraction,ringPoint(.1+1/RING_MODEL_LENGTH),ringTangent(.1));
 for(const z of [-.43,.43])kit.box(0,.39,z,.65,.83,.13,0x927dae,septum);
 kit.box(0,.83,0,.65,.09,.99,0x927dae,septum);
 for(const station of RF_STATIONS){const q=align(kit,g.rf,ringPoint(station.u),ringTangent(station.u));q.userData.station=station;q.scale.x=station.h===4?.5:1;for(const side of [-1,1])for(let j=0;j<4;j++)torus(kit,q,side*(.15+j*.08),.53,.045,station.h===2?0xbba17c:0xa191b5);shell(kit,q,[0,0,0],.64,1.05,0xadbdc7);const field=kit.arrow([-.18,0,0],[1,0,0],.36,0xe4ad3e,q);field.setLength(.36,.09,.05);q.userData.field=field;rf.push(q);}
 const source=align(kit,g.source,[-76,0,LINAC_Z],[1,0,0]);shell(kit,source,[0,0,0],.7,2.4,0xabb8c2);kit.box(-.8,0,0,.18,.7,.8,0xc9a069,source);torus(kit,source,.8,.285,.116,0xc9a069);kit.box(0,-.23,0,1.5,.09,.45,0xdbc4a0,source);for(const y of [-.95,.95])kit.box(0,y,0,2,.35,1.1,0x758da9,source);for(const x of [1.3,1.65,2])torus(kit,source,x,.22,.06,0xbac7ce);
 for(const x of [-72.8,-71.4,-70]){const q=align(kit,g.source,[x,0,LINAC_Z],[1,0,0]);for(let i=0;i<4;i++)torus(kit,q,(i-1.5)*.15,.45,.08,0xb78570);}
 const rfq=align(kit,g.rfq,[-65.2,0,LINAC_Z],[1,0,0]);for(let i=0;i<4;i++){const rod=new THREE.Group();rfq.add(rod);rod.rotation.x=i*Math.PI/2;kit.pipe(sample(u=>[-3+6*u,.25+.045*Math.cos(24*Math.PI*u+(i%2)*Math.PI),0],120),.065,i%2?0xc0a477:0xd7bf92,rod);for(const x of [-2,-.7,.7,2])kit.box(x,.52,0,.14,.45,.18,0xc0ac8b,rod);}
 for(const [i,t]of DTL.entries()){
  const q=align(kit,g.linac,[t.center,0,LINAC_Z],[1,0,0]);
  shell(kit,q,[0,0,0],.65,t.length,0xbca786);
  for(const cell of t.tubes){
   tube(kit,q,cell.x-t.center,cell.length,.24,.071);
   if(!cell.half)kit.cylinder(cell.x-t.center,.42,0,Math.min(.031,cell.length*.26),.35,0xc4b08c,q);
  }
  for(const gap of t.gaps){
   const field=kit.arrow([gap.x-t.center,0,0],[1,0,0],.12,0xd99b30,q);field.setLength(.12,.04,.02);
   dtlFields.push({field,tank:i,x:gap.x,pitch:gap.pitch});
  }
  kit.box(0,-.9,0,t.length,.15,1.25,0xc8d3dc,q);tanks.push(q);
 }
 const hBends=[.28,.78].map(u=>component(kit,'dipole',g.injection,injectionPoint(u),tangent(injectionPoint,u),.48));
 const db=align(kit,g.injection,injectionPoint(.53),tangent(injectionPoint,.53));
 shell(kit,db,[0,0,0],.6,1.25,0xc09456);
 for(const side of [-1,1])torus(kit,db,.24*side,.38,.07,0xc6a86e);
 label('HEDS · debuncher','HEDS · 解聚束腔',injectionPoint(.53).map((v,i)=>v+(i===1?1.4:0)),g.injection,['injection']);
 for(const u of [.085,.175,.37,.45,.605,.695,.84]){const q=component(kit,'quadrupole',g.injection,injectionPoint(u),tangent(injectionPoint,u));q.scale.set(.4,.7,.7);}const foil=align(kit,g.injection,ringPoint(0),ringTangent(0));kit.box(0,0,0,.025,.7,.7,0xb69d76,foil,{transparent:true,opacity:.45});for(const y of [-.43,.43])kit.box(0,y,0,.12,.08,.9,0x98aebe,foil);kit.cylinder(.8,-1.5,.7,.35,.7,0x7991a4,foil,'x');
 for(let j=0;j<3;j++){const q=align(kit,g.extraction,ringPoint(.1-(2.08-j*.75)/RING_MODEL_LENGTH),ringTangent(.1));q.userData.poles=[];for(const x of [-.18,.18]){const pole=new THREE.Group();pole.position.x=x;q.add(pole);for(const z of [-.55,.55])kit.box(0,0,z,.28,1.4,.16,0x927dae,pole);kit.box(0,-.8,0,.28,.16,1.25,0x927dae,pole);q.userData.poles.push(pole);}kickerPairs.push(q);}
 const up=kit.arrow(ringPoint(.1),[0,1,0],2.2,0xba8ab8,g.extraction);up.setLength(2.2,.3,.16);
 for(const u of [.28,.48,.60]){const q=component(kit,'quadrupole',g.extraction,extractionPoint(u),tangent(extractionPoint,u));q.scale.set(.4,.75,.75);}
 // Shared transfer trunk: two kickers separated by two quadrupoles, then septum.
 const switching = [];for(const [i,u]of [.72,.79,.85,.91,.98].entries()){const q=component(kit,i===0||i===3?'kicker':i===4?'septum':'quadrupole',g.distribution,extractionPoint(u),tangent(extractionPoint,u),.45);switching.push(q);}
 const ts2fn=u=>epbPoint('ts2',u);
 const epb2Quads=EPB2_Q.map((s,i)=>{
  const u=s/EPB2_LENGTH,q=component(kit,'quadrupole',g.distribution,ts2fn(u),tangent(ts2fn,u));
  q.scale.set(.32,i>=30?.78:.6,i>=30?.78:.6);q.userData.channel='Q'+(i+1);return q;
 });
 const epb2Bends=[...EPB2_H,...EPB2_V].map((s,i)=>{
  const u=s/EPB2_LENGTH,q=component(kit,'dipole',g.distribution,ts2fn(u),tangent(ts2fn,u),.36);
  if(i>=4){q.scale.set(.245,.65,.73);q.rotateX(Math.PI/2);}q.userData.channel=(i>=4?'VB':'HB')+(1+i%4);return q;
 });
 const e1=u=>epbPoint('ts1',u);
 for(const u of [.12,.21,.26,.4,.45,.57,.64,.81,.88,.94]){
  const q=component(kit,'quadrupole',g.distribution,e1(u),tangent(e1,u));q.scale.set(.38,.7,.7);
 }
 label('EPB2 · +30° / −30°','EPB2 · +30° / −30°',ts2fn(.37).map((v,i)=>v+(i===1?2:0)),g.distribution,['distribution']);
 const t1=align(kit,g.ts1,TS1,[-1,0,0]);for(let i=0;i<10;i++){const p=kit.box((i-4.5)*.28,0,0,.20,1.2,1.3,0xa3aeb8,t1);p.userData.plate=i+1;ts1Plates.push(p);for(const z of [-.74,.74])kit.cylinder((i-4.5)*.28,0,z,.04,1.4,0x6ba2b9,t1);}kit.box(0,0,0,4.2,3.1,3.4,0xc3bba0,t1,{transparent:true,opacity:.07,depthWrite:false});
 const t2=align(kit,g.ts2,TS2,TS2_T),ts2Rod=kit.cylinder(0,0,0,.42,2.5,0xa0adb8,t2,'x');shell(kit,t2,[0,0,0],.5,2.8,0xb1b9c0);const moderators=[];for(const [p,size,color,labelText]of [[[TS1[0]-.8,TS1[1]+1.25,TS1[2]],[1.1,.65,1.2],0x72a6bb,'H₂O'],[[TS1[0]+.8,TS1[1]+1.25,TS1[2]],[1.1,.65,1.2],0x72a6bb,'H₂O'],[[TS1[0]-.8,TS1[1]-1.25,TS1[2]],[1.1,.65,1.2],0xb295bd,'CH₄'],[[TS1[0]+.8,TS1[1]-1.25,TS1[2]],[1.1,.65,1.2],0x76b7c1,'H₂'],[[TS2[0],TS2[1]-1.1,TS2[2]],[1.5,.7,1.5],0x76b7c1,'Liquid H₂'],[[TS2[0],TS2[1]+1.1,TS2[2]],[1.5,.7,1.5],0xb295bd,'Solid CH₄']]){const q=kit.box(...p,...size,color,g.moderation,{transparent:true,opacity:.16,depthWrite:false});q.userData.medium=labelText;moderators.push(q);}
 label('Penning H⁻ source · 35 keV','Penning H⁻ 源 · 35 keV',[-76,1.8,LINAC_Z],g.source,['overview','source']);label('Four-rod RFQ · 665 keV','四杆 RFQ · 665 keV',[-65,1.5,LINAC_Z],g.rfq,['rfq']);label('Four DTL tanks · 70 MeV','四个 DTL 腔罐 · 70 MeV',[-38,1.5,LINAC_Z],g.linac,['overview','linac']);label('Foil · H⁻ → p + 2e⁻','剥离膜 · H⁻ → p + 2e⁻',ringPoint(0).map((v,i)=>v+(i===1?2:0)),g.injection,['injection']);label('163 m · 70 → 800 MeV','163 m · 70 → 800 MeV',[0,0,0],g.ring,['overview','capture','acceleration']);label('6 × h2 + 4 × h4 RF','6 × h2＋4 × h4 射频腔',[-21,1.5,0],g.rf,['capture','acceleration']);label('Upward extraction','向上引出',[23,4,0],g.extraction,['extraction']);label('4 pulses to TS1 · 1 to TS2','4 个脉冲到 TS1 · 1 个到 TS2',SPLIT.map((v,i)=>v+(i===1?2:0)),g.distribution,['overview','distribution']);label('TS1 · ten tungsten plates','TS1 · 十片钨靶',TS1.map((v,i)=>v+(i===1?3:0)),g.ts1,['overview','ts1']);label('TS2 · tungsten rod','TS2 · 钨棒靶',TS2.map((v,i)=>v+(i===1?3:0)),g.ts2,['overview','ts2','moderation']);label('Liquid H₂ · cold neutrons','液氢 · 冷中子',[TS2[0]-2,-1.1,TS2[2]],g.moderation,['moderation']);
 return {epb2Bends,epb2Quads,hBends,db,dipoles,quadrupoles,rf,kickerPairs,tanks,dtlFields,ts1Plates,ts2Rod,source,rfq,foil,up,switching,moderators,rampFields};
}
