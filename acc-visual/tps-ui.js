import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './tps-time.js';
import {feedStages,feedState} from './tps-feed.js';
import {feedText,feedReading} from './tps-feed-text.js';
import {feedPlot} from './tps-feed-plots.js';
import {tpsStages,tpsState} from './tps-ring.js';
import {tpsText,tpsReading} from './tps-ring-text.js';
import {tpsPlot} from './tps-ring-plots.js';
import {endStages,endState} from './tps-end.js';
import {endText,endReading} from './tps-end-text.js';
import {endPlot} from './tps-end-plots.js';
import {powderWorld,powderDirection} from './tps-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/-(shpb|velocity|arrival|primary|final|sync|thin|profile|area|switch|spec|disp|slit|accept|inject|bpm|nine|petra|three|rotate|invert|capture|rings|sine|gain|radiate|balance|top|buckets|gap|ke2|separate|reverse|align|knife|merge)$/.test(id)?34:22};
const ring={part:'ring',state:tpsState,text:tpsText,reading:tpsReading,plot:tpsPlot,
 duration:id=>/-(join|k3|k4|bump|achromat|dba|long9|focus|waist|replica|epu66|station|cell|phase|s2rf|energy|tandem|ports|balance|first|decay|merge|hybrid|multi|pole|swing|tangent|slip|odd|fifth|overlap|coherent|spectrum|cone|port)$/.test(id)?34:23};
const end={part:'end',world:powderWorld,dir:powderDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/DCM|Offset|HCM|HFM|Circle|Grains|Bragg|Cone|Strip|Coverage|Fit|Zero|Resolution|Swap|Missing|Shift|Merge|Profile|Peak|Spacing|Lattice|Domain|Strain|Remove|Linear|Size|Slope|Validate|Close/.test(id)?35:24};
const groups=[
 {...feed,system:'li',ids:feedStages.slice(0,19)},
 {...feed,system:'lt',ids:feedStages.slice(19,38)},
 {...feed,system:'bo',ids:feedStages.slice(38,52)},
 {...feed,system:'acc',ids:feedStages.slice(52,60)},
 {...feed,system:'bt',ids:feedStages.slice(60)},
 {...ring,system:'inj',ids:tpsStages.slice(0,5)},
 {...ring,system:'arc',ids:tpsStages.slice(5,24)},
 {...ring,system:'id',ids:tpsStages.slice(24,32)},
 {...ring,system:'rf',ids:tpsStages.slice(32,46)},
 {...ring,system:'fill',ids:tpsStages.slice(46,53)},
 {...ring,system:'cu',ids:tpsStages.slice(53)},
 {...end,system:'bl',ids:endStages.slice(0,11)},
 {...end,system:'ref',ids:endStages.slice(11,22)},
 {...end,system:'scan',ids:endStages.slice(22,31)},
 {...end,system:'fit',ids:endStages.slice(31)}
];

export const tps={
 ...routeClock(groups,{focus:[-26,0,103],direction:unit([.187,1,.84]),distance:303,span:357}),
 id:'tps',name:'TPS',kicker:'NSRRC / HSINCHU',detailLimit:407,
 copy:{
  title:pair("TPS · The width of a diffraction peak","TPS · 衍射峰宽背后的信息"),
  chart:pair("19A1 · High-resolution powder diffraction","19A1 · 高分辨粉末衍射"),
  overview:pair("Why do diffraction peaks broaden?","衍射峰为什么会展宽？"),
  about:pair("Follow the 3 GeV beam from the inner booster to the storage ring. Select the fifth harmonic of CU15, rotate a powder sample and use two exposures to distinguish small coherent domains from strain.","跟随 3 GeV 电子从内侧增强器注入储存环。选取 CU15 的五次谐波，旋转粉末样品，合并两次曝光，分辨相干畴尺寸和微应变对峰宽的影响。"),
  chain:'150 MeV → 3 GeV → 19A1 · 16 keV',
  systems:{li:pair("LINAC · 150 MeV","直线 · 150 MeV"),lt:pair("LTB / LTD","注入与诊断支路"),bo:pair("BOOSTER · 9BA","增强器 · 九弯铁"),acc:pair("3 Hz · RAMP","3 Hz 升能"),bt:pair("BTS · 3 GeV","输运线 · 3 GeV"),inj:pair("01 · TOP-UP","01 · 恒流注入"),arc:pair("DBA · DOUBLE WAIST","双弯铁与双束腰"),id:pair("INSERTION DEVICES","插入件"),rf:pair("SRF · 29 / 35","超导射频 · 29 / 35"),fill:pair("864 BUCKETS","864 个射频桶"),cu:pair("CU15 · 16 keV","CU15 · 16 keV"),bl:pair("19A1 · Si(111)","19A1 · 双晶"),ref:pair("LaB₆ · REFERENCE","LaB₆ 标定"),scan:pair("Si · MYTHEN 18K","硅粉 · MYTHEN 18K"),fit:pair("SIZE & STRAIN","畴尺寸与微应变")},
  captions:{li:pair("Phase differences enlarged","相位差放大"),lt:pair("Separate pulses · synthetic screens","不同脉冲 · 模拟荧光屏"),bo:pair("Single RF bucket · selected turns","一个射频桶 · 圈数抽样"),acc:pair("Cycle time compressed","升能时间压缩"),bt:pair("Reconstructed transfer geometry","输运布局按图重建"),inj:pair("Incoming and stored offsets","注入与储存束流的偏移"),arc:pair("Optics matched to tunes","光学函数匹配工作点"),id:pair("Representative ports","代表性出光口"),rf:pair("Two stations · bend losses only","两站补能 · 仅计弯铁辐射"),fill:pair("Example timing patterns","填充时序示例"),cu:pair("Transverse motion ×2987","横向位移 ×2987"),bl:pair("Offsets and curvature enlarged","偏移和曲率放大"),ref:pair("Simulated reference peaks","合成标定峰"),scan:pair("Two synthetic exposures","两次合成曝光"),fit:pair("Gaussian widths · 2 test peaks","高斯峰宽 · 两个验证峰")}
 },
 notes:pair("The model uses concentric rings. Transfer geometry, beam offsets, detector mounts and time scales are schematic. Magnet widths are enlarged in distant views. Fourteen selected devices illustrate 13 axes. Grey markers 31A and 47A refer to devices listed on the machine status page. The beamline pages mark them under construction. Check the user schedule for access. Both LaB₆ and silicon counts are synthetic. The Gaussian model uses 12 peaks and checks two more. The inferred size refers to coherent domains, which may be smaller than powder grains.","模型按两环同心绘制。输运线布局、束流偏移、探测器安装和时间尺度为示意，远景放大磁铁宽度。选取 14 台插入件演示 13 条光轴。灰色的 31A、47A 仅表示机器状态页列有相应设备，光束线网页标注为建设中。实际开放情况以排程为准。LaB₆ 和硅粉计数均为合成数据。高斯模型用 12 个峰拟合，另取两个峰检验。反演的尺度是相干畴尺寸，可能小于粉粒直径。"),
 sources:[["Gaps","https://statusweb.nsrrc.org.tw/"],["IPAC26","https://www.ipac26.org/prepress/pdf/TUP7647.pdf"],["CU15 · PRAB","https://doi.org/10.1103/PhysRevAccelBeams.27.023501"],["NSRRC","https://www.nsrrc.org.tw/english/acceleratorTPS.aspx"],["Linac","https://www.nsrrc.org.tw/NsrrcWebSystem/UPLOADS/CHINESE/PUBLISH_YEARLY/2025/7d76e269b7.pdf"],["Booster","https://proceedings.jacow.org/ipac2025/pdf/WEPM033.pdf"],["BTS","https://proceedings.jacow.org/ipac2019/papers/tuprb081.pdf"],["Optics","https://www.nsrrc.org.tw/english/organizationDetail.aspx?Dept_UID=26"],["SRF","https://proceedings.jacow.org/ipac2024/pdf/THPG06.pdf#page=1"],["CU15","https://www.nsrrc.org.tw/NsrrcWebSystem/UPLOADS/CHINESE/PUBLISH_YEARLY/2018/0846464272.pdf#page=2"],["19A1","https://tpsbl.nsrrc.org.tw/bd_page.aspx?lang=en&pid=1103&port=19A"],["MYTHEN","https://media.dectris.com/Technical_Documentation-MYTHEN-V2.pdf#page=10"],["LaB₆","https://www.nist.gov/publications/certification-standard-reference-material-660c-powder-diffraction"]],
 additionalPhotons:['tps-ports','tps-epu66','tps-epu168',...tpsStages.slice(57),...endStages.slice(0,28)],
 noElectrons:['tps-port',...endStages],photonColour:()=>'#dd8b06',
 legendFor(id,l){
  if(tpsStages.slice(0,5).includes(id))return [l('Injected','新注入'),'#df5814'];
  if(endStages.slice(5,8).includes(id))return [l('Transmitted','透射分量'),'#de3d72'];
  if(['tps-overlap','tps-coherent','tps-cone'].includes(id))return [l('Off axis','偏轴分量'),'#c64453'];
  if(id!=='pdSwap'&&endStages.slice(15,28).includes(id))return [l('Diffracted','衍射光'),'#8944bf'];
  return null;
 },
 loadScene:async n=>{const [{mountTpsScene},{mountFacilityScene}]=await Promise.all([import('./tps-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountTpsScene(host,opts,mountFacilityScene);}
};
export const mountTps=(host,options)=>mountFacilityTour(host,tps,options);
