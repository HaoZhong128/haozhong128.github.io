import {mountBranchPanel} from './facility-fork.js';
import {mountFacilityScene} from './facility-scene.js';
import {flashCamera} from './flash-layout.js';
import {buildFLASH} from './flash-model.js';
export function flashMap(lang){
 const zh=lang==='zh';
 const title=zh?'同一条直线段 · 选择束流去向':'One linac · choose a beam path';
 return '<small>'+title+'</small><div><svg viewBox="0 0 116 96" aria-hidden="true">'+
 '<g stroke-width="2.5" stroke-linecap="round" fill="none"><path stroke="#266ba9" d="M2 16H110"/><path stroke="#008679" d="M25 16C39 16 54 48 71 48H110"/><path stroke="#8353ae" d="M66 47C80 50 83 80 98 80H110"/></g>'+
 '<circle cx="110" cy="16" r="4" fill="#266ba9"/><circle cx="110" cy="48" r="4" fill="#008679"/><circle cx="110" cy="80" r="4" fill="#8353ae"/></svg>'+
 '<button data-route="halo"><b>FLASH1</b> '+(zh?'外种子':'Seeding')+' <span>↗</span></button>'+
 '<button data-route="bcFinal"><b>FLASH2</b> SASE <span>↗</span></button>'+
 '<button data-route="ffBranch"><b>FLASHForward</b> PWFA <span>↗</span></button></div>';
}
export function mountFLASHScene(host,options){
 const scene=mountFacilityScene(host,{...options,buildModel:buildFLASH,viewFor:flashCamera,minDistance:.0001,ariaLabel:'FLASH · Linac / FLASH1 / FLASH2 / FLASHForward / FL26'});
 return mountBranchPanel(host,scene,options.onSelect,flashMap,'flash-fork');
}
