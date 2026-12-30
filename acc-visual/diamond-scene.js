import {mountFacilityScene} from './facility-scene.js';
import {diamondCamera} from './diamond-layout.js';
import {buildDiamond} from './diamond-model.js';
export function mountDiamondScene(host,options){
 return mountFacilityScene(host,{...options,buildModel:buildDiamond,viewFor:diamondCamera,minDistance:.004,ariaLabel:'Diamond · Linac / Booster / SR / I21 / RIXS'});
}
