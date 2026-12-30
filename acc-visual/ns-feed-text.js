import {feedStages,NS,gate,deltaSH,deltaPB,slice} from './ns-feed.js';
import {gun} from './ns-feed-orbit.js';
// Each page follows the same selected single bunch from cathode to C30.
const pages=[
 ['Electrons at the surface','阴极表面逸出电子','Heat frees electrons from the hot cathode. Gold marks the hot surface. The emitted electrons separate into early, middle and late slices.','加热使电子从热阴极逸出。金色标记发射面，电子按到达栅极的先后分成三组。','YU-171'],
 ['Open the grid','栅极选脉冲','The grid turns green as it opens. Teal crosses first, then blue and orange. The pulse is 300 ps wide at half height.','栅极变绿，青色束头、蓝色中部和橙色束尾依次通过。示例脉冲半高全宽为 300 ps。','300 ps'],
 ['Cross the anode','穿过阳极','The electron force opposes the electric field. The gun voltage supplies 90 keV of kinetic energy per electron in this example.','电子受力与电场方向相反。这里的枪压使每个电子获得 90 keV 动能。','90 keV'],
 ['An image in the wall','管壁上的镜像电流','A passing bunch draws an image current along the pipe. A wall monitor reads this current without a screen.','电子脉冲通过时沿管壁感应出镜像电流，壁流监测器无需插屏即可读取。','WCM'],
 ['Tail gains on the head','束尾追上束头','The subharmonic buncher slows the early teal slices and speeds the late orange ones. They still occupy almost the same time span here.','次谐波聚束器减速先到的青色束头，加速后到的橙色束尾。在这个位置，脉冲时宽还没有明显变化。','SHB'],
 ['Drift converts speed to time','漂移把速度差变成时差','Each slice now covers the same distance at a different speed. Watch the tail approach the head without another accelerating field.','各时间片以不同速度通过同一段漂移空间。即使没有新的加速场，束尾也会逐渐追上束头。','Δt'],
 ['A finer phase scale','更细的相位刻度','At the S-band prebuncher the pulse fits into part of a much shorter RF period. A second slope reinforces the head–tail speed difference.','到达 S 波段预聚束器时，脉冲已压到更短射频周期的一部分。第二次调制加强头尾速度差。','S band'],
 ['Capture in fourteen cells','十四个腔节捕获束团','The buncher raises the kinetic energy to 4 MeV. As kinetic energy rises the speed approaches c, arresting further velocity bunching.','聚束段把动能提高到 4 MeV。动能上升后速度趋近光速，依靠速度差的聚束作用逐渐减弱。','14 cells'],
 ['Compare both wall signals','对比两处壁流信号','The charge is concentrated into a shorter interval. The pulse height grows in this equal-charge example.','相同电荷集中在更短的时间内通过，下游的壁流脉冲因而变高。','WCM 2'],
 ['Microwave power from the side','侧面送入微波功率','The klystron uses its own bunched electrons to feed microwaves into the waveguide. The blue beam travels on a separate axis.','速调管内部的电子先聚束，再把能量交给波导中的微波。主束流沿另一条轴线前进。','RF'],
 ['Ride a moving crest','跟随行波波峰','A crest advances along the copper cells with the bunch. The accelerating phase repeats every three cells.','波峰和束团一同沿铜腔前进。每隔三个腔节，加速相位重复一次。','2π/3'],
 ['The first structure','第一段加速管','The aperture joins 156 cells into a travelling-wave structure. The bunch gains energy almost continuously along this 5.2 m section.','束孔将 156 个腔节连成行波加速管。束团在这段 5.2 m 长的结构里持续获得能量。','L1'],
 ['Three lenses, two planes','三块磁铁调节两个平面','A quadrupole narrows one projection and broadens the other. Alternating the polarity allows the triplet to control both.','四极铁让一个方向会聚，同时使另一个方向发散。三块磁铁交替改变极性，可以同时调节两个方向。','Q × 3'],
 ['A second energy step','第二段继续升能','The first powered pair shares an RF supply. The second section adds energy while the speed changes very little.','前两段共用一路射频功率。第二段继续增加动能，此时电子速度的变化已经很小。','L2'],
 ['The second RF pair','第二组射频供电','The next klystron powers sections three and four. A third source is available as a spare.','另一台速调管为第三、四段供电。第三台速调管作为备用。','L3'],
 ['Set the injection energy','设定注入能量','The first RF station brings the beam to 85 MeV. With the second station it reaches 170 MeV in this run. The linac design value is 200 MeV.','第一座射频站使电子达到 85 MeV，第二站将其加速到该工况的 170 MeV。直线加速器设计值为 200 MeV。','L4'],
 ['Count charge without stopping','不停束测电荷','The integrated current transformer surrounds the pipe. The area of its signal gives a reference charge before transport.','积分电流互感器环抱束管。对信号积分，得到输运前的参考电荷。','ICT 1'],
 ['Separate by momentum','弯铁按动量分束','The first LTB bend turns lower-momentum particles more. The straight commissioning branch remains idle during injection.','直线至增强器输运线的第一块弯铁让低动量电子偏转更多。注入时直行的调试支路不通束。','LTB · B1'],
 ['Clip the energy tails','狭缝截去能散尾部','Where dispersion is large the jaws can reject off-momentum electrons. The two outer test rays stop at the copper faces.','色散较大处可用狭缝截去偏离中心动量的电子。两条外侧测试轨迹终止于铜制狭缝。','LTB · Δp'],
 ['Stay on the injection line','保持注入通道','B2 is energised for transport. Without its bend, the diagnostic path continues along the tangent.','B2 通电时束流沿注入线继续。关闭弯铁后，诊断支路沿切线直行。','LTB · B2'],
 ['Close the bend sequence','后两块弯铁折回','B3 and B4 reverse part of the accumulated turn. The quadrupoles reduce the position spread due to momentum.','B3 和 B4 抵消一部分累计转角。四极铁同时减小动量差引起的位置分散。','B3 · B4'],
 ['Compare input and output','比较输运前后电荷','The fast transformer resolves the pulse. A second integrating transformer measures how much charge reached this point.','快电流互感器分辨脉冲，第二台积分电流互感器测量到达这里的总电荷。','FCT · ICT'],
 ['Align with the septum','对准注入隔板','A final quadrupole shapes the beam envelope. The last corrector and pickup help steer the centroid into the septum aperture.','末端四极铁调节束流包络，最后的校正铁和位置拾取器帮助束心对准隔板入口。','Q15 · P6'],
 ['Parallel and displaced','平行错位注入','A pulsed septum brings the 170 MeV pulse parallel to the booster straight. Its centroid is still 27 mm outside the circulating orbit.','脉冲隔板磁铁把 170 MeV 束流转至增强器直节的切向。束心仍在循环轨道外侧 27 mm 处。','SP1SI'],
 ['Kick towards the axis','第一脚踢向轴线','The downstream member BU3SI gives the incoming bunch a small inward slope. The gap to the reference orbit begins to close.','位于隔板下游的 BU3SI 让注入束流略微朝环内倾斜。它与参考轨道的距离开始缩小。','BU3SI'],
 ['Cancel the slope','第二脚消除斜率','After about 2.13 m, BU4SI removes the angle. The bunch is now on axis and the pulse must end before it returns.','经过约 2.13 m，BU4SI 消除角度差。束团已经上轴，脉冲要在束团再次到达前结束。','BU4SI'],
 ['Into the first arc','进入第一段弧区','The short straight ends at a matching section. The electron bunch enters an arc of alternating strong and weak bends.','短直节经匹配段连到弧区，束团即将交替经过偏转较强和较弱的弯铁。','BR'],
 ['A strong combined bend','大转角复合弯铁','BD provides most of the bend. Its decreasing field across the horizontal aperture adds a defocusing gradient.','BD 承担较大的转角。沿水平孔径变化的磁场同时提供散焦梯度。','BD'],
 ['A bend that also focuses','弯转兼聚焦','BF bends in the same direction with a smaller angle. The gradient reverses, giving horizontal focusing.','BF 朝相同方向偏转，转角较小。梯度符号反转，在水平方向产生聚焦。','BF'],
 ['Correct momentum dependence','修正聚焦的动量依赖','In a dispersive region, particles with different momenta reach different parts of the sextupole. They sample different local gradients.','在有色散的地方，不同动量的电子通过六极铁的不同位置，因而感受到不同的局部梯度。','S'],
 ['Fifteen bends per quadrant','每个象限十五块弯铁','Eight BD and seven BF magnets accumulate a quarter turn. Four such sequences close the 158.4 m orbit.','八块 BD 和七块 BF 累积形成 90° 转角。四组这样的弧段组成周长 158.4 m 的闭合轨道。','8 + 7'],
 ['A pulse every turn','每圈一个感应脉冲','The same bunch passes the pickup every 528 ns. A train of electrical pulses can therefore come from a single bunch.','同一个束团约每 528 ns 经过一次拾取器。即使环内只有一个束团，也会产生一列电脉冲。','528 ns'],
 ['Make room for circulation','给循环束流让路','Scintillator flags intercept electrons when inserted. They stay out of the pipe for circulation while pickups remain available.','闪烁屏插入时会截断电子束。循环时屏退出通道，位置拾取器仍可工作。','BPM'],
 ['Reach the RF straight','到达射频直节','The bunch passes the inactive extraction straight on its way to the PETRA cavity. One full turn must span an integer number of RF periods.','束团经过尚未启动的引出直节，抵达 PETRA 腔。绕行一圈的时间需要包含整数个射频周期。','RF'],
 ['Seven cells in step','七个腔节同步加速','Adjacent cells have opposite field signs. The bunch takes half an RF period between centres, so the field reverses again by arrival.','相邻腔节的场方向相反。电子飞到下一腔中心正好约需半个射频周期，场又反向一次。','PETRA'],
 ['Select the stable phase','选择稳定相位','An early electron samples more voltage on the falling slope. In this ring its extra momentum lengthens the next turn, restoring the timing.','处在下降沿时，提前到达的电子获得更高的有效电压。在这台环中，更高的动量使下一圈用时增加，逐渐纠正到达时间。','φs'],
 ['Close a full turn','绕回注入直节','The injection kick has expired. One bunch circulates through the same straight without another deflection.','注入脉冲已经结束。同一个束团再次穿过注入直节，沿闭合轨道继续循环。','158.4 m'],
 ['Raise the energy','开始升能','Follow a single bunch through a 400 ms ramp. Eight displayed turns represent about 757,000 real ones. The increasing playback pace compresses time.','跟踪一个束团经历 400 ms 升能过程。画面用八圈代表约 75.7 万圈，逐渐加快播放以压缩时间。','400 ms'],
 ['Keep the orbit fixed','提高磁场保持轨道','Rising momentum demands stronger bending fields. The markers over the bends rise together while the orbit keeps its radius.','动量越高，维持相同半径所需的磁场越强。弯铁上的场强标记同步升高，轨道位置保持不变。','Bρ'],
 ['Pay for synchrotron radiation','补偿同步辐射损失','Radiation loss grows as the fourth power of energy. The RF contribution must cover that loss and still leave a net gain.','辐射损失随能量的四次方增长。射频腔先要补偿损失，剩余的部分才会增加束流能量。','U₀'],
 ['Hold at 3 GeV','到达 3 GeV 平顶','At the flat top the net gain falls to zero. A finite RF voltage still replaces the energy radiated each turn.','到达平顶时每圈的净增能变为零，射频腔仍要补回每一圈辐射掉的能量。','3 GeV'],
 ['Return to extraction','再回引出直节','The bunch returns at full energy. The slow displacement and fast deflection will move it across the septum edge in two steps.','束团以全能量再次接近引出直节。轨道缓慢外移后，再由快踢铁把束团送过隔板边缘。','SE'],
 ['Raise a local orbit bump','缓慢建立局部凸轨','Four slow magnets move the orbit towards the blade and restore it downstream. The teal trace shows the closed bump without the fast kick.','四块慢磁铁使轨道靠近隔板，并在下游闭合。青色线显示未加快踢时的闭合凸轨。','1.5 ms'],
 ['Fit a pulse between passes','在两次经过之间起场','The fast pulse lasts roughly 0.3 µs, less than the interval between passes of this single bunch. Time is expanded here.','快踢脉冲时长约 0.3 µs，短于同一束团两次到达的间隔。这里展开显示脉冲时序。','0.3 µs'],
 ['Leave the closed bump','偏离闭合凸轨','Four sections of one fast kicker supply a total 6.1 mrad. The diverted bunch now clears the blade on the extraction side.','一套快踢铁分成四段，共提供 6.1 mrad 偏转。束团离开凸轨，在引出侧越过隔板边缘。','6.1 mrad'],
 ['The pulsed septum','脉冲隔板继续偏转','The thin septum separates the field-free circulating aperture from the 48 mrad extraction channel.','薄隔板把无场的循环通道与引出通道分开，在引出侧再偏转 48 mrad。','SP1SE'],
 ['The DC septum','直流隔板拉开两线','With more separation available, the second septum adds a stronger 106 mrad turn towards the transfer line.','两条轨道已有足够间距，第二块隔板磁铁再偏转 106 mrad，把束流送向输运线。','SP2'],
 ['Select the storage ring','选择储存环方向','B1 and B2 make a dogleg. With B2 off the beam would continue into the commissioning dump. Here B2 is on.','B1 和 B2 形成偏移段。关闭 B2 时束流会直行至调试吸收器。这里 B2 通电，束流转向储存环。','BTS'],
 ['Read the centroid','读取束心位置','Opposite electrodes see different pulse heights when the bunch passes off centre. The difference divided by the sum measures position.','束团偏离中心时，两侧电极感应出不同的脉冲高度。差信号除以和信号即可推算位置。','P4'],
 ['Turn towards C30','转向 C30','B3 and B4 turn in the same direction. Dispersion builds again before the energy slit.','B3 和 B4 向同一方向弯转。能量狭缝前，动量差重新转化为位置差。','B3 · B4'],
 ['A second momentum check','再次检查动量','The two blades select a narrower momentum interval. The orange and teal test rays arrive outside the final opening.','两个狭缝块选择更窄的动量范围。橙色和青色测试轨迹落在最终开口之外。','ESLIT'],
 ['Verify charge transmission','核对输运电荷','The downstream fast and integrating transformers can be compared with the entrance monitor to check transmission.','比较下游快电流互感器、积分电流互感器和入口监测信号，可以检查输运效率。','FT2 · IT1'],
 ['Match the two rings','匹配两环之间的束流','Q13 and Q14 adjust the envelope before the final bend. A corrector trims the entrance angle.','Q13 和 Q14 在最后的弯转前调整包络。校正铁微调入射角度。','Q13 · Q14'],
 ['Bend towards the straight','转向储存环直节','The DC preseptum removes part of the angle between the transfer line and the storage-ring tangent.','直流预隔板磁铁消除输运线与储存环切线之间的一部分夹角。','SP3'],
 ['Last incoming position','最后一次测入射位置','P8 samples the incoming beam on its own pipe axis. The remaining angle and drift set where it enters the pulsed septum.','P8 以入射管道自身轴线为基准测量位置。余下的角度和漂移距离决定束流进入脉冲隔板的位置。','P8'],
 ['Pass the storage septum','通过储存环隔板','The pulsed septum turns the incoming bunch parallel to the straight. The displaced stored beam passes on the other side of the blade.','脉冲隔板把入射束转到与储存环直节平行。已由凸轨移向隔板的储存束从隔板另一侧通过。','IS'],
 ['Two parallel centroids','两条平行的束心轨迹','The incoming bunch exits 24.5 mm inwards from the reference axis. The stored centroid is displaced 15 mm, leaving a 9.5 mm gap.','注入束心在参考轴内侧 24.5 mm 处出射。储存束心偏移了 15 mm，两条束心轨迹相距 9.5 mm。','C30']
];
export const feedText=Object.fromEntries(feedStages.map((id,i)=>[id,pages[i]]));
const fmt=(x,d,u)=>((Math.abs(x)<.5*10**-d?0:x).toFixed(d))+(u?' '+u:'');
export function feedReading(id,s,l){
 const {i,t,f,E,s:x,beam:m,span:dt}=s;
 const e=[l('Kinetic energy','动能'),E<1?fmt(E*1e3,1,'keV'):E<1e3?fmt(E,2,'MeV'):fmt(E*.001,3,'GeV')];
 const p=[l('Station','里程'),fmt(x,2,'m')],D=[l('Dispersion','色散幅值'),fmt(s.dispersion,3,'m')];
 const q=[l('Test charge','示例电荷'),'0.50 nC'],v=[l('Speed','速度'),fmt(s.beta,6,'c')];
 const turn=[l('On orbit','环上里程'),fmt(s.slot,2,'m')],clock=[l('Revolution','回旋周期'),'528.34 ns'];
 const time=[l('Ramp time','升能时间'),fmt(m.seconds*1e3,0,'ms')],angle=[l('RF phase','射频相位'),fmt(s.phase*180/Math.PI,2,'°')];
 const width=[l('Time span','首尾时宽'),fmt(dt,1,'ps')],z=[l('Inward offset','向内偏移'),fmt(1e3*s.offset,2,'mm')];
 if(i===0)return [[l('Cathode','阴极'),'YU-171'],[l('Emission','发射比例'),fmt(t*100,0,'%')],[l('Particle','粒子'),'e⁻']];
 if(i===1)return [[l('Grid time','栅极时间'),fmt(s.elapsed,0,'ps')],[l('Transmission','通过比例'),fmt(gate(s.elapsed)*100,0,'%')],q];
 if(i===2)return [e,v,[l('Anode gap','阳极间隙'),'69 mm']];
 if(i===3||i===8)return [width,q,[l('Mean current','平均流强'),fmt(500/dt,2,'A')]];
 if(i<7)return [width,[l('RF drive','驱动频率'),i===6?'2.998 GHz':'499.68 MHz'],[l('Head–tail ΔE','尾头能差'),fmt(2e3*(deltaSH(150)+(i===6?deltaPB(slice(150,gun.pb)):0)),2,'keV')]];
 if(i===7)return [width,e,v];
 if(i===9)return [[l('Klystrons on','工作速调管'),'2 / 3'],[l('Peak rating','额定峰值'),'45 MW'],[l('RF frequency','射频频率'),'2.998 GHz']];
 if(i<=15)return [e,p,i===12?v:[l('Linac design','直线设计值'),'200 MeV']];
 if([16,21,51].includes(i))return [p,q,[l('Mode','模式'),l('Single bunch','单束团')]];
 if(i===18||i===50)return [D,[l('Half gap','半缝宽'),fmt(8-5*t,2,'mm')],[l('Test rays','测试轨迹'),i===18?'±0.64 %':'±0.45 %']];
 if(i<=20||i===49||i===47)return [e,p,D];
 if(i===22||i===52)return [p,e,[l('Quadrupoles','四极铁'),i===22?'15':'14']];
 if(i<=25)return [p,[l('Outside axis','轴线外侧'),fmt(s.offset*1000,2,'mm')],e];
 if(i===27||i===28)return [turn,[l('Field','磁场'),fmt(i===27?m.BD:m.BF,4,'T')],[l('Bend','弯转角'),i===27?'8.389 °':'3.270 °']];
 if(i===29||i===30)return [turn,[l('Bends','弯铁总数'),'60'],e];
 if(i<=32||i===36)return [turn,e,clock];
 if(i<=35)return [[l('RF frequency','射频频率'),'499.68 MHz'],[l('Harmonic','谐波数'),'264'],angle];
 if(i===37)return [time,e,[l('Real turns','实际圈数'),fmt(m.turns,0,'')]];
 if(i===38)return [time,e,[l('BD field','BD 磁场'),fmt(m.BD,3,'T')]];
 if(i<=40)return [e,[l('Loss / turn','每圈损失'),fmt(m.loss*1e3,2,'keV')],[l('Gain / turn','每圈净增'),fmt(m.gain*1e3,2,'keV')]];
 if(i===41)return [e,turn,clock];
 if(i===42)return [[l('Bump length','凸轨长度'),'6.83 m'],[l('Peak offset','峰值偏移'),'17.2 mm'],[l('Pulse','脉冲时长'),'1.5 ms']];
 if(i===43)return [clock,[l('Fast pulse','快踢脉宽'),'300 ns'],[l('Margin','时差'),'228.34 ns']];
 if(i<=46)return [p,[l('Outwards','向外偏移'),fmt(-s.offset*1e3,2,'mm')],[l('Kick','偏转角'),['6.1','48','106'][i-44]+' mrad']];
 if(i===48)return [[l('Inside','内侧'),fmt(s.pickup[0]*100,1,'%')],[l('Outside','外侧'),fmt(s.pickup[1]*100,1,'%')],[l('Test offset','测试偏移'),fmt(s.position*1e3,2,'mm')]];
 if(i===56)return [z,[l('Stored orbit','储存束偏移'),'15.0 mm'],[l('Separation','束心间距'),fmt(1e3*s.offset-15,2,'mm')]];
 return [e,p,z];
}
