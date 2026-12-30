import {rad} from './pf-time.js';
import {allFeedStages,gate} from './pf-feed.js';
const rows=[
 ['Electrons from a hot cathode','热阴极逸出电子','Both light sources use the thermionic gun. Heat releases electrons at the cathode surface.','两台光源都使用热阴极电子枪。加热使电子从阴极表面逸出。','A1'],
 ['Select a short pulse','栅极选择短脉冲','Green wires show the open gate. The teal head passes first, then the blue centre and orange tail. Longitudinal spacing is compressed near the grid.','栅极变绿时，青色束头先穿过，再是蓝色中部和橙色束尾。栅极附近的纵向间距经过压缩。','0.3 nC'],
 ['Cross the gun gap','跨过枪内电压间隙','The DC field draws the pulse towards the anode. The nominal 200 kV gap gives an electron 200 keV.','直流电场把电子引向阳极。标称 200 kV 电压让每个电子获得 200 keV 动能。','200 kV'],
 ['Imprint a speed difference','给头尾不同速度','At the first subharmonic buncher, the early teal head loses energy and the late orange tail gains energy.','第一只次谐波聚束腔让青色束头失能，橙色束尾增能。','114.24 MHz'],
 ['Watch the tail catch up','漂移中束尾追上束头','The faster tail catches the head in a drift. The interval between the first and last particles shrinks.','较快的束尾在漂移中追赶束头，首尾电子通过同一位置的时间间隔缩短。','Δt'],
 ['Repeat at five times the frequency','提高五倍频率继续聚束','The shorter pulse now fits a steeper part of a 571.2 MHz wave. The second gap increases the speed difference.','缩短的脉冲落在 571.2 MHz 波形的更陡区段，第二个间隙继续拉开头尾速度。','SHB2'],
 ['Fit into S band','压进 S 波段的相位窗','The travelling-wave prebuncher at 2856 MHz prepares the remaining slices for capture.','2856 MHz 行波预聚束器进一步调节各时间片，使它们进入合适的捕获相位。','PB'],
 ['Capture and accelerate','捕获并开始加速','The final buncher raises the energy. As speeds approach c, further energy gain changes the speed less.','主聚束器提高束流能量。随着速度接近光速，继续增能引起的速度变化变小。','2856 MHz'],
 ['Share the accelerator','两种电子枪共用直线','The side branch represents a photocathode RF source for collider electrons. The selected light-source bunch proceeds from the DC gun.','侧面支路代表为对撞机提供电子的光阴极射频枪。当前光源束团沿直流枪通道继续。','A1'],
 ['Ride the RF wave','行波加速电子','Microwave power travels through coupled copper cells. Successive field crests stay close to the bunch.','微波沿耦合的铜腔节传播。加速电场波峰与束团一起前进。','S band'],
 ['Accelerate along sector A','通过 A 区加速','The shorter leg of the J-shaped linac initially carries the electrons opposite to the final delivery direction.','电子先沿 J 形直线加速器的短边前进，此时与最终供束方向相反。','A'],
 ['Reach the turning energy','升到折返能量','Sector B brings the pulse to about 1.5 GeV before the 180° return.','B 区在 180° 折返前把脉冲加速至约 1.5 GeV。','B'],
 ['Match into the arc','进入弧区前的匹配','Large-aperture pulsed quadrupoles adjust focusing to suit the beam requested in this time slot.','大孔径脉冲四极铁根据本时隙的束流需求调节聚焦。','J · Q'],
 ['Turn through six bends','六块弯铁折返','Six bending magnets turn the beam through 180°. The two straight legs run parallel in opposite directions.','六块弯铁让束流转过 180°。折返前后的两条直线平行、方向相反。','J · 180°'],
 ['Control the energy spread in position','控制能散带来的位置差','The two test rays cross the sextupoles at different horizontal offsets. Their different local focusing helps correct chromatic effects.','两条测试轨迹在不同横向位置通过六极铁，局部聚焦差异可以修正色差。','J · S'],
 ['Exit onto the long leg','回到长直线','The bends change the direction without increasing kinetic energy. At exit the reference orbit points along sector C.','弯铁改变方向，电子动能基本不变。出口参考轨道指向 C 区。','1.5 GeV'],
 ['Accelerate beyond the turn','折返之后继续升能','RF power in sector C increases the momentum while the bunch moves towards the positron production region.','C 区射频功率继续提高束流动量。前方是正电子产生区。','C'],
 ['Approach the tungsten target','靠近钨转换靶','Different pulses have different jobs. A high-charge collider pulse can hit the tungsten target. This light-source pulse must pass beside it.','不同脉冲承担不同任务。对撞机的大电荷脉冲可以打在钨靶上，光源脉冲则要从旁边通过。','2.9 GeV'],
 ['Find the bypass hole','找到电子直通孔','The passage for electrons lies 3.5 mm from the target. Blue marks the open hole and orange outlines the tungsten.','电子直通孔与转换靶中心相隔 3.5 mm。蓝色标出通孔，橙色勾勒钨靶。','3.5 mm'],
 ['Pass without conversion','通过直通孔保留电子','The selected bunch passes through vacuum. It continues as electrons without initiating a shower in tungsten.','选中的束团通过真空孔，继续以电子形式前进，避开钨内的粒子簇射。','e⁻'],
 ['Cross the capture hardware','穿过正电子捕获装置','The tapered flux concentrator normally captures divergent positrons. The electron passage aligns with the axis of the downstream structures.','锥形磁通集中器用于捕获发散的正电子。电子直通孔与下游结构的中心轴对准。','FC'],
 ['Through the large apertures','穿过大孔径加速管','Large-aperture structures and a long solenoid surround the shared path. The selected electron bunch stays close to the axis.','大孔径加速管和长螺线管围绕共用通道，光源电子束团沿中心附近通过。','LAS'],
 ['Continue in sector 2','穿过第 2 区','The selected electron pulse continues along the main linac. Later RF phases determine its delivery energy.','所选电子脉冲沿主直线前进。后段的射频相位决定送往储存环的能量。','2'],
 ['Bypass the damping ring','直行绕过阻尼环','The side ports serve the collider positron damping ring. Electrons for the light sources stay in the straight channel.','两侧接口服务于对撞机正电子阻尼环。光源电子留在直行通道。','e⁻'],
 ['Reload the magnet settings','按脉冲更新磁场','Pulsed lenses and steering magnets can change settings every 20 ms. RF timing changes in step with the destination.','脉冲透镜和校正铁可每 20 ms 改变设置。射频时序与目的环一起切换。','20 ms'],
 ['Set the downstream profile','选择下游能量曲线','The lines use a common arc energy but need different output energies. The RF phase can supply a positive, zero or negative gain.','多种束流共用弧区能量，下游却要求不同出口能量。射频相位可以提供正、零或负增能。','3'],
 ['Decelerate for the PF ring','为 PF 环减速','The PF pulse has more energy than required. A phase change lets electrons transfer energy back to the accelerating field.','PF 脉冲的能量已超过需求。改变射频相位后，电子把能量交还给加速场。','4 · PF'],
 ['Match 2.5 GeV','匹配 2.5 GeV','The final settings give the pulse the full storage energy of the PF ring before transport.','最终设置让电子在开始输运之前就达到 PF 环的 2.5 GeV 储存能量。','2.5 GeV'],
 ['Allocate a pulse slot','分配一个注入时隙','The linac can serve four rings at up to 50 pulses per second in total. Only the two light-source destinations are illustrated here.','直线可按总计每秒 50 个脉冲的上限服务四个环。这里示意两台光源使用这些时隙。','50 Hz'],
 ['Arrive at switchyard 3','抵达第三分束区','One pulsed bend selects the light-source lines upstream of the collider transport. The receiving ring is chosen before the pulse arrives.','共用脉冲弯铁在对撞机输运线之前引出光源电子。束团抵达前便确定接收环。','SY3'],
 ['Turn the less rigid pulse','偏转磁刚度较小的束团','At 2.5 GeV the same field integral turns this bunch farther than a 6.5 GeV bunch. Blue traces the PF path.','相同积分磁场下，2.5 GeV 束团比 6.5 GeV 束团偏转得更多。蓝线表示 PF 路径。','BM58'],
 ['Pass beside the AR septa','从 AR 隔板旁通过','The stronger initial turn sends the PF pulse clear of two DC septa that steer the higher-energy path.','较大的初始转角让 PF 脉冲绕过两块负责高能轨道转向的直流隔板磁铁。','PFBT'],
 ['Approach the first crossing','靠近第一次交叉','Two reference paths approach one aperture from different angles. They belong to distinct time slots.','两个时隙的参考轨道从不同角度进入同一孔径。','BPFS'],
 ['Share a DC bend','共享一块直流弯铁','The common magnet changes both directions. Its deflection is inversely proportional to magnetic rigidity.','共用磁铁改变两条轨迹的方向，偏转角与磁刚度成反比。','BPFS'],
 ['Compensate a field change','补偿共用磁场变化','Added steering magnets on the PF line compensate the changed field needed when PF-AR runs at 5 GeV.','当 PF-AR 采用 5 GeV 运行时，需要改变共用磁场。PF 线上增设的校正铁可以补偿这种变化。','HS2–4'],
 ['Restore the optical match','恢复光学匹配','Quadrupoles downstream of the modified region control how the displaced beam enters the rest of the PF line.','改造区下游的四极铁控制偏移后的束流怎样进入后续 PF 输运线。','QPFA'],
 ['Cross in the same plane','同一平面内再次交叉','The reference paths cross for a second time. Timing keeps the bunches separate. Each now follows its own line.','两条参考轨道第二次在同一平面相交。脉冲错时通过，随后各自沿独立输运线前进。','PFBT · ARBT'],
 ['See the wall current','观察管壁电流','The bunch induces an image current on the pipe. A monitor measures this signal during transport.','束团在管壁感应出镜像电流，壁流监测器在输运中读取该信号。','WCM'],
 ['Build horizontal dispersion','建立水平色散','F4 bends off-momentum electrons by different angles. Their position shifts become visible near the slit.','F4 让不同动量的电子偏转不同角度，使狭缝附近的位置出现差异。','F4'],
 ['Clip the outer trajectories','截去动量偏差过大的轨迹','The jaws reject the outer test rays. The central electrons pass through the remaining opening.','准直块拦截两条外侧测试轨迹，中央电子从保留的开口通过。','Δp'],
 ['Rejoin the older path','接回原有输运段','BH11 and BH12 turn towards the PF hall. This section joins the part of the original transport line retained after the switchyard change.','BH11 和 BH12 把电子转向 PF 大厅，并接入分束区改造后保留的原输运段。','BH11 · 12'],
 ['Adjust the envelopes','调节两个方向的包络','The QC lenses adjust focusing between bends. Alternating gradients can restrict spreading in both projections.','QC 透镜在两组弯铁间调节聚焦。交替梯度可以限制两个方向的扩散。','QC'],
 ['Bring dispersion back to zero','让色散归零','The design restores the horizontal dispersion near the exit of BH22. Small momentum errors then cause less position shift.','设计要求在 BH22 出口附近恢复水平零色散，减小动量误差造成的位置偏移。','BH21 · 22'],
 ['Connect the levels','连接不同轨道高度','Two vertical bends change the level of the transport path and restore a horizontal tangent. The height here is schematic.','两块竖直弯铁改变输运线高度，并使出射方向恢复水平。图中高差为示意值。','BV'],
 ['Approach the injection straight','接近注入直节','The final horizontal bend pair directs the beam towards the outside of the storage orbit.','最后一对水平弯铁把束流导向储存轨道的外侧。','BH31 · 32'],
 ['Read the incoming centroid','测量入射束心','The final pickup compares opposing signal amplitudes to locate the bunch before it enters the septa.','末段拾取器通过比较相对电极的信号幅度，确定束团进入隔板前的位置。','BPM'],
 ['Reduce the approach angle','减小入射夹角','The first septum turns the incoming electrons closer to the tangent without placing the stored orbit in the main field.','第一块隔板磁铁让入射电子更接近切线方向，同时把储存轨道留在主磁场外。','S1'],
 ['Turn through five degrees','末块隔板偏转五度','The curved second septum acts inside an 8.6 mm high gap. Its thin shielding separates the two channels.','弯曲的第二块隔板磁铁在 8.6 mm 高的间隙内作用，薄屏蔽层把两条通道隔开。','S2'],
 ['Leave a 9.85 mm separation','两个束心相距 9.85 mm','The incoming centroid is 22.35 mm outside the nominal orbit. The stored beam is bumped out by 12.5 mm.','入射束心在名义轨道外侧 22.35 mm 处。储存束已向外偏移 12.5 mm。','PF'],
 ['Keep accelerating for PF-AR','为 PF-AR 继续升能','The PF-AR pulse gains energy through the downstream modules. Its phase programme differs from that for the PF pulse.','PF-AR 脉冲继续从下游模块获得能量，射频相位设置与 PF 脉冲不同。','4 · AR'],
 ['Reach full energy before injection','注入前达到全能量','This cycle ends at 6.5 GeV. For a 5 GeV run the linac supplies 5 GeV directly. Neither example needs an energy ramp in the ring.','当前周期达到 6.5 GeV。采用 5 GeV 工况时，直线直接提供 5 GeV 电子。两种工况都无需在环内升能。','6.5 GeV'],
 ['Turn the more rigid pulse','偏转磁刚度较大的束团','The 6.5 GeV pulse bends less in the common pulsed field. Its teal trace approaches the two dedicated septa.','6.5 GeV 脉冲在共用脉冲磁场中偏转较少。青色轨迹靠近两块专用隔板磁铁。','BM58'],
 ['Steer with two DC septa','两块直流隔板导向','BPAPS1 and BPAPS2 turn the higher-energy trajectory back towards the shared DC bending magnet.','BPAPS1 和 BPAPS2 让较高能量的轨迹重新靠近共用直流弯铁。','BPAPS'],
 ['How the 5 GeV mode works','5 GeV 模式怎样供束','At 5 GeV a change in pulse timing reduces the effective kick. The two lines use separate orbit corrections around their common DC bend.','5 GeV 工况下，改变脉冲延迟可以减小有效偏转。两条线在共用直流弯铁附近分别校正轨道。','5 GeV'],
 ['Aim towards the new tunnel','转向专用隧道','BPAA1 and BPAA2 steer the direct PF-AR trajectory. Their settings also help recover the orbit for 5 GeV operation.','BPAA1 和 BPAA2 引导 PF-AR 直达输运线。在 5 GeV 工况下也可用它们恢复轨道。','BPAA'],
 ['A dedicated 320 m transfer','独立的 320 米输运线','The dedicated link completed in 2017 permits injection at the storage energy. Its central tunnel is about 200 m long.','2017 年建成的专用输运线支持全能量注入。其中的中央隧道长约 200 m。','ARBT'],
 ['Lift by sixty millimetres','轨道抬升六十毫米','The first vertical pair lifts the trajectory gradually and restores a nearly level tangent above the incoming axis.','第一对竖直弯铁让轨道逐渐升高，并在入射轴线上方恢复接近水平的方向。','+60 mm'],
 ['Clear the utility conduit','穿过公用管线区','The central plateau keeps the vacuum chamber clear of an existing underground service rack.','中央平台使真空管道避开原有地下管线支架。','ARBT'],
 ['Set the ring level','降至储存环高度','The downstream pair lowers the beam by 88 mm. The final axis is 28 mm below the linac reference height.','下游一对弯铁使束流降低 88 mm。最终轴线比直线参考高度低 28 mm。','−28 mm'],
 ['Turn into the matching area','转入匹配区','A group of horizontal bends points the beam towards the new injection area on the southwest side of PF-AR.','一组水平弯铁把束流导向 PF-AR 西南侧的新注入区。','BA'],
 ['Cross above the collider transport','从对撞机输运线上方跨过','Three suspended four-metre ducts carry the electron path 0.6 m above the collider transport. No magnets occupy this span.','三根四米长的悬吊束管从对撞机输运线上方 0.6 m 处跨过。这段空间中不装磁铁。','3 × 4 m'],
 ['Prepare the final turn','准备末段弯转','The matching region adjusts position and angle in the confined space beside the storage ring.','紧凑的匹配区位于储存环旁，用于调整入射位置和角度。','ARBT'],
 ['Follow the compact arc','沿紧凑弧段前进','Ten closely spaced bends and the matching quadrupoles bring the beam close to the injection straight.','十块紧密排列的弯铁配合匹配四极铁，把束流送到注入直节附近。','MA'],
 ['Check the incoming position','确认入射位置','A differential pickup checks the incoming centroid before the narrow channels of the pulsed septa.','差分拾取器在束团进入脉冲隔板的狭窄通道前检查束心位置。','BPM'],
 ['First three-degree turn','第一级偏转三度','The first 1.5 m pulsed septum turns the high-energy bunch through 3° towards the injection tangent.','第一块长 1.5 m 的脉冲隔板磁铁使高能束团朝注入切线转过 3°。','SI'],
 ['Second three-degree turn','第二级再偏转三度','The second magnet adds another 3°. The extended copper and steel blade limits leakage towards the stored beam.','第二块磁铁再偏转 3°。延长的铜和硅钢屏蔽板限制储存束一侧的漏场。','SII'],
 ['Meet the shifted orbit','靠近已偏移的储存束','The incoming bunch emerges just outside the displaced stored orbit. The next sequence follows its capture into single-bunch operation.','注入束团从已经偏移的储存轨道外侧出射。下一段跟踪它如何被捕获，补入单束团。','PF-AR']
];
export const feedText=Object.fromEntries(allFeedStages.map((id,i)=>[id,rows[i]]));
const fmt=(v,n,u)=>(Math.abs(v)<.5*10**-n?0:v).toFixed(n)+(u?' '+u:'');
export function feedReading(id,s,l){
 const {i,R,ar,span,E,elapsed,x,point,t}=s;
 const e=[l('Kinetic energy','动能'),E<1?fmt(E*1000,1,'keV'):E<1000?fmt(E,1,'MeV'):fmt(E/1e3,3,'GeV')];
 const q=[l('Selected charge','选取电荷'),'0.30 nC'],p=[l('Station','里程'),fmt(x,2,'m')],a=[l('Heading','方向角'),fmt(s.theta/rad,2,'°')];
 const v=[l('Speed','速度'),fmt(s.beta,5,'c')],g=[l('Target ring','接收环'),R.name],y=[l('Level','轨道高度'),fmt(point[1]*1e3,1,'mm')];
 const pos=[l('Outer offset','向外偏移'),fmt(s.offset*(ar?-1:1)*1e3,2,'mm')];
 if(i===0)return [[l('Source','电子源'),'A1 · DC'],[l('Emission','发射比例'),fmt(100*t,1,'%')],q];
 if(i===1)return [[l('Time','时间'),fmt(elapsed,1,'ps')],[l('Gate','栅极透过率'),fmt(gate(elapsed)*100,0,'%')],q];
 if(i===2)return [e,v,q];
 if(i<=7)return [[l('Span','首尾时宽'),fmt(span,1,'ps')],[l('Drive','驱动频率'),i<5?'114.24 MHz':i<6?'571.2 MHz':'2856 MHz'],e];
 if(i>=12&&i<=15)return [e,[l('Bends','弯铁数量'),'6'],a];
 if(i===18||i===19)return [e,[l('Target offset','靶孔间距'),'3.5 mm'],q];
 if(i===28||i===29)return [g,[l('Linac limit','直线频率上限'),'50 Hz'],[l('Time slot','时隙'),'20 ms']];
 if(i<28)return [e,p,g];
 if(i<=33)return [e,a,[l('Rigidity','磁刚度'),fmt(R.energy/.299792458,2,'T·m')]];
 if(i===34)return [g,[l('PF energy','PF 能量'),'2.5 GeV'],[l('AR modes','AR 模式'),'5 / 6.5 GeV']];
 if(ar&&i>=38&&i<=40||!ar&&i===43)return [p,y,e];
 if(ar&&i===42)return [p,[l('Separation','竖直间隔'),'0.60 m'],e];
 if(i>=46)return [e,pos,i===48?[l('Exit angle','出口角度'),fmt(Math.abs(R.angle)*1e3,2,'mrad')]:a];
 return [e,p,a];
}
