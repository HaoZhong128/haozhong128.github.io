import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './tls-time.js';
import {feedStages,feedState} from './tls-feed.js';
import {feedText,feedReading} from './tls-feed-text.js';
import {feedPlot} from './tls-feed-plots.js';
import {tlsStages,tlsState} from './tls-ring.js';
import {tlsText,tlsReading} from './tls-ring-text.js';
import {tlsPlot} from './tls-ring-plots.js';
import {endStages,endState} from './tls-end.js';
import {endText,endReading} from './tls-end-text.js';
import {endPlot} from './tls-end-plots.js';
import {mottWorld,mottDirection} from './tls-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/-(sweep|modulate|bunch|cells|slip|sixty|parallel|kicker|bucket|ring|white|tracking|loss|full|bump|gapkick|fast|cross|sep|log|achromat|dump|lift|rise|sleeve|level|match|wall|merge)$/.test(id)?34:22};
const ring={part:'ring',state:tlsState,text:tlsText,reading:tlsReading,plot:tlsPlot,
 duration:id=>/-(field|sw60)$/.test(id)?46:/-(clear|slope|three|bump|match|dispersion|tba|lattice|bell|phase|ports|balance|first|decay|merge|train|move|pattern|pole|swing|tangent|period|overlap|coherent|spectrum|select|port)$/.test(id)?34:23};
const end={part:'end',world:mottWorld,dir:mottDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Grating|Dispersion|Exit|Mag|Hole|Pass|Hemi|Disperse|Slot|Target|Scatter|Loss|Counters|Flip|Second|Cross|Scale|Scan|Up|Down|Double|Final|Check|Close/.test(id)?35:24};
const groups=[
 {...feed,system:'gun',ids:feedStages.slice(0,13)},
 {...feed,system:'inj',ids:feedStages.slice(13,19)},
 {...feed,system:'bo',ids:feedStages.slice(19,36)},
 {...feed,system:'ext',ids:feedStages.slice(36,43)},
 {...feed,system:'bt',ids:feedStages.slice(43,54)},
 {...feed,system:'high',ids:feedStages.slice(54)},
 {...ring,system:'shot',ids:tlsStages.slice(0,7)},
 {...ring,system:'arc',ids:tlsStages.slice(7,23)},
 {...ring,system:'rf',ids:tlsStages.slice(23,32)},
 {...ring,system:'fill',ids:tlsStages.slice(32,40)},
 {...ring,system:'u5',ids:tlsStages.slice(40)},
 {...end,system:'sgm',ids:endStages.slice(0,9)},
 {...end,system:'fe',ids:endStages.slice(9,19)},
 {...end,system:'mott',ids:endStages.slice(19,30)},
 {...end,system:'spin',ids:endStages.slice(30)}
];

export const tls={
 ...routeClock(groups,{focus:[-23,-.5,31],direction:unit([.53,1,.62]),distance:132,span:176}),
 id:'tls',name:'TLS',kicker:'NSRRC / HSINCHU',detailLimit:86,
 copy:{
  title:pair("TLS · Reading spin from a pair of counters","TLS · 用左右计数分辨自旋"),
  chart:pair("09A2 · Spin-resolved photoemission","09A2 · 自旋分辨光电子谱"),
  overview:pair("How do two counters reveal electron spin?","怎样从左右两路计数分辨电子自旋？"),
  about:pair("Follow 25 bunches up to the storage ring. Pick out 265 eV light at 09A2, then reverse the magnetization of an iron film to separate a spin signal from a detector imbalance.","跟随 25 个束团上行至储存环。在 09A2 选出 265 eV 光子，翻转铁膜的磁化方向，区分自旋信号与探测效率差异。"),
  chain:'50 MeV → 1.5 GeV → U50 · Fe 3s',
  systems:{gun:pair("GUN · 50 MeV","电子枪至 50 MeV"),inj:pair("BOOSTER ENTRY","增强器注入"),bo:pair("BOOSTER · 10 Hz","增强器 · 10 Hz"),ext:pair("EXTRACTION","单圈引出"),bt:pair("BTS · OPTICS","输运线光学"),high:pair("BTS · +4.15 m","跨层输运 · +4.15 m"),shot:pair("TOP-UP","恒流注入"),arc:pair("TLS · TBA","储存环 · 三弯铁"),rf:pair("SRF · 499.654 MHz","超导射频 · 499.654 MHz"),fill:pair("FILL PATTERN","填充图样"),u5:pair("U50 · 265 eV","U50 · 265 eV"),sgm:pair("09A2 · U5-SGM","09A2 · 球面光栅"),fe:pair("Fe 3s · HA150","Fe 3s · 半球分析器"),mott:pair("MOTT · 23 keV","莫特散射 · 23 keV"),spin:pair("SPIN SPECTRA","自旋分辨谱")},
  captions:{gun:pair("Timing and slips enlarged","时间和相位差放大"),inj:pair("Off-axis beam enlarged","离轴入射放大"),bo:pair("Sampled turns · ideal ramp","圈数抽样 · 理想升能曲线"),ext:pair("Slow bump and fast kick","慢凸轨与快冲击"),bt:pair("Synthetic monitor signals","合成诊断信号"),high:pair("Vertical bends · offsets enlarged","竖直偏转 · 偏移放大"),shot:pair("Two trajectories · local offsets","两条轨迹 · 局部偏移"),arc:pair("Nominal optics","名义光学结构"),rf:pair("Bend losses only","仅计主弯铁辐射损失"),fill:pair("Illustrative bucket addresses","桶地址取示例值"),u5:pair("Transverse motion ×632","电子横向位移 ×632"),sgm:pair("Approximate geometry","光路几何示意"),fe:pair("Visiting spectrometer","外接谱仪示例"),mott:pair("Synthetic counts · two polarities","合成计数 · 正反磁化"),spin:pair("Synthetic Fe 3s spectrum","合成 Fe 3s 谱")}
 },
 notes:pair("The two rings and elevation change constrain the route. Transfer distances, timing, optical functions and magnet gap motion are illustrative. The visiting HA150 and Mott setup illustrates a published experiment, distinct from the resident R3000. The Fe 3s counts, peaks and monitor readings are synthetic. The spin reconstruction assumes a calibrated analyzing power and stable detector efficiencies.","两环与高差约束输运路径，元件间距、时间、光学函数和磁隙调节为示意。选用文献中的 HA150 和莫特外接配置演示，09A2 常驻仪器为 R3000。铁 3s 谱、左右计数与束流监测读数均为合成数据，自旋反演假定分析本领已标定且探测效率稳定。"),
 sources:[["NSRRC","https://www.nsrrc.org.tw/english/accelerator.aspx"],["TLS","https://tls.nsrrc.org.tw/page.aspx?lang=en&pid=162"],["BTS","https://proceedings.jacow.org/p91/PDF/PAC1991_2697.PDF"],["Injection","https://proceedings.jacow.org/IPAC2014/papers/mopro094.pdf#page=2"],["Lattice","https://github.com/atcollab/MML/blob/master/machine/TLS/StorageRing/tlslattice.asv"],["SRF","https://proceedings.jacow.org/srf2025/pdf/MOP03.pdf"],["Fill","https://proceedings.jacow.org/ipac2023/pdf/THPA034.pdf#page=3"],["SWLS","https://journals.iucr.org/s/issues/2007/04/00/fh5373/index.html"],["SW60","https://www.nsrrc.org.tw/NsrrcWebSystem/UPLOADS/CHINESE/PUBLISH_YEARLY/2003~2004/28.pdf#page=4"],["09A2","https://tls.nsrrc.org.tw/bd_page.aspx?lang=en&pid=1242&port=09A2"],["SGM","https://journals.iucr.org/s/issues/1998/03/00/ki3249/ki3249.pdf#page=2"],["Mott","https://ir.lib.nycu.edu.tw/server/api/core/bitstreams/f6c9649e-ba70-4b33-8887-0537d1dffabd/content#page=2"]],
 additionalPhotons:['tls-three','tls-swls','tls-sw60','tls-ports',...tlsStages.slice(43),...endStages.slice(0,13)],
 noElectrons:['tls-port',...endStages.slice(0,12),...endStages.slice(28)],photonColour:()=>'#d08b06',
 legendFor(id,l){
  if(tlsStages.slice(0,7).includes(id))return [l('Injected','新注入'),'#df5814'];
  if(endStages.slice(12,28).includes(id))return [l('Photoelectron','光电子'),'#146ab9'];
  return null;
 },
 loadScene:async n=>{const [{mountTlsScene},{mountFacilityScene}]=await Promise.all([import('./tls-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountTlsScene(host,opts,mountFacilityScene);}
};
export const mountTls=(host,options)=>mountFacilityTour(host,tls,options);
