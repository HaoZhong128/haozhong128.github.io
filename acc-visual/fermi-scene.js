import {mountBranches} from './fermi-branches.js';
import {mountFacilityScene} from './facility-scene.js';
import {fermiCamera} from './fermi-layout.js';
import {buildFERMI} from './fermi-model.js';
export function mountFERMIScene(host,options){
 const scene=mountFacilityScene(host,{...options,buildModel:buildFERMI,viewFor:fermiCamera,minDistance:.001,ariaLabel:'FERMI · Linac / FEL-1 / FEL-2 / PADReS / TIMER'});
 return mountBranches(host,scene,options.onSelect);
}
