import {clsChapters,clsNotes,clsSources,plot,reading} from './cls-content.js';
import * as clock from './cls-time.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh});
const config={
 inside:{rampBR:.53,current:.52,clock:.52},
 dualStages:['poles','wiggle','spectrum','accept'],
 experimentPhotons:['cell','attenuation','scintillator','rotation','sinogram'],
 id:'cls',name:'CLS',kicker:'CANADIAN LIGHT SOURCE / SASKATOON',clock,
 chapters:clsChapters,notes:clsNotes,sources:clsSources,plot,reading,
 copy:{
  title:pair('CLS · Inside a battery','CLS · 看见电芯内部'),
  chart:pair('Electron transport, BMIT-ID and a synthetic CT scan','电子输运、BMIT-ID 光束线与合成 CT 扫描'),
  overview:pair('From below ground to a cross section','从地下直线到电芯横截面'),
  about:pair('Trace an electron pulse from the underground linac to both rings. Switch to the hard X-rays from S05 and watch hundreds of views combine into a slice through a wound battery.','从地下直线加速器出发，跟随电子脉冲依次进入两环。在 S05 转向硬 X 射线，看不同角度的透射图如何重建电芯的卷绕截面。'),
  chain:'Linac → BR → SR → BMIT-ID → CT',
  systems:{injector:pair('INJECTOR','注入器'),rings:pair('BOOSTER / SR','增强器与储存环'),optics:pair('S05 / BMIT-ID','扭摆器与光束线'),experiment:pair('SOE1 / CT','实验站与断层成像')},
  captions:{injector:pair('2026 setting · local scales enlarged','2026 年供束示例 · 局部放大'),rings:pair('Orbit offsets and turns rescaled','轨道偏移与圈数示意缩放'),optics:pair('Sample rays · angles enlarged','光线抽样 · 角度示意放大'),experiment:pair('Synthetic CT · 180 views','模拟断层扫描 · 180 个角度')}
 },
 legendFor(id,l){
  if(id==='spb'||id==='fbu')return [l('Later electrons','较晚电子'),'#00877d'];
  if(['ecs','rotate'].includes(id))return [l('Lower momentum','低动量电子'),'#00877d'];
  if(['kickers','inject','damp','current'].includes(id))return [l('Stored beam','已储存束流'),'#00877d'];
  if(['filters','aperture'].includes(id))return [l('20 keV probe','20 keV 示意光'),'#784bc3'];
  if(id==='offset'||id==='laue')return [l('Straight through','未衍射白光'),'#d63a4d'];
  if(id==='scintillator'||id==='camera')return [l('Visible light','可见光'),'#31cb94'];
  return null;
 },
 loadScene:async n=>(await import('./cls-scene.js'+(n?'?retry='+n:''))).mountCLSScene
};
export const mountCLS=(host,options)=>mountFacilityTour(host,config,options);
