import {SSRL,critical} from './ssrl-ring-orbit.js';
export const ssrlText={
 "ssrl-measure":["The new bunch clears the wall","新束越过薄壁","The 2019 Lambertson brought the incoming electrons closer to the closed orbit. The first pickup sees two centroids only 7 mm apart in this design example.","2019 年更换的兰伯森磁铁让入射束更靠近闭合轨道。设计示例中，第一处探头看到两束电子的束心仅相隔 7 mm。","20.5 mm"],
 "ssrl-qf":["The first focusing lens","首块聚焦透镜","Watch the blue stored beam and the orange injected charge enter QF off axis. Its gradient acts more strongly at larger offset.","蓝色储存束和橙色注入束都偏轴进入 QF。离轴越远，磁场梯度带来的偏转越强。","QF"],
 "ssrl-correct":["A local steering trim","局部轨道微调","Two independent steering components can change the horizontal and vertical slopes. Their excursions are enlarged here.","两个独立的校正分量分别改变水平和垂直轨迹的斜率。图中将校正幅度放大。","H / V"],
 "ssrl-qd":["The second lens","第二块透镜","QD exchanges the focusing and defocusing planes. Together the two lenses prepare the offset beam for the bend.","QD 对调聚焦与散焦的平面。两块透镜共同调整偏轴束，为进入弯铁作准备。","QD"],
 "ssrl-edge":["Entering the first pole","进入第一块磁极","The reference direction begins turning clockwise. The bunch continues to move sideways relative to the curving axis.","参考方向开始顺时针旋转。束团相对弯曲的轴线仍在横向移动。","BND"],
 "ssrl-bend":["A long bend","标准弯铁","Each of the 28 standard gradient bends turns the orbit by 10.59°. The local tangent shows where radiation emitted at each instant goes.","28 块标准梯度弯铁各偏转约 10.59°。沿局部切线可以看出不同时刻发出的光前往何处。","1.505 m"],
 "ssrl-gradient":["Two functions in one pole","同一磁极承担两种作用","The bending field also has a horizontal gradient. Nearby particles feel different kicks even as the central orbit turns.","弯转场同时带有水平梯度。中心轨道转弯时，附近粒子也会因横向位置不同而受到不同偏转。","B + Gx"],
 "ssrl-sd":["A displaced sextupole","偏轴穿过六极铁","The first sextupole sees both beams displaced. Expanding its quadratic field around that offset gives a term proportional to the excursion.","两束电子偏轴穿过第一块六极铁。在偏移位置展开二次磁场，会产生一个正比于局部位移的线性项。","SD"],
 "ssrl-sf":["Opposite curvature","相反的场曲率","The next family reverses the curvature. Its correction depends on the dispersion and beta functions at this location.","下一组六极铁反转场曲率。它对色差的校正效果取决于此处的色散和 β 函数。","SF"],
 "ssrl-qfc":["At the cell centre","单元中心","QFC lies between the dipoles. The beta functions turn around here as the symmetric half of the DBA begins.","QFC 位于两块弯铁之间。随着单元进入对称的后半段，两个方向的 β 函数在此附近改变变化趋势。","QFC"],
 "ssrl-b2":["The second arc","第二段圆弧","The second magnet adds the same bend angle. The displaced centroids have crossed the reference axis inside this cell.","第二块弯铁增加相同的偏转角。观察偏移的束心，它们已经在单元内部越过参考轴。","B2"],
 "ssrl-outer":["Back through the doublet","再次经过双联透镜","The downstream doublet transforms the remaining position error into an angle. This is where the last kicker can close the stored trajectory.","下游双联透镜把剩余的位置误差转换为角度，最后一块踢铁可以据此使储存轨道闭合。","QD · QF"],
 "ssrl-k3":["The third kicker","第三块踢铁","K3 removes the remaining bump angle. The new charge still has a transverse oscillation after the stored beam returns to its own axis.","K3 消去凸轨的剩余角度。储存束回到自身轨道后，注入电子仍带着横向振荡。","K3"],
 "ssrl-bump":["Across three straights","跨越三段直线的凸轨","The enlarged outline spans two DBA cells. K1 and K3 flank the injection straight while K2 sits just upstream of the septum.","放大的凸轨跨越两个 DBA 单元。K1 和 K3 分居注入直线节两侧，K2 则紧靠隔板上游。","2S · 3S · 4S"],
 "ssrl-standard":["A low-emittance straight","低发射度直线节","The beam narrows in the straight. Momentum spread and dispersion contribute to the horizontal width, even at a beta minimum.","束流在直线节内收窄。即使 β 达到极小值，动量分散和色散仍对水平宽度有贡献。","7 nm"],
 "ssrl-arc":["Seven standard cells on each arc","每侧七个标准单元","SPEAR3 keeps compact standard cells on each side of the racetrack. Two shorter matching bends lie ahead.","SPEAR3 在跑道形环的两侧各布置七个紧凑的标准单元。前面将进入带短弯铁的匹配区。","14 DBA"],
 "ssrl-match":["Three quarters of a bend","四分之三偏转角","Each of eight matching dipoles gives three quarters of a standard bend angle. Their total makes up the missing six full bends.","八块匹配弯铁各提供标准偏转角的四分之三。将它们相加，恰好补足六块标准弯铁的转角。","7.94°"],
 "ssrl-east":["The east straight","东侧长直线节","Two insertions share this straight through a small chicane. Watch the vertical envelope approach its first minimum.","东侧长直线节通过一组小角度偏转磁铁容纳两个光源。观察垂直包络走向第一个极小值。","9S"],
 "ssrl-firstivu":["The upstream source","上游光源","At the upstream waist the beam fits through the narrow chamber of an in-vacuum undulator. The first tangent serves 12-1.","电子在上游束腰处穿过真空内波荡器的窄间隙。第一条切线为 12-1 线站供光。","12-1"],
 "ssrl-triplet":["Making a second waist","形成第二个束腰","A quadrupole triplet between the sources transforms the first waist into another low-beta region downstream.","两处光源之间的三联四极铁重新调节包络，在下游形成第二个低 β 区。","Q · Q · Q"],
 "ssrl-secondivu":["The downstream source","下游光源","The second undulator sits at its own waist. The violet envelope reaches a second minimum as the electrons cross it.","第二台波荡器处在独立束腰内。电子经过时，紫色垂直包络再次达到极小值。","12-2"],
 "ssrl-axes":["Two photon axes","两条出光轴","The small angle between the source directions separates the two hard X-ray lines. The electron orbit closes back onto the ring.","两个光源方向之间的小夹角将两条硬 X 射线束线分开。电子轨道则回到环的参考轴上。","10 mrad"],
 "ssrl-south":["Into the south arc","进入南弧段","At BL5 four movable magnet arrays set the polarization. Both horizontal and vertical fields can contribute inside the device.","BL5 的四组可动磁阵列用于设定偏振状态。电子在元件内可以同时受到水平场和垂直场作用。","BL5"],
 "ssrl-iv":["A compact hard X-ray source","紧凑的硬 X 射线源","The in-vacuum devices on this arc use the limited space between standard cells. The beam stays on the circulating orbit after each source.","这段弧上的真空内波荡器利用相邻标准单元间有限的空间。电子通过各处光源后仍继续绕环运行。","BL17"],
 "ssrl-ports":["Sources around SPEAR3","SPEAR3 的光源分布","Photon tangents mark the extraction points. Compare the pair in the east straight with the RF equipment across the ring to the west.","不同切线标出出光位置。比较东侧直线节内的两个光源与西侧直线节内的射频设备。","234.137 m"],
 "ssrl-station":["The west straight","西侧长直线节","Four RF cavities occupy the opposite long straight. Their gaps are aligned with the local direction of electron travel.","与双束腰相对的长直线节内布置四台射频腔。加速间隙沿当地电子行进方向排列。","18S"],
 "ssrl-feed":["Driving a copper cavity","驱动铜腔","Power flows through the input coupler and builds the resonant field. The crossing time selects how much energy the bunch takes.","射频功率通过输入耦合器建立谐振场。束团穿越间隙的时刻决定获得多少能量。","476 MHz"],
 "ssrl-bell":["An axial electric field","轴向电场","The electric field points along the beam pipe in the accelerating gap. It can restore energy without changing the reference direction.","加速间隙中的电场沿束管轴线分布。它可以在不改变参考方向的情况下为电子补充能量。","RF1"],
 "ssrl-phase":["Sampling the phase","采样射频相位","Follow the moving sample on the sinusoid. The synchronous gain is smaller than the crest voltage because it must balance the turn loss.","沿正弦曲线观察移动的采样点。同步增益需要平衡每圈损失，因此采用的电压小于峰值。","φₛ"],
 "ssrl-hom":["Removing unwanted modes","引出高阶模","Beam passage also excites unwanted resonances. Waveguides around the copper cell extract higher-order fields into loads.","电子通过时还会激励其他谐振模式。铜腔周围的波导把高阶模引向吸收负载。","HOM"],
 "ssrl-second":["Another accelerating gap","下一处加速间隙","The second cavity adds to the first. Its phase includes the flight time between the two gaps.","第二台腔继续补能。两腔间的飞行时间也需要计入相位关系。","RF2"],
 "ssrl-sum":["Four coherent voltages","四腔电压相加","A 3.2 MV total peak voltage is used for this example. The four synchronous samples add up to the energy lost by the dipoles.","本例采用 3.2 MV 总峰值电压。四次同步采样的能量增益之和恰好等于弯铁辐射损失。","4 × RF"],
 "ssrl-balance":["A turn of radiation","一圈的辐射损失","Integrating curvature squared gives the dipole contribution. Additional radiation from insertion devices changes the operating phase.","沿全环积分曲率平方可求得弯铁的贡献。插入件带来的额外辐射会改变实际工作相位。","U₀"],
 "ssrl-first":["Back in 781 ns","781 纳秒后返回","The same bunch arrives after the injection drive has ended. A second turn no longer receives the original pulse.","同一束团返回注入点时，踢铁脉冲已经结束。下一圈不会再次受到原来的冲击。","781 ns"],
 "ssrl-decay":["Another phase on return","返回时的相位","At a fixed pickup, the fractional horizontal tune advances the observed oscillation by about one tenth of a period per revolution.","在固定探头处，水平工作点的小数部分使每圈观测到的振荡相位前移约十分之一个周期。","15.10"],
 "ssrl-merge":["Joining the stored population","并入储存束","The coherent motion fades over many turns. The display compresses the damping time so the two centroids can be seen merging.","经过许多圈，相干运动逐渐减弱。这里压缩阻尼时间，便于观察两个束心逐步合并。","7 nm"],
 "ssrl-clock":["The RF bucket grid","射频桶的排列","Watch the green brackets. In one turn 372 RF buckets pass this point at 2.10 ns intervals. Empty buckets produce no flash.","青绿色标记固定在环上。每圈有 372 个射频桶依次经过，相隔约 2.10 纳秒。空桶通过时标记不闪光。","372"],
 "ssrl-pattern":["Four trains","四串束团","Four groups carry 69 bunches each. Alongside the 20 mA isolated bunch, they maintain the 500 mA current used in this example.","四串列车各含 69 个束团。它们与 20 mA 孤立束团一起组成示例中的 500 mA 束流。","4 × 69"],
 "ssrl-gap":["The camshaft bunch","孤立的定时束团","A larger gap surrounds the bright isolated bunch. Its nearest neighbour arrives about 60.9 ns away, allowing time-selective measurements.","强孤立束团两侧留有较大的空隙。最近邻束团与它相隔约 60.9 ns，方便进行时间选择测量。","60.9 ns"],
 "ssrl-wiggler":["The BL4 wiggler","BL4 扭摆器","This 2.3 m device drives a large angular sweep. Follow its twenty alternating poles to see how a fan feeds multiple stations.","这台长 2.3 m 的扭摆器使电子方向大幅摆动。沿二十个交替磁极前进，观察扇面如何同时供给多个线站。","20 poles"],
 "ssrl-pole":["First half-period","第一个半周期","The first field lobe changes the horizontal slope. The violet trace represents the vertical field while the electron moves sideways.","第一段磁场使水平斜率变化。紫色线表示垂直磁场，电子则向水平方向偏移。","2 T"],
 "ssrl-swing":["Leaving the axis","偏离中轴","The lateral excursion grows even as the field reverses. At maximum displacement the local tangent becomes parallel to the axis again.","磁场反向后，电子仍继续横向移动。达到最大偏移时，局部切线重新平行于轴线。","e⁻"],
 "ssrl-opposite":["An opposite bend","反向偏转","The reversed field brings the charge back toward its original orbit. Light emitted earlier continues along its original tangent.","反向磁场把电子带回原轨。此前发出的光仍沿原来的切线传播。","Bᵧ"],
 "ssrl-period":["Completing one period","完成一个磁周期","After 230 mm the ideal sinusoidal path returns to its initial displacement and slope. The three-dimensional displacement is enlarged.","经过 230 mm，理想正弦磁场中的电子回到初始位置与斜率。三维轨迹已横向放大。","230 mm"],
 "ssrl-wide":["The sweep exceeds the cone","摆角超过辐射锥角","The characteristic sweep is K/γ. With K near 43 this spans many times the narrow radiation cone of a single emission point.","特征摆角为 K/γ。这里 K 约为 43，摆角远大于单个发光点的辐射锥角。","K ≈ 43"],
 "ssrl-photon":["Many tangents","不同的瞬时切线","Each part of the curved trajectory sends photons along its own tangent. Follow the rays after emission. Each starts on the electron path and continues along its own tangent.","弯曲轨迹的每个位置都沿自身切线发光。光子从电子经过的位置出发，离开磁极后沿各自切线继续前进。","γ"],
 "ssrl-critical":["A hard continuum","硬 X 射线连续谱","At a 2 T peak field the local critical energy is about 12 keV. This places the copper K edge well inside the useful spectrum.","峰值磁场 2 T 时，局部临界能量约为 12 keV。铜的 K 吸收边落在可用的连续谱范围内。","12 keV"],
 "ssrl-addition":["Adding intensity","辐射强度叠加","Several poles illuminate the same viewing direction. In the broad wiggler spectrum their intensities approximately add.","多个磁极都可向同一观察方向供光。在扭摆器宽谱近似下，各处辐射的强度可以相加。","20 poles"],
 "ssrl-side":["Choosing a side ray","选择侧向光线","The view restores the true transverse scale. Where the electron slope reaches −4 mrad, the selected ray continues toward the side station.","三维横向尺度已恢复原比例。电子斜率到达橙线所示的 −4 毫弧度时，沿切线发出的光继续飞往侧站。","−4 mrad"],
 "ssrl-spectrum":["Finding the copper edge","找到铜的吸收边","The side beam carries a continuum. Downstream optics will select energies around 8.979 keV and continue above the absorption edge.","侧向光束包含连续能谱。下游光学系统将在 8.979 keV 附近选能，并继续扫描到吸收边以上。","Cu K"],
 "ssrl-fan":["Three branches","同一扇面的三个分支","The central beam supplies 4-2. A side slice goes to 4-1 and a second side slice feeds 4-3. The displayed angles are illustrative.","中心光线供给 4-2，两侧分别由 4-1 和 4-3 接收。图中的具体角度为示例。","4-1 / 4-2 / 4-3"],
 "ssrl-aperture":["A narrow acceptance","有限的接收角","The 4-1 station accepts at most 0.75 mrad. A small directional interval selects just part of the broad fan.","4-1 线站的接收角不超过 0.75 mrad，只截取宽扇面内的一小段。","≤ 0.75 mrad"],
 "ssrl-leave":["The orbit peels away","电子轨道与光分离","The next gradient dipole carries electrons clockwise. The side ray continues along a straight path toward the experimental hall.","下一块梯度弯铁让电子继续顺时针偏转。侧向光线保持直线传播，前往实验大厅。","e⁻ / γ"],
 "ssrl-port":["Into 4-1","进入 4-1 线站","Stay with the selected photon beam. Its energy will be scanned across the copper edge to probe the local atomic environment.","沿选定的侧向光束继续前进。随后将扫描铜吸收边附近的能量，探测原子周围的局部结构。","EXAFS"]
};
export function ssrlReading(id,s,l){
 const {i,loc,x,bumped,X}=s,z=[l('Ring station','环里程'),loc.toFixed(3)+' m'],E=[l('Energy','电子能量'),'3 GeV'];
 if(i===0||i===12||i===13||i>=33&&i<=35)return [z,[l('Stored offset','储存束偏移'),bumped.toFixed(3)+' mm'],[l('Injected offset','注入束偏移'),x.toFixed(3)+' mm']];
 if(i===4||i===5||i===10||i===16)return [z,['B',s.field.toFixed(3)+' T'],['Ec',critical(Math.abs(s.field)).toFixed(2)+' keV']];
 if(i===24)return [E,[l('Circumference','周长'),'234.137 m'],[l('Turn time','回旋周期'),'781 ns']];
 if(i===38)return [[l('Arrival','相对时刻'),s.meter.dt.toFixed(2)+' ns'],[l('RF bucket','射频桶'),String(s.meter.bucket)],[l('Bunch charge','束团电荷'),s.meter.charge.toFixed(2)+' nC']];
 if(i>=36&&i<=37)return [[l('Trains','束团列车'),'4 × 69'],[l('Camshaft','孤立束团'),'20 mA'],[l('Bucket spacing','桶间隔'),'2.10 ns']];
 if(i===28)return [[l('RF phase','射频相位'),(180*s.r/Math.PI).toFixed(2)+'°'],[l('One cavity','单腔增益'),(800*Math.sin(s.r)).toFixed(2)+' keV'],[l('Peak voltage','峰值电压'),'800 kV']];
 if(i>=25&&i<=32)return [z,[l('RF gain','射频增益'),s.gain.toFixed(1)+' keV'],[l('Dipole losses','弯铁损失'),s.spent.toFixed(1)+' keV']];
 if(i<=39)return [z,['βₓ / βᵧ',s.bx.toFixed(2)+' / '+s.by.toFixed(2)+' m'],['σₓ / σᵧ',s.sx.toFixed(1)+' / '+s.sy.toFixed(1)+' µm']];
 if(i<=48)return [['Bᵧ',s.o.b.toFixed(2)+' T'],[l('Slope','斜率'),(s.o.slope*1000).toFixed(2)+' mrad'],[l('Peak Ec','峰值临界能量'),'11.97 keV']];
 return [[l('From source','距光源中心'),X.toFixed(3)+' m'],['Cu K','8.979 keV'],[l('Side ray','侧光线'),(X*SSRL.side*1000).toFixed(2)+' mm']];
}
