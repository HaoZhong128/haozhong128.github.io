import {eventSnapshot,eventData,muonTrack,fittedTrackPoint,TAU} from './bepc-physics.js';
import {BEPC_COLORS as colors} from './bepc-components.js';
const samples=(fn,n=64)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function buildDetector(kit,parent=kit.equipment){
 const {THREE}=kit,group=new THREE.Group();parent.add(group);group.userData.detectorLayers=[];
 const layers=[['MDC',.81,2.58,0x7da6c4],['TOF',.9,2.65,0x2d9c91],['EMC',1.25,2.9,0xd4a355],['SOLENOID',1.5,3.1,0x9181b7],['MUC',1.95,3.5,0x637f98]];
 for(const [name,r,length,color]of layers){
  const layer=new THREE.Group();layer.name=name;group.add(layer);group.userData.detectorLayers.push(layer);
  const cutStart=1.6,cutLength=TAU-2,segments=name==='EMC'?24:12;
  for(let i=0;i<segments;i++){
   const start=cutStart+i*cutLength/segments,arc=cutLength/segments-.012;
   const material=new THREE.MeshStandardMaterial({color,metalness:.25,roughness:.45,side:THREE.DoubleSide,transparent:true,opacity:name==='MDC'?.15:.35,depthWrite:false});material.userData.baseOpacity=material.opacity;
   const barrel=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,32,1,true,start,arc),material);barrel.rotation.z=Math.PI/2;layer.add(barrel);
   if(name!=='SOLENOID')for(const x of [-length/2,length/2]){const cap=new THREE.Mesh(new THREE.RingGeometry(Math.max(.14,r-.12),r,32,1,Math.PI-start-arc,arc),material.clone());cap.rotation.y=Math.PI/2;cap.position.x=x;layer.add(cap);}
  }
  for(const x of [-length/2,0,length/2]){
   const material=new THREE.MeshStandardMaterial({color,metalness:.3,roughness:.4,transparent:true,opacity:.85});material.userData.baseOpacity=.85;
   const rib=new THREE.Mesh(new THREE.TorusGeometry(r,.018,5,64,cutLength),material);rib.rotation.y=Math.PI/2;rib.rotation.z=Math.PI-cutStart-cutLength;rib.position.x=x;layer.add(rib);
  }
 }
 kit.pipe([[-2.6,0,0],[2.6,0,0]],.035,0xabc0cf,group);
 return group;
}
export function buildEventModel(kit,{parent=kit.root,labels=true,incomingPoint=(q,d)=>[q*d,0,0]}={}){
 const {THREE}=kit,detector=buildDetector(kit,parent),beam=new THREE.Group();parent.add(beam);
 const incoming=new THREE.Group(),products=new THREE.Group(),fitted=new THREE.Group();beam.add(incoming,products,fitted);
 const electron=kit.particles(1,.105,colors.electron,incoming),positron=kit.particles(1,.105,colors.positron,incoming);
 for(const q of [-1,1]){const p=incomingPoint(q,2.3),end=incomingPoint(q,1.7);kit.arrow(p,end.map((v,i)=>v-p[i]),.6,q<0?colors.electron:colors.positron,incoming);}
 const flash=kit.particles(1,.15,0xf1b64d,beam);
 const trail=(q,parent)=>{const mesh=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:q<0?colors.muon:colors.antimuon}));parent.add(mesh);return mesh;};
 const lines=[-1,1].map(q=>trail(q,products)),reconstructed=[-1,1].map(q=>trail(q,fitted));
 const hitMesh=kit.particles(18,.042,0xd79c38,beam),particles=[-1,1].map(q=>kit.particles(1,.075,q<0?colors.muon:colors.antimuon,products));
 const currentHits=kit.particles(18,.065,0xffc34e,beam);
 const incomingLabels=[kit.label('e⁻ 电子',[-2.8,.35,0],incoming),kit.label('e⁺ 正电子',[2.8,.35,0],incoming)];
 const outgoingLabels=[kit.label('μ⁻ 缪子',[0,-1,0],products),kit.label('μ⁺ 反缪子',[0,1,0],products)];
 if(labels){kit.label('漂移室 · MDC',[0,.6,.35],detector);kit.label('量能器 · EMC',[0,-1,.6],detector);kit.label('缪子系统 · MUC',[0,-1.9,.6],detector);}
 let key='';
 function setLine(line,points){line.geometry.dispose();const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));line.geometry=new THREE.TubeGeometry(curve,64,.014,6,false);}
 return {detector,beam,incoming,products,fitted,hitMesh,update(pT,field,time){
  const s=eventSnapshot(pT,field,time),data=eventData(pT,field,time),k=pT+':'+field+':'+time.toFixed(3);
  incoming.visible=s.stage===0;products.visible=s.productsVisible;fitted.visible=s.reconstructed;flash.visible=s.collisionVisible;
  kit.setParticles(electron,[incomingPoint(-1,s.incomingDistance)]);kit.setParticles(positron,[incomingPoint(1,s.incomingDistance)]);kit.setParticles(flash,[[0,0,0]]);flash.scale.setScalar(1+.4*Math.sin(time*12));
  incomingLabels.forEach((l,i)=>{const p=incomingPoint(i?1:-1,Math.max(.35,s.incomingDistance));l.position.set(p[0],p[1]+.35,p[2]);});
  if(k!==key){key=k;[-1,1].forEach((q,i)=>{
   setLine(lines[i],samples(t=>muonTrack(q,pT,field,t*s.travel)));
   if(data.fits[i])setLine(reconstructed[i],samples(t=>fittedTrackPoint(data.fits[i],t*1.98*s.fitProgress)));
   const p=muonTrack(q,pT,field,s.travel);kit.setParticles(particles[i],[p]);outgoingLabels[i].position.set(p[0],p[1]+q*.26,p[2]+.1);
  });}
  kit.setParticles(hitMesh,s.hits.map(h=>h.measured));
  const fresh=s.hits.filter(h=>Math.abs(Math.hypot(h.position[1],h.position[2])-Math.hypot(...muonTrack(1,pT,field,s.travel).slice(1)))<.14);
  kit.setParticles(currentHits,fresh.map(h=>h.measured));currentHits.visible=s.productsVisible;
  for(const layer of detector.userData.detectorLayers){const active=s.productsVisible&&fresh.some(h=>h.detector===layer.name)||s.stage===3&&s.hits.some(h=>h.detector===layer.name);layer.traverse(o=>{if(o.material?.emissive){o.material.emissive.setHex(active?0xc48e31:0);o.material.emissiveIntensity=active?.4:0;}});}
  return {...s,data};
 }};
}
