import {mountBranchPanel} from './facility-fork.js';
import {mountFacilityScene} from './facility-scene.js';
import {hlsCamera} from './hls-layout.js';
import {buildHLS} from './hls-model.js';
import {ring,C} from './hls-orbit.js';
import {pattern,bucketAt,slot} from './hls-injection.js';
export function hlsMap(lang){
 const zh=lang==='zh';
 const spots=pattern.map((on,i)=>{
  const [x,,z]=ring.at(bucketAt(i)),c=!on?'#fff':i===slot?'#eb8117':i===40?'#008578':'#206ab2';
  return '<circle cx="'+(51+x*3.88)+'" cy="'+(48+z*3.88)+'" r="2.15" fill="'+c+'" stroke="'+(on?c:'#a0b3c6')+'"/>';
 });
 const title=zh?'45 个射频桶 · 35 ＋ 2 束团':'45 RF buckets · 35 + 2 bunches';
 return '<small>'+title+'</small><div><svg viewBox="0 0 102 96" aria-hidden="true">'+spots.join('')+
 '<text x="51" y="47" fill="#214e74" text-anchor="middle" font-weight="600" font-size="13">500</text><text x="51" y="60" text-anchor="middle" fill="#547086" font-size="10">mA</text></svg>'+
 '<button data-route="bump"><b>'+ (zh?'恒流注入':'Top-up')+'</b> '+(zh?'四踢铁':'K1–K4')+' <span>↗</span></button>'+
 '<button data-route="lightMap"><b>BL03U</b> '+(zh?'光源':'VUV')+' <span>↗</span></button>'+
 '<button data-route="tofReactor"><b>TOF</b> m/z 40 <span>↗</span></button></div>';
}
export function mountHLSScene(host,options){
 const scene=mountFacilityScene(host,{...options,buildModel:buildHLS,viewFor:hlsCamera,minDistance:.000018,ariaLabel:'HLS-II · 800 MeV / 35 + 2 / BL03U / TOF'});
 return mountBranchPanel(host,scene,options.onSelect,hlsMap,'flash-fork');
}
