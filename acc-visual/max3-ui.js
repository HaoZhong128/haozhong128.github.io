import {mountFacilityTour} from './facility-tour.js';
import {R3} from './maxiv-orbit.js';
import {tour,pair,linacLegend,lab,commonSources} from './maxiv-tour.js';
import {largeStages,largeState} from './maxiv-large.js';
import {largeText,largeReading} from './maxiv-large-text.js';
import {largePlot} from './maxiv-large-plots.js';
import {nanoWorld,nanoDirection} from './maxiv-large-orbit.js';
import {nanoStages,nanoState} from './maxiv-nano.js';
import {nanoText,nanoReading} from './maxiv-nano-text.js';
import {nanoPlot} from './maxiv-nano-plots.js';
const ring={system:'r3',ids:largeStages,state:largeState,text:largeText,reading:largeReading,plot:largePlot,world:R3.world,
 duration:id=>/-(lap|cell|passive|rf|balance|select)$/.test(id)?34:/-(train|buckets|refill|damp|close|add|five|ports)$/.test(id)?28:21};
export const nanoToSite=p=>R3.world(nanoWorld(p));
const station={system:'nano',ids:nanoStages,state:nanoState,text:nanoText,reading:nanoReading,plot:nanoPlot,world:nanoToSite,dir:nanoDirection,
 duration:id=>id==='nano-raster'?52:id==='nano-solve'?36:/-(image|delivery|flight|return)$/.test(id)?31:/-(step|row|back|modulus|fixed|stitch|phase|check)$/.test(id)?25:21};
const eh1=lab+'beamlines/nanomax/imaging-station/';
export const max3={
 ...tour(R3,ring,station),id:'max-iv-3',name:'MAX IV · 3 GeV',
 copy:{
  title:pair('MAX IV · 3 GeV to NanoMAX','MAX IV · 从 3 GeV 环到 NanoMAX'),
  chart:pair('From the second extraction to a phase image','从第二处引出到相位成像'),
  overview:pair('How can diffraction reveal a sample?','如何从衍射图还原样品？'),
  about:pair('Stay in the linac past the first extraction ramp. Follow the 3 GeV bunch into the larger ring and watch its light focus onto a test pattern at NanoMAX. Combine 49 overlapping exposures to recover the pattern and the phase shift it causes.','越过第一座引出坡道，跟随束团继续加速到 3 GeV，进入大环。观察 NanoMAX 如何把光聚焦在测试图案上，再用 49 次相互重叠的曝光还原图案和它引起的相位变化。'),
  chain:'Linac → R3 → NanoMAX · EH1',
  systems:{linac:pair('LINAC / TR3','直线与 TR3'),r3:pair('3 GeV RING','3 GeV 环'),nano:pair('NANOMAX · EH1','NanoMAX · EH1 站')},
  captions:{linac:pair('Example pulse · time rescaled','脉冲示例 · 时间缩放'),r3:pair('Model orbit · motion enlarged','计算轨道 · 摆动放大'),nano:pair('Synthetic scan · features enlarged','合成扫描 · 细节放大')}
 },
 notes:pair('The site view widens the hardware and uses a common illustrative length for the nine other ports. Ring spacing, individual linac stations, RF positions and the kicker location follow published layouts and estimates. The 300 mA refill example uses a historical operating point. The energy balance is for the bare ring. The oscillation is enlarged 4,700 times in 3D. Optical paths use ideal mirrors and crystals. The 47.2 nm spot is a design value. Sample motion, features and beam size are enlarged separately. A known probe and a simulated test pattern generate the 49 diffraction frames. The display sets zero phase using the clear centre. Only relative phases can be recovered.',
 '总览加粗了硬件，另外九处光口统一使用示意长度。环间距、各直线站点、射频与踢铁位置依照公开布局估算。300 mA 补注选用历史运行点，能量收支按裸环计算。三维波荡轨迹放大 4,700 倍，光路按理想反射镜和晶体计算。47.2 nm 是设计焦斑尺寸。样品位移、细节和光斑大小分别放大。用已知探针和模拟测试图案生成 49 幅衍射图，重建只能确定相对相位，显示时以透明中心为零。'),
 sources:[['MAX IV · 3 GeV',lab+'accelerators/3-gev-storage-ring/'],...commonSources,
  ['MAX IV · Magnet blocks','https://pmc.ncbi.nlm.nih.gov/articles/PMC4181640/'],
  ['MAX IV · Multipole injection','https://pmc.ncbi.nlm.nih.gov/articles/PMC8127363/'],
  ['MAX IV · RF systems','https://proceedings.jacow.org/ipac2017/papers/thpab135.pdf'],
  ['NanoMAX · Optical layout','https://journals.iucr.org/s/issues/2021/06/00/ye5008/index.html'],
  ['NanoMAX · EH1 mirrors',eh1+'optics/'],['NanoMAX · EH1 detector',eh1+'hardware/'],
  ['Maiden & Rodenburg · Ptychography','https://www.sciencedirect.com/science/article/pii/S0304399109001284']],
 noElectrons:nanoStages,
 additionalPhotons:['r3-soft','r3-unit','r3-loss','r3-ports','r3-select',...largeStages.slice(38),...nanoStages.slice(0,35)],
 photonColour:id=>id.startsWith('nano-')?'#e59408':'#e89409',
 legendFor(id,l){
  if(largeStages.indexOf(id)>=0&&largeStages.indexOf(id)<18||id==='r3-refill')return [l('Injected','注入电子'),'#d95817'];
  if(/^r3-(period|slip|harmonic|add)/.test(id))return [l('Wave field','辐射场'),'#7140b2'];
  if(/^nano-(step|row|pair-frame|raster)/.test(id))return [l('Scan','扫描'),'#07a7b7'];
  return linacLegend(id,l);
 },
 loadScene:async n=>{const [{mountMax3Scene},{mountFacilityScene}]=await Promise.all([import('./max3-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountMax3Scene(host,opts,mountFacilityScene);}
};
export const mountMax3=(host,options)=>mountFacilityTour(host,max3,options);
