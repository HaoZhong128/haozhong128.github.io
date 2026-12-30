import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './sx-time.js';
import {feedStages,softFeedStages,hardFeedStages,feedState} from './sx-feed.js';
import {feedText,feedReading} from './sx-feed-text.js';
import {feedPlot} from './sx-feed-plots.js';
import {softStages,hardStages,felState} from './sx-fel.js';
import {felText,felReading} from './sx-fel-text.js';
import {felPlot} from './sx-fel-plots.js';
import {endStages,endState} from './sx-end.js';
import {endText,endReading} from './sx-end-text.js';
import {endPlot} from './sx-end-plots.js';
import {sbpWorld,sbpDirection} from './sx-fel-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/-(drive|cathode|bunch|overlap|mix|phase|linear|head|r56|compress|current|sled|cell|bypass|l3|output|streak|image|new|switch|kick|dba|csr|cancel|trim|iso|off|view|match)$/.test(id)?33:22};
const fel={part:'fel',state:felState,text:felText,reading:felReading,plot:felPlot,
 duration:id=>id==='sx-return'?46:/-(laser|phase|shear|stripe|memory|refold|second|wave|shift|echo|comb|harmonic|wiggle|phaseLock|train|bank|sase|noise|beat|density|micro|growth|spectrum|sat|streak|screen|reconstruct|exit)$/.test(id)?35:23};
const end={part:'end',world:sbpWorld,dir:sbpDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Monitor|PM2|Ruling|Split|Vertical|Horizontal|Spheres|Weights|Envelope|Pair|Phase|Sum|Stop|Image|Mask|Solve|Log|Samples|Fit|Intensity|Check|Close/.test(id)?36:24};
const groups=[
 {...feed,system:'gun',ids:feedStages.slice(0,16)},
 {...feed,system:'bc',ids:feedStages.slice(16,26)},
 {...feed,system:'linac',ids:feedStages.slice(26,40)},
 {...feed,system:'fork',ids:feedStages.slice(40)},
 {...feed,system:'dba',ids:softFeedStages.slice(0)},
 {...fel,system:'echo',ids:softStages.slice(0,17)},
 {...fel,system:'seed',ids:softStages.slice(17,28)},
 {...fel,system:'out',ids:softStages.slice(28)},
 {...feed,system:'bypass',ids:hardFeedStages.slice(0)},
 {...fel,system:'sase',ids:hardStages.slice(0,21)},
 {...fel,system:'diag',ids:hardStages.slice(21)},
 {...end,system:'opt',ids:endStages.slice(0,13)},
 {...end,system:'gold',ids:endStages.slice(13,22)},
 {...end,system:'ccd',ids:endStages.slice(22,30)},
 {...end,system:'width',ids:endStages.slice(30)}
];

export const sx={
 ...routeClock(groups,{focus:[268,0,27],direction:unit([.394,1,.736]),distance:585,span:759}),
 id:'sxfel',name:'SXFEL',kicker:'SARI / SHANGHAI / CHINA',detailLimit:233,
 copy:{
  title:pair("SXFEL · From an electron echo to a diffraction pattern","SXFEL · 从电子回波到单脉冲衍射"),
  chart:pair("CSI · Single-shot focus","CSI · 单脉冲焦斑"),
  overview:pair("How wide is one soft X-ray pulse at the focus?","一发软 X 射线的焦斑有多宽？"),
  about:pair("See how two laser modulations create a density echo on SUD. Return to the switch and follow a different pulse along SBP. At CSI, infer the width of a 520 eV focus from the interference of seven gold nanospheres.","在 SUD 观察两次激光调制怎样产生电子密度回波。回到分束点，跟随另一个脉冲进入 SBP。在 CSI 通过七颗金纳米球产生的干涉图样，推算 520 eV 软 X 射线的焦斑宽度。"),
  chain:'1.35 GeV · SUD 5.78 nm · SBP 520 eV',
  systems:{gun:pair("RF GUN · L0","电子枪与 L0"),bc:pair("L1 · BC1","L1 与一级压缩"),linac:pair("C-BAND · L2 / L3","C 波段加速"),fork:pair("BEAM TRANSPORT","束流输运"),dba:pair("SUD · DOGLEG","SUD · 平移输运"),echo:pair("EEHG · 266 nm","回声谐波产生"),seed:pair("U30 · 5.78 nm","U30 · 5.78 nm"),out:pair("SUD · DUMP","SUD · 电子终止线"),bypass:pair("SBP · STRAIGHT","SBP · 直通"),sase:pair("SASE · IVU16","自放大自发辐射"),diag:pair("SBP · DIAGNOSTICS","SBP · 束流诊断"),opt:pair("CSI · 520 eV","CSI · 520 eV"),gold:pair("Au · 200 nm","金球 · 200 nm"),ccd:pair("CCD · 15 µm","CCD · 15 µm"),width:pair("FOCAL SPOT","焦斑尺寸")},
  captions:{gun:pair("Pulse duration enlarged","脉宽放大"),bc:pair("Example · 600 pC","600 pC 示例"),linac:pair("1.35 GeV · BC2 off","1.35 GeV · BC2 旁路"),fork:pair("Diagnostic shots are separate","诊断束流单独引出"),dba:pair("Transverse offsets enlarged","横向偏移放大"),echo:pair("Momentum mapped to height","高度表示动量偏差"),seed:pair("46th harmonic · motion ×732","46 次谐波 · 电子摆幅 ×732"),out:pair("Selected seeded mode","种子模式示例"),bypass:pair("Separate pulse · kick off","另一个脉冲 · 不偏转"),sase:pair("Shot noise · motion ×1760","散粒噪声 · 电子摆幅 ×1760"),diag:pair("Synthetic deflection screen","偏转屏合成数据"),opt:pair("Direct branch · mirrors enlarged","直通支路 · 反射镜放大"),gold:pair("Known sphere coordinates","已知金球位置"),ccd:pair("Simulated counts · masked centre","模拟计数 · 中央遮挡"),width:pair("Six points fitted · one checked","六点拟合 · 一点检验")}
 },
 notes:pair("The directory lists the 1.5 GeV design value. Both examples use 1.35 GeV. The pulse shape, 36% gas transmission and screen readings are synthetic. The geometric rays meet at one point. The two modes are shown in sequence. The branch spacing, device positions, electron dumps and gain curves are illustrative. The overview expands branch spacing ×18. The two inactive polarizing devices use representative EPU20 geometry. The CSI example uses a synthetic diffraction frame, known sphere positions and a Gaussian illumination model. It estimates intensity widths and does not reproduce the experimental phase retrieval or report a measured beam size.","目录列出 1.5 GeV 设计值，两个示例均取 1.35 GeV。脉形、36% 气体透过率和诊断屏数据为合成示例。几何光线按点聚焦。两种模式分段展示，支线间距、元件位置、电子终止线和增益曲线为示意。总图把支路间距放大 18 倍。两处未启用的偏振元件以 EPU20 为例。CSI 使用合成衍射图、已知金球位置和高斯照明模型求强度宽度，未复现原实验的相位恢复，结果不代表实测焦斑。"),
 sources:[["2026–27","https://ssrf.sari.ac.cn/tzgg_gb/202611/t20261104_863927.html"],["SXFEL","https://ssrf.sari.ac.cn/dkxzz/zydzjg/jsq_zydzjg/jsq_zydzjg/"],["Switch","https://proceedings.jacow.org/ipac2021/papers/tupab080.pdf"],["SUD","https://www.mdpi.com/2076-3417/12/1/176"],["EEHG","https://proceedings.jacow.org/fls2023/talks/mo3a9_talk.pdf#page=14"],["Layout","https://indico.slri.or.th/event/22/contributions/132/attachments/63/174/S3%20-%20SXFEL%20%26%20SHINE.pdf#page=10"],["SASE","https://journals.iucr.org/s/issues/2024/01/00/vy5017/index.html"],["CSI","https://journals.iucr.org/s/issues/2023/03/00/yi5134/"]],
 additionalPhotons:['feed-drive','feed-cathode','feed-laser','feed-overlap',...softStages.slice(0,29),...hardStages.slice(5,28),...endStages.slice(0,26)],
 noElectrons:['feed-drive','sx-exit',...endStages],photonColour:id=>endStages.includes(id)?'#09bcdb':'#e69300',
 legendFor(id,l){
  if(softStages.slice(0,17).includes(id))return [l('Seed laser','种子激光'),'#c64353'];
  if(endStages.slice(31,37).includes(id))return [l('Fit','拟合'),'#de4550'];
  return null;
 },
 loadScene:async n=>{const [{mountSxScene},{mountFacilityScene}]=await Promise.all([import('./sx-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSxScene(host,opts,mountFacilityScene);}
};
export const mountSx=(host,options)=>mountFacilityTour(host,sx,options);
