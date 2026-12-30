import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {createPrincipleKit} from './principle-model-kit.js';
import {disposeModelObjects} from './principle-model-lifecycle.js';
import {bindModelNavigation} from './principle-model-navigation.js';
import {adjustModelView} from './principle-model-view.js';
import {layoutPrincipleLabels} from './principle-framing.js';
import {getLanguage} from './i18n.js';
import {buildAlba} from './alba-model.js';
import {albaCamera,moveAlbaCamera} from './alba-layout.js';
import {csnsPickChapter as albaPickChapter,csnsIsTap as albaIsTap} from './csns-picking.js';
export function mountAlbaScene(host,{quality=()=> 'fine',onState=()=>{},onSelect=()=>{}}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true}),scene=new THREE.Scene(),kit=createPrincipleKit(),abort=new AbortController();let controls,labels=[],lost=false,disposed=false;
 try{
  scene.background=new THREE.Color('#f3f7fb');scene.add(kit.root);scene.add(new THREE.HemisphereLight(0xffffff,0xb4c8dc,2));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(-30,100,70);scene.add(light);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  const camera=new THREE.PerspectiveCamera(40,1,.0001,8000),canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','ALBA · BO / SR / BL04 / MSPD');host.append(canvas);
  controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.minDistance=.02;controls.maxDistance=3500;
  const model=buildAlba(kit),leaders=document.createElementNS('http://www.w3.org/2000/svg','svg');leaders.classList.add('bepc-leaders');host.append(leaders);
  labels=kit.labels.map(l=>{const el=document.createElement('span');el.className='bepc-model-label'+(l.kind==='bunch'?' alba-bunch-label':'');el.translate=false;host.append(el);const chapter=l.kind==='bunch'?null:(l.chapter||l.stages.find(s=>s!=='overview'));if(chapter){el.setAttribute('role','button');el.tabIndex=0;el.addEventListener('click',()=>onSelect(chapter),{signal:abort.signal});el.addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();onSelect(chapter);}},{signal:abort.signal});}const line=document.createElementNS(leaders.namespaceURI,'line');leaders.append(line);return {l,el,line};});
  let stage='',auto=true,first=true,width=0,height=0,lastQuality='',lastFrame={stage:'overview',local:0};
  const target=new THREE.Vector3(),position=new THREE.Vector3();
  function focus(frame,immediate=false){auto=true;const view=albaCamera(frame.stage,frame.local,camera.aspect);position.fromArray(view.position);target.fromArray(view.target);if(immediate){camera.userData.albaFlight=null;camera.userData.albaView=view;camera.position.copy(position);controls.target.copy(target);controls.update();}}
  controls.addEventListener('start',()=>{auto=false;camera.userData.albaFlight=null;});
  let pointerStart=null;const raycaster=new THREE.Raycaster();canvas.addEventListener('pointerdown',e=>{pointerStart=e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;},{signal:abort.signal});canvas.addEventListener('pointercancel',()=>pointerStart=null,{signal:abort.signal});canvas.addEventListener('pointerup',e=>{const tapped=albaIsTap(pointerStart,e);pointerStart=null;if(!tapped||lost)return;const r=canvas.getBoundingClientRect();raycaster.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);const stage=raycaster.intersectObject(kit.equipment,true).filter(h=>{for(let v=h.object;v;v=v.parent)if(!v.visible)return false;return (h.object.material?.opacity??1)>.14;}).map(h=>albaPickChapter(h.object)).find(Boolean);if(stage)onSelect(stage);},{signal:abort.signal});
  bindModelNavigation(canvas,{signal:abort.signal,adjust:action=>{auto=false;return adjustModelView(camera,controls,action);},reset:()=>{focus(lastFrame);return true;}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;onState('lost');},{signal:abort.signal});canvas.addEventListener('webglcontextrestored',()=>{lost=false;width=0;onState('ready');},{signal:abort.signal});
  return {reset(){focus(lastFrame,true);},top(){auto=false;camera.userData.albaFlight=null;const view=albaCamera(lastFrame.stage,lastFrame.local,camera.aspect),d=new THREE.Vector3(...view.position).distanceTo(new THREE.Vector3(...view.target));controls.target.fromArray(view.target);camera.position.copy(controls.target).add(new THREE.Vector3(0,d,.01));controls.update();},update(frame,dt=.016,scrub=false){
   if(disposed||lost)return;lastFrame=frame;const rect=host.getBoundingClientRect(),q=quality();if(rect.width<1||rect.height<1)return;
   if(width!==rect.width||height!==rect.height||q!==lastQuality){width=rect.width;height=rect.height;lastQuality=q;renderer.setPixelRatio(Math.min(devicePixelRatio||1,q==='smooth'?1:2));renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
   if(first||scrub||stage!==frame.stage){focus(frame,first||scrub);stage=frame.stage;first=false;}model.update(frame);
   if(auto){const view=albaCamera(frame.stage,frame.local,camera.aspect,model.state);position.fromArray(view.position);target.fromArray(view.target);moveAlbaCamera(camera,controls.target,view,dt);}controls.update();const near=Math.max(.00025,camera.position.distanceTo(controls.target)*.002);
   if(Math.abs(camera.near-near)>.00001){camera.near=near;camera.updateProjectionMatrix();}renderer.render(scene,camera);
   const visible=[];for(const {l,el,line}of labels){const p=l.parent.localToWorld(l.position.clone()).project(camera);el.hidden=!l.visible||p.z>1||p.z< -1||Math.abs(p.x)>.96||Math.abs(p.y)>.94;el.textContent=getLanguage()==='zh'&&l.zh?l.zh:l.text;line.style.display=el.hidden?'none':'';if(!el.hidden)visible.push({l,el,line,x:(p.x+1)*width/2,y:(1-p.y)*height/2,width:el.offsetWidth,height:el.offsetHeight});}
   const preferred=visible.map(v=>{
    const over=stage==='overview',below=over?['gun','boRamp','aperture'].includes(v.l.chapter):v.y>height*.51;
    const moving=v.l.kind==='bunch';
    const dx=moving?(v.l.text==='e⁻'?-38:38):over?(v.x-width*.5)*.045:0;
    let y=v.y+(moving?(v.l.text==='e⁻'?-1:1):(below?1:-1))*(over?69:64),x=v.x+dx;
    if(!over&&x<236&&y<155)y=v.y+72;
    if(y<60&&x>width-200)y=v.y+65;
    return {...v,x,y};
   });
   layoutPrincipleLabels(preferred,width,height).forEach((p,i)=>{const v=visible[i];v.el.style.left=p.x+'px';v.el.style.top=p.y+'px';for(const [key,value]of Object.entries({x1:v.x,y1:v.y,x2:p.x,y2:p.y}))v.line.setAttribute(key,String(value));});
  return model.state;
  },dispose(){disposed=true;abort.abort();controls.dispose();disposeModelObjects(scene);renderer.dispose();renderer.forceContextLoss();canvas.remove();leaders.remove();labels.forEach(l=>l.el.remove());}};
 }catch(error){abort.abort();controls?.dispose();disposeModelObjects(scene);renderer.dispose();renderer.forceContextLoss();host.replaceChildren();throw error;}
}
