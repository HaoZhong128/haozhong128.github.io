import {laser,seedLine,pass,modulators,thz,transmitted,lolaKick,xuvPath,dumpPath} from './flash-seed.js';
import {fraction} from './flash-time.js';
export const seedText={
 halo:['Scrape off the halo','截去束晕',
 'The first part of the train stays on the straight FLASH1 axis. Quadrupoles match the 700 MeV beam to the narrow undulator gaps. The jaws intercept electrons far from the core.',
 '脉冲串的前一段沿直线进入 FLASH1。四极磁铁把 700 MeV 电子束匹配到波荡器的小间隙，准直器截去远离核心的电子。','FLASH1 · 700 MeV'],
 singleSeed:['One laser in UM2','用一束光调制电子',
 'Start with high-gain harmonic generation (HGHG). Only the second seed is on. A 300 nm pulse enters at the second chicane and exchanges energy with electrons in UM2. The energy ripple follows the phase of the light.',
 '先看高增益谐波产生（HGHG）模式。只打开第二束种子光。300 纳米的脉冲从第二个偏转段引入，在 UM2 中和电子交换能量，沿束团写出随光场相位变化的能量起伏。','HGHG · 300 nm'],
 tenth:['Resolve the tenth harmonic','分辨第十次谐波',
 'In CH3, higher-energy electrons take a shorter route. Teal columns count electrons in the moving window. Peaks grow as the energy ripple becomes a density modulation. A radiator tuned to the tenth Fourier component would emit at 30 nm. End this comparison at the radiator entrance.',
 '在 CH3 中，高能电子少走一段路。青色柱逐格统计电子数，能量起伏变成一串密度峰。若把下游辐射器调到第十次谐波，就能得到 30 纳米光。这个对照示例在辐射器入口结束。','300 nm / 10 = 30 nm'],
 coupleUV:['A new shot with two seeds','换一发，开启两束种子光',
 'Return to the entrance for echo-enabled harmonic generation (EEHG). The first four-dipole chicane lifts a fresh bunch over a mirror. A 343 nm pulse reflects along the original axis and meets the returning electrons.',
 '回到前端，切换至回声谐波产生（EEHG）模式。CH1 的四块弯铁让新束团从反射镜上方绕过。镜面把 343 纳米的种子光送到原轴线上，与回到轴线的电子相遇。','CH1 · 343 nm'],
 modOne:['Write the first ripple','写入第一重能量起伏',
 'In the first U84, the electron motion stays in step with the 343 nm wave. The laser spans about 500 fs. Its crest adds energy to one slice while another loses energy half a cycle later.',
 '第一台 U84 中，电子的横向运动与 343 纳米光场同步。这束种子光持续约 500 飞秒。某一切片的电子得能，错开半个光学周期的电子则失能。','UM1 · 27 × 84 mm'],
 overfold:['Fold the ripple into bands','把能量波折成细条纹',
 'CH2 gives electrons with different energies substantially different path lengths. The first ripple wraps into many narrow bands in longitudinal phase space. The central mirrors extract the first laser and introduce the second.',
 'CH2 让不同能量的电子走过不同长度的路径。第一重起伏在纵向相空间中反复折叠，形成密集的能量条纹。中间两块镜子分别引出第一束激光、引入第二束激光。','CH2 · 2.88 mm'],
 modTwo:['Bend the bands in UM2','第二束光弯折条纹',
 'The second seed is shorter, about 50 fs, and tunable from 297 to 317 nm. Set it to 300 nm. Only the overlapping slice acquires this second energy ripple. Notice how the stripes bend while their fine spacing survives.',
 '第二束种子光约 50 飞秒，波长可在 297 到 317 纳米间调节。这里取 300 纳米。只有重叠的切片得到第二重能量调制。条纹弯曲，先前的细结构依然存在。','UM2 · 300 nm'],
 echoBands:['Bring out the echo','让回声微聚束显现',
 'A weaker shear in CH3 lines up electrons from different bands. Teal columns count the same electrons as the two optical frequencies mix. In this example the chosen density component occurs at eleven times the second frequency minus the first.',
 'CH3 施加较弱的剪切，让不同条纹上的电子在纵向对齐。青色柱跟随同一组电子，显示两束光混频时的密度分布。这里选出的密度分量频率等于第二束光频率的 11 倍减去第一束光频率。','11ν₂ − ν₁ · 29.63 nm'],
 planar:['Start in three planar units','先经过三段平面波荡器',
 'Three U32 units precede the polarising radiators. Each has 61 full periods. The density modulation makes radiation from successive microbunches arrive in phase, building a linearly polarised extreme-ultraviolet field.',
 '三段 U32 位于可调偏振辐射器之前，每段有 61 个完整周期。相邻微束团辐射出的光同相叠加，逐步形成线偏振极紫外光场。','U32 · 3 × 61'],
 apple:['Four rows in each UE35','观察 UE35 的四排磁铁',
 'Each APPLE-III has four magnetic arrays. A relative shift between rows changes the horizontal and vertical field components. In the circular setting, the electron winds around the axis. The upper rows are cut away here.',
 '每段 APPLE-III 有四排磁铁。各排沿束流方向相对错动会改变水平和竖直磁场分量。在圆偏振设置下，电子绕轴做螺旋运动。画面剖开上方磁排。','UE35 · 70 × 35 mm'],
 polarisation:['Watch the electric field turn','观察电场方向旋转',
 'The six UE35 segments amplify the selected mode. Two orthogonal oscillations of equal amplitude with a quarter-cycle phase difference produce a rotating electric field. The orange helix represents that field, while light travels along the axis.',
 '六段 UE35 放大选定的辐射模式。两个垂直方向的电场等幅振荡，相位相差四分之一周期，合电场的方向随之旋转。橙色螺旋表示电场，光仍沿轴线传播。','6 × APPLE-III'],
 lola:['Read time as a sideways kick','用横向偏转读取时间',
 'LOLA sits after the radiators. Compare a diagnostic bunch at the RF zero crossing with a normal bunch. The head and tail receive opposite horizontal kicks. The diagnostic overlay fades and the transmitted bunch continues with the deflector off.',
 '辐射器下游的 LOLA 用于测量束团。诊断束在射频过零时到达，束头和束尾受到相反的水平偏转。诊断示意淡出后，继续跟随偏转腔关闭时通过的正常束团。','LOLA · 2.856 GHz'],
 separateXUV:['Separate light from charge','让光与电子分开走',
 'The extreme-ultraviolet pulse continues straight. Two dipoles turn the electrons by a total of 5° in the horizontal plane. The same electrons now head towards a separate, much longer-period undulator.',
 '极紫外脉冲沿原轴线直行。两块弯铁让电子在水平面内合计偏转 5°。刚才产生极紫外光的电子继续前进，进入另一台周期长得多的波荡器。','5° · XUV / e⁻'],
 terahertz:['Make a second, longer wave','再产生一束长波光',
 'A 400 mm magnetic period and strong field shift the resonance into the terahertz range. The 50 μm example corresponds to about 6 THz. The coherent fraction depends on fine structure within the bunch.',
 '磁场周期增至 400 毫米，配合更强的磁场，共振波长进入太赫兹波段。示例中 50 微米对应约 6 太赫兹。辐射的相干程度取决于束团内的细结构。','50 μm · 6 THz'],
 pit:['Bend into the dump pit','向下偏转进入收集井',
 'A vertical dipole sends the electrons down into the absorber. The terahertz pulse leaves along the tangent. The electron and photon paths are distinct even though both pulses came from the same bunch.',
 '一块竖直偏转磁铁把电子送入地下吸收体。太赫兹脉冲沿切线直行。两种光脉冲都来自这一束电子，此时电子已经完成任务。','e⁻ ↓ · THz →'],
 offsetMirrors:['Return to the XUV pulse','回到先前的极紫外光路',
 'Trace the earlier extreme-ultraviolet pulse through FL10. The first grazing mirror steers it sideways. The second restores the original heading, leaving the beam 400 mm off the original axis.',
 '回看先前产生的极紫外脉冲。进入 FL10 后，第一面掠入射镜让光向一侧偏转，第二面镜恢复原方向。出射光路与原轴线平行，横向相隔 400 毫米。','FL10 · 400 mm'],
 fl10:['Set the intensity for the hall','调节送往实验大厅的光强',
 'The FL10 gas attenuator is in the crossing through the PETRA III tunnel. Gas absorbs part of the pulse. Differential pumps confine the gas so the remaining light can travel on towards the Albert Einstein hall.',
 'FL10 穿过 PETRA III 隧道的一段兼作气体衰减器。气体吸收部分光子，差分抽气限制气体外逸。透过的光继续前往阿尔伯特·爱因斯坦实验大厅。','FL10 · Albert Einstein']
};
export function seedReading(id,s,l){
 const {x,i}=s,energy=[l('Beam energy','束流能量'),'700 MeV'],gain=[l('Relative power','相对功率'),(s.gain*100).toFixed(1)+'%'];
 const wavelength=[l('Selected mode','选定波长'),s.lambda.toFixed(2)+' nm'];
 if(i===0)return [energy,[l('Transmitted','通过比例'),(100*pass(x)).toFixed(1)+'%'],[l('Clear half-gap','半孔径'),'23 mm']];
 if([1,4,6].includes(i)){
  const first=i===4,u=modulators[first?0:1];
  return [[l('Seed wavelength','种子波长'),(first?'343':'300')+' nm'],[l('Energy swing','能量调制幅度'),(50*(first?s.m1*3:s.m2*(i===1?12:3))).toFixed(1)+' keV'],[l('Full periods','完整周期数'),Math.floor(fraction(x,u.begin,u.end)*27)+' / 27']];
 }
 if(i===2||i===7)return [wavelength,['|R₅₆|',(s.route.chicanes[2].r56*1e6).toFixed(1)+' μm'],[l('Bunching','聚束因子'),s.bh.toFixed(3)]];
 if(i===3)return [[l('Laser 1','第一束激光'),'343 nm'],[l('Pulse width','脉冲宽度'),'500 fs'],[l('Beam lift','轨道抬升'),s.point?(s.point[1]*1e3).toFixed(1)+' mm':'—']];
 if(i===5)return [['|R₅₆|',(laser.echoR[0]*1e3).toFixed(3)+' mm'],[l('Shear B₁','剪切量 B₁'),(s.c1*laser.B1).toFixed(2)],[l('Beam lift','轨道抬升'),(seedLine.at(x)[1]*1e3).toFixed(1)+' mm']];
 if(i===8)return [wavelength,[l('U32 segments','U32 段数'),s.modules.toFixed(2)+' / 3'],gain];
 if(i===9||i===10)return [[l('UE35 segments','UE35 段数'),Math.max(0,s.modules-3).toFixed(2)+' / 6'],[l('Polarisation','偏振'),l('Circular','圆偏振')],gain];
 if(i===11)return [['LOLA','2.856 GHz'],[l('Deflecting voltage','偏转电压'),(10*s.streak).toFixed(2)+' MV'],[l('Kick at +150 fs','+150 fs 偏角'),(s.streak*lolaKick(150)).toFixed(2)+' μrad']];
 if(i===12)return [[l('Bend angle','水平偏角'),(Math.abs(Math.atan2(seedLine.dir(x)[2],seedLine.dir(x)[0]))*180/Math.PI).toFixed(2)+'°'],[l('Separation','光电间距'),Math.abs(s.photon[2]-s.point[2]).toFixed(3)+' m'],wavelength];
 if(i===13)return [[l('Wavelength','共振波长'),'50 μm'],[l('Frequency','频率'),'6.00 THz'],[l('Full periods','完整周期数'),Math.floor(9*fraction(x,thz.begin,thz.end))+' / 9']];
 if(i===14)return [[l('Depth','下降距离'),Math.abs(dumpPath.at(s.x)[1]).toFixed(2)+' m'],[l('Electrons','电子'),s.point?l('Descending','向下偏转'):l('Absorbed','已吸收')],['THz',l('Straight','直行')]];
 if(i===15)return [[l('Horizontal offset','水平偏移'),(s.photon?s.photon[2]*1000:0).toFixed(1)+' mm'],[l('Mirror pair','镜对进度'),(s.photon?Number(x>xuvPath.points[1][0])+Number(x>xuvPath.points[2][0]):0)+' / 2'],wavelength];
 return [[l('Transmission','透过率'),(100*transmitted(s.drift)).toFixed(2)+'%'],[l('Optical depth','光学厚度'),(1.22*s.drift).toFixed(2)],wavelength];
}
