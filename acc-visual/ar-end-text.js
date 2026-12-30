import {AR as G,seriesData,endStages,fit,cycleIndex,sampleTimes} from './ar-end.js';
const rows=[
 ["One bunch returns","单束团回归","Each lap of PF-AR brings the same electron bunch through U36. A fresh X-ray pulse leaves along NW14A every 1.26 µs.","PF-AR 只有一个储存束团。它每次通过 U36 都会发出新的 X 射线脉冲，相邻脉冲相隔约 1.26 微秒。","794.64 kHz"],
 ["Set the acceptance","限定接收范围","A fixed mask trims the fan. A monitor checks its position before it passes the open shutter.","固定光阑截取光束，位置监视器检查光斑是否居中。此时快门打开，光束向下游传播。","NW14A"],
 ["Reduce the heat load","降低热负荷","The graphite filter preferentially absorbs softer photons. The reduced heat load helps preserve the shape of the first silicon crystal.","石墨优先吸收低能光子，减轻第一块硅晶体上的热负荷，使晶面更不容易变形。","C"],
 ["Set the illuminated area","限定照射范围","Two pairs of slit blades select the widths independently. The remaining beam crosses a thin beryllium window.","两对狭缝分别截取水平和竖直方向的光束，透射部分穿过薄铍窗。","XY"],
 ["Select the Ir L₃ region","选择铱 L₃ 吸收边","Two liquid-nitrogen-cooled Si(111) crystals diffract a narrow band near 11.215 keV. The second reflection restores the incident direction.","两块液氮冷却的 Si(111) 晶体选出 11.215 keV 附近的窄能带。经第二次衍射，光束恢复入射方向。","Si (111)"],
 ["Scan the photon energy","扫描光子能量","Rotating both crystals changes the selected wavelength. Follow the angle on the graph as the photon energy rises. The model holds the central ray fixed.","两块晶体联动旋转，选出的波长随之改变。图上可以看到能量升高时角度减小。模型保留中心能量的几何光路。","2d sin θ"],
 ["Focus on the sample","聚焦到样品","A bent rhodium-coated mirror focuses the beam in both directions. At grazing incidence, the small 2.8 mrad angle doubles on reflection.","镀铑弯镜在两个方向上聚焦光束。掠入射角只有 2.8 mrad，反射后光线方向改变约 5.6 mrad。","Rh"],
 ["Reject harder photons","抑制高次谐波","At a given grazing angle the coating reflects the useful band more efficiently than higher harmonics. The red trace shows rejected light entering the substrate.","在给定掠入射角下，镀层对所选能带的反射率较高。红线示意反射率较低的高次谐波进入基底。","M₂"],
 ["Restore the direction","恢复光束方向","The second cut-off mirror deflects the beam back. Two reflections multiply the suppression of higher harmonics.","第二块截止镜把光束折回原方向。两次反射的透过比例相乘，进一步抑制高次谐波。","M₃"],
 ["Bring the rays together","光束会聚","The focused X-ray spot must fit inside the area pumped by the laser. The envelope narrows towards the sample.","X 射线焦斑要落在激光激发区域内。观察包络如何在样品处收窄。","0.5 × 0.2 mm"],
 ["Measure the incident flux","记录入射强度","Photons ionize the gas in this example monitor. The collected charge tracks the changing incident intensity for each measurement.","这里用电离室示意通量测量。光子使气体电离，极板收集的电荷随每次测量的入射强度变化。","I₀"],
 ["Send in the UV pulse","紫外激光入射","A 343 nm laser pulse triggers charge transfer in the catalyst. The X-ray pulse arrives later to read out the electronic state of iridium.","343 nm 紫外激光触发催化剂中的电荷转移。X 射线稍后到达，探测铱的电子态。","343 nm"],
 ["Set the time delay","设定泵浦探测延迟","A negative delay samples the unexcited material. Move the probe to 150 ps after the pump to capture the early response. Its duration is about 100 ps.","负延迟时先测到未激发的材料。将探针移至激光之后 150 ps 附近便可观察早期响应。X 射线脉宽约 100 ps。","Δt"],
 ["The catalyst interface","催化剂界面","The enlarged model shows a rutile TiO₂ surface and an IrOₓ cocatalyst. The experiment samples a large population of particles.","放大的示意模型显示金红石型 TiO₂ 表面与 IrOₓ 助催化剂。实际实验测量大量颗粒的集体响应。","IrOₓ"],
 ["An electron and a hole","电子与空穴","Ultraviolet light raises an electron in TiO₂ to the conduction band. The blue electron leaves a gold vacancy in the valence band.","紫外光让 TiO₂ 中的电子跃迁到导带。蓝色电子离开后，价带中留下金色空穴。","e⁻ + h⁺"],
 ["Transfer across the interface","空穴跨界面转移","An IrOₓ electron can fill the TiO₂ hole. Equivalently, a hole moves from TiO₂ to the cocatalyst. The arrows on the graph show both descriptions of one exchange.","IrOₓ 的电子可以填补 TiO₂ 中的空穴，等效于空穴从 TiO₂ 注入助催化剂。图中相反的两支箭头描述同一过程。","Ir 5d"],
 ["A route back","空穴回传","In undoped TiO₂ the barrier for back-transfer is small. Watch one possible return and recombination while the gold dots follow an ensemble decay.","未掺杂 TiO₂ 中，空穴回传的势垒较低。动画示意一次回传和复合，外围金点表示群体中仍留在 IrOₓ 内的空穴。","27 ns"],
 ["Raise the barrier","抬高回传势垒","Nitrogen and fluorine co-doping lowers the TiO₂ valence-band edge. The higher barrier slows hole loss from IrOₓ. Compare both samples after 90 ns.","氮、氟共掺杂使 TiO₂ 价带边缘降低。较大的回传势垒让空穴在 IrOₓ 中停留更久，可以比较 90 ns 时的剩余比例。","420 ns"],
 ["Probe the Ir sites","探测铱原子","Return to an early delay of 150 ps in another exposure. The X-ray pulse probes iridium near its L₃ absorption edge.","另一次曝光回到激发后 150 ps。X 射线在铱的 L₃ 吸收边附近探测其电子态。","Ir L₃"],
 ["A vacancy accepts an electron","空态接收电子","Absorption can promote a 2p₃⁄₂ electron into an available 5d state. Hole injection changes the number and energy of such states.","吸收光子后，2p₃⁄₂ 电子可以跃迁到 5d 空态。注入空穴会改变可用空态的数目和能量。","2p → 5d"],
 ["Fill the core vacancy","填补内层空穴","In one radiative pathway a 3d₅⁄₂ electron fills the 2p₃⁄₂ vacancy. A new vacancy remains in the 3d shell.","在一种辐射退激通道中，3d₅⁄₂ 电子填入 2p₃⁄₂ 空穴，留下一个新的 3d 空穴。","3d → 2p"],
 ["Follow a fluorescence photon","追踪荧光光子","The energy difference leaves as an Ir Lα₁ photon near 9.175 keV. This example follows a photon emitted towards a side detector.","能级差以约 9.175 keV 的铱 Lα₁ 荧光光子释放。此处跟随一个恰好朝侧向探测器飞出的光子。","Lα₁"],
 ["Select a viewing direction","限定接收方向","Parallel plates restrict the accepted directions. A metal filter further suppresses stray radiation in this representative fluorescence arm.","平行金属片限制接收方向，滤片进一步抑制杂散辐射。这里采用代表性的荧光收集方案。","Soller"],
 ["Turn light into charge","从光信号到电荷","A scintillator produces visible photons. The photocathode converts them to electrons, then successive dynodes multiply the signal.","闪烁体发出可见光，光阴极把光转为电子。电子逐级撞击倍增极，放大输出信号。","PMT"],
 ["Separate adjacent turns","区分相邻圈次","Two time windows integrate the unpumped reference and the pumped signal separately. In this model one UV pulse is selected every eight turns.","两个时间窗分别积分未激发参考脉冲和激发后的测量脉冲。示例每八圈选取一次紫外激发。","BOXCAR"],
 ["Correct for flux","校正入射通量","Subtract an additive background in each gate. Divide each fluorescence integral by its own incident monitor to remove pulse-to-pulse intensity changes.","分别扣除两个时间窗的基线，再用各自的入射强度归一化荧光积分，消除脉冲强度起伏的影响。","I / I₀"],
 ["Subtract at each energy","逐能量作差","Repeat the paired measurement at each photon energy. The small difference between the two normalized spectra isolates the pump response.","在各个能量点重复成对测量。归一化光谱相减后，微弱的激光激发响应变得清晰。","Δμ"],
 ["Recognize an edge shift","识别吸收边位移","A small shift towards higher photon energy produces opposite signs on the rising and falling sides of the white line.","白线峰向高能方向小幅移动，在峰的上升沿和下降沿分别产生符号相反的差分信号。","ΔE"],
 ["Find the 5d contribution","分辨 5d 空穴贡献","Removing the model shift leaves a positive feature from additional empty 5d states. The decomposition here illustrates the interpretation of the spectra.","减去模型中的位移贡献后，额外的 5d 空态留下正峰。这里的分解示意如何解释差谱。","5d"],
 ["Repeat with a new delay","逐次改变延迟","Each point uses another pump and probe pair. Projecting the difference spectrum onto the same reference shape gives an amplitude at each delay.","每个点来自独立的激发与探测。将差谱投影到相同的参考谱形上，得到各个延迟的响应幅度。","17 Δt"],
 ["Fit the decay","拟合衰减时间","Fit the two sets of simulated amplitudes independently. The time to reach 1/e of the initial value gives the lifetime for an exponential decay.","独立拟合两组合成的响应幅度。对于单指数衰减，强度降至初值的 1/e 所需的时间就是寿命。","A e⁻ᵗ⁄ᵗᵃᵘ"],
 ["Compare the lifetimes","比较空穴寿命","The experiment reported about 27 ns for the undoped sample and 420 ns with N,F co-doping. The longer lifetime leaves more time for interfacial chemistry. Catalytic activity requires a separate measurement.","实验报告未掺杂样品的寿命约为 27 ns，共掺杂样品约为 420 ns。寿命延长给界面反应留出更多时间，催化活性还需独立测量。","≈ 16×"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));
export function endReading(stage,s,l){
 const {i,energy,delay,fractions,data,frame}=s;
 const x=[l('From U36','距 U36'),Math.min(s.s,G.C).toFixed(2)+' m'],clock=[l('Turn spacing','圈间隔'),(G.period/1e3).toFixed(3)+' µs'];
 const e=[l('Probe energy','探针能量'),energy.toFixed(1)+' eV'],ps=[l('Delay','延迟'),Math.round(1000*delay)+' ps'];
 const uv=[l('Pump','泵浦'),'343 nm'],width=[l('Probe width','探针脉宽'),'≈ 100 ps'];
 const frac=j=>(fractions[j]*100).toFixed(1)+'%',t=[l('Delay','延迟'),delay.toFixed(2)+' ns'];
 const tn=j=>fit[j].tau.toFixed(1)+' ns';
 if(i<4)return [x,clock,[l('Electron energy','电子能量'),'6.5 GeV']];
 if(i<=5)return [x,e,[l('Bragg angle','布拉格角'),(s.angle*180/Math.PI).toFixed(4)+'°']];
 if(i<=8)return [x,[l('Coating','镀层'),'Rh'],i===6?[l('Grazing angle','掠入射角'),'2.8 mrad']:[l('Model angle','示例掠入射角'),'3.5 mrad']];
 if(i<=11)return [x,[l('Focus H × V','焦斑水平 × 竖直'),'0.5 × 0.2 mm'],i===11?uv:clock];
 if(i<=15)return [uv,ps,width];
 if(i<=17)return [t,['TiO₂',frac(0)],['TiO₂:N,F',frac(1)]];
 if(i<21)return [e,ps,[l('Edge','吸收边'),'Ir L₃']];
 if(i<=23)return [[l('Line','荧光谱线'),'Ir Lα₁'],[l('Photon energy','光子能量'),G.lines.toFixed(3)+' keV'],[l('Model arm','示意接收角'),'90°']];
 if(i===24){
  const read=j=>s.gate.weights[j]===0?'—':s.gate.values[j].toFixed(4);
  return [clock,[l('Reference integral','参考积分'),read(0)],[l('Pumped integral','激发后积分'),read(1)]];
 }
 if(i===25){
  const k=Math.min(2,Math.floor(s.t*3)),a=[data.I0,data.I0-.003,data.ref],b=[data.I1,data.I1-.003,data.signal];
  return [[l('Reference','参考'),a[k].toFixed(5)],[l('Pumped','激发'),b[k].toFixed(5)],[l('Processing','校正步骤'),[l('Raw','原始信号'),l('Baseline','扣除背景'),l('Normalized','归一化')][k]]];
 }
 if(i<=28)return [e,ps,['Δμ',data.difference.toFixed(5)]];
 if(i===29)return [t,[l('Samples','采样点'),(frame+1)+' / '+sampleTimes.length],['TiO₂:N,F',frame<0?'—':seriesData[1][frame].value.toFixed(4)]];
 return [['TiO₂',tn(0)],['TiO₂:N,F',tn(1)],[l('Model ratio','模拟比值'),(fit[1].tau/fit[0].tau).toFixed(2)+'×']];
}
