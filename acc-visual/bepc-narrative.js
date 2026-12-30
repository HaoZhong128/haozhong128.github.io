export const sourceDescriptions={
 electron:['受热阴极发射电子，电子带负电。','引出电场与聚束结构把电子整理成束团。','电子束通过射频结构获得能量，向电子注入线运行。'],
 positron:['先用电子枪产生的高能电子轰击转换靶。','初级电子在靶中产生轫致辐射光子，黄色代表光子。','光子在靶材料中产生电子—正电子对，两种电荷同时出现。','螺线管约束两种电荷。橙色正电子落在加速相位，所示蓝色电子逐渐落后。','捕获后的正电子束继续加速，向正电子注入线运行。']
};
export const eventDescriptions=[
 '蓝色电子与橙色正电子接近相互作用点。这里只突出其中一对粒子。',
 '选中的电子与正电子发生相互作用，产生新的 μ⁻、μ⁺。束团中的绝大多数粒子继续运行。',
 '绿色 μ⁻ 与紫色 μ⁺ 向外传播；穿过探测层时，金色命中点依次出现。',
 '飞过的粒子不再可见，留下的是各探测通道记录的位置、时间和信号。',
 '快速探测信号满足示意触发条件，系统选择记录这次事例。',
 '各子探测器的通道记录被读出，按同一个事例编号组装。',
 '先保存原始记录；此时还没有重建出的径迹。',
 '用漂移室命中点拟合圆弧，从曲率与磁场推算动量，再按缪子质量推算能量。'
];
const sourceEn={electron:['A heated cathode emits negatively charged electrons.','Extraction fields and bunching structures organize electrons into a bunch.','RF structures accelerate the electron bunch toward the electron transport line.'],positron:['High-energy electrons from the gun strike a conversion target.','Primary electrons produce bremsstrahlung photons in the target. Photons are yellow.','Photons convert into electron–positron pairs in the target material. Both charges appear.','The solenoid confines both signs. An orange positron gains energy while the illustrated blue electron slips back.','Captured positrons are accelerated toward the positron transport line.']};
const eventEn=['A blue electron and an orange positron approach the interaction point. One selected pair is highlighted.','The selected electron and positron interact, producing new μ⁻ and μ⁺ particles. Most bunch particles continue.','Green μ⁻ and violet μ⁺ particles travel outward. Gold hits appear as they cross detector layers.','The particles have passed. Position, timing and signal measurements remain in detector channels.','Fast detector signals satisfy an illustrative trigger condition, selecting this event for recording.','Channel records from the subdetectors are read out and assembled under the same event ID.','Raw records are stored first. Reconstructed tracks do not yet exist.','Fit circles to drift-chamber hits, infer momentum from curvature and field, then infer energy assuming muon mass.'];
export const refinementEnglish={
 '阴极发射电子':'Cathode emits electrons','引出与聚束':'Extraction & bunching','电子束加速':'Electron acceleration','电子束打靶':'Electrons strike target','轫致辐射光子':'Bremsstrahlung photons','产生电子—正电子对':'Electron–positron pairs','选择与捕获正电子':'Select & capture positrons','正电子束加速':'Positron acceleration',
 '电子产生':'Electron production','正电子产生':'Positron production','当前过程':'Current process','入射粒子':'Incoming particles','产生的粒子':'Produced particles','测量记录':'Measured records','由测量重建':'Reconstructed from hits','合成事例':'Synthetic event','粒子源模式':'Particle-source mode',
 '电子枪 · 阴极与引出电极':'Gun · Cathode & electrodes','射频加速结构':'RF accelerating structures','四极磁铁 · 聚焦':'Quadrupole · Focusing','偏转磁铁 · 改变方向':'Dipole · Steering','γ 光子':'γ Photons',
 '偏转磁铁':'Dipole','四极磁铁':'Quadrupole','束流位置监测器':'Beam-position monitor','射频腔':'RF cavity','代表性元件 · 尺寸经示意放大':'Representative equipment · Dimensions exaggerated',
 '入射束流 · 纵向示意':'Incoming beams · Longitudinal view','探测命中 · 横向截面':'Detector hits · Transverse view',
 '蓝色与橙色为入射电子、正电子；绿色与紫色为产生的缪子；金点为测量，末段曲线由这些测量拟合。':'Blue/orange: incoming e−/e+. Green/violet: produced muons. Gold: measurements; final curves are fitted to these hits.',
 '金点：探测命中':'Gold: detector hits','绿色 / 紫色：缪子':'Green / violet: muons','两种束流的颜色保持一致':'The two beam colors stay consistent','选择一种粒子，查看产生过程。':'Select a particle to inspect its production.',
 'p = pT；按缪子质量推算 E，非量能器沉积能量。':'p = pT. E assumes muon mass; it is not calorimeter energy deposit.',
 '模型使用合成测量点，拟合结果不代表真实探测器精度。':'Synthetic measurements; fitted results do not represent detector accuracy.',
 '原始通道记录':'Raw channel records','等待探测信号':'Waiting for detector signals','命中点':'Hits','电荷与动量':'Charge & momentum','推算能量':'Inferred energy','径迹拟合':'Track fit',
 '注入元件':'Injection equipment','双环元件':'Double-ring equipment',
 '源与探测模型说明':'Source & detector model notes',
 '电子、正电子采用分时模式；靶与捕获结构的显隐用于解释过程，不代表真实切换机构。输运线和环中显示代表性元件。':'Electron and positron preparation use separate time intervals. Target/capture visibility explains the process, not the real switching mechanism. Transport and ring equipment is representative.',
 '探测事例为合成 e⁻e⁺ → μ⁻μ⁺，忽略交叉角，粒子在横向平面运动。命中含固定小扰动，重建执行圆拟合；不是 BESⅢ 真实数据或完整探测模拟。':'Synthetic e−e+ → μ−μ+ event; crossing angle is neglected and outgoing motion is transverse. Hits include fixed small perturbations and reconstruction performs a circle fit. This is neither real BESIII data nor a full detector simulation.',
 'BEPCⅡ 注入器与正电子源 ↗':'BEPCII injector & positron source ↗',
 '重新播放事例':'Replay event','播放当前过程':'Play current process'
};
for(const kind of Object.keys(sourceDescriptions))sourceDescriptions[kind].forEach((s,i)=>refinementEnglish[s]=sourceEn[kind][i]);
eventDescriptions.forEach((s,i)=>refinementEnglish[s]=eventEn[i]);

Object.assign(refinementEnglish,{
 '电子':'Electron','正电子':'Positron','预聚束器':'Prebuncher','钨靶 · 8 mm':'W target · 8 mm','磁通集中器':'Flux concentrator','七段捕获螺线管':'Seven capture solenoids',
 '东侧双腔 · BER':'East RF pair · BER','西侧双腔 · BPR':'West RF pair · BPR','储存束':'Stored bunch','双冲击磁铁':'Kicker pair','隔板磁铁':'Septum',
 '三层圆柱形 GEM':'Three cylindrical GEMs','双层飞行时间计数器':'Two TOF layers','螺线管 · 1 T':'Solenoid · 1 T',
 '环周长':'Ring circumference','测试单束能量':'Test energy per beam','升级设计束团数':'Upgrade design fill',
 '束流与探测读数':'Beam and detector readouts','绿色：储存束':'Green · Stored bunch',
 '直线的能量曲线与磁铁站位采用插值，靶和捕获段按两种分时模式显隐。螺线管螺距、束团形状和凸轨幅度均经放大。':'Linac energies and device positions are interpolated. The target and capture assembly appear in positron mode. Solenoid pitch, bunch shape and orbit excursions are magnified.',
 '合成事例保留 22 mrad 交叉角。桶部示意选取 3 层 CGEM、35 层外漂移室中的 12 层、双层飞行时间、量能器和 9 层缪子系统中的 3 层读出。忽略散射、能损与回磁场。信号、触发规则和采集时序为演示设定。':'The generated event includes the 22 mrad crossing. Barrel readout samples all three CGEM layers, 12 of 35 outer drift layers, both TOF layers, the calorimeter and three of nine muon layers. Scattering, energy loss and return field are neglected. Signals, trigger criteria and readout timing are illustrative.',
 'BEPCⅡ · 升级后亮度测试 ↗':'BEPCII · Post-upgrade luminosity test ↗',
 '升级参数与北区双腔 ↗':'Upgrade parameters and north RF pairs ↗',
 '电子枪、钨靶与捕获段 ↗':'Electron gun, target and capture section ↗',
 '直线与环时序 ↗':'Linac and ring timing ↗','冲击磁铁时序 ↗':'Kicker timing ↗','三层内径迹探测器 ↗':'Three-layer inner tracker ↗',
 '桶部飞行时间系统 ↗':'Barrel time of flight ↗','缪子探测器 ↗':'Muon identification ↗','触发系统 ↗':'Trigger system ↗','数据获取 ↗':'Data acquisition ↗'
});
const Z=(zh,en)=>[zh,en];
const sp=(label,heading,detail,headEn,detailEn)=>[label,Z(heading,headEn),Z(detail,detailEn)];
export const story={
 electron:[
  sp('01 · Y796','从热阴极释放电子','加热阴极释放电子。栅极限定发射时刻，阳极电场加速电子。图中取 150 kV。','Thermionic emission','Heating the cathode releases electrons. A grid gates emission. The anode accelerates the pulse through 150 kV in this example.'),
  sp('02 · 2 856 MHz','把到达时间变得集中','先到的电子失去少量能量，后到的电子获得能量。在漂移段，后到的电子逐渐追上前面的电子。','Velocity bunching','The head loses a little energy and the tail gains energy. During the drift the faster tail catches up, narrowing the arrival window.'),
  sp('03 · S BAND','让电子穿过加速相位','每个射频周期只有一部分相位适合加速。束团在相邻单元内依次获得能量，沿北侧直线向南运行。','S-band acceleration','Only part of each RF cycle accelerates electrons. A short bunch can sample that phase in successive cells as it travels south.'),
  sp('04 · e⁻','直线末端','电子束进入公共输运段。沿线四极磁铁控制束斑，位置监测器测量束心。','Linac exit','The bunch reaches the common transport line. Quadrupoles control the spot size. Beam position monitors read its centroid.')
 ],
 positron:[
  sp('01 · e⁻','驱动电子束','另一次脉冲仍从电子枪出发。驱动电子在上游加速到约 240 MeV，聚焦后射入钨靶。','Drive pulse','A fresh electron pulse starts at the same gun. It accelerates to about 240 MeV and focuses on tungsten.'),
  sp('02 · e⁻ → γ','轫致辐射','电子经过钨原子核附近时偏转并辐射高能光子。黄色光子沿前向在同一块靶内传播。','Bremsstrahlung','Electrons deflect in the Coulomb fields of tungsten nuclei and emit energetic photons. Follow a yellow photon within the target.'),
  sp('03 · γ → e⁺ + e⁻','光子转化为粒子对','在原子核附近，光子可产生一对电子与正电子。核承担反冲。靶的实际厚度为 8 mm。','Pair conversion','A photon can convert into an electron and a positron near a nucleus. The nucleus absorbs recoil. The actual target is 8 mm thick.'),
  sp('04 · FLUX','收集发散的次级粒子','磁通集中器引导次级粒子进入下游螺线管。两种电荷绕磁场的旋向相反。','Collecting secondaries','A flux concentrator guides secondaries into the solenoids. Opposite charges spiral in opposite senses.'),
  sp('05 · 7 × 1 m','选择能被加速的正电子','七段约 0.5 T 螺线管约束横向运动。射频相位适合橙色正电子加速，图中的蓝色电子落后。','Capture in RF phase','Seven solenoids near 0.5 T confine both signs. The RF phase accelerates the orange positrons while the illustrated blue electrons fall behind.'),
  sp('06 · e⁺','正电子束继续加速','捕获的正电子沿同一条直线进入公共输运段。射频和输运磁场采用正电子对应的设置。','Positron acceleration','Captured positrons use the same linac with RF and transport settings chosen for their positive charge.')
 ],
 injection:[
  sp('01 · LINAC','公共输运段','电子和正电子在不同的脉冲中使用这一段。相同方向运动的两种电荷在给定磁场下朝相反方向偏转。','Common transport','The two species use this line on separate pulses. Opposite charges moving in the same direction bend oppositely in a given field.'),
  sp('02 · BER','电子向东','偏转磁铁使电子进入东侧输运线。交替的四极磁铁在两个横向平面控制束包络。','East to the BER','Dipoles steer the electrons onto the eastern branch. Alternating quadrupoles shape the beam in both transverse planes.'),
  sp('02 · BPR','正电子向西','正电子经过西侧弯段和束流位置监测器，沿储存环外侧接近注入点。','West to the BPR','Positrons traverse the western bends and position monitors. They approach injection along the outside of the storage ring.'),
  sp('03 · K1','把储存束推近隔板','上游冲击磁铁给储存束水平偏转。看绿色轨迹靠近隔板，入射束沿另一侧的输运线前进。','Move the stored orbit','The upstream kicker deflects the stored bunch horizontally. The green orbit approaches the septum. The new bunch travels on the other side.'),
  sp('04 · SI','跨越隔板末端','隔板两侧的磁场不同。新束在隔板末端离轴进入环中，仍与储存束保持横向间距。','Beyond the septum','The two channels have different magnetic fields. The injected bunch enters the ring off axis at the blade end and remains displaced from the stored bunch.'),
  sp('05 · K2','闭合凸轨','两个冲击磁铁之间的相位推进为 π。第二次冲击消除储存束的偏转。新束仍有横向振荡，随后逐渐阻尼。','Close the bump','The phase advance between kickers is π. The second kick cancels the stored-beam disturbance. The injected bunch retains an oscillation that damps over many turns.')
 ],
 rings:[
  sp('01 · 396','同频，反向运行','每环的 396 个射频桶决定可用到达时刻。按每三桶一束布置 120 束，保留一段空隙。','Two counter-rotating trains','The 396 RF buckets set possible arrival times. The example fills 120 bunches at three-bucket intervals and leaves a gap.'),
  sp('02 · N','在北侧错层通过','俯视看两束的轨迹相交，侧面可以看到电子从正电子上方通过。这一处没有对撞。','Separated in the north','The trajectories cross in plan. In elevation the electron bunch passes above the positron bunch, avoiding a collision.'),
  sp('03 · SRF 1','第一只超导腔','电子与正电子在各自环里通过射频电场。这里让第一只腔补回每圈能损的一半。','First cavity','Each beam passes a cavity in its own ring. Here the first cavity restores half the energy radiated per turn.'),
  sp('04 · SRF 2','第二只超导腔','第二只腔补回余量。两只腔合计电压为 3.3 MV，束团得到的能量取决于它到达时的相位。','Second cavity','The second cavity supplies the rest. The total peak voltage is 3.3 MV. Energy gain depends on the phase at arrival.'),
  sp('05 · BESⅢ','回到南侧','弧区偏转时，电子和正电子都发出同步辐射。稳定运行时，每圈的射频增益抵消这些损失。','Back to the south','Both beams radiate in the arcs. In steady operation the total RF gain equals the energy lost in one turn.')
 ],
 detector:[
  sp('01 · ±11 mrad','最终聚焦与束腰','两束通过双孔四极磁铁和共享超导四极磁铁，到对撞点时竖直束斑最小。图中束宽和纵向长度分别放大。','Focus at the waist','Twin-aperture quadrupoles and a shared superconducting quadrupole bring both beams to their smallest vertical size at the IP. Transverse and longitudinal sizes are magnified independently.'),
  sp('02 · e⁻e⁺ → μ⁻μ⁺','只跟踪一次湮灭','一对电子与正电子湮灭，产生一对缪子。其余粒子沿出射方向继续运行。','One selected interaction','An electron and a positron annihilate into a muon pair. Other particles in the two bunches keep circulating.'),
  sp('03 · CGEM-IT','从最内层开始定位','三层圆柱形气体电子倍增器在 2024 年替换原内漂移室。每次穿过气隙，电离电子被放大并由两组条带读出。','Three inner layers','Three cylindrical gas electron multipliers replaced the inner chamber in 2024. Ionization electrons avalanche and induce signals on two strip views.'),
  sp('04 · MDC','从漂移时间估计位置','外漂移室有 35 层。电子漂向信号丝，记录的漂移时间可换算为距离。示意每条径迹抽样 12 层。','Drift measurements','Electrons drift toward sense wires. The drift time gives a distance to the wire. The example samples 12 of 35 outer layers per track.'),
  sp('05 · TOF / EMC','飞行时间与能量沉积','桶部两层塑料闪烁体测量到达时间，碘化铯晶体记录沉积能量。穿透的缪子只留下少量能量。','Timing and deposits','Two staggered layers of plastic measure arrival times. CsI crystals record deposited energy. A penetrating muon leaves only part of its energy.'),
  sp('06 · MUC','穿过外层吸收体','缪子穿透吸收体，在阻性板室中留下信号。这里显示桶部九层中的三层命中。','Penetrating tracks','Muons traverse absorbers and leave hits in resistive plate chambers. The display samples three of nine barrel layers.'),
  sp('07 · 42','留下位置、时间和电荷','金点是合成命中。两条径迹各有 21 个测量点。飞行时间和沉积能量来自不同子系统。','Channel signals','Gold marks represent synthetic hits. Each trajectory has 21 measurements. Timing and deposits come from different subsystems.'),
  sp('08 · L1','触发选择','本例要求上下两个区域都至少有六个漂移室命中和一个飞行时间命中。满足条件后才允许读出。','Trigger decision','This example requires at least six drift hits and one timing hit in each of two sectors. Readout waits for acceptance.'),
  sp('09 · DAQ','用同一事例号组装','条带与电子学信号读出，关联到 SIM-0001。通道、电荷和时间随记录显示。','Build the event','Readout associates hits with SIM-0001. Inspect channel identifiers, charge samples and times.'),
  sp('10 · SIM-0001','保存测量记录','现在可以读取合成原始记录。时间、能量和穿透深度支持缪子假设，径迹仍待拟合。','Store measurements','The synthetic record is now stored. Timing, deposits and penetration support the muon hypothesis. The tracks have yet to be fitted.'),
  sp('11 · B = 1 T','从曲率重建动量','按测量位置分组、从内向外排序，再用内径迹和漂移室命中拟合圆弧。弯曲方向给出电荷，半径给出横向动量。','Momentum from curvature','Group measured positions, order hits from the inside out and fit each arc using CGEM and drift hits. Curvature gives the charge sign and radius gives transverse momentum.')
 ],
 rewind:[sp('↺','切换束流脉冲','镜头返回起点，准备跟随下一次独立脉冲。','Switching pulses','The camera returns to the start for a separate pulse.')]
};
export function storyKey(f){
 const {view,time,source:s,injection:a}=f;
 if(f.rewind)return ['rewind',0];
 if(view==='sources')return [s.mode,(s.q<0?[0,1.5,1.91,10.3]:[0,3,4,4.5,5.14,7]).findLastIndex(x=>s.phase>=x)];
 if(view==='injection')return [view,a.v<.16?0:a.v<.49?a.q<0?1:2:a.v<.68?3:a.v<.782?4:5];
 if(view==='rings')return [view,[0,.311,.588,.706,.788].findLastIndex(x=>time>=24*x)];
 return ['detector',[0,3,4.5,5.88,7.14,8.04,9,12,14,17,20].findLastIndex(x=>time>=x)];
}
export function liveText(f,lang){
 const [id,i]=storyKey(f),[label,h,d]=story[id][i],n=lang==='zh'?0:1;
 return {label,title:h[n],detail:d[n]};
}
