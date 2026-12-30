import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import {storage,booster,linac as linacLayout,transports,beamAngles,beamline,focusPoints,deviceColors,storageTrackPoint,circulation} from './layout.js';
import {lessonViews,pathIsActive,sampleInclusions} from './learning.js';
import {buildCutaway,buildLattice} from './mechanism-models.js';
import {travelingField,braggAngle} from './mechanism-state.js';
import {labResult} from './physics.js';
import {axisHeight,transferCurves,transferNames,overviewBoosterFrame} from './beam-routes.js';
import {buildInjection} from './journey-models.js';
import {buildInjector} from './injector-models.js';
import {registerParts,explodeParts,fitBox} from './parts.js';
import {buildHepsLattice} from './heps-lattice.js';
import {buildBoosterLesson} from './booster-models.js';
import {buildStorageLesson} from './storage-models.js';
import {buildBeamlineLesson} from './beamline-models.js';
import {buildTour} from './tour-models.js';
import {tourFrame} from './tour.js';
import {buildFacilityInserts} from './facility-inserts.js';
import {facilityCamera} from './tour-world.js';
import {installedSector} from './heps-config.js';
import {overviewSurfaces,contactFloor,overviewPresentationFrame} from './presentation-surfaces.js';
import {createModelCleanup,disposeModelObjects} from './principle-model-lifecycle.js';
import {bindModelNavigation} from './principle-model-navigation.js';
import {navigateFacilityView} from './facility-navigation.js';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const TAU=Math.PI*2;
// Appearance only: keep the shared teaching models and their animated geometry
// intact while making legacy dark-theme materials legible on the light stage.
const lightBases=new Set([0x203745,0x243c49,0x273d48,0x284451,0x1c3544,0x203b49,0x233e4b,0x233d49,0x233f4b,0x263e4b,0x233e4e]);
const coolSilver=new THREE.Color(0xb7cada);
function applyLightPalette(root){
 root.traverse(object=>{
  for(const material of object.material?(Array.isArray(object.material)?object.material:[object.material]):[]){
   if(!material.color||material.userData.lightPaletteApplied)continue;
   material.userData.lightPaletteApplied=true;material.userData.lightPaletteSource=material.color.getHex();
   const hex=material.color.getHex(),r=hex>>16,g=hex>>8&255,b=hex&255;
   if(material.isMeshStandardMaterial){
    if(lightBases.has(hex))material.color.setHex(0xe0e9f2);
    else if(g>r&&b>r)material.color.lerp(coolSilver,.45);
   }else if(material.isMeshBasicMaterial||material.isLineBasicMaterial){
    if(hex===0xffffff&&object.isInstancedMesh)material.color.setHex(object.name==='undulator-forward-field'?0xb87816:0x008e96);
    else if(g>r&&g>=b*.94)material.color.setHex(0x008e96);
    else if(r>g*1.25&&r>b*1.25&&Math.abs(g-b)<50)material.color.setHex(0xc45159);
    else if(r>g&&g>b*1.12)material.color.setHex(0xb87816);
    else if(b>g&&r>g)material.color.setHex(0x8350bc);
    else if(b>r&&b>g)material.color.setHex(0x527fa8);
   }
  }
 });
}
export class AcceleratorScene {
 constructor(host,labelHost,onSelect,onHover=()=>{},onLessonStep=()=>{}){
  this.cleanup=createModelCleanup();this.disposed=false;
  try{
  this.onLessonStep=onLessonStep;
  this.cutaway=true;this.storageDetail='ring';this.photonEnergy=12;this.labPhase=0;this.quality='fine';this.frameDummy=new THREE.Object3D();
  this.host=host;this.labelHost=labelHost;this.onSelect=onSelect;this.onHover=onHover;this.route='overview';this.layers={beam:true,labels:true,building:false,equipment:true};this.labMode='magnet';this.labValue=1;this.scanAngle=0;this.reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  this.cleanup.add(()=>this.renderer.forceContextLoss());this.cleanup.add(()=>this.renderer.dispose());this.cleanup.add(()=>this.renderer.domElement.remove());
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));this.renderer.setClearColor(0xf5f8fc,0);this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.05;
  const canvas=this.renderer.domElement;host.appendChild(canvas);canvas.setAttribute('aria-label','三维装置模型，可用鼠标或键盘调整视角');canvas.setAttribute('role','img');canvas.setAttribute('aria-describedby','facility-model-instructions');canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Home');canvas.tabIndex=0;
  this.scene=new THREE.Scene();this.scene.fog=new THREE.FogExp2(0xf5f8fc,.0013);
  this.cleanup.add(()=>disposeModelObjects(this.scene,{geometries:[this.particleGeometry],materials:[...Object.values(this.materials??{}),...(this.highlightMaterials??[]),...(this.highlightedMeshes??[]).map(([,material])=>material)]}));
  this.cleanup.add(()=>this.labelHost.replaceChildren());
  this.camera=new THREE.PerspectiveCamera(36,1,.5,1500);
  this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.enableDamping=true;this.controls.dampingFactor=.07;this.controls.minPolarAngle=.1;this.controls.maxPolarAngle=Math.PI*.48;this.controls.minDistance=12;this.controls.maxDistance=1800;this.controls.enablePan=true;this.controls.addEventListener('change',()=>{this.needsRender=true});this.controls.addEventListener('start',()=>{this.goalPosition=null;if(this.route==='tour')this.setTourCamera(false)});
  this.cleanup.add(()=>this.controls.dispose());
  this.ambientLight=new THREE.HemisphereLight(0xffffff,0xb5c6d8,2.3);this.scene.add(this.ambientLight);const sun=new THREE.DirectionalLight(0xffffff,2.5);sun.position.set(-70,180,90);this.scene.add(sun);const fill=new THREE.DirectionalLight(0xd6e6ff,1.3);fill.position.set(150,60,-120);this.scene.add(fill);this.keyLight=sun;this.fillLight=fill;
  this.floor=new THREE.GridHelper(650,65,0xccd9e7,0xd7e2ee);this.floor.material.transparent=true;this.floor.material.opacity=.3;this.floor.position.y=-2;this.scene.add(this.floor);
  this.materials={};this.labels=[];this.particles=[];this.dynamic=[];this.raycaster=new THREE.Raycaster();this.pointer=new THREE.Vector2();
  let start,dragged=false,lastHoverAt=0;
  const abort=new AbortController();this.cleanup.add(()=>abort.abort());const signal=abort.signal;
  bindModelNavigation(canvas,{adjust:action=>navigateFacilityView(this,action),reset:()=>navigateFacilityView(this,'reset'),signal});
  host.addEventListener('pointerdown',e=>{start=e.button===0?[e.clientX,e.clientY]:null;dragged=false},{signal});
  host.addEventListener('pointermove',e=>{if(start&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>5){dragged=true;this.returnView=null}if(e.buttons||performance.now()-lastHoverAt<60)return;lastHoverAt=performance.now();this.hoverDevice(this.pickDevice(e))},{signal});
  host.addEventListener('pointerup',e=>{const clicked=start&&!dragged&&e.button===0&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)<=5;start=null;if(clicked){const id=this.pickDevice(e);if(id)this.onSelect(id);else{const part=this.pickPart(e);if(part)this.onPartSelect?.(part)}}},{signal});
  host.addEventListener('pointercancel',()=>{start=null},{signal});host.addEventListener('pointerleave',()=>{start=null;this.hoverDevice(null)},{signal});
  host.addEventListener('wheel',()=>{this.returnView=null},{passive:true,signal});
  this.resizeObserver=new ResizeObserver(()=>{if(!this.disposed)this.resize();});this.cleanup.add(()=>this.resizeObserver.disconnect());this.resizeObserver.observe(host);
  this.setRoute('overview');
  }catch(error){this.dispose();throw error;}
 }
 dispose(){if(this.disposed)return;this.disposed=true;const errors=this.cleanup?.dispose()??[];if(errors.length)console.warn('Facility cleanup incomplete',errors);}
 material(color,metal=.35,rough=.55,extra={}){const key=color+':'+metal+':'+rough+':'+JSON.stringify(extra);return this.materials[key]??=new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough,...extra});}
 mesh(geometry,material,parent=this.root){const m=new THREE.Mesh(geometry,material);parent.add(m);return m;}
 box(x,y,z,w,h,d,color,parent=this.root,extra={}){const m=this.mesh(new THREE.BoxGeometry(w,h,d),this.material(color,.45,.5,extra),parent);m.position.set(x,y,z);return m;}
 cylinder(x,y,z,r,len,color,parent=this.root,axis='y'){const m=this.mesh(new THREE.CylinderGeometry(r,r,len,20),this.material(color,.65,.38),parent);m.position.set(x,y,z);if(axis==='x')m.rotation.z=Math.PI/2;if(axis==='z')m.rotation.x=Math.PI/2;return m;}
 line(points,color,parent=this.root,width=1){const g=new THREE.BufferGeometry().setFromPoints(points);const m=new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:true,opacity:.75,linewidth:width}));parent.add(m);return m;}
 tube(points,r,color,parent=this.root,closed=false){const curve=points instanceof THREE.Curve?points:new THREE.CatmullRomCurve3(points,closed);const geometry=new THREE.TubeGeometry(curve,Math.max(30,points.length||90),r,6,closed);return this.mesh(geometry,this.material(color,.65,.36),parent);}
 pipe(a,b,r,color,parent=this.root){const dir=b.clone().sub(a);const m=this.mesh(new THREE.CylinderGeometry(r,r,dir.length(),10),this.material(color,.5,.4),parent);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return m;}
 annulus(cx,cz,r,width,color,parent=this.root,height=1){const shape=new THREE.Shape();shape.absarc(0,0,r+width/2,0,TAU,false);const hole=new THREE.Path();hole.absarc(0,0,r-width/2,0,TAU,true);shape.holes.push(hole);const m=this.mesh(new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:96}),this.material(color,.25,.7),parent);m.rotation.x=-Math.PI/2;m.position.set(cx,0,cz);return m;}
 torus(cx,y,cz,r,t,color,parent=this.root){const m=this.mesh(new THREE.TorusGeometry(r,t,8,160),this.material(color,.65,.35),parent);m.rotation.x=Math.PI/2;m.position.set(cx,y,cz);return m;}
 label(text,point,device,index,lessonStep){const el=document.createElement('button');el.className='model-label'+(device||lessonStep!==undefined?'':' passive');el.innerHTML=(index?`<span class="label-number">${index}</span>`:'')+text;if(device){el.dataset.device=device;el.setAttribute('aria-label',`探索${text}`);el.addEventListener('click',()=>this.onSelect(device));el.addEventListener('pointerenter',()=>this.hoverDevice(device));el.addEventListener('pointerleave',()=>this.hoverDevice(null));el.addEventListener('focus',()=>this.hoverDevice(device));el.addEventListener('blur',()=>this.hoverDevice(null));}else if(lessonStep!==undefined){el.setAttribute('aria-label',`演示${text}`);el.addEventListener('click',()=>this.onLessonStep(lessonStep));}else{el.tabIndex=-1;el.setAttribute('aria-hidden','true')}if(device==='beamlines'||device==='endstations')el.style.setProperty('--accent',device==='beamlines'?'#b87816':'#c45159');this.labelHost.appendChild(el);this.labels.push({el,point,device,lessonStep});}
 path(fn,color=0x86e6e0,count=16,size=.6,speed=.06,parent=this.beams){count=Math.max(1,Math.round(count));const pts=Array.from({length:180},(_,i)=>fn(i/179));const line=this.line(pts,color,parent);line.material.opacity=.7;this.particleGeometry??=new THREE.SphereGeometry(1,6,5);const mesh=new THREE.InstancedMesh(this.particleGeometry,new THREE.MeshBasicMaterial({color}),count);parent.add(mesh);this.particles.push({mesh,fn,count,size,speed,line});return line;}
 ring(cx,cz,r,n,device,color=0x8bafbf,parent=this.root,beamY=8){
  const g=new THREE.Group();parent.add(g);g.userData.device=device;
  const lane=device==='booster'?5:9;
  this.annulus(cx,cz,r,lane,0x203745,g,1.2);this.torus(cx,1.4,cz,r+lane/2,.23,0x75909c,g);this.torus(cx,1.4,cz,r-lane/2,.2,0x567784,g);
  if(device==='storage'){
   let segment=[];const flush=()=>{if(segment.length>1)this.tube(segment,.18,0xb4d0d4,g);segment=[];};
   for(let i=0;i<=1440;i++){const a=i/1440*TAU;if(installedSector(a))flush();else segment.push(V(...storageTrackPoint(a)));}flush();
  }else this.torus(cx,4.8,cz,r,.55,0xb4d0d4,g);
  const blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(3.5,3.3,2.1),this.material(color,.65,.35),n*3);
  const supports=new THREE.InstancedMesh(new THREE.BoxGeometry(3.8,1.2,5.2),this.material(0x536d79,.45,.55),n);
  const coils=new THREE.InstancedMesh(new THREE.BoxGeometry(4,1,2.4),this.material(0xc09b70,.65,.35),n*2);
  const dummy=new THREE.Object3D();let j=0,k=0;
  for(let i=0;i<n;i++){let a=i/n*TAU;dummy.position.set(cx+Math.cos(a)*r,2.3,cz+Math.sin(a)*r);dummy.rotation.set(0,-a,0);dummy.scale.setScalar(device==='storage'&&installedSector(a,2)?0:1);dummy.updateMatrix();supports.setMatrixAt(i,dummy.matrix);
   for(let b=-1;b<=1;b++){const t=a+b*(TAU/n)*.24,omit=device==='storage'&&installedSector(t,2);dummy.position.set(cx+Math.cos(t)*r,4.2,cz+Math.sin(t)*r);dummy.rotation.set(0,-t,0);dummy.scale.set(b===0?1:1.15,1,b===0?1.3:1);if(omit)dummy.scale.setScalar(0);dummy.updateMatrix();blocks.setMatrixAt(j++,dummy.matrix);if(b!==0){dummy.position.y=5.6;dummy.scale.setScalar(omit?0:1);dummy.updateMatrix();coils.setMatrixAt(k++,dummy.matrix)}}dummy.scale.set(1,1,1);
  }
  for(const m of [blocks,supports,coils]){m.userData.device=device;g.add(m)}
  this.path(t=>device==='storage'?V(...storageTrackPoint(circulation*t*TAU)).setY(beamY):V(cx+Math.cos(circulation*t*TAU)*r,beamY,cz+Math.sin(circulation*t*TAU)*r),0x76f4e3,device==='booster'?1:n/3,.62,.045);
  Object.assign(this.particles.at(-1),{kind:'ring',device});
  const shell=this.annulus(cx,cz,r,15,0x688491,this.buildings,10);shell.material=this.material(0x5f8696,.2,.5,{transparent:true,opacity:.16,depthWrite:false});shell.userData.device=device;
  for(let i=0;i<16;i++){const a=i/16*TAU;this.box(cx+Math.cos(a)*(r+7),5,cz+Math.sin(a)*(r+7),.45,10,.45,0x7ba0b1,this.buildings)}
  return g;
 }
 linac(start,end,scale=1,parent=this.root){const g=new THREE.Group();parent.add(g);const length=end-start;this.box((start+end)/2,0,0,length+7,1,12*scale,0x243c49,g);this.pipe(V(start,5*scale,0),V(end,5*scale,0),.5*scale,0xb8d1d1,g);
  const sections=start===-24&&end===68?8:parent===this.equipment?9:Math.round(length/(8*scale));
  const pitch=length/sections;
  for(let i=0;i<sections;i++){const x=start+pitch*(i+.5);this.cylinder(x,5*scale,0,1.5*scale,pitch*.78,0xb58c5b,g,'x');for(let d=-2;d<=2;d++)this.cylinder(x+d*pitch*.145,5*scale,0,1.75*scale,.2*scale,0xd0ac75,g,'x');this.box(x,2*scale,0,1.6*scale,4*scale,3*scale,0x718895,g);this.box(x,2.7*scale,-4*scale,3*scale,4*scale,2*scale,0x466475,g);this.pipe(V(x,6*scale,0),V(x,6*scale,-4*scale),.35*scale,0xa8bdc5,g)}
  this.cylinder(start,5*scale,0,2.8*scale,4*scale,0x89a9b7,g,'x');this.cylinder(start-3*scale,5*scale,0,1.5*scale,2*scale,0x8ddece,g,'x');g.traverse(m=>{if(m.isMesh)m.userData.device='linac'});return g;
 }
 overview(injection=false){
  const {x:cx,z:cz,r}=storage;
  this.ring(cx,cz,r,48,'storage',0x8bafbf,this.equipment,axisHeight);
  this.ring(booster.x,booster.z,booster.r,20,'booster',0x7d9fbc,this.equipment,axisHeight);
  this.particles.at(-1).sequence='ring';
  // The injector is inside the storage ring, as in HEPS's public layout.
  const [sx,sz]=linacLayout.start,[ex,ez]=linacLayout.end,length=Math.hypot(ex-sx,ez-sz);
  const accelerator=this.linac(0,length,.43,this.equipment);
  accelerator.userData.device='linac';
  accelerator.rotation.y=-Math.atan2(ez-sz,ex-sx);accelerator.position.set(sx,4.8-5*.43,sz);
  this.path(t=>V(sx+(ex-sx)*t,axisHeight,sz+(ez-sz)*t),0x8ee4dd,4,.6,.12);
  Object.assign(this.particles.at(-1),{kind:'linac',device:'linac'});
  for(const [i,transfer] of transports.entries()){
   const curve=transferCurves[i];
   const conduit=this.tube(curve,.4,0xb0c4cf,this.equipment);conduit.userData.device='booster';
   this.path(t=>curve.getPoint(t),transfer.from==='storage'?0xa9b2ed:0x8ee4dd,1,.5,.12);
   Object.assign(this.particles.at(-1),{kind:'transfer',from:transfer.from,to:transfer.to});
   this.particles.at(-1).sequence=i===0?'in':i===1?'out':'recovery';
   if(injection)conduit.userData.transferName=transferNames[i];
  }
  // Cable trays and repeated supports use instancing to keep the full model light.
  const legs=new THREE.InstancedMesh(new THREE.BoxGeometry(.65,2.3,1.5),this.material(0x597581),96),dummy=new THREE.Object3D();
  for(let i=0;i<96;i++){const a=Math.floor(i/2)/48*TAU,rr=r+(i%2?3.3:-3.3);dummy.position.set(cx+Math.cos(a)*rr,1.3,cz+Math.sin(a)*rr);dummy.rotation.y=-a;dummy.updateMatrix();legs.setMatrixAt(i,dummy.matrix)}
  legs.userData.device='storage';this.equipment.add(legs);
  const tray=this.torus(cx,2.1,cz,r-4.6,.35,0x536e7b,this.equipment);tray.userData.device='storage';
  if(!injection)beamAngles.forEach((a,i)=>{
   const data=beamline(i),start=V(...[data.start[0],axisHeight,data.start[1]]),dir=V(data.direction[0],0,data.direction[1]),end=V(data.end[0],axisHeight,data.end[1]);
   const optics=new THREE.Group();optics.userData.device='beamlines';optics.userData.beamlineIndex=i;this.equipment.add(optics);
   this.pipe(start.clone().setY(4.8),end.clone().setY(4.8),.4,0xc7b280,optics);
   const middle=start.clone().lerp(end,.5),angle=-Math.atan2(dir.z,dir.x);
   const platform=this.box(middle.x,.1,middle.z,data.length+4,.8,5,0x273d48,optics);platform.rotation.y=angle;
   for(const t of [.27,.55,.73]){const p=start.clone().lerp(end,t);this.cylinder(p.x,4.8,p.z,1.3,3,0x92aeb9,optics);this.box(p.x,2,p.z,2.8,3,3,0x526c79,optics);}
   const cabin=start.clone().lerp(end,.55),hut=this.box(cabin.x,5,cabin.z,13,10,9,0x7e9ca9,this.buildings,{transparent:true,opacity:.28,depthWrite:false});hut.rotation.y=angle;hut.userData.device='beamlines';
   const endGroup=new THREE.Group();endGroup.userData.device='endstations';endGroup.userData.beamlineIndex=i;this.equipment.add(endGroup);
   const base=this.box(end.x,.6,end.z,10,1.2,10,0x455e6a,endGroup);base.rotation.y=angle;
   this.cylinder(end.x,2.8,end.z,2.6,3.2,0x8ca5af,endGroup);this.cylinder(end.x,5,end.z,1.1,1.3,0xdac28a,endGroup);
   const screen=end.clone().addScaledVector(dir,3.4),detector=this.box(screen.x,5,screen.z,.9,6,6,0x83aab1,endGroup);detector.rotation.y=angle;
   const window=this.box(screen.x-dir.x*.5,5,screen.z-dir.z*.5,.1,4.8,4.8,0x173a46,endGroup);window.rotation.y=angle;
   const room=this.box(end.x,6.2,end.z,13,12,13,0x7394a4,this.buildings,{transparent:true,opacity:.22,depthWrite:false});room.rotation.y=angle;room.userData.device='endstations';
   this.path(t=>start.clone().lerp(end,t),0xf0c57d,4,.5,.09);Object.assign(this.particles.at(-1),{kind:'photon',device:'beamlines'});
  });
  for(const p of this.particles){p.mesh.material.depthTest=false;p.mesh.renderOrder=3;p.line.material.depthTest=false;p.line.renderOrder=2;}
  if(injection){this.label('增强器 · 合并新旧束流',V(booster.x,21,booster.z-16));this.label('储存环',V(60,15,-20));this.defaultTarget=V(8,0,0);this.defaultPosition=V(60,190,145);return;}
  this.label('直线加速器',V(focusPoints.linac[0],14,focusPoints.linac[2]),'linac','01');
  this.label('增强器',V(booster.x,12,booster.z),'booster','02');
  this.label('储存环',V(40,12,-29),'storage','03');
  const light=beamline(6);this.label('光束线',V(light.start[0]+light.direction[0]*light.length*.47,15,light.start[1]+light.direction[1]*light.length*.47),'beamlines','04');
  this.label('用户装置',new THREE.Vector3(...focusPoints.endstations).setY(18),'endstations','05');
  this.facilityInserts=buildFacilityInserts(this);
  this.defaultTarget=V(8,0,0);this.defaultPosition=V(127,193,240);
 }
 buildLinac(){
  const g=this.linac(-24,68,1.5);g.position.y=.8;g.userData.lessonStep=2;
  for(const m of g.children)if(m.isMesh)m.userData.lessonStep=2;
  this.injector=buildInjector(this);
  this.path(t=>V(-24+t*92,8.3,0),0x99eee0,6,.85,.08);this.particles.at(-1).steps=[2];
  this.linacShells=g.children.filter(m=>m.userData.lessonStep===2);buildCutaway(this);
  this.accelerationGroup=new THREE.Group();this.accelerationGroup.userData.lessonStep=2;this.root.add(this.accelerationGroup);this.accelerationGroup.add(g,this.cutawayGroup);
  for(let x=-16;x<65;x+=8){const a=new THREE.ArrowHelper(V(-1,0,0),V(x,10,1),5,0xaab5ed,1.3,.7);a.userData.lessonStep=2;this.root.add(a);this.rfArrows.push(a)}
  this.label('行波加速结构',V(21,20,0),null,'03',2);
  this.defaultTarget=V(-18,4,0);this.defaultPosition=V(25,95,230);
 }
 buildBooster(){
  this.boosterLesson=buildBoosterLesson(this);
 }
 buildStorage(){
  if(this.storageDetail==='injection'){this.overview(true);this.injection=buildInjection(this);return;}
  if(this.storageDetail==='heps'){buildHepsLattice(this);return;}
  if(this.storageDetail==='lattice'){buildLattice(this);return;}
  this.storageLesson=buildStorageLesson(this);
 }
 undulator(group,len=50){this.box(0,-4,0,len+8,2,12,0x567782,group);for(let i=0;i<14;i++){const x=-len/2+i*len/14;this.box(x,3,0,len/17,3,6,i%2?0x759faa:0xbda281,group);this.box(x,-1,0,len/17,3,6,i%2?0xbda281:0x759faa,group)}this.pipe(V(-len/2,1,0),V(len/2,1,0),.3,0xbae3df,group);}
 buildBeamline(){this.beamlineLesson=buildBeamlineLesson(this);}
 buildEndstation(){
  this.box(0,0,0,116,2,58,0x284451);for(let x=-45;x<=45;x+=15)for(let z=-18;z<=18;z+=12)this.cylinder(x,1.2,z,.4,.3,0x96aab3);
  this.cylinder(-9,5,0,13,8,0x587884);this.cylinder(-9,10,0,10,2,0xb5c9ca);this.cylinder(-9,13,0,5,4,0x638e95);
  const sample=new THREE.Group();sample.position.set(-9,22,0);this.root.add(sample);this.sample=sample;
  this.mesh(new THREE.CylinderGeometry(5,5,14,32),this.material(0xc7b37d,.1,.35,{transparent:true,opacity:.38,depthWrite:false}),sample);
  sample.userData.lessonStep=0;for(const p of sampleInclusions){const m=this.mesh(new THREE.SphereGeometry(p.r,14,12),this.material(p.color,.15,.3),sample);m.position.set(p.x,p.y,p.z)}
  this.pipe(V(-58,22,0),V(-19,22,0),1.5,0x819ca8);this.box(-25,14,0,4,16,6,0x3c596a);this.box(34,18,0,3,34,33,0x8da8b5);this.box(32.3,22,0,.35,22,24,0x164557);for(let i=0;i<9;i++){this.line([V(32,12+i*2.4,-12),V(32,12+i*2.4,12)],0x5290a2);this.line([V(32,12,-12+i*3),V(32,32,-12+i*3)],0x5290a2)}this.box(35,3,0,17,6,25,0x536f7c);
  this.path(t=>V(-60+t*92,22,0),0xf2cc83,16,.65,.1);
  const fan=new THREE.BufferGeometry().setFromPoints([V(-8,22,0),V(32,12,-12),V(32,32,-12),V(-8,22,0),V(32,32,12),V(32,12,12)]);fan.computeVertexNormals();this.mesh(fan,new THREE.MeshBasicMaterial({color:0xe8b46d,side:THREE.DoubleSide,transparent:true,opacity:.07,depthWrite:false}),this.beams);
  for(const m of this.root.children)if(m.isMesh&&m.position.x>25)m.userData.lessonSteps=[1,2];
  this.label('入射 X 射线',V(-46,35,0));this.label('样品与旋转台',V(-9,38,0),null,'01',0);this.label('二维探测器',V(35,43,0),null,'02',1);this.defaultTarget=V(-2,13,0);this.defaultPosition=V(-85,80,140);
 }
 buildLab(){
  if(this.labMode==='undulator'){const group=new THREE.Group();group.position.y=10;this.root.add(group);this.undulator(group,95);this.path(t=>V(-55+t*110,11,Math.sin(t*TAU*7)*this.labValue*1.4),0x94e8e0,22,.75,.045);this.path(t=>V(45+t*55,11,0),0xf6c878,6,.65,.08);this.label('周期性交替的磁场',V(0,25,0));this.label('同步辐射光',V(88,21,0));this.defaultTarget=V(12,5,0);this.defaultPosition=V(95,95,175);return}
  if(this.labMode==='rf'){this.linac(-50,50,1.3);this.path(t=>V(-60+t*120,10,0),0x92eee0,12,.8,.05);this.rfArrows=[];for(let i=0;i<10;i++){const x=-48+i*10;const arrow=new THREE.ArrowHelper(V(-1,0,0),V(x,15,8),2+this.labValue*4,0xaab5ed,1.7,1);this.root.add(arrow);this.rfArrows.push(arrow)}this.label('入腔时刻的电场 E',V(0,26,0));this.label('电子沿管道向前',V(55,18,0));this.defaultTarget=V(0,5,0);this.defaultPosition=V(80,95,165);this.setLabValue(this.labValue,this.labPhase??0);return}
  this.box(0,-1,0,146,1,85,0x1c3544);this.box(0,3,0,54,6,34,0x466b7d);this.box(0,24,0,54,5,34,0x739ba8);this.box(0,13,-18,54,20,4,0x456478);
  for(let x=-18;x<=18;x+=9)for(let z=-12;z<=12;z+=8){this.line([V(x,7,z),V(x,18,z)],0x648c98);this.line([V(x-1.2,10,z),V(x,8,z),V(x+1.2,10,z)],0x91c0c6)}
  this.path(t=>{const x=-65+t*130;return V(x,12,x>0?this.labValue*x*x*.008:0)},0x93ede1,18,.8,.07);
  this.label('N',V(0,31,0));this.label('S',V(0,-1,28));this.label('电子束',V(-53,24,0));this.defaultTarget=V(5,6,5);this.defaultPosition=V(90,74,153);
 }
 deviceForObject(object){let device=null;for(let o=object;o;o=o.parent){if(!o.visible)return null;if(!device&&o.userData.device)device=o.userData.device;}return device;}
 pickDevice(event){
  if(this.route!=='overview')return null;
  const rect=this.host.getBoundingClientRect();this.pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
  this.raycaster.setFromCamera(this.pointer,this.camera);
  for(const hit of this.raycaster.intersectObjects(this.root.children,true)){const id=this.deviceForObject(hit.object);if(id)return id}return null;
 }
 pickPart(event){
  if(!this.parts?.length||this.layers.equipment===false)return null;
  const rect=this.host.getBoundingClientRect();this.pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);this.raycaster.setFromCamera(this.pointer,this.camera);
  for(const hit of this.raycaster.intersectObjects(this.equipment.children,true)){
   let id=null,visible=true;for(let o=hit.object;o;o=o.parent){if(!o.visible)visible=false;if(!id&&o.userData.part)id=o.userData.part;}if(visible&&id)return id;
  }return null;
 }
 selectPart(id){
  const part=this.parts?.find(p=>p.id===id);if(!part)return;
  this.highlightDevice(null);this.selectedPart=id;this.partOutline?.removeFromParent();this.partOutline?.geometry.dispose();this.partOutline?.material.dispose();
  const box=new THREE.Box3().setFromObject(part.group),outline=new THREE.Box3Helper(box,0x008e96);outline.material.depthTest=false;outline.renderOrder=8;outline.userData.noLessonGlow=true;this.root.add(outline);this.partOutline=outline;
  const view=fitBox(this.camera,box,V(1,.7,1.8),this.camera.aspect,1.45);this.moveCamera(view.position,view.target);this.needsRender=true;
 }
 clearPart(){this.selectedPart=null;if(this.partOutline){this.partOutline.removeFromParent();this.partOutline.geometry.dispose();this.partOutline.material.dispose();this.partOutline=null;}this.resetView();}
 setExploded(enabled){this.exploded=!!enabled;explodeParts(this.parts??[],this.exploded);for(const l of this.labels){const p=this.parts?.find(p=>p.id===l.partId);if(p&&l.assemblyPoint)l.point.copy(l.assemblyPoint).add(p.group.position.clone().sub(p.origin));}this.clearPart();this.needsRender=true;}
 fitModel(immediate=false){
  const box=new THREE.Box3().setFromObject(this.equipment);if(box.isEmpty())return;
  const direction=this.defaultPosition.clone().sub(this.defaultTarget),view=this.route==='overview'?overviewPresentationFrame(this.camera,this.equipment,direction):fitBox(this.camera,box,direction,this.camera.aspect,1.15);this.moveCamera(view.position,view.target,immediate);
 }
 applyPresentation(){
  const overview=this.route==='overview';this.contactShadow=null;
  // The constructor's lights are absent in geometry-only test harnesses.
  if(this.ambientLight){this.ambientLight.intensity=overview?1.1:2.3;this.ambientLight.groundColor.setHex(overview?0x9aa6b5:0xb5c6d8);}
  if(this.fillLight){this.fillLight.intensity=overview?.85:1.3;this.fillLight.color.setHex(overview?0xe7efff:0xd6e6ff);}
  if(this.scene.fog){this.scene.fog.color.setHex(overview?0xf3f5f7:0xf5f8fc);this.scene.fog.density=overview?.00035:.0013;}
  if(this.floor)this.floor.material.opacity=overview?.11:.3;
  if(this.renderer?.shadowMap){this.renderer.shadowMap.enabled=overview;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.shadowMap.autoUpdate=false;this.renderer.shadowMap.needsUpdate=overview;}
  if(this.keyLight){
   const key=this.keyLight;key.intensity=overview?3.2:2.5;key.castShadow=overview;
   key.position.set(-70,180,90);key.target.position.set(0,0,0);
   if(overview){
    const box=new THREE.Box3().setFromObject(this.equipment),center=box.getCenter(V()),extent=box.getSize(V()).length()*.6;
    key.target.position.copy(center);key.position.copy(center).add(V(-170,330,180));
    Object.assign(key.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:1100});
    key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.1;key.shadow.bias=-.00015;key.shadow.radius=3;
   }
   key.target.updateMatrixWorld(true);
  }
  if(overview){
   overviewSurfaces(this.equipment);
   this.contactShadow=contactFloor(1200,1200,-.72);this.root.add(this.contactShadow);
  }
 }
 highlightDevice(id){
  this.needsRender=true;
  for(const [mesh,material] of this.highlightedMeshes??[])mesh.material=material;
  for(const material of this.highlightMaterials??[])material.dispose();
  this.highlightedMeshes=[];this.highlightMaterials=[];
  if(!id||!this.root)return;
  const clones=new Map();
  this.root.traverse(mesh=>{if(!mesh.isMesh||this.deviceForObject(mesh)!==id||!mesh.material.emissive)return;
   const original=mesh.material;let material=clones.get(original);
   if(!material){material=original.clone();material.emissive.setHex(deviceColors[id]);material.emissiveIntensity=.27;clones.set(original,material);this.highlightMaterials.push(material)}
   this.highlightedMeshes.push([mesh,original]);mesh.material=material;
  });
 }
 hoverDevice(id){
  if(this.route!=='overview')return;if(id===this.hovered)return;this.hovered=id;
  this.host.style&&(this.host.style.cursor=id?'pointer':'grab');this.highlightDevice(id||this.selection);this.onHover?.(id);
  for(const label of this.labels)label.el.classList.toggle('is-hovered',label.device===id);
 }
 captureView(){return {position:this.camera.position.clone(),target:this.controls.target.clone()};}
 moveCamera(position,target,immediate=false){
  this.needsRender=true;this.goalPosition=position.clone();this.goalTarget=target.clone();
  if(immediate||this.reducedMotion){this.camera.position.copy(position);this.controls.target.copy(target);this.goalPosition=null;this.controls.update();}
 }
 focusDevice(id){
  if(this.route!=='overview'||!focusPoints[id])return;
  if(!this.selection)this.freeView=this.returnView||this.captureView();this.returnView=null;this.selection=id;this.hoverDevice(null);
  const target=new THREE.Vector3(...focusPoints[id]);
  const offsets={linac:V(55,65,85),booster:V(65,90,112),storage:V(110,145,185),beamlines:V(80,100,130),endstations:V(36,42,55)};
  this.moveCamera(target.clone().add(offsets[id]),target);this.highlightDevice(id);
  for(const label of this.labels){label.el.classList.toggle('is-selected',label.device===id);if(label.device)label.el.setAttribute('aria-pressed',label.device===id)}
 }
 restoreOverviewView(){
  const view=this.freeView||this.returnView||this.overviewView;this.selection=null;this.freeView=null;this.hoverDevice(null);this.highlightDevice(null);
  this.returnView=view&&!this.reducedMotion?view:null;
  if(view)this.moveCamera(view.position,view.target);else this.resetView();
  for(const label of this.labels){label.el.classList.remove('is-selected','is-hovered');if(label.device)label.el.setAttribute('aria-pressed','false')}
 }
 setRoute(route){
  this.controls.enableDamping=route!=='tour';
  if(this.floor){this.floor.position.set(0,-2,0);this.floor.scale.setScalar(1);}
  this.controls.minDistance=route==='tour'?.7:12;this.camera.near=route==='tour'?.025:.5;this.camera.updateProjectionMatrix();
  this.lastModelTime=null;this.lastScanAngle=null;this.particlesDirty=true;this.needsRender=true;
  if(this.root&&this.route==='overview')this.overviewView=this.freeView||this.returnView||this.captureView();
  this.hoverDevice(null);this.highlightDevice(null);this.selection=null;this.freeView=null;this.returnView=null;
  this.learningFrame=null;this.tour=null;this.tourAuto=true;this.route=route;if(this.root){const geometries=new Set(),materials=new Set();this.scene.remove(this.root);this.root.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.geometry)geometries.add(m.geometry);for(const material of m.material?(Array.isArray(m.material)?m.material:[m.material]):[])if(!Object.values(this.materials).includes(material))materials.add(material)});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}
  this.particleGeometry=null;this.cutawayGroup=null;this.cutPosition=68;this.linacShells=[];this.boosterFieldArrows=[];this.monochromatorCrystal=null;this.injector=null;this.injection=null;this.boosterLesson=null;this.storageLesson=null;this.beamlineLesson=null;this.accelerationGroup=null;this.parts=[];this.extraParts=[];this.partOutline=null;this.selectedPart=null;this.exploded=false;
  this.labelHost.replaceChildren();this.labels=[];this.particles=[];this.dynamic=[];this.sample=null;this.rfArrows=[];this.root=new THREE.Group();this.scene.add(this.root);this.beams=new THREE.Group();this.buildings=new THREE.Group();this.equipment=new THREE.Group();this.root.add(this.beams,this.buildings,this.equipment);
  if(route==='tour'){this.tour=buildTour(this);const f=tourFrame(0);this.defaultPosition=V(...f.camera.position);this.defaultTarget=V(...f.camera.target);this.tour.update(f);}else if(['overview','about'].includes(route))this.overview();else if(route==='linac')this.buildLinac();else if(route==='booster')this.buildBooster();else if(route==='storage')this.buildStorage();else if(route==='beamlines')this.buildBeamline();else if(route==='endstations')this.buildEndstation();else if(route==='lab')this.buildLab();
  if(['linac','booster','storage','beamlines','endstations'].includes(route))registerParts(this);
  for(const child of [...this.root.children])if(![this.beams,this.buildings,this.equipment].includes(child))this.equipment.add(child);
  applyLightPalette(this.root);this.applyPresentation();this.applyLayers();this.resize();this.resetView(true);if(route==='overview'&&this.overviewView)this.moveCamera(this.overviewView.position,this.overviewView.target,true);
 }
 setLab(mode,value,phase=0){this.labMode=mode;this.labValue=value;this.labPhase=phase;this.setRoute('lab');}
 setLabValue(value,phase=this.labPhase??0){this.particlesDirty=true;this.needsRender=true;this.labValue=value;this.labPhase=phase;for(const p of this.particles)p.line.geometry.setFromPoints(Array.from({length:180},(_,i)=>p.fn(i/179)));const {gain}=labResult('rf',{value,phase});for(const arrow of this.rfArrows??[]){arrow.visible=Math.abs(gain)>1e-6;arrow.setDirection(V(gain>=0?-1:1,0,0));arrow.setLength(2+Math.abs(gain)*4,1.7,1);}}
 setCutaway(enabled){this.needsRender=true;this.cutaway=enabled;this.applyCutaway();}
 applyCutaway(){if(!this.cutawayGroup)return;const active=this.cutaway!==false&&this.learningFrame?.step===2;this.cutawayGroup.visible=active;for(const m of this.linacShells)m.visible=!active||m.position.x>(this.cutPosition??68);}
 setCutPosition(value){this.cutPosition=value;if(this.renderer)this.renderer.localClippingEnabled=true;this.cutawayGroup?.traverse(m=>{if(!m.isMesh)return;if(!m.userData.cutMaterial){m.material=m.material.clone();m.userData.cutMaterial=true;}m.material.clippingPlanes=[new THREE.Plane(V(-1,0,0),value)];m.material.needsUpdate=true;});this.applyCutaway();this.needsRender=true;}
 setStorageDetail(mode){this.storageDetail=['lattice','heps','injection'].includes(mode)?mode:'ring';this.setRoute('storage');}
 setPhotonEnergy(value){this.needsRender=true;this.particlesDirty=true;this.photonEnergy=value;if(this.monochromatorCrystal)this.monochromatorCrystal.rotation.z=braggAngle(value)*Math.PI/180;}
 setQuality(value){this.quality=value==='smooth'?'smooth':'fine';this.renderer.setPixelRatio(Math.min(devicePixelRatio,this.quality==='smooth'?1:1.6));this.resize();}
 setLayer(key,value){this.needsRender=true;this.layers[key]=value;this.applyLayers();}
 applyLayers(){this.beams.visible=this.layers.beam;this.buildings.visible=this.layers.building;if(this.equipment)this.equipment.visible=this.layers.equipment!==false;if(this.contactShadow)this.contactShadow.visible=this.equipment.visible;if(this.route==='overview'&&this.renderer?.shadowMap)this.renderer.shadowMap.needsUpdate=true;this.labelHost.style.display=this.layers.labels?'':'none';}
 resetView(immediate=false){this.returnView=null;if(this.tour){this.setTourCamera(true);this.applyTourCamera(this.learningFrame??tourFrame(0));return;}if(this.equipment?.children.length&&this.camera.aspect)this.fitModel(immediate);else this.moveCamera(this.defaultPosition,this.defaultTarget,immediate);}
 topView(){
  if(this.tour)this.setTourCamera(false);this.returnView=null;
  // Change elevation around the current subject, including a pending focus move.
  const target=(this.goalPosition?this.goalTarget:this.controls.target).clone(),position=this.goalPosition??this.camera.position;
  const offset=new THREE.Spherical().setFromVector3(position.clone().sub(target));
  offset.radius=Math.max(this.controls.minDistance??0,Math.min(this.controls.maxDistance??Infinity,offset.radius));
  // A destination beyond OrbitControls' polar limit can never finish interpolating.
  offset.phi=Math.min(this.controls.maxPolarAngle??Math.PI,Math.max(.1,this.controls.minPolarAngle??0));offset.makeSafe();
  this.moveCamera(target.clone().add(V().setFromSpherical(offset)),target);
 }
 zoom(factor){if(this.tour)this.setTourCamera(false);this.needsRender=true;this.returnView=null;const next=this.camera.position.clone().sub(this.controls.target).multiplyScalar(factor);const distance=Math.max(this.controls.minDistance,Math.min(this.controls.maxDistance,next.length()));next.setLength(distance);this.camera.position.copy(this.controls.target).add(next);this.goalPosition=null;}
 setTourCamera(enabled){this.tourAuto=enabled;if(enabled)this.tour?.setFacilityView(false);this.controls.enableDamping=!enabled;this.onTourCameraChange?.(enabled);this.needsRender=true;}
 showTourFacility(){if(!this.tour)return;this.setTourCamera(false);this.tour.setFacilityView(true);this.moveCamera(V(...facilityCamera.position),V(...facilityCamera.target));}
 applyTourCamera(frame){
  if(!this.tourAuto)return;
  this.goalPosition=null;this.camera.position.fromArray(frame.camera.position);this.controls.target.fromArray(frame.camera.target);this.controls.update();
 }
 focusGuide(step){const id=['linac','linac','booster','storage','beamlines','endstations'][step],p=new THREE.Vector3(...focusPoints[id]);const offset={linac:[32,42,70],booster:[42,60,88],storage:[75,95,125],beamlines:[50,65,95],endstations:[32,38,60]}[id];this.moveCamera(p.clone().add(V(...offset)),p);}
 setLearningFrame(frame,focus=false){
  const changed=!this.learningFrame||frame.step!==this.learningFrame.step||frame.mode!==this.learningFrame.mode;
  if(changed||focus||this.learningFrame?.elapsed!==frame.elapsed){this.needsRender=true;this.particlesDirty=true;}
  this.learningFrame=frame;
  if(this.tour&&frame.mode==='tour'){this.tour.update(frame);this.applyTourCamera(frame);return;}
  if(this.route==='linac')this.applyCutaway();
  for(const path of this.particles){const active=!this.injection&&pathIsActive(path,frame);path.mesh.visible=active;path.line.material.opacity=active?.8:.16;}
  if(changed||focus){
   if(frame.mode==='tour'){this.highlightDevice(frame.device);this.focusGuide(frame.step)}
   else{
    this.highlightDevice(null);const clones=new Map();
    this.root.traverse(mesh=>{
     if(!mesh.isMesh||!mesh.material.emissive)return;
    let match=false;for(let p=mesh;p;p=p.parent){if(p.userData.noLessonGlow){match=false;break}if(p.userData.lessonStep===frame.step||p.userData.lessonSteps?.includes(frame.step))match=true;}
     if(!match)return;
     const original=mesh.material;let clone=clones.get(original);
    if(!clone){clone=original.clone();clone.emissive.setHex(deviceColors[this.route]||0x008e96);clone.emissiveIntensity=.16;clones.set(original,clone);this.highlightMaterials.push(clone)}
     this.highlightedMeshes.push([mesh,original]);mesh.material=clone;
    });
   const localView=(this.boosterLesson??this.storageLesson??this.beamlineLesson)?.views[frame.step];
   const injectorView=this.injector?.views[frame.step],view=injectorView?[...injectorView[0],...injectorView[1]]:lessonViews[frame.device]?.[frame.step];
   if(this.route==='storage'&&this.storageDetail!=='ring'){if(this.storageDetail==='lattice')this.moveCamera(this.defaultPosition,this.defaultTarget);else this.fitModel();}
   else if(!this.selectedPart&&!this.exploded){if(localView)this.moveCamera(localView.position,localView.target);else if(view){const target=V(...view.slice(0,3));this.moveCamera(target.clone().add(V(...view.slice(3))),target)}}
   }
   for(const label of this.labels){const active=frame.mode==='tour'?label.device===frame.device:label.lessonStep===frame.step;label.el.classList.toggle('is-selected',active);if(label.lessonStep!==undefined)label.el.setAttribute('aria-pressed',active);}
  }
 }
 resize(){this.needsRender=true;const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
 render(time,scanAngle=0){
  if(this.disposed)return;
  if(this.goalPosition){this.needsRender=true;this.camera.position.lerp(this.goalPosition,.055);this.controls.target.lerp(this.goalTarget,.055);if(this.camera.position.distanceTo(this.goalPosition)<.1&&this.controls.target.distanceTo(this.goalTarget)<.1){this.camera.position.copy(this.goalPosition);this.controls.target.copy(this.goalTarget);this.goalPosition=null;this.returnView=null;}}
  this.controls.update();
  const moved=this.lastModelTime!==time||this.lastScanAngle!==scanAngle||this.particlesDirty;
  if(!moved&&!this.needsRender)return;
  if(moved){const dummy=this.frameDummy??=new THREE.Object3D(),f=this.learningFrame;
  const overviewTime=this.route==='tour'?(f?.step===2?f.progress*28:f?.step===3?Math.min(36,28+f.progress*14):36):((time%36)+36)%36;
  const overviewBunch=overviewBoosterFrame(overviewTime);
  for(const p of this.particles){
   if(p.sequence){
    p.mesh.visible=!this.injection&&overviewBunch.kind===p.sequence;
    if(p.mesh.visible){dummy.position.copy(overviewBunch.position);dummy.scale.setScalar(p.size);dummy.updateMatrix();p.mesh.setMatrixAt(0,dummy.matrix);p.mesh.instanceMatrix.needsUpdate=true;}
    p.line.material.opacity=p.mesh.visible?.8:.2;continue;
   }
   if(!p.mesh.visible)continue;for(let i=0;i<p.count;i++){const t=((time*p.speed+i/p.count)%1+1)%1;dummy.position.copy(p.fn(t));dummy.scale.setScalar(p.size*(1-(i%3)*.1));dummy.updateMatrix();p.mesh.setMatrixAt(i,dummy.matrix)}p.mesh.instanceMatrix.needsUpdate=true;
  }
  this.injector?.update(time,this.learningFrame);this.injection?.update(time);this.boosterLesson?.update(time,this.learningFrame);this.storageLesson?.update(time,this.learningFrame);this.beamlineLesson?.update(time,this.learningFrame);
  if(this.route==='linac')for(const arrow of this.rfArrows){const field=travelingField(arrow.position.x,time);arrow.visible=this.learningFrame?.step===2;arrow.setDirection(V(field<0?-1:1,0,0));arrow.setLength(Math.max(.2,Math.abs(field)*5),1.2,.6);}
  if(this.sample)this.sample.rotation.y=scanAngle*Math.PI/180;
  this.lastModelTime=time;this.lastScanAngle=scanAngle;this.particlesDirty=false;}
  const w=this.host.clientWidth,h=this.host.clientHeight,placed=[];
  for(const label of this.labels){const pos=label.point.clone().project(this.camera),x=(pos.x*.5+.5)*w;let y=(-pos.y*.5+.5)*h;
   const visible=label.tourVisible!==false&&pos.z>=-1&&pos.z<=1&&x>60&&x<w-60&&y>60&&y<h-90;
   if(visible){for(const previous of placed)if(Math.abs(x-previous.x)<135&&Math.abs(y-previous.y)<36)y=previous.y+38;placed.push({x,y});}
   label.el.style.left=x+'px';label.el.style.top=y+'px';label.el.style.visibility=visible?'visible':'hidden';
  }
  this.renderer.render(this.scene,this.camera);this.needsRender=false;
 }
}
