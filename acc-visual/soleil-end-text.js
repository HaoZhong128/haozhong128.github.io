import {endStages,sampling as S,features,transmission} from './soleil-end.js';
const rows=[
 ['A broad band of vacuum ultraviolet','一整段真空紫外光','The HU640 undulator supplies vertically polarized light around 100 nm. This example follows the Fourier-transform branch of DESIRS. It accepts a band about 7% wide.','HU640 波荡器提供以 100 nm 为中心的竖直线偏振光。这里跟随 DESIRS 的傅里叶变换支路，保留约 7% 的带宽。','VUV'],
 ['Define the angular acceptance','限定接收角','A water-cooled copper aperture selects a square patch of the emission cone. At about 20 m from the source, 13 mm corresponds to an angular width of 0.65 mrad.','水冷铜光阑从辐射锥中截取一块方形区域。距光源约 20 m 处的 13 mm 开口，对应约 0.65 mrad 的角宽。','13 × 13 mm'],
 ['Remove heat at M1','第一面镜承担热负荷','The cooled plane silicon mirror takes the heat load and turns the useful light horizontally. The incidence angle of 70° is measured from the surface normal.','冷却的平面硅镜承受热负荷，让有用的光束在水平面内转向。70° 入射角以表面法线为基准。','M1'],
 ['Separate light from the direct path','把有用光从直通路径上移开','M2 redirects the beam parallel to its original direction and focuses it into a gas filter. A tungsten block on the original axis intercepts unwanted penetrating radiation.','环面镜 M2 让光束回到与原方向平行的路径，并将光聚焦到气体滤光器。原轴线上的钨块拦截穿透性较强的辐射。','M1 + M2'],
 ['Check the beam position','检查光束位置','A retractable detector divides the signal into quadrants. An imbalance reveals a shift. The detector moves back out of the way for continuous transmission.','可移入的探测器把信号分成四个象限。比较各象限的读数可以发现光束偏移。测完后探测器退出光路。','26.8 m'],
 ['Suppress high harmonics','压低高次谐波','A separate gas filter attenuates higher harmonics. The fundamental reaches the next aperture. The nitrogen sample used for spectroscopy sits much farther downstream.','独立的气体滤光器削弱高次谐波，基频光继续进入下一道光阑。用来测光谱的氮气样品还在更远的下游。','28.5 m'],
 ['Set the accepted source area','选择有效光源范围','Four independent blades define the accepted beam. Restricting the source in one dimension can improve the spatial coherence needed to overlap two parts of a wavefront.','四片独立叶片限定通光范围。适当限制一个方向的光源尺寸，有助于提升该方向的空间相干性，让两部分波前形成干涉。','33.4 m'],
 ['Keep the bandwidth','保留宽带照明','One scan can encode many wavelengths together. The light for the Fourier-transform spectrometer branches off before the grating monochromator used by the other stations.','一次扫描可以同时编码许多波长。傅里叶变换光谱仪在其他站所用的光栅单色器之前分光。','FTS'],
 ['Turn into the FTS branch','转入傅里叶光谱支路','The inserted MTF mirror turns the beam by 40°. Its two curvatures control focusing in the horizontal and vertical planes separately.','移入的 MTF 环面镜把光束转过 40°。两个方向上的曲率分别控制水平和竖直聚焦。','MTF'],
 ['Enter the sample chamber','进入样品腔','The 1.6 m vacuum chamber can accommodate several sample environments. Here the light crosses a windowless nitrogen cell before reaching the interferometer.','这座长 1.6 m 的真空腔能容纳多种样品环境。此处的光先穿过无窗氮气池，再进入干涉仪。','44 m'],
 ['Look through the capillaries','穿过毛细通道','The beam passes through rectangular passages. These limit gas flow towards the neighbouring chambers while keeping the optical path open. The pumps remove escaping gas.','光束依次穿过矩形通道。它们在保持光路通畅的同时限制气体流向相邻真空腔，逸出的气体由泵抽走。','4 × 15 cm'],
 ['Resolve the gas sample','观察气体样品','A pair of coloured dots represents one nitrogen molecule. The enlarged dots show motion in a dilute gas. Light propagates through the gas without crossing a solid window.','每对彩点代表一个氮分子。放大的彩点示意稀薄气体中的运动。光直接穿过气体，无须通过固体窗片。','N₂'],
 ['Select a transition','选中一种跃迁','At specific photon energies a molecule can change its electronic, vibrational and rotational state. Three example R(0) lines begin in the same J = 0 ground level.','在特定光子能量下，分子的电子、振动和转动状态可以改变。示例中的三条 R(0) 线都从基态 J = 0 能级出发。','R(0)'],
 ['Read what passes through','看哪些光能通过','More light is lost near an absorption line. The transmitted spectrum equals the source spectrum times a transmission factor. The three bands have deliberately enlarged widths here.','吸收线附近损失的光更多。透射光谱等于光源谱乘以透射率。示例特意放大了三条谱线的宽度。','I = I₀ T'],
 ['Locate the vertical focus','找到竖直焦点','The beam narrows vertically at a horizontal entrance slit 400 µm high, 2.4 m from MTF. The horizontal focus lies beyond the detector along the folded optical path.','距 MTF 约 2.4 m，高 400 µm 的水平入射狭缝处形成竖直焦点。沿着折返光路看，水平焦点在探测器之后。','400 µm'],
 ['Illuminate both reflectors','同时照亮两块反射镜','The light reaches two adjacent optical blocks. Two strips of colour now identify the upper and lower parts taken from the same wavefront.','光束射向相邻的两块光学反射组件。两种颜色分别标出同一波前的上下两部分。','1.3 m'],
 ['Divide the wavefront','分割波前','A 100 µm gap separates the two roof reflectors. Each intercepts one part of the VUV beam. This arrangement works without a transmitting VUV beam splitter.','两块屋脊镜之间留出 100 µm 间隙，各自接收一部分真空紫外光。这种几何结构无需透射式真空紫外分束器。','100 µm'],
 ['Follow the fixed roof','跟随固定屋脊镜','Two silicon carbide surfaces meet at a right angle. The upper beam undergoes two reflections near 45° incidence. A small tilt points it towards the common detector.','两块碳化硅反射面呈直角。上半束光以约 45° 入射，经历两次反射。镜组略微倾斜，让光指向公共探测器。','VUV-F'],
 ['Follow the moving roof','跟随移动屋脊镜','The lower pair of surfaces sends its beam back alongside the incident light. Translating this roof changes the length of the return path as well as the incoming path.','下方的一对镜面让光沿入射光旁边返回。平移这块屋脊镜，会同时改变去程和回程的长度。','VUV-M'],
 ['Double the travel','位移变成两倍光程差','Move the scanning roof by a distance x along the beam. Each leg of the path lengthens by x. The detector sees a change of 2x in optical path difference.','沿着光束方向把移动镜推远 x。去程和回程各增长 x，探测器处的光程差随之改变 2x。','OPD = 2x'],
 ['Track the back surface','跟踪反射镜背面','A stabilized helium–neon laser reflects repeatedly between the back of the moving block and a reference optic. This red signal measures travel on a separate optical path.','稳频氦氖激光在移动镜背面与参考光学元件之间多次反射。红光沿独立路径测量镜组位移。','He–Ne'],
 ['Trigger at equal intervals','按等光程差采样','The visible interferometer supplies sampling triggers. For the published 11-reflection configuration, consecutive VUV readings are about 28.94 nm apart in optical path difference.','可见光干涉仪提供采样触发信号。按论文中 11 次反射的设置，真空紫外信号每隔约 28.94 nm 光程差采样一次。','p = 11'],
 ['Recombine the beams','让两束光重新相遇','The two returning beams overlap after about 1.3 m. The small tilt makes the spatial fringes wider than the sampling slit. Colour distinguishes the paths.','两束返回光在约 1.3 m 后重合。小倾角使空间条纹比取样狭缝更宽。颜色用于分辨两条光路。','1.3 m'],
 ['Sample part of a fringe','只取条纹的一小部分','A horizontal slit 50 µm high sits just ahead of the photodiode. It limits averaging over adjacent light and dark fringes.','在光电二极管前紧贴一条高 50 µm 的水平狭缝，用来减少相邻亮纹和暗纹相互平均的影响。','50 µm'],
 ['Read the silicon diode','读取硅光电二极管','The diode averages the admitted strip. For a 100 nm wave, this model retains 97.5% fringe contrast. The trace includes the dark and constant signals.','二极管对进入狭缝的光做空间平均。100 nm 波长下，模型保留约 97.5% 条纹反差。读数还包含暗电平和恒定分量。','AXUV'],
 ['Watch a fringe pass','观察条纹扫过狭缝','As the mirror moves, a bright band gives way to a dark one. At the centre wavelength a 50 nm mirror movement adds one VUV cycle to the path difference.','镜面移动，亮纹和暗纹轮流经过狭缝。对中心波长而言，镜面移动 50 nm 就能让光程差增加一个真空紫外周期。','100 nm'],
 ['Resolve a fast oscillation','分辨快速振荡','One wavelength produces a cosine as a function of optical delay. Shorter wavelengths oscillate faster. The detector adds the contributions from all wavelengths.','对单一波长，干涉强度随光程差呈余弦变化。波长越短，振荡越快。探测器把所有波长的贡献加起来。','cos(2πσδ)'],
 ['See the central burst','观察中心强峰','Near zero path difference, all wavelengths reinforce each other. As delay increases, the broad source band rapidly loses phase alignment and its strong central burst decays.','光程差接近零时，各个波长的干涉贡献同相相加。光程差增大后，宽带光很快失去相位一致性，中心强峰迅速衰减。','δ ≈ 0'],
 ['Magnify the weak tail','放大干涉图的微弱尾部','Narrow absorption features leave oscillations over longer delays. Compare the sample trace with the empty-cell trace on the enlarged scale. Their difference carries spectral detail.','窄吸收特征会在较大光程差处留下振荡。放大后对照样品和空池曲线，两者之差保留了光谱细节。','N₂'],
 ['Complete the delay scan','完成光程差扫描','This shortened demonstration records 16,385 nonnegative delays, including zero. The display compresses delay and amplitude to retain the weak tail. The actual instrument can scan much farther to resolve much narrower features.','简化扫描记录 16,385 个非负光程差点，其中包含零点。显示面板压缩延时和幅值，以保留较弱的尾部。真实仪器可扫描更长的光程差，分辨更窄的谱线。','δₘₐₓ'],
 ['Prepare both records','整理两次测量','Subtract the model dark and constant signals from each scan. Under the zero-phase assumption, reflect the one-sided trace about the origin to form an even interferogram. The panel keeps the compressed scales.','分别扣除样品与参考扫描中的模拟暗电平和恒定信号。在零相位假设下，把单边记录关于零点镜像成偶对称干涉图。显示面板沿用压缩坐标。','±δ'],
 ['Recover the spectrum','恢复光谱','A Fourier transform measures how strongly each oscillation is represented. Transform the sample and empty-cell records separately. Correct the known slit response on the same wavenumber grid.','傅里叶变换量出每种振荡的贡献。分别变换空池和氮气样品的记录，在同一组波数上校正狭缝平均效应，得到两条光谱。','FFT'],
 ['Divide by the reference','除以参考光谱','Divide sample intensity by the empty-cell intensity. This removes the smooth source envelope. The model excludes points where the reference signal is too small.','将样品谱除以空池谱，消去平滑的光源包络。参考信号过弱的采样点会被排除。','T = I / I₀'],
 ['Turn dips into peaks','把吸收谷变成峰','Taking the negative natural logarithm of transmission gives optical depth. Measuring an absolute absorption cross section also requires a calibrated molecular column density.','对透射率取负自然对数得到光学厚度。要进一步求绝对吸收截面，还需要标定分子柱密度。','τ = −ln T'],
 ['Compare short and long scans','比较长短扫描','Truncating both interferograms to their first 120 samples broadens the recovered features. Restoring the delayed oscillations sharpens them. Both traces use the same incident band.','样品和参考干涉图均只保留前 120 个采样点，恢复出的谱线会变宽。补回较大光程差处的振荡，谱线重新变窄。两次计算使用相同的入射波段。','120 ↔ 16,385'],
 ['Estimate the line centres','估计谱线中心','Find local maxima in optical depth and fit three neighbouring log values to a parabola. The example uses three published R(0) positions and synthetic Gaussian widths.','先寻找光学厚度的局部极大值，再用峰顶附近三个点的对数拟合抛物线。示例采用论文给出的三条 R(0) 位置和合成高斯宽度。','b(v′) ← X(0)'],
 ['Compare successive intervals','比较相邻谱线间隔','These three transitions start in the same lower level. Subtracting the fitted wavenumbers gives the separation of successive upper levels in this selected set.','三条跃迁从同一下能级出发。把拟合波数两两相减，可以比较这组跃迁中相邻上能级的间隔。','Δσ'],
 ['Connect delay and spectrum','从光程差回看吸收谱','A travelling mirror and one diode recover multiple absorption features at once. The three selected lines illustrate the measurement. The full nitrogen spectrum contains additional rotational structure.','一块移动镜与一个二极管能同时恢复多条吸收特征。这里选三条线演示测量过程。完整的氮气谱还含有更多转动结构。','N₂ · FTS']
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));
export function endReading(id,s,l){
 const {i,s:x,k,j,move,opd,data,q,pos,bin,volts}=s;
 const E=[l('Photon energy','光子能量'),S.E.toFixed(3)+' eV'],d=[l('Optical path','光程'),x.toFixed(2)+' m'];
 const a=[l('Wavelength','中心波长'),'100 nm'],W=[l('Window','带宽'),'≈ 7%'],u=[l('Mirror shift','镜面位移'),(move*1e6).toFixed(3)+' µm'];
 const delta=['OPD',(opd*1e4).toFixed(3)+' µm'],J=[l('Sample index','采样序号'),String(j)],read=[l('Signal','相对信号'),volts.toFixed(6)];
 const v=[l('Wavenumber','波数'),Math.round(bin*S.ds)+' cm⁻¹'];
 if(i<=9)return [d,E,i===0||i===7||i===8?W:a];
 if(i<=11)return [d,[l('Sample','气体'),'N₂'],[l('Chamber','腔体长度'),'1.6 m']];
 if(i<=13)return [['v′',String(k)],['R(0)',features[k].toFixed(2)+' cm⁻¹'],['T',transmission(features[k]).toFixed(3)]];
 if(i<=16)return [d,[l('Entrance','入射狭缝'),'400 µm'],[l('Roof gap','镜间隙'),'100 µm']];
 if(i<=20)return [u,delta,[l('Reflections','单臂反射'),'2']];
 if(i===21)return [J,delta,[l('Step','采样步长'),(S.dx*1e7).toFixed(2)+' nm']];
 if(i<=24)return [d,[l('Exit slit','取样狭缝'),'50 µm'],read];
 if(i<=30)return [J,delta,read];
 if(i===31)return [v,['I₀',data.B.spectrum[bin].toFixed(4)],['I',data.A.spectrum[bin].toFixed(4)]];
 if(i<=34)return [v,['T',data.bands[bin].toFixed(4)],['τ',data.tau[bin].toFixed(4).replace(/^-0\.0000$/,'0.0000')]];
 return [['R(0) · v′ = '+k,data.lines[k].x.toFixed(2)+' cm⁻¹'],['Δσ₀₁',data.gaps[0].toFixed(2)+' cm⁻¹'],['Δσ₁₂',data.gaps[1].toFixed(2)+' cm⁻¹']];
}
