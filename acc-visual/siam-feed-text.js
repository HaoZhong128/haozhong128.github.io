import {feedStages,SPS,knee,finish,loss,fieldAt,response,gate} from './siam-feed.js';
import {rad} from './siam-time.js';
const rows=[
 ['Heat the Y646B cathode','加热 Y646B 阴极','A filament heats the emitting surface. The amber disk marks the hot region. Blue dots represent electrons escaping into vacuum.','灯丝加热发射面。橙色圆面表示热区，蓝点表示从表面逸入真空的电子。','Y646B'],
 ['Open the control grid','栅极划出发射窗口','The grid suppresses emission into the gun gap between pulses. A voltage pulse opens a window about 3 µs wide.','栅极在脉冲间隙抑制电子进入加速间隙。电压脉冲打开约 3 µs 的发射窗口。','3 µs'],
 ['Cross the anode aperture','穿过阳极孔','Replay a 206 ps slice from inside the open gate. Green electrons lead and orange ones follow. Crossing 100 kV raises their speed to about 0.55 c.','回放开门期间的 206 ps 片段。绿色电子在前，橙色在后。经过 100 kV 间隙，电子加速到约 0.55 倍光速。','100 kV'],
 ['PB1 writes a time pattern','PB1 写入速度差','The first single-gap cavity runs at 2856 MHz. Early electrons lose a little energy while late electrons gain some. Follow the green front and amber rear.','第一只单间隙腔工作在 2856 MHz。早到的绿色前沿略微减速，晚到的橙色后沿加速。','PB1'],
 ['Sense the wall current','读取管壁电流','CM1 samples image current in the wall. A June 2025 measurement integrated to 459.09 nC in magnitude at this station.','CM1 读取管壁上的镜像电流。2025 年 6 月一次测量中，这里的脉冲电荷绝对值为 459.09 nC。','WCM'],
 ['PB2 adds a second kick','PB2 再次调制速度','The faster trailing electrons have gained ground. PB2 reinforces this velocity ordering before the next drift.','更快的后沿已经向前靠近。第二只预聚束腔继续扩大前后沿的速度差。','PB2'],
 ['Let the tail catch up','在漂移段缩短束团','Watch the colored edges move closer during a drift. Each RF period gathers a small part of the much longer gun pulse.','漂移中两种颜色逐渐靠拢。每个射频周期从长得多的枪脉冲中聚起一小段电子。','Δt'],
 ['Couple adjacent cells','旁耦合驻波结构','Small cavities mounted off the beam axis couple adjacent accelerating cells in the 8½-cell main buncher. The electrons remain on axis.','主聚束器由 8 个整腔和半腔组成。轴线旁的小腔耦合相邻加速腔，电子沿轴线穿过。','SW'],
 ['Capture a short bunch','捕获短束团','Alternating gap fields keep selected electrons together while they accelerate. At the nominal 8 MeV exit the speed is already close to c.','相邻间隙的交变场一边加速一边保持电子聚集。到达标称 8 MeV 出口时，电子速度已接近光速。','8 MeV'],
 ['Focus in both planes','磁透镜双向聚焦','The magnetic lens rotates the transverse motion. Two opposite rays show how the beam envelope narrows.','磁透镜使横向运动旋转。两条相对的示例轨迹显示束流包络如何收窄。','ML'],
 ['Compare charge after capture','对比聚束后的电荷','CM2 measures the surviving macropulse after the main buncher. Its integrated charge was 246.40 nC in the June 2025 data.','CM2 在主聚束器后测量宏脉冲。2025 年 6 月的积分电荷为 246.40 nC。','CM2'],
 ['Intercept a diagnostic shot','截获诊断脉冲','A scintillating screen enters at 45°. A mirror redirects the light to a camera away from the beam plane. This diagnostic pulse ends here.','闪烁屏以 45° 插入。反射镜把光送给远离束流平面的相机。这次诊断脉冲在此结束。','SCM1'],
 ['Withdraw the screen','撤出诊断屏','The next electron pulse passes through only after the screen retracts. The first accelerating tube is now clear.','屏幕完全撤回后，下一次电子脉冲通过这里，进入第一根加速管。','ACCT1'],
 ['Follow the S-band wave','跟随 S 波段行波','A phase advance of 120° per cell makes the accelerating crest travel along the structure. The colored field alternates as the wave advances.','每腔推进 120° 相位，使加速波峰沿结构前进。颜色随局部场方向交替。','2π/3'],
 ['Through the first 60 cells','通过前 60 个加速腔','Disk irises shape the field in a 2.3 m tube. The nominal energy reaches 24 MeV while speed changes only slightly.','盘片小孔塑造 2.3 m 加速管中的电场。出口标称能量升至 24 MeV，速度变化已经很小。','24 MeV'],
 ['Between the two tubes','两根加速管之间','A quadrupole focuses one transverse plane and defocuses the other. Alternating gradients limit the beam size entering the second tube.','一只四极磁铁在一个平面聚焦、另一个平面散焦。交替梯度限制进入第二根加速管的束斑尺寸。','Q × 3'],
 ['Reach the nominal 40 MeV','升至标称 40 MeV','The two traveling-wave sections share a 20 MW klystron. The second section takes the beam from 24 to 40 MeV in this design example.','两段行波加速管共用 20 MW 速调管。示例按设计值从 24 MeV 加速到 40 MeV。','ACCT2'],
 ['Read the exit transformer','读取出口电流互感器','An AC current transformer replaced the third wall-current monitor in 2022. The June 2025 pulse carried 203.56 nC at CM3.','2022 年，CM3 换为交流电流互感器。2025 年 6 月，这里测得脉冲电荷 203.56 nC。','CM3'],
 ['Leave the analyzer off','关闭分析支路','With the 90° analyzing magnet off, the pulse continues straight into the low-energy transport line. The gray branch leads to an inactive Faraday cup.','90° 分析磁铁关闭，电子直行进入低能输运线。灰色支路通向停用的法拉第杯。','BM'],
 ['Center the beam in the LBT','在低能线上对中','Horizontal and vertical correctors steer the centroid through the quadrupoles. The profile monitors stay withdrawn during transfer.','水平和竖直校正磁铁引导束心穿过四极磁铁。正常输运期间，束斑监测屏保持撤回。','LBT'],
 ['Turn through 50.5°','转过 50.5°','L-BM1 bends the nominal 40 MeV beam on a 0.5 m radius. At fixed field the larger-momentum particles follow the wider arc.','L-BM1 使标称 40 MeV 电子沿半径 0.5 m 的圆弧转向。磁场一定时，动量较大的电子弯得较少。','L-BM1'],
 ['Resolve momentum at L-SCM2','在 L-SCM2 分辨动量','Dispersion maps momentum errors into transverse offsets. A separate screen shot here can reveal the energy profile. The screen stays out for this delivery pulse.','色散把动量差映射为横向位置差。可另用诊断脉冲和此处的屏观察能谱。本次输运保持屏幕撤出。','L-SCM2'],
 ['Limit the accepted band','狭缝限制动量范围','At a dispersive location the two jaws intercept off-momentum rays that lie beyond the opening. Red marks show where those paths end.','在有色散的位置，两侧狭缝挡住偏离开口的电子。红点表示这些轨迹的终点。','L-SLIT1'],
 ['Complete the 101° turn','完成 101° 转向','The second identical dipole bends in the same sense. Quadrupoles between and around the two dipoles help reduce the remaining position spread.','第二只相同的弯铁继续同向偏转。两弯之间及外侧的四极磁铁协助减小剩余的位置分散。','L-BM2'],
 ['Match the entrance envelope','匹配增强器入口包络','The last quadrupoles shape the beam for the acceptance of the booster. Horizontal and vertical widths evolve differently.','末段四极磁铁调整束流以匹配增强器接收范围。水平和竖直尺寸的变化不同。','L-Q'],
 ['Close the charge balance','核算输运电荷','The June 2025 L-CT reading was 117.73 nC. This gives about 57.8% transmission from CM3 and 25.6% from CM1.','2025 年 6 月 L-CT 测得 117.73 nC。从 CM3 到这里的传输效率约为 57.8%，从 CM1 算起约为 25.6%。','L-CT'],
 ['Enter the booster septum','穿过增强器注入隔板','The incoming trajectory bends alongside the circulating path. The thin copper partition separates the magnetic channel from the field-free side.','入射电子在有场通道中弯转，逐渐与循环轨道并行。铜色薄隔板将它和无场一侧分开。','IN'],
 ['Create a local bump','建立局部凸轨','Four pulsed bump magnets move the orbit toward the injection channel. Green shows the temporary orbit near the septum.','四只脉冲凸轨磁铁将轨道推向注入通道。绿色表示隔板附近的临时轨道。','Bump'],
 ['Return to the reference orbit','回到参考轨道','The pulsed distortion subsides. The new beam stays within the aperture and continues around the underground synchrotron.','脉冲引起的局部偏移逐渐消退。新束流留在孔径内，继续沿地下同步加速器运行。','SYN'],
 ['Read one FODO period','观察一个 FODO 周期','Each of six periods places a defocusing lens between two 30° bends. Focusing lenses sit near the straight sections. Colored outlines show both planes.','全环分为六个周期。每周期两个 30° 弯铁之间有散焦四极磁铁，聚焦磁铁靠近直线节。两色轮廓表示两个平面。','FODO'],
 ['Close the 43.19 m orbit','闭合 43.19 m 轨道','Twelve 30° dipoles bring the pulse back to the same azimuth. The model follows one representative packet through a complete acceleration cycle.','十二块 30° 弯铁使电子回到原先的方位。模型跟随一份代表性电荷，展示一个加速周期。','12 × 30°'],
 ['Measure circulating current','测量循环电流','The DC current transformer senses the average current around the ring. A given stored charge crosses the same pickup once every turn.','直流互感器测量环内平均电流。同一份储存电荷每圈都通过一次互感器。','DCCT'],
 ['Count seventeen RF slots','数清十七个射频槽','The yellow marker follows one packet from the RF cavity back to the same gap. Each grey circle marks one period of the 118 MHz clock. There are 17 periods in a turn.','金圈跟随一束电子，从腔隙出发再回到原处。每个灰圈代表一个 118 MHz 射频周期，一圈共 17 个周期。灰圈只表示时序。','h = 17'],
 ['Gain energy across the gap','跨越腔隙获得能量','The electron receives a kick from the longitudinal RF field. The booster cavity can supply up to 85 kV. The energy gain depends on arrival phase.','电子经过纵向射频场获得能量。增强器腔最高电压 85 kV，实际增能取决于到达相位。','118 MHz'],
 ['Excite a transverse oscillation','激发横向振荡','A stripline can excite a weak transverse oscillation for tune measurements. The example isolates that small motion against the reference orbit.','测量工作点时，带状线可激发微弱的横向振荡。这里将这部分微小运动放大到参考轨道旁。','Stripline'],
 ['Read the turn-by-turn signal','读取逐圈信号','Button electrodes pick up the oscillating centroid each turn. The spectrum reveals the fractional tune. A quarter tune is used as an example.','钮扣电极逐圈测得振荡束心。频谱显示工作点的小数部分，这里采用四分之一的示例。','BPM'],
 ['Ramp toward 1 GeV','升流至约 1 GeV','The dipole current rises rapidly while the RF supplies successive energy increments. The orbit radius stays fixed. Only a few representative turns are drawn.','弯铁电流快速上升，射频逐圈供能。弯转半径保持不变，动画只抽取少数代表圈。','2.1 kA/s'],
 ['Keep the bend radius fixed','保持弯转半径不变','At higher momentum the dipole must supply a proportionally larger field. Follow a 3.03 m bend as the beam traverses the magnet gap.','动量越大，弯铁需要按比例增加磁场。观察束流如何在磁极间保持 3.03 m 的弯转半径。','ρ'],
 ['Slow the current ramp','放缓弯铁升流','Above about 1 GeV the published current ramp slows to 442 A/s. The same circulating packet reaches 1.2 GeV.','约 1 GeV 后，论文中的弯铁升流斜率降至 442 A/s。同一份束流继续升至 1.2 GeV。','1.2 GeV'],
 ['Pay back radiation losses','补回辐射损失','At full energy the twelve dipoles radiate about 61 keV per electron per turn in the isomagnetic estimate. The RF replaces this loss.','按等弯曲半径估算，满能量时电子在十二块弯铁中每圈共辐射约 61 keV，射频补回这部分能量。','U₀'],
 ['Time the extraction pulse','对准引出时刻','The septum field is established before the short kicker pulse. The timing must select the wanted passage at full energy.','先建立引出隔板磁场，再触发短脉冲踢铁。时序选定满能量束流通过的那一圈。','K'],
 ['Change the angle first','先改变运动方向','A fast transverse kick changes the beam angle. The displacement at the kicker itself remains small.','快速横向脉冲先改变电子运动方向。踢铁所在位置的位移仍然很小。','Δx′'],
 ['Build separation at the blade','在隔板前拉开距离','Transport through the next arc converts the angular kick into an offset at the extraction septum. The green reference remains on the ring.','经过下一段弧区，角度偏差变成引出隔板前的位置偏移。绿色参考轨迹仍沿环运行。','EX'],
 ['Peel away into the HBT','引出进入高能线','The extraction septum deflects the separated trajectory through 15°. The booster is left empty before another injection cycle.','已分离的轨迹在引出隔板中偏转 15°。下一次注入周期开始前，这份束流已经离开增强器。','15°'],
 ['Integrate the extracted packet','积分引出束团电荷','An integrating current transformer at the entrance of the high-energy transport line senses the charge carried by the extracted beam.','高能输运线入口的积分电流互感器读取引出束流携带的电荷。','ICT'],
 ['Shape the first waist','形成第一处束腰','QD1 and QF2 adjust the two transverse planes before the first horizontal bend. The outlines exaggerate the changing envelope.','QD1、QF2 在第一块水平弯铁前调整两个横向平面。轮廓放大显示包络变化。','QD1 · QF2'],
 ['Make the 4° correction','水平修正 4°','H-BH1 steers the extracted pulse onto the long transport corridor. It bends only in the horizontal plane.','H-BH1 将引出的电子束引向长输运通道。这里的偏转完全在水平面内。','H-BH1'],
 ['Read the first HBT pickup','读取第一处高能线信号','A wall-current monitor records the pulse before the long drift. The second monitor near the storage ring provides a downstream comparison.','第一只高能线壁流监测器记录长漂移前的脉冲。储存环旁还有一只，用于比较输运前后信号。','H-CM1'],
 ['Control a long drift','控制长漂移中的包络','QD3 and QF4 limit the divergence carried into the long straight. Without focusing, even a small slope would grow into appreciable displacement.','QD3 和 QF4 限制进入长直段的发散角。若不聚焦，小角度也会在长距离后变成明显位移。','QD3 · QF4'],
 ['Choose the uphill route','选择上行路径','The beam-test station lies along the lower continuation. For a storage-ring fill the first vertical magnet directs the entire pulse uphill.','下层直行方向通向束流测试站。为储存环注入时，第一块竖直弯铁将整份脉冲送向上坡。','BTF'],
 ['Pitch up by 17.5°','向上偏转 17.5°','H-BV1 turns the beam in the vertical plane. The first bend establishes a slope and the drift that follows supplies most of the height gain.','H-BV1 在竖直平面内转向。第一弯建立上坡角，之后的漂移贡献大部分高度差。','H-BV1'],
 ['Focus along the incline','沿斜坡聚焦','QF5 and QD6 lie along the rising line. Their axes follow the local beam direction so that focusing acts transverse to the slope.','QF5 与 QD6 沿斜坡布置。磁铁轴线顺着束流方向，聚焦发生在垂直于局部轨道的平面。','QF5 · QD6'],
 ['Bridge two machine levels','连接地下和地面两层','The injector and booster sit below the storage ring. Follow the inclined HBT across the height difference. The elevation here is fitted to the layout.','直线与增强器位于储存环下方。沿倾斜的高能输运线跨越两层，示意高度由布局拟合得到。','Δy'],
 ['Recover a level tangent','恢复水平切线','H-BV2 supplies the opposite 17.5° bend. The outgoing beam is horizontal once again, now at storage-ring level.','H-BV2 提供方向相反的 17.5° 弯转。束流恢复水平，已经来到储存环高度。','H-BV2'],
 ['Trim the plan angle','修正平面角度','H-BH2 makes a 2° horizontal turn to align the beam with the final injection channel. The vertical slope stays zero.','H-BH2 在水平面转过 2°，使束流对准末端注入通道，竖直斜率保持为零。','H-BH2'],
 ['Check the delivered pulse','检查到达脉冲','The second wall-current monitor samples the beam close to the receiving ring. A comparison with the upstream trace can reveal losses.','第二只壁流监测器在接收环附近取样。与上游信号对照可发现传输损失。','H-CM2'],
 ['Approach the thin partition','靠近薄隔板','The high-energy line bends toward the temporary stored-beam orbit. The copper partition stays between the incoming and circulating channels.','高能线向临时凸轨靠近。铜色隔板位于入射通道和循环通道之间。','IS'],
 ['Hand off at full energy','满能量交接','At the septum exit the incoming blue bunch and green bumped orbit run side by side. Capture and damping continue in the storage ring.','离开隔板时，蓝色入射束团和绿色凸轨并排前进。接下来的捕获与阻尼发生在储存环中。','STR']
];
export const feedText=Object.fromEntries(feedStages.map((id,i)=>[id,rows[i]]));
const fmt=(v,n=2,u='')=>(Math.abs(v)<.5*10**-n?0:v).toFixed(n)+(u?' '+u:'');
const charge={4:'459.09',10:'246.40',17:'203.56',25:'117.73'};
export function feedReading(id,s,l){
 const {i,x,E,t,delay,span,elapsed,I,B,point}=s;
 const e=[l('Kinetic energy','动能'),E<1?fmt(E*1e3,1,'keV'):fmt(E,2,'MeV')];
 const pos=[l('Path length','里程'),fmt(s.p===undefined?0:x%s.p.C||x,2,'m')];
 const time=[l('Sample span','示例时宽'),fmt(span,1,'ps')],fr=[l('Frequency','频率'),'2856 MHz'];
 const h=[l('Height','高度'),fmt(point[1],2,'m')],slope=[l('Pitch','仰角'),fmt(s.tilt/rad,2,'°')];
 if(i===0)return [['EIMAC','Y646B'],[l('Heater','灯丝'),'1.2–1.4 A'],[l('Emission','发射比例'),fmt(100*t,0,'%')]];
 if(i===1)return [[l('Grid bias','栅极偏压'),'−33.7 V'],[l('Pulse','脉冲'),'92 V'],[l('Gate','门控'),fmt(gate(delay)*100,1,'%')]];
 if(i===2)return [e,['v / c',fmt(s.beta,4)],['HV','100 kV']];
 if(i in charge)return [e,[l('Jun 2025','2025 年 6 月'),charge[i]+' nC'],[l('From CM1','相对 CM1'),fmt(+charge[i]/4.5909,1,'%')]];
 if(i<9)return [fr,time,e];
 if(i===11||i===12)return [e,['SCM1',i===11?l('Test shot','诊断束'):s.shot.next?l('Next pulse','下一束'):l('Retracting','撤回')],[l('Screen tilt','屏倾角'),'45°']];
 if(i<18)return [e,fr,['v / c',fmt(s.beta,6)]];
 if(i<=26)return [e,pos,[l('Bρ','磁刚度'),fmt(fieldAt(E,1),4,'T m')]];
 if(i<30||i>=40&&i<44)return [e,pos,[l('Offset','偏移'),fmt(s.off*1000,2,'mm')]];
 if(i===32)return [['RF','118 MHz'],[l('Elapsed','回旋计时'),fmt(SPS.rev*s.lap,2,'ns')],[l('RF cycles','射频周期'),fmt(s.ticks,2)+' / 17']];
 if(i<36)return [e,['RF','118 MHz'],[l('Turn time','回转周期'),fmt(SPS.rev,2,'ns')]];
 if(i<39)return [e,[l('Model current','估算电流'),fmt(I,1,'A')],[l('Field','磁场'),fmt(B,3,'T')]];
 if(i===39)return [e,['U₀',fmt(loss(E),2,'keV')],[l('RF ceiling','射频上限'),'85 kV']];
 if(i<49)return [pos,e,h];
 if(i<55)return [pos,h,slope];
 return [e,[l('To exit','距出口'),fmt(s.p.C-x,3,'m')],[l('Lateral','横向位置'),fmt(point[2]*1000,1,'mm')]];
}
