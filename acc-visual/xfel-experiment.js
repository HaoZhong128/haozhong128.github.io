import {EXPERIMENT,EXPERIMENT_AXIS,experimentPoint,opticalPoint,routePoint,sample,clamp,mix,kbSurface,KB_SLOPE} from './xfel-layout.js';
import {experimentState,crystalRotation,sensors,readoutState} from './xfel-physics.js';
import {C,pipe,align,changingLine} from './xfel-components.js';
export function buildExperiment(kit,groups,label){
 const {THREE}=kit,parent=groups.optics,experiment=groups.experiment;
 for(const [id,z,targets]of [['photon1',0,['SPB/SFX','FXE']],['photon2',34,['MID','HED']],['photon3',-34,['SCS','SQS']]]){
  pipe(kit,u=>routePoint(id,u),parent,100,.075);
  for(let i=0;i<targets.length;i++){if(id==='photon1'&&i===0)continue;const end=[446,-.8,z+(i===0?-4:9)];kit.line([[400,0,z],[420,0,end[2]],end],0xc6b998,parent,.45);kit.box(...end,6,1.2,4,0xdce5eb,parent);label(targets[i],targets[i],[end[0],2,end[2]],parent,['overview','separation']);}
 }
 pipe(kit,u=>opticalPoint(410+26*u),parent,100,.075);
 const mirrors=[];for(const [i,x]of [EXPERIMENT.mirror1,EXPERIMENT.mirror2].entries()){
  const p=opticalPoint(x),g=new THREE.Group();g.position.set(...p);parent.add(g);g.userData.component='KB mirror';
  // Parabolic reflective surfaces. Parallel rays turn at their actual surface intersection.
  const vertices=[],indices=[];for(let j=0;j<=48;j++){const xx=x-2.7+j*5.4/48,curve=kbSurface(i,xx);for(const side of [-1,1])vertices.push(xx-p[0],i===0?curve-p[1]:opticalPoint(xx)[1]-p[1]+side*.65,i===0?side*.65:curve-p[2]);if(j<48){const a=j*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}}
  const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0x6aabc9,side:THREE.DoubleSide,metalness:.7,roughness:.18}));g.add(m);
  kit.box(0,-1.3,0,4,.25,1.6,0xc3d1dc,g);mirrors.push(m);label(i===0?'KB1 · vertical focus':'KB2 · horizontal focus',i===0?'KB1 · 竖直聚焦':'KB2 · 水平聚焦',p.map((v,j)=>v+(j===1?1.6:0)),parent,['optics']);
 }
 // Four-jaw entrance aperture, with a genuine open beam corridor.
 const aperture=opticalPoint(406);for(const side of [-1,1]){kit.box(aperture[0],side*.58,0,.32,.38,1.6,0x748d9f,parent);kit.box(aperture[0],0,side*.58,.32,.78,.38,0x748d9f,parent);}
 const g=align(kit,experiment,experimentPoint(0),EXPERIMENT_AXIS);g.userData.component='SPB/SFX upstream experiment';
 // Align helper rotates local x onto the axis; use its exact transform for all local objects.
 // The small additional roll aligns the local y with the explicit detector coordinate basis.
 const ey=new THREE.Vector3(-KB_SLOPE,1,0).normalize(),ez=new THREE.Vector3(...EXPERIMENT_AXIS).cross(ey);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...EXPERIMENT_AXIS),ey,ez));
 kit.box(0,-2.7,0,5,.3,4,0xc4d2df,g);kit.cylinder(0,2.1,0,.2,2.4,0x9cafbe,g);kit.cylinder(0,-2,0,.55,1.1,0x899eaf,g);
 const jet=kit.line([[0,.9,0],[0,-1.4,0]],0x56b7bf,g,.85);jet.userData.component='liquid jet';
 const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.2),new THREE.MeshStandardMaterial({color:0x35a5b0,metalness:.1,roughness:.22}));g.add(crystal);
 const panelMaterial=new THREE.MeshStandardMaterial({color:0x18344f,roughness:.8}),panels=[];
 // The beam passes through the same central opening that the mask rejects.
 for(const tile of sensors){
  const panel=new THREE.Mesh(new THREE.BoxGeometry(.16,tile.height,tile.width),panelMaterial.clone());
  panel.position.set(9,tile.y,tile.z);panel.name='AGIPD-module-'+tile.id;
  panel.userData.sensor=tile;g.add(panel);panels.push(panel);
  for(let j=1;j<8;j++){
   const y=tile.y+(j/8-.5)*tile.height;
   kit.line([[8.90,y,tile.z-tile.width/2],[8.90,y,tile.z+tile.width/2]],0x567895,g,.42);
  }
 }
 for(const z of [-3.3,3.3])kit.box(9,-.1,z,.7,6.7,.3,0x8197aa,g);for(const y of [-3.3,3.3])kit.box(9,y,0,.7,.3,6.9,0x8197aa,g);
 // Unscattered transmitted beam passes through the detector opening.
 kit.cylinder(12,0,0,.22,1.0,0x6d8496,g,'x');
 label('SPB/SFX · sample jet','SPB/SFX · 样品射流',[0,3.7,0],g,['overview','sample','records']);label('AGIPD · pulse-resolved pixels','AGIPD · 逐脉冲像素记录',[9,4.2,0],g,['sample','records']);
 const photons=kit.particles(300,.055,C.photon,kit.beam),hits=kit.particles(180,.075,0xf6c65b,kit.beam),rays=Array.from({length:13},()=>changingLine(kit,C.photon,kit.beam,160,.43)),scatterLines=Array.from({length:16},()=>changingLine(kit,C.photon,kit.beam,2,.35));
 return {photons,hits,panels,mirrors,crystal,update(stage,t){let pp=[],hp=[];rays.forEach(l=>l.set([]));scatterLines.forEach(l=>l.set([]));crystal.visible=stage==='sample'&&t<14.1;jet.visible=stage==='sample';
  for(const m of panels)m.material.emissive.setHex(0);
  if(stage==='records'){
   const state=readoutState(t);
   hp=state.spots.map(h=>experimentPoint(8.88,h.y,h.z));
   if(state.focus){
    panels[state.focus.pixel.module].material.emissive.setHex(0x125171);
    const p=experimentPoint(8.88,state.focus.y,state.focus.z);
    scatterLines[0].set([experimentPoint(0),p]);
    scatterLines[1].set([experimentPoint(0),experimentPoint(9)]);
   }
  }
  if(stage==='optics'){
   const front=400+39*clamp(t/18);for(let i=0;i<13;i++){const a=i*Math.PI*2/13,y=.3*Math.sin(a),z=.3*Math.cos(a);rays[i].set(sample(f=>opticalPoint(mix(400,Math.min(front,436),f),y,z),110));if(front<=436)pp.push(opticalPoint(front,y,z));}
  }
  if(stage==='sample'){
   const state=experimentState(t);if(state.incident)pp.push(...Array.from({length:16},(_,i)=>opticalPoint(state.incident[0]-i*.035)));
   for(let frame=0;frame<3;frame++){
    const travel=(t-2-5*frame)/1.4;
    if(travel>=0&&travel<=11.5/9)for(let j=0;j<9;j++)pp.push(experimentPoint(Math.max(0,travel*9-j*.052)));
   }
   pp.push(...state.rays);
   // A new crystal moves down the jet between flashes; each frame has its own orientation.
   const cycle=t%5;crystal.position.y=cycle<2?Math.max(0,(1.5-cycle)*.65):-(cycle-2)*.8;const rotation=crystalRotation(Math.min(2,Math.floor(t/5)));crystal.rotation.set(0,rotation.beta,rotation.alpha,'YXZ');
   const latest=Math.max(-1,...state.hits.map(h=>h.frame));hp=state.hits.filter(h=>h.frame===latest).map(h=>experimentPoint(8.88,h.y,h.z));
   if(state.rays.length)state.rays.slice(0,16).forEach((p,i)=>scatterLines[i].set([experimentPoint(0),p]));
  }
  kit.setParticles(photons,pp);kit.setParticles(hits,hp);
 }};
}
