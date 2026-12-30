import {ESRF_STAGES,ESRF_STARTS,injectionState,linacState,rfState,undulatorState,boosterState,opticalFront,latticeState,clamp,ease} from './esrf-physics.js';
import {ringPoint,linacPoint,boosterPoint,transferPoint,beamlinePoint,photonPoint,BOOSTER_CENTER,sample,pathTangent} from './esrf-layout.js';
const pair=(en,zh)=>({en,zh});
export const esrfChapters=[
 {tag:'01 / THERMIONIC GUN',tagZh:'01 / 热阴极电子枪',title:pair('Select one pulse','栅极选出一个脉冲'),
  copy:pair('Heating frees electrons from the cathode. When the grid turns green, one group passes through its openings. The grid closes behind this group as the anode accelerates it to 100 keV.','阴极受热后释放电子。栅极变绿时，电子穿过栅孔。栅极重新截止，已经通过的这批电子在阳极电场中加速到 100 keV。'),
  metric:pair('Triode · 100 keV','三极电子枪 · 100 keV')},
 {tag:'02 / STANDING-WAVE BUNCHER',tagZh:'02 / 驻波聚束器',title:pair('Bunch and accelerate','聚束与加速'),
  copy:pair('The RF field gives the tail more speed than the head. In the drift, the tail catches up. Two six-metre sections then accelerate the bunch. The orange arrows show the axial electric field. An electron accelerates opposite to this field.','射频场让脉冲尾部电子比前端更快。进入漂移段后，后方电子逐渐追上前方。随后两根 6 m 结构加速束团。橙色箭头表示轴向电场，电子受力方向与它相反。'),
  metric:pair('2 × 6 m · two 35 MW klystrons','两段 6 m · 两台 35 MW 速调管')},
 {tag:'03 / TL1 · INJECTION',tagZh:'03 / TL1 · 注入',title:pair('Select the beam energy','选择束流能量'),
  copy:pair('The first bend separates electrons by momentum. Pink and green tracks show the two tails stopped at the jaws. The accepted core passes the second bend, then a septum and a fast kicker place it on the booster orbit.','第一块弯铁按动量把电子横向分开。粉色和绿色表示两侧偏离过大的电子，在狭缝处被挡住。中间通过的部分经过第二块弯铁，再由隔板磁铁与快踢铁送上增强器中心轨道。'),
  metric:pair('TL1 · 16 m · two 15° bends','TL1 · 16 m · 两个 15° 弯铁')},
 {tag:'04 / BOOSTER SYNCHROTRON',tagZh:'04 / 增强器同步加速器',title:pair('Ramp to 6 GeV','爬升到 6 GeV'),
  copy:pair('Four five-cell RF cavities add energy on successive turns. The dipoles strengthen as momentum rises, keeping the orbit fixed. The electron already travels close to light speed at 200 MeV. Each circuit here stands for many revolutions.','四套五单元射频腔逐圈增加电子能量。弯铁磁场跟着动量上升，轨道保持不变。电子在 200 MeV 时已接近光速，画面中的每圈代表许多实际圈次。'),
  metric:pair('≈ 300 m · 4 Hz · 66 dipoles','约 300 m · 4 Hz · 66 块弯铁')},
 {tag:'05 / TL2 · CELLS 3–4',tagZh:'05 / TL2 · 第 3、4 单元',title:pair('Top up a stored bunch','向同一束团补充电子'),
  copy:pair('A local bump, a fast kick and extraction septa send the bunch into TL2. At S3 the dark blue bunch and the pale stored bunch arrive side by side in one RF bucket. K1–K4 release the bump. Radiation damps their relative oscillation.','引出凸轨、快踢铁和引出隔板把束团送入 TL2。在 S3 处，深蓝色新束和浅蓝色储存束位于同一射频桶，横向隔开。K1–K4 形成的凸轨回落，新束相对旧束的振荡因辐射阻尼而减弱。'),
  metric:pair('TL2 · 66 m · S1 → S2 → S3','TL2 · 66 m · S1 → S2 → S3')},
 {tag:'06 / HYBRID MULTI-BEND ACHROMAT',tagZh:'06 / 混合多弯消色散结构',title:pair('Seven bends in one cell','一个单元的七次偏转'),
  copy:pair('Four gradient bends flank three bends that also focus the beam. Green and pink mark opposite momentum offsets. The paths separate at two groups of sextupoles, which correct chromatic focusing errors, then reunite at the straight.','三个兼具聚焦作用的复合弯铁两侧分布四个纵向梯度弯铁。绿色和粉色表示相反的动量偏差。两条轨迹在六极铁组附近分开，这里可修正聚焦随动量变化的误差。进入直线段时轨迹重合。'),
  metric:pair('32 cells · natural εₓ = 133 pm·rad','32 单元 · 自然 εₓ = 133 pm·rad')},
 {tag:'07 / SINGLE-CELL RF CAVITIES',tagZh:'07 / 单腔室射频腔',title:pair('Restore the turn loss','补回每圈能量损失'),
  copy:pair('Bending and insertion devices cost about 2.5 and 0.5 MeV per turn. Follow one pass from C25 to C5 and C7. Each flash marks a gap crossing at an accelerating phase. The meter sums equal illustrative kicks from all 13 cavities.','弯铁和插入件每圈分别消耗约 2.5 和 0.5 MeV。沿束流从 C25 到 C5、C7。每次闪光都对应电子在加速相位过隙。读数将 3 MeV 平均分摊到 13 个腔，逐腔累加。'),
  metric:pair('352.374 MHz · C25 / C5 / C7 · 3 + 5 + 5','352.374 MHz · C25 / C5 / C7 · 3＋5＋5')},
 {tag:'08 / ID31 · U14',tagZh:'08 / ID31 · U14',title:pair('Forward X-rays','沿前向发出的 X 射线'),
  copy:pair('The lifted top array exposes the electron’s horizontal oscillation. At each transverse turning point the velocity points forward. The gold wavefronts show successive emissions that can reinforce at resonant wavelengths. The electron follows the ring, while the X-rays continue straight.','上排磁极剖开后可看到电子的水平摆动。在横向位移的极值处，电子速度指向前方。金色波前表示相邻周期的辐射，在满足共振条件的波长上能够相长叠加。电子沿环偏转，X 射线沿切线直行。'),
  metric:pair('Cryogenic in-vacuum undulator · 14.5 mm period','低温真空内波荡器 · 周期 14.5 mm')},
 {tag:'09 / ID31 · OPTICS',tagZh:'09 / ID31 · 光学系统',title:pair('Select and focus 60 keV','选出并聚焦 60 keV 光束'),
  copy:pair('Slits limit angular spread and T1 conditions the white beam. At C1 the selected gold band diffracts while the pink component goes straight to a stop. C2 restores a parallel exit. The T2 and T3 lenses focus the selected beam.','狭缝限制接收角，T1 调理白光。第一块晶体 C1 把金色能段衍射出去，未选中的粉色分量直达挡块。C2 让出光恢复平行。T2 和 T3 透镜组把选出的光束聚到样品处。'),
  metric:pair('Si(111) · Laue–Laue · 60 keV','Si(111) · 双 Laue 透射 · 60 keV')},
 {tag:'10 / WAXS · READOUT',tagZh:'10 / 广角散射 · 读出',title:pair('Read a powder pattern','从衍射环读出晶面间距'),
  copy:pair('Grains with different orientations scatter X-rays into cones. Hits build up in three rings. A radial scan groups their radii. After correcting for display magnification, the innermost peak gives 2θ and then d by Bragg’s law.','取向各异的晶粒把 X 射线散射成锥面，在探测器上逐点积累成三条环。沿半径扫描并汇总各落点。扣除画面放大倍率后，由最内圈的峰位求出散射角 2θ，再用布拉格定律反推晶面间距。'),
  metric:pair('Synthetic powder data · 2d sin θ = λ','合成粉末衍射数据 · 2d sin θ = λ')}
].map((c,i)=>({...c,id:ESRF_STAGES[i],start:ESRF_STARTS[i]}));
const blend=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f);
function shot(target,tangent,d,vertical=.74,fore=-.25){
 const [x,,z]=tangent,side=Math.sqrt(1-vertical*vertical-fore*fore);
 return {target,offset:[d*(-side*z+fore*x),d*vertical,d*(side*x+fore*z)]};
}
function cameraMix(a,b,f){
 // Equal changes in projected size take comparable time at both ends of a long zoom.
 const r=Math.hypot(...b.offset)/Math.hypot(...a.offset);
 const q=Math.abs(1-r)<1e-6?f:Math.expm1(Math.log(r)*f)/(r-1);
 return {target:blend(a.target,b.target,q),offset:blend(a.offset,b.offset,q)};
}
const next=(t,a,b)=>ease((t-a)/(b-a));
const boost={target:BOOSTER_CENTER,offset:[22,64,40]},wide={target:[0,0,0],offset:[27,168,89]};
const scope=sample(ringPoint).concat(sample(boosterPoint),sample(linacPoint),sample(t=>photonPoint(48*t)));
const ringShot=(u,d)=>shot(ringPoint(u),pathTangent(ringPoint,u),d);
const trShot=(name,u,d)=>shot(transferPoint(name,u),pathTangent(v=>transferPoint(name,v),u),d);
const linacShot=(u,d)=>shot(linacPoint(u),pathTangent(linacPoint,u),d,.58,-.19);
const idShot=(s,d)=>shot(photonPoint(s),pathTangent(beamlinePoint,1),d,.82,-.21);
const endLens={target:photonPoint(41),offset:[-2,8,10]};
function view(stage,t){
 switch(stage){
 case 'gun':return linacShot(.035+.064*next(t,6,10),4.97);
 case 'linac':{
  const u=linacState(t).u;
  return cameraMix(linacShot(.099,4.97),linacShot(u,6.25+5.7*next(t,3.2,6.2)-5.3*next(t,11.1,14)),next(t,0,1.85));
 }
 case 'capture':{
  if(t>=8)return boost;
  const tr=trShot('tl1',clamp(t/8),6.65-2.35*next(t,1.1,3.45)+.75*next(t,4.5,6.5));
  return cameraMix(cameraMix(linacShot(1,6.65),tr,next(t,0,.95)),boost,next(t,6.75,8));
 }
 case 'booster':{
  if(t<14.45)return boost;
  const b=boosterState(t),near=shot(b.position,pathTangent(boosterPoint,b.turns),8.8);
  return cameraMix(boost,near,next(t,14.45,16));
 }
 case 'injection':{
  if(t<8)return trShot('tl2',t/8,8.8+10*next(t,1,3)-13*next(t,4.4,7.42));
  const u=injectionState(t).u,close=shot(injectionState(t).position,pathTangent(ringPoint,u),5.8);
  return t<14?cameraMix(close,wide,next(t,9.85,11.86)):cameraMix(wide,ringShot(u,9.7),next(t,18.26,20));
 }
 case 'lattice':{
  const l=latticeState(t);
  return cameraMix(ringShot(l.u,9.7+2.7*next(t,0,2.6)),ringShot(l.u,5.28),next(t,13.8,16));
 }
 case 'rf':{
  const r=rfState(t);
  const f=r.inTransit?1:t<5?next(t,3.02,4.5):t<11?Math.max(1-next(t,6.8,8.02),next(t,9.56,10.5)):1-next(t,11.4,12.06);
  const far=t<8?wide:{target:ringPoint(5/32),offset:[-23,26,11]};
  return cameraMix(ringShot(r.u,5.28),far,f);
 }
 case 'undulator':{
  if(t<3.2){
   const {u}=undulatorState(t);
   return cameraMix(ringShot(u,5.28),wide,t<1.5?next(t,0,1.16):1-next(t,2.04,3.2));
  }
  const detail=shot(beamlinePoint(.38),pathTangent(beamlinePoint,0),5.83,.91,-.17);
  return cameraMix(cameraMix(ringShot(30/32-1.08/(32*10.76),5.28),detail,next(t,3.2,4.55)),idShot(7.9,8.12),next(t,16.25,18));
 }
 case 'optics':{
  const s=opticalFront(t);
  return idShot(s,8.12+2.65*next(t,5.04,7.2)-2.65*next(t,11,13));
 }
 case 'diffraction':{
  const receiver=shot(photonPoint(44.9),pathTangent(beamlinePoint,0),11.9,.18,-.963);
  return cameraMix(cameraMix(idShot(33,8.12),endLens,next(t,0,3)),receiver,next(t,12.5,17.62));
 }
 default:return {target:[0,0,-4],offset:[60,86,92]};
 }
}
export function esrfCamera(stage,local=0,aspect=1.6){
 const {target,offset}=view(stage,local);
 let scale=Math.max(1,1.42/aspect);
 if(stage==='overview'||stage==='diffraction'&&local>1.5){
  const points=stage==='overview'?scope:[photonPoint(37),...[-3.3,3.3].flatMap(y=>[-3.3,3.3].map(z=>photonPoint(45,y,z)))];
  const dist=Math.hypot(...offset),back=offset.map(v=>v/dist),n=Math.hypot(back[0],back[2]),right=[back[2]/n,0,-back[0]/n],up=[-back[1]*back[0]/n,n,-back[1]*back[2]/n],dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0),tan=Math.tan(Math.PI/9);
  const padding=stage==='diffraction'?.3:5;let required=0;for(const p of points){const d=p.map((v,i)=>v-target[i]);required=Math.max(required,dot(d,back)+Math.max((Math.abs(dot(d,right))+padding)/(tan*aspect*.82),(Math.abs(dot(d,up))+padding)/(tan*.82)));}scale=Math.max(scale,1+(required/dist-1)*(stage==='diffraction'?next(local,1.5,3):1));
 }
 return {target,position:target.map((v,i)=>v+offset[i]*scale)};
}
export const esrfNotes=pair(
 'ESRF–EBS topology and standard seven-bend cells. Longitudinal spacing, injection optics, septum clearances, pole count in U14, transverse deflections, timing and turn count are schematic. Diagnostic screens remain retracted. The equally shared 3 MeV RF balance and qualitative dispersion show the mechanism. Installed RF follows the 2021 and 2026 reports. ID31 is the worked example. Other outlets give context. An idealised 60 keV exposure uses synthetic hits and a 1.9× radial display scale.',
 '按 ESRF–EBS 拓扑与标准七弯单元绘制。元件间距、注入光学、隔板间隙、U14 磁极数、横向偏转、时间和圈次均为示意。诊断屏处于收回状态。射频腔数量遵循 2021 和 2026 实装报告，每圈 3 MeV 按等份补回，色散只表示趋势。以 ID31 展开实验流程，其他出光口仅示意。60 keV 曝光和落点是合成数据，环半径在显示时放大 1.9 倍。');
export const esrfSources=[
 ['EBS parameters','https://www.esrf.fr/home/Accelerators/ebs---extremely-brilliant-source/ebs-parameters.html','EBS 参数'],
 ['Accelerator complex','https://www.esrf.fr/cms/live/live/fr/sites/www/home/Accelerators/the-accelerator-complex.html','注入器与输运线'],
 ['EBS design report','https://www.esrf.fr/files/live/sites/www/files/com%20photos/About%20Us/EBS-TECHREPORT-reduced.pdf','EBS 设计报告'],
 ['Booster (2025)','https://proceedings.jacow.org/ipac2025/pdf/MOPS051.pdf','增强器（2025）'],
 ['Installed RF','https://proceedings.jacow.org/ipac2021/papers/mopab108.pdf','射频实装报告'],
 ['Operation (2026)','https://doi.org/10.18429/JACoW-IPAC2026-THP2020','运行报告（2026）'],
 ['ID31 instruments','https://www.esrf.fr/home/UsersAndScience/Experiments/ID31/instrumentation.html','ID31 仪器'],
 ['ID31 Laue optics','https://proceedings.jacow.org/medsi2016/papers/frba01.pdf','ID31 双晶单色器']
];
