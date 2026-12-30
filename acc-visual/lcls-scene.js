import {mountBranchPanel} from './facility-fork.js';
import {mountFacilityScene} from './facility-scene.js';
import {lclsCamera} from './lcls-layout.js';
import {buildLCLS} from './lcls-model.js';
import {lclsMap} from './lcls-map.js';
export function mountLCLSScene(host,options){
 const scene=mountFacilityScene(host,{...options,buildModel:buildLCLS,viewFor:lclsCamera,minDistance:.000012,ariaLabel:'LCLS · NC · HXR / CXI · SXR / TMO'});
 return mountBranchPanel(host,scene,options.onSelect,lclsMap,'flash-fork');
}
