import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {prepareKek,kekRefs} from './pf-kek.js';
import {unit} from './pf-time.js';
import {PF} from './pf-feed.js';
import {bl14World,bl14Direction} from './pf-ring-orbit.js';
import {pfStages,pfState} from './pf-ring.js';
import {pfText,pfReading} from './pf-ring-text.js';
import {pfPlot} from './pf-ring-plots.js';
import {endStages,endState} from './pf-end.js';
import {endText,endReading} from './pf-end-text.js';
import {endPlot} from './pf-end-plots.js';
export const frames=prepareKek(PF,bl14World,bl14Direction);
const ring={...frames.ring,part:'ring',state:pfState,text:pfText,reading:pfReading,plot:pfPlot,
 duration:id=>/-(phase|lap|normal|hybrid|topup|ports|pair|vline|drift|damp)$/.test(id)?34:
 /-(rf1|epu|bend|bpm|tune|three|timing|stabilize|flip|copper|stable|centre|critical|light)$/.test(id)?27:21};
const beam={...frames.optics,part:'end',state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Thermal|Extract|Third|Sino|Back|Slice|Volume|Temp|Turn|Unwrap/.test(id)?34:
 /Match|Asym|Split|Lock|Taper|Phase|Analyse|White|First|Camera|Ramp/.test(id)?27:22};
const groups=[...frames.feedGroups,
 {...ring,system:'capture',ids:pfStages.slice(0,23)},
 {...ring,system:'stored',ids:pfStages.slice(23,42)},
 {...ring,system:'vw',ids:pfStages.slice(42)},
 {...beam,system:'interferometer',ids:endStages.slice(0,18)},
 {...beam,system:'tomography',ids:endStages.slice(18)}
];
const base='https://www2.kek.jp/imss/pf/',papers='https://www.pasj.jp/web_publish/';
export const pf={
 ...routeClock(groups,{focus:[-135,0,-32],direction:unit([.56,1,.68]),distance:744,span:982}),
 id:'pf',name:'PF ring',kicker:'KEK / TSUKUBA / JAPAN',detailLimit:151,
 copy:{
  title:pair('PF ring · Temperature from phase','PF 环 · 从相位读出温度'),
  chart:pair('Photon Factory · BL-14C2','光子工厂 · BL-14C2'),
  overview:pair('Can X-rays map heat in water?','如何用 X 射线看见水温？'),
  about:pair('Follow one electron pulse around the J bend, through the target bypass and into the 2.5 GeV ring. Light from a vertical wiggler splits into two paths at BL-14C2. Compare their phases to see where a water column warms up.','跟随一束电子绕过 J 形弯道，穿过靶旁的直通孔，进入 2.5 GeV 储存环。竖直摆动器发出的光在 BL-14C2 分成两路。比较两束光的相位，重建水柱内的温度分布。'),
  chain:'200 kV → 2.5 GeV → BL-14C2',
  systems:{...frames.systems,capture:pair('PF · CAPTURE','储存环注入与捕获'),stored:pair('PF · STORED BEAM','储存束与补能'),vw:pair('BL-14 · WIGGLER','BL-14 · 竖直摆动器'),interferometer:pair('14C2 · INTERFERENCE','14C2 · 双路干涉'),tomography:pair('PHASE CT','相位层析')},
  captions:{...frames.captions,capture:pair('Model orbit · offset enlarged','模拟轨道 · 横向偏移放大'),stored:pair('Illustrative fill and RF settings','填充与射频示例'),vw:pair('Fitted field · excursion magnified','等效磁场 · 竖直偏移放大'),interferometer:pair('17.8 keV · modeled intensities','17.8 keV · 模拟强度'),tomography:pair('Synthetic projections · 50 angles','合成投影 · 取 50 角度重建')}
 },
 notes:pair('This tour follows the PF transfer line. PF-AR has a separate route. The model fits magnet locations to published layouts. The overview enlarges component widths. The energy programme, time slots, injection offsets and RF settings illustrate one cycle. Three of the four injection kickers form the bump. BL-16 has five separate switching kickers with illustrative positions. The hybrid fill follows a published example, independent of the current schedule. The vertical wiggler uses a three-pole field approximation. The phase CT example uses simulated water at fixed composition and a constant expansion coefficient. Of 500 modeled views over one rotation, the reconstruction uses 50 independent directions. Temperature differences include sampling error and do not specify instrument accuracy.',
 '导览沿 PF 专用输运线前进，PF-AR 另有独立路径。磁铁站位依据公开平面图拟合，总览放大元件宽度。能量曲线、脉冲时隙、注入偏移与射频设置展示一种运行示例。四台注入踢磁铁中三台参与凸轨，BL-16 另设五台快速选光踢铁，站位为示意。混合填充按文献实例绘制，实际以排程为准。竖直摆动器采用等效三磁极模型。相位层析使用成分固定、膨胀系数恒定的模拟水样。旋转一周合成 500 个方向的投影，选其中 50 个独立角度重建。温差含取样误差，不能据此判断仪器精度。'),
 sources:[...kekRefs,['PF · Machine tables',base+'science/publ/pfhl/2022/22hlopro.pdf'],
 ['PF · Lattice','https://proceedings.jacow.org/a04/PAPERS/TUP14014.PDF'],
 ['PF · Injection',papers+'pasj2023/proceedings/PDF/TFSP/TFSP10.pdf'],
 ['Feedback',papers+'pasj2025/proceedings/PDF/WEP0/WEP002.pdf'],
 ['SCW',papers+'pasj2025/proceedings/PDF/WEP0/WEP041.pdf'],
 ['BL-16A',base+'eng/apparatus/bl/bl16a.html'],['BL-16 · 10 Hz','https://doi.org/10.1088/1742-6596/425/13/132017'],['Hybrid fill',base+'science/publ/pfhl/2018/18hlopro.pdf'],
 ['BL-14C',base+'eng/apparatus/bl/bl14c.html'],['Thermal imaging','https://www.nature.com/articles/s41598-018-30443-4'],['Interferometer','https://www.mdpi.com/2076-3417/13/9/5424']],
 additionalPhotons:['pf-epu','pf-mpw','pf-ports','pf-elliptic','pf-flip','pf-sgu',...pfStages.slice(45),...endStages.slice(0,16)],
 noElectrons:['pf-exit',...endStages],photonColour:()=>'#ec9419',
 legendFor(id,l){
  if(/^pf-(clear|past|kick|slope|focus|bend|restore|three|lap|quiet|phase|damp|topup)/.test(id))return [l('Injected','新注入'),'#da701c'];
  if(id==='pf-hybrid')return [l('Isolated bunch','孤立束团'),'#f17318'];
  if(id==='pf-flip')return [l('U16-2','U16-2'),'#7342ac'];
  if(id==='pf-centre')return [l('0 mm','零位'),'#c64453'];
  if(/^pc(Split|Sample|Match|Thermal|Phase|Wedge|Analyse|Lock)/.test(id))return [l('Reference arm','参考臂'),'#8344ce'];
  if(/^pc(Back|Temp|Volume|Slice)/.test(id))return [l('Warmer','高温区'),'#e05d2b'];
  return null;
 },
 loadScene:async n=>{const [{mountPfScene},{mountFacilityScene}]=await Promise.all([import('./pf-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountPfScene(host,opts,mountFacilityScene);}
};
export const mountPf=(host,options)=>mountFacilityTour(host,pf,options);
