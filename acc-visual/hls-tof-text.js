import {F,reference,paths,radiusAt} from './hls-tof.js';
export const tofText={
 tofReactor:['Sample a heated flow','从热解流动管取样',
  'At the BL03U pyrolysis station, fuel carried by argon passes through a heated alumina tube. Heat can break and rearrange bonds. The gas leaving the tube contains a mixture of products.',
  '在 BL03U 的热解实验站，氩气携带燃料流过加热的氧化铝管。受热后分子中的化学键可能断裂或重排，出口处的气体含有多种产物。','Al₂O₃ · 600 mm'],
 tofNozzle:['Form a molecular beam','让样气形成分子束',
  'A quartz tip sits 10 mm beyond the tube outlet. Gas expands through its tiny opening into a pumped chamber. A short path to the light helps preserve reactive species and maintain the molecular density.',
  '管口下游 10 毫米处有一只石英锥。气体通过尖端小孔，膨胀进入持续抽气的电离室。缩短从小孔到光束的距离，能减少活性组分的损失并保持较高的分子密度。','25° · 1600 L/s'],
 tofCross:['Cross light with molecules','让真空紫外光与分子束相交',
  'The selected 10.8 eV vacuum-ultraviolet light crosses the neutral beam at right angles. Only molecules within the overlap can absorb a photon. Follow one possible absorption event.',
  '选出的 10.8 eV 真空紫外光与中性分子束垂直相交。只有进入重叠区域的分子才有机会吸收光子。接下来跟随一次可能发生的吸收事件。','VUV · 10.8 eV'],
 tofIon:['Remove one electron','一次光电离释放一个电子',
  'Allene absorbs a photon above its ionisation threshold. A photoelectron escapes and leaves a singly charged parent ion. The excess energy can be shared between electron motion and internal excitation.',
  '丙二烯吸收的光子能量高于电离阈值。光电子逸出，留下单电荷分子离子。超过阈值的能量可以分配给光电子的动能和离子的内部激发。','C₃H₄ + hν → C₃H₄⁺ + e⁻'],
 tofLens:['Shape the ion beam with DC lenses','用直流透镜整形离子束',
  'Fourteen ring electrodes form an electrostatic lens stack. Two narrow entrances select ions from the crossing. The larger apertures downstream let the envelope expand and converge. This DC guide does not cool the energy spread.',
  '十四片环形电极组成静电透镜组。起始两片的小孔接收交叉点附近的离子。下游较大的孔允许束流先展开再会聚。这段直流导引不会压缩离子的能散。','2 × 2 mm · 12 × 25 mm'],
 tofSteer:['Centre the ions between four rods','用四根直流杆校正束心',
  'Four short rods steer the beam towards the slicer. The offset is exaggerated to show the correction. All four rods use static voltages. There is no radio-frequency mass selection here.',
  '四根短杆用静电场将离子束校正到切片狭缝的中心。画面放大了偏移和校正。四根杆均施加直流电压，这里没有射频选质过程。','DC · 4 × 15 mm'],
 tofSlice:['Select the extraction volume','选出抽取区内的一段离子',
  'The slicer limits transverse width before the beam enters the pulser. Only ions present in the gap at the trigger will share a start time. Their different positions correspond to slightly different starting potentials.',
  '切片电极限制离子束的横向宽度，随后离子进入脉冲抽取区。只有触发时位于间隙内的离子才共享一次计时起点。起始位置略有不同，对应的起始电势也不同。','DC → TOF'],
 tofPulse:['Start the clock with a transverse pulse','正交抽取脉冲启动计时',
  'The outer plates pulse positive and negative together while the middle plate stays grounded. Positive ions accelerate sideways. The same trigger starts the counter. The following column brings the ions into a field-free tube at −2500 V.',
  '外侧两片电极同时施加正、负脉冲，中间电极保持接地。正离子沿垂直于入射束的方向加速，同一触发信号启动计时器。离子再经过加速柱，进入电势为 −2500 V 的无场漂移管。','30 kHz · ±600 V'],
 tofDrift:['Watch equal masses pull apart','观察同质量离子逐渐分开',
  'Follow three C₃H₄⁺ ions with the same nominal mass and charge. Orange has the greatest axial energy and moves ahead of violet and blue. The constant tube potential gives no further acceleration.',
  '跟踪三个质量和电荷都相同的 C₃H₄⁺ 离子。橙色离子的轴向动能最大，逐渐领先于紫色和蓝色离子。漂移管内电势恒定，离子不再加速。','m/z 40 · 2.8 keV'],
 tofMirror:['Slow the ions in the first field','第一级反射场使离子减速',
  'At the mirror entrance the potential rises. Each positive ion gives up axial kinetic energy. All three still have enough energy to pass into the second, weaker field.',
  '反射镜入口的电势逐渐升高，正离子的轴向动能相应降低。三组离子仍有足够的能量，能够进入较弱的第二级反射场。','ΔV₁ · 1650 V'],
 tofTurn:['Turn at different depths','不同动能对应不同折返点',
  'A positive ion turns where its axial speed reaches zero. It keeps the small velocity imparted by the guide, so the return path is offset. Orange penetrates farther and spends more time in the mirror.',
  '正离子在轴向速度降到零的位置折返。导引带来的小幅横向速度依然存在，所以回程轨迹与去程错开。橙色离子进入得更深，在镜内停留得更久。','vₓ = 0'],
 tofFocus:['Recover the same arrival time','补偿飞行时间差',
  'The extra time in the mirror offsets the earlier arrival of the faster ions. The two fields are tuned for first-order time focusing at the detector. A small residual spread remains.',
  '快离子先到达反射镜，却在镜内停留得更久。两级场强经过匹配，在探测器处实现一阶时间聚焦。高阶效应仍然会留下少量到达时间差。','∂t / ∂E ≈ 0'],
 tofMCP:['Multiply one impact into a pulse','双微通道板放大单次撞击',
  'An ion strikes a channel wall. Secondary electrons accelerate and strike again. The second plate tilts the other way and multiplies the cascade. A conical anode collects the charge for the counter.',
  '离子撞上微通道壁，释放二次电子。电子在电场中加速并再次撞壁。第二片通道反向倾斜，继续放大电子级联。锥形阳极收集电荷，向计数器输出电脉冲。','2 × MCP · 5.5°'],
 tofMass:['Put arrival times into one mass peak','把到达时间换算成一个质量峰',
  'For the same voltages and charge, flight time scales with the square root of mass. Allene and propyne have the same formula, C₃H₄. Their singly charged parent ions share one peak at nominal m/z 40.',
  '电压与电荷相同时，飞行时间与质量的平方根成正比。丙二烯和丙炔的分子式同为 C₃H₄。二者的单电荷分子离子落在同一个标称质荷比 40 的峰内。','m/z ∝ (t − t₀)²'],
 tofAllene:['Open the allene channel','先越过丙二烯电离阈值',
  'Repeat the experiment with a two-isomer mixture. Scan upwards from 9.4 eV. At 9.692 eV the allene channel opens. Wait for readout at each setting. The m/z 40 peak grows while propyne remains neutral.',
  '换用两种异构体的示例混合物重复实验，从 9.4 eV 开始向上扫能。越过 9.692 eV 后，丙二烯可以被电离，等到探测信号到达，40 号质量峰开始增长。此时丙炔仍为中性。','H₂C=C=CH₂ · 9.692 eV'],
 tofPropyne:['Open the propyne channel','再越过丙炔电离阈值',
  'Above 10.36 eV propyne can ionise as well. Its contribution increases the height of the very same mass peak. The second onset appears when the signal is plotted against photon energy.',
  '光子能量超过 10.36 eV 后，丙炔也能电离。它的贡献叠加在原来那个质量峰上。将信号随光子能量作图，就能看到第二个起点。','H₃C−C≡CH · 10.36 eV'],
 tofPIE:['Read two onsets in the efficiency curve','从光电离效率曲线辨认双起点',
  'Both parent ions reach the same mass bin. Plot the m/z 40 yield per incident photon. Two onsets agree with the NIST ionisation energies in this simulated mixture. Real assignments also need reference spectra and checks for fragments and other species.',
  '两种分子离子落在同一质量窗。按入射光子数归一化质荷比 40 的离子信号，得到光电离效率曲线。示例混合物的两个起点与 NIST 电离能对应。实际指认还需参考谱，并检查碎片和其他组分的干扰。','PIE · C₃H₄⁺']
};
export function tofReading(id,s,l){
 const {i,time:t,energy:e,ion:q,guide:y}=s;
 const row=(en,zh,x)=>[l(en,zh),x],fmt=(x,k=2)=>x.toFixed(k);
 const photon=row('Photon energy','光子能量',fmt(e,3)+' eV'),time=row('Flight time','飞行时间',fmt(t,3)+' μs');
 const energy=row('Axial energy','轴向动能',fmt(q.energy,0)+' eV'),mass=row('Nominal m/z','标称质荷比','40');
 const n=F.rings.filter(([p])=>p<=y).length;
 if(i===0)return [row('Heated length','加热长度','600 mm'),row('Bore','管内径','7 mm'),row('Tube wall','管壁厚度','1.5 mm')];
 if(i===1)return [row('Tip diameter','取样口径','200 μm'),row('Cone angle','锥角','25°'),row('Tip to light','尖端至交叉点','72 mm')];
 if(i===2)return [photon,row('Wavelength','波长',fmt(1239.841984/e)+' nm'),row('Crossing','交叉角','90°')];
 if(i===3)return [photon,row('Allene threshold','丙二烯阈值','9.692 eV'),row('Excess energy','剩余能量',fmt(e-F.allene,3)+' eV')];
 if(i===4)return [row('Rings passed','已通过电极',n+' / 14'),row('Inner diameter','当前孔径',n<=2?'2 mm':'25 mm'),row('Plate spacing','极片净间距','5 mm')];
 if(i===5)return [row('Rod length','杆长','15 mm'),row('Rod diameter','杆直径','6 mm'),row('Centre circle','杆心圆直径','12.2 mm')];
 if(i===6)return [row('Guide length','导引段长度','110 mm'),row('Beam radius','示意束半径',fmt(radiusAt(y)*1000,3)+' mm'),row('Trigger interval','触发间隔',fmt(1000/F.rate)+' μs')];
 if(i===7)return [row('First plate','第一电极','+'+fmt(F.pulse*s.extract,0)+' V'),row('Middle','中间电极','0 V'),row('Third plate','第三电极',fmt(-F.pulse*s.extract,0)+' V')];
 if(i===8)return [time,energy,row('Axial speed','轴向速率',fmt(Math.abs(q.vx)*1000,1)+' km/s')];
 if(i===9)return [time,energy,row('Potential rise','电势升高',fmt(q.barrier,0)+' V')];
 if(i===10)return [time,row('Axial velocity','轴向速度',fmt(q.vx*1000,1)+' km/s'),row('Penetration','进入镜区深度',fmt((q.p[0]-F.mirror)*1000,1)+' mm')];
 if(i===11){
  const spread=j=>1000*(Math.max(...paths.map(p=>p.times[j]))-Math.min(...paths.map(p=>p.times[j])));
  return [time,row('At mirror','镜前时间差',fmt(spread(3),1)+' ns'),row('At detector','探测器时间差',fmt(spread(8),2)+' ns')];
 }
 if(i===12)return [row('Plate diameter','板直径','25 mm'),row('Pore diameter','微孔直径','6 μm'),row('Bias angle','通道偏角','±5.5°')];
 if(i===13)return [mass,row('Reference time','参考飞行时间',fmt(reference.T,3)+' μs'),row('Relative count','相对计数',fmt(s.counts*100,0)+'%')];
 if(i===16)return [photon,mass,row('Relative yield','相对产额',fmt(s.scan.recorded.sum,3))];
 return [photon,row('Last readout','已读出能量',fmt(s.scan.observed,3)+' eV'),row('m/z 40 signal','40 号峰信号',fmt(s.scan.recorded.sum,3))];
}
