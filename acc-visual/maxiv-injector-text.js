import {R1,R3,rf,gun,ringFor} from './maxiv-orbit.js';
import {rad,clamp} from './maxiv-time.js';
import {chop,select,train} from './maxiv-injector.js';
export const injectorText={};
const chapter=(key,...v)=>{injectorText['mx-'+key]=v;};
chapter('heat','Start at a hot cathode','从加热的阴极开始',
 'A heater supplies energy to a barium oxide cathode. Some electrons cross the surface barrier. For this top-up shot MAX IV uses the thermionic gun on the side branch.',
 '加热让氧化钡阴极中的一部分电子获得足够的能量，越过表面势垒。这次补束选用侧支上的热阴极枪。','BaO · RF');
chapter('capture','Release into the RF field','电子进入射频场',
 'A changing longitudinal field draws out electrons during part of each cycle. The half cell at the cathode and the next full cell accelerate a stream of short packets to about 2.3 MeV in this example.',
 '纵向射频场只在周期的一部分时间里抽出电子。阴极处的半腔和后面的整腔使电子形成一串短脉冲，示例出枪动能约为 2.3 MeV。','1½ · S band');
chapter('solenoid','Confine the emerging beam','约束出枪电子',
 'The axial field gives off-axis electrons a coupled transverse motion. The winding paths illustrate how the solenoid focuses the beam before the chopper.',
 '轴向磁场使偏轴电子在两个横向方向上的运动发生耦合。螺旋状参考轨迹展示螺线管如何让电子在进入斩波器之前逐渐会聚。','SOLT');
chapter('harmonics','Shape one RF window','塑造一个选通窗口',
 'The first stripline combines the ring frequency with its third and seventh harmonics. Together with steering fields this sweeps the microbunch train vertically across a downstream aperture.',
 '第一组带状电极叠加环的射频基频、三次和七次谐波。它们与校正磁场配合，使微束团沿竖直方向扫过下游孔阑。','100 + 300 + 700 MHz');
chapter('gate','Limit the number of groups','限定一次注入的束组数',
 'Opposite voltage pulses on the second stripline set the start and end of the time window. In the illustrated operating pattern, ten groups spaced about 10 ns apart can enter the linac.',
 '第二组带状电极用一对极性相反的电压脉冲确定窗口的起点和终点。这个运行示例让十组脉冲进入直线加速器，相邻组相隔约 10 纳秒。','10 × 100 MHz');
chapter('aperture','Pass three microbunches','每个窗口选出三个微束团',
 'About thirty S-band packets arrive in one ring RF period. In the example, three line up with the 2 mm aperture. The others hit the jaws before they can reach high energy.',
 '一个环射频周期内约有三十个 S 波段微束团抵达孔阑。这里有三个对准 2 毫米开口，其余打到挡板上，避免它们在高能段损失。','3 / 30');
chapter('analyze','Remove the low-energy tail','截去低能尾部',
 'The first filter dipole bends lower-momentum electrons more strongly. At the narrow slit the red low-energy tail strikes the blade while the selected core passes through.',
 '在第一块能量选择弯铁里，动量较小的电子偏转更大。到达窄缝时，红色的低能尾部打到挡板，选中的主体束流通过。','DIPT · 1');
chapter('join','Join the common axis','接入共用轴线',
 'The second filter bend sends the selected electrons along the straight accelerator. The on-axis photocathode gun serves the short-pulse facility in a separate operating mode.',
 '第二块弯铁将通过选择的电子导入直线主轴。另一种运行模式使用正对主轴的光阴极枪，为短脉冲设施供束。','DIPT · 2');
chapter('match','Match into the first structure','匹配到第一支加速管',
 'The quadrupoles focus one transverse plane and defocus the other. Alternating their polarities lets the two beam widths approach the accelerating structure together.',
 '四极铁在一个方向聚焦，在另一个方向散焦。通过交替设置极性，可以让两个方向的束宽一起匹配到第一支加速管。','QE');
chapter('sled','Store RF energy, then release it','射频先储能，再集中释放',
 'The klystron feeds a pair of SLED resonators. A phase reversal combines their stored field with the drive to give a shorter, stronger RF pulse. Changing the fill time trims the energy at extraction.',
 '速调管向一对 SLED 储能腔馈电。翻转驱动相位后，腔内释放的场与驱动场叠加，形成更短、更强的射频脉冲。改变充填时间可微调引出能量。','SLED');
chapter('wave','Keep pace with a travelling wave','跟随向前传播的行波',
 'The irises in the copper structure slow the phase advance of the accelerating wave. A relativistic electron at the right phase gains energy over successive cells.',
 '铜加速管内的盘片调节行波相速度。相位合适的相对论电子可以在连续多个加速单元中获得能量。','I-00 · S band');
chapter('tube','Energy rises faster than speed','能量持续增加，速度趋近光速',
 'The first 5 m accelerating structure increases the momentum substantially. The speed is already close to the speed of light, so the main change is in the Lorentz factor.',
 '第一支 5 米长的加速管显著提高电子动量。电子速度已经很接近光速，此后变化更明显的是洛伦兹因子。','I-00 · 5 m');
chapter('pair','One station, two structures','一套功率站驱动两支加速管',
 'I-01 contains two more copper structures. Together with I-00 they bring the beam to about 260 MeV. Flat portions of the graph are drifts between active structures.',
 'I-01 再用两支铜加速管，连同 I-00 使电子达到约 260 MeV。曲线的平坦处对应两支加速管之间的漂移段。','3 × 5 m');
chapter('ms1','Prepare for the first achromat','准备进入消色散段',
 'MS1 matches the beam into the dipoles of BC1. Here a reference beam and two slightly different momenta will illustrate why the bend does not have to spread the beam permanently.',
 'MS1 匹配段让电子进入 BC1 的弯铁组。接下来用中心动量和两条略有动量差的参考轨迹，观察弯转产生的横向分离如何消失。','MS1');
chapter('dispersion','Different momenta separate','不同动量的电子分开',
 'In the first four gradient dipoles, a high-momentum electron turns less than the reference. Orange and green guides show opposite momentum deviations with the separation magnified.',
 '在第一组四块梯度弯铁中，高动量电子比参考粒子偏转得少。橙色和绿色的参考轨迹分别代表正负动量偏差，横向间距已放大。','BC1 · DIA');
chapter('achromat','Close the first dispersion lobe','在第一段末端消除色散',
 'Focusing brings the momentum trajectories back together. The central sextupole helps control second-order errors. The first achromat ends with a changed direction and little residual dispersion.',
 '聚焦使不同动量的轨迹重新靠拢，中间的六极铁帮助修正二阶效应。第一段末端束流方向已经改变，残余色散很小。','BC1 · SXL');
chapter('translate','Offset the axis without a net turn','平移束线，恢复原方向',
 'A second achromat bends the other way. The beam leaves parallel to its initial direction. The same magnets can shorten a chirped pulse for the short-pulse facility. This top-up example needs no compression.',
 '第二段向反方向偏转，出口与入口方向平行。同一组磁铁还可以压缩带有能量啁啾的短脉冲设施用束。本次补束示例无需压缩。','BC1 · 8 DIA');
chapter('train','Ten groups in one shot','一发束列中的十个脉冲组',
 'At nearly light speed a 10 ns interval becomes roughly 3 m. The leading group enters the next RF section while later groups are still upstream. A blue cluster now represents one ring slot.',
 '接近光速时，10 纳秒的时间间隔对应约 3 米。第一组进入下一个射频段，后续各组还在上游。现在一簇蓝点代表一个环射频槽对应的束组。','MS2 · 300 pC');
chapter('i05','Accelerate in successive pairs','连续通过成对的加速管',
 'Units I-02 through I-05 add energy in eight copper structures. Each 5 m structure is followed by a short interruption before the next accelerating field.',
 '从 I-02 到 I-05，电子通过八支铜加速管不断增能。每支 5 米长的加速管之后有一段间隔，随后电子进入下一个加速场。','I-02 → I-05');
chapter('i09','Reach the first extraction energy','到达第一个引出能量',
 'The next four RF units bring the count to nineteen structures. The bunches now have the full 1.5 GeV energy of the small storage ring.',
 '随后四套射频单元使累计通过的加速管达到十九支。此时电子已达到小储存环的完整运行能量 1.5 GeV。','I-06 → I-09');
chapter('triplet','Shape the beam before TR1','在 TR1 前整形',
 'A quadrupole triplet prepares the beam for the first extraction point. The pair of switching magnets ahead determines whether this shot climbs into R1 or continues downstream.',
 '一组三联四极铁在第一个引出点前匹配束流。前方的一对切换磁铁决定这次束列是上升进入 R1，还是沿直线继续前进。','1.5 GeV · TR1');
chapter('bypass','Leave the TR1 switch off','保持 TR1 切换磁铁关闭',
 'For a 3 GeV shot neither TR1 switching dipole fires. The beam stays on the underground axis and enters the shielded passage of the first Lambertson septum.',
 '这次要给 3 GeV 环供束，TR1 的两块切换弯铁均不动作。束流保持在地下主轴上，进入第一块兰伯森隔板磁铁的屏蔽通道。','TR1 · DIH');
chapter('straight','Pass below the rising branch','从上升支路下方直通',
 'The neighboring channel has a vertical bending field. This train traverses the field-free passage and exits level with the linac, leaving the ramp empty.',
 '旁边的有场通道可以使电子向上偏转。这列束流通过无场通道后保持在直线加速器所在高度，上坡支路没有电子经过。','SM1A');
chapter('under','Accelerate below the small ring','在小环下方继续加速',
 'After the first extraction point, four more structures in I-10 and I-11 resume acceleration. The storage level is about 5.6 m above this axis.',
 '越过第一个引出点后，I-10、I-11 的四支加速管继续增能。储存环轨道比这条直线高约 5.6 米。','I-10 → I-11');
chapter('i16','Feed ten more copper structures','再通过十支铜加速管',
 'From I-12 to I-16 the beam moves through five pairs of structures. The charge packets remain separated in time even while their momenta increase.',
 '从 I-12 到 I-16，电子继续通过五对加速管。各组动量提高，组与组之间的时间间隔仍然保持。','I-12 → I-16');
chapter('i19','Complete the 3 GeV acceleration','完成 3 GeV 加速',
 'The last six structures finish the energy gain. The train has traversed all 39 structures and is ready for full-energy injection into R3.',
 '最后六支加速管完成增能。至此束列已通过全部 39 支加速管，具备向 R3 全能量注入的条件。','39 × 5 m');
chapter('match3','Choose the second extraction point','在第二处选择引出',
 'The second triplet prepares the 3 GeV train for TR3. Beyond it the straight line can continue to BC2 and FemtoMAX under a different operating configuration.',
 '第二组三联四极铁将 3 GeV 束列匹配到 TR3。另一种运行配置可以沿直线继续进入 BC2 和 FemtoMAX，本次束列将在此前转出。','3 GeV · TR3');
for(const R of [R1,R3]){
 const n=R.n,small=R===R1,theta=small?'10°':'5°',steep=small?'27°':'21.5°',dip=small?'17°':'16.5°',x=small?'17':'13.5';
 const tr='TR'+n,a='SM'+n+'A',b='SM'+n+'B',put=(id,...v)=>{injectorText['tr'+n+'-'+id]=v;};
 put('steer','Start a horizontal shift','先沿水平方向偏转',
 'The first pulsed DIH dipole turns the incoming train, now orange, sideways. Its height has not changed yet. The downstream septum has two separate passages at this level.',
 '第一块 DIH 脉冲弯铁将新束向侧方偏转，从这里起用橙色追踪新束，此时高度仍未改变。下游隔板磁铁在这一高度有两个分开的入口。',tr+' · DIH1');
 put('parallel','Cancel the angle, keep the offset','消除角度，保留横移',
 'The second DIH bends in the opposite direction. The two changes of angle cancel while the displaced trajectory lines up with the field channel.',
 '第二块 DIH 的偏转方向相反，两次角度变化相抵。束流保留横向位移，恰好对准隔板磁铁的有场通道。',tr+' · DIH2');
 put('channel','Enter the bending passage','进入有场通道',
 'A thin partition separates the magnetic gap from the shielded straight passage. The selected group enters the gap and begins to rise.',
 '隔板将有磁场的间隙与带有屏蔽的直通孔分开。选中的一组电子进入有场间隙，开始上升。',a);
 put('rise','Lift the beam by '+theta,'向上偏转 '+theta,
 'The DC Lambertson field bends the train upward. The other passage keeps a level direction for operation farther down the linac.',
 '直流兰伯森磁场使束列向上偏转。旁边的无场孔保持水平，可供沿直线继续运行的束流使用。',a+' · '+theta);
 put('tilt','Reach a '+steep+' incline','进入 '+steep+' 斜直段',
 'A second vertical bend adds '+dip+' to the '+theta+' from the septum. The train now climbs towards the ring on a straight incline.',
 '独立竖弯磁铁在隔板产生的 '+theta+' 上再增加 '+dip+'。束列沿斜直段爬升，逐步接近储存环。',tr+' · '+steep);
 put('focus','Match through three lens families','用三族四极铁匹配束流',
 'Six quadrupoles come in three matched pairs. The first lenses control vertical dispersion as well as the horizontal and vertical beam envelopes.',
 '六台四极铁分为三对。前几台同时调节竖直色散和两个横向的束流包络，使束流能够到达上层。',tr+' · QF1–2');
 put('mirror','Cross the optical midpoint','经过光学对称中心',
 'The quadrupole sequence reverses about the midpoint. The two momentum guides cross here, then exchange sides. Their slopes still differ.',
 '四极铁沿中点前后镜像排列。两条动量参考轨迹在这里相交、交换位置，斜率仍有差别。',tr+' · QF3–4');
 put('close','Prepare to cancel the dispersion','准备闭合竖直色散',
 'The final pair of quadrupoles sets the slopes for the two bends ahead. The offsets of the two momentum guides will shrink as those bends return the beam to level.',
 '最后一对四极铁为后面的两块弯铁调整斜率。随着束流回到水平，两条动量参考轨迹的偏移会逐渐缩小。',tr+' · QF5–6');
 put('return','Reduce the upward angle','减小上升角',
 'The upper dipole turns down through '+dip+'. The train is still rising at '+theta+' when it leaves this magnet. One final bend remains.',
 '上端独立弯铁向下偏转 '+dip+'，离开磁铁时束流仍以 '+theta+' 的仰角上升。还需要最后一次弯转。',tr+' · DID');
 put('blade','Approach from below','从下方进入注入隔板',
 'The upper Lambertson makes the last downward turn. A 2.5 mm partition keeps the stored orbit in a shielded region alongside the field seen by the incoming beam.',
 '上端兰伯森隔板磁铁完成最后一次向下偏转。2.5 毫米厚的隔板使储存束沿屏蔽区域通过，邻侧的注入束受到弯转磁场作用。',b);
 put('beside','Arrive parallel, '+x+' mm inside','平行入环，向内偏 '+x+' 毫米',
 'At the end of the septum the orange train is level with the blue stored beam. Its centre is still '+x+' mm inside the stored orbit. A downstream multipole will correct the motion.',
 '在隔板磁出口，橙色注入束与蓝色储存束等高且平行。它的中心仍比储存轨道向内偏 '+x+' 毫米，后面的多极踢铁将进一步修正运动。',b+' → '+R.id);
}
export function injectorReading(id,s,l){
 const {key,energy,s:u,r,t,point}=s,R=ringFor(r);
 const current=[l('Kinetic energy','动能'),energy<10?energy.toFixed(2)+' MeV':energy<1000?energy.toFixed(1)+' MeV':(energy/1e3).toFixed(3)+' GeV'];
 const count=[l('Structures passed','已通过加速管'),String(rf.filter(m=>m.b<=Math.min(u,R.branch)+.000001).length)+' / 39'];
 const status=[l('Travel','路程'),u.toFixed(2)+' m'];
 const example=[l('Shot charge','单发电荷'),'300 pC'];
 if(key==='heat'||key==='capture')return [[l('Cathode','阴极'),'BaO'],current,[l('Gun cells','腔数'),'1.5']];
 if(key==='solenoid'||key==='tube')return [current,[l('Speed','速度'),s.beta.toFixed(6)+' c'],[l('Lorentz factor','洛伦兹因子'),(1+energy/.51099895).toFixed(2)]];
 if(key==='aperture'||key==='harmonics')return [[l('S-band interval','微束团间隔'),train.period.toFixed(4)+' ns'],[l('Window','窗口'),'2 mm'],[l('Transmitted','通过'),'3 / 30']];
 if(key==='gate'||key==='train')return [[l('Group spacing','组间隔'),train.bucket.toFixed(3)+' ns'],[l('Groups per shot','单发组数'),'10'],example];
 if(key==='analyze'||key==='join')return [current,[l('Filter bends','双弯铁'),'2 × 0.15 m'],[l('Low energy','低能尾部'),l('Removed','截除')]];
 if(key==='sled')return [[l('RF units','射频单元'),'20'],[l('Fill','充填'),(s.fill*100).toFixed(0)+'%'],[l('Release','释放'),(s.reverse*100).toFixed(0)+'%']];
 if(['dispersion','achromat','translate'].includes(key))return [current,[l('Dispersion','色散'),s.delta.toFixed(3)+' m'],[l('Dipoles','弯铁'),'8 × 0.10 m']];
 if(['bypass','straight'].includes(key))return [[l('TR1 switch','TR1 开关'),l('Off','关闭')],[l('Level','高度'),point[1].toFixed(2)+' m'],current];
 if(id.startsWith('mx-'))return [current,count,status];
 const level=[l('Rise','已抬升'),(5.6+point[1]).toFixed(3)+' m'];
 const angle=[l('Inclination','仰角'),(s.theta/rad).toFixed(1)+'°'];
 if(['steer','parallel','channel'].includes(key))return [[l('Ring energy','环能量'),(R.energy/1e3).toFixed(1)+' GeV'],[l('Side shift','横移'),(s.off*1000).toFixed(1)+' mm'],level];
 if(['focus','mirror','close'].includes(key))return [[l('Vertical dispersion','竖直色散'),s.optics.disp.toFixed(3)+' m'],['βₓ',s.optics.bx.toFixed(1)+' m'],['βᵧ',s.optics.by.toFixed(1)+' m']];
 if(['blade','beside'].includes(key))return [[l('Blade','隔板'),'2.5 mm'],[l('Inside orbit','向内偏移'),(R.offset*1e3).toFixed(1)+' mm'],angle];
 return [angle,level,[l('Upper level','上层高度'),'5.6 m']];
}
