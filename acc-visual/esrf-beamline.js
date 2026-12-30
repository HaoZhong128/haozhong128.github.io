import {align,torus,changingLine,ESRF_COLORS} from './esrf-components.js';
import {beamlinePoint,photonPoint,cellPoint,ID_CELL,ringPoint,pathTangent,OPTICS,sample,bunchPoints} from './esrf-layout.js';
import {clamp,ease,diffractionState,undulatorEmission,undulatorPoint,undulatorState,opticalFront,opticalRay,EBS_FLOW} from './esrf-physics.js';
export function buildID31(kit,parent){const {THREE}=kit,g=align(kit,parent,beamlinePoint(0),pathTangent(s=>beamlinePoint(s),0)),upper=new THREE.Group(),lower=new THREE.Group();g.add(upper,lower);upper.position.y=.33;lower.position.y=-.33;
 for(const [j,array]of [upper,lower].entries()){for(let i=0;i<=24;i++)kit.box(-1.08+i*.09,0,0,i===0||i===24?.041:.083,.19,.62,(i+j)%2?0xba6b72:0x4d8d9d,array);kit.box(0,j?-.22:.22,0,2.35,.18,.95,0xc3d0d9,array);}
 kit.box(0,-1.1,0,2.8,.3,1.35,0xaabecb,g);
 const slit=kit.box(OPTICS.slit,0,-.5,.3,1.4,.7,0x567b8d,g);kit.box(OPTICS.slit,0,.5,.3,1.4,.7,0x567b8d,g);kit.box(OPTICS.slit,.5,0,.3,.6,.35,0x567b8d,g);kit.box(OPTICS.slit,-.5,0,.3,.6,.35,0x567b8d,g);
  // Three variable-focus CRL banks. Cartridge counts and bend angles are magnified.
  for(const [j,s] of [OPTICS.t1,OPTICS.t2,OPTICS.t3].entries()){
   const z=j===0?0:.85;
   for(let i=0;i<7;i++){
    const x=s+(i-3)*.22;
    const rim=torus(kit,g,x,.44,.13,0x95b5c6);rim.position.z=z;
    const lens=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.006,-.012),new THREE.Vector2(.125,-.023),new THREE.Vector2(.309,-.075),new THREE.Vector2(.309,.075),new THREE.Vector2(.125,.023),new THREE.Vector2(.006,.012)],20),new THREE.MeshStandardMaterial({color:0x64bdb1,side:THREE.DoubleSide,transparent:true,opacity:.23,depthWrite:false}));
    lens.rotation.z=Math.PI/2;lens.position.set(x,0,z);g.add(lens);
   }
   kit.box(s,-.743,z,1.85,.18,1.16,0x7390a9,g);
   if(j===2){
    for(let i=0;i<6;i++){
     const a=i*Math.PI/3,b=a+(i%2?.32:-.32);
     kit.pipe([[s+.66*Math.sin(a),-1.95,z+.64*Math.cos(a)],[s+.56*Math.sin(b),-.81,z+.46*Math.cos(b)]],.05,0x8ea9b9,g);
    }
    kit.box(s,-2,z,1.95,.15,1.72,0xc3ced9,g);
   }
  }
  for(const [s,z] of [[OPTICS.mono1,0],[OPTICS.mono2,.85]]){
   const c=kit.box(s,0,z,.125,1.47,1.08,0x70b7d5,g,{transparent:true,opacity:.63,depthWrite:false});
   c.rotation.y=-.35;
   for(const side of [-1,1]){
    kit.box(s,.731*side,z,.33,.094,1.3,0x5d85a8,g);
    kit.box(s+.135,.59*side,z-.515,.35,.21,.154,0x68949e,g);
    kit.box(s-.135,.59*side,z+.515,.35,.21,.154,0x68949e,g);
   }
  }
  const absorber=kit.box(OPTICS.mono1+2,0,0,.25,.68,.574,0x596c7d,g);
 for(const [start,len]of [[9,7],[17,14]]){kit.box(start+len/2,-1,0,len,.28,2.7,0xd5dfe6,g);for(const dx of [1,len-1])kit.box(start+dx,-1.8,0,.35,1.4,1.3,0xc0ced8,g);}
 // Keep the scattered cone above the support structure and the detector face open.
 for(const z of [-1.6,3.3])kit.box(41,-3.1,z,12,.3,.45,0xd5dfe6,g);
 kit.cylinder(OPTICS.sample,-1.9,.85,.16,2.2,0xa7bac8,g);kit.box(OPTICS.detector,-3,.85,1.1,.35,5.4,0xc1d0da,g);
 const specimen=kit.cylinder(OPTICS.sample,0,.85,.21,1.1,0xb07e9a,g,'y',{transparent:true,opacity:.65});kit.cylinder(OPTICS.sample,-.65,.85,.55,.25,0x778eaa,g);
 for(let i=0;i<18;i++){const p=kit.box(OPTICS.sample+Math.sin(i*2.4)*.12,(i%6-2.5)*.12,.85+Math.cos(i*2.4)*.12,.08,.07,.07,0xe1b17f,g);p.rotation.z=i*.5;}
 kit.box(OPTICS.detector+.18,0,.85,.28,6.4,6.4,0x506c88,g);const activeDetector=kit.box(OPTICS.detector,0,.85,.04,6,6,0x122e48,g);activeDetector.userData.activeDetector=true;
 for(let i=-5;i<=5;i++){kit.line([[OPTICS.detector-.03,i*.55,-2.15],[OPTICS.detector-.03,i*.55,3.85]],0x35566d,g,.5);kit.line([[OPTICS.detector-.03,-3,.85+i*.55],[OPTICS.detector-.03,3,.85+i*.55]],0x35566d,g,.5);}
  // A small direct-beam stop protects the centre while leaving the inner ring clear.
  kit.cylinder(OPTICS.detector-.32,0,.85,.155,.17,0x81776f,g,'x');
  const beamGroup=new THREE.Group();kit.beam.add(beamGroup);
  const particles=(count,size,color)=>kit.particles(count,size,color,beamGroup);
  const electrons=particles(80,.055,ESRF_COLORS.electron),photons=particles(225,.059,ESRF_COLORS.photon),hits=particles(200,.054,0x7ae0ed),offBand=particles(130,.051,0xcd5a73),read=particles(180,.063,0xf6c15b);
  const electronPath=changingLine(kit,ESRF_COLORS.electron,beamGroup,258,.91);
  const photonPath=changingLine(kit,ESRF_COLORS.photon,beamGroup,180,.85);
  const rays=Array.from({length:9},(_,i)=>changingLine(kit,i===8?0xd2496c:0xd99520,beamGroup,110,.62));
  const waves=Array.from({length:6},()=>changingLine(kit,0xd38912,beamGroup,110,.85));
  const label=(en,zh,s,y,stages)=>{const l=kit.label(en,photonPoint(s,y),kit.root);l.zh=zh;l.stages=stages;l.station=s;return l;};
  label('ID31 · U14','ID31 · U14 波荡器',0,2,['overview','undulator']);
  label('Slits','接收狭缝',OPTICS.slit,1.25,['optics']);
  label('T1 · white beam','T1 · 白光调理',OPTICS.t1,1.48,['optics']);
  label('C1 · Si(111)','C1 · Si(111)',OPTICS.mono1,1.45,['optics']);
  label('C2 · parallel out','C2 · 平行出射',OPTICS.mono2,1.25,['optics']);
  label('T2 · focusing','T2 · 聚焦',OPTICS.t2,1.35,['optics']);
  label('T3 · final focus','T3 · 末级聚焦',OPTICS.t3,1.36,['optics']);
  label('Powder','粉末',OPTICS.sample,1.5,['optics','diffraction']);
  label('WAXS','广角散射探测器',OPTICS.detector,3,['diffraction']);
  const orbit=sample(u=>undulatorPoint(-1.08+u*2.16),248);
  const trace=(slope,front,selected)=>[0,8,12,19,22,27,33,37,front].filter(s=>s<front).concat(front).map(s=>opticalRay(s,slope*.015,slope*.011,selected)).filter(Boolean);
  return {group:g,upper,electrons,photons,hits,offBand,read,update(stage,t){
   let ep=[],ph=[],hp=[],red=[],selected=[];
   upper.position.y=.33+(stage==='undulator'?1.17*ease((t-2.4)/1.45)*(1-ease((t-17.25)/.75)):0);
   electronPath.set([]);photonPath.set([]);rays.forEach(r=>r.set([]));waves.forEach(w=>w.set([]));
   absorber.material.emissive.setHex(0xc44027);absorber.material.emissiveIntensity=0;
   if(stage==='undulator'){
    const state=undulatorState(t);
    if(state.transit){
     // Match the C7 exit before zooming out, then follow the orbit forward to ID31.
     const v=pathTangent(ringPoint,state.u);
     ep=bunchPoints(state.position,v,42,.038,.21);
    }else{
     electronPath.set(orbit);
     ep=bunchPoints(state.position,pathTangent(s=>beamlinePoint(s),0),32,.019,.063);
     const emitted=undulatorEmission(t);
     for(const e of emitted)for(let i=0;i<4;i++){
      const spread=i<3?.013:.065,b=(e.index+i)*2.39996;
      ph.push(beamlinePoint(e.s,Math.sin(b)*spread*e.age,e.z0+Math.cos(b)*spread*e.age));
     }
     if(emitted.length){
      const last=Math.max(...emitted.map(e=>e.s)),first=Math.min(...emitted.map(e=>e.s));
      photonPath.set([beamlinePoint(first),beamlinePoint(last)]);
      // Select one representative forward wavelet per period. Equal phases add on axis.
      emitted.filter(e=>e.index%2===1).slice(-6).forEach((e,i)=>{
       const span=Math.min(.44,.62*e.age);
       waves[i].set(sample(x=>{const dz=span*(2*x-1);return beamlinePoint(e.s-.62*dz*dz,0,e.z0+dz);},48));
      });
     }
    }
   }
   if(stage==='optics'){
    const front=opticalFront(t);
    photonPath.set(trace(0,front,true));
    for(let i=0;i<220;i++){
     const s=front-i*.161;if(s<0)break;
     const a=i*2.39996,spread=.003+.027*((i*7)%31)/30,ay=Math.sin(a)*spread,az=Math.cos(a)*spread;
     const useful=i%3!==1,p=opticalRay(s,ay,az,useful);
     if(p)(useful?ph:red).push(p);
    }
    for(let j=0;j<6;j++)rays[j].set(trace((j-2.5)/2.5,front,true));
    if(front>OPTICS.mono1){
     const x=Math.min(front,OPTICS.mono1+1.875);
     rays[8].set([beamlinePoint(OPTICS.mono1),beamlinePoint(x)]);
     absorber.material.emissiveIntensity=x>=OPTICS.mono1+1.875?.7:0;
    }
   }
   if(stage==='diffraction'){
    const d=diffractionState(t),front=OPTICS.t3+(OPTICS.sample-OPTICS.t3)*clamp(t/2);
    const tail=OPTICS.t3+clamp((t-10)/2)*(OPTICS.sample-OPTICS.t3);
    if(t<12){
     for(let i=0;i<28;i++){
      const s=front-((i*.15+(t<2?0:(t-2)*2))%4);
      if(s>=tail)ph.push(opticalRay(s,.015*Math.sin(i),.011*Math.cos(i),true));
     }
     photonPath.set([photonPoint(tail),photonPoint(front)]);
    }
    // A photon in flight and its later counted hit share the same event position.
    ph.push(...d.flights.map(f=>f.position));
    d.flights.slice(0,8).forEach((f,j)=>rays[j].set([photonPoint(OPTICS.sample),f.position]));
    if(t>=2&&t<15)rays[8].set([photonPoint(OPTICS.sample),photonPoint(OPTICS.sample+Math.min(7.59,(t-2)*8/3))]);
    hp=d.hits.map(h=>h.position);
    if(d.phase==='readout'){
     const R=3*clamp((t-15)/3);
     waves[0].set(sample(u=>photonPoint(OPTICS.detector-.082,R*Math.sin(u*2*Math.PI),R*Math.cos(u*2*Math.PI)),100));
     const origin=photonPoint(OPTICS.detector);
     selected=hp.filter(p=>Math.hypot(...p.map((x,i)=>x-origin[i]))<=R);
    }
    if(d.fitted){
     d.peaks.forEach((p,i)=>waves[i].set(sample(u=>photonPoint(OPTICS.detector-.074,p.radius*Math.sin(u*2*Math.PI),p.radius*Math.cos(u*2*Math.PI)),100)));
     const r=d.peaks[0].radius,centre=photonPoint(OPTICS.detector);
     rays[0].set([photonPoint(OPTICS.sample),photonPoint(OPTICS.detector-.086,r),photonPoint(OPTICS.detector-.086),photonPoint(OPTICS.sample)]);
     selected=hp.filter(p=>Math.abs(Math.hypot(...p.map((x,i)=>x-centre[i]))-r)<.05);
    }
   }
   kit.setParticles(electrons,ep);kit.setParticles(photons,ph);kit.setParticles(hits,hp);kit.setParticles(offBand,red);kit.setParticles(read,selected);
  }};
}
