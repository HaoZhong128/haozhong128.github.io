import {STAGES} from './indus-time.js';
import {injectorText,injectorReading} from './indus-injector-text.js';
import {injectorPlot} from './indus-injector-plots.js';
import {smallText,smallReading} from './indus-small-text.js';
import {smallPlot} from './indus-small-plots.js';
import {linkText,linkReading} from './indus-link-text.js';
import {linkPlot} from './indus-link-plots.js';
import {ringText,ringReading} from './indus-ring-text.js';
import {ringPlot} from './indus-ring-plots.js';
import {bl04Text,bl04Reading} from './indus-bl04-text.js';
import {bl04Plot} from './indus-bl04-plots.js';
const pair=(en,zh)=>({en,zh});
const copy={...injectorText,...smallText,...linkText,...ringText,...bl04Text};
export const indusChapters=STAGES.map(c=>{
 const [en,zh,a,b,badge]=copy[c.id];return {...c,title:pair(en,zh),copy:pair(a,b),metric:pair(badge,badge)};
});
const panels={injector:[injectorReading,injectorPlot],small:[smallReading,smallPlot],link:[linkReading,linkPlot],injection:[linkReading,linkPlot],ring:[ringReading,ringPlot],optics:[bl04Reading,bl04Plot],experiment:[bl04Reading,bl04Plot]};
export const reading=(id,s,l)=>panels[s.system][0](id,s,l);
export const plot=(id,s,lang)=>panels[s.system][1](id,s,lang);
export const indusNotes=pair(
 'Both storage rings use the same microtron and booster. The two cycles show 450 and 550 MeV extraction. Indus-2 accumulates at 550 MeV and ramps to 2.5 GeV. The 90 m transfer includes the shared part of TL-2. Coordinates, short drifts, branch angles and some apertures are fitted to published layouts. The thin septum uses the listed 2° option. The 17 mm bump and 22 mm blade are design examples. The 26 mm incoming coordinate, damping rate, 16 passes and charge per pulse are illustrative. The 288-slot pattern is one available timing mode. The 20 operating beamlines follow the 2025 report. BL04 is shown in detail, including an illustrative 24 keV scan. The other ports end at representative front ends. Beam widths, times, visible colours, sample concentrations, spectra and detector counts are scaled or simulated.',
 '两座储存环共用微加速器和增强器，分别演示 450 和 550 MeV 引出。Indus-2 先在 550 MeV 积累，再升到 2.5 GeV。约 90 m 的输运距离已包含 TL-2 共用段。元件坐标、短漂移、分支角度和部分孔径按公开布局拟合。薄隔板选用清单中的 2° 规格。17 mm 凸轨和 22 mm 隔板位置来自设计研究。新束位置 26 mm、阻尼速率、十六轮填充和单次电荷均为示例。填入 288 个桶是可选模式之一。按 2025 年运行报告布置 20 条光束线，BL04 详细展示 24 keV 扫描示例，其余光口画到代表性前端。束流尺寸、时间和可见颜色经过缩放或映射，样品浓度、能谱和探测计数采用合成数据。');
export const indusSources=[
 ["RRCAT · 2026 calendar","https://www.rrcat.gov.in/technology/accel/Indus_Operation_Calendar_2026.pdf"],
 ["RRCAT · 2027 calendar","https://www.rrcat.gov.in/technology/accel/Indus_Operation_Calendar_2027.pdf"],
 ["Indus · 2025 user report, pp. 5–15","https://info.rrcat.gov.in/beamline/IndusUsageReport2025.pdf"],
 ["RRCAT · Indus-2","https://www.rrcat.gov.in/technology/accel/indus/indus2.html"],
 ["RRCAT · Magnet inventory","https://www.rrcat.gov.in/technology/accel/amtd/amtd_2.html"],
 ["RRCAT · Replacement microtron","https://www.rrcat.gov.in/newsletter/NL/nl2017/issue2/pdf/A1.pdf"],
 ["APAC 1998 · Common injector and Indus-1","https://proceedings.jacow.org/a98/APAC98/4E102.PDF"],
 ["EPAC 2000 · Indus-1","https://proceedings.jacow.org/e00/PAPERS/WEP3B01.pdf"],
 ["APAC 2004 · Single-kicker injection","https://proceedings.jacow.org/a04/PAPERS/THP16059.PDF"],
 ["EPAC 2002 · TL-3 optics and transfer layout","https://proceedings.jacow.org/e02/PAPERS/TUPLE050.pdf"],
 ["APAC 2004 · Design of the four-kicker bump","https://proceedings.jacow.org/a04/PAPERS/MOP15030.PDF"],
 ["RRCAT · Pulsed power","https://www.rrcat.gov.in/technology/accel/indus/psd/psa/ppss.html"],
 ["RRCAT · Eight available filling patterns","https://www.rrcat.gov.in/technology/accel/indus/acs/i2_timing_system.html"],
 ["WAO · 20 / 450 / 550 / 2500 MeV operation","https://www-conf.kek.jp/wao/WAO2021/material/33-contribution/1951-WAO-2021_29Sept.pdf"],
 ["APAC 2007 · Eight-cell lattice","https://proceedings.jacow.org/a07/PAPERS/TUYMA02.PDF"],
 ["RRCAT · Injection and emittance","https://www.rrcat.gov.in/technology/accel/indus/ioapdd/apsact.html"],
 ["RRCAT · Six RF cavities","https://www.rrcat.gov.in/technology/accel/indus/rml/rf2.html"],
 ["RRCAT · Undulator vacuum chambers","https://www.rrcat.gov.in/technology/accel/indus/uhvl/ap.html"],
 ["RRCAT · BL04 imaging","https://www.rrcat.gov.in/technology/accel/srul/beamlines/bl_imaging.html"],
 ["Agrawal et al. · Imaging optics, 2015","https://journals.iucr.org/s/issues/2015/06/00/ig5028/"],
 ["Agrawal et al. · Front end and crystal geometry, 2021","https://journals.iucr.org/s/issues/2021/05/00/il5064/"],
 ["LBNL · Characteristic X-ray energies","https://xdb.lbl.gov/Section1/Table_1-2.pdf"]
];
