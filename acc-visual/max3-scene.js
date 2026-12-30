import {max3,nanoToSite} from './max3-ui.js';
import {R3} from './maxiv-orbit.js';
import {buildLarge} from './maxiv-large-view.js';
import {nanoDirection} from './maxiv-large-orbit.js';
import {prepareReconstruction} from './maxiv-nano-imaging.js';
import {nanoPath} from './maxiv-nano.js';
import {buildNano} from './maxiv-nano-view.js';
import {buildSite,mountSite} from './maxiv-site.js';
const ring={system:'r3',build:buildLarge,world:R3.world};
const station={system:'nano',name:'NanoMAX',ports:'r3-ports',ringChapter:'r3-buckets',start:'nano-heat',sample:'nano-star',world:nanoToSite,dir:nanoDirection,path:nanoPath,build:buildNano};
export const buildMax3=kit=>buildSite(kit,R3,max3.clock,ring,station);
export const mountMax3Scene=(host,options,mount)=>{
 const scene=mountSite(host,options,max3,R3,station,buildMax3,mount);
 const cancel=prepareReconstruction();
 return {...scene,dispose(){cancel();scene.dispose();}};
};
