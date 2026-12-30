import {mountFacilityScene} from './facility-scene.js';
import {apsCamera} from './aps-layout.js';
import {buildAPS} from './aps-model.js';
export function mountAPSScene(host,options){
 return mountFacilityScene(host,{...options,buildModel:buildAPS,viewFor:apsCamera,ariaLabel:'APS · PAR / BO / SR / 8-ID-I'});
}
