import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './swiss-time.js';
import {feedStages,softFeedStages,hardFeedStages,feedState} from './swiss-feed.js';
import {feedText,feedReading} from './swiss-feed-text.js';
import {feedPlot} from './swiss-feed-plots.js';
import {athosStages,aramisStages,felState} from './swiss-fel.js';
import {felText,felReading} from './swiss-fel-text.js';
import {felPlot} from './swiss-fel-plots.js';
import {endStages,endState} from './swiss-end.js';
import {endText,endReading} from './swiss-end-text.js';
import {endPlot} from './swiss-end-plots.js';
import {aramisWorld,aramisDirection} from './swiss-fel-orbit.js';
const feed={part:'linac',state:feedState,text:feedText,reading:feedReading,plot:feedPlot,
 duration:id=>/-(uv|photo|pair|heater|thermal|chirp|harmonic|flat|slices|short|streak|screen|bank|bc2|peak|twins|switch|add|wall|angle|parallel|u200|wake|delay|cancel|gain|full|sync|spread|match)$/.test(id)?33:21};
const fel={part:'fel',state:felState,text:felText,reading:felReading,plot:felPlot,
 duration:id=>id==='swiss-return'?46:/-(bend|slip|sase|density|grow|firstcolour|lag|closure|fresh|gain|two|tds|split|reconstruct|resonance|swing|interfere|micro|transfer|amplify|sat|timing|dispersion|exit)$/.test(id)?35:23};
const end={part:'end',world:aramisWorld,dir:aramisDirection,state:endState,text:endText,reading:endReading,plot:endPlot,
 duration:id=>/Spectrum|Mirror|Change|DCM|Bandwidth|Timing|OAP|Collinear|TiO|AFD|Variance|Delay|Ewald|Panel|Normalization|Correct|Map|Fit|Double|Close/.test(id)?36:24};
const groups=[
 {...feed,system:'gun',ids:feedStages.slice(0,13)},
 {...feed,system:'bc1',ids:feedStages.slice(13,30)},
 {...feed,system:'bc2',ids:feedStages.slice(30,41)},
 {...feed,system:'bunch',ids:feedStages.slice(41)},
 {...feed,system:'fork',ids:softFeedStages.slice(0,13)},
 {...feed,system:'trim',ids:softFeedStages.slice(13)},
 {...fel,system:'athos',ids:athosStages.slice(0,15)},
 {...fel,system:'apple',ids:athosStages.slice(15,26)},
 {...fel,system:'pol',ids:athosStages.slice(26)},
 {...feed,system:'acc',ids:hardFeedStages.slice(0,9)},
 {...feed,system:'match',ids:hardFeedStages.slice(9)},
 {...fel,system:'aramis',ids:aramisStages.slice(0,18)},
 {...fel,system:'stop',ids:aramisStages.slice(18)},
 {...end,system:'probe',ids:endStages.slice(0,15)},
 {...end,system:'pump',ids:endStages.slice(15,24)},
 {...end,system:'det',ids:endStages.slice(24,31)},
 {...end,system:'scan',ids:endStages.slice(31)}
];

export const swiss={
 ...routeClock(groups,{focus:[391,0,-21],direction:unit([.463,1,.88]),distance:832,span:1088}),
 id:'swissfel',name:'SwissFEL',kicker:'PSI / VILLIGEN / SWITZERLAND',detailLimit:327,
 copy:{
  title:pair("SwissFEL · Two paths to ultrafast X-rays","SwissFEL · 两路超快 X 射线"),
  chart:pair("Bernina · Lattice fluctuations","Bernina · 晶格涨落"),
  overview:pair("How can X-rays catch a moving lattice?","怎样用 X 射线观察晶格的运动？"),
  about:pair("Watch the second bunch turn towards Athos and generate two soft X-ray colours. Return to the switch for the next pair. Follow its first bunch to Aramis and use hard X-ray pulses at Bernina to track a change in the motion of oxygen atoms.","第二个束团转入 Athos，产生两色软 X 射线。镜头回到分束点，再跟随下一对中的第一个束团前往 Aramis。在 Bernina 用硬 X 射线脉冲探测氧原子运动的变化。"),
  chain:'28 ns · Athos 531 / 405 eV · Aramis 9 keV',
  systems:{gun:pair("S-BAND GUN","S 波段电子枪"),bc1:pair("HEATER · BC1","激光加热与一级压缩"),bc2:pair("LINAC 1 · BC2","一级直线与二级压缩"),bunch:pair("LINAC 2","二级直线"),fork:pair("ATHOS · SWITCH","Athos · 分束"),trim:pair("ATHOS · MATCHING","Athos · 匹配段"),athos:pair("ATHOS · U38","Athos · U38"),apple:pair("TWO COLOURS","双色软 X 射线"),pol:pair("ATHOS · POLARIX","Athos · 横向偏转"),acc:pair("ARAMIS · LINAC 3","Aramis · 三级直线"),match:pair("ARAMIS · MATCHING","Aramis · 匹配段"),aramis:pair("ARAMIS · U15","Aramis · U15"),stop:pair("ARAMIS · DUMP","Aramis · 电子终止线"),probe:pair("BERNINA · 9 keV","Bernina · 9 keV"),pump:pair("MID-IR · SrTiO₃","中红外 · 钛酸锶"),det:pair("JUNGFRAU","JUNGFRAU 探测器"),scan:pair("DELAY SCAN","延迟扫描")},
  captions:{gun:pair("Two bunches · 28 ns apart","双束团 · 间隔 28 ns"),bc1:pair("Longitudinal phase space enlarged","纵向相空间放大"),bc2:pair("Projected bunch length","投影束长"),bunch:pair("100 Hz · paired bunches","100 Hz · 成对束团"),fork:pair("Second bunch · 3.15 GeV","第二束 · 3.15 GeV"),trim:pair("Delay and energy offsets enlarged","延迟和能量差放大"),athos:pair("Electron motion ×680","电子横向偏移 ×680"),apple:pair("100 fs delay example","100 fs 延迟示例"),pol:pair("Synthetic streak image","合成偏转图像"),acc:pair("Next pair · first bunch","下一对中的第一束"),match:pair("Momentum spread enlarged","动量展宽放大"),aramis:pair("Electron motion ×3750","电子横向偏移 ×3750"),stop:pair("8° bend · X-rays continue","下偏 8° · X 射线直行"),probe:pair("Si(111) · 50 fs probe","Si(111) · 50 fs 探测脉冲"),pump:pair("135 K · enlarged displacements","135 K · 晶格位移放大"),det:pair("Diffuse signal · binned image","漫散射信号 · 合并像素"),scan:pair("101 synthetic delay pairs","101 对合成延迟数据")}
 },
 notes:pair("The overview expands the horizontal branch separation ×18. The tour uses the machine coordinates. Component cross-sections, time and electron motion are enlarged. The two paths show selected events in successive pairs. The one-dimensional FEL calculation and two-colour settings illustrate operation. Bernina shows a simplified SrTiO₃ lattice and synthetic diffuse scattering at 101 delays. The apparent frequency doubling applies to the single-mode variance example. These are simulated frames and fits, independent of the published measurements.","总图将两支路的水平间距放大 18 倍。导览使用装置坐标，元件截面、时间和电子摆幅按可视性放大。两条路线选取相邻两对束团中的事件。一维增益与双色设置仅作示例。Bernina 使用简化的钛酸锶晶格与 101 个延迟下的合成漫散射帧。二倍频关系限于这里的单模方差示例，图像和拟合结果均来自模拟，未使用论文实测数据。"),
 sources:[["PSI","https://www.psi.ch/en/swissfel/accelerator"],["2027","https://www.psi.ch/en/swissfel/calls"],["Lattice","https://gitea.psi.ch/HeiligeListe/SwissFEL-HL/src/branch/master/Release/HolyList-Latest-Phase-Current.xlsx"],["Athos","https://www.nature.com/articles/s41467-023-40759-z"],["U15","https://journals.iucr.org/s/issues/2018/03/00/xe5025/index.html"],["Bernina","https://www.psi.ch/en/swissfel/bernina/bernina-instrument"],["SrTiO₃","https://www.nature.com/articles/s41563-023-01791-y"]],
 additionalPhotons:['feed-uv','feed-photo','feed-heater',...athosStages.slice(3,30),...aramisStages.slice(2),...endStages.slice(0,19),...endStages.slice(23,28)],
 noElectrons:['feed-uv','swiss-exit',...endStages],photonColour:id=>endStages.includes(id)?'#09bcdb':'#e69300',
 legendFor(id,l){
  if(athosStages.slice(20,26).includes(id))return ['405 eV','#c64353'];
  if(endStages.slice(15,25).includes(id))return [l('IR pump','红外泵浦'),'#de4550'];
  return null;
 },
 loadScene:async n=>{const [{mountSwissScene},{mountFacilityScene}]=await Promise.all([import('./swiss-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountSwissScene(host,opts,mountFacilityScene);}
};
export const mountSwiss=(host,options)=>mountFacilityTour(host,swiss,options);
