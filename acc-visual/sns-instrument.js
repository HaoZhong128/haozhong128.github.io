import {C,pipe,align,shell,changingLine} from './sns-components.js';
import {MODERATOR,SAMPLE,neutronPoint,detectorPoint,packet,sample} from './sns-layout.js';
import {ARCS,ARCS_PACKS,CAPTURE_HEIGHT,chargeDivision,instrumentTime,arcsEvents,clamp,mix,flightMS,energyGate,arcsState} from './sns-physics.js';
export function buildARCS(kit,groups,label){const {THREE}=kit,parent=groups.instrument,detectors=[];
 pipe(kit,neutronPoint,parent,120,.12);
 for(const side of [-1,1]){kit.box(SAMPLE[0]+side*.25,MODERATOR[1],MODERATOR[2]+13.6,.035,.5,25,0xa8c4d0,parent,{transparent:true,opacity:.17,depthWrite:false});kit.box(SAMPLE[0],MODERATOR[1]+side*.25,MODERATOR[2]+13.6,.5,.035,25,0xa8c4d0,parent,{transparent:true,opacity:.17,depthWrite:false});}
 const t0=new THREE.Group();t0.position.fromArray(neutronPoint(ARCS.t0M/ARCS.primaryM));parent.add(t0);const t0Rotor=new THREE.Group();t0.add(t0Rotor);t0Rotor.position.x=.75;kit.box(0,0,0,1.8,1.1,.4,0x748d9f,t0Rotor);kit.cylinder(0,0,0,.15,1.7,0x899caa,t0Rotor);
 const fermi=new THREE.Group();fermi.position.fromArray(neutronPoint(ARCS.fermiM/ARCS.primaryM));parent.add(fermi);// 100-1.5-AST package, 100 mm long at radius 0.580 m. Enlarged uniformly.
 const profile=new THREE.BufferGeometry(),vs=[],ix=[];
 for(let i=0;i<=18;i++){
  const z=(i/18-.5)*.84,sag=-z*z/(2*.580*8.4);
  vs.push(sag,-.4,z,sag,.4,z);
  if(i<18){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}
 }
 profile.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));profile.setIndex(ix);profile.computeVertexNormals();
 const blades=new THREE.InstancedMesh(profile,new THREE.MeshStandardMaterial({color:0xb39573,side:THREE.DoubleSide}),32);
 for(let j=0;j<32;j++)blades.setMatrixAt(j,new THREE.Matrix4().makeTranslation((j-15.5)*.00152*8.4,0,0));
 blades.instanceMatrix.needsUpdate=true;fermi.add(blades);kit.cylinder(0,.65,0,.23,.35,0x9aabba,fermi);kit.cylinder(0,-.65,0,.23,.35,0x9aabba,fermi);kit.box(fermi.position.x,fermi.position.y-1,fermi.position.z,2.6,.2,2,0xc5d2da,parent);
 const monitor=neutronPoint(11.831/13.6);for(const x of [-.36,.36])kit.box(monitor[0]+x,monitor[1],monitor[2],.08,.8,.08,0x6eaaa5,parent);
 kit.cylinder(...SAMPLE,.18,.6,0xb89b6b,parent);kit.box(SAMPLE[0],SAMPLE[1]-.55,SAMPLE[2],1.6,.2,1.6,0xbdcbd6,parent);
 // Fifteen active equatorial tubes receive events. Other tubes are instanced.
 const activeAngles=new Set(arcsEvents().map(e=>e.angleDeg));
 const bank=new THREE.InstancedMesh(new THREE.CylinderGeometry(.024,.024,1.995,8),new THREE.MeshStandardMaterial({color:0x56798c,roughness:.54,metalness:.2}),8*ARCS_PACKS.length-activeAngles.size);
 parent.add(bank);bank.userData.chapter='detector';let tubeIndex=0;
 for(const {row,angles} of ARCS_PACKS){
  for(const angle of angles){
   const p=detectorPoint(angle,row*2.17);
   if(row===0&&activeAngles.has(angle)){
    const m=kit.cylinder(...p,.025,2,0x245369,parent);m.userData.chapter='detector';m.userData.angle=angle;detectors.push(m);
   }else bank.setMatrixAt(tubeIndex++,new THREE.Matrix4().makeTranslation(...p));
  }
 }
 bank.instanceMatrix.needsUpdate=true;detectors.push(bank);

 const chamber=new THREE.Mesh(new THREE.CylinderGeometry(6.35,6.35,6.7,64,1,true,(-28)*Math.PI/180,163*Math.PI/180),new THREE.MeshStandardMaterial({color:0xa2b8c8,transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide}));chamber.position.set(...SAMPLE);parent.add(chamber);
 const dump=neutronPoint(1);kit.cylinder(dump[0],dump[1],dump[2]+10,.45,.8,0x6c8090,parent,'z');
 const cut=new THREE.Group();const cutPoint=detectorPoint(90);cut.position.set(...cutPoint);cut.userData.chapter='detector';parent.add(cut);shell(kit,cut,[0,0,0],.42,3.5,0x829cac,'y');kit.cylinder(0,0,0,.025,3.6,0xd8a953,cut);for(const y of [-1.9,1.9])kit.box(0,y,0,.7,.25,.7,0x769790,cut);
 label('ARCS · BL18','ARCS · BL18',[SAMPLE[0]+2,SAMPLE[1]+3,SAMPLE[2]],parent,['overview','scattering','reconstruct']);label('T₀ · prompt pulse stop','T₀ · 阻挡瞬发脉冲',[t0.position.x-2,t0.position.y+1.8,t0.position.z],parent,['selection']);label('Fermi slit package · 11.61 m','费米狭缝转子 · 11.61 m',[fermi.position.x-2,fermi.position.y+1.7,fermi.position.z],parent,['selection']);label('³He tube · charge collection','³He 管 · 电荷收集',[cutPoint[0]+1.2,cutPoint[1]+2,cutPoint[2]],parent,['detector']);
 const neutrons=kit.particles(160,.07,C.neutron,kit.beam),hits=kit.particles(160,.10,0xcd72cf,kit.beam),charges=kit.particles(80,.045,C.electron,kit.beam),products=kit.particles(2,.10,C.proton,kit.beam),paths=Array.from({length:6},()=>changingLine(kit,C.neutron,kit.beam,100,.65));
 const colors=[0x087a95,0x8c58aa,0xc27624],fronts=colors.map(c=>kit.particles(18,.085,c,kit.beam)),tritons=kit.particles(1,.09,0x269b89,kit.beam);
 return {detectors,bank,blades,hits,neutrons,fronts,cut,fermi,t0Rotor,update(stage,t){
  let np=[],hp=[],ep=[],pp=[];paths.forEach(p=>{p.set([]);p.mesh.material.color.set(C.neutron);});
  for(const tube of detectors)tube.material.emissive.setHex(0);
  for(const m of [...fronts,tritons])kit.setParticles(m,[]);
  cut.visible=stage==='detector';let timeMS=0;
  if(stage==='selection'){
   timeMS=instrumentTime(stage,t);fermi.rotation.y=2*Math.PI*.6*(timeMS-flightMS(100,11.61));t0Rotor.rotation.y=2*Math.PI*.09*timeMS;
   for(const [i,E]of [10000,150,100,50].entries()){const blockedAt=E===10000?ARCS.t0M:energyGate(E)?ARCS.primaryM:ARCS.fermiM,arrival=flightMS(E,blockedAt),f=clamp(timeMS/flightMS(E,ARCS.primaryM));if(timeMS<arrival){const p=neutronPoint(f);np.push(...packet(p,[0,0,1],12,.3,.04));paths[i].set([MODERATOR,p]);}else if(blockedAt!==ARCS.primaryM&&timeMS<arrival+.5)hp.push(neutronPoint(blockedAt/ARCS.primaryM));else if(E===100)np.push(SAMPLE);}
  }else{fermi.rotation.y=0;t0Rotor.rotation.y=Math.PI/2;}
  if(stage==='scattering'||stage==='reconstruct'){
   timeMS=instrumentTime(stage,t);
   const state=arcsState(timeMS),tip=e=>detectorPoint(e.angleDeg,2*e.heightM);
   for(const [i,E] of [100,75,50].entries()){
    const events=state.flying.filter(e=>e.finalMeV===E);
    const pts=events.map(e=>e.phase==='incident'?neutronPoint(e.fraction):SAMPLE.map((v,j)=>mix(v,tip(e)[j],e.fraction)));
    kit.setParticles(fronts[i],pts);
    if(pts.length){
     const j=events.findIndex(e=>e.angleDeg===90);
     paths[i].mesh.material.color.set(colors[i]);paths[i].set([events[0].phase==='incident'?MODERATOR:SAMPLE,pts[j>=0?j:0]]);
     if(events[0].phase==='scattered'){
      paths[3+i].mesh.material.color.set(colors[i]);paths[3+i].set(pts);
     }
    }
   }
   hp=state.records.map(tip);
   for(const e of state.records){
    const tube=detectors.find(m=>m.userData.angle===e.angleDeg);
    if(tube)tube.material.emissive.setHex(colors[e.transferMeV/25]);
   }
  }
  if(stage==='detector'){
   // Follow one 75 meV record on the same tube with magnified radius and height.
   for(const tube of detectors){tube.material.opacity=.05;tube.material.transparent=true;tube.material.depthWrite=false;}
   const p=detectorPoint(90,CAPTURE_HEIGHT*3.5),hitTime=5;
   if(t<hitTime){const point=SAMPLE.map((v,i)=>mix(v,p[i],t/hitTime));np=[point];paths[0].set([SAMPLE,point]);}
   else{
    const f=clamp((t-hitTime)/4),a=[p[0]+.30*f,p[1]+.42*f,p[2]],b=[p[0]-.10*f,p[1]-.14*f,p[2]];
    if(t<11){pp=[a];kit.setParticles(tritons,[b]);}
    paths[0].mesh.material.color.set(C.proton);paths[0].set([p,a]);
    paths[1].mesh.material.color.set(0x269b89);paths[1].set([p,b]);
    if(t<14)for(let i=0;i<40;i++){
     const v=(i/39-.25)*f,r=1-clamp((t-8)/5);
     ep.push([p[0]+.4*v*r,p[1]+.56*v,p[2]+.055*r*Math.sin(i*1.7)]);
    }
    if(t>=12){
     const f=clamp((t-12)/5),s=chargeDivision();
     for(const [sign,fraction] of [[1,s.upper],[-1,s.lower]]){
      const y=mix(p[1],cutPoint[1]+sign*1.9,f);
      paths[sign>0?2:3].set([p,[p[0],y,p[2]]]);
      for(let i=0;i<10*fraction;i++)hp.push([p[0]+.02*Math.sin(i),y-sign*i*.04,p[2]]);
     }
    }
   }
  }
  kit.setParticles(neutrons,np);kit.setParticles(hits,hp);kit.setParticles(charges,ep);kit.setParticles(products,pp);
 }};
}
