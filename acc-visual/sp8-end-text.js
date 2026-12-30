import {binTime,transit,BP as G,NFS as F,endStages} from './sp8-end.js';
const rows=[
 ['Separate one X-ray pulse','分辨单个 X 射线脉冲','BL35XU uses a 20 mm period undulator. In the H filling pattern, one isolated electron bunch produces a distinct X-ray pulse, separated from the neighbouring train.','BL35XU 使用周期为 20 mm 的波荡器。H 模式下，一个孤立电子束团产生独立的 X 射线脉冲，与邻近束团列分开。','H mode'],
 ['Use the quiet interval','利用脉冲间隙','Take the isolated pulse as the timing reference. A 1,486 ns gap leaves time to detect a weak delayed response. The display stretches time and compresses the pulse spacing in space.','以孤立脉冲为计时参考。1,486 ns 的间隙足以容纳微弱的延迟响应。图中放慢了时间，并压缩了脉冲间的空间距离。','1,486 ns'],
 ['Select the emission cone','截取辐射锥','The front end selects a narrow cone of hard X-rays. Follow the accepted rays into the optics hutch. The relay distances and beam width are schematic.','前端截取硬 X 射线锥中很窄的一部分。跟随通过的光线进入光学棚屋。图中输运距离和束宽作示意处理。','BL35XU'],
 ['Handle the heat load','处理热负荷','The first silicon crystal in the liquid-nitrogen-cooled monochromator diffracts a band near the iron resonance. The bright incoming beam deposits heat at this first stage.','液氮冷却单色器中的第一块硅晶体把铁共振能量附近的光衍射出去。强入射光在第一级产生热负荷。','Si(111)'],
 ['Restore a parallel beam','恢复平行出射','The second Si(111) reflection sends the selected band downstream along a parallel, vertically displaced path. Its spectral width still exceeds the nuclear linewidth by many orders of magnitude.','第二次 Si(111) 反射让选出的光沿平行且有高度差的路径前进。此时光谱宽度仍比核共振线宽大许多个数量级。','HHLM'],
 ['Choose an optical assembly','选择高分辨单色器','The BL35XU optics table provides six exchange stations for different energies and resolutions. One assembly moves onto the beam axis at a time.','BL35XU 的光学平台为不同能量和分辨率设置了六个换入位置。每次将一套高分辨单色器移到光轴上。','6 × HRM'],
 ['Move the iron setting in','移入铁共振配置','Here a nested silicon pair selects a band 3.5 meV wide around 14.4 keV. Narrowing the incident band reduces the number of non-resonant photons reaching the detector.','示例选用嵌套硅晶体，将 14.4 keV 附近的带宽收窄到 3.5 meV，以减少到达探测器的非共振光子。','3.5 meV'],
 ['Enter the outer channel','进入外层沟道','The first Si(511) reflection directs the beam into the inner crystal. The model follows the central ray at the Bragg angle. Crystal faces represent reflecting lattice planes.','第一处 Si(511) 反射把光导入内部晶体。模型按布拉格角跟随中心光线。图中的平面表示反射晶面。','Si(511)'],
 ['Approach backscattering','接近背散射','The inner Si(975) planes have a smaller spacing. Their larger Bragg angle makes a small relative change in photon energy correspond to a larger angular shift.','内层 Si(975) 晶面间距更小，布拉格角更大。相同的微小相对能量变化在这里对应更大的角度改变。','Si(975)'],
 ['Follow the folded segment','跟随折返光段','The beam now travels partly upstream. A second reflection from parallel Si(975) planes returns it to the direction it had on entering the inner channel.','光束此时部分折向上游。平行的另一组 Si(975) 晶面再次反射，让光恢复进入内层沟道时的方向。','2θ ≈ 161°'],
 ['Leave the outer channel','离开外层沟道','A final Si(511) reflection completes the nested path. This model chooses the channel separations so that the outgoing central ray rejoins the entrance axis.','最后一次 Si(511) 反射完成嵌套光路。模型选取一组沟道间隔，让出射中心光线回到入射轴上。','4 reflections'],
 ['Compare three scales','比较三种能标','The selected band is 3.5 meV wide. A natural width of about 4.7 neV is much smaller. A single pulse can excite both lines of the illustrative 75 neV doublet.','选出的带宽为 3.5 meV。核共振的自然线宽只有约 4.7 neV。一个脉冲能同时激发示例中相距 75 neV 的两条线。','meV · neV'],
 ['Focus with one bent mirror','用弯曲柱面镜聚焦','A platinum-coated mirror works at a grazing angle near 2.5 mrad. The cylinder curvature focuses across the mirror while the bender adjusts focusing along it.','镀铂柱面镜以约 2.5 mrad 的掠入射角工作。柱面曲率负责弧矢方向聚焦，弯曲机构调整子午方向聚焦。','Pt'],
 ['Arrive at NRS1','抵达 NRS1','The iron setting focuses about 3 m beyond the mirror, on the upstream table in NRS1. A representative beam is about 50 µm horizontally and 20–25 µm vertically.','铁共振配置的焦点在镜后约 3 m，位于 NRS1 上游光学平台。代表性光斑水平约 50 µm，竖直约 20–25 µm。','NRS1'],
 ['Illuminate a thin sample','照射薄样品','The yellow ellipse marks the approximate illuminated area. The example uses a thin, non-magnetic absorber containing iron-57 to isolate a two-line response.','黄色椭圆标出近似照明范围。示例采用含铁-57 的非磁性薄吸收体，以便单独观察两条共振线的响应。','⁵⁷Fe'],
 ['Locate resonant nuclei','找到共振原子核','A resonant photon can excite a nucleus without changing the vibrational state of the solid. The enlarged markers represent sites in the illuminated volume.','共振光子可以在不改变固体振动状态的情况下激发原子核。放大的标记表示受照体积内的共振位置。','14.4 keV'],
 ['Identify the transition','识别核跃迁','The iron-57 ground state has spin 1/2 and the excited level has spin 3/2. The vertical axis shows energy schematically. The much smaller level splitting is enlarged next.','铁-57 基态自旋为 1/2，激发态自旋为 3/2。竖直方向示意能量，接下来会放大小得多的能级分裂。','½ → ³⁄₂'],
 ['Resolve the doublet','分辨四极双线','An electric field gradient at the nucleus can split the excited state into two pairs. In this simplified case there is no magnetic splitting of the ground state.','核位置处的电场梯度可以让激发态分成两组能级。简化示例中，基态没有磁场引起的分裂。','ΔE = 75 neV'],
 ['Excite both components','同时激发两种分量','The same short pulse drives both resonant components. Their forward amplitudes start with a well-defined relative phase. The arrows mark allowed transition energies.','同一个短脉冲激发两个共振分量。它们在前向的振幅具有确定的初始相位关系。箭头标示允许的跃迁能量。','E₁ + E₂'],
 ['Recognize the prompt flash','辨认瞬发闪光','Electronic scattering and direct transmission arrive almost immediately. Their much stronger signal can obscure the delayed nuclear events near the start of the record.','电子散射和直接透射几乎立即到达。它们的信号强得多，可能遮住记录开头的延迟核散射事件。','t ≈ 0'],
 ['Follow delayed emission','跟随延迟发射','The natural mean lifetime is about 141 ns. With one isolated line in the thin-sample limit, the delayed intensity falls to 1/e of its initial value in one lifetime.','自然平均寿命约 141 ns。在薄样品的单线极限下，经过一个平均寿命，延迟强度降至初始值的 1/e。','τ ≈ 141 ns'],
 ['Track the relative phase','观察相对相位','Replay from excitation. The two coloured vectors represent complex amplitudes in a rotating frame. Their relative angle grows as ΔE t/ℏ. At half a beat period they point in opposite directions.','从激发时刻重新演示。两个彩色矢量表示旋转参考系中的复振幅。夹角按 ΔE t/ℏ 增长。经过半个拍频周期后，两者方向相反。','Δφ = π'],
 ['Add the amplitudes','相干叠加振幅','When the phase difference reaches 2π the two components reinforce again. The green vector shows their sum for an ideal coherent pair. Its squared length gives intensity.','相位差达到 2π 时，两个分量重新加强。绿色矢量表示理想相干双线的振幅和，长度的平方对应强度。','Δφ = 2π'],
 ['See the quantum beat','看见量子拍频','The relative phase keeps changing. The illustrative wave traces show interference in one common output channel. Finite contrast keeps the minima in the simulated count rate above zero.','相对相位继续变化。示意波形显示两种分量在同一输出通道内的干涉。有限反差使模拟计数率的谷值高于零。','T = h/ΔE'],
 ['Watch the forward direction','观察前向信号','In the forward direction, waves from different resonant sites can add coherently. The detector on the beam axis records their delayed response after each isolated pulse.','在前向，不同共振位置发出的波能够相干叠加。位于光轴上的探测器记录每个孤立脉冲后的延迟响应。','NFS'],
 ['Convert a photon to charge','把光子转为电荷','An absorbed X-ray deposits energy in the silicon avalanche photodiode. Mobile electrons and holes are created inside the active volume.','X 射线在硅雪崩光电二极管内被吸收并沉积能量，在灵敏区产生可移动的电子和空穴。','APD'],
 ['Amplify the charge','雪崩倍增','Carriers accelerate in the high-field region. Impact ionization produces additional electron–hole pairs, making a single arrival easier to register. The layer thicknesses are enlarged.','载流子在强电场区加速，碰撞电离产生更多电子和空穴，使单次到达更容易被记录。图中放大了各层厚度。','e⁻ + h⁺'],
 ['Assign a time tag','给事件记录时间','The pulse first crosses the threshold on its rising edge. Subtract the common 0.52 m flight time to reference this simulated event to the sample.','脉冲前沿首次越过阈值时生成时间戳。减去示例中 0.52 m 光程的共同飞行时间，得到相对样品激发的延迟。','Δt'],
 ['Reject early arrivals','排除过早的事件','Move the start of the analysis window beyond the prompt flash. This example opens at 20 ns. Events outside the window stay out of the fit.','把分析窗口的起点移到瞬发峰之后。示例在 20 ns 开窗，窗口外的事件不参与拟合。','t ≥ 20 ns'],
 ['Set the upper limit','设定结束时间','Close the window at 300 ns while still well inside the isolated gap. This choice balances the duration of the record against the falling number of late photons.','在 300 ns 结束记录，仍处于孤立脉冲间隙之内。这个选择兼顾了观测时长和晚到光子的计数水平。','20–300 ns'],
 ['Accumulate many pulses','累积多个脉冲','A single photon contributes to one delay bin. Repeating the exposure builds up the histogram. The model generates independent Poisson counts and shuffles the corresponding event times.','每个光子只贡献到一个延迟区间。反复测量后，直方图逐渐成形。模型生成独立泊松计数，再打乱相应事件的到达顺序。','15,155'],
 ['Read the time spectrum','读取时间谱','Each bar spans 2 ns. The peaks become smaller as the excited population decays, while the repeated spacing contains information on the energy difference.','每条柱宽为 2 ns。激发态数目逐渐衰减，峰值随之变小，重复出现的间隔则包含能级差信息。','2 ns'],
 ['Model the envelope','建立衰变模型','The green curve follows the mean decay. The orange curve includes the beat. The fit assumes a thin sample, a fixed lifetime and a known, constant background.','绿线跟随平均衰减，橙线还包括拍频变化。拟合假设样品足够薄、寿命固定，并且有已知的恒定背景。','exp(−t/τ)'],
 ['Try different splittings','尝试不同能级差','For each trial splitting, fit an overall scale and a cosine amplitude. If the trial frequency drifts out of step, the differences between bars and curve increase.','对每个候选能级差，分别求出整体尺度和余弦振幅。候选频率与数据逐渐错开时，柱形和曲线间的差别会增大。','25–155 neV'],
 ['Refine the minimum','细化误差最低点','Search a finer grid around the lowest residual. The energy step is a numerical choice. It does not represent a measured uncertainty.','在残差最低点附近用更细的网格重新搜索。搜索步长是数值设定，不能当作测量不确定度。','0.01 neV'],
 ['Read the beat period','读出拍频周期','One full cycle corresponds to 2π of relative phase. Use the period of the fitted oscillation. The decaying envelope can shift the locations of individual maxima.','一个完整周期对应 2π 的相位变化。这里使用拟合振荡的周期，衰减包络会影响单个峰顶的位置。','T'],
 ['Infer the energy separation','反推能级差','Dividing Planck’s constant by the fitted beat period yields the magnitude of the splitting. This intensity trace alone cannot tell which member of the pair is higher.','用普朗克常数除以拟合周期，得到能级差的大小。仅凭这条强度曲线无法判断哪一个分量对应较高能级。','h/T'],
 ['Check the inference','核对反演结果','The simulated lines were set 75 neV apart. Compare that value with the reconstructed interval. A thicker specimen can add multiple-scattering structure that this two-line model omits.','模拟双线预设相距 75 neV，可与反演间隔比较。样品较厚时还可能出现多重散射结构，这个双线模型没有包含它。','⁵⁷Fe · NFS']
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));
export function endReading(id,s,l){
 const {i,time,m,data,gate,fit}=s;
 const E=[l('Resonance','共振能量'),'≈ 14.4 keV'],B=[l('Bandwidth','带宽'),'3.5 meV'];
 const delay=[l('Time','时间'),time.toFixed(1)+' ns'],S=[l('Input split','预设能级差'),F.split+' neV'];
 const life=[l('Lifetime','平均寿命'),'141 ns'],A=[l('Gate','分析窗口'),gate.toFixed(0)+'–'+s.upper.toFixed(0)+' ns'],n=[l('Events','事件数'),String(m)];
 const theta=[l('Bragg angle','布拉格角'),((i<5?G.hh:i===8||i===9?G.inner:G.outer)*180/Math.PI).toFixed(2)+'°'];
 if(i<3)return [E,[l('Pattern','填充模式'),'H'],[l('Long gap','长间隙'),'1,486 ns']];
 if(i<5)return [E,['Si','(111)'],theta];
 if(i<7)return [E,B,[l('Exchange slots','换入位置'),'6']];
 if(i<11)return [E,['Si',i===8||i===9?'(975)':'(511)'],theta];
 if(i===11)return [E,B,[l('Natural width','自然线宽'),F.linewidth.toFixed(2)+' neV']];
 if(i<=14)return [E,[l('Incidence','掠角'),'2.5 mrad'],[l('Focus','镜后焦点'),'≈ 3 m']];
 if(i<=19)return [E,life,S];
 if(i<=23)return [delay,life,[l('Phase','相位差'),(s.theta/Math.PI).toFixed(2)+'π']];
 if(i===24)return [E,[l('Sample to APD','样品至探测器'),'0.52 m'],[l('Photon path','已走光程'),(1e3*(s.photonS-G.spot)).toFixed(1)+' mm']];
 if(i<=26)return [E,[l('Sensor','探测器'),'Si APD'],[l('Carrier markers','载流子示意数'),String(s.carriers)]];
 if(i===27)return [[l('APD tag','探测器时间戳'),s.hit?s.hit.raw.toFixed(3)+' ns':'—'],[l('Flight time','飞行时间'),transit.toFixed(3)+' ns'],[l('Sample delay','样品延迟'),s.hit?s.hit.t.toFixed(3)+' ns':'—']];
 if(i<=29)return [A,[l('Example tags','示例时刻'),String(s.samples.length)],[l('Accepted','通过门选'),String(s.samples.filter(v=>v.accept).length)]];
 if(i<=31)return [A,n,i===30?[l('Last delay','最新延迟'),s.hit?s.hit.t.toFixed(2)+' ns':'—']:[l('Bin centre','时间箱中心'),binTime(s.highlight).toFixed(0)+' ns']];
 if(i===32)return [[l('Trial','候选值'),fit.d.toFixed(2)+' neV'],life,[l('Background','每箱背景'),String(F.background)]];
 if(i===33||i===34)return [[l('Trial','候选值'),fit.d.toFixed(2)+' neV'],[l('RMS error','均方根误差'),fit.err.toFixed(2)],[l('Best so far','当前最佳'),s.best.d.toFixed(2)+' neV']];
 return [[l('Period','周期'),fit.period.toFixed(2)+' ns'],[l('Fitted split','反演能级差'),fit.d.toFixed(2)+' neV'],S];
}
