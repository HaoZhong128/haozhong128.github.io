import {lclsChapters,lclsNotes,lclsSources,plot,reading} from './lcls-content.js';
import * as clock from './lcls-clock.js';
import {mountFacilityTour} from './facility-tour.js';
const pair=(en,zh)=>({en,zh});
const transport=pair('8 GeV optics · offsets enlarged','8 GeV 光学 · 偏移放大'),fel=pair('Motion enlarged · scaled 1D gain','摆幅放大 · 一维标度增益'),dump=pair('Simulated time–energy images','合成时间与能量分布图');
const config={
 id:'lcls-nc',name:'LCLS · NC',kicker:'SLAC / MENLO PARK / USA',clock,
 chapters:lclsChapters,notes:lclsNotes,sources:lclsSources,plot,reading,
 photonOnly:['cxi'],noElectrons:['cu-uv','nextPulse','hd-photon','sd-photon',...lclsChapters.filter(c=>c.system==='tmo'&&!/Ionize|Shell|Extract|Lens|Converge|Mcp|Phosphor/.test(c.id)).map(c=>c.id)],
 additionalPhotons:['cu-uv','cu-cathode','cu-heater-laser',...lclsChapters.filter(c=>['hd','sd','hu','su','tmo'].includes(c.system)&&!['h-empty','tmoShell','tmoExtract','tmoLens','tmoConverge','tmoMcp'].includes(c.id)).map(c=>c.id)],
 copy:{
 title:pair('LCLS · One linac, two X-ray lasers','LCLS · 一台直线，两条 X 射线激光线'),
 chart:pair('From the copper cathode to two detectors','从铜阴极到两种探测器'),
 overview:pair('Which way does each pulse go?','相邻两发脉冲各去哪里？'),
 about:pair('Follow two successive bunches from the copper linac. The first generates 8 keV X-rays for a diffraction image at CXI. The next takes the other path and produces 480 eV light for an electron camera at TMO. The overview spreads the two beamlines apart.','跟随铜直线送出的相邻两束电子。第一束产生 8 keV 硬 X 射线，在 CXI 拍下衍射图。下一束转入软线，产生 480 eV 光，在 TMO 观察光电子。总览中已放大两线间距。'),
 chain:'Cu → HXR / SXR → CXI / TMO',
 systems:{cu:pair('COPPER LINAC','铜直线'),ht:pair('HARD LINE','硬线输运'),hu:pair('HXR','硬线波荡器'),hd:pair('HXR DIAGNOSTICS','硬线诊断'),cxi:pair('CXI','CXI 实验站'),switch:pair('PULSE B','第二发'),st:pair('SOFT LINE','软线输运'),su:pair('SXR','软线波荡器'),sd:pair('SXR DIAGNOSTICS','软线诊断'),tmo:pair('TMO','TMO 实验站')},
 captions:{cu:pair('Example bunch · time rescaled','束团示例 · 时间缩放'),ht:transport,st:transport,hu:fel,su:fel,hd:dump,sd:dump,cxi:pair('Synthetic diffraction · enlarged sample','合成衍射 · 样品放大'),switch:pair('60 + 60 Hz · example timing','60 + 60 Hz · 分时示例'),tmo:pair('Synthetic events · trajectories enlarged','合成事件 · 轨迹放大')}
 },
 photonColour(id){
  if(/^tmo(Phosphor|Camera|Accumulate|Project|Calibrate|Recover)/.test(id))return '#0bad99';
  return /^(cxi|tmo|cu-uv|cu-cathode)/.test(id)?'#7048cc':'';
 },
 legendFor(id,l){
 if(/^cu-heater/.test(id))return [l('Infrared','红外光'),'#ba3248'];
 if(/^cu-(bc|l2|l3|wake|chirp)/.test(id))return [l('Head','束头'),'#008778'];
 if(/^[hs]-(parallel|collimator|pitch|bend|bump|close|match|focus|rise|correct|level|dogleg|cross|protect|exit|straight)$/.test(id)||id==='s-bypass')return [l('Beam envelope','束流包络'),'#008778'];
 if(/^h-(bypass|diamond|tail)/.test(id))return [l('Seed option','自种子对照'),'#8253bc'];
 if(/^[hs]-(pass|port|kick|bpm|blade)/.test(id))return [l('Other orbit','另一路径'),'#8253bc'];
 if(/^[hs]d-(screen|reference|power)/.test(id))return [l('Reference','参考像'),'#8251c9'];
 if(/^[hs]d-(streak|dispersion)/.test(id))return [l('Head','束头'),'#008778'];
 return null;
 },
 loadScene:async n=>(await import('./lcls-scene.js'+(n?'?retry='+n:''))).mountLCLSScene
};
export const mountLCLS=(host,options)=>mountFacilityTour(host,config,options);
