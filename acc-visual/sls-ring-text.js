import {SLS} from './sls-ring-orbit.js';
export const slsText={
 "sls-y3":["Past the thin septum","离开薄切割磁铁","At the Y3 exit the orange bunch lies 7 mm inside the design orbit. Four kickers bring the blue stored beam to within 3 mm of it.","新注入的橙色束团在 Y3 出口位于设计轨道内侧 7 mm。四块踢铁把蓝色储存束推至离它仅 3 mm 处。","Y3"],
 "sls-qa":["A common aperture","共用磁孔","Both bunches now fit inside QA3. A particle farther from the quadrupole axis feels a proportionally stronger transverse force.","两团电子都能穿过 QA3 的磁孔。电子偏离四极磁铁中心越远，横向力按比例增大。","QA3"],
 "sls-pair":["A second lens","第二只磁透镜","The next quadrupole exchanges the focusing and defocusing planes. Together the lenses control how the two beams traverse the remaining kickers.","下一块四极磁铁把聚焦和散焦方向互换。两只透镜共同调节两束电子穿过下游踢铁时的运动。","QA4"],
 "sls-third":["Start closing the bump","开始收回凸轨","K3 turns the displaced stored beam back toward the design orbit. The new bunch shares the kick and retains a residual oscillation.","K3 把偏移的储存束踢向设计轨道。新束团也受到偏转，仍保留相对振荡。","K3"],
 "sls-fourth":["Restore the direction","恢复束流方向","K4 cancels the remaining angular error of the stored orbit. The injected electrons still have a different position and angle.","K4 抵消储存束的剩余角度偏差。新注入电子的位置和角度仍和储存束不同。","K4"],
 "sls-bump":["Four local deflections","四次局部偏转","Trace the raised green profile between the outer kickers. The first pair displaces the orbit, the second pair restores it. The height is enlarged.","绿色轮廓放大了四块踢铁之间的凸轨高度。前两块让轨道平移，后两块让轨道回正。","01L"],
 "sls-match":["Match into the arc","匹配进入弧段","The end quadrupoles reshape the green horizontal and violet vertical envelopes before the first bend. These profiles interpolate representative optics.","端部四极磁铁在首块弯铁前重塑绿色水平包络和紫色竖直包络。曲线由代表性光学参数插值得到。","QPH"],
 "sls-soq":["Sextupole response","六极场的响应","Compare the two off-axis paths. On the horizontal midplane a sextupole deflects both sides in the same direction, with strength proportional to displacement squared.","比较中心两侧的轨迹。水平中面上，六极磁铁使两侧电子同向偏转，强度正比于位移的平方。","SOQ"],
 "sls-oct":["Octupole response","八极场的响应","The same assembly can carry higher multipoles. A cubic kick changes sign across the axis and rises steeply at large amplitude.","同一组件能叠加高阶磁场。三次方偏转在轴线两侧符号相反，振幅增大时迅速增强。","SOQ"],
 "sls-be":["The end bend","端部弯铁","The first positive field turns the trajectory by 1.76°. Green follows field strength and violet traces a scaled momentum-dependent displacement.","第一段正磁场让轨道偏转 1.76°。绿色表示磁场强度，紫色放大展示动量不同引起的位移。","BE"],
 "sls-sxq":["Place a sextupole","六极磁铁的位置","An SXQ fits between the two end bends. In a dispersive region a momentum error shifts a particle sideways and changes the focusing it receives.","两段端部弯铁之间装有 SXQ。在色散区，动量偏差改变电子的横向位置，进而改变其受到的聚焦作用。","SXQ"],
 "sls-ve":["An extra degree","再偏转一度","VE adds 1° to the bend. Watch the change in the green field profile as the bunch enters the next magnet.","VE 再增加 1° 偏转。观察束团进入下一块磁铁时绿色场强轮廓的变化。","VE"],
 "sls-anm":["Bend the other way","反向偏转","The matching reverse bend subtracts 0.26°. Together BE, VE and ANM complete the first 2.5° of the arc.","匹配段反弯铁减去 0.26°。BE、VE 和 ANM 三者合起来完成弧段开头的 2.5°。","ANM"],
 "sls-reverse":["Move the dispersion peak","移动色散峰","The next reverse bend sits near a dispersion maximum. This arrangement helps keep the momentum-dependent separation small where the electron radiates most.","下一只反弯铁靠近色散峰。这种布局有助于减小强辐射位置处不同动量电子之间的距离。","AN"],
 "sls-vb":["A shaped entrance","组合弯铁的入口","The first 1° slice leads into the stronger central field. The violet displacement contracts as the dispersion falls.","组合弯铁入口先偏转 1°，随后进入更强的中央磁场。色散下降时紫色位移曲线收拢。","VBX"],
 "sls-bn":["Central bending field","中央主弯铁","The 3.48° central section accounts for most of the turn in a full cell. Its nominal field is about 1.35 T.","中央段偏转 3.48°，承担一个完整单元中的大部分转角，标称场强约 1.35 T。","BN"],
 "sls-exitvb":["A second shoulder","组合弯铁的出口","The field drops in a second 1° slice. Both shoulders and the centre contribute 5.48° of forward bend.","出口的磁场下降，再偏转 1°。两侧和中央三段合计正向偏转 5.48°。","VB"],
 "sls-close":["Subtract two small turns","扣除两次小反弯","Reverse bends on either side subtract 0.24° each. One complete repeating cell now turns the beam by exactly 5°.","两侧反弯铁各减去 0.24°。一个完整重复单元的净偏转恰好为 5°。","AN"],
 "sls-cell":["Repeat the cell","重复的单元","Each full cell spans 2.16 m. The field pattern repeats while the beam heading advances by another five degrees.","每个完整单元长 2.16 m。磁场轮廓反复出现，束流方向每次再转五度。","5°"],
 "sls-sb":["A permanent superbend","永磁高场弯铁","The centre of arc 1 uses a 2.1 T permanent magnet. Its field peaks near the middle while the integrated turn fits the same lattice.","第一弧段中心使用 2.1 T 永磁高场弯铁。场强集中在中部，总偏转仍与原有单元匹配。","BS"],
 "sls-hard":["A harder spectrum","光谱向高能延伸","The yellow rays leave on successive tangents. A stronger local field raises the critical energy, changing the broad spectrum seen by a beamline.","黄色光线沿各点切线射出。局部场强增加会提高临界能量，使束线接收到的宽谱向高能延伸。","2.1 T"],
 "sls-arc":["Seven bends per arc","每弧七个弯转单元","Two end cells surround five full cells. The 17.03 m arc turns through 30°, including the reverse bends.","两个端单元包围五个完整单元。计入所有反弯后，17.03 m 的弧段净偏转 30°。","7BA"],
 "sls-short":["The short straight","短直线段","Dispersion returns close to zero at 02S. A narrow electron beam enters an insertion device along a fixed tangent.","到达 02S 时色散回到零附近。窄电子束沿固定切线进入插入件。","02S"],
 "sls-medium":["The medium straight","中直线段","The 6.55 m section at 03M accommodates a longer device and matching lenses. Compare the beam envelopes on the same scale.","03M 的 6.55 m 直线段可容纳较长的插入件和匹配透镜。在相同尺度下比较束流包络。","03M"],
 "sls-thirds":["Three sectors","三重对称","Four arcs and four straights make a 96 m sector. Three such sectors close the 288 m orbit. The long straights carry different equipment.","四个弧段和四段直线构成 96 m 的扇区。三个扇区闭合成 288 m 的轨道，各长直线段安装不同设备。","3 × 96 m"],
 "sls-return":["First return","第一次返回","The injected beam returns to Y3 about 961 ns later. The kicker field has already fallen and the oscillation has advanced by a fractional tune of 0.37.","约 961 ns 后注入束回到 Y3。踢铁场强已经下降，横向振荡相位比整周多推进了 0.37 圈。","01L"],
 "sls-decay":["Release the orbit","释放凸轨","Sample the injection point on successive turns. Within a few turns the half-sine kicker pulse ends and the stored orbit recovers.","逐圈观察注入点。几圈之后，半正弦踢铁脉冲结束，储存束回到原轨道。","6 µs"],
 "sls-merge":["Damp the residual motion","残余振荡衰减","Radiation damping shrinks the residual betatron oscillation over thousands of turns. The visible oscillations and this time interval are compressed.","辐射阻尼在数千圈内逐渐削弱残余横向振荡。画面压缩了这段时间和可见的振荡次数。","4.2 ms"],
 "sls-clock":["The RF clock","射频时钟","The circulating blue markers show 480 possible RF buckets. At a fixed point successive buckets arrive about 2 ns apart. Actual fill patterns can include gaps.","蓝色标记展示 480 个可用射频桶。在固定位置，相邻两个桶约相隔 2 ns。实际填充可留有空隙。","480"],
 "sls-monitor":["Maintain current","补充束流","A top-up replaces charge lost during storage. The orange packet reaches the ring through the new transfer line. A 0.31 mA step corresponds to 0.298 nC of stored charge.","恒流注入补回储存期间损失的电荷。橙色束团沿新输运线进入储存环。示例中增加 0.31 mA，对应补入约 0.298 nC 储存电荷。","400 mA"],
 "sls-station":["The RF straight","射频长直线","Follow the beam to 05L. Four copper cavities restore the energy lost as the electrons radiate around the ring.","跟随电子抵达 05L。四只铜腔补回电子绕环辐射所损失的能量。","05L"],
 "sls-drive":["Feed a resonator","向谐振腔馈能","Power travels along the input coupler and builds up an oscillating field in the cavity. Each station has a 150 kW amplifier.","功率沿输入耦合器传入，在腔内建立振荡电场。每个单元配有 150 kW 放大器。","150 kW"],
 "sls-field":["Cross the gap","穿越间隙","The longitudinal electric field does work while the bunch traverses the gap. Each cavity can contribute a peak voltage of 440 kV in this example.","束团通过间隙时，纵向电场做功。示例中每只腔提供 440 kV 峰值电压。","500 MHz"],
 "sls-synchronous":["Arrival phase","到达相位","Move the crossing time through the RF cycle. The synchronous electron gains 668 keV over four cavities, while early and late particles receive different energy kicks.","改变电子穿过腔的时刻。同步电子在四腔中共获得 668 keV，早到和晚到电子获得的能量不同。","φₛ"],
 "sls-hom":["Extract unwanted modes","抽取高阶模","A passing bunch also excites other resonances. The yellow traces carry power through the damping ports to loads, reducing the field left for later bunches.","束团还会激发其他谐振模式。黄色轨迹表示高阶模功率沿阻尼端口进入负载，减少留给后续束团的场。","HOM"],
 "sls-quartet":["Four energy steps","四次补能","Four equal synchronous kicks each restore 167 keV. The purple trace shows accumulated radiation losses on the same scale.","四只腔各给同步电子补回 167 keV。紫线在相同尺度下表示累积辐射损失。","1.76 MV"],
 "sls-budget":["Balance a turn","逐圈能量平衡","Compare the discrete RF gains with the distributed losses. The example uses 668 keV per turn for the bare lattice with four permanent superbends.","比较离散补能和沿环分布的损失。采用含四块永磁高场弯铁、未计插入件辐射时每圈 668 keV 的示例。","668 keV"],
 "sls-sectors":["Different source points","不同的出光点","Each highlighted source sends light along its local tangent. The diagram includes representative insertion devices and four permanent superbends.","各发光点沿当地切线出光。图中选取代表性插入件和四块永磁高场弯铁。","288 m"],
 "sls-passive":["A passive pair","无源双腔","At 09L the bunches excite two superconducting third-harmonic cavities in one cryomodule. The stored beam itself drives these cavities.","在 09L，束团激发同一低温模组内的两只超导三次谐波腔，驱动功率来自储存束自身。","09L"],
 "sls-harmonic":["Three cycles in one","一个周期内振荡三次","The harmonic voltage oscillates three times while the main RF completes one cycle. Watch its slope as the synchronous particle arrives.","主射频振荡一次，谐波电压振荡三次。观察同步粒子到达时的电压斜率。","1.5 GHz"],
 "sls-phase":["Flatten the voltage","减小电压斜率","The bars show the fundamental, harmonic and sum in beam order. The harmonic opposes part of the restoring slope. The total energy difference changes more slowly with arrival time.","沿束流方向的三根柱依次为基波、谐波和总和。谐波抵消一部分主射频的恢复斜率。总能量偏差随到达时间的变化减缓。","3f"],
 "sls-lengthen":["A longer bunch","束团变长","With weaker longitudinal focusing the same charge spreads over more time. The illustration gradually increases the RMS length to 2.5 times its initial value.","纵向聚焦减弱时，相同电荷分布在更长的时间内。示意中均方根束长逐渐增至初值的 2.5 倍。","×2.5"],
 "sls-density":["Lower peak density","降低峰值密度","Compare the two equal-area profiles. Spreading the bunch reduces its peak density and can suppress large-angle scattering between electrons in the bunch.","比较两条面积相等的曲线。束团变长后峰值密度降低，有助于减弱束团内电子之间的大角度散射。","40%"],
 "sls-xil":["Across 09L","穿过 09L","Continue past the matching magnets to X09LB, the XIL-II source in the downstream part of this straight.","穿过匹配磁铁抵达长直线下游的 X09LB，这里是 XIL-II 的光源。","09LB"],
 "sls-u70":["Open the magnetic array","打开磁列","U70 has 22 periods of 70 mm. The cutaway exposes alternating magnetic poles and the electron path between them.","U70 有 22 个周期，周期长 70 mm。剖开磁列后，可见交替磁极及其间的电子轨迹。","U70"],
 "sls-swing":["Horizontal motion","水平振荡","The vertical field reverses every half period. A positive field bends a negative charge outwards. The green path magnifies the horizontal electron displacement 1270 times.","竖直磁场每半个周期反向。正向磁场把负电子推向环外。绿色轨迹将电子的水平位移放大 1270 倍。","70 mm"],
 "sls-polarization":["Polarized light","线偏振光","The electron accelerates sideways. Seen along the axis, the radiation electric field oscillates in the horizontal plane.","电子横向加速。沿轴向观察，辐射电场在水平面内振荡。","Eₕ"],
 "sls-period":["Slippage per period","逐周期滑移","The oscillating electron advances slightly less than the light over one magnetic period. At resonance the light gains one fundamental wavelength.","电子沿波荡轨道前进时，轴向速度略低于光速。共振时，每个磁周期光沿轴向超前一个基波波长。","K ≈ 4.42"],
 "sls-ev":["Set the EUV wavelength","选择极紫外波长","At 2.7 GeV, a model peak field of about 0.676 T selects a 13.5 nm fundamental on axis. Each photon carries about 91.84 eV.","在 2.7 GeV 下，示例峰值磁场约 0.676 T，对应轴上 13.5 nm 基波，单光子能量约 91.84 eV。","91.84 eV"],
 "sls-interfere":["Add the wave trains","叠加辐射波列","At resonance, waves from consecutive periods of one electron arrive in phase. Their electric fields add and the central peak sharpens.","共振时，同一电子相邻周期发出的光波同相到达。电场相加使中央峰变窄、变高。","22"],
 "sls-angle":["Look off axis","离轴观察","A small observation angle changes the path difference. The resonant wavelength shifts toward longer wavelengths away from the axis.","观察角稍有变化，光程差也会变化。偏离轴线时，共振波长向长波方向移动。","θ"],
 "sls-eu":["The last period","最后一个磁周期","The oscillation ends with the electron parallel to the design axis. The forward wave train continues toward XIL-II.","电子离开磁列时恢复到与设计轴线平行。向前传播的波列继续前往 XIL-II。","13.5 nm"],
 "sls-port":["Separate light and charge","分离光和电子","Track the light on the source tangent. The first downstream bend begins to steer the electron toward the ring centre.","沿源点切线追踪光束。下游第一块弯铁开始把电子引向环心。","EUV"],
 "sls-exit":["To the interference optics","前往干涉光学系统","The electron now curves away from the straight photon trajectory. Follow the selected EUV beam toward the XIL-II optics.","电子逐渐离开笔直的光路。继续跟随极紫外光前往 XIL-II 光学系统。","XIL-II"]
};
export function slsReading(id,s,l){
 const {i,loc,x,bumped,length,X}=s,z=[l('Ring station','环里程'),loc.toFixed(3)+' m'],E=[l('Energy','电子能量'),'2.7 GeV'],I=[l('Current','流强'),s.current.toFixed(2)+' mA'];
 if(i<=5||i>=25&&i<=27)return [z,[l('Stored orbit','储存轨道'),bumped.toFixed(3)+' mm'],[l('New bunch','注入束团'),x.toFixed(3)+' mm']];
 if(i<=8||i===10||i===22||i===23)return [z,['βₓ / βᵧ',s.bx.toFixed(2)+' / '+s.by.toFixed(2)+' m'],['ηₓ',(s.eta*1e3).toFixed(2)+' mm']];
 if(i<=21)return [z,['B',s.field.toFixed(3)+' T'],['Ec',(4.84785*Math.abs(s.field)).toFixed(2)+' keV']];
 if(i<=29||i===37)return [E,I,[l('Turn time','回旋周期'),'960.66 ns']];
 if(i===33||i===32)return [[l('RF phase','射频相位'),(180*s.r/Math.PI).toFixed(2)+'°'],[l('Four cavities','四腔增益'),(SLS.voltage*Math.sin(s.r)).toFixed(1)+' keV'],[l('Peak voltage','峰值电压'),'1.76 MV']];
 if(i<38)return [z,[l('RF gain','射频增益'),s.gain.toFixed(1)+' keV'],[l('Radiated','累积损失'),s.spent.toFixed(1)+' keV']];
 if(i<=40)return [[l('Main','基波偏差'),s.fundamental.toFixed(0)+' kV'],[l('Harmonic','三次谐波'),(s.sum-s.fundamental).toFixed(0)+' kV'],[l('Total','合成偏差'),s.sum.toFixed(0)+' kV']];
 if(i<43)return [z,['3f',(3*SLS.rf*.001).toFixed(3)+' GHz'],[l('Bunch length','相对束长'),length.toFixed(2)+' ×']];
 if(i<45)return [z,[l('Period','磁周期'),'70 mm'],[l('Periods','周期数'),'22']];
 if(i===47)return [[l('Period','磁周期'),'70 mm'],[l('Phase','周期进度'),(100*s.u).toFixed(0)+'%'],[l('Photon lead','光子超前量'),(s.lead*1e9).toFixed(2)+' nm']];
 if(i===48||i===50)return [i===48?['K',s.k.toFixed(3)]:['θ',(s.theta*1e3).toFixed(3)+' mrad'],['λ₁',(s.wavelength*1e9).toFixed(3)+' nm'],['E₁',(SLS.photon*SLS.wavelength/s.wavelength).toFixed(2)+' eV']];
 if(i===49)return [[l('Periods','周期数'),String(s.N)],['A / A₂₂',(s.N/22).toFixed(3)],['I / I₂₂',((s.N/22)**2).toFixed(3)]];
 if(i<48)return [['Bᵧ',s.o.b.toFixed(3)+' T'],[l('Angle','电子偏角'),(1e3*s.o.slope).toFixed(3)+' mrad'],[l('Amplitude','振幅'),(s.o.amp*1e6).toFixed(3)+' µm']];
 return [[l('From U70','距 U70 中点'),X.toFixed(3)+' m'],['λ₁','13.5 nm'],['E₁','91.84 eV']];
}
