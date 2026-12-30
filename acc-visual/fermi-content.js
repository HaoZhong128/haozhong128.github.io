import {STAGES} from './fermi-time.js';
import {injectorText,injectorReading} from './fermi-injector-text.js';
import {switchText,switchReading,switchPlot} from './fermi-switch-text.js';
import {lineText,lineReading} from './fermi-lines-text.js';
import {padresText,padresReading} from './fermi-padres-text.js';
import {timerText,timerReading,timerPlot} from './fermi-timer-text.js';
import {sawText,sawReading} from './fermi-saw-text.js';
import {injectorPlot} from './fermi-injector-plots.js';
import {linePlot} from './fermi-lines-plots.js';
import {padresPlot} from './fermi-padres-plots.js';
import {sawPlot} from './fermi-saw-plots.js';
const copy={...injectorText,...switchText,...lineText,...padresText,...timerText,...sawText},pair=(en,zh)=>({en,zh});
export const fermiChapters=STAGES.map(c=>{
 const [en,zh,a,b,badge]=copy[c.id];return {...c,title:pair(en,zh),copy:pair(a,b),metric:pair(badge,badge)};
});
const readings={injector:injectorReading,switch:switchReading,lines:lineReading,padres:padresReading,optics:timerReading,experiment:sawReading};
const plots={injector:injectorPlot,switch:switchPlot,lines:linePlot,padres:padresPlot,optics:timerPlot,experiment:sawPlot};
export const reading=(id,s,l)=>readings[s.system](id,s,l);
export const plot=(id,s,lang)=>plots[s.system](id,s,lang);
export const fermiNotes=pair(
 'The double-compression example follows a 1.32 GeV bunch into FEL-1. FEL-2 uses a separate 0.90 GeV run. Only one FEL line receives each bunch. Equipment positions, chicane angles and mirror spacings are fitted to published layouts. The model enlarges the beam, oscillations, optical apertures, wavefront separation and surface relief. Colours identify invisible wavelengths. The time scale changes with each process. The nitrogen monitor illustrates the 2015 design. Attenuation, the grating image and the spectra use illustrative inputs. Only TIMER is shown downstream. Pump and probe wavelengths, crossing angle and acoustic frequency follow the published SrTiO₃ experiment. Surface displacement, CCD events, delay scans and spectra are synthetic. Intensities are relative.',
 '双压缩示例将 1.32 GeV 的束团送入 FEL-1。FEL-2 另选一次 0.90 GeV 的运行示例。每个束团只进入一条光源线。元件位置、压缩器偏角和镜间距依据公开资料拟合。束团尺寸、电子摆幅、光学孔径、波前间距和表面起伏均有示意放大。颜色用于区分不可见的波长，各过程采用不同时间比例。氮气强度计演示 2015 年文献中的方案。衰减、光栅成像和光谱采用示例输入。下游仅展开 TIMER 支线。泵浦与探测波长、交叉角和声波频率取自钛酸锶实验论文。表面位移、CCD 计数、延迟扫描和频谱为合成数据，强度按相对值显示。');
export const fermiSources=[
 ["FERMI · October–December 2026","https://vuo.elettra.trieste.it/pls/vuo/public_calendar.show_calendar?TRIM=3&YEAR=2026&frm_facility=F"],
 ["FERMI · January–March 2027","https://vuo.elettra.trieste.it/pls/vuo/public_calendar.show_calendar?TRIM=0&YEAR=2027&frm_facility=F"],
 ["FERMI · April–June 2027","https://vuo.elettra.trieste.it/pls/vuo/public_calendar.show_calendar?TRIM=1&YEAR=2027&frm_facility=F"],
 ["Elettra · Accelerator layout and spreader","https://www.elettra.eu/lightsources/fermi/fermi-machine/fermi-description/all.html"],
 ["IPAC 2026 · K15 and high-gradient commissioning","https://www.ipac26.org/prepress/pdf/MOP1092.pdf#page=1"],
 ["FERMI CDR · Photocathode, gun coupling and 93-cell L0","https://www.elettra.eu/files/Documents/FERMI%20Machine/Machine/CDR/FERMI_CDR_Ch05.pdf#page=5"],
 ["IPAC 2012 · X-band lineariser","https://proceedings.jacow.org/IPAC2012/papers/thppc054.pdf"],
 ["FEL 2006 · Chicane magnetic lengths","https://epaper.kek.jp/f06/PAPERS/THPPH029.PDF#page=2"],
 ["Chicane geometry and momentum compaction","https://s3.cern.ch/inspire-prod-files-e/ee7a67ff386595aac14566b6bb6cb7c7#page=48"],
 ["U113 · thirteen periods","https://ediss.sub.uni-hamburg.de/bitstream/ediss/8517/1/Dissertation.pdf#page=149"],
 ["Laser heater · Commissioning","https://proceedings.jacow.org/FEL2012/papers/mopd58.pdf#page=2"],
 ["FERMI 2.0 · Linac schematic","https://www.elettra.eu/images/Documents/FERMI%20Machine/Machine/CDR/FERMI2.0CDR.pdf#page=89"],
 ["FERMI 2.0 · Compression settings","https://www.elettra.eu/images/Documents/FERMI%20Machine/Machine/CDR/FERMI2.0CDR.pdf#page=119"],
 ["Two high-gradient accelerating structures","https://inspirehep.net/files/7cfd7d416bff2975eb0961e00210177c#page=1"],
 ["FERMI CDR · Magnet layout and early spreader","https://www.elettra.eu/files/Documents/FERMI%20Machine/Machine/CDR/FERMI_CDR_Ch06.pdf#page=9"],
 ["FEL-1 · Echo-enabled harmonic generation","https://inspirehep.net/files/f5562210aa8d4463b65da7127905fde2#page=1"],
 ["FEL-1 · Commissioning update","https://indico.elettra.eu/event/57/contributions/1528/"],
 ["Both FEL configurations · Operating examples","https://doi.org/10.1103/PhysRevResearch.7.011001"],
 ["Seed lasers and timing","https://www.cambridge.org/core/journals/high-power-laser-science-and-engineering/article/seed-laser-system-of-the-fermi-freeelectron-laser-design-performance-and-near-future-upgrades/C736ADC0CD3F5F0D6648C217EB4EBD75"],
 ["Main dump · Design and magnet inventory","https://proceedings.jacow.org/FEL2009/papers/tupc10.pdf#page=1"],
 ["PADReS · Position, intensity and photon transport","https://journals.iucr.org/s/issues/2015/03/00/ig5020/index.html"],
 ["PRESTO · Spectrometer and grating data","https://journals.iucr.org/s/issues/2016/01/00/xl5017/index.html"],
 ["PADReS · Gas attenuator and photon diagnostics","https://www.elettra.eu/it/lightsources/fermi/padres/the-padres/page-5.html@showall=.html"],
 ["EIS-TIMER · Optics, delay and reflection geometry","https://www.elettra.eu/lightsources/fermi/fermi-beamlines/eis-timer/beamline-description-timer/all.html"],
 ["Maznev et al. · Surface waves in strontium titanate","https://doi.org/10.1063/5.0060575"]
];
