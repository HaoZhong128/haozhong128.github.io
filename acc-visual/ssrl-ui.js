import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './ssrl-time.js';
import {feedStages,feedState} from './ssrl-feed.js';
import {feedText,feedReading} from './ssrl-feed-text.js';
import {feedPlot} from './ssrl-feed-plots.js';
import {ssrlStages,ssrlState} from './ssrl-ring.js';
import {ssrlText,ssrlReading} from './ssrl-ring-text.js';
import {ssrlPlot} from './ssrl-ring-plots.js';
import {endStages,endState} from './ssrl-end.js';
import {endText,endReading} from './ssrl-end-text.js';
import {endPlot} from './ssrl-end-plots.js';
import {exafsWorld,exafsDirection} from './ssrl-ring-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/-(halfgap|train|cross|alpha|apex|return|compressed|few|phase|dlwg1|sync|pair|rolloff|kickin|bend|onebucket|revolve|white|rise|eject|ejsept|lift|stack|bts|down|wall|endfoil)$/.test(id)?34:22};
const ring={part:'ring',state:ssrlState,text:ssrlText,reading:ssrlReading,plot:ssrlPlot,
 duration:id=>/-(gradient|bump|arc|match|triplet|axes|ports|station|phase|hom|balance|first|decay|merge|pattern|gap|wiggler|swing|opposite|period|addition|critical|fan|aperture|port)$/.test(id)?34:23};
const end={part:'end',world:exafsWorld,dir:exafsDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Branch|Slit|First|Second|Scan|Hole|Electron|FCC|Return|Phase|Max|Min|Trans|Log|Drift|Spectrum|Smooth|Weight|Fourier|Bias|Correct|Shell|Closure/.test(id)?35:23};
const groups=[
 {...feed,system:'li',ids:feedStages.slice(0,22)},
 {...feed,system:'lb',ids:feedStages.slice(22,31)},
 {...feed,system:'bo',ids:feedStages.slice(31,48)},
 {...feed,system:'bt',ids:feedStages.slice(48)},
 {...ring,system:'inj',ids:ssrlStages.slice(0,14)},
 {...ring,system:'arc',ids:ssrlStages.slice(14,25)},
 {...ring,system:'rf',ids:ssrlStages.slice(25,33)},
 {...ring,system:'fill',ids:ssrlStages.slice(33,39)},
 {...ring,system:'wig',ids:ssrlStages.slice(39)},
 {...end,system:'dcm',ids:endStages.slice(0,10)},
 {...end,system:'atom',ids:endStages.slice(10,24)},
 {...end,system:'signal',ids:endStages.slice(24,30)},
 {...end,system:'exafs',ids:endStages.slice(30)}
];

export const ssrl={
 ...routeClock(groups,{focus:[-8,0,18],direction:unit([-.246,1,-.628]),distance:215,span:243}),
 id:'ssrl',name:'SSRL / SPEAR3',kicker:'SLAC / MENLO PARK / USA',detailLimit:169,
 copy:{
  title:pair("SPEAR3 · A ruler in the absorption spectrum","SPEAR3 · 从吸收谱读出原子间距"),
  chart:pair("BL4-1 · Copper EXAFS","BL4-1 · 铜吸收精细结构"),
  overview:pair("How far away is the next copper atom?","相邻两个铜原子相距多远？"),
  about:pair("Follow a bunch through the alpha magnet, booster and SPEAR3. Take a side branch of the BL4 wiggler fan, scan a foil through the copper K edge and compare the neighbour distance before and after phase correction.","跟随束团穿过 α 磁铁，经增强器进入 SPEAR3。从 BL4 摆动器辐射扇的一侧取光，扫描铜箔的 K 吸收边，比较相位修正前后推算的近邻距离。"),
  chain:'120 MeV → 3 GeV → BL4-1 · Cu K',
  systems:{li:pair("RF GUN · 120 MeV","射频枪与直线加速器"),lb:pair("LINAC TO BOOSTER","直线至增强器"),bo:pair("BOOSTER · 3 GeV","增强器 · 3 GeV"),bt:pair("EXTRACTION · BTS","引出与输运"),inj:pair("TOP-OFF","恒流注入"),arc:pair("SPEAR3 · DBA","双弯铁单元"),rf:pair("RF · 476 MHz","射频 · 476 MHz"),fill:pair("HYBRID FILL","混合填充"),wig:pair("BL4 · 2 T","BL4 · 2 T"),dcm:pair("BL4-1 · Si(220)","BL4-1 · 双晶"),atom:pair("Cu K EDGE","铜 K 吸收边"),signal:pair("TRANSMISSION","透射信号"),exafs:pair("EXAFS","EXAFS · 近邻距离")},
  captions:{li:pair("Time and path offsets enlarged","时间与路径差放大"),lb:pair("Optical functions illustrated","束流光学示意"),bo:pair("Sampled turns · one bucket","圈数抽样 · 单束团"),bt:pair("Elevation change · projected bends","高程变化与复合偏转"),inj:pair("Injection bump enlarged","注入凸轨放大"),arc:pair("Devices and ports selected","选取代表性元件与光口"),rf:pair("RF phase resolved","射频相位放大"),fill:pair("Sample filling pattern","填充模式示例"),wig:pair("Transverse motion ×18","电子横向偏移 ×18"),dcm:pair("Variable exit · schematic offsets","可变出口 · 偏移示意"),atom:pair("Enlarged · first shell only","原子放大 · 仅第一壳层"),signal:pair("Synthetic currents · known background","合成电流 · 背景已知"),exafs:pair("Model phase · synthetic scan","模型相移 · 合成扫描")}
 },
 notes:pair("Machine layout follows the ring lattice. Hardware spacing in transfer lines, offsets, time scales and angular acceptance are schematic. BL4-1 uses a representative side ray. The two ion chambers and copper scan use synthetic data, with a known background, one neighbour shell and a prescribed scattering phase. The peak shift and the recovered distance illustrate the model. Real EXAFS also needs calibration, a scattering calculation and an uncertainty analysis.","储存环按磁聚焦结构建模。输运线间距、偏移、时间和接收角为示意。BL4-1 选取侧向代表光线。两个电离室的信号和铜箔扫描数据均为合成，背景和散射相位已知，只考虑第一壳层。峰位变化与反演距离用于解释模型。真实 EXAFS 分析还需要标定、散射计算与不确定度评估。"),
 sources:[["FY27","https://www-ssrl.slac.stanford.edu/ssrl/web/user-services/schedules"],["SPEAR3","https://www-ssrl.slac.stanford.edu/ssrl/web/spear3"],["Gun","https://proceedings.jacow.org/l00/papers/mob09.pdf"],["BTS","https://proceedings.jacow.org/ipac2018/papers/thpal078.pdf"],["7 nm","https://proceedings.jacow.org/ipac2022/papers/tupoms036.pdf"],["RF","https://www-ssrl.slac.stanford.edu/spear_status/"],["Wiggler","https://www-ssrl.slac.stanford.edu/smb-saxs/content/hardware-source"],["4-1","https://www-ssrl.slac.stanford.edu/ssrl/web/beam-lines/4-1"],["XAFS","https://www-ssrl.slac.stanford.edu/mes/xafs/index.html"]],
 additionalPhotons:['ssrl-axes','ssrl-ports',...ssrlStages.slice(45),...endStages.slice(0,26)],
 noElectrons:['ssrl-port',...endStages],photonColour:()=>'#e69300',
 legendFor(id,l){
  if(ssrlStages.slice(0,14).includes(id))return [l('Injected','新注入'),'#df5814'];
  if(endStages.slice(14,24).includes(id))return [l('Photoelectron','光电子'),'#146ab9'];
  return null;
 },
 loadScene:async n=>{const [{mountSsrlScene},{mountFacilityScene}]=await Promise.all([import('./ssrl-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSsrlScene(host,opts,mountFacilityScene);}
};
export const mountSsrl=(host,options)=>mountFacilityTour(host,ssrl,options);
