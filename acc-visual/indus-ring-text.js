import {C,cell,lattice,ports,rho} from './indus-orbit.js';
import {RF,rfGain,chromatic,field,beamSize,rms,sync} from './indus-ring.js';
import {clamp,TAU} from './indus-time.js';
export const ringText={
 ringCoast:['The accumulated beam circulates','积累完成，电子绕环运行',
  'At 550 MeV the electron beam circulates clockwise from LS-1. Follow the three-bucket gap behind the last blue bunch. This 200 mA example uses an optional timing mode that fills buckets 1–288 without overlap and leaves three empty.',
  '积累结束后，电子以 550 兆电子伏从第一长直节顺时针绕行。沿最后一团蓝点往后看，可以追踪三个空桶形成的缺口。这个 200 毫安示例采用定时系统的一种可选模式，连续填满第 1 至 288 桶，彼此不重叠，末尾留 3 个空桶。','550 MeV · 200 mA'],
 ringCell:['Two bends in each of eight cells','八个单元，每个单元两次弯转',
  'Start at the centre of the injection straight. Two 22.5° dipoles turn the orbit through 45° before the next long straight. The quadrupole triplets on either side match the beam to the arc.',
  '从注入直节中心出发，两块各偏转 22.5° 的弯铁让电子在到达下一长直节前累计转向 45°。两侧各有三块四极磁铁，负责把束流与弧区的光学条件匹配起来。','8 × 45°'],
 ringBend:['Bend without accelerating','磁力改变运动方向',
  'At the first bend after LS-2 the grey line continues along the entrance tangent. A vertical magnetic field turns the electrons away from that line. The magnetic force acts across their motion, leaving their energy unchanged.',
  '经过第二长直节后的第一块弯铁时，灰线沿入口切线向前延伸。竖直磁场让电子逐渐偏离那条直线。磁力垂直于运动方向，本身不改变电子的能量。','DP-3 · 22.5°'],
 ringTriplet:['Three lenses inside the achromat','消色散段里的三块透镜',
  'A focusing quadrupole pushes horizontally displaced rays inward while spreading them vertically. The middle quadrupole reverses the roles. Two more triplets near the long straights control the beam size there.',
  '第一块四极磁铁把水平偏离的电子向内聚焦，同时让竖直方向的电子散开。中间的四极磁铁交换两者的作用。长直节两端另有两组三联透镜，用于调整直节内的束斑。','F–D–F'],
 ringChromatic:['Bring two momenta to one focus','让不同动量的电子聚到一起',
  'Inside the dispersive section, electrons of different momenta pass through different parts of a sextupole. Its effective focusing gradient changes with position. Watch two test rays approach the same focus as the correction grows.',
  '在有色散的区域，不同动量的电子通过六极磁铁的不同位置，感受到的等效聚焦梯度也不同。逐渐增加校正强度，两条试验轨迹的焦点就会互相靠近。','32 sextupoles'],
 ringClock:['Count the RF windows','一圈中的射频时间窗口',
  'The 505.812 MHz field completes 291 cycles between successive passages of a bunch. The grey ticks mark the available time slots. The number of occupied buckets depends on the fill.',
  '一个束团连续两次返回同一位置之间，505.812 兆赫的射频场完成 291 个周期。灰色刻度表示可以容纳束团的时间窗口，各桶是否被占用取决于填充方式。','h = 291'],
 ringRamp:['Raise the energy of the whole ring','让整环电子一起升能',
  'After accumulation the storage ring takes over acceleration. The cavities supply both the energy lost to radiation and a small surplus on every turn. The bending and focusing fields rise together as the electrons reach 2.5 GeV.',
  '积累完成后，储存环接过升能任务。射频腔每圈补回辐射损失，再多给一点能量。随着电子能量升到 2.5 吉电子伏，弯转场和聚焦场同步增强。','0.55 → 2.50 GeV'],
 ringField:['A stronger field holds the same orbit','磁场增强，弯转半径不变',
  'The electrons now carry about 4.55 times the injection momentum. To turn them through the same angle in the same magnet, the dipole field has grown from about 0.33 T to 1.50 T.',
  '此时的动量约为注入时的 4.55 倍。为了让电子在同一块弯铁内偏转相同角度，磁场已由约 0.33 特斯拉升至 1.50 特斯拉。','ρ ≈ 5.552 m'],
 ringLoss:['Add up the light emitted in one lap','累计一圈的辐射能损',
  'Each dipole sends photons along local tangents while the electron continues to turn. At 2.5 GeV the reference loss is 623 keV per electron per lap. At 200 mA this corresponds to nearly 125 kW of beam power.',
  '电子在每块弯铁中继续转弯，光子沿当时的切线飞出。2.5 吉电子伏时，每个电子每圈的参考能损为 623 千电子伏。按 200 毫安环流计算，对应的辐射功率接近 125 千瓦。','623 keV / turn'],
 ringPair:['Two cavities in LS-7','第七长直节的两只射频腔',
  'The fifth cavity was installed here in 2017 and the sixth in 2018. The alternating electric field acts along the axis. At a suitable arrival phase the bunch gains energy as it crosses each gap.',
  '第五只射频腔于 2017 年装在这里，第六只于 2018 年加入。交变电场沿束轴作用。束团在合适的相位到达时，每穿过一个加速间隙都能获得能量。','LS-7 · 2 RF'],
 ringQuartet:['Four more gaps in LS-8','第八长直节再过四道间隙',
  'One cell farther on, four cavities supply the rest of the energy. In the equal-share example all six together deliver 623 keV per turn. The beam arrives back at its starting energy after a complete lap.',
  '再走一个单元，电子经过另外四只射频腔。示例把增益平均分给六只腔，每圈合计补回 623 千电子伏。走完一圈后，电子回到起始能量。','LS-8 · 4 RF'],
 ringPhase:['Arrive on the falling RF slope','沿射频下降段比较到达相位',
  'Compare test electrons crossing one cavity at different phases. On the falling slope a later arrival receives less energy. The synchronous electron receives the share that balances its radiation loss.',
  '比较试验电子在不同相位穿过同一个腔时得到的能量。在下降段，晚到的电子获得的能量较少。同步电子获得的那一份正好用于补回辐射损失。','505.812 MHz'],
 ringFeedback:['Centre the orbit using 56 monitors','用 56 个位置探头校准轨道',
  'An electrical centre can be offset from a nearby magnetic centre. Measuring those offsets and steering the beam reduced the reported horizontal orbit error from 4.5 to 0.3 mm rms. The green curve shows the corrected orbit.',
  '探头的电学中心与附近磁铁的磁中心可能有偏差。测定偏差并进行轨道校正后，实测水平轨道误差的均方根由 4.5 毫米降至 0.3 毫米。绿色曲线表示校正后的轨道。','56 BPMs'],
 ringTune:['Switch to low-emittance optics','切换到低发射度光学',
  'Moderate-emittance optics leave more room for injection oscillations. At full energy the quadrupoles and sextupoles are adjusted together. RRCAT reports that this switch reduces the horizontal emittance from about 135 to 45 nm·rad.',
  '中等发射度光学为注入振荡保留较大的稳定运动范围。达到全能量后，四极和六极磁铁的励磁同步调整。按 RRCAT 报道，水平发射度可从约 135 降至 45 纳米·弧度。','135 → 45 nm·rad'],
 ringSpot:['Compare the two beam widths','在同一标尺下比较束斑',
  'Grey marks the earlier beam and green the narrower one. With equal beta functions and negligible dispersion, reducing emittance by a factor of three reduces the rms width to 58% of its former value.',
  '灰色轮廓表示调整前的束斑，绿色轮廓表示收窄后的束斑。若两者的贝塔函数相同，且色散可以忽略，发射度降至三分之一时，束斑均方根宽度降到原来的约 58%。','σₓ = √(βεₓ)'],
 ringLifetime:['Light while the current decays','在环流衰减时持续供光',
  'No new pulse is added during this example of user operation. The energy stays at 2.5 GeV while particles are lost. In 2025 the reported lifetime at 100 mA improved from about 55 h to 75 h after skew-quadrupole correction.',
  '这段供光过程中没有新脉冲加入。电子能量保持在 2.5 吉电子伏，粒子却在逐渐损失。2025 年采用斜四极校正后，在 100 毫安下报告的束流寿命从约 55 小时提高到 75 小时。','100 mA · 75 h'],
 ringLines:['Follow 20 operating beamlines','沿 20 条在役光束线追光',
  'The 2025 operation report lists 20 beamlines. Seventeen use bending magnets and three use undulators. The overview shows the front ends, with the downstream lengths shortened except on the BL-04 route.',
  '2025 年运行报告列出 20 条在役光束线，其中 17 条来自弯铁，3 条来自波荡器。总图展示这些线站的前端，除 BL-04 之外，远端长度均作压缩。','17 + 3'],
 ringPlanar:['Alternating poles in U1','U1 的交替磁极',
  'At LS-2 the upper jaw opens in the drawing. Successive poles steer the electrons alternately left and right. Radiation emitted along the axis in successive periods can add in phase at selected wavelengths.',
  '在第二长直节，图中移开上排磁极。电子经过交替排列的磁极，先后向左右偏转。各周期沿轴向发出的辐射能在特定波长上同相叠加。','U1 · 126.8 mm'],
 ringTuneGap:['Open the gap of U2','增大 U2 的磁极间隙',
  'At LS-3 a wider magnet gap weakens the field. The electron swings less from side to side. At fixed beam energy the first on-axis harmonic moves to a shorter wavelength and higher photon energy.',
  '到第三长直节后，增大磁极间隙会减弱磁场，使电子左右摆动的幅度减小。电子能量保持不变，轴向基波的波长缩短，光子能量升高。','U2 · 85.2 mm'],
 ringApple:['Shift two diagonal magnet rows','移动两排对角磁阵列',
  'U3 in LS-5 is an APPLE-II undulator with four magnet rows. A longitudinal shift of two diagonal rows adds a second transverse field component. The trajectory changes from a flat oscillation towards a helix.',
  '第五长直节中的 U3 是 APPLE-II 型波荡器，包含四排磁阵列。让对角的两排沿纵向移动，横向磁场就多出另一个分量。电子轨迹逐渐由平面摆动变成螺旋。','32 × 56.4 mm'],
 ringPolar:['See the electric field rotate','观察偏振电场旋转',
  'The centre line shows the optical axis. The orange helix traces the tips of electric-field vectors at successive positions. The violet vector rotates in one transverse plane for this ideal circular-polarization example.',
  '中线表示光轴。橙色螺旋连接同一时刻、沿光轴不同位置的电场矢量端点。这里取理想的圆偏振状态，紫色矢量在固定的横截面内旋转。','APPLE-II · BL-20'],
 ringTangent:['Trace light from the second dipole','回到第二块弯铁追踪切线光',
  'BL-04 collects light from a dipole. During the bend, each emission point sends radiation in a different direction. The straight orange rays separate from the curving electron path.',
  'BL-04 取用弯铁辐射。电子在磁场中转弯，每个发光点的出光方向都不同。沿直线运动的橙色光子逐渐离开继续弯转的电子轨道。','DP-2'],
 ringPort:['Choose the 10° tangent','选出 10° 切线方向',
  'Measure the turn from the entrance edge of DP-2. The first optical port is at 5°. The second, at 10°, feeds the imaging beamline BL-04. The electron still has 12.5° of bending left.',
  '从第二块弯铁的入口边缘量起，第一处光口在 5°，第二处在 10°。后者通往成像光束线 BL-04。光子离开后，电子在弯铁中还要继续转过 12.5°。','BL-04 · 10°'],
 ringFan:['The accepted fan leaves the ring','光束线接收一小片辐射扇',
  'BL-04 accepts about 5.5 mrad horizontally and 0.5 mrad vertically. The central ray stays tangent to the electron path. The model widens the fan eightfold so its edges can be seen.',
  'BL-04 水平接收角约 5.5 毫弧度，竖直约 0.5 毫弧度。中央光线保持在电子轨道的切线上。模型将辐射扇的张角放大八倍，便于看清边缘。','5.5 × 0.5 mrad']
};
export function ringReading(id,s,l=(en,zh)=>en){
 if(!s||!Object.hasOwn(ringText,id))return null;
 const E=[l('Beam energy','束流能量'),(1000*s.energy).toFixed(0)+' MeV'],I=[l('Ring current','环流'),s.current.toFixed(1)+' mA'];
 const B=[l('Dipole field','弯铁磁场'),s.field.toFixed(3)+' T'],r=[l('Bend radius','弯转半径'),rho.toFixed(3)+' m'];
 const x=[l('Along orbit','沿环位置'),(s.s%C).toFixed(2)+' m'],power=[l('Beam power lost','辐射功率'),s.power.toFixed(1)+' kW'];
 const eps=[l('Emittance','水平发射度'),s.emit.toFixed(1)+' nm·rad'];
 const angle=(j)=>clamp((s.s-lattice.B[j].s)/lattice.B[j].L+.5)*22.5;
 const site=[l('Source','光源点'),'DP-2'];
 switch(id){
  case 'ringCoast':return [E,I,x];
  case 'ringCell':return [[l('Cell length','单元长度'),cell.toFixed(2)+' m'],[l('Turn in cell 1','第一单元偏转角'),(angle(0)+angle(1)).toFixed(1)+'°'],x];
  case 'ringBend':return [B,r,[l('Angle turned','已转过'),angle(2).toFixed(2)+'°']];
  case 'ringTriplet':return [[l('Horizontal scale','水平尺度'),s.optics[0].toFixed(3)+' ×'],[l('Vertical scale','竖直尺度'),s.optics[1].toFixed(3)+' ×'],x];
  case 'ringChromatic':return [[l('Correction','校正比例'),(s.t*100).toFixed(0)+'%'],...[-1,1].map(k=>['δ = '+k+'%',chromatic(k*.01,s.t).toFixed(2)+' ‰'])];
  case 'ringClock':return [[l('Revolution','回转周期'),RF.ns.toFixed(2)+' ns'],[l('RF period','射频周期'),(1e3/RF.freq).toFixed(3)+' ns'],[l('Harmonic','谐波数'),'291']];
  case 'ringRamp':return [E,B,[l('Loss per turn','每圈能损'),s.loss.toFixed(1)+' keV']];
  case 'ringField':return [E,B,r];
  case 'ringLoss':return [[l('Emitted so far','本圈已辐射'),s.radiation.toFixed(1)+' keV'],[l('Full-turn loss','整圈能损'),'623 keV'],power];
  case 'ringPair':case 'ringQuartet':return [[l('Gaps crossed','已过间隙'),String(lattice.RF.filter(q=>q.s<=s.s).length)+' / 6'],[l('Restored','已补能量'),s.gain.toFixed(2)+' keV'],[l('Still needed','还需补回'),Math.max(0,623-s.gain).toFixed(2)+' keV']];
  case 'ringPhase':return [[l('Arrival phase','到达相位'),((sync+s.phase)*360/TAU).toFixed(1)+'°'],[l('Gain in one gap','单腔增益'),rfGain(s.phase).toFixed(1)+' keV'],[l('Synchronous gain','同步增益'),rfGain(0).toFixed(1)+' keV']];
  case 'ringFeedback':return [[l('Monitors','位置探头'),'56'],...s.orbit.map((q,j)=>[j?l('Vertical rms','竖直均方根'):l('Horizontal rms','水平均方根'),rms(q).toFixed(2)+' mm'])];
  case 'ringTune':return [E,[l('Optics change','光学切换进度'),Math.round(s.tune*100)+'%'],eps];
  case 'ringSpot':return [[l('Original width','原束宽'),beamSize(135).toFixed(3)+' mm'],[l('Final width','调整后束宽'),s.sigma.toFixed(3)+' mm'],[l('Width ratio','宽度比'),(s.sigma/beamSize(135)*100).toFixed(1)+'%']];
  case 'ringLifetime':return [[l('Time in store','储存时间'),s.hours.toFixed(1)+' h'],I,power];
  case 'ringLines':return [[l('Lines shown','已显示线站'),s.light+' / 20'],[l('Dipole ports','弯铁出光口'),String(ports.slice(0,s.light).filter(p=>!p.undulator).length)],[l('Undulators','波荡器光口'),String(ports.slice(0,s.light).filter(p=>p.undulator).length)]];
  case 'ringPlanar':return [[l('Straight','长直节'),'LS-2'],[l('Magnetic period','磁周期'),'126.8 mm'],[l('Beamline','光束线'),'BL-05']];
  case 'ringTuneGap':return [[l('Pole gap','磁极间隙'),s.gap.gap.toFixed(1)+' mm'],['K',s.gap.K.toFixed(2)],[l('First harmonic','轴向基波'),s.gap.eV.toFixed(1)+' eV']];
  case 'ringApple':return [[l('Row shift','磁排位移'),(s.ellipticity*14.1).toFixed(2)+' mm'],[l('Vertical scale','竖向振幅比'),s.ellipticity.toFixed(2)],[l('Periods','周期数'),'32']];
  case 'ringPolar':{const a=TAU*(1.9-2.1*s.f);return [['Eₓ / E₀',Math.sin(a).toFixed(3)],['Eᵧ / E₀',Math.cos(a).toFixed(3)],['|E| / E₀','1.000']];}
  case 'ringTangent':return [site,[l('Critical energy','临界能量'),(.665*2.5**2*field(2.5)).toFixed(2)+' keV'],r];
  case 'ringPort':return [site,[l('Bend angle','已转过'),angle(1).toFixed(2)+'°'],[l('Port separation','光口夹角'),'5°']];
  case 'ringFan':return [[l('From source','距光源点'),s.path.toFixed(2)+' m'],[l('Full width','水平全宽'),(5.5*s.path).toFixed(2)+' mm'],[l('Full height','竖直全高'),(.5*s.path).toFixed(2)+' mm']];
 }
}
