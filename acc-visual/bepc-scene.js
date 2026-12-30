import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {createPrincipleKit} from './principle-model-kit.js';
import {disposeModelObjects} from './principle-model-lifecycle.js';
import {bindModelNavigation} from './principle-model-navigation.js';
import {adjustModelView} from './principle-model-view.js';
import {buildBepcModel} from './bepc-model.js';
import {bepcCameraFrame} from './bepc-content.js';
import {t} from './i18n.js';
import {layoutPrincipleLabels,stageObstacles} from './principle-framing.js';
export function mountBepcScene(host,{onState=()=>{},quality=()=> 'fine'}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true}),scene=new THREE.Scene(),kit=createPrincipleKit();
 let controls,abort,disposed=false,lost=false;
 try{
 scene.background=new THREE.Color('#f3f7fb');scene.add(kit.root);
 scene.add(new THREE.HemisphereLight(0xffffff,0xb9cbdf,1.8));
 const key=new THREE.DirectionalLight(0xffffff,2.5);key.position.set(-20,70,50);scene.add(key);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const camera=new THREE.PerspectiveCamera(40,1,.002,1500),canvas=renderer.domElement;
 canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',t('BEPCⅡ 双环与 BESⅢ 三维模型'));host.append(canvas);
 controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.minDistance=.113;controls.maxDistance=650;
 const leaderLayer=document.createElementNS('http://www.w3.org/2000/svg','svg');leaderLayer.classList.add('bepc-leaders');host.append(leaderLayer);
 const model=buildBepcModel(kit),labels=kit.labels.map(l=>{const el=document.createElement('span');el.className='bepc-model-label';host.append(el);const line=document.createElementNS(leaderLayer.namespaceURI,'line');leaderLayer.append(line);return {l,el,line};});
 let active='overview',auto=true,width=0,height=0,lastQuality='',first=true;
 const targetPosition=new THREE.Vector3(),targetLook=new THREE.Vector3();
 function focus(view,immediate=false,time=0){
  const v=bepcCameraFrame(view,time,camera.aspect);active=view;targetPosition.fromArray(v.position);targetLook.fromArray(v.target);auto=true;
  if(immediate){camera.position.copy(targetPosition);controls.target.copy(targetLook);controls.update();}
 }
 focus('overview',true);abort=new AbortController();
 controls.addEventListener('start',()=>{auto=false;});
 bindModelNavigation(canvas,{signal:abort.signal,adjust:action=>{auto=false;return adjustModelView(camera,controls,action);},reset:()=>{focus(active);return true;}});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;onState('lost');},{signal:abort.signal});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;width=0;onState('ready');},{signal:abort.signal});
 return {focus,reset:()=>focus(active),top:()=>{auto=false;const height=active==='overview'?470:camera.position.distanceTo(controls.target);camera.position.copy(controls.target).add(new THREE.Vector3(0,height,-.01));controls.update();},update(frame,dt=.016){
  if(disposed||lost)return;
  const rect=host.getBoundingClientRect(),q=quality();if(rect.width<1||rect.height<1)return;
  if(width!==rect.width||height!==rect.height||q!==lastQuality){width=rect.width;height=rect.height;lastQuality=q;renderer.setPixelRatio(Math.min(devicePixelRatio||1,q==='smooth'?1:2));renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
  if(first||frame.view!==active){focus(frame.view,first,frame.time);first=false;}
  model.update(frame.view,frame.time,frame);
  if(auto){
   const shot=bepcCameraFrame(frame.view,frame.time,camera.aspect,frame);targetPosition.fromArray(shot.position);targetLook.fromArray(shot.target);
  }
  if(auto){camera.position.copy(targetPosition);controls.target.copy(targetLook);}
  controls.update();renderer.render(scene,camera);
  const visibleLabels=[];
  for(const {l,el,line}of labels){let visible=frame.view==='overview'&&(l.overview===true||l.overview!==false&&!['injection','detector'].includes(l.parent.name))||frame.view==='rings'&&l.parent===model.groups.interaction,hidden=!l.visible;
   for(let g=l.parent;g;g=g.parent){if(!g.visible)hidden=true;if(g===model.groups[frame.view]||g===model.beamGroups[frame.view]||['interaction','detector'].includes(frame.view)&&(g===model.event.detector||g===model.event.beam))visible=true;}
   const p=l.parent.localToWorld(l.position.clone()).project(camera);el.hidden=hidden||!visible||p.z>1||p.z< -1||Math.abs(p.x)>.95||Math.abs(p.y)>.92;el.textContent=t(l.text);line.style.display=el.hidden?'none':'';
   if(!el.hidden)visibleLabels.push({el,line,x:(p.x+1)*width/2,y:(1-p.y)*height/2,width:el.offsetWidth,height:el.offsetHeight});
  }
  layoutPrincipleLabels(visibleLabels,width,height,stageObstacles(host,rect)).forEach((p,i)=>{const v=visibleLabels[i];v.el.style.left=p.x+'px';v.el.style.top=p.y+'px';for(const [key,value]of Object.entries({x1:v.x,y1:v.y,x2:p.x,y2:p.y}))v.line.setAttribute(key,String(value));});
 },dispose(){disposed=true;abort.abort();controls.dispose();disposeModelObjects(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove();leaderLayer.remove();labels.forEach(v=>v.el.remove());}};
 }catch(error){abort?.abort();controls?.dispose();disposeModelObjects(scene);renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();throw error;}
}
