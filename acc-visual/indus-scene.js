import {mountBranchPanel} from './facility-fork.js';
import {mountFacilityScene} from './facility-scene.js';
import {indusCamera} from './indus-layout.js';
import {buildIndus} from './indus-model.js';
import {indusMap} from './indus-map.js';
export function mountIndusScene(host,options){
 const scene=mountFacilityScene(host,{...options,buildModel:buildIndus,viewFor:indusCamera,minDistance:.000016,ariaLabel:'Indus-2 · 450 / 550 MeV · 2.5 GeV · BL04'});
 return mountBranchPanel(host,scene,options.onSelect,indusMap,'flash-fork');
}
