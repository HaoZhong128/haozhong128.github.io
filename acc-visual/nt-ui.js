import {mountFacilityTour} from './facility-tour.js';
import {routeClock,pair} from './route-clock.js';
import {unit} from './nt-time.js';
import {feedStages,feedState} from './nt-feed.js';
import {feedText,feedReading} from './nt-feed-text.js';
import {feedPlot} from './nt-feed-plots.js';
import {ntStages,ntState} from './nt-ring.js';
import {ntText,ntReading} from './nt-ring-text.js';
import {ntPlot} from './nt-ring-plots.js';
import {rixsWorld,rixsDirection} from './nt-ring-orbit.js';
import {rixsStages,rixsState} from './nt-rixs.js';
import {rixsText,rixsReading} from './nt-rixs-text.js';
import {rixsPlot} from './nt-rixs-plots.js';
const sections=[
 {system:'linac',ids:feedStages,state:feedState,reading:feedReading,text:feedText,plot:feedPlot,
  duration:id=>/-(scan|cb[1-6]|below|bt2|bt3|incline)$/.test(id)?31:/-(achromat|fit|bunch|sband|divide|wall|blade|rejoin)$/.test(id)?27:21},
 {system:'ring',ids:ntStages,state:ntState,reading:ntReading,text:ntText,plot:ntPlot,
  duration:id=>/-(phase|wiggler|white)$/.test(id)?47:/-(lap|second|delay|segment|long|stack)$/.test(id)?38:/-(choose|camera|topup|fill|damp|voltage|station|four|stabilise|ports|profile)$/.test(id)?29:21},
 {system:'rixs',ids:rixsStages,state:rixsState,reading:rixsReading,text:rixsText,plot:rixsPlot,world:rixsWorld,dir:rixsDirection,
  duration:id=>/Scan|Elastic|M3|M2|Dispersion/.test(id)?34:/Map|Window|Loss|CCD|Events|Sample|Centroid|Aperture|Excite|Relax|Spectrum|Focus/.test(id)?26:22}
];
const user='https://user.nanoterasu.jp/',qst='https://www.qst.go.jp/',pasj='https://www.pasj.jp/web_publish/pasj2025/proceedings/PDF/';
export const nt={
 ...routeClock(sections,{focus:[0,0,-56],direction:unit([.09,1,.82]),distance:262,span:374}),
 id:'nanoterasu',name:'NanoTerasu',kicker:'NANOTERASU / SENDAI / JAPAN',detailLimit:234,
 copy:{
  title:pair('NanoTerasu · Two energies in one image','NanoTerasu · 一幅图中的两种光子能量'),
  chart:pair('From electron timing to energy loss','从电子时序到光子能损'),
  overview:pair('How much energy stays in the sample?','光子给样品留下了多少能量？'),
  about:pair('Follow electrons under the ring and up to the injection septum. At BL02U a grating sorts soft X-rays by height on a sample. A second grating sorts the scattered photons across a camera. Read both energies from each hit to map excitations in NiPS₃.','沿输运线从环下穿过，跟着电子抬升到注入隔板。在 BL02U，第一块光栅让不同能量的软 X 射线照在样品的不同高度。第二块光栅把散射光按能量横向排开。从每个光斑的行列位置读出两种能量，绘出 NiPS₃ 中的激发分布。'),
  chain:'3 GeV → C04U → BL02U → RIXS',
  systems:{linac:pair('LINAC / BT','直线与输运'),ring:pair('STORAGE RING','储存环'),rixs:pair('BL02U · RIXS','BL02U · 二维 RIXS')},
  captions:{linac:pair('Example pulses · time rescaled','脉冲示例 · 时间缩放'),ring:pair('Linear optics · motion enlarged','线性光学 · 摆动放大'),rixs:pair('Simulated hits · paths enlarged','模拟光斑 · 偏折放大')}
 },
 notes:pair('The 110 m linac is shown on a fitted 112.4 m reference axis. Magnet locations follow published plans, with estimated spacing and support dimensions. The site view widens components and abbreviates the nine other user ports. The Q scan and timing errors are simulated. The 400 mA fill and 2.9 MV RF example refer to different operating studies. Energy balance uses the bare ring. Undulator motion is magnified 2,270 times. BL02U uses central rays and an illustrative arm orientation. The 45 × 40 scan uses synthetic events. Positive loss means incident minus outgoing energy.',
 '标称 110 m 的直线采用从布局图拟合的 112.4 m 标尺。磁铁位置依照公开图纸，部分间隔、支承尺寸按比例估计。总览加粗元件，另九处用户光口仅示意前段。四极扫描、到达时差均为模拟。400 mA 填充与 2.9 MV 射频示例对应不同研究阶段，能量收支按裸环计算。波荡轨迹放大 2270 倍。BL02U 采用主光线近似，谱仪臂方位为示意。45 × 40 扫描使用合成事件，正能损定义为入射能量减出射能量。'),
 sources:[['NanoTerasu · 2027A',user+'project-apply-en/3512/?lang=en'],['QST · Linac',qst+'site/nt-center/linac.html'],
  ['Kan et al. · Injector optics',pasj+'FRP0/FRP005.pdf'],['Obara et al. · Commissioning',qst+'uploaded/attachment/46325.pdf'],
  ['QST · Injection layout','https://www.pasj.jp/web_publish/pasj2023/proceedings/PDF/THOB/THOB11_oral.pdf'],
  ['QST · 400 mA',qst+'site/press/20250905.html'],['PASJ · Bunch feedback',pasj+'WEP0/WEP087.pdf'],
  ['QST · Insertion devices',qst+'site/nt-center/id.html'],['JASRI · User ports',user+'beamlines-operation-status/3590/?lang=en'],
  ['QST · MPW',qst+'uploaded/attachment/26729.pdf#page=14'],['BL13U · Phase shifters','https://journals.iucr.org/s/issues/2026/01/00/ing5021/'],
  ['JASRI · BL02U',user+'wp-content/uploads/2026/04/02u_ppt_2026B_en.pdf'],
  ['BL02U · Optics','https://iopscience.iop.org/article/10.1088/1742-6596/3010/1/012115'],
  ['Miyawaki · Spectrometer','https://arxiv.org/pdf/2601.07889'],['NiPS₃ · 2D RIXS','https://journals.iucr.org/s/issues/2026/03/00/ok5153/index.html']],
 noElectrons:rixsStages,
 additionalPhotons:['nt-ports','nt-long','nt-hard','nt-pair','nt-phase','nt-wiggler','nt-white','nt-camera','nt-profile','nt-choose',...ntStages.slice(-5),...rixsStages.slice(0,23)],
 photonColour:id=>id.startsWith('rx')?'#7949ca':'#ed9609',
 legendFor(id,l){
  const k=ntStages.indexOf(id);
  if((k>=0&&k<16)||id==='nt-topup'||feedStages.indexOf(id)>=49)return [l('Injected','注入电子'),'#e55715'];
  if(id==='feed-scan'||id==='feed-fit')return [l('Screen','荧光屏'),'#16ab86'];
  if(/^(nt-(mode|slots|gain|rfphase|voltage)|feed-(flip|store|divide|cells))$/.test(id))return [l('RF field','射频场'),'#f49921'];
  if(/^rx(Excite|Relax|Sample)$/.test(id))return [l('Hole','空穴'),'#e35356'];
  if(/^rx(Pixel|Events|Centroid)$/.test(id))return [l('CCD hits','CCD 记录'),'#10acbf'];
  if(/^rx(Elastic|Scan|Map|Window|Loss)$/.test(id))return [l('Selected hits','选中事件'),'#df9a27'];
  return null;
 },
 loadScene:async n=>{const [{mountNtScene},{mountFacilityScene}]=await Promise.all([import('./nt-scene.js'+(n?'?retry='+n:'')),import('./facility-scene.js')]);return (host,opts)=>mountNtScene(host,opts,mountFacilityScene);}
};
export const mountNt=(host,options)=>mountFacilityTour(host,nt,options);
