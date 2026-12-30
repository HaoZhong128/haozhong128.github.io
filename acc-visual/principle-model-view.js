import {Vector3,Quaternion,Spherical} from './vendor/three.module.js';
import {cleanCameraPose} from './principle-camera-state.js';

function settled(controls,change){
 const damping=controls.enableDamping,autoRotate=controls.autoRotate;
 try{
  // A non-damped update consumes pending orbit/pan motion using public APIs.
  controls.autoRotate=false;controls.enableDamping=false;controls.update();
  change();controls.update();return true;
 }finally{controls.enableDamping=damping;controls.autoRotate=autoRotate;}
}

export function resetModelView(camera,controls,pose){return settled(controls,()=>{camera.position.fromArray(pose.position);controls.target.fromArray(pose.target);});}

// Copy the currently displayed frame; reading a share snapshot must not advance inertia.
export function captureModelView(camera,controls){return {position:camera.position.toArray(),target:controls.target.toArray()};}
export function restoreModelView(camera,controls,value){const pose=cleanCameraPose(value);return pose?resetModelView(camera,controls,pose):false;}

const directions={left:[-1,0],right:[1,0],up:[0,1],down:[0,-1]};
const actions=new Set(['zoom-in','zoom-out',...Object.keys(directions).flatMap(d=>['rotate-'+d,'pan-'+d])]);
export function adjustModelView(camera,controls,action){
 if(!controls.enabled||!actions.has(action))return false;
 const kind=action.split('-')[0];
 if(kind==='zoom'&&!controls.enableZoom||kind==='rotate'&&!controls.enableRotate||kind==='pan'&&!controls.enablePan)return false;
 return settled(controls,()=>{
  const offset=camera.position.clone().sub(controls.target),distance=offset.length();
  if(kind==='zoom'){
   const radius=Math.max(controls.minDistance,Math.min(controls.maxDistance,distance*(action==='zoom-in'?.9:1/.9)));
   camera.position.copy(controls.target).add(offset.setLength(radius));return;
  }
  const [x,y]=directions[action.split('-')[1]];
  if(kind==='pan'){
   const right=new Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new Vector3(0,1,0).applyQuaternion(camera.quaternion);
   const delta=right.multiplyScalar(x*distance*.035).add(up.multiplyScalar(y*distance*.035));
   camera.position.add(delta);controls.target.add(delta);return;
  }
  const axis=new Quaternion().setFromUnitVectors(camera.up,new Vector3(0,1,0));
  const orbit=new Spherical().setFromVector3(offset.applyQuaternion(axis)),step=Math.PI/45;
  orbit.theta-=x*step;orbit.phi=Math.max(controls.minPolarAngle,Math.min(controls.maxPolarAngle,orbit.phi-y*step));orbit.makeSafe();
  camera.position.copy(controls.target).add(offset.setFromSpherical(orbit).applyQuaternion(axis.invert()));
 });
}
