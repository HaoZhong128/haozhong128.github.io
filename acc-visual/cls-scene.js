import {mountFacilityScene} from './facility-scene.js';
import {clsCamera} from './cls-layout.js';
import {buildCLS} from './cls-model.js';
export function mountCLSScene(host,options){
 return mountFacilityScene(host,{...options,buildModel:buildCLS,viewFor:clsCamera,minDistance:.004,ariaLabel:'CLS · Linac / BR / SR / BMIT-ID / CT'});
}
