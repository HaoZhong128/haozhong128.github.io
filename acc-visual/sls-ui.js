import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './sls-time.js';
import {feedStages,feedState} from './sls-feed.js';
import {feedText,feedReading} from './sls-feed-text.js';
import {feedPlot} from './sls-feed-plots.js';
import {slsStages,slsState} from './sls-ring.js';
import {slsText,slsReading} from './sls-ring-text.js';
import {slsPlot} from './sls-ring-plots.js';
import {endStages,endState} from './sls-end.js';
import {endText,endReading} from './sls-end-text.js';
import {endPlot} from './sls-end-plots.js';
import {xilWorld,xilDirection} from './sls-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/-(driver|catch|sat|yin|capture|sector|first|swing|full|exchange|kick|yex|screen|waist|energy|spread|pm|through)$/.test(id)?32:21};
const ring={part:'ring',state:slsState,text:slsText,reading:slsReading,plot:slsPlot,
 duration:id=>/-(bump|reverse|thirds|return|decay|merge|clock|monitor|station|budget|passive|lengthen|xil|swing|interfere)$/.test(id)?35:/-(pair|match|sb|hard|arc|synchronous|quartet|harmonic|period|ev|angle|eu)$/.test(id)?28:22};
const end={part:'end',world:xilWorld,dir:xilDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Image|Select|Orders|Meet|Wave|Sum|Period|Bandwidth|Contrast|Develop|SEM|Edges|Spectrum|Fit|Rough|Check/.test(id)?35:24};
const groups=[
 {...feed,system:'li',ids:feedStages.slice(0,18)},
 {...feed,system:'lb',ids:feedStages.slice(18,27)},
 {...feed,system:'bo',ids:feedStages.slice(27,42)},
 {...feed,system:'br',ids:feedStages.slice(42)},
 {...ring,system:'bump',ids:slsStages.slice(0,7)},
 {...ring,system:'arc',ids:slsStages.slice(7,30)},
 {...ring,system:'rf',ids:slsStages.slice(30,43)},
 {...ring,system:'u70',ids:slsStages.slice(43)},
 {...end,system:'optics',ids:endStages.slice(0,12)},
 {...end,system:'mask',ids:endStages.slice(12,20)},
 {...end,system:'wave',ids:endStages.slice(20,30)},
 {...end,system:'sem',ids:endStages.slice(30)}
];

export const sls={
 ...routeClock(groups,{focus:[-19,0,45],direction:unit([.089,1,.738]),distance:171,span:192}),
 id:'sls-2',name:'SLS 2.0',kicker:'PSI / VILLIGEN / SWITZERLAND',detailLimit:206,
 copy:{
  title:pair("SLS 2.0 · Writing with extreme ultraviolet light","SLS 2.0 · 用极紫外光写入图案"),
  chart:pair("XIL-II · Two-beam exposure","XIL-II · 双束曝光"),
  overview:pair("How does a 64 nm grating print a 32 nm pattern?","64 纳米光栅怎样写出 32 纳米周期的图案？"),
  about:pair("Follow a pulse from the gun through two rings in one tunnel. At XIL-II, bring opposite diffraction orders together on a wafer. Measure the spacing of the printed lines in a simulated electron micrograph.","从电子枪出发，跟随脉冲穿过同一隧道里的两座环。在 XIL-II，让相反方向的两束一级衍射光在晶圆上相遇，再用模拟扫描电镜图测出条纹间距。"),
  chain:'100 MeV → 2.7 GeV → EUV · 13.5 nm',
  systems:{li:pair("LINAC · 100 MeV","直线 · 100 MeV"),lb:pair("LBT · INJECTION","低能输运与注入"),bo:pair("BOOSTER · 3 Hz","增强器 · 3 Hz"),br:pair("BRTL · Y3","高能输运 · Y3"),bump:pair("01L · INJECTION","01L · 注入"),arc:pair("12 × 7BA","12 个七弯单元"),rf:pair("05L + 09L · RF","主腔与谐波腔"),u70:pair("X09LB · U70","X09LB · U70"),optics:pair("XIL-II · EUV","极紫外光路"),mask:pair("MASK · ±1","透射掩模 · ±1"),wave:pair("INTERFERENCE","干涉与曝光"),sem:pair("IMAGE · PITCH","图像与周期")},
  captions:{li:pair("120 ps example · timing enlarged","120 ps 示例 · 时序放大"),lb:pair("Offsets and bends reconstructed","偏移放大 · 偏转角拟合"),bo:pair("Sampled turns · 2.7 GeV","圈数抽样 · 2.7 GeV"),br:pair("Separate pulses · synthetic screens","分别打束 · 模拟屏像"),bump:pair("4 mm bump · 7 mm input","4 mm 凸轨 · 7 mm 入射"),arc:pair("B069 layout · sampled turns","B069 布局 · 圈数抽样"),rf:pair("Bare ring · simplified RF","裸环 · 射频模型简化"),u70:pair("Electron excursions ×1270","电子摆幅放大 1270 倍"),optics:pair("13.5 nm · mirror layout schematic","13.5 nm · 镜位示意"),mask:pair("64 nm pitch · 3 mm gap","64 nm 栅距 · 3 mm 间隙"),wave:pair("Two beams · threshold resist","双束干涉 · 阈值胶模型"),sem:pair("Simulated SEM · 320 × 64","合成电镜图 · 320 × 64")}
 },
 notes:pair("This reconstruction combines the B069 lattice with the four permanent superbends of the commissioning configuration and a 2.7 GeV example. Injector spacings, individual photon ports and mirror stations are approximate. Magnet envelopes, transverse motion and timing change scale. The 480 buckets represent available slots. Screen images show separate pulses. XIL-II uses a two-order interference model and an effective circular source. The dose threshold, edge roughness and micrograph are simulated. Fitted pitch, linewidth and edge variation describe this image alone.","依据 B069 磁格，采用调试阶段的四块永磁高场弯铁和 2.7 GeV 工况。注入器间距、部分光口与反射镜位置为近似重建。磁铁外形、束流偏移和时间按可见度缩放。480 个射频桶表示可用位置，两块诊断屏分别观察不同脉冲。XIL-II 采用两束一级光干涉模型和等效圆形光源。剂量阈值、边缘起伏和电镜图均为模拟，周期、线宽与边缘粗糙度只反映这幅合成图。"),
 sources:[["PSI · Users","https://www.psi.ch/en/sls/calls"],["Gun","https://proceedings.jacow.org/ipac2025/pdf/TUPM016.pdf"],["Injector","https://ados.web.psi.ch/slsnotes/tmeta010189.pdf"],["BRTL","https://ados.web.psi.ch/SLS2/Notes/SLS2-SA81-008-5_BRTL.pdf"],["Screens","https://proceedings.jacow.org/ibic2025/pdf/MOPMO19.pdf"],["B069","https://ados.web.psi.ch/SLS2/Notes/SLS2-SA81-004-17_Lattice.pdf"],["Ring","https://www.psi.ch/en/sls/storage-ring"],["Operation","https://doi.org/10.18429/JACoW-IPAC2026-TUO2M06"],["XIL-II","https://www.psi.ch/en/sls/xil"],["Optics","https://doi.org/10.1117/12.2046459"],["EUV","https://doi.org/10.1080/08940886.2019.1634433"]],
 additionalPhotons:['sls-hard',...slsStages.slice(46),...endStages.slice(0,28)],
 noElectrons:['sls-exit',...endStages],photonColour:id=>endStages.slice(0,13).includes(id)?'#7949ce':endStages.includes(id)?'#c73575':'#e69300',
 legendFor(id,l){
  if(slsStages.slice(0,28).includes(id))return [l('Injected','新注入'),'#df5814'];
  if(endStages.slice(16,27).includes(id))return [l('Other order','另一衍射级'),'#05b9d7'];
  return null;
 },
 loadScene:async n=>{const [{mountSlsScene},{mountFacilityScene}]=await Promise.all([import('./sls-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSlsScene(host,opts,mountFacilityScene);}
};
export const mountSls=(host,options)=>mountFacilityTour(host,sls,options);
