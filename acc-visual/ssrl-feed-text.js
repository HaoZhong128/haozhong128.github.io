import {feedStages,layout,feedBooster as R,dispersive,turns,gun,sweep} from './ssrl-feed.js';
import {rad} from './ssrl-time.js';
const rows=[
 ["An RF cathode","微波枪的热阴极","Heat frees electrons at the cathode. The RF field extracts them in packets during the accelerating part of each cycle.","阴极受热后释放电子。微波电场在每个周期的加速相位把电子分批拉出。","e⁻"],
 ["First half cell","进入第一个半腔","The emitting surface forms the end wall of a half cell. The beam acquires initial speed in its oscillating electric field.","发射面位于半腔端壁。电子在振荡电场中获得初始速度。","½"],
 ["A second acceleration","在整腔中继续加速","Electrons cross the iris into the full cell. The field reverses while they travel, leaving the selected group near 2 MeV at the exit.","电子经过耦合孔进入整腔。飞行过程中电场反向，选定的一组电子在出口达到约 2 MeV。","2 MeV"],
 ["Supply the standing wave","建立驻波","A branch of the same klystron that powers the linac supplies the 1½-cell gun. Opposite cell fields reverse together.","直线加速器的速调管分出一路微波给一腔半电子枪供能。相邻腔格中的反向电场同时翻转。","RF"],
 ["A comb of bunches","连续的微束团","At 2856 MHz the gun emits nearly three thousand bunches in a microsecond. Only a short sample is drawn.","2856 MHz 的电子枪在一微秒内发出近三千个微束团。动画截取其中一小段。","2856 MHz"],
 ["Enter the alpha magnet","进入 α 磁铁","An angled entry takes the beam into a field that grows with penetration depth. This gradient makes deeper paths bend more sharply.","电子束斜入磁场区，磁场随深入距离增大。电子越往里走，轨迹弯曲得越厉害。","α"],
 ["Cross the two rays","分开不同动量轨迹","Higher momentum means greater magnetic rigidity. The green head penetrates deeper into the magnet than the slower orange tail.","动量越大，磁刚度越大。绿色头部比速度较低的橙色尾部进入磁场更深。","G"],
 ["At maximum depth","到达最深处","In the ideal linear field, penetration depth and path length both scale with the square root of momentum. The drawing amplifies the split.","在线性梯度的理想磁场中，深入距离和路程都与动量平方根成正比。图中放大了分离量。","Δs"],
 ["Filter the energy tail","截去能量尾部","A momentum filter can intercept the extreme part of the distribution near the apex. Red marks show a sample rejected trajectory.","动量筛选器在轨迹最深处附近截去极端动量粒子。红色表示被截获的示例轨迹。","δ"],
 ["Return through the opening","回到入口位置","The ideal alpha trajectory returns through the same point from a new direction. Faster electrons have taken a longer route.","理想的 α 轨迹以另一个方向回到同一位置。速度较快的电子在磁铁内多走了一段路。","α"],
 ["Compare arrival times","比较到达时刻","The extra flight time of the leading particles offsets their head start. The pulse narrows to a few picoseconds in this example.","先到电子多用的飞行时间抵消了原本的领先量，示例脉冲压缩到几皮秒。","Δt"],
 ["A travelling deflection","行波横向偏转","A voltage waveform travels down two electrodes alongside the bunches. It steers successive bunches through different vertical angles.","电压波沿着两块电极与电子束同行，不同时刻到达的微束团受到不同的垂直偏转。","TW"],
 ["Sweep across the slit","扫过缝口","The chopper moves the vertical beam position through the slit. Bunches well before and after the crossing strike the upper or lower blade.","斩波器使束流的垂直位置扫过狭缝。过早或过晚到达的束团打在上下挡块上。","Δy"],
 ["Pass three bunches","放行三个微束团","Three central packets pass in the example. The other packets end at the chopper load, limiting energy drawn from the linac RF field.","本例选出居中的三个微束团，其他束团被斩波器负载吸收，从而减小直线射频场的束流负载。","3"],
 ["An interval of 350 ps","相邻微束团间隔 350 ps","The selected bunches remain separated by one S-band period. At nearly light speed their centres are about 105 mm apart.","选出的微束团间隔仍为一个 S 波段周期。速度接近光速时，相邻束团中心相距约 105 mm。","350 ps"],
 ["One source, four feeds","一个源分四路供电","A single high-power klystron feeds three linac sections and the RF gun. The waveguides carry RF energy to the input couplers.","一只大功率速调管为三根直线加速管和电子枪供能。波导把微波能量送到输入耦合器。","5045"],
 ["Ride the travelling wave","跟随行波","The phase advances by about a third of a cycle per iris. Bunches one period apart see equivalent accelerating phases.","相邻盘孔间相位推进约三分之一个周期。间隔一个周期的微束团看见相同的加速相位。","2π/3"],
 ["First loaded waveguide","第一根盘荷波导","Copper discs slow the wave along the axis. The first ten-foot section transfers energy to the three bunches.","铜盘使轴向波的相速度降低。第一根十英尺长的加速管为三个微束团提供能量。","DLWG 1"],
 ["Steer in the drift","漂移段校正","A small dipole kick changes the downstream position. The longer the drift, the larger the displacement for the same angle.","微小的偏转改变下游位置。对于相同的偏角，漂移距离越长，横向位移越大。","CH"],
 ["Second section","第二根加速管","The second tube raises the momentum. The change in speed becomes progressively smaller at relativistic energies.","第二根管继续提高动量。在相对论能区，速度的变化越来越小。","DLWG 2"],
 ["Deliver 120 MeV","输出 120 MeV","The third section completes the 120 MeV pre-injector. The intermediate energies divide the gain equally for illustration.","第三根加速管使预注入器达到 120 MeV。为展示升能过程，本例让三段均分能量增益。","120 MeV"],
 ["Two clocks meet","衔接两套时钟","One eighth of 2856 MHz is 357 MHz, slightly below the booster frequency. Phase control aligns the two clocks when the pulse is launched.","2856 MHz 的八分之一为 357 MHz，略低于增强器频率。脉冲发射时，相位控制使两套时钟对齐。","Δφ"],
 ["Turn into the LTB","转入低能输运线","B1 turns the beam by 41.569 degrees towards the booster tunnel. A straight diagnostic route remains visible beyond the bend.","B1 将电子束偏转 41.569 度，送向增强器隧道。直通的诊断方向在弯铁后方仍然可见。","41.569°"],
 ["Integrate the charge","测量束团组电荷","A toroid after B1 senses the charge in the short train. Its integral counts all selected bunches.","B1 后的环形互感器拾取短脉冲列信号，积分可得到选中微束团的总电荷。","∫ I dt"],
 ["Centre on Q1","对准第一只四极磁铁","Q1 lies in the linac vault. Steering the beam close to its centre reduces the unwanted dipole kick when the gradient is changed.","Q1 位于直线加速器厅内。使束流靠近磁中心，可减少改变梯度时附带的偶极偏转。","Q1"],
 ["Through the penetration","穿过屏蔽墙通道","Q2 and Q3 guide the beam through the shield penetration. An offset in either lens creates a measurable downstream shift.","Q2 与 Q3 引导电子束穿过屏蔽墙通道。任意一只透镜偏心，都会在下游产生可测的位置变化。","Q2 · Q3"],
 ["Read the trajectory","读出输运轨迹","The beam now reaches the booster tunnel. Measurements at several stripline pickups separate an angle error from a position error.","电子束进入增强器隧道。比较多个带状线拾取器的读数，可以区分入射角误差与位置误差。","BPM"],
 ["The largest transfer bend","低能输运线最大偏角","B2 turns the beam by 57.755 degrees. The midpoint of its curved path departs from the chord by nearly 58 mm.","B2 偏转 57.755 度。其弧形轨迹的中点距弦线接近 58 mm。","57.755°"],
 ["Near the field edge","靠近磁场边缘","At a large horizontal offset the field can fall below its central value. The nonlinear response was investigated during LTB optimisation.","水平偏移较大时，磁场可能低于中心值。低能输运线优化工作曾专门研究这种非线性响应。","ΔB"],
 ["Match with Q5 and Q6","用 Q5 和 Q6 匹配","The last two quadrupoles adjust beam size and convergence before the final bend. The horizontal and vertical waists occur at different places.","最后两只四极磁铁在末段偏转前调整束宽和会聚角。水平和垂直束腰出现在不同位置。","Q6"],
 ["Approach the septum","接近注入隔板","B3 changes direction by 23.337 degrees. The beam now approaches the side opening of the injection septum.","B3 改变束流方向 23.337 度，电子逐渐接近注入隔板一侧的开口。","23.337°"],
 ["Separate two fields","隔开两侧磁场","A horizontal septum turns the entering train towards the closed orbit. Circulating particles pass along its shielded side.","水平偏转隔板磁铁使入射脉冲列转向闭轨，循环粒子从有屏蔽的一侧通过。","SI"],
 ["Close the remaining gap","缩小剩余间距","The injected train drifts inward from the outer channel with a residual angle. Its centre converges towards the reference line.","入射脉冲列带着剩余角度从外侧向内漂移，其中心逐渐靠近参考轨迹。","Δx"],
 ["A two-module kicker","两段式注入踢轨磁铁","Two 30 cm modules supply one timed horizontal kick. In this example it removes the remaining 42 mrad approach angle.","两只 30 cm 模块同步提供水平踢角。在示例中，它们消去剩余的 42 mrad 入射角。","KI"],
 ["Turn off before the return","在回到原点前关断","The injection kick falls in about 200 ns. The packet returns to this location about 446 ns after entry, by which time the field has vanished.","注入踢场约 200 ns 内衰减。束团约在入射 446 ns 后返回此处，这时踢场已经消失。","200 ns"],
 ["One of 32 dipoles","通过 32 块弯铁之一","Each H-type magnet bends through 11.25 degrees. The integrated turning angle over the 32 magnets is exactly one revolution.","每块 H 型磁铁偏转 11.25 度，32 块弯铁的总偏转角恰好为一周。","11.25°"],
 ["Five straight blocks","五段直铁芯拼出弧线","Each laminated bending magnet uses five straight blocks offset by 2.25 degrees each. A common coil excites the assembled core.","每块叠片弯铁由五段直铁芯组成，相邻段相差 2.25 度。共用线圈为组合磁芯励磁。","5 × 2.25°"],
 ["Match the series current","同一电流驱动不同透镜","The dipoles and quadrupoles carry a common main current. Different lengths give focusing and defocusing lenses different integrated strengths.","弯铁和四极磁铁使用同一主电流。聚焦与散焦磁铁的长度不同，因此得到不同的积分强度。","QF"],
 ["Compensate momentum errors","补偿动量误差","A short sextupole changes the focusing seen by different momentum slices in a dispersive region. The booster contains 24 such magnets.","在有色散的区段，短六极磁铁使不同动量的电子感受到不同聚焦作用。增强器内共有 24 块六极磁铁。","S"],
 ["A position on each girder","逐个支架测量位置","Forty pickup stations sample the orbit around the booster. Opposing electrode signals show which side of the pipe the beam favours.","40 个拾取站沿增强器分布。比较两侧电极信号，可以判断束流偏向真空管的哪一侧。","BPM"],
 ["Trace a closed-orbit error","追踪闭轨误差","A displaced quadrupole acts partly like a steering magnet. The resulting oscillation extends around the ring, so readings at many stations help locate the error.","偏心的四极磁铁产生附加偏转。轨道变化沿全环传播，比较多处读数有助于定位误差来源。","Δx"],
 ["A five-cell cavity","一只五格射频腔","A missing dipole leaves room for the five-cell cavity. The booster uses a frequency near 358.52 MHz, lower than the storage ring RF.","弯铁序列中特意留出位置安装五格腔。增强器频率约 358.52 MHz，低于储存环的射频频率。","358.52 MHz"],
 ["Three into one bucket","三个微束团进入同一桶位","Three linac bunches span only 0.70 ns. A booster RF period lasts about 2.79 ns. They can be captured together and form one circulating bunch over many turns.","三个微束团首尾相隔仅 0.70 ns。增强器射频周期约 2.79 ns，可以一起俘获这些电子，经多圈演化形成一个束团。","3 → 1"],
 ["One bunch in 160 buckets","160 个桶位中的一个束团","One bunch now circles the booster. It meets the same RF phase after 160 cycles. A fading trace marks the route behind it.","增强器中只有一个束团在运行。每 160 个射频周期后，它再次遇到相同相位。淡色拖尾显示此前的路径。","160"],
 ["A resonant magnet ramp","谐振回路驱动磁场爬升","The White circuit cycles at 10 Hz. The field of each bending magnet rises with momentum, holding the bending radius nearly fixed.","怀特谐振回路以 10 Hz 循环。各弯铁的磁场随动量上升，使弯转半径基本不变。","10 Hz"],
 ["A ribbed vacuum chamber","带加强筋的真空室","A thin 0.2 mm wall reduces induced currents. Reinforcing ribs at roughly one-inch intervals support it against atmospheric pressure.","0.2 mm 薄壁减小感应电流，约每英寸一圈的加强筋帮助真空室承受外部大气压。","0.2 mm"],
 ["Reach 3 GeV","加速至 3 GeV","The RF compensates radiation losses and supplies energy for the ramp. The 50 ms rising half-cycle takes more than a hundred thousand turns.","射频补偿辐射损失，同时提供升能所需的能量。50 ms 的上升半周期对应十万圈以上。","3 GeV"],
 ["Select a storage bucket","选定储存环桶位","The booster circumference is four sevenths of the storage ring. After seven booster turns the two reference positions realign after four storage turns.","增强器周长为储存环的七分之四。增强器运行七圈时，储存环恰好运行四圈，两个参考位置再次相遇。","372"],
 ["Raise the extraction pulse","建立引出踢场","The extraction kicker field rises while the bunch is elsewhere in the ring. Its approximately 260 ns rise fits into one revolution.","束团在增强器其他位置运行时，引出踢场开始建立。约 260 ns 的上升时间短于一圈。","260 ns"],
 ["Deflect by four milliradians","踢出四毫弧度","Each extraction module is twice as long as an injection module. Together they deliver about 4 mrad to the 3 GeV bunch.","每段引出踢轨模块的长度是注入模块的两倍。两段合起来给 3 GeV 束团约 4 mrad 的偏转。","4 mrad"],
 ["From angle to distance","从角度差到位置差","The kicked trajectory drifts away from the original orbit. Its horizontal displacement grows enough to clear the Lambertson wall.","踢出的轨迹逐渐离开原轨道。水平位移增大，使电子束能够越过兰伯森磁铁的隔板。","Δx"],
 ["Enter the extraction channel","进入引出通道","The horizontal kick has placed the bunch inside the field region of a Lambertson septum. The original orbit passes through the adjacent shielded channel.","水平踢角把束团送入兰伯森隔板磁铁的有场区。原轨道则从相邻的屏蔽通道通过。","EJS"],
 ["A horizontal field","水平磁场竖直偏转","A horizontal magnetic field acts on the forward-moving electrons. The resulting force gives the extracted beam an upward velocity component.","水平磁场作用在前进的电子上，产生向上的洛伦兹力，使引出束获得竖直速度分量。","Bx"],
 ["Above the booster","抬升至增强器上方","The transfer line climbs above the booster. The vertical separation lets the high-energy path pass over hardware in the injection region.","输运线升至增强器上方。利用高度差，高能束流可以越过注入区的设备。","EJS"],
 ["Trim the climb","调整抬升斜率","The first vertical bend controls the rise after extraction. A small angular correction here changes the clearance over later equipment.","第一块竖直弯铁调整引出后的上升斜率。这里的微小角度变化会影响后续设备上方的净空。","B1V"],
 ["A bend in two planes","同时修正两个方向","B2HV changes horizontal and vertical steering together. The elevated line becomes nearly level as it turns along the injection area.","B2HV 同时改变水平和垂直方向。高架输运线一边转弯，一边逐渐恢复水平。","B2HV"],
 ["Two paths at different heights","分层布置的两条束路","Follow the upper path over the lower transfer line. The vertical gap keeps the incoming 120 MeV pulse route distinct from the outgoing 3 GeV orbit.","沿着高架束路越过下方输运线。高度差把入射的 120 MeV 路径与引出的 3 GeV 路径分开。","BTS"],
 ["Turn along the booster","沿增强器侧面偏转","The next horizontal magnet steers the upper beamline. The lower orbit bends away while the extracted beam proceeds towards SPEAR3.","下一块水平弯铁调整高架束线方向。下方的增强器轨道逐渐转开，引出束继续前往 SPEAR3。","B3"],
 ["Follow the central bends","通过中间两次偏转","B4 and B5 redirect the line. The paired coloured paths show how off-momentum particles sample different horizontal positions.","B4 和 B5 继续改变输运线方向。两条彩色轨迹展示不同动量电子的水平位置差异。","B4 · B5"],
 ["Leave the curved section","离开连续偏转区","After B6 the extracted beam runs towards the storage ring. The quadrupoles ahead match the beam to its new optics.","通过 B6 后，引出束朝储存环运行。后续四极磁铁使束流适应新的光学条件。","B6"],
 ["Match the upper line","匹配高能段光学","A sequence of quadrupoles changes horizontal and vertical convergence. Adjusting one lens moves the waist downstream or upstream.","一组四极磁铁调节水平和垂直会聚。改变其中一只透镜强度，束腰就会沿束线前后移动。","Q6F"],
 ["The final horizontal bend","最后一次水平转向","B7H aligns the elevated beamline with the injection straight in plan view. The incoming bunch still travels above the storage-ring orbit.","从俯视方向看，B7H 使高架束线对准注入直节。入射束团仍在储存环轨道上方。","B7H"],
 ["A final pair of lenses","末端双透镜","Q8 and Q9 are each 0.54 m long. Their opposing focusing action sets the envelope before the final vertical dogleg.","Q8 和 Q9 长度均为 0.54 m。相反的聚焦作用在最后的竖直偏移段之前调整包络。","Q8 · Q9"],
 ["Down by 8.792 degrees","向下转 8.792 度","B8V tips the beam towards the storage-ring plane. Its vertical deflection is equal and opposite to that of the final septum.","B8V 使电子束转向储存环平面。它的竖直偏角与末端隔板磁铁大小相同、方向相反。","8.792°"],
 ["A smaller pickup","进入小口径拾取器","The last two stripline monitors have a smaller diameter. At BPM8 the transverse signals show where the bunch crossed the first station.","末端两只带状线监测器采用更小的直径。在 BPM8 处，横向信号给出束团经过第一站的位置。","BPM8"],
 ["Combine two readings","合并两站读数","Comparing BPM9 with BPM8 constrains the angle and displacement at the septum. A position difference divided by the drift length gives the slope.","比较 BPM9 与 BPM8 的位置读数可以估计入射角和偏移。用位置差除以漂移长度得到斜率。","BPM9"],
 ["Approach from above","从上方接近环面","An 8.792-degree downward drift brings the bunch to the Lambertson entrance. The vertical separation is about nine centimetres here.","入射束沿 8.792 度向下漂移，到达兰伯森磁铁入口。这里与储存环轨道的高度差约为九厘米。","−8.792°"],
 ["A narrow magnetic wall","薄磁性隔板","The in-vacuum septum design allows at most 2.5 mm of wall thickness. Magnetic material directs flux away from the adjacent circulating beam.","真空内隔板设计要求壁厚不超过 2.5 mm。磁性材料引导磁通绕开相邻的循环束通道。","2.5 mm"],
 ["Restore a level trajectory","恢复水平轨迹","B9V supplies an upward deflection over about 1.17 m. The injected trajectory progressively loses its downward angle.","B9V 在约 1.17 m 的区间内提供向上偏转，使入射轨迹的下倾角逐渐减小。","B9V"],
 ["Transfer into SPEAR3","交接至 SPEAR3","The bunch is now parallel to the stored beam. This low-emittance injection example uses the redesigned inward displacement of 20.5 mm.","束团已与储存束平行。本例采用低发射度注入方案重新设计的 20.5 mm 向内偏移。","20.5 mm"]
 
];
export const feedText=Object.fromEntries(feedStages.map((id,i)=>[id,rows[i]]));
const fmt=(v,n=2,u='')=>(Math.abs(v)<.5*10**-n?0:v).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {i,x,t,E,f,p,ex,delay,dtime}=s;
 const e=[l('Energy','能量'),E<1?fmt(E*1e3,1,'keV'):fmt(E,2,'MeV')];

 const pos=[l('Station','里程'),fmt(p===R&&x>=0?x%R.C:x,2,'m')];
 const time=[l('Model width','示例时宽'),fmt(s.span,1,'ps')];
 const cap=[l('RF voltage','射频电压'),fmt(s.voltage,1,'kV')],u=['U₀',fmt(s.loss,s.loss<1?3:1,'keV')];
 const off=[l('Offset','偏移'),fmt(s.off*1000,2,'mm')];
 const angle=[l('Heading','平面角'),fmt((s.heading/rad+540)%360-180,3,'°')];
 if(i===0)return [[l('Source','电子源'),l('Heated','热阴极')],[l('Emission','发射比例'),fmt(t*100,1,'%')],['SPEAR3','e⁻']];
 if(i<=3)return [e,['RF','2856 MHz'],['v / c',fmt(s.beta,5)]];
 if(i<=10)return [e,time,[l('Path','磁铁内路程'),fmt(Math.min(gun.exit-gun.alpha,Math.max(0,x-gun.alpha))*1e3,1,'mm')]];
 if(i<=14)return [[l('Bunches','微束团'),'3'],[l('Spacing','间隔'),fmt(layout.period*1000,1,'ps')],[l('Sweep','扫描'),fmt(sweep(delay)*1000,2,'mm')]];
 if(i<22)return [pos,e,['v / c',fmt(s.beta,7)]];
 if(i<31)return [pos,e,['η',fmt(dispersive(x),3,'m')]];
 if(i===31)return [pos,e,angle];
 if(i<=34||i>=49&&i<=51)return [pos,e,off];
 if(i===41||i===42)return [e,['RF',fmt(layout.br,3,'MHz')],[l('Bucket','桶宽'),fmt(1000/layout.br,3,'ns')]];
 if(i===47)return [['h','160 / 372'],[l('Booster turns','增强器圈数'),fmt(t*7,2)],['SPEAR3',fmt(t*4,2)]];
 if(i>=43&&i<=46)return [e,[l('Ramp','升能'),fmt(s.elapsed,1,'ms')],['B',fmt(s.field,3,'T')]];
 if(i<52)return [pos,e,['Bρ',fmt(E/299.792458,3,'T m')]];
 if(i===52||i===53||i===54||i===55||i===56||i>=63)return [[l('Elevation','高度'),fmt(s.point[1]*1000,1,'mm')],[l('Slope','仰角'),fmt(p.tilt(x)/rad,3,'°')],i>=66?[l('Inward','向内'),fmt(s.point[2]*1000,1,'mm')]:e];
 return [pos,e,angle];
}
