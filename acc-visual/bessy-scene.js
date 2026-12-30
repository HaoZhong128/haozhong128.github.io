import {mountFacilityScene} from './facility-scene.js';
import {bessyCamera} from './bessy-layout.js';
import {buildBessy} from './bessy-model.js';
export function mountBessyScene(host,options){
 return mountFacilityScene(host,{...options,buildModel:buildBessy,viewFor:bessyCamera,minDistance:.0004,ariaLabel:'BESSY II · Linac / BO / SR / UE49 / SPEEM'});
}
