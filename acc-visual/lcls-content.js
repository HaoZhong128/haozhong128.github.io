import {STAGES} from './lcls-clock.js';
import {cuText,cuReading} from './lcls-cu-text.js';
import {cuPlot} from './lcls-cu-plots.js';
import {lineText,lineReading,linePlot} from './lcls-radiator.js';
import {dumpText,dumpReading} from './lcls-dump-text.js';
import {dumpPlot} from './lcls-dump-plots.js';
import {cxiText,cxiReading} from './lcls-cxi-text.js';
import {cxiPlot} from './lcls-cxi-plots.js';
import {tmoText,tmoReading} from './lcls-tmo-text.js';
import {tmoPlot} from './lcls-tmo-plots.js';
import {chart,line,dot,teal,blue} from './facility-chart.js';

const pair=(en,zh)=>({en,zh});
const story={...cuText,...lineText,...dumpText,...cxiText,...tmoText,
 nextPulse:['Back to the switch for pulse B','回到分配区迎接第二束',
 'The first pulse ended at CXI. Return to the copper linac and pick up the next bunch. Alternating the 120 Hz slots gives each branch 60 pulses per second in this example.',
 '第一发的记录留在 CXI。镜头回到铜直线末端，迎接下一个束团。示例将 120 Hz 时隙交替分配，两路各获得每秒 60 发。','A → B · 8.33 ms']};
export const lclsChapters=STAGES.map(c=>{
 const [en,zh,e,z,badge]=story[c.id];
 return {...c,title:pair(en,zh),copy:pair(e,z),metric:pair(badge,badge)};
});
function timing(id,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 const g=chart([0,8.33,16.67,25,33.33],[0,1],l('Time from pulse A  /  ms','相对第一发  /  ms'),l('Kicker command  ·  off / on','快踢指令  ·  关闭 / 打开'));
 let marks='';
 for(let j=0;j<5;j++){const x=g.X(j*1000/120);marks+=line([[x,193],[x,g.Y(j%2)]],teal,4)+dot(x,g.Y(j%2),j%2?teal:blue,6);}
 return {title:l('One bunch per time slot','每个时隙一个束团'),description:l('Blue marks the hard line. Green marks the soft line. The moving line advances by one slot.','蓝色为硬线，绿色为软线。游标前进一个时隙。'),note:l('Example sharing pattern · 60 + 60 Hz','分时运行示例 · 60 + 60 Hz'),svg:g.svg+marks+line([[g.X(s.f*1000/120),37],[g.X(s.f*1000/120),194]],blue,1.9,'5 4')};
}
const rows=(id,s,l)=>[[l('Slot time','时隙计时'),(s.f*1000/120).toFixed(2)+' ms'],['HXR','60 Hz'],['SXR','60 Hz']];
const transport=[lineReading,linePlot],dump=[dumpReading,dumpPlot];
const panels={cu:[cuReading,cuPlot],ht:transport,hu:transport,hd:dump,cxi:[cxiReading,cxiPlot],switch:[rows,timing],st:transport,su:transport,sd:dump,tmo:[tmoReading,tmoPlot]};
export const reading=(id,s,l)=>panels[s.system][0](id,s,l);
export const plot=(id,s,lang)=>panels[s.system][1](id,s,lang);
export const lclsNotes=pair(
 'Run 27 uses the normal-conducting copper driver. Both paths use the SLAC 8 GeV reference lattice. The 180 pC bunch, 60 + 60 Hz split, 8 keV and 480 eV pulses are examples. The overview separates overlapping lines. Time, beam widths, magnet gaps, oscillations and microbunch spacing are enlarged independently. The 1D gain model is scaled to active magnetic length. The seed bypass is a comparison. Diagnostic images, diffraction frames, photoelectrons and fits are synthetic. Selected optics are positioned schematically.',
 'Run 27 使用常温铜直线。两路均采用 SLAC 8 GeV 参考磁格。180 pC 束团、60 + 60 Hz 分配、8 keV 和 480 eV 光脉冲为示例。总览拉开相邻束路，时间、束宽、磁隙、摆幅及微束团间距分别缩放。一维增益模型按有效磁长缩放，自种子旁路仅作对照。诊断图像、衍射帧、光电子事件和拟合均为合成示例。部分光学设备位置为示意。');
const slac='https://lcls.slac.stanford.edu/';
export const lclsSources=[
 ['SLAC · Run 27',slac+'proposals/run27'],['SLAC · Machine parameters',slac+'machine/parameters'],['SLAC · Pulse sharing',slac+'machine/faq'],
 ['SLAC · Cu lattice, December 2026','https://github.com/slaclab/lcls-lattice/tree/6765417f81c39ee3da6e4575b99b017b71d55db5/bmad/master'],
 ['SLAC · Laser heater','https://www-ssrl.slac.stanford.edu/lcls/commissioning/documents/th3pbi01.pdf'],
 ['SLAC · XTCAV','https://proceedings.jacow.org/ibic2021/papers/wepp18.pdf'],
 ['Behrens et al. · Pulse reconstruction','https://doi.org/10.1038/ncomms4762'],
 ['SLAC · CXI focusing and detectors',slac+'instruments/cxi/specifications'],
 ['SLAC · TMO instrument',slac+'instruments/tmo/layout'],
 ['TMO · Optical layout','https://pmc.ncbi.nlm.nih.gov/articles/PMC9255571/'],
 ['Li et al. · Coaxial VMI','https://doi.org/10.1063/1.5046192'],
 ['NIST · Ne','https://webbook.nist.gov/cgi/cbook.cgi?ID=C7440019&Mask=20']
];
