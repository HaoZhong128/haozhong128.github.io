import {feedStages,gate,layout,feedBooster as R,dispersive,slots,sepPulse,turns,h0} from './ssrf-feed.js';
import {rad} from './ssrf-time.js';
const rows=[
 ["Heat the cathode","加热阴极","A heater raises the metal temperature. Some electrons leave the surface and gather between the cathode and grid.","加热丝升高阴极温度，一部分电子逸出金属表面，聚集在阴极与栅网之间。","e⁻"],
 ["Time a single bunch","栅极选出一个脉冲","A grid voltage releases a short pulse. The example uses the 0.3 ns single-bunch result reported in commissioning.","栅极电压短时开启，放出一束电子。这里采用调试期报告的 0.3 ns 单束团示例。","0.3 ns"],
 ["Across 100 kV","跨越 100 kV","The anode draws electrons through its aperture. After a 100 kV potential difference, they have about 100 keV of kinetic energy.","阳极吸引电子穿过中心孔。通过 100 kV 电势差后，电子动能约为 100 keV。","100 kV"],
 ["A pulse on the pipe","束管上的电流脉冲","The bunch induces a returning image current on the inner wall. A resistive gap turns the current into a measurable voltage.","电子束在管道内壁感应出反向的镜像电流，壁流监测器在间隙电阻上测得相应的电压。","WCM1"],
 ["Confine the slow beam","约束低能电子束","At low energy, mutual repulsion widens the beam. Axial fields from the coils couple the horizontal and vertical motion and confine the envelope.","低能段的电子互相排斥，束斑容易扩大。线圈提供轴向磁场，使水平与垂直运动耦合，约束束流包络。","Bz"],
 ["One ring RF cycle","以环的射频调制","In this commissioning example, a 499.654 MHz field spans the 40 mm gap of the re-entrant cavity. It is phased to decelerate the leading electrons and accelerate the trailing ones.","本例采用调试参数。回入式次谐波腔的 40 mm 间隙中有 499.654 MHz 电场。适当选择相位，让先来的电子减速，后来的加速。","499.654 MHz"],
 ["The tail catches up","后沿追上前沿","An orange trailing group travels faster than the green head. The drift converts a speed difference into a shorter time interval.","橙色后沿快于绿色前沿。进入漂移段后，两组电子之间的到达时间差逐渐缩小。","Δv"],
 ["Fit the shorter period","放入更短的周期","The next field completes six cycles per ring RF cycle. Compression has narrowed the arrival times enough to enter one of its accelerating phases.","下游电场在一个环射频周期内振荡六次。到达时间收窄后，电子可以集中进入同一个加速相位区。","PRF1"],
 ["Nine adapting cells","前九格逐步变长","The first nine travelling-wave cells vary the phase velocity. Their spacing grows as the electrons gain speed.","行波聚束器前九格采用变化的相速度。电子逐渐加速，腔格间距也相应增大。","9 + 31"],
 ["Thirty-one faster cells","后 31 格接近光速","The remaining 31 cells carry a wave with phase velocity c. An electron group near the crest receives energy along the section.","后 31 格中，行波相速度达到光速。靠近波峰的电子群在整个区段持续获得能量。","2π/3"],
 ["Leave the buncher","离开聚束器","The 1.35 m buncher has 40 cells and a specified output above 13 MeV. This example assigns it 14 MeV.","1.35 m 聚束器包含 40 格，出口指标高于 13 MeV。本例取 14 MeV。","14 MeV"],
 ["Route the first RF pulse","分配第一路微波","One of two 45 MW klystrons sends a pulse through a branching waveguide. The source and couplers sit beside the electron path.","两只 45 MW 速调管中的第一只把微波脉冲送入分支波导，微波源和耦合器位于电子通道旁。","45 MW"],
 ["Advance by 120 degrees","逐格前进 120 度","At the commissioning frequency of 2997.924 MHz the phase advances by 2π/3 per cell. Following the crest explains why an electron can see acceleration across many cells.","调试示例中，2997.924 MHz 行波在相邻腔格间前进 2π/3。跟随波峰的电子在多个腔格中都能得到加速。","φ"],
 ["First three metres","第一根三米加速管","The copper structure carries a travelling wave. A graded aperture maintains an approximately constant accelerating gradient.","铜制行波管逐渐改变孔径，使沿途的加速梯度保持近似恒定。","S1"],
 ["Read a difference signal","读出相对电极信号","An off-centre beam couples more strongly to nearby strips. Difference divided by sum reduces sensitivity to bunch charge.","离轴束流在近侧电极上感应更强信号。用差值除以和，可减小束团电荷变化的影响。","BPM"],
 ["Second accelerating tube","第二根加速管","The second tube brings the illustrative energy to 82 MeV. Speed already differs little from c as momentum continues to increase.","第二根管后，本例能量达到 82 MeV。速度已十分接近光速，动量仍持续增加。","S2"],
 ["Rotate the phase ellipse","调整横向相空间","Quadrupoles between sections change the convergence of the envelope. A lens that focuses horizontally defocuses vertically.","管间的四极磁铁改变束流会聚程度，水平聚焦的磁铁在垂直方向散焦。","QT"],
 ["Power the second pair","为后两管供能","A second high-power source feeds the downstream structures. The pulse must fill the cells before the bunch reaches them.","第二路大功率微波为后两根管供能，微波脉冲需要在束团到达前建立腔内电场。","K2"],
 ["Through the third tube","通过第三根管","RF energy raises the momentum. Compare the nearly unchanged velocity with the continuing increase in kinetic energy.","射频场继续提高动量。电子速度几乎不变，而动能仍然显著上升。","S3"],
 ["Reach 150 MeV","达到 150 MeV","Four three-metre structures complete the linac. Equal gains are used here to show how they share the nominal 150 MeV endpoint.","四根三米加速管完成直线加速。示例让四管均分能量增量，在出口达到标称的 150 MeV。","150 MeV"],
 ["Measure transmitted charge","无损测量传输电荷","A current transformer surrounds the vacuum pipe. Its integrated signal gives the charge that crossed without intercepting the beam.","电流互感器环绕真空管，积分感应信号可以得到通过的电荷，束流可以继续前进。","ICT"],
 ["Insert a Faraday cup","插入法拉第杯","For a calibration pulse the collector moves onto the beam axis. Electrons stop in the cup and charge flows through the readout.","校准时收集杯移入束流轴，电子停在杯内，电荷经读出电路流出。","FC"],
 ["Integrate the current","积分收集电流","The integral of the current gives the collected charge. Comparing the two measurements sets the transformer calibration.","对收集电流积分得到电荷量。比较两种测量结果可以标定电流互感器。","∫ I dt"],
 ["Clear the path","退出收集杯","The cup retracts first. A fresh pulse can now enter the low-energy line to the booster.","收集杯先退出。之后的另一束电子才进入通往增强器的低能输运线。","LT"],
 ["Switch at LAB1","在 LAB1 分路","The switching magnet selects the path to the booster. Faint branches indicate the straight and spectrometer routes available to separate diagnostic pulses.","切换磁铁把电子导入增强器方向。淡色支路标出其他诊断脉冲可使用的直通和能谱测量方向。","LAB1"],
 ["Select a horizontal band","限制水平分布","In a dispersive region, equal position cuts select a range of momenta. Red trajectories end at the horizontal slit jaws.","在有色散的区域，用水平狭缝限定位置，也就选出了相应的动量范围。红色轨迹在缝口终止。","STH"],
 ["Clip the vertical tails","限制垂直尾部","A second pair of jaws removes particles far above or below the reference line. Its blades move perpendicular to the first pair.","另一对挡块去除高于或低于参考线过多的电子。两组缝口的运动方向互相垂直。","STV"],
 ["Enter the dogleg","进入偏转段","The first transfer dipole increases the angle after LAB1. Off-momentum particles bend by different amounts in the same field.","第一块输运弯铁在 LAB1 之后继续增大偏角。动量不同的电子在相同磁场中偏转角度不同。","LTB1"],
 ["Compare the energy slices","比较不同能片","Quadrupoles redistribute the separation of the two momentum groups. The plotted dispersion gives the position change per unit relative momentum error.","四极磁铁改变两组动量粒子的横向间距。图中的色散是单位相对动量误差对应的位置变化。","η"],
 ["Turn back at LTB2","在 LTB2 转回","The next dipole bends in the opposite sense. The line approaches the booster with smaller residual dispersion.","下一块弯铁反向偏转束流。输运线逐渐接近增强器，剩余色散随之减小。","LTB2"],
 ["Match into the booster","匹配增强器入口","The last of eleven low-energy quadrupoles adjusts the beam envelope so that it fits the receiving lattice.","低能段十一块四极磁铁中的最后一块调整束流包络，使其适应接收端的磁聚焦结构。","Q11"],
 ["Enter the injection septum","进入增强器切割磁铁","An outer channel turns the incoming pulse towards the reference line. A conductor shields the neighbouring circulating channel.","外侧通道把入射束转向参考轨道，导体隔板保护旁边的循环通道。","SI"],
 ["Cross 28QD off centre","偏心通过 28QD","The beam traverses the last defocusing quadrupole off axis. The local field changes the angle at which it approaches the kicker.","入射束偏离中心穿过最后一块散焦四极磁铁。局部磁场改变了电子进入踢轨磁铁的角度。","28QD"],
 ["Cancel the entry angle","消去入射角","A pulsed kicker brings the injected trajectory onto the closed orbit. The field must subside before the bunch returns.","脉冲踢轨磁铁消去剩余入射角，使新束团沿闭轨运行。在束团下一圈到达前，磁场需要衰减。","KI"],
 ["Count repeated passages","数清束团绕行圈数","Each time the bunch crosses the same wall-current monitor, it produces another pulse. The 180 m revolution takes about 600 ns.","束团每次经过同一壁流监测器都会产生一个脉冲。绕行 180 m 一圈约需 600 ns。","WCM"],
 ["Bend by 7.5 degrees","偏转 7.5 度","An arc-shaped 1.9 m magnet turns the beam through 7.5 degrees. Forty-eight of these magnets supply one complete turn.","一块长 1.9 m 的弧形磁铁把电子偏转 7.5 度，48 块合起来正好转一圈。","7.5°"],
 ["Cross five RF cells","穿过五格射频腔","One of the two five-cell cavities occupies a gap in the dipole pattern. Alternating cell fields accelerate a bunch arriving at the selected phase.","弯铁序列特意留出空位，安装两只五格射频腔中的一只。束团按合适相位到达，在各格交变电场中获得能量。","5 × RF"],
 ["Alternate the lenses","交替聚焦与散焦","A focusing and a defocusing quadrupole form a repeating FODO cell with intervening drifts. The two beam widths alternately expand and contract.","聚焦、散焦四极磁铁与中间漂移段组成重复的 FODO 单元。两个方向的束宽交替扩张、收缩。","FODO"],
 ["Correct chromaticity","修正色品","Dispersion carries higher- and lower-momentum particles to different parts of a sextupole. They experience different focusing gradients.","色散使不同动量的电子经过六极磁铁的不同位置，感受到不同的聚焦梯度。","SF"],
 ["Short stripline pickups","短带状线电极","Booster pickups use 75 mm strips in the space between magnets. Four electrodes around the pipe resolve both transverse coordinates.","增强器在磁铁间的有限空间内使用 75 mm 带状电极。束管周围的四个电极可以分辨两个横向坐标。","75 mm"],
 ["See a tune in time","从逐圈振荡看工作点","A transverse excitation launches a small oscillation. Sampling it once per turn reveals the fractional part of the tune.","一次横向激励引发小幅振荡，逐圈采样可以看出工作点的小数部分。","νₓ"],
 ["Averaged ring current","平均环流","The DC current transformer senses the average circulating current. For one bunch it equals the bunch charge times the revolution frequency.","直流互感器测量平均环流。对于单束团，它等于束团电荷乘以回旋频率。","DCCT"],
 ["Two symmetric halves","两个对称半环","The twofold lattice contains 28 FODO cells. Omitting eight bending magnets makes room for injection, extraction and RF equipment.","二重对称结构包含 28 个 FODO 单元。八处省去弯铁的空间用于安装注入、引出和射频设备。","48 B"],
 ["Return to the RF system","回到另一只射频腔","Near the end of the first turn, the second five-cell cavity contributes to the total voltage. Both follow the shared RF near 500 MHz.","第一圈接近结束时，第二只五格腔也贡献加速电压。两腔都跟随约 500 MHz 的公共射频。","2 × 5"],
 ["Count 300 RF cycles","每圈 300 个射频周期","The harmonic number is 300. One bunch revisits an equivalent RF phase after each turn. Its visible tail marks earlier positions.","谐波数为 300。每圈后同一个束团回到等效射频相位，淡色尾迹标明此前的位置。","300"],
 ["Ramp energy and field","能量与磁场一起爬升","As RF raises the energy, bending fields rise with momentum to keep the orbit fixed. The 250 ms ramp spans roughly 416 thousand turns.","射频提高能量时，偏转磁场随动量同步升高，使轨道保持稳定。250 ms 的升能段约经历 41.6 万圈。","2 Hz"],
 ["Limit induced currents","限制真空室涡流","A changing magnetic field drives eddy currents in the vacuum chamber. The 0.7 mm stainless-steel wall limits this opposing field.","变化的磁场在真空室内引起涡流，弯铁内的真空室采用 0.7 mm 不锈钢薄壁，以减小反向感应场。","0.7 mm"],
 ["At full energy","达到满能量","At 3.5 GeV the dipole field is about 0.804 T. The RF must also replace about 915 keV of radiation loss each turn.","3.5 GeV 时，弯铁磁场约为 0.804 T。射频还需要每圈补回约 915 keV 的辐射损失。","3.5 GeV"],
 ["Align the target bucket","对准目标桶位","At fixed launch timing, each turn advances 300 of 720 buckets. Only 12 pairings repeat. Shifting the launch timing opens up the other buckets.","固定发束时刻时，增强器每转一圈，对应的储存环桶位在 720 格中前移 300 格。12 种配对循环重复。改变发束时刻才能选到其余桶位。","720"],
 ["Form a local bump","形成局部凸轨","Three pulsed magnets displace a short section of the closed orbit towards extraction. Outside their span the orbit returns to the reference.","三只凸轨磁铁把一小段闭轨推向引出侧，在这组磁铁之外轨道回到参考线。","3 × BP"],
 ["Send one bunch outward","将束团踢向外侧","A fast kicker adds an angle to the bumped orbit at the chosen turn. The outgoing beam begins to separate from the green bumped orbit.","快速踢轨磁铁在选定圈次给凸轨叠加一个偏角。引出轨迹开始与绿色凸轨分开。","KE"],
 ["Clear the thin blade","越过薄隔板","The displacement grows through the last bending magnet and 14QF. Only the kicked trajectory can enter the outer channel of SP1.","电子经过末端弯铁和 14QF，横向位移增大。只有被踢出的轨迹能够进入 SP1 外侧通道。","14QF"],
 ["Separate the channels","分开两个通道","The conducting blade lies between the orbit bump and the extracted bunch. Millimetres of separation matter at this point.","导电隔板位于凸轨与引出束团之间。这里仅几毫米的间距就决定了束团会从哪一侧通过。","SP1"],
 ["The first extraction bend","第一段引出偏转","The thin SP1 magnet increases the separation gradually. The beam still shares the region occupied by booster magnets.","薄隔板磁铁 SP1 逐步增大两条轨迹的间距。此时束流仍要经过增强器磁铁所在的区域。","SP1"],
 ["Pass the last shared lens","穿过最后一只共用磁铁","The extracted orbit passes through 14QD away from its axis. The off-centre ray continues to the thicker septa.","引出轨道偏心通过 14QD 四极磁铁，接着进入后面的厚隔板磁铁。","14QD"],
 ["Open the extraction angle","拉开引出角度","The first thick unit SP2.1 provides more bend after the common quadrupole. The blue path separates from the booster pipe.","进入共用四极磁铁之后的第一段厚隔板 SP2.1，束流获得更大的偏转，蓝色轨迹逐渐离开增强器束管。","SP2.1"],
 ["Finish the split","完成增强器分离","The second unit SP2.2 completes the three-septum extraction system. The beam now travels at the storage-ring energy.","第二段厚隔板 SP2.2 完成由三块隔板磁铁组成的引出。此后的输运段保持储存环所需的能量。","SP2.2"],
 ["Read the transfer orbit","读取输运线轨道","The first beam-position pickup on the high-energy line measures the extracted orbit. A nearby corrector can steer the beam back towards the centre.","高能输运线的首个位置拾取器测量引出轨道。邻近校正磁铁可以把轨迹调回中心附近。","BPM1"],
 ["Intercept a test pulse","截取一束诊断脉冲","A profile screen moves into the beam. An intercepted test pulse produces a visible spot for the camera.","束斑屏移入束流中心，截获的诊断脉冲在屏面上形成可供相机记录的亮斑。","PRF2"],
 ["Scan the quadrupole","扫描四极磁铁强度","Changing the upstream gradient shifts the waist past the screen. Each spot in this illustrative scan comes from a separate pulse.","改变上游梯度会使束腰扫过屏面。示意扫描中每个束斑都来自不同脉冲。","σ²"],
 ["Withdraw the screen","退出束斑屏","The screen retracts. Only after the aperture is clear does the next injection pulse pass this station.","屏幕退出束流孔径。下一束注入脉冲等到通道让开后才通过该站。","HT"],
 ["Start the five-bend arc","进入五弯铁输运段","The first 1.9 m dipole steers the 3.5 GeV beam towards the storage ring. Momentum errors create visible separation.","第一块长 1.9 m 的弯铁把 3.5 GeV 电子束引向储存环。动量存在差别的粒子在图中逐渐分开。","HTB1"],
 ["Control the dispersion","控制色散","The matching lenses alter how momentum offsets appear as transverse displacements. The two coloured rays approach one another.","匹配透镜改变动量误差转化成横向位置差的比例。两条不同颜色的轨迹在此靠拢。","η"],
 ["Cross the central pair","通过中间两块弯铁","Two neighbouring dipoles change the direction again. Different magnetic rigidities make the example energy slices separate once more.","相邻两块弯铁再次改变束流方向。磁刚度不同的两组示例粒子重新分开。","HTB2 · 3"],
 ["Set the high-energy slit","设置高能狭缝","At a dispersive point the horizontal blades limit transmitted momentum errors. The plotted acceptance uses an example aperture.","在有色散的位置，水平缝口可限定允许通过的动量偏差。图中的接受范围取示例开度。","STX"],
 ["Aim at the injection straight","瞄准注入直节","The final pair of dipoles rotates the beam towards the ring. Momentum slices recombine as the residual dispersion decreases.","最后两块弯铁使束流转向储存环。随着残余色散下降，原来分开的动量组重新靠拢。","HTB4 · 5"],
 ["Check the last pickup","核对末端位置","The fifth position monitor and the final current transformer check the incoming trajectory and charge before the narrow channel.","第五个位置监测器与末端电流互感器在狭窄入口前检查束流轨迹和电荷。","BPM5"],
 ["First injection turn","入环第一段偏转","The incoming beam approaches from the inside of the storage ring. A pulsed septum turns it through 52 mrad over an 800 mm core.","入射束从储存环内侧接近。第一块脉冲隔板磁铁在 800 mm 铁芯长度内使束流偏转 52 mrad。","52 mrad"],
 ["Shield the adjacent pipe","保护相邻束管","A 60 μs half-sine current excites the septum. Eddy currents in the conductor counter the changing field on the stored-beam side.","60 μs 半正弦电流激励隔板磁铁。导体中的涡流在储存束一侧抵消变化磁场。","60 µs"],
 ["Reduce field leakage","抑制漏场","The shaped copper tube and magnetic shield protect the stored beam. The reported integrated leakage field was below 60 μT·m.","异形铜管和磁屏蔽共同保护储存束。运行论文报告的积分漏场低于 60 μT·m。","60 µT·m"],
 ["Parallel to the stored beam","平行进入储存环","A second 52 mrad bend leaves the incoming beam parallel to the orbit. In this example it is 24.5 mm inward, 10 mm beyond the 14.5 mm bump.","第二段 52 mrad 偏转使入射束平行于储存环轨道。本例中入射束向内偏移 24.5 mm，与内移 14.5 mm 的凸轨相距 10 mm。","24.5 mm"]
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
 if(i===0)return [[l('Source','电子源'),l('Heated','热阴极')],[l('Emission','发射比例'),fmt(t*100,1,'%')],['SSRF','e⁻']];
 if(i===1)return [[l('Time','时间'),fmt(delay*.5,2,'ns')],[l('Gate','门控'),fmt(100*gate(delay*.5),1,'%')],['FWHM','0.3 ns']];
 if(i<=4)return [e,['HV','100 kV'],['v / c',fmt(s.beta,4)]];
 if(i<=10)return [e,time,[l('Commissioning RF','调试频率'),i<7?'499.654 MHz':'2997.924 MHz']];
 if(i<=19)return [e,pos,['v / c',fmt(s.beta,7)]];
 if(i<=23)return [e,[l('Test pulse','校准脉冲'),'1 nC'],[l('Cup insertion','杯体插入'),fmt(100*s.cup,1,'%')]];
 if(i<31)return [pos,e,['η',fmt(dispersive(x),3,'m')]];
 if(i===31)return [pos,e,angle];
 if(i<34||i>=50&&i<=52)return [pos,e,off];
 if(i<43&&i!==36)return [pos,e,['Bρ',fmt(E/299.792458,3,'T m')]];
 if(i===36||i===43||i===47)return [e,cap,u];
 if(i<48)return [e,[l('Ramp','升能'),fmt(s.elapsed,1,'ms')],['B',fmt(s.field,3,'T')]];
 if(i===48)return [['h','300 / 720'],[l('Turns','圈数'),String(Math.round(12*t))],[l('Bucket','桶位'),String(slots(Math.round(12*t)))]];
 if(i===49)return [e,['BP','3'],['KE','1']];
 if(i<67)return [e,[x<h0?l('Extraction','引出段'):'HT',fmt(x<h0?x:x-h0,2,'m')],angle];
 if(i===68)return [e,['Δt',fmt(60*t-30,2,'µs')],['I',fmt(8.5*sepPulse(60*t-30),2,'kA')]];
 return [e,[l('To exit','距出口'),fmt(p.C-x,3,'m')],[l('Inward','向内'),fmt(-1000*s.point[2],2,'mm')]];
}
