import {endStages} from './swiss-end.js';
const rows=[
 ["Follow Aramis","跟随 Aramis","The hard X-ray pulse continues beyond the Aramis undulator. At the dump bend electrons turn downward while photons continue straight.","硬 X 射线脉冲沿 Aramis 波荡器出口方向继续前进。在终止线弯铁处，电子束向下偏转，光子继续直行。","Aramis"],
 ["Measure each pulse","逐脉冲测量","A gas monitor collects charges on split electrodes. Their sum indicates pulse energy and their imbalance gives a position signal.","气体监测器用分区电极收集电荷。总和反映脉冲能量，左右或上下差异提供位置信号。","I₀"],
 ["A spectral sample","取样单发光谱","A thin grating can send a weak diffraction order toward a spectrometer while the main beam continues. This diagnostic is shown separately from the sample measurement.","薄光栅可以分出微弱的衍射级次送到光谱仪，主光束继续向前。这是单独演示的诊断功能。","PSSS"],
 ["Define the beam","限定光束","Four blades select the angular region that reaches the optics hutch. The incoming hard X-ray pulse still spans the SASE bandwidth.","四片挡板限定进入光学棚屋的角度范围。此时硬 X 射线脉冲仍保留自放大自发辐射的带宽。","SASE"],
 ["The central branch","中央支路","Bernina follows Aramis straight ahead in plan view. The beam is shifted vertically inside the optics hutch.","俯视时，Bernina 沿 Aramis 的中轴向前延伸。光束在光学棚屋内发生垂直偏移。","Bernina"],
 ["Full-band option","宽带选项","Two offset mirrors can lift a full-band pulse by 20 mm and restore its direction. This short comparison shows the broad-band setting.","两块偏移镜可以让宽带光束上移 20 mm，再恢复原方向。这一步短暂演示宽带设置。","OM · 20 mm"],
 ["Exchange the optics","切换光学元件","For the lattice experiment the mirrors move clear. The double-crystal monochromator enters instead, matching the same output height.","本次晶格实验需要把偏移镜移出光路，再换入双晶单色器，使出口高度保持一致。","OM → DCM"],
 ["Select 9 keV","选择 9 keV","The two Si(111) planes share a Bragg angle near 12.69°. The first reflection selects a narrow energy band and the second sends it straight ahead.","两块 Si(111) 晶体的布拉格角约为 12.69°。第一块反射出窄能带，第二块让光线恢复原方向。","Si(111)"],
 ["A narrow probe","窄带探测脉冲","The published experiment used approximately 50 fs X-ray pulses and a spectral window of about 1 eV. The pump pulse follows a separate path.","原实验采用约 50 fs 的 X 射线脉冲，将能带选到约 1 eV。泵浦光走另一条路径。","9 keV"],
 ["Move toward the focus","前往焦点","The long path carries monochromatic pulses from the optics hutch toward a pair of focusing mirrors near the sample.","单色脉冲通过长输运段，从光学棚屋前往样品附近的一对聚焦镜。","KB"],
 ["Vertical mirror","垂直聚焦镜","At 3.35 m upstream of the straight-beam reference, the first KB mirror raises the beam and focuses the vertical dimension.","以直通光样品位置为参考，第一块 KB 镜在上游 3.35 m 处抬升光束并完成垂直聚焦。","4 mrad"],
 ["Horizontal mirror","水平聚焦镜","The second mirror, 2.60 m upstream, acts in the perpendicular plane. At 4 mrad grazing incidence each mirror turns the beam by about 8 mrad.","第二块镜位于参考点上游 2.60 m，在正交平面聚焦。每块镜的掠角取 4 mrad，光线偏转约 8 mrad。","KB-H"],
 ["Diamond windows","金刚石隔离窗","The upstream diagnostics sit between thin diamond windows. The transmitted hard X-rays continue toward the sample.","上游诊断部分位于两片薄金刚石窗之间。穿过窗口的硬 X 射线继续前往样品。","C"],
 ["Tag the arrival time","标记单发到达时间","A chirped optical pulse crosses a foil. X-rays reduce transmission partway through the pulse. The reader locates the edge in the transmitted spectrum for each shot.","不同颜色的光先后抵达薄膜。X 射线到达后，透过率下降。光谱读出器逐发定位这个突变边缘。","Δt"],
 ["Adjust the probe intensity","调节探测光强","Attenuator targets control how much X-ray energy reaches the sample. The analysis below divides each exposure by its own incident monitor reading.","衰减片调节到达样品的 X 射线能量。后续分析用每次曝光对应的入射监测读数做归一化。","I₀"],
 ["The infrared route","中红外光路","A separate mid-infrared pulse lasts about 150 fs and is centered at 18 THz. Its bandwidth overlaps a 17 THz Ti–O stretching mode.","另一束中红外泵浦脉冲持续约 150 fs，中心频率为 18 THz。它的频带覆盖约 17 THz 的钛氧伸缩模。","18 THz"],
 ["A hole through the mirror","镜面中央的通孔","The off-axis parabola focuses the infrared beam. The X-rays pass through its bore, so both pulses can reach the same position.","离轴抛物面镜把中红外光聚焦。X 射线从镜上通孔穿过，让两种脉冲到达同一位置。","IR + X"],
 ["One illuminated region","照射同一区域","The focused infrared cone surrounds the X-ray axis. Spatial overlap ensures that the probe samples the excited material.","聚焦的红外光锥环绕 X 射线光轴。空间交叠使探测光能够测到受激区域。","IR → X"],
 ["Keep the crystal cubic","维持立方相","A cold nitrogen jet holds the SrTiO₃ crystal near 135 K, above the structural transition. Neighboring oxygen cages can still fluctuate in opposite senses.","低温氮气流把钛酸锶晶体保持在约 135 K，高于结构相变温度。相邻氧八面体仍然可以发生反向转动涨落。","135 K"],
 ["Shared corners","共用顶点","Each purple Ti atom is surrounded by six red oxygen atoms. Adjacent octahedra share the oxygen at their common corner. The green sites represent Sr.","每个紫色钛原子由六个红色氧原子包围。相邻八面体共用顶点的氧原子，绿色位置代表锶。","TiO₆"],
 ["Drive a stretch","激发钛氧伸缩","The infrared field drives relative Ti and O motion close to the [001] direction. The magnified displacement shows a fast vibration within the pump envelope.","红外电场激发钛和氧接近 [001] 方向的相对运动。放大的位移展示泵浦包络内的快速振动。","17 THz"],
 ["Alternating rotations","相邻八面体反向转动","A slower antiferrodistortive fluctuation rotates adjacent octahedra in opposite senses. The alternating sign gives the R point its sensitivity to these motions.","较慢的反铁畸变涨落使相邻八面体沿相反方向转动。交替变化的符号使 R 点对这种运动敏感。","AFD"],
 ["Measure a variance","测量涨落方差","Opposite displacements can average to zero while their squares remain positive. Diffuse intensity near R tracks a mean-square fluctuation. The animation shows one representative motion.","相反位移的平均值可以为零，平方平均值却为正。R 点附近的漫散射追踪均方涨落，动画只画出代表性运动。","⟨u²⟩"],
 ["Change the delay","改变两束光的时差","Negative delay lets the X-rays arrive first. At positive delay they probe the lattice after excitation. These are separate exposures.","延迟为负时 X 射线先到，延迟为正时探测的是激发后的晶格。不同延迟对应不同曝光。","tₓ − tᵢᵣ"],
 ["A femtosecond probe","飞秒快照","Hold the delay fixed for one shot. The red infrared packet excites the crystal first. The blue X-rays arrive later and scatter from the excited region.","固定这一发的延迟。红色中红外脉冲先激发晶体，蓝色 X 射线随后到达并从激发区域散射。","50 fs"],
 ["Align the R point","把 R 点转入衍射条件","The published R point is (3.5, 2.5, 1.5). At 9 keV the cubic model places its elastic scattering direction about 107° from the incident ray.","论文的 R 点为 (3.5, 2.5, 1.5)。在 9 keV 下，立方模型给出的弹性散射方向与入射光夹角约为 107°。","R"],
 ["A grazing exit","掠出射几何","The signal leaves about 1.5° above the surface. The shallow escape geometry favors the pumped near-surface region.","信号从样品表面上方约 1.5° 的方向射出。小掠出角使测量更偏向受到泵浦的近表面区域。","1.5°"],
 ["Detect diffuse intensity","探测漫散射","A JUNGFRAU pixel detector 100 mm away records a localized diffuse feature around R and a broader feature near M.","距样品 100 mm 的 JUNGFRAU 像素探测器记录 R 点附近集中的漫散射和 M 点附近更宽的信号。","100 mm"],
 ["Locate the sample horizon","辨认样品边界","A ray tangent to the wafer defines a sharp boundary on the image. On the other side the model includes a diffuse air background.","与晶片表面相切的方向在图像上形成清晰边界。边界另一侧的模型加入了空气散射本底。","JUNGFRAU"],
 ["Integrate the R region","积分 R 点区域","Sum a fixed disk of detector bins around R. Changes in the integrated signal follow fluctuations of the alternating octahedral rotations.","把 R 点周围固定圆形区域内的探测单元相加。积分信号的变化反映交替转动涨落。","R"],
 ["Compare with M","与 M 点对照","A larger disk includes the broader diffuse feature near M. This control has only a small, slow increase in the model.","用更大的圆形区域覆盖 M 点附近的宽散射峰。模型中这个对照信号只缓慢增加少许。","M"],
 ["Subtract the background","扣除本底","Bins away from both features estimate the local background. Subtract that mean times the number of bins in each region.","在两个散射斑以外选取单元估计当地本底。每个区域扣除本底平均值乘以该区域单元数。","ΣI − nB"],
 ["Compare pump on and off","比较开泵和关泵","Normalize each background-subtracted integral to its incident monitor. Divide the pumped result by the unpumped reference at the same setting.","本底扣除后的积分先除以对应入射监测值，再用开泵结果除以同一设置下的关泵参照。","Iₒₙ / Iₒff"],
 ["Correct the delay","校正实际延迟","Add the measured shot timing error to the nominal delay. Each point moves horizontally to its actual sampling time.","把逐发到达时间的偏差加到名义延迟上，让每个点沿横轴移动到实际取样时刻。","t + Δt"],
 ["Assemble the trace","拼接时序","The synthetic R signal first rises, then oscillates about a lower level. The broader M signal changes slowly.","合成 R 信号先升高，随后围绕较低水平振荡。更宽的 M 信号只缓慢变化。","R / M"],
 ["Compare the two regions","对比两个区域","The different trends remain after identical monitor normalization. The model assigns the pronounced decrease specifically to R.","同样的监测归一化之后，两条曲线仍有不同趋势。模型把明显的长期降低设在 R 点。","I(t) / I₀"],
 ["Fit a damped response","拟合衰减振荡","Scan the trial frequency. At each frequency fit the slow suppression and oscillation amplitudes, keeping both decay times fixed. The smallest residual selects the variance frequency.","扫描试探频率。每次固定两项时间常数，拟合缓慢抑制项和振荡项的幅度。残差最小时得到方差振荡频率。","RMS"],
 ["Why half the frequency?","为什么频率要减半","A squared displacement has a component at twice the vibration frequency. Within a single-mode variance model, 0.78 THz therefore corresponds to a 0.39 THz mode.","位移的平方包含振动频率两倍的分量。在单模方差模型下，0.78 THz 的信号对应 0.39 THz 的振动模。","2f"],
 ["A change in fluctuations","涨落发生变化","The synthetic trace illustrates suppression of rotational fluctuations. This observation alone cannot establish static ferroelectric order. The two frequencies are demonstration inputs.","合成曲线演示转动涨落受到抑制。仅凭这项观测无法确立静态铁电有序。图中的频率用于示范。","Bernina"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));

export function endReading(id,s,l){
 const {i,row,fit,time,data}=s;
 const e=[l('Probe','探测光'),'9 keV'],w=[l('Bandwidth','带宽'),'≈ 1 eV'],x=[l('X-rays','X 射线'),'≈ 50 fs'],ir=[l('Pump','泵浦'),'≈ 150 fs'];
 const t=[l('Delay','延迟'),time.toFixed(3)+' ps'],angle=[l('Grazing exit','掠出角'),'1.5°'];
 const R=['R',row.R.toFixed(3)],M=['M',row.M.toFixed(3)];
 if(i<7)return [e,x,[l('Offset','偏移'),'20 mm']];
 if(i<10)return [e,w,[l('Bragg angle','布拉格角'),'12.69°']];
 if(i===13)return [[l('Edge pixel','边缘像素'),row.timing.x.toFixed(2)],[l('Reference','基准像素'),'80'],['Δt',row.timing.fs.toFixed(1)+' fs']];
 if(i===24)return [t,[l('Clock','当前时刻'),s.shot.fs.toFixed(1)+' fs'],x];
 if(i<15)return [e,w,[l('KB angle','KB 掠角'),'4 mrad']];
 if(i<19)return [ir,x,[l('Pump center','泵浦中心'),'18 THz']];
 if(i<=22)return [[l('Crystal','晶体'),'SrTiO₃'],[l('Temperature','温度'),'135 K'],i===20?['Ti–O','17 THz']:['AFD',l('Fluctuating','涨落')]];
 if(i<=24)return [t,x,ir];
 if(i<=28)return [angle,['2θ','106.93°'],[l('Distance','距离'),'100 mm']];
 if(i<=31)return [['R',row.on.sizes[1].toString()],['M',row.on.sizes[2].toString()],[l('Background','本底'),row.on.bg.toFixed(1)]];
 if(i===33)return [[l('Set delay','名义延迟'),row.delay.toFixed(2)+' ps'],['Δt',(row.dt*1000).toFixed(1)+' fs'],t];
 if(i<36)return [R,M,t];
 if(i===36)return [[l('Trial','试探频率'),fit.f.toFixed(3)+' THz'],['RMS',fit.err.toFixed(4)],[l('Best frequency','最佳频率'),data.best.f.toFixed(3)+' THz']];
 return [[l('Variance','方差频率'),fit.f.toFixed(3)+' THz'],[l('Mode','振动模'),(fit.f/2).toFixed(3)+' THz'],[l('Late change','晚时变化'),(fit.A*100).toFixed(1)+'%']];
}
