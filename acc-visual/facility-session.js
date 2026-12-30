import {Vector3} from './vendor/three.module.js';
import {resetModelView} from './principle-model-view.js';

const vector=value=>value?.toArray()??null;
const view=value=>value?{position:vector(value.position),target:vector(value.target)}:null;
const restoreView=value=>value?{position:new Vector3(...value.position),target:new Vector3(...value.target)}:null;
const viewKeys=['overviewView','freeView','returnView'];

export function captureFacilityState(scene){
 if(!scene?.camera||!scene.controls)return null;
 return {route:scene.route,storageDetail:scene.storageDetail,elapsed:scene.learningFrame?.elapsed??null,selection:scene.selection??null,
  camera:{position:vector(scene.camera.position),target:vector(scene.controls.target)},zoom:scene.camera.zoom,
  tourAuto:scene.tourAuto,tourFacility:scene.tour?.facilityView??false,selectedPart:scene.selectedPart??null,exploded:!!scene.exploded,cutPosition:scene.cutPosition,
  goalPosition:vector(scene.goalPosition),goalTarget:vector(scene.goalTarget),...Object.fromEntries(viewKeys.map(key=>[key,view(scene[key])]))};
}

export function restoreFacilityState(scene,saved){
 if(!saved||saved.route!==scene.route||saved.storageDetail!==scene.storageDetail||saved.elapsed!==(scene.learningFrame?.elapsed??null)||saved.selection!==(scene.selection??null))return false;
 if(scene.route==='tour'){scene.setTourCamera(saved.tourAuto);scene.tour.setFacilityView(saved.tourFacility);}
 if(Number.isFinite(saved.cutPosition))scene.setCutPosition(saved.cutPosition);
 if(saved.exploded)scene.setExploded(true);
 if(saved.selectedPart)scene.selectPart(saved.selectedPart);
 for(const key of viewKeys)scene[key]=restoreView(saved[key]);
 resetModelView(scene.camera,scene.controls,saved.camera);
 scene.camera.zoom=saved.zoom;scene.camera.updateProjectionMatrix();
 scene.goalPosition=saved.goalPosition?new Vector3(...saved.goalPosition):null;scene.goalTarget=saved.goalTarget?new Vector3(...saved.goalTarget):null;
 scene.needsRender=true;return true;
}
