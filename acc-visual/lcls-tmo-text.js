import {TMO as G,tmoPort,radiusToE,frames} from './lcls-tmo.js';
export const tmoText={
 tmoMonitor:['Count photons without stopping the pulse','让光脉冲穿过气体监测器',
  'A small fraction of the 480 eV beam ionizes the gas in the first monitor. The separated charges give a reference signal for this pulse. The surviving photons travel on to the attenuator.',
  '第一台监测器中的稀薄气体吸收少量 480 eV 光子，产生的电荷在电场中分离，给出这一发的入射参考信号。其余光子继续进入衰减器。','GMD 1'],
 tmoAttenuate:['Thin the pulse with gas','用气体降低脉冲强度',
  'Each slice of gas removes a fraction of the photons that reach it. As the absorbing column grows, the number left falls exponentially. A transmitted photon still carries 480 eV.',
  '每一薄层气体都会吸收一部分到达它的光子。穿过的气柱越长，剩余光子数按指数规律下降。透过的单个光子仍携带 480 eV。','I / I₀ = exp(−τ)'],
 tmoRatio:['Compare the two monitors','比较同一发的两次读数',
  'The second gas monitor samples the transmitted beam. Dividing its calibrated signal by the upstream reading separates attenuation from pulse-to-pulse variation. An optical depth of 1.25 gives about 29% transmission here.',
  '第二台气体监测器读取透射信号。将它与上游同一发的标定读数相除，可减小入射脉冲起伏的影响。示例光学厚度为 1.25，透射率约 29%。','GMD 2 / GMD 1'],
 tmoTurn:['Turn north at the offset mirror','软 X 射线向北转入实验线',
  'M1K4 turns the central ray through 24 mrad. The grey line follows the incoming direction. Farther downstream the separation grows even though the grazing angle is only 12 mrad.',
  '光轴在 M1K4 处向北转过 24 mrad。灰线延续原方向。虽然掠射角只有 12 mrad，转向后的光束与灰线之间的距离会随传播逐渐增大。','M1K4 · SOMS'],
 tmoSlit:['Clip the scattered halo','挡住外围散射光',
  'Two pairs of opposed blades trim the outer rays in perpendicular directions. Watch the clear opening shrink around the central beam. The blade positions are an example setting.',
  '两对狭缝挡板沿相互垂直的方向向内移动，外围杂散光被挡住。中央光束从保留的通光口通过。开口大小取示例值。','SLIT1K4'],
 tmoVacuum:['Separate the vacuum regions','隔开不同的真空区',
  'Restricted openings limit gas flow from the sample region. Side pumps remove molecules while X-rays continue through the centre. The fast shutter stays open throughout the exposure.',
  '小孔限制样品区气体向上游流动，侧向真空泵抽走气体分子。曝光期间快门保持开启，X 射线沿中心通道通过。','NEH 1.1'],
 tmoKBH:['Focus across the hall','先收拢水平方向',
  'The first bendable Kirkpatrick–Baez mirror turns the beam north again. Its curvature makes the horizontal edge rays converge toward IP1. The vertical separation is still almost unchanged.',
  '第一块可弯曲的 KB 镜让光轴继续向北转。镜面曲率使水平方向的两条边缘光线向第一焦点 IP1 会聚，竖直方向的间距此时基本不变。','M2K4 · H'],
 tmoKBV:['Bring the second plane into focus','再收拢竖直方向',
  'M3K4 turns the ray upwards and focuses the other plane. The vertical rays have less distance left to converge, so their slope is steeper for the same entrance width.',
  'M3K4 把光轴向上转，并负责竖直聚焦。镜面距 IP1 更近，在相同入射宽度下，竖直边缘光线需要以更大斜率会聚。','M3K4 · V'],
 tmoWaist:['Meet at the first focus','两组边缘光线瞄准同一焦点',
  'Follow both envelopes toward the coaxial velocity map imaging spectrometer at IP1. A separate mirror pair serves DREAM at IP2. DREAM is inactive for low-rate X-ray experiments in Run 27.',
  '两组包络向 IP1 的同轴速度成像谱仪收拢。下游另一对聚焦镜为 IP2 的 DREAM 反应显微镜服务。第 27 轮未开放 DREAM 的低重频 X 射线实验。','IP1 · cVMI'],
 tmoBore:['Pass through the silver mirror','X 射线从银镜中央穿过',
  'X-rays pass through a 2 mm hole in the tilted mirror. Ahead, a shared 6 mm opening in the phosphor and microchannel plate preserves the incoming path. The mirror will later send visible light to a side camera.',
  '入射 X 射线穿过斜置银镜中央的 2 mm 孔，再穿过荧光屏和微通道板共轴的 6 mm 孔。稍后，银镜会把荧光送往侧面的相机。','Ag · ⌀ 2 mm'],
 tmoStack:['Enter the lens from behind','沿电透镜轴线入射',
  'The pulse crosses the detector bore and passes through a series of concentric apertures. Fourteen thin electrodes shape the electric field. The ionization region lies between the extractor and repeller.',
  '光脉冲从探测器背面穿过中心孔，接着依次穿过同心孔。14 片电极共同塑造电场。氖原子的电离区位于引出极和推斥极之间。','14 × 0.5 mm'],
 tmoJet:['Cross a skimmed neon jet','在焦点与氖原子束相遇',
  'A single skimmer selects the central part of a vertical jet. Only atoms within the tiny overlap with the focused X-rays contribute to the intended signal. Here the model tracks neutral neon.',
  '单个取样锥选出竖直气束的中心部分。与聚焦 X 射线重叠的小体积内，氖原子可以吸收光子。这里选取一个中性氖原子继续跟踪。','Ne · IP1'],
 tmoIonize:['Free a 2p electron','光子释放一个 2p 电子',
  'One 480 eV photon removes an outer electron. For the lowest Ne⁺ channel, subtract 21.56 eV to obtain 458.44 eV of kinetic energy. This example neglects ion recoil and fine structure.',
  '一个 480 eV 光子使氖原子失去外层电子。在最低的 Ne⁺ 通道中，扣除 21.56 eV 电离能后，光电子动能约为 458.44 eV。这里忽略离子反冲和精细结构。','Ne + hν → Ne⁺ + e⁻'],
 tmoShell:['One energy, many directions','同一动能对应不同发射方向',
  'Imagine repeating that interaction. Each point is a possible initial momentum. The length is fixed, while the direction varies. The denser horizontal lobes illustrate an angular bias along the X-ray polarization.',
  '设想重复多次电离。球壳上的每个点代表一次可能的初始动量，大小相同，方向各异。水平方向较密的两瓣示意沿光偏振方向的发射倾向。','|p| = √(2mE)'],
 tmoExtract:['Turn an electron upstream','把朝前飞的电子拉回上游',
  'Return to one electron launched partly downstream. Between the repeller and extractor its forward component falls to zero and reverses. The transverse velocity carries it sideways as it turns.',
  '回到一个初速度带有顺光分量的电子。在推斥极和引出极之间，它的纵向速度减到零，随后逆光飞行。与此同时，横向速度让它离开轴线。','e⁻ · cVMI'],
 tmoLens:['Map velocity onto position','把横向速度映射成落点',
  'The apertures widen toward the upstream detector. The field bends the trajectory so that its final position records the two initial transverse velocity components. The path here interpolates a velocity focus.',
  '沿电子运动方向，电极通孔逐渐变大。电场改变电子的飞行方向，使像面上的位置记录初始横向速度的两个分量。图中轨迹用满足速度聚焦条件的插值表示。','35 → 75 mm'],
 tmoConverge:['Compare nearby starting points','比较不同的出发位置',
  'Launch three examples with the same initial velocity from slightly different positions along the X-ray axis. The paths end at the same point in the ideal velocity map. A real lens leaves a finite spread.',
  '沿光轴选取三个相邻位置，让三个电子以相同初速度出发。在理想速度成像条件下，它们到达同一落点。实际透镜会留下有限展宽。','Δz = ±0.91 mm'],
 tmoMcp:['Multiply charge in a pore','在微通道内倍增电子',
  'The electron enters one channel in the 80 mm detector. Impacts on the wall release secondary electrons. The growing cascade stays near the original hit. Pore size and gain are enlarged for this view.',
  '电子进入直径 80 mm 的探测器中的一个微通道。每次撞壁都会释放次级电子，电荷逐级增加，同时保留最初落点的位置。通道和倍增过程已放大示意。','MCP · ⌀ 80 mm'],
 tmoPhosphor:['Convert charge into light','把电子信号变成光点',
  'The charge cloud crosses the short gap to the P47 phosphor screen. It produces a visible flash at nearly the same transverse coordinates as the original impact.',
  '倍增后的电子云跨过短间隙，打在 P47 荧光屏上。亮点的横向坐标与最初撞击微通道板的位置接近。','P47'],
 tmoCamera:['Reflect the flash toward the CCD','把荧光折向相机',
  'Light from the off-axis spot meets the silver coating away from the hole. The tilted mirror directs it through the camera lens. The incoming X-rays used the hole in the same mirror.',
  '偏离中心的光点发出的可见光照到银镜的镀膜区域，经反射后进入相机镜头。刚才入射的 X 射线经过的是这面银镜中央的孔。','P47 · Ag · CCD'],
 tmoAccumulate:['Build a photoelectron image','逐批积累光电子图像',
  'Accumulate 2,400 synthetic hits in batches of 100. The image shows a bright outer rim and a dark central hole. The hole has no sensitive material, so missing counts there cannot reveal the emission rate.',
  '每批写入 100 个合成事件，共积累 2,400 个。图像逐渐出现明亮的外缘和暗的中心孔。通孔处没有探测材料，不能根据该处没有计数推断电子发射率。','2,400 · cVMI'],
 tmoProject:['Tilt a momentum out of the plane','让动量转出像面',
  'Keep the total kinetic energy fixed and tilt the launch direction toward the beam. The projected radius shrinks. Two opposite axial components can yield the same point on the detector.',
  '总动能保持不变，把发射方向逐渐转向光轴，投影半径随之减小。正负相反的纵向分量可以在探测器上留下同一个点。','p⊥ = p sin θ'],
 tmoCalibrate:['Read the transverse energy','由半径读取横向动能',
  'The radius is proportional to transverse speed. With an example calibration of 500 eV at 38 mm, doubling the radius multiplies the transverse energy by four. A single point leaves the axial energy unknown.',
  '半径与横向速率成正比。用 38 mm 对应 500 eV 的示例标定，半径加倍时横向动能增至四倍。由单个落点无法确定纵向动能。','E⊥ = κ r²'],
 tmoRecover:['Fit the projected shell','拟合整幅投影恢复动能',
  'Compare the measured radii in this simulation with projections of trial energy shells. The calculation includes the central hole, detector edge and resolution. The best fit recovers the input energy to within the 1 eV scan step.',
  '把合成图像的半径分布与不同试探动能对应的球壳投影比较。计算包含中心孔、探测器边界和能量分辨率。最佳拟合值与输入动能相差不到一个 1 eV 扫描步长。','Ne 2p · cVMI']
};
const mm=v=>v.toFixed(2)+' mm',eV=v=>v.toFixed(2)+' eV',pct=x=>(100*x).toFixed(1)+'%';
export function tmoReading(id,s,l){
 const {i,x,target:q}=s;
 const distance=[l('Axial station','纵向位置'),x.toFixed(3)+' m'];
 const energy=[l('Photon energy','光子能量'),'480 eV'];
 const total=[l('Kinetic energy','光电子动能'),eV(G.E)];
 const diam=[l('MCP diameter','微通道板直径'),'80 mm'];
 const radius=r=>[l('Image radius','像面半径'),mm(r)];
 const angle=[l('Grazing angle','掠射角'),(i===3?12:14)+' mrad'];
 if(i===0)return [distance,energy,[l('Wavelength','波长'),G.lambda.toFixed(3)+' nm']];
 if(i===1)return [distance,[l('Optical depth','光学厚度'),s.depth.toFixed(2)],[l('Transmission','透射率'),pct(s.transmission)]];
 if(i===2)return [[l('GMD 1 reference','上游参考'),'1.000'],[l('GMD 2 relative','下游相对值'),x>=G.gmd2?G.pass.toFixed(3):'—'],[l('Ratio','比值'),x>=G.gmd2?pct(G.pass):'—']];
 if(i===3)return [distance,angle,[l('Northward shift','向北偏移'),mm(Math.abs(tmoPort(x)[2])*1e3)]];
 if(i===4)return [distance,[l('Full gap','全开口'),mm(s.aperture*2)],energy];
 if(i===5)return [distance,[l('Shutter','快门'),l('Open','开启')],[l('To M2K4','距 M2K4'),(103.4-x).toFixed(2)+' m']];
 if(i<=8)return [i===8?[l('To IP1','距第一焦点'),mm(1000*(G.ip-x))]:angle,[l('Horizontal radius','水平半宽'),Math.round(s.width*1e6)+' µm'],[l('Vertical radius','竖直半宽'),Math.round(s.height*1e6)+' µm']];
 if(i===9||i===10)return [[l('Mirror bore','银镜孔径'),'2 mm'],[l('Detector bore','探测器孔径'),'6 mm'],[l('To interaction','距作用点'),mm((G.ip-x)*1000/G.out[0])]];
 if(i===11)return [[l('Sample','样品'),'Ne'],[l('Skimmer','取样锥'),'⌀ 2 mm'],energy];
 if(i===12)return [energy,[l('Threshold','电离阈值'),eV(G.binding)],[l('Photoelectron','光电子动能'),s.ion>=.5?eV(G.E):'—']];
 if(i===13)return [total,[l('Momentum','动量'),G.p0.toFixed(2)+' a.u.'],[l('Example β','示例 β'),G.beta.toFixed(1)]];
 if(i===14||i===15){
  const a=s.point.map((v,j)=>(v-G.centre[j])*1000),z=a.reduce((r,p,j)=>r+p*G.out[j],0);
  return [[l('Axial position','轴向位置'),mm(z)],[l('Off axis','离轴距离'),mm(Math.sqrt(Math.max(0,a.reduce((r,v)=>r+v*v,0)-z*z)))],[l('Initial E⊥','初始横向动能'),eV(q.transverse)]];
 }
 if(i===16)return [[l('Starting spread','起点跨度'),'1.82 mm'],[l('Final spread','理想终点跨度'),'0 mm'],radius(q.r)];
 if(i===17||i===18)return [diam,[l('Horizontal hit','水平坐标'),mm(q.h)],[l('Vertical hit','竖直坐标'),mm(q.v)]];
 if(i===19)return [[l('Source','光源'),'P47'],[l('Mirror tilt','示意镜面倾角'),'45°'],[l('Camera limit','相机频率上限'),'120 Hz']];
 if(i===20)return [[l('Recorded hits','已写入事件'),String(s.written)],[l('Batch','批次'),s.written/G.group+' / '+frames.length/G.group],[l('Blind radius','盲区半径'),'3 mm']];
 if(i===21||i===22)return [radius(s.radius),[l('Transverse energy','横向动能'),eV(radiusToE(s.radius))],i===21?total:[l('Scale κ','标定系数 κ'),G.scale.toFixed(3)+' eV/mm²']];
 return [[l('Trial energy','试探动能'),s.trial+' eV'],[l('Input energy','输入动能'),eV(G.E)],[l('Difference','与输入差值'),eV(Math.abs(s.trial-G.E))]];
}

