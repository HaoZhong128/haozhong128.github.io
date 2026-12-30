import {allFeedStages,photonEnergy} from './pal-feed.js';
// Descriptions follow the selected pulse. 250 → 150 pC is a sample cut.
const pages=[
 ['One laser, two paths','一束激光，两条光路','A Ti:sapphire oscillator supplies infrared pulses. A small share takes a separate path to the laser heater.','钛宝石振荡器产生红外脉冲。一小部分光被分出，沿另一条光路送至激光加热器。','760 nm'],
 ['Convert to ultraviolet','三倍频产生紫外光','Nonlinear crystals combine the infrared fundamental and its second harmonic to produce short ultraviolet pulses.','非线性晶体把红外基频光与二次谐波混频，产生短紫外脉冲。','253 nm'],
 ['Illuminate the cathode','照亮光阴极','The violet pulse enters through a side port and travels back towards the copper wall. Its timing sets the electron launch phase.','紫色脉冲从侧面光口进入，向后照射铜壁。光到达的时刻决定电子出发的射频相位。','UV'],
 ['Release photoelectrons','光电效应释放电子','Photons at about 4.9 eV eject electrons from copper. The incident spot sets their initial footprint.','光子能量约为 4.9 eV，使电子从铜表面逸出。初始电子分布取决于照射光斑。','Cu'],
 ['Start in the RF field','在射频场中起步','Two opposing power feeds drive the half cell and full cell. The emitted electrons accelerate to about 6 MeV before leaving the gun.','两侧对称馈入射频功率，激励半腔与整腔。电子在离开电子枪前加速至约 6 MeV。','1½'],
 ['Confine the new bunch','约束刚产生的束团','Mutual repulsion spreads the low-energy electrons. The solenoid focuses both transverse planes while rotating the beam.','低能电子间的相互排斥使束团扩散。螺线管在旋转束流的同时提供双平面聚焦。','Bz'],
 ['Establish the charge','读取初始电荷','The pickup sees a pulse of current. A Gaussian with a 3 ps rms duration and a 250 pC area peaks near 33 A. Each dot in the model represents 1 pC.','拾取器记录电流脉冲。均方根时长 3 ps、面积 250 pC 的高斯脉冲，峰值约 33 A。模型中每个电子标记代表 1 pC。','250 pC'],
 ['Follow an S-band crest','跟随 S 波段波峰','In the copper travelling-wave column the RF phase advances by 120° per cell. The crest advances nearly in step with the bunch.','铜制行波加速管的相邻腔节相差 120°。电场波峰几乎与束团同步前进。','2856 MHz'],
 ['Two injector columns','注入器的两根加速管','Each L0 column has its own RF station. Solenoids surround the two structures as the beam reaches the laser-heater energy.','L0 的两根加速管各由一套射频站供电。螺线管包围加速管，束流在这里达到激光加热器所需的能量。','L0'],
 ['Pass the analysis branch','经过分析支路','The BAS0 bend can direct a diagnostic pulse onto a screen and into a stop. For delivery it stays off and this pulse continues straight.','BAS0 弯铁可以把诊断脉冲送至屏和吸收器。供束时它保持关闭，当前束团直行。','BAS0'],
 ['Make room for the laser','让出激光入射空间','The first two dipoles of the heater chicane shift the electron path sideways to meet the infrared pulse.','激光加热器的前两块弯铁让电子轨道平移，与分出的红外脉冲相遇。','LH'],
 ['Overlap in ten periods','在十个周期内重叠','A half-metre undulator makes electrons wiggle along the infrared field. The two pulses overlap in the central drift.','半米长的波荡器使电子横向摆动。电子和红外脉冲在中央直段重叠。','50 mm'],
 ['Add a small energy ripple','加入微小能量调制','The optical phase decides which electrons gain or lose energy. The laser imprints a rapid energy modulation inside each slice.','电子增能或失能取决于所遇光场的相位。激光在每个时间片内写入快速的能量调制。','760 nm'],
 ['Wash out fine structure','混合相位抑制微结构','Path differences mix nearby optical phases. The resulting small local energy spread weakens the growth of unwanted density ripples during compression.','路径差使相邻光学相位的电子混合。形成的少量局部能散可减弱后续压缩时密度起伏的放大。','LH'],
 ['Accelerate off crest','偏离波峰加速','L1 uses two RF stations with two columns each. Moving away from the crest makes the tail see a larger accelerating voltage.','L1 的两座射频站各驱动两根加速管。把工作点移到波峰一侧，束尾便会遇到更高的加速电压。','L1'],
 ['Give the tail more energy','让束尾能量更高','Teal marks the head and orange marks the tail. The energy slope will become a time shift in the first chicane.','青色代表先到的束头，橙色代表后到的束尾。第一组磁压缩器会把能量斜率变成到达时差。','−11.6°'],
 ['Add a fourth harmonic','叠加四次谐波','The short X-band structure supplies a field with four times the S-band frequency, close to its decelerating crest.','短 X 波段结构的频率是 S 波段的四倍，工作点接近减速峰值。','11.424 GHz'],
 ['Flatten the curvature','减小能量曲率','The bunch gives back about 20 MeV. Opposing RF curvatures reduce the nonlinear energy error left after subtracting the desired slope.','束团交回约 20 MeV。两种射频曲率部分抵消，扣除所需线性斜率后的非线性能量误差变小。','XLIN'],
 ['Take different paths','不同能量走不同路径','BC1 bends the lower-energy head more. The higher-energy tail takes a shorter path and catches up.','BC1 让低能束头弯得更多。高能束尾经过更短的路径，逐渐追上束头。','BC1'],
 ['Remove the outer slices','准直掉外侧时间片','The outer time slices fan out at maximum dispersion and strike the jaws. The model assigns the full 250 to 150 pC change to this aperture. Actual losses can occur at several locations.','色散最大处，外侧时间片横向分开，撞上两侧准直块。示例把 250 pC 到 150 pC 的全部损失集中画在这里，实际损失可能分布在多处。','BC1 · EC'],
 ['Rejoin the axis','回到原来的轴线','Four dipoles restore the original direction and position. The head and tail now arrive closer together.','四块弯铁使束团恢复原来的方向和位置，束头与束尾的到达时间差已经缩短。','−66.7 mm'],
 ['Map time onto a screen','把时间映射到屏上','DF1 can streak the pulse vertically while BAS1 sorts it by energy. The plot illustrates a separate diagnostic shot. The delivery pulse passes straight.','DF1 可把时间映射到竖直位置，BAS1 按能量分开电子。图中演示单独的诊断脉冲，供束脉冲直行通过。','DF1'],
 ['Store microwave energy','储存微波能量','From L2 on, paired SLED cavities store part of the long klystron pulse. They act on the RF power feeding the accelerator.','从 L2 开始，成对的 SLED 储能腔先储存部分速调管长脉冲能量。它们作用于加速管的射频供电。','SLED'],
 ['Release a shorter RF pulse','释放更短的射频脉冲','Reversing the drive phase makes the stored field add to the incident field at the output. Four columns share the enhanced power.','反转驱动相位后，储能腔释放的场与输入场在输出端相加。增强后的功率分给四根加速管。','RF'],
 ['Ten stations in series','串联十个射频站','L2 has forty accelerating columns. The repeated couplers and power dividers show how each group of four is fed.','L2 有四十根加速管。重复排列的耦合器和功分器展示每四根一组的馈电方式。','L2'],
 ['Prepare the second chirp','准备第二次能量调制','L2 raises the energy and restores a useful head-to-tail energy slope for BC2.','L2 提高束流能量，同时重新建立适合 BC2 的束头至束尾能量斜率。','2.50 GeV'],
 ['A gentler second bend','第二级减小弯转角','At higher energy a 3° bend in each dipole gives the second compressor its smaller longitudinal dispersion.','能量提高后，第二级的每块弯铁转过 3°，纵向色散也比第一级更小。','BC2'],
 ['Check momentum dispersion','检查动量色散','A pickup close to the centre is sensitive to momentum errors because a small change in energy moves the orbit sideways.','中央附近的拾取器对动量误差很敏感，因为能量的小变化会使轨道发生横向位移。','BC2 · BPM'],
 ['Delay the last squeeze','保留最后一级压缩','Keeping peak current below 1 kA through the switch limits collective effects in the soft-line bends. The last compression happens on each branch.','分束前把峰值电流控制在 1 kA 以下，以减小软线弯铁中的集体效应。最后一次压缩留给两条支路各自完成。','100 fs'],
 ['Reach the switch energy','达到分束能量','Two L3A stations bring the bunch to 3 GeV. Both operating lines share this section.','两座 L3A 射频站把束团加速至 3 GeV。两条运行线共用这一段。','L3A'],
 ['Separate consecutive pulses','相邻脉冲依次分配','The gun delivers one bunch every 16.67 ms. Alternating destination gives each line a 33.33 ms interval.','电子枪每 16.67 ms 产生一个束团。相邻束团交替分配后，每条线的脉冲间隔为 33.33 ms。','60 Hz'],
 ['Choose one destination','为每束选择一条通道','A timed kick selects the soft path for this bunch. The next bunch will continue straight towards HX1.','定时快踢为当前束团选择软线。下一束将沿直线前往 HX1。','30 + 30 Hz'],
 ['Move out of the straight aperture','离开直行孔径','A vertical kick and the transfer optics separate this pulse from the straight path. The two trajectories represent successive pulses.','竖直快踢配合输运光学，使本次脉冲离开直行通道。两条轨迹代表相邻两次脉冲。','SX'],
 ['Clear the septum blade','越过隔板边缘','The raised trajectory approaches the upper aperture. The fitted orbit uses the 9 mm separation in the published switch design.','抬高后的轨迹进入上层孔径。拟合轨道采用公开分束设计中的 9 mm 分离量。','9 mm'],
 ['Turn in the field aperture','在有场通道转弯','Only the raised channel samples the horizontal bend. The lower, straight channel remains available to the next pulse.','只有抬高的通道受到水平弯转。下层直行通道留给下一束电子。','3°'],
 ['Two bends, one achromat','两块弯铁组成消色散段','Two 3° bends turn the trajectory by 6°. The intervening lenses control how momentum errors shift the orbit.','两块 3° 弯铁合计转过 6°。其间的透镜控制动量误差引起的位置偏移。','DBA 1'],
 ['Limit the transverse halo','限制横向束晕','A pair of geometric collimators samples the beam at different betatron phases to protect the downstream undulators.','一对几何准直器在不同的横向振荡相位限制束晕，保护下游波荡器。','SX · GC'],
 ['Return to a parallel line','恢复平行出射','The second pair bends back through 6°. The soft branch now runs parallel to the main line with a sideways offset.','第二对弯铁反向转过 6°。软线与主线平行前进，两者之间保持横向间隔。','DBA 2'],
 ['Set the soft-line energy','设定软线能量','The dedicated L3S station can adjust the soft-line energy. Here its four columns add a total of 150 MeV.','软线独立的 L3S 射频站可以调节电子能量。此处四根加速管合计增加 150 MeV。','L3S'],
 ['Start the soft-line compression','开始软线末级压缩','BC3S compresses this pulse after the switch bends. It can be tuned separately from the hard branch.','束团在经过分束弯铁后才进入 BC3S 压缩。它可以独立于硬线调整。','BC3S'],
 ['Compare head and tail','对照头尾路径','The lower-energy and higher-energy slices move apart transversely in the centre while their times converge.','不同能量的时间片在中央位置横向分离，到达时间却逐渐靠近。','BC3S'],
 ['Reach 27 fs on the soft line','软线压到 27 fs','At the exit the point cloud has shortened. For a 150 pC Gaussian with 27 fs rms duration the peak current is about 2.22 kA.','到达出口时点云已经变短。150 pC、均方根时宽 27 fs 的高斯束团峰值电流约为 2.22 kA。','27 fs'],
 ['Read a soft-line time slice','分辨软线时间片','For a diagnostic pulse DF2S maps arrival time to height. The analysis bend adds an energy coordinate. The user pulse avoids the screen.','诊断脉冲经过 DF2S 后，高度对应到达时间。分析弯铁再加入能量坐标。供束脉冲避开探测屏。','DF2S'],
 ['Match the soft-line optics','匹配软线光学','The last quadrupoles adjust horizontal and vertical widths and slopes so that the beam enters the periodic focusing channel.','末段四极铁调整两个方向的宽度和斜率，使束团适应波荡器区的周期聚焦。','SX · Q'],
 ['Check the entrance position','检查软线入口位置','Opposing electrodes pick up the passing charge. Their relative amplitudes reveal the orbit position without interrupting delivery.','相对电极感应经过的电荷。比较信号大小即可得到轨道位置，无需截断束流。','SX · BPM'],
 ['Enter the SX1 undulator','进入 SX1 波荡器','A 3.15 GeV bunch arrives on axis. The selected magnetic gap downstream sets the soft X-ray wavelength.','3.15 GeV 的束团沿轴线到达。下游选定的磁极间隙决定软 X 射线波长。','SX1'],
 ['The next pulse goes straight','下一束沿直线前进','Another single bunch reaches the switch 16.67 ms later. Its field setting keeps the trajectory on the lower axis.','16.67 ms 后，另一个单束团抵达开关。此时的磁场设置让它保持在下层轴线上。','HX'],
 ['Through the field-free side','从无场侧直行','Passing below the septum blade avoids the 3° bend. The beam continues along the original linac axis.','束团从隔板下方通过，避开 3° 偏转，沿原有直线继续前进。','HX'],
 ['Resume acceleration in L3B','在 L3B 继续加速','Two additional RF stations on the main axis raise the energy to 3.5 GeV and prepare the final compression.','主轴上另外两座射频站把能量提高到 3.5 GeV，为最后一次压缩作准备。','L3B'],
 ['Use the smallest bend','用较小转角压缩','BC3H uses a nominal 1.6° bend per dipole. Sharing compression among three stages reduces the required bend at high peak current.','BC3H 每块弯铁标称偏转 1.6°。把压缩分配到三级，可以减小高峰值电流阶段所需的偏转角。','BC3H'],
 ['Translate chirp into time','把能量斜率转成时差','The final stage needs only a small path-length difference because the incoming bunch is already short.','进入末级的束团已经很短，因此只需要较小的路径长度差。','−11.6 mm'],
 ['Reach 18 fs on the hard line','硬线压到 18 fs','The 150 pC hard-line example reaches about 3.32 kA at 18 fs rms. The final energy is still adjustable downstream.','示例硬线束团电荷为 150 pC，均方根时宽 18 fs，峰值电流约为 3.32 kA。下游仍可调节最终能量。','18 fs'],
 ['Verify the hard-line profile','核对硬线纵向分布','On a separate shot DF2H and BAS3H resolve time and energy. During delivery the bend is off and the screen stays clear.','单独的诊断脉冲由 DF2H 和 BAS3H 分辨时间与能量。供束时分析弯铁关闭，屏退出束流通道。','DF2H'],
 ['Accelerate after compression','压缩之后再升能','The long L4 section operates close to the RF crest. The energy gain is set for the photon energy selected at HX1.','长直段 L4 在接近射频峰值处工作。增能幅度根据 HX1 选定的光子能量设置。','L4'],
 ['Time the RF pulse','调节射频脉冲时序','Shifting a module’s RF timing changes how much of the pulse overlaps the bunch. This adjusts the available energy gain.','改变一座射频站的时序会改变射频脉冲与束团的重叠程度，因而调节实际增能。','L4 · RF'],
 ['A wake behind the head','束头留下尾场','The leading electrons excite fields in the copper cells. Following slices can lose energy to this wake, changing the correlated energy slope.','先到的电子在铜腔中激发电磁场。后续时间片可能因尾场而失能，改变沿束团的能量斜率。','L4 · W'],
 ['Select 8.23 GeV','选择 8.23 GeV','All 27 L4 stations are present. The selected 9 keV example uses 8.23 GeV electrons on this 10 GeV class machine.','可以看到全部 27 座 L4 射频站。这台 10 GeV 级装置在所选 9 keV 示例中使用 8.23 GeV 电子。','L4 · 27'],
 ['Enter a small dogleg','进入小角度偏移段','A half-degree bend near the linac end gives momentum errors a measurable horizontal signature.','直线末端的半度偏转把动量误差转换成可测量的水平位移。','0.5°'],
 ['Use dispersion as a ruler','利用色散测量动量','A pickup in a region of known dispersion measures position. Subtracting the incoming orbit contribution gives an estimate of momentum error.','用已知色散处的位置拾取器测量位移。扣除入射轨道贡献，就可以估计动量偏差。','DL · BPM'],
 ['Cancel the angle','消除出射角度','The second bend cancels the angle. Three intervening quadrupoles allow the transport to close the dispersion as well.','第二块弯铁抵消转角。其间的三块四极铁还可以让输运线在出口消除色散。','DL'],
 ['Fit a transverse envelope','拟合横向包络','Widths measured at different focusing settings constrain emittance and the optical match. The displayed envelope is illustrative.','比较不同聚焦设置下的束宽，可以推算发射度和光学匹配情况。这里显示示例包络。','EMU'],
 ['Centre the hard-line orbit','对准硬线入口','The position signal approaches the electrical centre. The reference axis continues without a kink into HX1.','位置信号趋近电中心。参考轴与 HX1 入口平滑相接。','HX · BPM'],
 ['Enter the HX1 undulator','进入 HX1 波荡器','The short high-current bunch now reaches the first magnetic period. Its energy and the undulator field together set the resonance.','高峰值电流的短束团抵达首个磁周期。电子能量和波荡器磁场共同决定共振波长。','HX1']
];
export const feedText=Object.fromEntries(allFeedStages.map((id,j)=>[id,pages[j]]));
const fmt=(v,n,u)=>(Math.abs(v)<.5*10**-n?0:v).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {i,x,E,dt,charge,I,p,bc}=s;
 const e=[l('Beam energy','束流能量'),E<1e3?fmt(E,1,'MeV'):fmt(E/1e3,3,'GeV')];
 const q=[l('Bunch charge','束团电荷'),fmt(charge,0,'pC')];
 const w=[l('RMS duration','均方根时宽'),dt>=1000?fmt(dt/1e3,2,'ps'):fmt(dt,1,'fs')];
 const current=[l('Gaussian peak','高斯峰值'),I<.1?fmt(I*1e3,1,'A'):fmt(I,2,'kA')];
 const pos=[l('Position','位置'),fmt(x,2,'m')];
 const z=[l('Lateral shift','横向偏移'),fmt(1e3*s.point[2],2,'mm')];
 if(i<4)return [[l('Drive laser','驱动激光'),'760 nm'],[l('Third harmonic','三次谐波'),'253 nm'],[l('UV photon','紫外光子'),fmt(photonEnergy(253),2,'eV')]];
 if(i===6)return [q,w,current];
 if(i<=5)return [e,q,w];
 if(i===7||i===8)return [e,pos,[l('S band','S 波段'),'2856 MHz']];
 if(i===9||i===21||i===42||i===52)return [e,q,w];
 if(i<=13)return [e,[l('Heater laser','加热激光'),'760 nm'],[l('Periods','周期数'),'10 × 50 mm']];
 if(i===14||i===15)return [e,[l('L1 phase','L1 相位'),'−11.6°'],w];
 if(i<=17)return [e,[l('Fourth harmonic','四次谐波'),'11.424 GHz'],[l('XLIN phase','线性化腔相位'),'−178°']];
 if([18,19,20,26,27,28,39,40,41,49,50,51].includes(i))return [w,current,i===19?q:['R₅₆',fmt(bc.R56,1,'mm')]];
 if(i===22||i===23)return [e,[l('RF storage','射频储能'),'SLED'],[l('Columns','加速管数'),'4']];
 if(i===30||i===31)return [[l('Gun rate','枪重复频率'),'60 Hz'],['SX1','30 Hz'],['HX1','30 Hz']];
 if([32,33,34,46,47].includes(i))return [e,[l('Vertical offset','竖直偏移'),fmt(1e3*s.offset,3,'mm')],[l('Pulse delay','脉冲延时'),s.soft?'0 ms':'16.67 ms']];
 if([35,36,37,57,58,59].includes(i))return [e,z,[l('Heading','方向角'),fmt(p.heading(x)*180/Math.PI,3,'°')]];
 if([43,44,45,60,61,62].includes(i))return [e,w,current];
 if(i>=53&&i<=56)return [e,pos,[l('L4 station','L4 射频站'),Math.max(1,p.modules.filter(m=>m.id==='L4'&&x>=m.a).length)+' / 27']];
 return [e,pos,w];
}
