import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './pal-time.js';
import {feedStages,softFeedStages,hardFeedStages,feedState} from './pal-feed.js';
import {feedText,feedReading} from './pal-feed-text.js';
import {feedPlot} from './pal-feed-plots.js';
import {softStages,hardStages,felState} from './pal-fel.js';
import {felText,felReading} from './pal-fel-text.js';
import {felPlot} from './pal-fel-plots.js';
import {xssStages,xssState,xssWorld,xssDirection} from './pal-xss.js';
import {xssText,xssReading} from './pal-xss-text.js';
import {xssPlot} from './pal-xss-plots.js';
const linac={part:'linac',state:feedState,reading:feedReading,text:feedText,plot:feedPlot,
 duration:id=>/-(timing|wake|linac|l2|l2end|parallel|smatch|l3b|emit|dogleg)$/.test(id)?34:/-(pulse|heat|overlap|b1jaw|fork|achromat|b2mid|s3mid|h3mid|hdiag|sdiag|l3a)$/.test(id)?27:21};
const fel={part:'fel',state:felState,reading:felReading,text:felText,plot:felPlot,
 duration:id=>id==='pf-next'?42:/-(growth|saturation|scan|xmcd|narrow|power|eighth|organize|twentyone|gas|m1)$/.test(id)?32:/-(softstop|straight|xss|hardstop|grating|rotate|chicane|overlap|divert|wake|diamond|sase|density|slit|ratio|seed)$/.test(id)?26:21};
const groups=[
 {...linac,system:'common',ids:feedStages},
 {...linac,system:'sx',ids:softFeedStages},
 {...fel,system:'sx1',ids:softStages.slice(0,16)},
 {...fel,system:'sss',ids:softStages.slice(16)},
 {...linac,system:'hx',ids:hardFeedStages},
 {...fel,system:'hx1',ids:hardStages},
 {system:'xss',ids:xssStages,state:xssState,reading:xssReading,text:xssText,plot:xssPlot,world:xssWorld,dir:xssDirection,
  duration:id=>/Iterations|Lattice|Sequence|Flight|Interference|Displacement|Peak/.test(id)?36:/Bragg|Lens|Position|Probe|Offset|Overlap|Delay|Support|Displacement|Relax|Strain|Pixels/.test(id)?28:22}
];
const base='https://pal.postech.ac.kr/',papers='https://journals.iucr.org/s/issues/',call=base+'ko/bbs/use/TYhCqnQDVrpQyxUE/selectView.do?nttId=';
const pulse=pair('Example pulse · time rescaled','脉冲示例 · 时间缩放'),gain=pair('1D gain · oscillation enlarged','一维增益 · 摆动放大');
export const pal={
 ...routeClock(groups,{focus:[554,0,6],direction:unit([.395,1,.62]),distance:1080,span:1440}),
 id:'pal-xfel',name:'PAL-XFEL',kicker:'PAL / POHANG / SOUTH KOREA',detailLimit:560,
 copy:{
  title:pair('PAL-XFEL · Two paths from one linac','PAL-XFEL · 一条直线，两条出光路径'),
  chart:pair('Two pulses, two experiments','两次脉冲，两种实验'),
  overview:pair('Which pulse takes the turn?','哪一束电子会转弯？'),
  about:pair('Follow a diverted pulse to the soft X-ray line and compare how a magnetic film absorbs two polarizations. Return to the switch for the next pulse. It travels straight on, drives a diamond-seeded hard X-ray laser and probes a moving crystal.','先跟随转向的电子束来到软 X 射线线站，比较磁性薄膜对两种偏振的吸收。回到分束点，下一束电子直行进入硬线。观察金刚石如何产生种子光，再用 X 射线探测晶体的形变。'),
  chain:'60 Hz → SX1 · SSS / HX1 · XSS',
  systems:{common:pair('INJECTOR / LINAC','注入器与直线'),sx:pair('SOFT BRANCH','软线输运'),sx1:pair('SX1 · SASE','SX1 · 自放大自发辐射'),sss:pair('SSS · XMCD','SSS · 磁圆二色性'),hx:pair('HARD BRANCH','硬线输运'),hx1:pair('HX1 · SELF-SEEDING','HX1 · 自种子'),xss:pair('XSS · DIFFRACTION','XSS · 衍射')},
  captions:{common:pulse,sx:pulse,sx1:gain,sss:pair('Simulated absorption · sample enlarged','合成吸收谱 · 样品放大'),hx:pulse,hx1:gain,xss:pair('Simulated diffraction · projection','合成衍射 · 二维投影')}
 },
 notes:pair('Successive pulses take different branches in the 30 + 30 Hz mode. The 3.15 and 8.23 GeV examples illustrate two settings. The site view exaggerates transverse separation and hardware widths. Station positions, dump geometry and steering offsets are fitted or illustrative. The FEL model follows one longitudinal slice. Electron oscillations are magnified 1,800 and 4,200 times. The SSS absorption spectra and XSS diffraction frames are synthetic. Each delay represents fresh pulses. The known crystal outline helps recover a projected displacement. A single reflection cannot determine a full three-dimensional strain field.',
 '在 30 + 30 Hz 模式下，相邻脉冲交替进入不同支线。3.15 和 8.23 GeV 取自两组示例设置。总览放大横向间距及元件宽度，部分站位、终止段和偏转量按布局估计。自由电子激光模型计算单个纵向切片，软、硬线电子摆幅分别放大 1800 和 4200 倍。SSS 吸收谱与 XSS 衍射图均为合成。每个延时用新一组脉冲，结合已知轮廓反演位移投影。一个反射方向无法确定完整三维应变场。'),
 sources:[['PAL · 2026',call+'90004076'],['PAL · 2027',call+'90004852'],['PAL · Linac',base+'en/pal/fcltyAcrtLine.do'],
  ['PAL · Undulators',base+'en/pal/fcltyUndulator.do'],['PAL · Instruments',base+'en/pls/plsbeamLineMapXFEL.do'],
  ['LINAC 2026 · 60 Hz routing','https://proceedings.jacow.org/linac2026/reference/thpo022-ris/index.html'],
  ['Bunch compression',papers+'2019/04/00/xa5013/index.html'],['Branch geometry','https://proceedings.jacow.org/FEL2012/papers/tupd34.pdf'],
  ['SSS · Polarization',papers+'2019/04/00/yi5070/'],['SSS · Monochromator',papers+'2020/04/00/rv5126/index.html'],
  ['HX1 · Diamond seed',papers+'2019/04/00/yi5075/'],['Seeded operation','https://www.mdpi.com/2076-3417/12/3/1010'],
  ['XSS · Instrument',papers+'2025/03/00/tol5006/'],['XSS · Zeolite',papers+'2026/06/00/ok5167/index.html']],
 noElectrons:[...feedStages.slice(0,3),...softStages.slice(16,-1),'pf-xss',...xssStages],
 additionalPhotons:[...feedStages.slice(0,4),'feed-heater','feed-overlap','feed-heat',...softStages.slice(3,39),...hardStages.slice(2),...xssStages.slice(0,20)],
 photonColour:id=>id==='feed-source'?'#db3d57':id.startsWith('feed-')?'#8546bd':'#e69300',
 legendFor(id,l){
  if(/^feed-(heater|heat|mix|overlap)/.test(id))return [l('Heater','激光加热'),'#db3d57'];
  if(/^feed-(b1|b2|s3|h3|slope|linear)/.test(id))return [l('Bunch tail','束尾'),'#de7213'];
  if(id==='pf-next')return [l('Recorded','探测信号'),'#008871'];
  if(/^pf-(delay|seed|organize|narrow|overlap|wake|bragg|diamond)/.test(id))return [l('Seed','种子光'),'#7348ab'];
  if(/^pf-(pixel|ratio|scan|xmcd)/.test(id))return [l('CCD intensity','CCD 强度'),'#079ab2'];
  if(/^xs(Overlap|Delay|Pump|Lattice|Probe)/.test(id))return [l('Pump','泵浦光'),'#9247dc'];
  if(/^xs(Contract|Expand|Relax|Peak)/.test(id))return [l('Peak','峰位'),'#ffcd44'];
  return null;
 },
 loadScene:async n=>{const [{mountPalScene},{mountFacilityScene}]=await Promise.all([import('./pal-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountPalScene(host,opts,mountFacilityScene);}
};
export const mountPal=(host,options)=>mountFacilityTour(host,pal,options);
