import {IP,sign,mainRingPoint,RING_LENGTH} from './superkekb-layout.js';
import {detectorState,fittedPoint,beamDistance} from './superkekb-physics.js';
export function dynamicLine(kit,color,parent,count=180,opacity=1){const line=kit.line(Array.from({length:count},()=>[0,0,0]),color,parent,opacity);line.frustumCulled=false;return {line,set(points){const attr=line.geometry.attributes.position;points.slice(0,count).forEach((p,i)=>attr.setXYZ(i,...p));attr.needsUpdate=true;line.geometry.setDrawRange(0,Math.min(count,points.length));}};}
export function buildBelleII(kit,parent,beamParent){
 const {THREE}=kit,detector=new THREE.Group(),beam=new THREE.Group();parent.add(detector);beamParent.add(beam);detector.position.set(...IP);beam.position.set(...IP);
 const scale=3.1,units=p=>p.map(v=>v*scale),groups={},colors={PXD:0x8f779f,SVD:0x728fb4,CDC:0x8eb8ca,TOP:0x67b7b0,ARICH:0x84b8ad,ECL:0xd7ad74,KLM:0x8b9fad};
 function shell(name,r,length,color,opacity=.3){const g=new THREE.Group();g.name=name;g.userData.component=name;detector.add(g);groups[name]=g;
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r*scale,r*scale,length*scale,64,1,true,.35,Math.PI*1.55),new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,transparent:true,opacity,roughness:.5,metalness:.25,depthWrite:false}));mesh.rotation.z=Math.PI/2;g.add(mesh);
  for(const x of [-length*scale/2,length*scale/2]){const edge=new THREE.Mesh(new THREE.TorusGeometry(r*scale,Math.min(r*scale*.052,.028),5,64,Math.PI*1.55),new THREE.MeshStandardMaterial({color}));edge.rotation.y=Math.PI/2;edge.rotation.x=.35;edge.position.x=x;g.add(edge);}
  return g;
 }
 for(const r of [.014,.022])shell('PXD',r,.26,colors.PXD,.75);
 for(const r of [.038,.08,.104,.135])shell('SVD',r,.58,colors.SVD,.5);
 shell('CDC',1.13,2.3,colors.CDC,.2);
 // Representative wires make the chamber legible without obscuring its hits.
 for(let i=0;i<36;i++){const a=i*Math.PI*1.55/35+.35;kit.line([[-3.3,3.2*Math.cos(a),3.2*Math.sin(a)],[3.3,3.2*Math.cos(a),3.2*Math.sin(a)]],0x7fa1b5,detector,.19);}
 shell('TOP',1.22,2.5,colors.TOP,.2);shell('ECL',1.5,2.9,colors.ECL,.23);shell('solenoid',1.73,3.2,0x98a8bc,.18);shell('KLM.inner',1.95,3.64,colors.KLM,.08);shell('KLM',2.15,3.8,colors.KLM,.17);
 const arich=new THREE.Group();arich.name='ARICH';arich.userData.component='ARICH';detector.add(arich);groups.ARICH=arich;
 const end=new THREE.Mesh(new THREE.RingGeometry(.35*scale,1.15*scale,40,1,.35,Math.PI*1.55),new THREE.MeshStandardMaterial({color:colors.ARICH,side:THREE.DoubleSide,transparent:true,opacity:.35,depthWrite:false}));end.rotation.y=Math.PI/2;end.position.x=3.8;arich.add(end);
 for(const [name,p]of [['PXD / SVD',[0,.5,.45]],['CDC',[0,2.3,1.5]],['TOP',[1.4,3.5,1]],['ARICH',[4.2,1.5,2]],['ECL',[0,4.2,1.8]],['KLM',[0,6.2,1.5]]])kit.label(name,p,detector,{stages:['detector']});
 // Representative TOP bars and barrel groups. Cut away a common azimuthal sector.
 for(let i=0;i<13;i++){
  const a=.35+Math.PI*1.55*(i+.5)/13;
  const bar=kit.box(0,1.22*scale*Math.cos(a),1.22*scale*Math.sin(a),7.36,.075,.72,0x57aaa8,groups.TOP,{transparent:true,opacity:.23,depthWrite:false});
  bar.rotation.x=a;
 }
 const hits=kit.particles(140,.049,0xe79c1c,beam),inner=kit.particles(14,.013,0xff9d15,beam);
 const incoming=[kit.particles(36,.018,0x2775df,beam),kit.particles(36,.018,0xed725b,beam)];
 const products=[kit.particles(1,.052,0x009d8a,beam),kit.particles(1,.052,0x9b5ac4,beam)];
 const traces=[dynamicLine(kit,0x009d8a,beam),dynamicLine(kit,0x9b5ac4,beam)],fits=[dynamicLine(kit,0x00836e,beam),dynamicLine(kit,0x8641b2,beam)];
 const flash=kit.particles(32,.012,0xf2bf54,beam),signals=kit.particles(48,.066,0xdc8b25,beam);
 // Project the event over translucent detector shells. Keep measured hits
 // visually separate from the fitted tracks, including during a reverse seek.
 const fitDots=products.map((_,i)=>kit.particles(120,.041,i?0x7534ad:0x007766,beam));
 for(const mesh of [...traces,...fits].map(t=>t.line).concat(fitDots,hits,inner,...products,...incoming,flash,signals)){
  Object.assign(mesh.material,{transparent:true,depthTest:false,depthWrite:false});
  mesh.renderOrder=mesh===hits||mesh===inner?17:mesh===signals?18:14;
 }
 const bars=['CDC','TOP','ECL','KLM'];
 return {detector,beam,hits,groups,inner,incoming,fits,update(time){
  const s=detectorState(time);
  kit.setParticles(hits,s.hits.filter(h=>h.radius>.14).map(h=>units(h.measured)));
  kit.setParticles(inner,s.hits.filter(h=>h.radius<.14).map(h=>units(h.measured)));
  incoming.forEach((mesh,j)=>{
   const q=j?'positron':'electron',distance=beamDistance('detector',time);
   kit.setParticles(mesh,time<3?Array.from({length:34},(_,i)=>{
    const z=(i-16.5)/33*.49,p=mainRingPoint(q,sign(q)*(z-distance)/RING_LENGTH);
    return [p[0],.003*Math.sin(i*2.4),p[2]-IP[2]+.019*Math.cos(i*2.4)];
   }):[]);
  });
  traces.forEach((tr,j)=>{
   const track=s.tracks[j];tr.set(track&&time<10?track.points.map(units):[]);
   kit.setParticles(products[j],track&&time<10?[units(track.points.at(-1))]:[]);
  });
  kit.setParticles(flash,s.flash?Array.from({length:30},(_,i)=>{const a=i*2.4,r=(time-3)*.56;return [Math.sin(a)*r,Math.cos(a)*r,Math.sin(i*3.1)*r];}):[]);
  // Electronics are illustrative. Trigger primitives flow to one decision.
  const samples=[];
  if(time>=10&&time<14)for(const key of bars){
   for(const q of [-1,1]){
    const h=s.hits.findLast(h=>h.q===q&&h.detector===key);if(!h)continue;
    const p=units(h.measured),t=(time-10)/4;
    for(let i=0;i<5;i++){const r=Math.max(0,Math.min(1,1.3*t-.045*i));samples.push(p.map((x,j)=>x+( [5.5,4.3,1][j]-x)*r));}
   }
  }
  kit.setParticles(signals,samples);
  fits.forEach((tr,i)=>{const fit=s.measurements[i],f=Math.min(1,(time-19)/2.5);
   const fitted=fit&&f>0?Array.from({length:120},(_,j)=>units(fittedPoint(fit,(j/119*2.25-fit.x0*fit.pT/fit.pX)*f))):[];
   tr.set(fitted);kit.setParticles(fitDots[i],fitted);
  });
  return s;
 }};
}
