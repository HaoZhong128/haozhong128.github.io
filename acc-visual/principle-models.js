import {buildColliderPrinciple} from './principle-models-collider.js';
import {t,getLanguage} from './i18n.js';
import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {createPrincipleKit} from './principle-model-kit.js';
import {buildTransversePrinciple} from './principle-models-transverse.js';
import {buildLongitudinalPrinciple} from './principle-models-longitudinal.js';
import {buildTechnologyPrinciple} from './principle-models-technology.js';
import {buildDynamicsPrinciple} from './principle-models-dynamics.js';
import {buildRadiationPrinciple} from './principle-models-radiation.js';
import {tintPrincipleBeam,visibleInHierarchy} from './principle-comparison.js';
import {rfSurfaces,contactFloor,rfPresentationLabels} from './presentation-surfaces.js';
import {principlePresentation,layoutPrincipleLabels} from './principle-framing.js';
import {createModelCleanup,disposeModelObjects} from './principle-model-lifecycle.js';
import {resetModelView,adjustModelView,captureModelView,restoreModelView} from './principle-model-view.js';
import {bindModelNavigation} from './principle-model-navigation.js';
import {projectModelReadouts,createModelReadouts} from './principle-model-readouts.js';
import {capturePrincipleModelImage} from './principle-model-image.js';

export function mountPrincipleModel(host,id,{quality=()=> 'fine',onState=()=>{},initialView=null,onViewChange=()=>{}}={}){
 const cleanup=createModelCleanup();
 try{
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
 cleanup.add(()=>renderer.forceContextLoss());cleanup.add(()=>renderer.dispose());
 const build=kit=>buildTransversePrinciple(id,kit)||buildLongitudinalPrinciple(id,kit)||buildTechnologyPrinciple(id,kit)||buildDynamicsPrinciple(id,kit)||buildRadiationPrinciple(id,kit)||buildColliderPrinciple(id,kit);
 const kit=createPrincipleKit(),scene=new THREE.Scene();scene.add(kit.root);cleanup.add(()=>disposeModelObjects(scene));
 const model=build(kit);
 if(!model)throw new Error(`Missing principle model: ${id}`);
 const rfPilot=id==='rf';
 scene.background=new THREE.Color(rfPilot?'#f6f8fa':'#f5f8fc');
 scene.add(new THREE.HemisphereLight(0xffffff,rfPilot?0x9aa6b5:0xb5c6d8,rfPilot?1.15:2.3));
 const key=new THREE.DirectionalLight(0xffffff,rfPilot?3.2:2.5);key.position.set(-5,9,6);scene.add(key);
 const rim=new THREE.DirectionalLight(rfPilot?0xe7efff:0xd6e6ff,rfPilot?.85:1.5);rim.position.set(5,3,-7);scene.add(rim);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 let shadowFloor=null;
 if(rfPilot){
  rfSurfaces(kit.equipment);shadowFloor=contactFloor(32,15,-2.3);scene.add(shadowFloor);
  key.castShadow=true;Object.assign(key.shadow.camera,{left:-10,right:10,top:7,bottom:-7,near:.5,far:35});key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.018;key.shadow.bias=-.00015;key.shadow.radius=3;
  if(renderer.shadowMap){renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;}
 }
 const canvas=renderer.domElement;cleanup.add(()=>canvas.remove());canvas.setAttribute('role','img');canvas.setAttribute('aria-label','元件与束流三维模型，可用鼠标或键盘调整视角');canvas.setAttribute('aria-describedby','principle-model-instructions');canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Home');canvas.tabIndex=0;host.append(canvas);
 const camera=new THREE.PerspectiveCamera(40,1,.05,200),controls=new OrbitControls(camera,canvas);
 cleanup.add(()=>controls.dispose());
 // Fixed framing by apparatus type; changing a physics parameter never refits it.
 camera.zoom=({emittance:1.75,matching:1.5,magnet:1.35,quadrupole:1.4,fodo:1.25,dispersion:1.3,rf:1.5,bunching:1.45,injection:1.4,cavity:1.45,wakefield:1.45,bpm:1.25,vacuum:1.35,feedback:1.25,undulator:1.3})[id]||1;
 controls.enableDamping=true;controls.dampingFactor=.12;controls.enablePan=true;controls.minDistance=5;controls.maxDistance=45;controls.maxPolarAngle=Math.PI*.94;
 const presentation=principlePresentation(id,1),pose=presentation||model.camera||{position:[0,9,16],target:[0,0,0]};
 function reset(){if(disposed||lost)return false;resetModelView(camera,controls,pose);dirty=true;return true;}
 function adjust(action){if(disposed||lost)return false;const changed=adjustModelView(camera,controls,action);if(changed)dirty=true;return changed;}
 const labelLayer=document.createElement('div');cleanup.add(()=>labelLayer.remove());labelLayer.className='principle-model-labels';host.append(labelLayer);
 const leaders=document.createElementNS('http://www.w3.org/2000/svg','svg');leaders.classList.add('principle-model-leaders');leaders.setAttribute('aria-hidden','true');labelLayer.append(leaders);
 const readoutLayer=document.createElement('div');cleanup.add(()=>readoutLayer.remove());readoutLayer.className='principle-model-readouts';readoutLayer.setAttribute('aria-live','off');readoutLayer.hidden=true;host.after(readoutLayer);
 const presentationLabels=rfPilot?rfPresentationLabels(kit):kit.labels,spatialLabels=presentationLabels.filter(label=>label.placement!=='readout');
 // Reserve the same footprint even when a layer hides its readout. Wrapping
 // must never resize the canvas and change the apparent physics scale.
 readoutLayer.dataset.principle=id;
 const paintReadouts=createModelReadouts(readoutLayer);paintReadouts(projectModelReadouts(presentationLabels));
 const labelNodes=spatialLabels.map(()=>{const node=document.createElement('span');node.className='principle-model-label';labelLayer.append(node);return node;});
 const leaderNodes=spatialLabels.map(()=>{const line=document.createElementNS('http://www.w3.org/2000/svg','line');leaders.append(line);return line;});
 let dirty=true,disposed=false,width=0,height=0,lastResult=null,lastTime=-1,lastTrails=null,lastQuality=null,lost=false,lastOptions='',lastMode='current',comparisonKit=null,comparisonModel=null,comparisonLabels=[],lastCompare=null;
 const abort=new AbortController();cleanup.add(()=>abort.abort());
 bindModelNavigation(canvas,{adjust,reset,signal:abort.signal});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;onState('lost');},{signal:abort.signal});
 canvas.addEventListener('webglcontextrestored',()=>{
  if(disposed)return;
  lost=false;dirty=true;width=0;height=0;lastResult=null;lastCompare=null;lastOptions='';lastQuality=null;
  if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true;
  onState('ready');
 },{signal:abort.signal});
 let viewInitialized=false;
 controls.addEventListener('change',()=>{if(disposed)return;dirty=true;if(viewInitialized)onViewChange(captureModelView(camera,controls));});
 const resize=new ResizeObserver(()=>{dirty=true;});cleanup.add(()=>resize.disconnect());resize.observe(host);reset();
 restoreModelView(camera,controls,initialView);viewInitialized=true;onViewChange(captureModelView(camera,controls));
 const projected=new THREE.Vector3();
 function update(result,time,options={}){
  if(disposed||lost)return;
  const rect=host.getBoundingClientRect(),q=quality();
  if(rect.width<1||rect.height<1)return;
  if(width!==rect.width||height!==rect.height||lastQuality!==q){width=rect.width;height=rect.height;lastQuality=q;renderer.setPixelRatio(Math.min(devicePixelRatio||1,q==='smooth'?1:2));renderer.setSize(width,height,false);camera.aspect=width/height;if(presentation)camera.zoom=principlePresentation(id,camera.aspect).zoom;camera.updateProjectionMatrix();leaders.setAttribute('viewBox',`0 0 ${width} ${height}`);dirty=true;}
  const optionKey=JSON.stringify([options.mode,options.layers,getLanguage()]);
  if(lastResult!==result||lastTime!==time||lastTrails!==options.trails||lastCompare!==options.compare||lastOptions!==optionKey){
   model.update(result,time,options);
   const applyLayers=k=>(k.layers||[]).forEach(l=>{l.group.visible=options.layers?.[l.id]??l.defaultVisible??true;});
   applyLayers(kit);tintPrincipleBeam(kit,options.mode==='b'?0x8350bc:options.mode==='a'||options.mode==='ab'?0x008e96:null);
   if(shadowFloor&&shadowFloor.visible!==kit.equipment.visible){shadowFloor.visible=kit.equipment.visible;if(renderer.shadowMap)renderer.shadowMap.needsUpdate=true;}
   if(options.compare){
    if(!comparisonKit){comparisonKit=createPrincipleKit();comparisonModel=build(comparisonKit);comparisonLabels=rfPilot?rfPresentationLabels(comparisonKit):comparisonKit.labels;scene.add(comparisonKit.root);}
    comparisonKit.root.visible=true;comparisonModel.update(options.compare,time,options);applyLayers(comparisonKit);comparisonKit.equipment.visible=false;tintPrincipleBeam(comparisonKit,0x8350bc);
   }else if(comparisonKit)comparisonKit.root.visible=false;
   lastResult=result;lastTime=time;lastTrails=options.trails;lastCompare=options.compare;lastOptions=optionKey;lastMode=options.mode;dirty=true;
  }
  controls.update();if(!dirty)return;
  renderer.render(scene,camera);scene.updateMatrixWorld(true);
  const visible=[],anchors=[];
  // Write all text before measuring, then position all callouts in one pass.
  paintReadouts(projectModelReadouts(presentationLabels,comparisonLabels,options.mode));
  spatialLabels.forEach((l,i)=>{
   const node=labelNodes[i],layerVisible=l.visible!==false&&visibleInHierarchy(l.parent);
   projected.copy(l.position);l.parent.localToWorld(projected);projected.project(camera);
   const inView=layerVisible&&projected.z>-1&&projected.z<1&&Math.abs(projected.x)<1.15&&Math.abs(projected.y)<1.15;
   node.hidden=!inView;leaderNodes[i].style.display='none';
   if(inView){node.textContent=t(l.text);visible.push(i);anchors.push({x:(projected.x*.5+.5)*width,y:(-projected.y*.5+.5)*height});}
  });
  const labels=layoutPrincipleLabels(anchors.map((a,n)=>({...a,width:labelNodes[visible[n]].offsetWidth,height:labelNodes[visible[n]].offsetHeight})),width,height);
  labels.forEach((l,n)=>{
   const i=visible[n],node=labelNodes[i],line=leaderNodes[i];node.style.left=`${l.x}px`;node.style.top=`${l.y}px`;
   const x=Math.max(l.x-l.width/2,Math.min(l.x+l.width/2,l.anchorX)),y=Math.max(l.y-l.height/2,Math.min(l.y+l.height/2,l.anchorY));
   if(Math.hypot(x-l.anchorX,y-l.anchorY)>8){line.setAttribute('x1',l.anchorX);line.setAttribute('y1',l.anchorY);line.setAttribute('x2',x);line.setAttribute('y2',y);line.style.display='';}
  });
  dirty=false;
 }
 function capture(){
  if(disposed||lost||!lastResult)return null;
  try{return {image:capturePrincipleModelImage({renderer,scene,camera,width,height,host,labels:labelNodes,leaders:leaderNodes}),readouts:projectModelReadouts(presentationLabels,comparisonLabels,lastMode),caption:model.caption};}
  finally{dirty=true;}
 }
 return {update,reset,adjust,capture,layers:kit.layers||[],caption:model.caption||'拖动旋转 · 滚动缩放 · 元件与束流均为原理示意',dispose(){if(disposed)return;disposed=true;cleanup.dispose();}};
 }catch(error){cleanup.dispose();throw error;}
}
