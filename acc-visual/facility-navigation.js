import {adjustModelView,resetModelView,captureModelView} from './principle-model-view.js';

// Keep keyboard camera changes separate from lesson clocks and part selection.
export function navigateFacilityView(scene,action){
 if(scene.disposed||!scene.controls.enabled||['lab','about'].includes(scene.route)||scene.renderer.getContext().isContextLost())return false;
 if(action==='reset'){
  resetModelView(scene.camera,scene.controls,captureModelView(scene.camera,scene.controls));
  scene.resetView();scene.needsRender=true;return true;
 }
 if(!adjustModelView(scene.camera,scene.controls,action))return false;
 if(scene.tour)scene.setTourCamera(false);
 scene.goalPosition=null;scene.goalTarget=null;scene.returnView=null;scene.needsRender=true;
 return true;
}
