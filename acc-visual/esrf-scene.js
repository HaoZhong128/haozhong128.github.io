import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {createPrincipleKit} from './principle-model-kit.js';
import {disposeModelObjects} from './principle-model-lifecycle.js';
import {bindModelNavigation} from './principle-model-navigation.js';
import {adjustModelView} from './principle-model-view.js';
import {layoutPrincipleLabels,stageObstacles} from './principle-framing.js';
import {getLanguage} from './i18n.js';
import {buildESRF} from './esrf-model.js';
import {esrfCamera} from './esrf-content.js';
export function mountESRFScene(host,{quality=()=> 'fine',onState=()=>{}}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true}),scene=new THREE.Scene(),kit=createPrincipleKit(),abort=new AbortController();let controls,labels=[],lost=false,disposed=false;
 try{
  scene.background=new THREE.Color('#f3f7fb');scene.add(kit.root);scene.add(new THREE.HemisphereLight(0xffffff,0xb4c8dc,2));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(-30,100,70);scene.add(light);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  const camera=new THREE.PerspectiveCamera(40,1,.02,1500),canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','ESRF-EBS / ID31 interactive 3D model');host.append(canvas);
  controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.minDistance=3;controls.maxDistance=650;
  const model=buildESRF(kit),leaders=document.createElementNS('http://www.w3.org/2000/svg','svg');leaders.classList.add('bepc-leaders');host.append(leaders);
  labels=kit.labels.map(l=>{const el=document.createElement('span');el.className='bepc-model-label';el.translate=false;host.append(el);const line=document.createElementNS(leaders.namespaceURI,'line');leaders.append(line);return {l,el,line};});
  let stage='',lang='',manualTime=0,auto=true,first=true,width=0,height=0,lastQuality='',lastFrame={stage:'overview',local:0};
  const target=new THREE.Vector3(),position=new THREE.Vector3();
  function focus(frame,immediate=false){auto=true;const view=esrfCamera(frame.stage,frame.local,camera.aspect);position.fromArray(view.position);target.fromArray(view.target);if(immediate){camera.position.copy(position);controls.target.copy(target);controls.update();}}
  controls.addEventListener('start',()=>auto=false);
  bindModelNavigation(canvas,{signal:abort.signal,adjust:action=>{auto=false;return adjustModelView(camera,controls,action);},reset:()=>{manualTime=.7;focus(lastFrame);return true;}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;onState('lost');},{signal:abort.signal});canvas.addEventListener('webglcontextrestored',()=>{lost=false;width=0;onState('ready');},{signal:abort.signal});
  return {reset(){manualTime=.7;focus(lastFrame);},top(){auto=false;const view=esrfCamera(lastFrame.stage,lastFrame.local,camera.aspect),d=new THREE.Vector3(...view.position).distanceTo(new THREE.Vector3(...view.target));camera.position.copy(controls.target).add(new THREE.Vector3(0,d,-.01));controls.update();},update(frame,dt=.016){
   if(disposed||lost)return;
   if(lang!==getLanguage()){lang=getLanguage();canvas.setAttribute('aria-label',lang==='zh'?'ESRF-EBS 与 ID31 交互式三维模型':'ESRF-EBS / ID31 interactive 3D model');}
   const jump=!!stage&&(!Number.isFinite(frame.time)||!Number.isFinite(lastFrame.time)?stage!==frame.stage:Math.abs(frame.time-lastFrame.time)>.48||frame.time<lastFrame.time);
   if(jump)manualTime=0;else if(!auto&&stage!==frame.stage)manualTime=.7;
   lastFrame=frame;const rect=host.getBoundingClientRect(),q=quality();if(rect.width<1||rect.height<1)return;
   if(width!==rect.width||height!==rect.height||q!==lastQuality){width=rect.width;height=rect.height;lastQuality=q;renderer.setPixelRatio(Math.min(devicePixelRatio||1,q==='smooth'?1:2));renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
   if(first||jump||stage!==frame.stage){focus(frame,first||jump);stage=frame.stage;first=false;}model.update(frame);
   if(auto){const view=esrfCamera(frame.stage,frame.local,camera.aspect);position.fromArray(view.position);target.fromArray(view.target);const alpha=manualTime>0?1-Math.exp(-Math.min(dt,.1)*7.5):1;manualTime=Math.max(0,manualTime-dt);camera.position.lerp(position,alpha);controls.target.lerp(target,alpha);}controls.update();renderer.render(scene,camera);
   const visible=[];for(const {l,el,line}of labels){const p=l.parent.localToWorld(l.position.clone()).project(camera);el.hidden=!l.visible||p.z>1||p.z< -1||Math.abs(p.x)>.96||Math.abs(p.y)>.94;el.textContent=getLanguage()==='zh'&&l.zh?l.zh:l.text;line.style.display=el.hidden?'none':'';if(!el.hidden)visible.push({el,line,x:(p.x+1)*width/2,y:(1-p.y)*height/2,width:el.offsetWidth,height:el.offsetHeight});}
   layoutPrincipleLabels(visible,width,height,stageObstacles(host,rect)).forEach((p,i)=>{const v=visible[i];v.el.style.left=p.x+'px';v.el.style.top=p.y+'px';for(const [key,value]of Object.entries({x1:v.x,y1:v.y,x2:p.x,y2:p.y}))v.line.setAttribute(key,String(value));});
  },dispose(){disposed=true;abort.abort();controls.dispose();disposeModelObjects(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove();leaders.remove();labels.forEach(l=>l.el.remove());}};
 }catch(error){abort.abort();controls?.dispose();disposeModelObjects(scene);renderer.dispose();renderer.forceContextLoss();host.replaceChildren();throw error;}
}
