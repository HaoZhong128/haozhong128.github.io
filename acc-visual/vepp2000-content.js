import * as L from './vepp2000-layout.js';
import {STAGES,smooth,clamp} from './vepp2000-physics.js';
import {veppState} from './vepp2000-model.js';
const pair=(en,zh)=>({en,zh});
const scenes=[
 ['Thermionic gun','热阴极电子枪','Heat releases electrons from the cathode. An electric field draws them into the gun gap. The buncher gives the trailing particles a chance to catch up.','加热使电子逸出阴极表面。电场把它们拉过枪的间隙，聚束段再让后面的电子逐步追上前面的电子。','VEPP-5 · e⁻'],
 ['The driver linac','驱动直线加速器','The electrons cross successive RF cells in an accelerating phase. A bend turns the 280 MeV bunch back toward the conversion line.','电子在加速相位依次穿过射频腔，获得能量。弯铁把达到 280 MeV 的电子束掉转方向，送往转换靶。','e⁻ · 280 MeV'],
 ['Positrons in tantalum','钽靶产生正电子','The drive electron loses energy as it radiates a gold photon in tantalum. The photon moves forward and converts in a nuclear field. A blue electron diverges while the orange positron enters the capture coil.','钽靶中，入射电子辐射出一颗金色光子并损失能量。光子向前穿行，在原子核电场中转化成电子对。蓝色电子偏离轴线，橙色正电子进入俘获线圈。','e⁻ → γ → e⁺ e⁻'],
 ['Capture and acceleration','俘获与二次加速','The capture solenoid confines part of the broad secondary spray. The RF phase accepts positrons for acceleration. The grey points in the preceding shower mark losses.','俘获螺线管约束四散的次级粒子，后级直线加速器以适合正电子的射频相位接收并加速束团。上一幕的灰点表示超出接受范围的粒子。','e⁺ · 430 MeV'],
 ['Into the damping ring','注入阻尼环','The transfer magnets aim the bunch along the lower straight. A short kick brings the incoming trajectory onto the stored orbit. Its effect must vanish before the bunch returns.','输运磁铁把正电子导向图中下方的直线节。快速磁铁短暂改变入射方向，使束团并入储存轨道，脉冲在束团返回之前撤去。','VEPP-5 · 27.4 m'],
 ['Radiation damping','辐射阻尼','Synchrotron photons leave along the tangent. RF restores the mean energy mainly along the reference direction. With repeated turns the transverse spread shrinks.','同步辐射光沿轨道切线飞出，射频腔主要沿纵向补回平均能量。经过许多圈，粒子横向运动的幅度逐渐收缩。','430 MeV · 10.94 MHz'],
 ['The K-500 tunnel','K-500 输运隧道','An extracted bunch descends into the shared tunnel. Alternating quadrupoles guide the beam in both planes before the line rises to the booster. The 250 m route is shortened here.','引出后的束团进入共用隧道。交替排列的四极磁铁在两个横向平面约束束流，末段再抬升至增强器。图中压缩了约 250 m 的输运距离。','K-500 · ≈ 250 m'],
 ['Injection into BEP','注入 BEP 增强器','The incoming bunch passes the magnetic septum alongside the circulating path. A timed kick removes the remaining angular offset, then switches off for the next turn.','入射束沿切割磁铁一侧接近环内轨道，定时脉冲消除剩余的入射角差。束团下一圈返回时，脉冲已经消失。','BEP · 22.35 m'],
 ['Ramping the booster','BEP 升能','RF raises the momentum. The twelve bending magnets increase their fields with magnetic rigidity so the radius stays fixed. Speed changes very little at these energies.','射频腔提高粒子动量，十二块弯铁随磁刚度同步增强磁场，使弯转半径保持不变。在这一能区，粒子的速度只发生很小的变化。','430 → 500 MeV · 12 × 30°'],
 ['Bump and extraction','局部凸轨与引出','A local orbit bump brings the bunch near the extraction septum. The pulsed deflection sends it to the other side of the septum and into the transfer line.','局部凸轨把束团移向引出切割磁铁，随后快速偏转让束团通过切割磁铁的另一侧，进入通往对撞环的输运线。','BEP → VEPP-2000'],
 ['Store the positron bunch','正电子并入对撞环','The transfer line forks inside the collider. The positron branch meets the injection straight tangentially. The orange bunch then circulates alone while the injector changes mode.','输运线在对撞环内分叉，正电子支路沿切向接入注入直线节。橙色束团先独自在环中周回，等待注入器切换工作模式。','e⁺ · 500 MeV'],
 ['Retract the target','电子模式移开钽靶','The target lifts clear. In the 2025 example, switching species in K-500 takes 26 s. Primary electrons now pass straight through. The secondary linac changes RF phase to accelerate negative charge.','抬起钽靶让出通道。2025 年报告中，K-500 切换粒子种类需 26 秒。初级电子直接通过，后级直线加速器切换射频相位，为带负电的电子加速。','e⁻ · 280 → 430 MeV'],
 ['Reuse the injector','电子复用注入链','Electrons enter the opposite straight of the damping ring. Transfer magnets and the booster are configured for electrons. The same K-500 tunnel and BEP carry the next fill.','电子从阻尼环另一侧进入，沿相反方向周回。输运磁铁和增强器切换到电子模式，新束团再次经过 K-500 与 BEP。','e⁻ · DR → K-500 → BEP'],
 ['Counter-rotation','电子反向注入','The electron branch merges at the other end of the injection straight. The arrival time is chosen so the blue and orange bunches meet at the two detector centres.','蓝色的电子束经另一条支路从注入直线节的另一端入环。调节到达时间，让它与橙色的正电子束在两台探测器中心相遇。','e⁻ + e⁺ · 1 × 1'],
 ['One ring, two directions','单环双向储存','One bunch of each charge travels in a common magnetic lattice. Opposite charge and opposite velocity give inward bending for both. The RF runs at fourteen times the revolution frequency.','各一个电子和正电子束团共用磁铁。两束的电荷、速度符号均相反，因而都向环内弯转。射频频率为周回频率的 14 倍。','24.388 m · h = 14'],
 ['Round beams at the waist','圆束末端聚焦','Solenoids on either side focus both transverse planes. The two circular envelopes contract to the same waist. The width comparison uses published 1 GeV optics, with transverse size enlarged.','对撞点两侧的螺线管同时聚焦两个横向平面。两个圆形截面在中心收至共同束腰。束宽对比采用公开的 1 GeV 光学参考值，横向尺寸已放大。','β* = 8.5 cm · σx = σy'],
 ['Two interaction points','两个对撞点','The bunches cross at SND and then at CMD-3 half a revolution later. Most particles pass through. We now follow one selected annihilation at CMD-3.','两束先在 SND 相遇，半圈后又在 CMD-3 相遇。大多数粒子直接穿过对方束团。下面选取一次发生在 CMD-3 中心的湮灭。','SND ↔ CMD-3 · 40.7 ns'],
 ['Two charged pions','一对带电 π 介子','At the crossing, a selected electron and positron annihilate. Two oppositely charged pions fly out. The 1.3 T tracking field bends their paths in opposite senses.','选取的一对电子与正电子在中心湮灭，产生两个电荷相反的 π 介子。探测器内的 1.3 T 磁场使两条径迹向相反方向弯曲。','CMD-3 · e⁺e⁻ → π⁺π⁻'],
 ['Gas, drift and avalanche','电离、漂移与雪崩','A pion ionizes the chamber gas. Liberated electrons drift toward a sense wire, multiply near its surface and trigger a delayed time record. Compare nearby wires with different drift distances.','π 介子使气体电离，自由电子向信号丝漂移，在丝附近倍增，经过电子学延迟后留下时间记录。相邻信号丝的漂移距离不同，读出顺序也会不同。','DC · 1,218'],
 ['From time to curvature','从漂移时间到曲率','A corrected time gives a distance to a wire, with two possible sides. A circle through the interaction point is fitted against the drift circles. Its radius determines transverse momentum.','修正后的漂移时间给出到信号丝的距离，却不能独自确定径迹在丝的哪一侧。对漂移圆拟合通过对撞点的圆弧，由半径求横向动量。','pT = 0.2998 |q| B R'],
 ['Recover the third dimension','恢复纵向坐标','Charge collected at the two ends of each wire locates the hit along the beam axis. Plotting this coordinate against transverse arc length gives the slope pz/pT.','比较信号丝两端收集的电荷，确定击中点沿束流轴的位置。将该坐标与横向弧长一起拟合，就能由斜率求出纵向动量。','z ∝ (QA − QB) / (QA + QB)'],
 ['Energy and time signals','能量沉积与飞行时间','Replay the same collision. The tracks cross liquid xenon, time-of-flight counters and CsI. Energy deposits appear before the readout channels. A pion can carry energy beyond these layers.','回放同一次对撞。粒子依次穿过液氙、飞行时间计数器和碘化铯晶体。先有能量沉积，再有电子学读出。π 介子还能把部分能量带出这些层。','LXe → TOF → CsI'],
 ['Reconstruct the event','重建对撞事例','Extrapolate the fitted tracks to the outer signals. Assigning the pion mass to each track gives two four-momenta. Their sum yields the reconstructed invariant mass.','把拟合径迹外推到外层信号位置。在两条径迹均为 π 介子的假设下，由动量计算各自的四动量，再从四动量之和求出不变质量。','CMD-3 · M(π⁺π⁻)'],
 ['SND and two photons','SND 双光子事例','At the other interaction point, a different annihilation produces two photons. They leave no charged tracks. Three NaI(Tl) layers sample the showers. For each direction, sum the three radial signals to estimate the photon energy.','在另一对撞点，独立的一次湮灭产生两个光子。光子不留下带电径迹，三层碘化钠晶体记录簇射。沿各自的入射方向累加三层信号，估算两个光子的能量。','SND · e⁺e⁻ → γγ']
];
export const veppChapters=STAGES.map((s,i)=>{const [en,zh,a,b,metric]=scenes[i];return {...s,title:pair(en,zh),copy:pair(a,b),metric:pair(metric,metric)};});
export const veppNotes=pair(
 'The tour uses a 500 MeV beam example. The waist plot separately uses 1 GeV reference optics. Directions follow the IPAC 2025 drawing. The machine has operated with reversed polarity. The diagram does not report live settings. Ring lengths and main magnet counts follow published values. The feed crossover height, transfer distances, local lattice spacing, apertures, bunch sizes, kicks, time scales and detector segmentation are schematic. Both events, channel values and electronics delays are synthetic. The fit assumes a common transverse origin and pion masses. The fit uses wire-end charge division without a liquid-xenon strip correction. The ideal helix extrapolates the 1.3 T tracking field through the calorimeter. The four final-focus solenoids have a separate 13 T design limit.',
 '导览选取单束 500 MeV 的示例，束腰图单独采用 1 GeV 参考光学。方向按 IPAC 2025 总图绘制，装置曾反转磁场极性，图示不代表实时极性。环周长和主要磁铁数量采用公开值。跨线高度、输运距离、局部元件间距、孔径、束团尺寸、脉冲、时间和探测器分段均有示意缩放。两个事例、通道数据和读出延迟均为合成示例。拟合假设共同的横向顶点及 π 介子质量。纵向拟合只用丝两端电荷，未加液氙条读出校正。向量能器外推时按 1.3 T 均匀磁场近似延伸螺旋径迹。四台末端聚焦螺线管的设计上限为 13 T。');
export const veppSources=[
 ['BINP · 2026','https://inp.nsk.su/images/dost2026/fur26_1.pdf'],
 ['VEPP-5 & BEP · IPAC 2016','https://vepp2k.inp.nsk.su/sites/default/files/ipac2016_v2000v5.pdf'],
 ['VEPP-2000 · IPAC 2025','https://meow.elettra.eu/81/pdf/MOPM110.pdf'],
 ['CMD-3 · 2026','https://indico.sns.it/event/140/contributions/1428/attachments/392/1169/Solodov_CMD_PhiPsi2026.pdf'],
 ['VEPP-5 · IPAC 2025','https://inspirehep.net/files/bc5bac780e6bf9f4170e1c9a75e15345'],
 ['CMD-3 · DC','https://cds.cern.ch/record/2302011/files/425-1594-2-PB.pdf'],
 ['CMD-3 · PID','https://arxiv.org/abs/2008.05548'],
 ['SND · NaI(Tl)','https://inspirehep.net/files/95ddb2b9d06bcb19fc815f7d530c14ba']
];

const {add,mul,mix,sub,localPoint,cmdFrame:cmd,sndFrame:snd}=L;
function detectorOffset(frame,x,y,z){return sub(localPoint(frame,x,y,z),frame.center);}
export function veppCamera(stage,local=0,aspect=1.5){
 const s=veppState(stage,local),f=s.progress,head=s.beams.at(-1)?.p;
 const k=Math.max(1,1.35/Math.max(.5,aspect));
 let target=head||L.CMD,offset=[.5,2.4,2.4];
 if(stage==='overview'){target=[-21.1,0,1.05];offset=mul([.28,.826,.49],Math.max(42,80/aspect));}
 else if(stage==='gun'){target=L.driver.point(.047);offset=[.16,.85,1.50];}
 else if(stage==='driver'){offset=[-.62,3.8,4.35];}
 else if(stage==='conversion'){const close=smooth((f-.055)/.27),out=smooth((f-.56)/.40);
   target=add(L.target,[.212*out,0,0]);offset=mix([.22,.84,1.63],mix([.015,.075,.55],[.10,.46,1.12],out),close);}
 else if(stage==='capture'){offset=mix([.26,1.1,1.78],[.45,3.65,4.45],smooth(f/.48));}
 else if(stage==='dr-injection'){offset=[.5,4.2,3.3];}
 else if(stage==='damping'){target=L.DR.center;offset=[.5,14.4,6.1];}
 else if(stage==='transfer'){offset=[.1,7.2,5.3];}
 else if(stage==='bep-injection'){target=L.BEP.at(L.bepIn);offset=[.35,5.45,4.31];}
 else if(stage==='bep-ramp'){target=L.BEP.center;offset=[.23,13.2,6.0];}
 else if(stage==='bep-extraction'){target=mix(L.BEP.at(L.bepOut),head,smooth((f-.25)/.29));offset=[.4,4.96,3.3];}
 else if(['positron-injection','electron-injection'].includes(stage)){
  const w=smooth((f-.38)/.24);target=mix(head,[0,0,0],w);offset=mix([0,5.4,3.8],[.24,14.5,6.4],w);
 }else if(stage==='electron-bypass'){target=mix(mix(head,L.target,smooth(f/.32)),head,smooth((f-.36)/.12));offset=mix([.18,2.2,2.85],[.29,5.8,6.8],smooth((f-.41)/.16));}
 else if(stage==='electron-chain'){
  const a=smooth((f-.32)/.14),b=smooth((f-.54)/.13),c=smooth((f-.84)/.16);
  target=mix(mix(mix(L.DR.center,head,a),L.BEP.center,b),[-5.8,0,3.8],c);offset=[0,19.5,9];
 }else if(['storage','encounters'].includes(stage)){target=[0,0,0];offset=[.24,14.5,6.4];}
 else if(stage==='round-beams'){target=L.CMD;offset=detectorOffset(cmd,-3.0,2.86,.42);}
 else if(stage==='annihilation'){offset=detectorOffset(cmd,-1.91+2.25*smooth((f-.09)/.65),1.04,1.97+.60*smooth(f));}
 else if(stage==='drift'){
  const q=smooth(f/.33)*(1-smooth((f-.82)/.18));
  target=mix(L.CMD,localPoint(cmd,-.207,-.178,-.073),q);offset=detectorOffset(cmd,.045,.038,1.16-q*1.014);
 }else if(stage==='transverse-fit'){offset=detectorOffset(cmd,.001,.004,1.19);}
 else if(stage==='longitudinal'){const a=smooth(f/.78);offset=detectorOffset(cmd,.05-1.6*a,.16+.49*a,1.24-.81*a);}
 else if(stage==='snd'){target=L.SND;offset=detectorOffset(snd,.52,.56,1.94);}
 else offset=detectorOffset(cmd,.54,.69,2.83);
 return {stage,local,target,position:add(target,mul(offset,stage==='overview'?1:k))};
}
export function moveVEPPCamera(camera,target,view,dt){
 const prior=camera.userData.veppView;
 if(prior?.stage===view.stage&&Math.abs(view.local-prior.local)<.55){
  const shift=sub(view.target,prior.target);
  camera.position.fromArray(add(camera.position.toArray(),shift));target.fromArray(add(target.toArray(),shift));
 }
 camera.userData.veppView=view;
 const w=1-Math.exp(-clamp(dt,.001,.12)*4.85);
 target.fromArray(mix(target.toArray(),view.target,w));
 camera.position.fromArray(mix(camera.position.toArray(),view.position,w));
}
