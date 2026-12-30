import {feedStages,gate,layout,feedBooster as R,eta,imageWidth,gain,total,scan,ctl,dispersive} from './sls-feed.js';
import {rad} from './sls-time.js';
const rows=[
 ["Heat releases electrons","加热发射电子","The filament behind the cathode heats its face. Electrons that escape collect in the space facing the grid.","灯丝从背面加热阴极，表面逸出的电子先聚集在栅极前。","e⁻"],
 ["A pulse on the cathode","阴极上的负脉冲","A 300 V negative pulse opens the gate. PSI's 2025 driver delivers 120 ps FWHM with an 80 ps falling edge and less than 5 ps rms jitter.","阴极电位下降 300 V，电子穿过栅网。2025 年投用的驱动器半高全宽 120 ps，下降时间 80 ps，均方根抖动小于 5 ps。","120 ps"],
 ["Across the gap","阳极间隙","The cathode floats at −90 kV. Electrons gain kinetic energy as they move toward the grounded anode aperture.","阴极浮置于 −90 kV。电子向接地的阳极孔前进，电势能转化为动能。","90 kV"],
 ["A current image","管壁上的镜像电流","The passing bunch induces a return current along the vacuum chamber. A wall monitor couples out a short voltage pulse.","束团经过时，真空管壁产生回流。壁流监测器把这个电流转化成短电压脉冲。","WCM"],
 ["Nudge the tail","让束尾追上束头","In this example the 500 MHz prebuncher slightly decelerates the leading electrons and accelerates the late ones. PSI also tested operation with this cavity off.","这里展示启用 500 MHz 预聚束腔的例子。先到的电子略微减速，后到的略微加速。PSI 也试验过关闭预聚束腔运行。","SPB"],
 ["Compression in a drift","漂移中压缩","Green electrons arrive early and orange ones arrive late. At 90 keV their velocities differ enough to shorten the pulse before the first travelling-wave buncher.","绿点先到，橙点后到。在 90 keV 附近，速度差足以让电子在第一支行波聚束管前靠拢。","Δt"],
 ["Four slow-wave cells","四个低相速单元","The first 3 GHz travelling wave advances by 120° per cell. Short cells make the accelerating phase travel at about 0.6 c.","第一段行波频率为 3 GHz，每个单元推进 120°。较短的单元把相速设在约 0.6 c，适应低能电子。","TWB1"],
 ["Follow a faster wave","跟上更快的行波","The next 16 cells use 160° phase advance and a phase velocity near 0.95 c. The accelerating phase keeps the faster electrons together.","后续 16 个单元每格推进 160°，相速约 0.95 c，使速度增大的电子持续聚集。","TWB2"],
 ["Inside one RF period","进入一个射频周期","The coloured slices now overlap in time. The display stretches longitudinal separations so that their relative motion stays visible.","三个颜色的时间切片逐渐重合。画面放大纵向间隔，以便观察相对运动。","3 GHz"],
 ["Check the neighbours","检查相邻束团","The ICT integrates charge. A separate fast pick-up after acceleration can resolve unwanted satellite bunches spaced by 333 ps.","积分电流变压器读出电荷。加速段下游另有快速拾取器，可以区分相隔 333 ps 的卫星束团。","ICT1"],
 ["A disc-loaded copper tube","盘荷铜管","The apertures couple adjacent cells. In AC1 the geometry gives a 120° advance in about 33 mm so the crest travels close to c.","相邻腔格通过圆孔耦合。AC1 中约 33 mm 推进 120°，使波峰接近光速。","2π/3"],
 ["Solenoid focusing","螺线管聚焦","The axial field rotates transverse motion. Look for a shrinking envelope as the low-energy packet passes through the winding.","轴向磁场使横向运动旋转。低能电子经过绕组时，束流外包络逐渐收窄。","Bz"],
 ["The first 5.2 metres","第一支 5.2 米加速管","AC1 takes the bunch to roughly 50 MeV. From here the beam speed changes little even as its momentum continues to grow.","AC1 把束能提升到约 50 MeV。此后动量继续增加，速度变化已很小。","AC1"],
 ["A triplet between tubes","两管之间的三联透镜","The lenses alternately focus and defocus the horizontal and vertical planes, fitting both envelopes into the entrance of AC2.","三只透镜在水平与垂直方向交替聚焦、散焦，使两个方向的束流包络都适合 AC2 入口。","QL"],
 ["Power through a coupler","耦合口馈入功率","The second structure receives S-band power through a waveguide. The two klystrons also supply the upstream bunching stages.","第二支加速管通过波导接收 S 波段功率，两台速调管也向前面的聚束段供能。","AC2"],
 ["The 100 MeV exit","100 MeV 出口","A second 5.2 m tube completes the acceleration. The beam arrives with only a small spread of arrival times in this example.","第二支 5.2 米加速管完成直线加速。示例束团到达出口时仍保持较短的时间分布。","100 MeV"],
 ["Charge transmission","比较进出电荷","The second current transformer samples the same bunch. The ratio of the two pulse areas estimates charge transmission through both structures.","第二只积分电流变压器测量同一束团。两个脉冲面积之比可估计两支加速管的电荷传输率。","ICT2"],
 ["Past a parked screen","经过已退出的屏","SM-5 stays retracted for this shot. When inserted on a diagnostic pulse its illuminated surface reveals the transverse beam shape.","本次束流通过时，SM-5 屏保持退出。诊断脉冲到来时可插入屏，观察束流横截面。","SM-5"],
 ["Match into the first bend","第一弯前的匹配","Three QA lenses control the incoming waist. Orange and green rays show opposite edges of the envelope.","三只 QA 透镜调节束腰位置，橙色与绿色线条标出包络两侧。","QA"],
 ["Booster or dump","通往增强器或束流收集器","BY steers the bunch into the 16 m transfer line. An unbent diagnostic beam would continue along the short branch to the absorber.","BY 把束团引入 16 米输运线。若不偏转，诊断束可沿直行支路进入吸收体。","BY"],
 ["Read momentum as position","动量差变成位置差","A larger momentum gives a larger bending radius. The two coloured momentum slices separate around the central trajectory.","同一磁场下，动量大的电子转弯半径更大。两个颜色的动量切片在中心轨迹两侧分开。","η"],
 ["Scrape the tails","刮去动量尾部","In a region with horizontal dispersion the two jaws reject distant momentum tails. The centred packet passes through the opening.","水平色散把动量尾部推向两侧，刮束器拦下偏离较远的电子，中心束团从开口通过。","HS"],
 ["The second turn","第二次偏转","BI changes the direction again. The momentum slices start converging downstream of the analysis station.","BI 再次改变前进方向，经过分析区的两个动量切片开始靠近。","BI"],
 ["Bring the colours together","让不同动量的轨迹合拢","Quadrupoles shape the propagation of dispersion so particles of the same betatron amplitude arrive close together.","四极铁调节色散沿线的变化，让同一横向振幅、不同动量的粒子在末端靠拢。","QC"],
 ["Aim the packet","调节入射束腰","The last lens sets the envelope before the booster septum. A misfocused beam would strike the chamber even with a centred orbit.","最后一只透镜调节增强器隔板前的包络。聚焦失配时，即使中心轨道正确，边缘电子仍可能撞上管壁。","QI"],
 ["A charge reference","保留注入电荷基准","The final transformer gives the charge offered to the booster. Comparing this with circulating charge reveals capture losses.","末端变压器测得送往增强器的电荷。与后续环内电荷比较，就可估计俘获损失。","ICT"],
 ["Two neighbouring channels","相邻的两条通道","YIN turns the incoming packet through its field channel. A thin wall protects the nearby closed orbit.","YIN 使新束团在有场通道内偏转，薄壁隔开邻近的闭轨通道。","YIN"],
 ["Converging toward the orbit","向闭轨靠拢","A small angle brings the injected ray toward the closed orbit. Both paths are shown at the same metre scale.","入射束以小角度靠近闭轨。两条路径使用相同空间比例。","Δz"],
 ["Cancel the angle","抵消入射角","A short magnetic kick removes the remaining angle at the crossing. The field must vanish before the bunch returns.","短暂的踢磁场在交点处消除剩余倾角，下一圈束团返回前磁场就要退去。","KIN"],
 ["A straight with separate lenses","直线段中的独立透镜","The straights use dedicated QF, QD and QE quadrupoles to match into the arcs. The main arc magnets combine two functions.","直线段采用独立的 QF、QD 和 QE 四极铁衔接弧段。弧段主磁铁则兼有两种功能。","QF"],
 ["Bending and defocusing","偏转兼散焦","A BD pole face slopes across the gap. The field gradient defocuses horizontally while the main field turns the orbit by 6.441°.","BD 极面带有斜度。主磁场把轨道转过 6.441°，横向梯度同时提供水平散焦作用。","BD"],
 ["Reverse the gradient","反转梯度","The next BF magnet bends by only 1.1296°. Its reversed gradient focuses horizontally, balancing the larger BD magnet.","相邻 BF 磁铁只偏转 1.1296°，反向梯度提供水平聚焦，与较大的 BD 磁铁配合。","BF"],
 ["Six poles for chromaticity","六极磁场调节色品","Off-momentum particles pass the sextupole off-centre and sample a different focusing strength. This reduces tune dependence on momentum.","偏离标称动量的粒子在六极铁内偏轴通过，受到不同聚焦作用，可减小工作点对动量的依赖。","SD"],
 ["Small steering fields","小幅轨道修正","Two transverse windings can correct the centroid in either plane. Their bends are much smaller than those of the BD and BF magnets.","两组横向绕组可分平面调整束团中心，其修正角远小于 BD 和 BF 的偏转角。","H/V"],
 ["Three repeating sectors","三个重复扇区","Each 90 m sector has 16 BD and 15 BF magnets. Their turning angles add to 120° and the three sectors close a 270 m path.","每个 90 米扇区含 16 块 BD、15 块 BF，合计转过 120°。三个扇区闭合为 270 米的环。","120°"],
 ["One accelerating gap","单腔加速间隙","An RF cavity sits on a long straight. An electron gains energy only from the electric field it encounters as it traverses the gap.","射频腔位于长直线段。电子过隙时遇到的电场决定这一圈能量的增减。","500 MHz"],
 ["Arrival phase matters","到达相位决定增能","Follow the marker across one voltage cycle. The synchronous phase supplies the net ramp gain as well as the energy lost to radiation.","沿一周电压曲线观察标记。同步相位既要提供升能所需的增量，也要补偿辐射损失。","ΔE"],
 ["Back to the same bucket","回到同一个相位槽","A revolution takes about 0.9 µs. The 500 MHz field completes 450 periods before the same bunch crosses again.","单圈约需 0.9 微秒。束团返回腔隙时，500 MHz 电场已经历 450 个周期。","h = 450"],
 ["Increase field with momentum","磁场随动量同步增加","As RF raises the energy, the bending field rises in step to hold the radius. Many real turns are condensed into the circuit shown here.","射频升能时，偏转磁场同步增强以维持半径。画面将真实的大量圈数压缩显示。","3 Hz"],
 ["A current check","升能中检查环流","The circulating packet drives a periodic pickup signal. Losses reduce its amplitude on later turns even when the arrival rate stays nearly constant.","循环束团产生周期性拾取信号。若有粒子损失，后续信号幅度降低，到达频率却几乎不变。","I"],
 ["Reach the storage energy","达到储存环能量","At 2.7 GeV the energy radiated per turn is much higher than at injection. The RF voltage still needs headroom for stable confinement.","达到 2.7 GeV 时，每圈辐射能损已显著增加。射频电压仍要保留余量，使纵向运动保持稳定。","2.7 GeV"],
 ["Share the emittance","两个平面交换发射度","Coupling near extraction redistributes transverse motion. The comparison uses the two sets of emittances measured at SCRM1 during commissioning.","引出前的耦合重新分配横向运动。这里比较调试时在 SCRM1 测得的两组发射度。","εₓ · εᵧ"],
 ["Begin extraction","开始引出","KEX applies an outward kick of about 0.28°. The displaced orbit now propagates through two more combined-function magnets.","KEX 施加约 0.28° 的向外偏转。偏移轨道还要穿过两块组合功能磁铁。","KEX"],
 ["Through BF-6D","通过 BF-6D","The off-axis ray samples a gradient in BF-6D. Its position and slope evolve together before it reaches the last BD.","偏轴轨迹在 BF-6D 中感受梯度，位置与斜率共同变化，然后进入最后一块 BD。","BF-6D"],
 ["Clear the extraction wall","越过引出隔板边缘","At the exit of BD-6E the ray is about 14.78 mm outside the booster orbit and diverges by another 7.29 mrad.","到达 BD-6E 末端时，轨迹已向增强器外侧偏移约 14.78 mm，方向再向外偏约 7.29 mrad。","BD-6E"],
 ["Steer into the BRTL","进入高能输运线","The thin extraction septum YEX bends the separated ray a further 6.47° outward into the booster-to-ring transport line.","引出薄隔板 YEX 再向外偏转 6.47°，把束团送入通往储存环的高能输运线。","YEX"],
 ["A resonant pickup","谐振条带拾取器","A displaced bunch excites unequal signals in opposite strips. Their difference divided by their sum measures position with little charge dependence.","偏心束团在相对条带上感应出不同信号。用差值除以总和，能减少电荷量变化对位置读数的影响。","BPM1"],
 ["Remove the dispersion","消除色散","B1 and the neighbouring lenses bring the coloured momentum slices together for a size measurement free of first-order dispersion.","B1 与相邻透镜使不同动量的轨迹合拢，为去除一阶色散影响的束斑测量做准备。","B1"],
 ["Check the shared axis","检查共同中心","BPM2 checks the centroid in the low-dispersion section. The orange and green rays nearly coincide here.","BPM2 检查低色散区域的束团中心。橙色与绿色轨迹在这里接近重合。","BPM2"],
 ["Vary the lens strength","改变透镜强度","The upstream QB quadrupoles change the beam waist at the first screen. The nearby current transformer normalises the diagnostic shots.","上游 QB 四极铁改变第一块屏上的束腰。邻近电流变压器提供诊断脉冲的归一化电荷。","ICT"],
 ["The first screen moves in","第一块屏插入","A diagnostic pulse ends at the inserted screen at BPM3. The light is imaged sideways. No downstream beam is shown for this shot.","BPM3 旁的屏插入后，诊断脉冲在此结束。光向侧面成像，本次脉冲不再向下游显示。","SCRM1"],
 ["Fit a waist scan","拟合束腰扫描","Separate shots at different focusing strengths give a parabola of squared width. Its curvature and minimum constrain emittance and incoming optics.","多次改变聚焦强度分别打束，束宽平方形成抛物线。曲率与极小值可用来约束发射度和入射光学参数。","σₓ"],
 ["Retract before continuing","撤屏后重新送束","The actuator lifts the screen out of the aperture. A fresh packet can now enter the dispersive part of the line.","执行机构先把屏移出通光孔，下一束电子才进入有色散的区域。","YAG"],
 ["Open an energy fan","展开能量扇面","B2 and B3 separate the momentum slices again. The horizontal spread now carries both betatron and energy information.","B2 和 B3 再次把不同动量的电子分开。水平束斑同时包含横向振动与能量分布。","B2 · B3"],
 ["A second diagnostic shot","第二次诊断打束","SCRM2 moves into the BPM4 station. A relative momentum difference of one part in a thousand corresponds to about 1.15 mm here.","SCRM2 插入 BPM4 所在位置。这里相对动量每变化千分之一，水平位置就变化约 1.15 mm。","SCRM2"],
 ["Separate the variances","分离两种方差","Subtract the betatron variance from the measured horizontal variance, then divide its square root by dispersion. The lower row isolates betatron motion. PSI measured 0.094% rms.","从水平束斑方差中扣除横向振动贡献，开方后除以色散。下排只显示横向振荡。PSI 调试所得相对能散均方根约为 0.094%。","σδ"],
 ["Restore the aperture","恢复通道","The second screen moves clear. The next shot travels through to the final optics, with the third screen parked above the beam.","第二块屏退出后，新束团通过末段光学系统。第三块屏保持抬起。","OTR"],
 ["Rematch the envelope","重新匹配包络","QC lenses reduce the dispersion and adapt both transverse planes to the narrow storage-ring entrance.","QC 透镜降低色散，并匹配两个横向平面，准备进入狭窄的储存环通道。","QC"],
 ["Two readings give a slope","两点读数给出斜率","The difference between BPM5 and BPM6 readings over their separation estimates the trajectory angle. A single reading gives only position.","BPM5 和 BPM6 的读数差除以间距可估计轨迹角度。单点读数只能提供位置。","BPM5 · 6"],
 ["Position and angle","分别调整位置与角度","Two steering pairs can correct the offset and slope at the septum. The display compares successive settings on separate shots.","两组校正铁可同时调整隔板入口的位置与角度。画面比较不同脉冲上的连续调节结果。","Δx′"],
 ["Permanent magnets","永磁厚隔板","Two 350 mm samarium-cobalt blocks share the large bend into the ring. The field-free channel carries the stored beam beside them.","两组 350 mm 钐钴永磁体共同完成入环大角度偏转。邻近的低场通道供储存束通过。","Y12"],
 ["A small trim between blocks","两块磁体之间的微调","A short DC correction coil in the gap fine-tunes the exit direction while the permanent magnets provide the main field.","中间短直流校正线圈微调出口方向，主磁场由永磁体提供。","DC"],
 ["The witness pickup","出口见证电极","Button BPM7 checks the thick septum exit where the incoming reference ray is 26.5 mm from the stored orbit.","钮扣式 BPM7 检查厚隔板出口，入射参考轨迹在这里与储存轨道相距 26.5 mm。","BPM7"],
 ["Through shared quadrupoles","穿过共用四极铁","The new beam enters the two QA lenses away from the magnetic centre. Their gradients change its slope as it approaches Y3.","新束团偏离磁中心通过两只 QA 透镜。梯度使轨迹斜率变化，逐渐靠近 Y3。","QA"],
 ["Protect the stored beam","保护已储存的电子","The last septum needs a strong field on the incoming side and a very low leakage field next to stored electrons.","末级隔板需要在新束一侧产生足够强的磁场，同时把储存束一侧的漏场压低。","Y3"],
 ["One millimetre of separation","一毫米的隔板","Copper and a magnetically soft layer form a 1 mm blade. Its edge separates the incoming bend from the protected passage.","铜与软磁层构成 1 mm 厚的隔板，分开入射偏转区和受保护的通道。","1 mm"],
 ["Parallel at the exit","平行离开隔板","Across 300 mm the thin septum removes the final 13.44 mrad. The incoming ray exits parallel to the reference orbit, 7 mm towards the ring centre.","薄隔板在 300 mm 内消除剩余的 13.44 mrad 倾角。出口处入射束与参考轨道平行，向环心偏移 7 mm。","7 mm"]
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
 const angle=[l('Heading','平面角'),fmt(s.heading/rad,3,'°')];
 if(i===0)return [[l('Source','电子源'),l('Heated','热阴极')],[l('Emission','发射比例'),fmt(t*100,1,'%')],['SLS','2.0']];
 if(i===1)return [[l('Amplitude','幅度'),fmt(-300*gate(delay),0,'V')],[l('Gate','门控'),fmt(100*gate(delay),1,'%')],['FWHM','120 ps']];
 if(i===2)return [e,['HV','90 kV'],['v / c',fmt(s.beta,4)]];
 if(i<10)return [e,time,[l('Period','周期'),i<6?'2 ns':'333 ps']];
 if(i<18)return [e,pos,['v / c',fmt(s.beta,7)]];
 if(i<=25)return [pos,e,['η',fmt(dispersive(x),3,'m')]];
 if(i===26||i===45||i===46)return [pos,e,angle];
 if(i<29||i>=42&&i<45)return [pos,e,off];
 if(i<35)return [pos,e,['Bρ',fmt(E/299.792458,3,'T m')]];
 if(i===35)return [e,cap,u];
 if(i===36)return [cap,[l('Phase','相位'),fmt(s.rfPhase*180/Math.PI,1,'°')],[l('Energy gain','能量增益'),fmt(s.work,1,'keV')]];
 if(i===38||i===40)return [e,[l('Acceleration / turn','每圈升能'),fmt(gain(s.elapsed),2,'keV')],[l('RF required','每圈总需求'),fmt(total(s.elapsed),2,'keV')]];
 if(i<41)return [e,[l('Ramp','升能'),fmt(s.elapsed,1,'ms')],['B · BD',fmt(s.field,3,'T')]];
 if(i===41)return [e,['εₓ',fmt(ex.x,1,'nm rad')],['εᵧ',fmt(ex.y,1,'nm rad')]];
 if(i===51)return [pos,['σₓ',fmt(scan(s.lens),3,'mm')],['ηₓ','≈ 0 m']];
 if(i===55)return [['σₓ',fmt(s.scrm2.width,3,'mm')],['σβ',fmt(imageWidth(0),3,'mm')],['σδ',fmt(s.scrm2.spread*.1,3,'%')]];
 if(i===58||i===59){
  const [y,w]=ctl(i===58?0:t);return [pos,['Δx',fmt(y,3,'mm')],['Δx′',fmt(w,3,'mrad')]];
 }
 if(i<60)return [pos,e,['ηₓ',fmt(eta(x),3,'m')]];
 return [e,[l('To exit','距出口'),fmt(p.C-x,3,'m')],[l('Inward','向内'),fmt(1000*s.point[2],2,'mm')]];
}
