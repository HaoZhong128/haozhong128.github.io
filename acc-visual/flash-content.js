import {STAGES} from './flash-time.js';
import {injectorText,injectorReading} from './flash-injector-text.js';
import {injectorPlot} from './flash-injector-plots.js';
import {branchText,branchReading,branchPlot} from './flash-branch-text.js';
import {seedText,seedReading} from './flash-seed-text.js';
import {seedPlot} from './flash-seed-plots.js';
import {forwardText,forwardReading} from './flash-forward-text.js';
import {forwardPlot} from './flash-forward-plots.js';
import {saseText,saseReading,sasePlot} from './flash-sase-text.js';
import {fl20Text,fl20Reading} from './flash-fl20-text.js';
import {fl20Plot} from './flash-fl20-plots.js';
import {remiText,remiReading} from './flash-remi-text.js';
import {remiPlot} from './flash-remi-plots.js';
const pair=(en,zh)=>({en,zh}),copy={...injectorText,...branchText,...seedText,...forwardText,...saseText,...fl20Text,...remiText};
export const flashChapters=STAGES.map(c=>{
 const [en,zh,a,b,badge]=copy[c.id];return {...c,title:pair(en,zh),copy:pair(a,b),metric:pair(badge,badge)};
});
const readings={injector:injectorReading,branch:branchReading,seed:seedReading,forward:forwardReading,sase:saseReading,optics:fl20Reading,experiment:remiReading},plots={injector:injectorPlot,branch:branchPlot,seed:seedPlot,forward:forwardPlot,sase:sasePlot,optics:fl20Plot,experiment:remiPlot};
export const reading=(id,s,l)=>readings[s.system](id,s,l);
export const plot=(id,s,lang)=>plots[s.system](id,s,lang);
export const flashNotes=pair(
 'The 315 m facility view follows the 2026 layout. The 700 MeV pulse trains, the two FLASH1 seeding methods, the 689 MeV plasma driver and the 1.35 GeV harmonic example represent separate settings. Only one path receives a given bunch. The FLASH1 tour shows the main seeding chicanes during commissioning. The FLASH2 tour follows the FL26 experiment. The diagnostic screen intercepts a dedicated bunch. Spacings, gaps, field strengths, compressor optics and mirror positions are illustrative. Dump angles follow design drawings. Beam sizes, oscillations, wave periods, small displacements and flight times are rescaled. Colours distinguish invisible wavelengths. The one-dimensional gain calculation and the synthetic plasma, photon and coincidence data illustrate mechanisms. They do not report measured performance.',
 '315 m 全景按 2026 年布局绘制。700 MeV 束列、FLASH1 的两种种子方案、689 MeV 等离子体驱动束与 1.35 GeV 谐波示例分属不同工况。每个电子束团只走一条路径。FLASH1 展示调试中的主要种子磁压缩段，FLASH2 沿 FL26 实验线展开。诊断屏截获的是单独选出的束团。设备间距、磁间隙、场强、压缩段光学与镜位为示意，收集器偏转角参考设计图。束斑、摆幅、波长、微小位移和飞行时间分别缩放，以伪色区分不可见光。增益来自一维模型，等离子体、光子诊断及符合事件使用合成数据，均不代表实测性能。'
);
export const flashSources=[
 ["DESY · User schedule","https://photon-science.desy.de/facilities/flash/schedules/operating_schedule/index_eng.html"],
 ["DESY · Operating status","https://photon-science.desy.de/facilities/flash/operation_status/index_eng.html"],
 ["IPAC 2026 · Layout and FLASH1 commissioning","https://indico.jacow.org/event/95/contributions/14403/attachments/1448/6790/THP2073_edited_version.pdf"],
 ["LINAC 2024 · 1.35 GeV","https://proceedings.jacow.org/linac2024/pdf/TUPB003.pdf"],
 ["The linac and injector","https://flash.desy.de/accelerator/"],
 ["Superconducting modules","https://proceedings.jacow.org/srf2023/papers/tuiaa01.pdf"],
 ["Laser heater · Optical coupling","https://inspirehep.net/files/fcf84136b64d9788c1b7c459a8566ee1"],
 ["Bunch compression · FLASH2020+","https://bib-pubdb1.desy.de/record/434950/files/FLASH2020pCDR.pdf#page=45"],
 ["Longitudinal diagnostics","https://inspirehep.net/files/c3c7ae351563dad5763bb01714ada439#page=2"],
 ["Bunch distribution · Fast kickers","https://proceedings.jacow.org/FEL2014/papers/web05.pdf"],
 ["Lambertson extraction","https://epaper.kek.jp/IPAC2014/papers/tuoca02.pdf"],
 ["Second beamline · Achromatic arc","https://bib-pubdb1.desy.de/record/480259/files/Dissertation_PauGonzalez_6616473.pdf#page=92"],
 ["FLASH1 · Seeding","https://proceedings.jacow.org/ipac2022/papers/tupopt006.pdf"],
 ["FLASH1 · Commissioning report","https://proceedings.jacow.org/ipac2025/pdf/MOPB019.pdf"],
 ["LOLA · RF deflector","https://proceedings.jacow.org/f06/PAPERS/TUBAU06.pdf#page=1"],
 ["THz undulator · Geometry","https://flash.desy.de/sites2009/site_vuvfel/content/e403/e1642/e1849/e1933/infoboxContent2262/TESLA-FEL2007-08.pdf"],
 ["FLASHForward · Beamline","https://pmc.ncbi.nlm.nih.gov/articles/PMC6602913/"],
 ["FLASHForward · Density transition and injected charge","https://www.nature.com/articles/s41467-026-69283-6.pdf"],
 ["FLASH2 · Undulator measurements","https://epaper.kek.jp/IPAC2014/papers/tupro084.pdf"],
 ["DESY · Magnetic periods and segment counts","https://indico.elettra.eu/event/53/contributions/1426/attachments/331/859/FELS_of_EUROPE_2025_afterburner_JRS2.pdf#page=18"],
 ["APPLE-III · 2026 update","https://conferences.lbl.gov/event/2484/sessions/1311/attachments/6558/7239/APPLEIIIundulatorsFLASH_MTischer_IMMW24_Oct26.pdf#page=3"],
 ["PolariX · Time-resolved diagnostics","https://inspirehep.net/files/ab77823953292af56a8eb1c3c1454b88"],
 ["FLASH2 · Dump line design","https://iopscience.iop.org/article/10.1088/1742-6596/425/12/122012/pdf#page=2"],
 ["FLASH2 · Dump imaging","https://proceedings.jacow.org/FEL2014/papers/thp071.pdf"],
 ["FL20 · Photon transport","https://bib-pubdb1.desy.de/record/434950/files/FLASH2020pCDR.pdf#page=97"],
 ["Gas attenuator · Installation","https://proceedings.jacow.org/medsi2016/papers/mope40.pdf"],
 ["OPIS · Photon-energy measurement","https://journals.iucr.org/s/issues/2016/01/00/xl5021/"],
 ["Gas monitor detector","https://journals.iucr.org/s/issues/2018/01/00/xt5011/index.html"],
 ["FL26 · Reaction microscope and neon","https://journals.iucr.org/s/issues/2019/03/00/ig5065/index.html"],
 ["NIST · Neon ionization energies","https://physics.nist.gov/PhysRefData/Handbook/Tables/neontable1.htm"]
];
