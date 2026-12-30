import {mountFacilityScene} from './facility-scene.js';
import {ausCamera} from './aus-layout.js';
import {buildAustralian} from './aus-model.js';
export function mountAustralianScene(host,options){
 return mountFacilityScene(host,{...options,buildModel:buildAustralian,viewFor:ausCamera,ariaLabel:'Australian Synchrotron · Linac / BO / SR / XFM'});
}
