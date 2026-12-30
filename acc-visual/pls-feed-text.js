import {PLS,feedStages,timeGate,kick,scan,compression,dispersion,feedback,response} from './pls-feed.js';
import {modules,columns,slits,layout} from './pls-feed-orbit.js';
import {rad,clamp} from './pls-time.js';
const rows=[
 ['Release electrons from a hot cathode','热阴极释放电子','The PLS-II injector starts with a thermionic triode. Heat lets electrons escape the emitting surface of the cathode.','PLS-II 使用热阴极三极电子枪。阴极受热后，电子获得足够能量，从发射面逸出。','Y-845'],
 ['Open a short time window','打开短暂的发射窗口','A voltage pulse changes the field at the grid. A short gate reduces the number of neighbouring S-band periods that receive electrons.','栅极电压脉冲改变阴极前方的电场。缩短放行时间，可以减少电子占据相邻 S 波段周期的机会。','250 ps'],
 ['Leave the gun at 80 keV','通过 80 kV 直流间隙','Electrons gain kinetic energy as they cross the gap. At the anode their speed is close to half the speed of light.','电子穿过直流电压间隙，动能升至 80 keV。到达阳极时，速度接近光速的一半。','80 kV'],
 ['Confine the expanding pulse','约束刚出枪的电子','The solenoid rotates transverse trajectories and brings the expanding pulse back toward the axis. Two rays show the convergence.','螺线管使横向轨迹发生旋转，让出枪后向外扩展的电子重新靠拢。两条示例轨迹显示会聚过程。','B∥'],
 ['Measure the gun current','测量出枪电流','The pulse threads a fast current transformer. The area under its calibrated signal gives the charge that passed the pickup.','电子脉冲穿过快速电流互感器。对标定后的电流信号积分，可以得到穿过探头的电荷量。','FCT 1'],
 ['Write a speed pattern','把到达时间变成速度差','The 2856 MHz standing wave slows early electrons and accelerates late ones at the chosen phase. Teal marks the head and orange the tail.','在所选相位，2856 MHz 驻波让先到的电子减速、后到的电子加速。青色代表束头，橙色代表束尾。','PB'],
 ['Let the tail catch up','漂移时束尾追上束头','Electrons now coast at different speeds. The later electrons need less flight time and the spread in arrival times narrows.','在漂移段中，较晚出发的电子速度较高，飞行用时较短。头尾到达时间逐渐靠拢。','Δt'],
 ['Capture in four cells','四个行波腔格捕获电子','The cell spacing increases along the travelling-wave buncher. The wave keeps pace while electrons accelerate and move closer in phase.','行波聚束器的腔格间距逐步增大。电子一边加速，一边向有利的射频相位聚集。','4 × TW'],
 ['Check the compressed signal','在聚束后再测一次','The second transformer sees a shorter pulse. Comparing integrated areas separates a gain in peak current from a gain in transmitted charge.','第二只互感器看到更短的脉冲。比较两条曲线的面积，可以区分峰值电流升高与通过电荷量增加。','FCT 2'],
 ['Enter the first column','进入第一根加速管','The input coupler feeds the first S-band structure. The bunch now rides a forward travelling electric field.','输入耦合器把射频功率送入第一根 S 波段结构。电子束团开始跟随向前传播的加速电场。','A1'],
 ['Cross the copper irises','穿过铜盘中心孔','A regular column has 84 cells between its input and output couplers. The field phase advances by about 120° per cell.','标准加速管在输入和输出耦合器之间有 84 个腔格。相邻腔格之间的场相位相差约 120°。','2π / 3'],
 ['Reach the first 100 MeV','前两根管升至约 100 MeV','Two accelerating columns complete the pre-injector. Beyond this point extra energy changes momentum much more than speed.','两根加速管完成预注入段。到这里，后续输入的能量主要用来增加动量，速度的变化已经很小。','100 MeV'],
 ['Scan a quadrupole','扫描四极铁强度','A quadrupole focuses one projection and defocuses the other. Scanning its strength moves the waist past a fixed observation plane.','四极铁在一个方向聚焦、另一个方向散焦。扫描磁铁强度，束腰会移过固定的观测平面。','Q'],
 ['Find the minimum beam size','寻找束斑最小的位置','At a fixed monitor the squared beam size traces a parabola. A fit to many shots can recover the incoming second moments.','在固定观测平面上，束斑尺寸的平方随透镜强度画出抛物线。拟合多次测量可以反推入射束的二阶矩。','σ²'],
 ['Follow the RF power source','追踪微波功率的来源','The camera follows a separate power path. Inside the klystron a bunched drive beam gives energy to a microwave field. The injector beam stays in its pipe.','镜头移到单独的供能支路。速调管内的驱动电子束聚束后把能量交给微波场。注入电子仍在自己的束管中。','MK02A'],
 ['Charge a pair of cavities','给双储能腔充能','A hybrid divides a long microwave pulse between the two SLED cavities. Their stored fields build up over several microseconds.','混合耦合器把较长的微波脉冲分送到两只 SLED 储能腔。腔内电磁场在数微秒内逐步建立。','SLED'],
 ['Reverse the drive phase','把驱动相位翻转 180°','A 180° phase step reverses the prompt wave. The cavity fields keep their phase briefly, so the outgoing amplitudes add and form a short high-power peak.','驱动相位翻转 180°，直接反射波随即反向，而腔场暂时保持原有相位。两部分在输出端相加，形成短暂的高功率峰。','180°'],
 ['Bring both cavities into tune','让两只腔对准同一频率','A frequency mismatch weakens the combined output. Moving the tuners brings both resonance peaks toward the same drive frequency.','两腔失谐会削弱合成输出。调谐器改变谐振频率，让两个峰靠近同一驱动频率。','Δf'],
 ['Send the peak to the beam','把功率峰送到加速管','The compressed microwave pulse travels through a waveguide to the input coupler. Its timing places the accelerating field at the bunch.','压缩后的微波脉冲沿波导送到输入耦合器。通过调整时序，束团到达时腔内已有合适的加速场。','A3'],
 ['Two stations for four columns','两站分担四根加速管','MK02A and MK02B each feed two columns. The first station, MK01, also supplies the bunching hardware and has no SLED in this layout.','MK02A、MK02B 各向两根管供能。最前面的 MK01 还向聚束装置供能，在这套接线中不使用 SLED。','02A · B'],
 ['Divide the microwave power','把微波分到四根加速管','From MK03 through MK08 each station drives four columns. Follow the distribution guide to the four input couplers.','从 MK03 到 MK08，每台射频站带四根加速管。沿分配波导可以找到四个不同的输入耦合器。','MK03'],
 ['Refocus between modules','在相邻的射频站之间聚焦','The lens between groups controls the transverse beam envelope. Two projections respond in opposite directions as the gradient changes.','组间的四极透镜控制横向束流包络。改变梯度，可以看到两个投影朝相反方向变化。','Q'],
 ['Build up beam momentum','逐站积累动量','The first thirty columns include the pre-injector, two split stations and six four-column stations. Watch the energy rise along the line.','前 30 根管依次经过预注入站、两台分拆后的站和六台四管站。能量随行进距离逐步上升。','A30'],
 ['Switch to two columns per station','下游每站供两根管','From MK09A to MK12B the same length of accelerating hardware is fed by more stations. At fixed source power, fewer branches receive more power each.','从 MK09A 到 MK12B，同一长度的加速结构由更多射频站供能。单站功率不变时，分支减少，每路分得更多。','09A · B'],
 ['Keep an energy reserve','保留升能余量','Tuning all sixteen SLED units helps reach the target energy with margin. The example follows a 3 GeV user pulse.','对 16 套 SLED 逐一调谐，有助于在达到目标能量时保留余量。这里跟随一个 3 GeV 的用户运行脉冲。','16 SLED'],
 ['Use the final RF station','用最后一站微调能量','The phase of the last klystron changes the final energy. A downstream position measurement supplies an error signal for later pulses.','最后一台速调管的相位会影响出口能量。下游位置监测器提供误差信号，用来修正之后的脉冲。','MK12B'],
 ['Leave at full energy','以全能量离开直线','The linac has already reached the storage energy. The transfer magnets steer and focus the pulse on its way to the ring.','直线出口已经达到储存环所需的 3 GeV。接下来的输运磁铁负责导向和聚焦。','3 GeV'],
 ['Count a top-up pulse','测量一次补注电荷','An integrating current transformer measures the passing charge. This example uses a 20 pC pulse, with the 10 Hz injector clock available during injection.','积分电流互感器测量通过的电荷。示例选用 20 pC 的补注脉冲，注入期间的直线触发频率可取 10 Hz。','ICT 1'],
 ['Turn into the transport line','从直行通道转入输运线','HB1 directs the pulse toward the ring. Particles with more momentum bend less and begin to separate from those with less momentum.','第一块水平弯铁 HB1 把脉冲转向储存环。动量较高的电子弯得较少，与低动量电子开始分开。','HB1'],
 ['Read momentum as position','用位置读取动量差','Opposing stripline signals at T02 reveal the horizontal centroid. In this dispersive region a momentum error shifts that centroid.','T02 条带探头两侧的信号差给出水平束心位置。在这个有色散的区域，动量误差会引起束心偏移。','T02'],
 ['Correct the next pulse','把误差反馈给后续脉冲','The T02 signal feeds back to MK12B. Each correction acts on a later pulse. The dots illustrate the residual error after successive shots.','T02 的误差信号反馈给 MK12B。每次修正作用于后续脉冲，图点表示连续多次注入后的剩余误差。','ΔE'],
 ['Image optical transition radiation','观察光学渡越辐射','A test pulse crosses a retractable aluminised polymer film. A camera records optical transition radiation and measures the horizontal width in this dispersive region.','诊断束穿过可撤出的镀铝聚合物薄膜时产生光学渡越辐射。相机记录光斑，得到色散区内的水平束宽。','BTOTR1'],
 ['Separate size from energy spread','分辨束斑与能散的贡献','The measured width includes the betatron size and the effect of momentum spread. Focusing reduces the first contribution near the energy slit.','实测宽度包含横向振荡和动量分散两部分贡献。让横向束斑在能量狭缝附近变小，能提高对动量偏差的分辨能力。','QD03'],
 ['Cut the momentum tails','切去动量分布的尾部','Horizontal jaws intercept the outer trajectories. The central band passes. The illustrative acceptance is about ±0.165% in momentum.','水平狭缝挡住外侧轨迹，中间部分通过。示例接受的相对动量偏差约为 ±0.165%。','δ'],
 ['Pass an open fast shutter','通过开启的快阀','The fast shutter sits between the energy selection and HB2. It stays open during this pulse, leaving the vacuum path clear.','快阀位于能量选择区与 HB2 之间。束流通过时阀门开启，真空通道保持畅通。','BTL'],
 ['Cancel horizontal dispersion','消除水平色散','The matching optics and HB2 bring different momenta back to nearly the same transverse position and direction.','匹配透镜与第二块弯铁 HB2 配合，使不同动量的电子重新靠近相同的横向位置和方向。','HB2'],
 ['Limit the outer halo','限制外围束晕','A long collimator defines the aperture. Orbit correctors on this stretch keep the central pulse clear of its walls.','长准直器限定通道孔径。附近的轨道校正铁使中心束流避开孔壁。','900 mm'],
 ['Set the first vertical aperture','第一道狭缝限定高度','The first vertical slit removes large displacements. Particles close to the axis can still pass with a steep angle.','第一道竖直狭缝截去高度偏差大的电子。贴近轴线但斜率较大的电子仍能通过。','V1'],
 ['Turn slope into height','把角度变成高度','A quarter turn in normalised vertical phase space exchanges the roles of position and angle. The orange rays spread vertically on approach to the second slit.','在归一化竖直相空间内推进四分之一圈，位置和角度的作用互换。橙色轨迹接近第二道狭缝时沿竖直方向展开。','π / 2'],
 ['Reject large initial angles','第二道狭缝筛去大角度','The second vertical aperture now rejects the steep trajectories that passed the first. The transmitted beam occupies a smaller region of phase space.','第二道竖直狭缝挡住先前通过的大角度轨迹。余下电子在相空间中占据的区域更小。','V2'],
 ['Start the climb underground','从地下开始爬升','The linac reference line is about six metres below the ring. VB1 rotates the momentum upward while the beam energy remains constant.','直线参考轨道比储存环低约 6 m。VB1 把动量方向转向上方，电子能量保持不变。','VB1'],
 ['Control vertical dispersion','控制竖直方向的色散','Momentum errors now appear in height. Quadrupoles between vertical bends help bring the off-momentum trajectories together.','弯转改到竖直平面后，动量差会表现为高度差。弯铁之间的四极铁帮助不同动量的轨迹重新靠拢。','ηᵧ'],
 ['Level the first slope','结束第一段斜坡','The second vertical bend makes the trajectory horizontal again. The height gained remains after the vertical angle returns to zero.','第二块竖直弯铁让轨迹回到水平。倾角归零，已经获得的高度仍然保留。','VB2'],
 ['Set the approach angle','设定最后一段入射仰角','VB3 sends the beam upward again. The final incline lines up with the entrance to the Lambertson field channel.','第三块竖直弯铁让电子重新向上斜行，末段斜坡对准 Lambertson 隔板磁铁的有场入口。','VB3'],
 ['Approach from below','从储存环下方接近','The beam follows a straight incline between lenses. Height keeps changing even though the direction is nearly constant.','电子沿四极透镜之间的直斜线向上前进。方向几乎不变，高度却持续增加。','Δy'],
 ['Match the injection plane','匹配注入平面','Viewed from above the incoming beam is parallel to the ring tangent. Seen from the side it still approaches at 8.234°.','俯视时，入射束已经与储存环切线平行。从侧面看，它仍以 8.234° 的仰角接近。','8.234°'],
 ['Enter the field side','进入隔板有场一侧','A thin wall separates the approaching beam from the horizontal storage channel. Only the incoming pulse needs the strong bending field.','一层薄壁把入射通道与水平储存通道分开。强偏转磁场集中在入射束一侧。','DC'],
 ['Turn the rising beam level','把斜行束转为水平','Inside the Lambertson magnet a horizontal field bends the incoming electrons downward through 8.234°. The stored beam runs alongside in a shielded channel.','Lambertson 磁铁内的水平磁场使斜向上的电子向下转过 8.234°。旁边的储存束在屏蔽通道中通过。','−8.234°'],
 ['Arrive parallel to the bump','与凸轨平行出射','The incoming centre is 29 mm inside the reference orbit. With an example 15.5 mm horizontal bump, the two centres are still 13.5 mm apart at the exit.','入射束心位于参考轨道内侧 29 mm。若水平凸轨内移 15.5 mm，两个束心在出口仍然相距 13.5 mm。','13.5 mm']
];
export const feedText=Object.fromEntries(feedStages.map((id,i)=>[id,rows[i]]));
const fmt=(x,n=2,u='')=>(Math.abs(x)<.5*10**-n?0:x).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {i,x,E,elapsed,span,t,f,rf,rfTime,k,shot,err}=s;
 const e=[l('Kinetic energy','动能'),E<1?fmt(E*1000,1,'keV'):E<1000?fmt(E,1,'MeV'):fmt(E*.001,3,'GeV')];
 const p=[l('Station','里程'),fmt(x,2,'m')],d=[l('Pulse span','首尾时宽'),fmt(span,1,'ps')],h=[l('RF frequency','射频频率'),'2856 MHz'];
 const y=[l('Height','轨道高度'),fmt(s.point[1]*1000,1,'mm')],v=[l('Inclination','仰角'),fmt(s.tilt/rad,3,'°')];
 if(i===0)return [[l('Cathode','阴极'),'Y-845'],[l('Emission','发射比例'),fmt(100*t,1,'%')],[l('Gun','枪压'),'80 kV']];
 if(i===1||i===4)return [[l('Time','时间'),fmt(elapsed,1,'ps')],[l('Gate FWHM','栅脉冲半高全宽'),'250 ps'],[l('Relative signal','相对信号'),fmt(100*timeGate(elapsed),1,'%')]];
 if(i===2||i===3)return [e,[l('Speed','速度'),fmt(s.beta,4,'c')],p];
 if(i<=9)return [d,h,e];
 if(i===10)return [[l('Cells','腔格数'),'84'],[l('Phase step','相位推进'),'120°'],h];
 if(i===12||i===13||i===21)return [[l('Lens strength','透镜强度'),fmt(k,2,'m⁻¹')],[l('RMS size','均方根尺寸'),fmt(Math.sqrt(scan(k)),3,'mm')],p];
 if(i===14)return [[l('Source','射频源'),'MK02A'],h,[l('Pulse length','脉冲时宽'),'4.0 µs']];
 if(i===15||i===16)return [[l('RF time','射频时间'),fmt(rfTime,3,'µs')],[l('Cavity field','储能场'),fmt(rf.stored)],[l('Output field','输出场'),fmt(rf.output)]];
 if(i===17)return [[l('Detuning','偏谐量'),fmt(1.13*(1-t),3)],[l('Response','相对响应'),fmt(100*response(0,1.13*(1-t)),1,'%')],h];
 if(i===18)return [[l('Coupler','输入耦合器'),'A3'],h,[l('Compressed interval','压缩段时宽'),'0.9 µs']];
 if(i===27)return [[l('Charge example','电荷示例'),'20 pC'],[l('Electrons','电子数'),'1.25 × 10⁸'],[l('Shot interval','触发间隔'),'100 ms']];
 if(i===30)return [[l('Correction','修正次数'),String(Math.floor(shot))],[l('Error','能量误差'),fmt(feedback(Math.floor(shot)),3,'%')],[l('Actuator','修正站'),'MK12B']];
 if(i===33)return [[l('Half gap','半开口'),'1.782 mm'],[l('Momentum band','动量范围'),'±0.165%'],p];
 if(i>=28&&i<=35)return [[l('Dispersion','水平色散'),fmt(dispersion(x),3,'m')],p,e];
 if(i>=37&&i<=39)return [[l('Phase advance','相位推进'),fmt(90*clamp((x-slits[1])/(slits[2]-slits[1])),1,'°')],[l('Half gap','半开口'),'1.75 mm'],p];
 if(i===48)return [[l('Incoming','入射束内移'),'29.0 mm'],[l('Bump','凸轨内移'),'15.5 mm'],[l('Separation','束心间距'),'13.5 mm']];
 if(i>=40)return [y,v,e];
 if(i>=19&&i<=25||i===11)return [e,p,[l('Columns passed','已通过加速管'),String(columns.filter(c=>c.b<=x+.00001).length)+' / 46']];
 return [e,p,[l('Speed','速度'),fmt(s.beta,7,'c')]];
}
