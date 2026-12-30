import {smallStages} from './maxiv-small.js';
import {lerp} from './maxiv-time.js';
import {SI,rfField} from './maxiv-small-orbit.js';

const rows=[
 ['Leave the upper septum','从上隔板出发',
 'The orange bunch starts 17 mm inside the blue stored orbit. The last septum has already levelled its path. Both beams now travel through the same vacuum chamber.',
 '橙色新束在蓝色储存轨道内侧 17 mm 处出发。上隔板已把它转到水平方向，两束开始共用同一真空室。','17 mm'],
 ['One iron block, several functions','一块铁轭里的多种功能',
 'After the position monitor, a focusing quadrupole also supplies a sextupole field. Off-axis electrons sample both components. The thin correction elements sit beside it.',
 '经过束流位置监测器，电子进入叠加六极分量的聚焦四极铁。离轴电子同时感受到两种分量，旁边还装有薄校正元件。','SQFo'],
 ['Turn and focus in the same field','同一磁场中弯转与聚焦',
 'The first dipole turns the reference orbit by 15°. A gradient across the gap focuses vertically. The orange trajectory crosses the blue orbit, but its slope still differs.',
 '第一块弯铁将参考轨道转过 15°，气隙中的梯度同时提供竖直聚焦。橙色轨迹会穿过蓝色轨道，但两束仍有角度差。','15°'],
 ['Through the symmetry plane','穿过消色散单元对称面',
 'At the middle pole, the large excursion reverses. Short sextupoles on either side correct momentum-dependent focusing. Watch the same bunch approach the second bend.',
 '大幅偏移在中间磁极附近转向。两侧的短六极铁用于修正聚焦随动量的变化。跟随这个束团靠近第二块弯铁。','SQFi'],
 ['Two bends make one achromat','两次弯转组成消色散单元',
 'The second bend completes a 30° cell. Momentum dispersion returns close to zero at the next straight. A bunch launched off axis can still oscillate there.',
 '第二块弯铁让一个周期共转过 30°。下一直节的动量色散接近零，离轴注入引起的振荡仍会继续。','2 × 15°'],
 ['Cross a second cell before capture','捕获前再经过一个单元',
 'The orange bunch passes a second double-bend achromat. At the third straight its position and angle allow a pulsed field to reduce the oscillation.',
 '橙色束团再经过一个双弯消色散单元。到达第三直节时，束团的位置和角度使脉冲磁场可以减小振荡。','DBA 02'],
 ['Pass the old dipole kicker','经过原偶极踢铁',
 'The old kicker at 14.8 m stays off. A dipole pulse would move the stored electrons too. The active multipole sits 0.9 m farther along this straight.',
 '距注入直节中心 14.8 m 的原偶极踢铁保持关闭。偶极脉冲也会推开储存电子。工作中的多极踢铁位于同一直节下游 0.9 m。','DK'],
 ['Eight conductors around one aperture','同一孔径周围的八根导体',
 'Look down the aperture. Opposing currents in the inner and outer conductors cancel the field near the centre. Orange marks the incoming bunch on one side.',
 '沿孔径观察，内外导体中的反向电流使中心附近的场相互抵消。橙色标记是从一侧进入的新束。','MIK'],
 ['A weak centre and strong sides','中心场弱，两侧场强',
 'The purple trace overlays the kick as a function of position. Its flat centre protects the stored bunch. The incoming bunch samples the steep outer part.',
 '紫线叠加显示偏转角随横向位置的变化。中心平坦区域保护储存束，新束则落在外侧强场区。','κ(x)'],
 ['Change direction at the pulse peak','在脉冲峰顶改变方向',
 'Hold the first bunch at the kicker. Its position stays fixed while its slope changes. The point jumps to a smaller orbit ellipse. Positive horizontal displacement points outward.',
 '将首个束团定格在踢铁处。位置不变，斜率发生改变，相点跳到较小的振荡椭圆。水平坐标向环外为正。','K₁'],
 ['Return on the stored side','从储存侧重返隔板',
 'Follow the first bunch around the ring. On return it must clear the near edge of the blade at −13.5 mm. The injected beam still oscillates about the stored orbit.',
 '跟随第一束完成回转。返回时，它必须避开位于 −13.5 mm 的隔板近沿。新束仍在储存轨道周围振荡。','LS01'],
 ['The residual pulse is still present','踢铁脉冲尚未结束',
 'The ring is only 96 m long. During one 1.28 µs pulse, electrons can circle the ring four times. The first bunch arrived at the peak and now approaches the same magnet again.',
 '环周长只有 96 m。在一个 1.28 µs 脉冲内，电子可以绕行四圈。首个束团在峰顶到达过一次，现在又靠近同一块磁铁。','320 ns'],
 ['Sample a different part of the aperture','从孔径另一侧通过',
 'One revolution after the peak, about 60% of the drive remains. The bunch returns closer to the centre and on the other side. The field there has a different magnitude and sign.',
 '峰顶一圈后，激励仍有约 60%。这次束团从另一侧通过，而且离中心更近。它遇到的磁场大小和方向都变了。','0.60'],
 ['A second, smaller correction','第二次偏转更小',
 'The second kick is the local kick curve multiplied by the remaining pulse. The two green and orange markers show how far apart those sampling positions are.',
 '第二次偏转由当地偏转曲线与剩余激励相乘得到。绿点和橙点标出两次采样位置的差别。','K₂'],
 ['No third kick','第三次通过时脉冲已结束',
 'The bunch passes the multipole again two turns after the peak. It is still off axis, but the conductors no longer carry the pulse.',
 '从峰顶起过了两圈，束团再次通过多极磁铁。即使它仍然离轴，导体中也已没有这次脉冲电流。','K₃ = 0'],
 ['Confined motion after capture','捕获后的有界运动',
 'The blue orbit marks the centre of the stored beam. Track the orange bunch over another revolution. A changing oscillation phase moves its crossing point on every turn.',
 '蓝色轨道标出储存束中心。观察橙色束团再转一圈。振荡相位逐圈变化，每次通过时的位置也随之改变。','νₓ 11.22'],
 ['Radiation damps the motion','辐射逐渐阻尼振荡',
 'Thousands of turns now pass between views. The envelope follows a measured vertical decay time of 7.5 ms. The visible oscillations are sampled slowly for clarity.',
 '这里相邻画面之间已经过去许多圈。包络采用实测竖直衰减时间 7.5 ms。振荡仅作慢采样，方便观察。','7.5 ms'],
 ['Count the RF buckets','数一数射频桶',
 'There are 32 stable timing slots. Reveal them one by one on the same stored orbit. In this equal-fill example each carries about 5 nC at 500 mA.',
 '全环有 32 个稳定的时间槽。沿储存轨道逐个显示这些位置。以均匀填充为例，500 mA 时每桶约有 5 nC。','32'],
 ['Replace a small current loss','补回损失的束流',
 'In a ten-minute example the stored current falls slightly. Four ten-bunch injections restore 500 mA in this example. The loss is assigned to the same buckets that are topped up.',
 '以十分钟为例，储存电流略微下降。示例中按将要补注的桶分配损失，四发各十个束团，使电流回到 500 mA。','500 mA'],
 ['How much does a beamline notice?','光束线感受到多大扰动？',
 'A separate FinEstBeAMS test pulsed each kicker at 10 Hz without injection. The M4 mirror signal fell about 11% with the dipole and 0.6% with the multipole.',
 '在另一条光束线 FinEstBeAMS 的测试中，两种踢铁分别以 10 Hz 发脉冲且不注入。M4 镜光电流在偶极工作时下降约 11%，多极工作时约 0.6%。','M4'],
 ['Light takes energy out of the ring','光把能量带出储存环',
 'Radiation leaves along a tangent. Every bend and insertion device takes energy from the electrons. Follow a design example with a total loss of 130 keV per turn.',
 '辐射沿切线离开。每个弯铁和插入件都会消耗电子能量。这里跟随一个每圈总损失为 130 keV 的设计示例。','130 keV'],
 ['Enter the RF straight','进入射频直节',
 'Two driven copper cavities and two passive harmonic cavities share straight 5. The first pair replaces the energy radiated around the ring.',
 '第 5 直节内有两座外部馈电的铜腔和两座被动谐波腔。前两座补回电子沿环辐射的能量。','LS05'],
 ['Cross the first accelerating gap','穿过第一座加速间隙',
 'The copper noses concentrate the electric field in the gap. At the synchronous arrival time this 280 kV peak cavity gives one electron 65 keV in the design example.',
 '铜鼻锥将电场集中在间隙内。以设计值为例，电子在同步时刻通过这座峰值 280 kV 的腔，获得 65 keV。','RF 1'],
 ['Restore the other half','补回另一半能量',
 'The second cavity repeats the gain. Peak voltage and the voltage seen by the beam differ because the bunch arrives away from the crest.',
 '第二座腔再次提供同样的能量。束团偏离波峰到达，所以电子实际遇到的电压与峰值电压不同。','RF 2'],
 ['The beam drives the harmonic cavity','由束流激励的谐波腔',
 'The first passive cavity has no main RF feed. The circulating bunches excite a field at three times the main frequency. Its slope opposes the main RF slope.',
 '第一座被动腔没有主射频馈电。循环束团在其中激起三倍频率的场。这个场在同步点附近的斜率与主射频相反。','LC 1'],
 ['Flatten the voltage slope','减小合成电压的斜率',
 'The second harmonic cavity completes the pair. Compare the voltage for early and late electrons. A flatter slope weakens the restoring force near the bunch centre.',
 '第二座谐波腔加入后，对照提前和滞后电子遇到的电压。曲线越平，束团中心附近的纵向恢复力越弱。','LC 2'],
 ['Spread charge over more time','让电荷分布在更长时间内',
 'Weaker longitudinal focusing allows a longer equilibrium bunch. Keeping the charge fixed lowers the peak density. The widths here illustrate that change.',
 '较弱的纵向聚焦允许更长的平衡束团。总电荷保持不变，峰值线密度降低。这里用示例束长展示这种变化。','σₜ'],
 ['Close the energy budget','一圈的收支相抵',
 'Follow a full revolution. The staircase of energy losses and two RF gains end at the starting energy. The reference energy remains 1.5 GeV.',
 '沿全环跟踪一圈。逐段辐射损失与两次射频增益相抵，电子回到出发时的能量。参考能量维持在 1.5 GeV。','1.5 GeV'],
 ['Five tangents from one orbit','同一条轨道的五条切线',
 'Five insertion devices feed user lines. Light goes straight through the next bend while the electrons turn. The shorter outlet pipes mark routes omitted from this tour.',
 '五台插入件向用户光束线供光。电子在下一个弯铁内转向，光继续直行。较短的出光管标出本次未展开的支线。','5 ID'],
 ['A planar undulator at FlexPES','FlexPES 的平面波荡器',
 'FlexPES uses a linearly polarising source with 48 full periods of 54.4 mm. Opposite poles above and below steer the electrons alternately to either side.',
 'FlexPES 采用线偏振光源，包括 48 个 54.4 mm 整周期。上下磁极让电子向两侧交替偏转。','LS07'],
 ['Four arrays at SPECIES','SPECIES 的四列磁阵',
 'The APPLE II undulator at straight 8 has 41.5 periods of 61 mm. Splitting each magnet bank into two rows adds a way to adjust the polarisation.',
 '第 8 直节的 APPLE II 波荡器有 41.5 个 61 mm 周期。将上下两组磁体各分成两列，便能调节偏振。','LS08'],
 ['A flat electron beam at Bloch','Bloch 的扁平电子束斑',
 'The typical rms dimensions at the source centre are 185 µm horizontally and 13 µm vertically. The cross section expands here to reveal the aspect ratio.',
 '在光源中心，典型均方根尺寸为水平 185 µm、竖直 13 µm。这里把截面放大，观察两个方向的比例。','185 × 13 µm'],
 ['The quasi-periodic Bloch source','Bloch 的准周期光源',
 'Four permanent-magnet rows form 28 periods of 84 mm. Quasi-periodic perturbations shift higher harmonics away from integer multiples. The drawing resolves the nominal pitch.',
 '四列永磁体组成 28 个 84 mm 周期。准周期扰动使部分高次谐波偏离整数倍。模型按标称节距展开。','APPLE II'],
 ['Translate two diagonal rows','纵移两列对角磁阵',
 'Watch two opposite rows move along the beam. Their relative phase changes the balance of horizontal and vertical fields. The displacement is a schematic polarisation scan.',
 '观察两列对角磁阵沿束流方向移动。相对相位改变水平和竖直磁场的比例。这里用示意位移扫描偏振。','Δz'],
 ['Rotate the field vector','电场矢量旋转',
 'With two transverse components a quarter cycle apart, the electric field traces an ellipse. Equal amplitudes give the circular limit shown here.',
 '两个横向分量相差四分之一周期时，电场矢量尖端描出椭圆。两者等幅时形成这里展示的圆偏振极限。','E(t)'],
 ['Select horizontal polarisation','选择水平线偏振',
 'Move the rows back. The vertical electric component tends to zero and the ellipse becomes a horizontal line. This is the setting used for the example at Bloch.',
 '磁阵移回，电场的竖直分量趋近于零，椭圆缩成一条水平线。这是后续 Bloch 实验示例采用的偏振。','H'],
 ['Follow the alternating bends','观察交替弯转',
 'The magnetic field reverses every half period. A gold tangent swings with the electron. The pale blue traces go forward at the extremes of the enlarged path.',
 '每半个周期磁场反向一次。金色切线跟着电子摆动。到放大轨迹的横向极值时，浅蓝色光迹沿轴向前进。','84 mm'],
 ['Light slips ahead','光逐渐领先电子',
 'The electron takes a wavy path. At the fundamental resonance the forward light gains one wavelength per magnetic period. At 21 eV that wavelength is about 59 nm.',
 '电子走过波浪形路径。满足基频共振时，每个磁周期内正前方的光领先一个波长。21 eV 对应约 59 nm。','59 nm'],
 ['Add fields from successive periods','把连续周期的场相加',
 'On axis the wave contributions from one electron arrive in phase. Field amplitudes add, so the ideal peak grows as the square of the period count. Compare the detuned ray.',
 '轴上同一电子在各周期产生的波相位相同。电场振幅相加，理想谱峰随周期数的平方增长。与失谐方向对比。','N²'],
 ['A narrow forward maximum','狭窄的前向主峰',
 'Off axis the path difference changes the phase from one period to the next. The ideal interference envelope narrows. The real beam also has finite size and angular spread.',
 '偏离轴线后，光程差使相邻周期间出现相位差。理想干涉包络逐渐变窄。真实电子束还具有有限尺寸和角发散。','28'],
 ['A shared straight section','共同经过直线段',
 'The blue bunch leaves the magnetic field. Both the electrons and the forward radiation continue along the straight before the next dipole.',
 '蓝色束团离开磁场。电子与正前方辐射继续共用直线通道，直至下一块弯铁。','LS10'],
 ['The next bend separates the paths','下一块弯铁让光电分路',
 'The electron orbit turns inward. The emitted wave keeps the tangent at the centre of the undulator. Look for the growing space between the paths.',
 '电子轨道向环内弯转，已发出的光沿波荡器中心的切线继续前进。观察两条路径之间的间距如何增大。','DIP'],
 ['Follow the VUV beam into Bloch','沿真空紫外光进入 Bloch',
 'The electrons continue around the ring. Follow the selected horizontal polarisation toward the first mirror. The downstream monochromator will select a narrow band around 21 eV.',
 '电子继续在储存环内运行。沿水平线偏振的光走向第一面反射镜。下游单色器将选出 21 eV 附近的窄能带。','21 eV']
];
export const smallText=Object.fromEntries(smallStages.map((id,i)=>[id,rows[i]]));
const mm=x=>x.toFixed(2)+' mm',ke=x=>x.toFixed(1)+' keV';
export function smallReading(id,s,l){
 const {key:k,i,u,loc,x,xp,t,sourceX}=s;
 const pos=[l('Ring station','沿环里程'),loc.toFixed(3)+' m'];
 const x0=[l('Offset','水平偏移'),mm(x)],x1=[l('Slope','水平斜率'),xp.toFixed(3)+' mrad'];
 const time=[l('From peak','距峰顶'),t.toFixed(1)+' ns'],power=[l('Drive','脉冲幅值'),(s.g*100).toFixed(1)+'%'];
 const en=[l('Beam energy','电子能量'),'1.5 GeV'];
 if(i<7)return [pos,x0,x1];
 if(i<=15){
  if(k.startsWith('kick'))return [x0,x1,[l('Angular change','角度变化'),(s.kick.delta*u).toFixed(3)+' mrad']];
  return [time,power,x0];
 }
 if(k==='damp')return [[l('Elapsed','时间'),s.phase.toFixed(1)+' ms'],[l('Vertical envelope','竖直包络'),(s.decay*100).toFixed(1)+'%'],[l('Decay time','衰减时间'),'7.5 ± 1.5 ms']];
 if(k==='slots')return [[l('Slots shown','已显示桶数'),s.buckets+' / 32'],[l('Bucket charge','每桶电量'),SI.chargePerBucket.toFixed(3)+' nC'],[l('Spacing','间隔'),(SI.T/32).toFixed(3)+' ns']];
 if(k==='topup')return [[l('Elapsed','时间'),s.min.toFixed(2)+' min'],[l('Stored current','储存电流'),s.current.toFixed(2)+' mA'],[l('Shots','已注入'),s.shots+' / 4']];
 if(k==='quiet')return [[l('M4 with DK','偶极下 M4'),'−11%'],[l('M4 with MIK','多极下 M4'),'−0.6%'],[l('Test rate','测试频率'),'10 Hz']];
 if(i<=23||k==='balance')return [pos,[l('Loss since LS01','自 LS01 起损失'),ke(s.loss)],[l('RF gain','射频增益'),ke(s.gain)]];
 if(i<=25)return [[l('Main RF','主射频'),'99.931 MHz'],[l('Harmonic','三次谐波'),'299.793 MHz'],[l('Total voltage','合成电压'),lerp(rfField(s.phaseRF,false),rfField(s.phaseRF),s.activeLC).toFixed(1)+' kV']];
 if(k==='length')return [[l('Relative length','相对束长'),(1+u).toFixed(2)+' ×'],[l('Relative peak','相对峰值'),(100/(1+u)).toFixed(1)+'%'],[l('Bunch charge','束团电量'),SI.chargePerBucket.toFixed(3)+' nC']];
 if(i<=30)return [pos,en,[l('Straight','直节'),k==='ports'?'5 ID':k==='flex'?'LS07':'LS08']];
 if(k==='spot')return [[l('Horizontal RMS','水平均方根'),'185 µm'],[l('Vertical RMS','竖直均方根'),'13 µm'],[l('Aspect ratio','宽高比'),'14.2']];
 if(i<=35)return [[l('Period','周期'),'84 mm'],[l('Row shift','磁阵位移'),mm(21*s.shift)],[l('Vertical fraction','相对竖直振幅'),(s.shift*100).toFixed(0)+'%']];
 const light=[l('Photon energy','光子能量'),'21 eV'];
 if(i<=39)return [[l('Periods passed','通过周期数'),s.c.toFixed(2)+' / 28'],[l('Ideal axial K','等效 K'),SI.K.toFixed(3)],[l('Optical lead','累计滑移'),(s.c*SI.lambda).toFixed(1)+' nm']];
 return [[l('From source','距光源'),sourceX.toFixed(2)+' m'],[l('Path separation','轨道间距'),mm(Math.hypot(...s.photon.map((v,i)=>v-s.electron[i]))*1000)],light];
}
