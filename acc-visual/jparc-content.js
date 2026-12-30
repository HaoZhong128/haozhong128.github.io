import * as L from './jparc-layout.js';
import {STAGES,smooth,clamp} from './jparc-physics.js';
import {jparcState} from './jparc-state.js';
import {kotoPoint,KOTO} from './jparc-koto.js';
const pair=(en,zh)=>({en,zh});
const scenes=[
 ['Negative hydrogen','负氢离子源','A radio-frequency discharge sustains a hydrogen plasma. Near the caesiated surface a neutral hydrogen atom captures another electron. The extraction field pulls the negative ion through the aperture.','射频放电维持氢等离子体。中性氢原子在覆铯表面附近再俘获一个电子，成为负氢离子。引出电场把它拉过小孔。','H + e⁻ → H⁻ · ≈ 50 keV'],
 ['RFQ bunch formation','射频四极场聚束','Four modulated vanes focus the ions across the channel. The varying vane tips create a longitudinal field that groups a continuous stream into bunches and accelerates them to 3 MeV.','四根调制翼片在横向聚焦负氢离子。起伏的翼尖产生纵向电场，让连续粒子流逐渐聚成一串束团，加速到 3 MeV。','RFQ · 324 MHz · 3 MeV'],
 ['Drift tubes and gaps','漂移管与加速间隙','The negative ions gain energy in the gaps. A conducting tube shields them while the field reverses. Faster ions cover more distance each RF cycle, so the spacing grows along the linac.','负氢离子在间隙中获得能量，电场反向时由导电漂移管屏蔽。粒子越快，每个射频周期能走得越远，后面的间距也随之增大。','DTL → SDTL · 50 → 191 MeV'],
 ['Annular coupled cavities','环形耦合腔加速','Matching bunchers prepare the beam for a threefold increase in frequency. In the ACS, annular coupling cells link the accelerating cells. The 21 modules bring the ions to 400 MeV.','匹配聚束腔为射频频率升至三倍做好准备。ACS 的环形耦合单元连接各加速单元，21 个模块将负氢离子加速至 400 MeV。','ACS · 972 MHz · 400 MeV'],
 ['The 90° transfer','转弯进入快循环环','After the linac, two debunchers adjust longitudinal spread. Six dipoles turn the line through 90 degrees. A final matched section guides the ions to the stripping foil.','直线加速器之后，两台去聚束腔调节纵向分布。六块弯铁合计转向 90 度，经过末段匹配后，离子到达快循环环的剥离膜。','L3BT · 190.5 m'],
 ['Strip two electrons','剥离两个电子','A thin carbon foil removes both bound electrons. The proton joins the stored orbit while the much lighter electrons are separated. Changing the charge in the ring makes repeated injection possible.','负氢离子穿过薄碳膜，失去两个束缚电子。质子并入储存轨道，轻得多的电子被分离出去。环内改变电荷态使多圈注入成为可能。','H⁻ → p + 2e⁻'],
 ['Paint the phase space','相空间涂抹注入','The foil stays fixed while the closed orbit moves. Successive turns occupy different transverse amplitudes. Spreading the protons reduces peak density and limits repeated foil crossings.','剥离膜保持固定，凸轨磁铁移动闭合轨道。每一圈新注入的质子占据不同横向振幅，降低峰值密度，也减少储存粒子反复穿膜。','0.5 ms · ≈ 307 turns'],
 ['Rapid cycling','快循环同步加速','Two proton bunches circulate clockwise through 24 bends. Magnetic fields and RF frequency rise together as the beam accelerates from 400 MeV to 3 GeV in about half of the 40 ms cycle.','两个质子束团顺时针通过 24 块弯铁。磁场与射频频率同步上升，束流在约半个 40 ms 周期内从 400 MeV 加速到 3 GeV。','RCS · 25 Hz · h = 2'],
 ['Select a destination','逐脉冲分配','One extracted pair continues to the muon and neutron targets at MLF. For a different pulse the switching magnet bends the entire pair toward the Main Ring. The two routes cross other tunnels at different heights.','第一对束团沿 3NBT 前往材料与生命科学实验设施的缪子靶和中子靶。另一个脉冲到来时，分束磁铁把整对束团送往主环。部分交叉处有高度差。','3NBT / 3-50BT'],
 ['From RCS to MR','从快循环环到主环','The MR-bound pulse passes B15U and B15D, traverses the long matching line, then turns at BFIN. The historical name 3-50BT refers to the destination machine. This transfer carries 3 GeV protons.','通往主环的质子先经过 B15U 和 B15D，再穿过长输运段，最后在 BFIN 处转向。3-50BT 沿用历史命名，这条线上输送的是 3 GeV 质子。','3-50BT · 227.6 m · 3 GeV'],
 ['Injection in straight A','A 直线节注入','Magnetic septa bring the incoming pulse alongside the ring. Four kickers share a pulse long enough for the two bunches. Watch their successive deflections remove the offset. The orbit separation is enlarged.','磁切割器把入射束引到环内轨道旁。四块踢磁铁的脉冲平台覆盖同批的两个束团。沿入射方向逐块观察偏转，直至束流并入周回轨道。图中横向偏移已放大。','MR · A · 3 GeV'],
 ['Four pulse pairs','四批双束团注入','Each RCS pulse brings two bunches. They arrive one RF period apart, then the machine waits for the next pair 40 ms later. Four transfers load eight bunches in the counter-clockwise Main Ring.','快循环环每次送来两个束团，同一批的间隔为一个射频周期，相邻两批相隔 40 ms。四次注入后，八个束团在主环内逆时针周回。','4 × 2 · 0 / 40 / 80 / 120 ms'],
 ['The empty bucket','保留一个空桶','Nine RF buckets are equally spaced around the ring. Only eight contain beam. The hollow marker identifies the unoccupied bucket, a time window in which a fast extraction field can rise.','九个射频桶沿环均匀排列，其中八个装有束流。空心标记指示空桶。快引出磁场可以利用这段没有束团经过的时间上升。','h = 9 · 8 + 1'],
 ['Flatten the bunches','二次谐波展宽束团','Two harmonic cavities in A add a voltage at twice the fundamental frequency. The combination reduces the slope near the centre of the bucket. A broader bunch has a lower peak current.','A 直线节的两台谐波腔叠加两倍频率的电压，减小射频桶中心附近的电压斜率。束团展宽后，峰值电流随之降低。','A · h = 18 / C · h = 9'],
 ['Accelerate to 30 GeV','主环升能至 30 GeV','Ten fundamental cavities in C supply energy. The 96 bending magnets ramp with the momentum to hold the orbit. The 0.65 s ramp shown here follows a published slow-extraction cycle.','C 直线节的十台基频腔提供能量，96 块弯铁随动量同步升场，保持轨道。这里采用公开慢引出运行示例中的 0.65 秒升能过程。','MR · 3 → 30 GeV'],
 ['Fast extraction example','快引出独立演示','In this separate operating mode the kickers rise in the empty gap. All eight bunches leave in one turn. The beam turns into the inner transfer arc. This is a hardware example while the neutrino facility is under maintenance.','在这一独立运行模式中，快速磁铁趁空桶经过时升场，八个束团在一圈内全部引出。质子束转入内侧输运弧段。中微子设施处于维护期，这里展示快引出硬件原理。','FX · C · ≈ 5.23 μs'],
 ['Release the RF buckets','分两步解聚束','Return to a separate fill at 30 GeV for Hadron delivery. The RF voltage falls in two steps. Momentum differences spread the protons around the ring until the gaps fill and a coasting beam remains.','回到另一批达到 30 GeV 的质子，准备向强子实验设施供束。分两步降低射频电压，动量不同的质子逐渐沿环散开，空隙被填满，形成连续周回束。','SX · 30 GeV · RF → 0'],
 ['Third-integer resonance','三分之一整数共振','Sextupoles drive the horizontal resonance. As quadrupoles move the tune toward 67/3 the stable triangle shrinks. Particles outside it gain amplitude over successive turns and approach the septum.','六极磁铁激发水平共振。四极磁铁将工作点逐渐移向 67/3，相空间中的稳定三角形收缩。越过稳定边界的粒子振幅逐圈增大，接近切割器。','Qx → 67/3'],
 ['Separate the spill','静电与磁切割引出','An orbit bump brings the beam close to a diffuser and two electrostatic septa. The emerging particles separate gradually. After the collimator three magnetic septum groups increase the separation.','局部凸轨把束流推近扩散片与两台静电切割器。引出的粒子逐渐偏离周回轨道。越过准直器后，三组磁切割器继续增大两束之间的距离。','B · ESS1/2 → SMS1/2/3'],
 ['A two-second spill','两秒慢引出','As protons leave the ring, the extracted intensity is regulated for the experiment. In the April 2025 example, extraction efficiency was 99.67%. The 83% spill duty factor describes the uniformity of delivery.','质子逐渐离开主环，控制系统调节引出强度。2025 年 4 月的运行示例中，引出效率为 99.67%。这里的 83% 描述引出束流的时间均匀程度。','4.24 s · 92 kW'],
 ['The Hadron A-line','强子实验大厅 A 线','Follow a small sample of the extracted beam down the A-line. Transport magnets guide the primary protons to the production target. A separate KOTO example follows the secondary particles from here.','沿 A 线跟随一小段引出束。输运磁铁引导初级质子到达次级粒子产生靶。接下来用独立的 KOTO 示例展示靶后的粒子与探测过程。','A-line · 30 GeV'],
 ['Production in gold','金靶产生次级粒子','Protons strike a segmented gold target mounted on cooled copper. Some continue forward. A line at 16 degrees accepts a small fraction of the particles produced in the target, including long-lived neutral kaons.','质子打在由冷却铜块承载的分段金靶上，一部分继续向前。与原方向成 16 度的束线接收少量次级粒子，其中包括长寿命中性 K 介子。','T1 · Au · 66 mm'],
 ['Select the neutral beam','筛选中性束流','Lead attenuates photons. Two collimators define the usable angles. A dipole between them sweeps charged particles out while neutral kaons and neutrons continue straight toward the vacuum volume.','铅吸收体削弱光子，两段准直器限制接受角。中间的弯铁扫开带电粒子，中性 K 介子和中子沿直线继续飞向真空衰变区。','Kₗ · 16° · 8 × 8 cm²'],
 ['A hypothetical decay','假想的稀有衰变','In this simulated example a neutral kaon decays to a neutral pion and two neutrinos. The pion immediately yields two photons. The neutrinos escape without leaving a detector signal.','在这个假想事例中，中性 K 介子衰变为一个中性 π 介子和一对中微子。π 介子随即衰变成两个光子，中微子飞走，没有留下探测信号。','Kₗ → π⁰νν̄ · π⁰ → γγ'],
 ['Two photon clusters','两个光子簇射','Each photon deposits energy across neighbouring caesium iodide crystals. Read the channels, subtract the pedestal and apply the gain. Close signals with compatible times combine into two clusters.','每个光子在相邻碘化铯晶体中沉积能量。逐通道读出，扣除基线并应用增益校准。位置相邻且时间相符的信号合并为两个簇。','CsI · 2,716'],
 ['Infer the vertex','反推衰变顶点','Slide the vertex along the beam axis until the two photons reproduce the π⁰ mass. Correct each hit time for its flight path and compare them within 1 ns. The shaded region is just one selection.','沿束轴移动假设顶点，直至双光子不变质量等于 π⁰ 质量。分别扣除飞行时间，再判断两次击中的时差是否在 1 ns 以内。图中阴影只代表一项筛选。','m² = 2E₁E₂(1 − cos θ)'],
 ['Reject a background','否决本底事例','A second simulation produces four photons. Two still form convincing clusters. One fires the inner barrel and another passes through the beam hole to a downstream veto. These extra signals reject the event. The 2021 search found zero events in its signal region.','另一次模拟产生四个光子。其中两个仍形成符合条件的簇，另一个击中内桶，还有一个穿过束孔触发下游否决器。额外信号排除了该事例。2021 年数据分析的信号区最终为零事例。','Kₗ → 2π⁰ → 4γ']
];
export const jparcChapters=STAGES.map((s,i)=>{const [en,zh,a,b,m]=scenes[i];return {...s,title:pair(en,zh),copy:pair(a,b),metric:pair(m,m.replace('turns','圈'))};});
export const jparcNotes=pair(
 'JAEA reported MR and Hadron user operation on 3–20 December 2026 and inspection from 21 December. The alternate fast-extraction scene shows the installed route during neutrino maintenance. The 2025 slow-extraction example and the published 2021 KOTO configuration are separate. The two detector events and electronic records are synthetic. The 2021 search observed zero events in the signal region and set a 90% confidence upper limit of 2.2 × 10⁻⁹. Calculations assume an on-axis vertex. The site plan preserves published ring lengths and branch order. Local spacings, magnets, linac and detector internals, beam widths, orbit bumps, resonance trajectories, particle counts and time scales are schematic. Coloured orbit guides widen in whole-ring views.',
 '据 JAEA 通报，主环与强子实验设施于 2026 年 12 月 3 日至 20 日向用户供束，21 日起检修。中微子设施维护期间，快引出章节仅展示已安装的路线。2025 年慢引出示例与 2021 年 KOTO 探测器配置分别取自独立资料。两个事例和电子学记录均为合成数据，反演假设顶点在束流轴线上。2021 年的真实数据分析在信号区观察到零个事例，分支比的 90% 置信上限为 2.2 × 10⁻⁹。图中保留公开环周长与分支顺序。局部间距、磁铁截面、直线与探测器内部结构、束流宽度、凸轨、共振轨迹、粒子数量和时间均为示意。全环视图加宽了参考轨迹。');
export const jparcSources=[
 ['JAEA · 2026.12','https://www.jaea.go.jp/02/press2026/p26122501/02.html'],
 ['J-PARC · FY2025','https://j-parc.jp/c/en/uploads/2026/J-PARC_Annual_Report_2025.pdf#page=16'],
 ['Linac','https://j-parc.jp/c/facilities/accelerators/linac.html'],
 ['L3BT','https://proceedings.jacow.org/ibic2016/papers/tupg21.pdf'],
 ['RCS','https://indico.cern.ch/event/325310/attachments/631028/868411/J-PARC_RCS_hotchi_cern.pdf#page=5'],
 ['3NBT / MLF','https://proceedings.jacow.org/hb2018/talks/tup1we03_talk.pdf#page=4'],
 ['3-50BT','https://www.pasj.jp/web_publish/pasj2019/proceedings/PDF/THOH/THOH06_oral.pdf#page=5'],
 ['MR · injection kicker','https://proceedings.jacow.org/IPAC2014/papers/mopme069.pdf'],
 ['RCS · foil','https://proceedings.jacow.org/ipac2021/papers/mopab174.pdf'],
 ['MR','https://j-parc.jp/c/facilities/accelerators/mr.html'],
 ['SX','https://indico.bnl.gov/event/27693/contributions/112708/attachments/65232/112017/SXWS2025_Tomizawa_v2.pdf'],
 ['E14 · KOTO','https://arxiv.org/abs/2411.11237'],
 ['KOTO · CsI','https://koto.kek.jp/exp/detector/index.html']
];
const {mix,add,sub,mul,relative}=L;
const t1=p=>relative(L.hadronFrame,p),kdir=L.unit(sub(t1(kotoPoint(1)),L.T1));
const kpos=(s,x,y)=>t1(kotoPoint(s,x,y));
export function jparcCamera(stage,local=0,aspect=1.5,current){
 const s=current||jparcState(stage,local),f=s.progress,aspectFit=Math.max(1,1.35/Math.max(.5,aspect));
 let target=s.focus,offset=[.36,3.8,5.1];
 if(stage==='overview'){target=[-213,0,4];offset=mul([.039,.915,.402],Math.max(890,1705/aspect));}
 else if(stage==='source'){target=mix(target,L.relative(L.linacFrame,[.68,0,0]),.62);offset=[.24,.63,1.62];}
 else if(stage==='rfq'){offset=[.49,1.17,2.9];}
 else if(stage==='drift-tubes'){const u=f<.4?f/.4:(f-.4)/.6;offset=mix([.8,1.35,3.3],[2.5,6.1,11.6],smooth((u-.22)/.58));}
 else if(stage==='acs'){offset=mix([1.13,1.7,3.89],[2.75,7.2,12.6],smooth((f-.36)/.39));}
 else if(stage==='l3bt'){const wide=s.wide;
  target=mix(s.focus,L.l3bt.point(.40),wide*.72);
  offset=mix(mix([3,24,17],[4.2,7.4,6.1],smooth((f-.83)/.17)),[1,149,51],wide);}
 else if(stage==='stripping'){offset=[1.54,1.33,.68];}
 else if(stage==='painting'){offset=[4.45,3.45,1.48];}
 else if(stage==='rcs-ramp'){offset=[.8,184,80];}
 else if(stage==='destination'){
  const mixIn=smooth((f-.045)/.14),returning=smooth((f-.60)/.17),mid=[-201,0,-68];
  target=mix(mix(s.focus,mid,mixIn),L.common.point(.78),returning);
  offset=mix([2,55,33],[.4,414,140],mixIn*(1-returning));
 }else if(stage==='transfer'){offset=[3.5,47,24];}
 else if(stage==='mr-injection'){offset=mix([-8,10,7.5],[-3.4,5.81,2.45],smooth((f-.22)/.29));}
 else if(['four-batches','mr-ramp','kicker-gap','debunch','resonance','fast-extraction','spill'].includes(stage)){
  target=stage==='four-batches'?[-55,0,-5]:[0,0,0];offset=stage==='four-batches'?[0,925,255]:[0,852,230];
 }else if(stage==='rf-shaping'){offset=[-9.85,10.72,7.2];}
 else if(stage==='septa'){offset=[6.7,9.3,4.7];}
 else if(stage==='a-line'){offset=mix([11,18,14],[1.55,2.4,1.5],smooth((f-.7)/.3));}
 else if(stage==='target'){
  const w=smooth(f/.4)*(1-smooth((f-.4)/.3));
  offset=mul([.51,.64,.59],(1-w)*1.95+.248);
 }else if(stage==='neutral'){offset=[2.6,3.9,1.96];}
 else if(stage==='decay'){target=kpos(24.4,0,.1);offset=[5.7,7.6,5.95];}
 else if(stage==='clusters'){
  target=kpos(KOTO.csi,0,.03);offset=add(mul(kdir,-3.69),[.02,.08,.08]);
 }else if(stage==='vertex'){target=kpos(26.4,0,.13);offset=[3.31,3.78,3.1];}
 else if(stage==='veto'){
  const u=smooth((f-.35)/.31);
  target=mix(kpos(25.71,0,.1),kpos(29.3,0,0),u);offset=mix([4.1,4.76,3.14],[13.2,16.3,14.7],u);
 }
 return {target,position:add(target,mul(offset,stage==='overview'?1:aspectFit)),stage,local};
}
export function moveJPARCCamera(camera,target,view,dt){
 const prior=camera.userData.jpView;
 if(prior?.stage===view.stage&&Math.abs(view.local-prior.local)<.55){
  const shift=sub(view.target,prior.target);
  camera.position.fromArray(add(camera.position.toArray(),shift));target.fromArray(add(target.toArray(),shift));
 }
 camera.userData.jpView=view;
 const w=1-Math.exp(-clamp(dt,.001,.12)*6.15);
 target.fromArray(mix(target.toArray(),view.target,w));camera.position.fromArray(mix(camera.position.toArray(),view.position,w));
}
