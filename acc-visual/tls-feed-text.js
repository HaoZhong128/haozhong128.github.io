import {feedStages,layout as G,feedBooster as R,feedLBT as B,feedTR as H,arrive,bpm,read,monitors,rigidity,Hbpm,turns,ctCharges} from './tls-feed.js';
import {rad} from './tls-time.js';
const rows=[
 ["Grid the thermionic current","控制热阴极出流","Heating releases electrons at the cathode. A voltage pulse on the grid admits a short slice of the current into the gun gap.","阴极受热后释放电子。控制栅上的电压脉冲让其中一小段电流进入加速间隙。","e⁻"],
 ["Across a DC gap","跨过直流间隙","The 140 kV potential difference gives each electron 140 keV of kinetic energy. At the gap exit the speed is already about 0.62 c.","电子跨过 140 kV 电势差，获得 140 keV 动能。到达间隙出口时，速度已约为光速的 62%。","140 kV"],
 ["Measure the pulse at CT1","CT1 记录枪电流","The first current transformer surrounds the beam. Integrating the pulse gives a charge to compare with measurements farther along the injector.","首个电流互感器环绕束管。对电流随时间积分可得到脉冲电荷，供下游测点比较。","CT1"],
 ["Control the beam radius","控制束流半径","Two magnetic lenses restrain the low-energy beam as space charge tends to spread it. A separate steering coil adjusts the centre.","低能束流受空间电荷作用容易扩散。两只磁透镜控制束流半径，独立校正线圈调整束心。","L1 · L2"],
 ["Sweep across a narrow opening","用横向场切出时间片","In the TM₁₁₀ chopper the transverse kick changes with RF phase. Electrons arriving at different times reach different transverse positions.","TM₁₁₀ 斩波器的横向偏转随射频相位变化。不同时刻到达的电子被送到不同的横向位置。","TM₁₁₀"],
 ["Write a speed difference","给前后电子不同的速度","The TM₀₁₀ prebuncher supplies a longitudinal field. A particle reaching the gap late gains a little extra energy in this example.","TM₀₁₀ 预聚束器提供纵向电场。在示例相位下，稍晚到达的粒子获得更多能量。","TM₀₁₀"],
 ["Catch up in the drift","在漂移段追赶","The faster rear electrons approach those in front. Watch the spread in arrival times contract between the prebuncher and the S-band tube.","束尾电子速度较高，会逐渐追上前面的电子。观察预聚束器与 S 波段加速管之间到达时间的收缩。","CT2"],
 ["Feed one S-band structure","为一根 S 波段管供能","The klystron supplies a radio-frequency pulse to the travelling-wave section. The accelerating frequency is six times the ring RF frequency.","速调管向行波加速段送入射频脉冲。加速频率是环内射频的六倍。","2.998 GHz"],
 ["Follow the advancing field","跟随前进的电场","Irises divide the copper guide into coupled cells. The displayed three-colour cycle represents a 120° phase advance per illustrative cell.","铜管内的盘片把波导分成耦合小室。示意模型的三色循环代表相邻小室间 120° 的相位推进。","2π / 3"],
 ["Phase at the next gap","到达下一个间隙时的相位","Bunches synchronized with the travelling wave gain energy repeatedly. As electrons become relativistic, their speed changes less with each gain.","与行波同步的电子团在连续的间隙中获得能量。进入相对论区间后，每次增能引起的速度变化越来越小。","Δφ"],
 ["Stay within the aperture","在孔径内前进","The five labelled solenoid sections guide the beam around the accelerating axis. The helix illustrates transverse motion within a longitudinal field.","标为 1、2、3A、3B、4 的螺线管段约束电子在加速轴附近运动。螺旋线表示纵向磁场中的横向运动。","B∥"],
 ["Reach the transfer energy","达到输运能量","The single S-band structure raises the energy to 50 MeV. At the outlet, most added power has gone into relativistic momentum.","单根 S 波段加速管把电子能量提升到 50 MeV。到出口时，继续加速主要增加相对论动量。","50 MeV"],
 ["Compare four transformers","比较四处电荷读数","The CT3 signal at the tube exit can be compared with CT1, CT2 and, later, CT4. The example uses synthetic integrals for one pulse.","在管出口测得的 CT3 信号，可与 CT1、CT2 以及后面的 CT4 比较。这里用一次脉冲的合成积分值说明。","CT3"],
 ["Enter the compact transfer line","进入紧凑输运线","The TLS linac sits inside its booster. The first quadrupole focuses one transverse plane and defocuses the other.","TLS 直线加速器放在增强器内部。第一块四极铁在一个横向平面聚焦，同时在另一个平面散焦。","Q1"],
 ["Prepare for a large bend","为大角度转弯匹配束斑","The next two quadrupoles work with the first to set the beam size and divergence before the bending magnet.","后两块四极铁与首块配合，设定电子束转弯前的束斑大小和发散角。","Q2 · Q3"],
 ["Bend by sixty degrees","一次偏转六十度","One 60° magnet turns the beam towards the booster. At the same field, particles with different momenta follow different radii.","一块 60° 偏转磁铁把束流转向增强器。同样的磁场下，动量不同的粒子沿不同半径前进。","60°"],
 ["Read the dispersive fan","在色散处挑选动量","A narrow slit intercepts the large-offset tails. In the illustration, two momentum errors produce opposite offsets at the jaws.","狭缝截去偏离过大的粒子。图中两种相反的动量偏差在缝口产生相反的横向偏移。","δ"],
 ["Match the surviving current","把通过的电流送向隔板","Q4 rematches the surviving particles. CT4 measures the charge that reached the end of the low-energy transport line.","Q4 对通过的粒子重新匹配。CT4 测量到达低能输运线末端的电荷。","Q4 · CT4"],
 ["Turn through the injection septum","通过注入隔板再转弯","A 20° septum bends the incoming electrons into the booster aperture. An adjacent channel lets the beam circulate once it is captured.","20° 隔板磁铁把入射电子转入增强器孔径。捕获后束流可沿隔板另一侧的通道循环通过。","20°"],
 ["Start inside the reference orbit","在参考轨道内侧出射","At the injection septum the beam centre lies 29.5 mm inward. Its initial angle of about 8.36 mrad points towards the reference orbit.","隔板出口束心在参考轨道内侧 29.5 mm，带有约 8.36 mrad 的指向参考轨道的角度。","−29.5 mm"],
 ["Change the first slope","改变第一段斜率","At the centre of QD the inward offset has fallen to 17.6 mm. The thin-lens construction reduces the outward slope to 1.46 mrad.","到 QD 中心时，向内偏移减至 17.6 mm。薄透镜示意把向外的斜率减到 1.46 mrad。","QD"],
 ["Share a booster dipole","共用增强器弯铁","The incoming and circulating paths traverse the same 2.4 m dipole. It turns the reference tangent by 30° within this cell.","入射与循环轨迹经过同一块 2.4 m 弯铁。该单元内参考轨道的切线转过 30°。","D1"],
 ["Aim for the crossing","对准轨迹交点","The offset at QF is now 13 mm. The focusing lens increases the slope to roughly 9.2 mrad, bringing the beam to the reference axis.","到 QF 时还差 13 mm。聚焦透镜把斜率增至约 9.2 mrad，束流将在下一直段抵达参考轴。","QF"],
 ["Remove the angle","抵消注入角","Six metres from the septum exit the pulse reaches the closed orbit. A fast 9.2 mrad kick removes the residual angle in one pass.","从隔板出口沿环走过 6 m 后，脉冲到达闭轨。快速冲击磁铁在一次通过时消除约 9.2 mrad 的剩余角度。","KI"],
 ["Let the train return","让束列再次通过","The current train occupies about 50 ns of a roughly 240 ns revolution. The injection kick falls before the first bunch comes around again.","当前束列约长 50 ns，绕行一圈约 240 ns。注入冲击场在首个束团返回前退去。","240 ns"],
 ["Build the booster from cells","用单元组成增强器","Twelve six-metre cells close the 72 m orbit. Each cell places one dipole between QD and QF, with a sextupole at either end.","12 个长 6 m 的单元闭合成 72 m 的环。每单元的 QD 和 QF 之间有一块弯铁，两端各配一块六极铁。","12 × 6 m"],
 ["Pass a single cavity","通过增强器单腔","The booster RF system uses one accelerating cavity. Its voltage is cycled with the magnets, with a reported peak of 280 kV.","增强器射频系统使用一个加速腔。腔压随磁场周期变化，文献给出的峰值为 280 kV。","499.654 MHz"],
 ["Organize the injected train","把注入束列装进射频桶","One booster RF period spans six S-band periods. The display follows 25 occupied RF buckets in an example of regular TLS injection.","一个增强器射频周期跨越六个 S 波段周期。示例按 TLS 常用注入模式跟踪 25 个有束流的射频桶。","6 → 1"],
 ["Circulate around 120 buckets","在 120 个桶中循环","Watch one train circulate, with a gap left for the pulsed magnets. The visible turns compress the roughly 208,000 turns of an acceleration ramp.","观察一列束团沿环运动，空出的时间留给脉冲磁铁。一轮升能约有 20.8 万圈，画面只抽取其中几圈。","25 / 120"],
 ["Three resonant supplies","三组谐振电源","Separate White circuits drive the dipoles and the two quadrupole families. A steady component and a 10 Hz oscillation create the magnetic ramp.","三组 White 谐振电路分别驱动弯铁及两族四极铁。恒定分量叠加 10 Hz 振荡，形成周期变化的磁场。","10 Hz"],
 ["Track the changing rigidity","跟随变化的磁刚度","At higher momentum the dipoles need more field for the same radius. Tracking the quadrupole currents keeps the focusing approximately matched.","动量升高时，为保持弯曲半径，弯铁需要更强磁场。让四极铁电流同步变化可以维持近似匹配的聚焦。","Bρ"],
 ["Read orbit errors","读取轨道误差","Pickups before and after the dipoles sample the transverse position. A complete turn normally yields signals from 23 installed monitors.","弯铁前后的探头采样横向位置。一圈内可从 23 个已安装的束流位置监测器取得信号。","23 BPM"],
 ["Leave a port for photons","为光子留出观测口","Location 12 is reserved for optical diagnostics. Synchrotron light from the bend can reach a camera without extracting the circulating bunch.","第 12 个安装位置留给光学诊断。弯铁产生的同步光可以送到相机，电子束团继续循环。","BPM 12"],
 ["Replace radiation losses","补偿辐射能量损失","Radiation loss per turn increases approximately with the fourth power of energy. The RF kick must cover this loss as well as the energy ramp.","每圈辐射损失近似随能量四次方增加。射频腔既要补偿这部分损失，也要继续提升能量。","U₀"],
 ["Choose a synchronous phase","选取同步相位","The reference particle gains eV sin φ on each passage. The displayed angle is the acute reference angle that gives the required energy gain.","参考粒子每次通过获得 eV sin φ 的能量。图中采用能给出所需增能的锐角参考值。","φ"],
 ["Reach 1.5 GeV","到达 1.5 GeV","Near the crest of the magnetic cycle the added energy for ramping falls towards zero. The circulating train still loses energy to radiation.","磁场接近峰顶时，每圈用于升能的能量逐渐趋近于零。循环束列仍然会因辐射损失能量。","1.5 GeV"],
 ["Align two bucket clocks","对齐两个环的时间结构","The booster has 120 buckets and the storage ring has 200 at the same RF frequency. Five booster turns and three storage turns take the same time.","增强器有 120 个桶，储存环有 200 个，两环射频频率相同。增强器转五圈的时间正好等于储存环转三圈。","5 ∶ 3"],
 ["Raise a slow local bump","缓慢抬起局部凸轨","Three bumpers rise together on a 2 ms half-sine pulse. The orbit approaches the septum over about four thousand turns before fast extraction.","三块凸轨磁铁按 2 ms 半正弦脉冲一起升场。约四千圈内，轨迹逐步贴近隔板，然后才快速引出。","2 ms"],
 ["Approach one face of the blade","靠近隔板一侧","The local bump brings the beam centre 22 mm outward at the septum entrance. The pulse remains on the circulating side of the thin plate.","局部凸轨让束心在隔板入口向外移动 22 mm。束流仍在薄隔板靠循环轨道的一侧。","22 mm"],
 ["Use the gap before the head","在束列到达前升场","The extraction kicker rises in the empty part of the revolution. The head and tail then encounter nearly the same field.","引出冲击磁铁利用空桶间隙升场，让束头和束尾经过时看到近似相同的磁场。","KE"],
 ["Start the fast displacement","开始快速偏转","The kicker changes the angle upstream. The angle becomes a growing separation from the slow bumped orbit as the pulse traverses the cell.","上游冲击磁铁改变束流角度。脉冲穿过单元时，角度差逐渐变成它与慢凸轨之间的位置差。","Δx′"],
 ["Cross to the extraction channel","进入引出通道","The kicked centre reaches 29 mm outward at the septum entrance. Its extra 7 mm of displacement takes the beam across the blade position.","被踢出的束心在隔板入口向外偏移 29 mm。额外的 7 mm 位移使它来到隔板另一侧。","7 mm"],
 ["See both sides of the blade","看清隔板两侧","The 1 mm septum plate separates the circulating and extracted centres in this design. Their clearance matters for a finite beam size.","设计中的 1 mm 隔板把循环和引出的束心分开。电子束有有限宽度，因此两侧余量都很重要。","1 mm"],
 ["Start the long transfer","进入长输运线","The extraction septum turns the selected train by 10°. The 69.774 m transfer line must bring it from the lower booster to the storage ring.","引出隔板把选定的束列转过 10°。长 69.774 m 的输运线把电子从下层增强器送往储存环。","B1"],
 ["Match into the first arc","匹配到首段弯道","The first two of 17 quadrupoles prepare the extracted beam for the horizontal bends. Different momentum slices are separated for illustration.","17 块四极铁中的前两块调节束流，准备通过水平弯道。画面分开显示不同动量的粒子。","Q1 · Q2"],
 ["Induce signals on four strips","在四根电极上感应信号","Each of seven monitors surrounds the beam with four stripline electrodes. An off-centre beam produces unequal signals at opposite strips.","七个监测站各用四根带状电极环绕束流。束流偏离中心时，相对电极收到不同强度的信号。","BPM 1"],
 ["Recover a transverse position","从信号反推位置","Take the logarithm of an opposing signal ratio. With the reported sensitivity near 1 dB per millimetre the ratio gives a signed displacement.","对相对电极的信号比值取对数。按文献约 1 dB/mm 的灵敏度，可将比值换算成带方向的位移。","log R/L"],
 ["Turn across the lower floor","沿下层转弯","The first horizontal transport dipole after the septum changes the heading by 10°. The beam still runs on the booster floor.","引出隔板后的首块水平偏转铁让方向再改变 10°。电子束仍在增强器所在的下层前进。","B2"],
 ["Check the first achromat","检查首段消色差","Q3 and Q4 help to bring different momentum trajectories back together. A second monitor samples the beam ahead of the next bend.","Q3 和 Q4 帮助不同动量的轨迹重新靠近。第二个监测站在下一块弯铁前采样。","BPM 2"],
 ["A different bend angle","一块不同角度的弯铁","B3 is the special 11.5° horizontal dipole in the construction report. Its field integral differs from the other three horizontal transfer bends.","磁铁建造报告中，B3 是特殊的 11.5° 水平弯铁。它的积分磁场和另外三块水平输运弯铁不同。","11.5°"],
 ["Follow the matched drift","沿匹配段前进","Track the beam through the next quadrupoles. Read back the third synthetic position from the four electrode signals.","跟随束流穿过接下来的四极铁。根据四根电极的信号反推出第三个监测站的合成位置。","BPM 3"],
 ["Approach the vertical section","接近竖直转接段","The beam is still 4.15 m below the main ring. Q7 and Q8 prepare the beam envelope before it changes level.","束流仍低于主环 4.15 m。Q7、Q8 调整即将进入变高段的束流包络。","Q7 · Q8"],
 ["Check the launch position","检查起坡位置","The fourth pickup samples the beam just before it climbs. The display shows how a position estimate can be checked without inserting a screen.","第四个探头在上坡前测量束心。示意图显示如何利用电极信号检测位置，荧光屏此时处于退出位置。","BPM 4"],
 ["A straight diagnostic branch","直行诊断支路","With B4 off, a test pulse can continue straight to a diagnostic dump. The example then restores B4 for the climb to the main ring.","关掉 B4 时，测试脉冲可沿直线到达诊断终止器。随后示例恢复 B4 磁场，把束流引向上层主环。","B4 OFF"],
 ["Begin the climb","开始上坡","A horizontal magnetic field turns the electron trajectory up by 15°. The beam now climbs while its horizontal heading stays fixed.","水平磁场把电子轨迹向上转过 15°。束流保持相同的平面方向沿坡上升。","B4"],
 ["Focus on a slope","沿斜坡聚焦","Q11 and Q12 follow the inclined beam pipe. Their pole faces lie in planes perpendicular to the local beam direction.","Q11 和 Q12 沿倾斜束管安装。磁极端面垂直于电子束的局部运动方向。","Q11 · Q12"],
 ["Cross a seven-metre sleeve","穿过七米套管","A clear tunnel section carries the rising beam between buildings. Matching magnets outside the sleeve guide the beam through this interval.","上升的束流穿过建筑之间的空套管。套管外的匹配磁铁控制这段没有磁铁的漂移。","7 m"],
 ["Check the exit of the tunnel","检查套管出口","The fifth monitor reads the beam position near the top of the slope. Its vertical measurement is in the local transverse frame.","第五个监测站在斜坡上部读出束心，竖直读数采用垂直于束流的局部坐标。","BPM 5"],
 ["Restore a level trajectory","恢复水平轨迹","The second vertical bend removes the 15° slope. The beam reaches the storage-ring level after gaining 4.15 m in height.","第二块竖直弯铁消除 15° 仰角。上升 4.15 m 后，束流来到储存环高度。","B5"],
 ["Prepare the final match","准备末段匹配","Q14 and Q15 start the final matching section. The last two horizontal bends steer the beam towards the injection straight.","Q14 和 Q15 开始末段匹配。最后两块水平弯铁将电子束转向注入直段。","Q14 · Q15"],
 ["Turn towards the septum","向注入隔板转向","B6 turns the upper transfer line by 10° in the horizontal plane. The line is now inside the storage-ring footprint.","B6 在水平面上转过 10°，此时输运线已进入储存环平面轮廓内部。","B6"],
 ["Set the last approach","确定最后的接近方向","Another 10° turn leaves the trajectory at 10° to the ring tangent. The remaining correction belongs to the injection septum.","再转过 10° 后，束流与环切线还相差 10°。余下的偏转由注入隔板完成。","B7"],
 ["Set the final envelope","调整最终包络","Q16 and Q17 set the beam sizes and angles entering the storage ring. Exact quadrupole stations in this model are approximate.","Q16 和 Q17 匹配进入储存环前的束斑与角度。模型中的四极铁纵向位置采用近似值。","Q16 · Q17"],
 ["Read back the last monitor","读出最后一个探头","A small displacement at the seventh monitor gives nearly equal opposing electrode signals. The numerical readings are synthetic.","第七个监测站的示例偏移很小，两侧信号也接近相等。数值均由模型合成。","BPM 7"],
 ["See the main-ring orbit","看见主环轨道","The incoming beam approaches from inside the ring. Compare the reference orbit with the temporary 17.3 mm inward bump of the circulating beam.","注入束从环内侧接近。把参考轨道与循环束临时向内移动 17.3 mm 后的凸轨放在一起比较。","B8"],
 ["Remove the last ten degrees","消除最后十度夹角","A 0.9 m septum bends the incoming particles into a direction parallel to the stored beam. The nearby circulating path is shielded from this field.","长 0.9 m 的隔板磁铁把新电子的方向转到与储存束平行。隔板另一侧的循环束避开这个偏转场。","10°"],
 ["Two parallel beam centres","两个平行束心","The incoming beam is 28.7 mm inward at the exit. With the stored beam displaced 17.3 mm inward, the two centres are still 11.4 mm apart.","入射束在出口向内偏移 28.7 mm。储存束向内移动 17.3 mm 后，两个束心还相距 11.4 mm。","11.4 mm"]
];
export const feedText=Object.fromEntries(feedStages.map((id,i)=>[id,rows[i]]));

export function feedReading(id,s,l){
 const {i,E,p,z,t,f}=s,F=(n,d,u='')=>n.toFixed(d)+' '+u;
 const energy=[l('Energy','能量'),E<1?F(E*1000,1,'keV'):F(E,2,'MeV')];
 const station=[l('Station','里程'),F(z,3,'m')],angle=[l('Heading','平面角'),F((s.heading/rad+540)%360-180,2,'°')];
 const offset=['x',F(-1000*s.off,2,'mm')],rigid=['Bρ',F(rigidity(E),3,'T m')];
 const h=[l('Level','高度'),F(s.point[1],3,'m')],slope=[l('Slope','仰角'),F(p.tilt(z)/rad,2,'°')];
 if(i<=1)return [energy,['v / c',s.beta.toFixed(5)],['DC','140 kV']];
 if(i===2||i===12||i===17){const j=i===2?0:i===12?2:3;return [energy,['CT'+(j+1),F(ctCharges[j],3,'nC')],[l('Relative','相对 CT1'),F(ctCharges[j]*100/ctCharges[0],1,'%')]];}
 if(i<=6)return [energy,['RF','2.998 GHz'],['Δt',F(1000*(arrive(.024,z)-arrive(-.024,z)),2,'ps')]];
 if(i<13)return [energy,station,['v / c',s.beta.toFixed(7)]];
 if(i<=18)return [energy,station,rigid];
 if(i<=24||i>=37&&i<=42)return [station,offset,energy];
 if(i<=28)return [energy,['h',String(G.h)],[l('RF period','桶间隔'),F(G.period,4,'ns')]];
 if(i===33||i===34)return [['U₀',F(s.loss,2,'keV')],['eV',F(s.voltage,1,'keV')],['φ',F(s.phase/rad,2,'°')]];
 if(i<=36)return [energy,['B',F(s.field,3,'T')],[l('Turns','圈数'),String(turns(s.elapsed))]];
 if([45,46,48,50,52,57,63].includes(i)){
  const j=Hbpm.reduce((k,v,m)=>Math.abs(z-v)<Math.abs(z-Hbpm[k])?m:k,0),[x,y]=read(bpm(...monitors[j]));
  return [['BPM',String(j+1)],['x',F(x,3,'mm')],['y',F(y,3,'mm')]];
 }
 if(i>=53&&i<=58)return [station,h,slope];
 if(i>=64)return [[l('Inward','向内'),F(s.point[2]*1e3,2,'mm')],[l('Bump','储存束凸轨'),'17.3 mm'],angle];
 return [station,energy,angle];
}

