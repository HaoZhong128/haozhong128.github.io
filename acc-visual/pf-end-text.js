import {PF as G,endStages,signalAt,readAt,temperature,offset,measure} from './pf-end.js';
const rows=[
 ["A vertical fan","竖直扇形光束","The superconducting wiggler moves the electrons up and down. Its vertically polarized X-rays spread into a tall fan that can be diffracted in the horizontal plane.","超导摆动器让电子上下摆动。产生的竖直偏振 X 射线形成高而窄的光扇，便于在水平面内安排衍射光路。","BL-14C"],
 ["Admit the fan","截取白光束","Opposing slit blades admit the central part of the white beam. Rays beyond the vertical edges stop here.","成对的狭缝叶片保留白光的中央部分。超出上下边缘的光线在这里被截住。","40 × 8 mm"],
 ["Select one wavelength","选取波长","The first silicon crystal diffracts a narrow band out of the white beam. Its angle selects 17.8 keV for the thermal imaging example.","第一块硅晶体从连续谱中衍射出窄能带。此处按热成像实验选取 17.8 keV。","Si(220)"],
 ["A parallel exit","平行出射","The second crystal turns the selected beam parallel to the original direction. The offset leaves room to block the remaining white light.","第二块晶体使选出的光束与原方向平行，横向错开后可以挡住剩余白光。","DCM"],
 ["Define the exit aperture","整形出射光束","A second aperture defines the usable beam. The open shutter allows it to enter the experimental hutches.","第二组狭缝限定出射光束的范围。快门开启后，光进入实验棚。","DSS"],
 ["Pass through C1","穿过 C1 实验棚","The upstream bench accommodates user optics. In this configuration the beam continues into C2, which houses the interferometer.","上游平台可布置用户自带光学元件。本次光束穿过 C1，继续到达安装干涉仪的 C2。","C1 → C2"],
 ["Expand the narrow dimension","展宽水平光斑","A crystal cut at an angle to its lattice planes accepts a narrow strip at grazing incidence. The diffracted beam leaves at a steeper angle and becomes wider.","晶体表面与晶面不平行。窄光束以小掠角入射，从较大的掠角出射，水平方向随之展宽。","Si"],
 ["Split a coherent pair","分出两条相干光路","At wafer S a transmitted ray and a diffracted ray start two paths. Four thin wafers are machined on two separate silicon blocks.","第一片薄硅片 S 使透射光与衍射光分走两路。四片薄硅片分别加工在两个独立的硅晶块上。","S"],
 ["Send light through water","照射水管","M₁ directs one arm through a rotating polypropylene tube filled with water. The other arm bypasses the tube.","M₁ 把一路光引向装满水的聚丙烯管。水管可转动，另一路光从管外经过。","M₁"],
 ["Create a temperature gradient","形成温度梯度","A ceramic heater above the water creates a warm upper layer. The surrounding water jacket provides a cooler boundary. Colors show the synthetic model input.","上端陶瓷加热器使水管上部升温，外围水套提供较冷的边界。这里的颜色显示合成模型的输入温度。","H₂O"],
 ["Density changes phase","密度改变相位","Warm water expands and its electron density falls. Along a ray the change in electron density accumulates into a phase difference relative to cold water.","温水膨胀，电子密度下降。沿着光线，电子密度变化逐段累积，产生相对冷水的相位差。","Δφ"],
 ["Step the reference","移动参考光楔","A vertical motion of the acrylic wedge changes the thickness on the reference path. Three calibrated positions impose phase steps spaced by 120°.","上下移动有机玻璃楔，改变参考光穿过的厚度。三个经过标定的位置依次引入相差 120° 的相移。","PMMA"],
 ["Match the paths","匹配两臂光程","Wafer M₂ steers the reference beam toward the analyzer. Both arms traverse the same pair of geometric lengths in opposite order.","M₂ 把参考光引向分析片。两臂依次经过一长一短两段，顺序相反，几何总长度相等。","M₂"],
 ["Recombine the waves","让两路光重新叠加","The beams overlap on wafer A. Here we sweep phase through one cycle. Light shifts between the gold imaging output and the blue feedback output.","两路光在 A 片重合。示例连续改变一个周期的相位差，观察光强如何在金色成像出口和蓝色反馈出口之间转移。","A"],
 ["Keep the fringes still","稳定干涉条纹","A second camera watches the reference output. Small piezo corrections to the second block reduce slow fringe drift.","第二台相机盯住反馈出口。压电驱动器微调第二块硅晶体，抑制条纹的缓慢漂移。","PZT"],
 ["Convert X-rays to visible light","把 X 射线转成可见光","At the imaging output a thin scintillator converts the X-ray interference pattern into a visible image.","在成像出口，薄闪烁屏把 X 射线干涉图样转换成可见光图像。","GOS"],
 ["Relay through fibres","通过光纤传像","A tapered fibre bundle reduces the image size to match the sensor. Each fibre preserves its position within the image.","锥形光纤束把画面缩小到适合传感器的尺寸。各根光纤保留图像中对应的位置关系。","1 : 1.4"],
 ["Integrate a frame","积累一帧信号","The cooled CCD stores charge proportional to the visible light reaching each pixel. The central region is enlarged here.","冷却 CCD 按每个像元接收的可见光强度积累电荷。这里放大显示中央区域。","CCD"],
 ["Record cold water","记录冷态参考","First record all three wedge positions with cold water. A matched reference removes the static phase of the tube and optics.","先在冷水状态下记录三个楔片位置的图像。匹配的参考相位可抵消管壁与光学元件的固定影响。","ΔT = 0"],
 ["First exposure","第一帧曝光","With the heater at steady power, record the first interference image. Identical brightness can correspond to two different phases.","加热功率稳定后拍下第一幅干涉图。相同的亮度可能对应两个不同相位。","0°"],
 ["Second exposure","第二帧曝光","Advance the wedge by one step. The same projected water distribution now produces a different intensity image.","光楔移动一步。水温分布保持不变，同一投影却给出不同的亮度图。","120°"],
 ["Third exposure","第三帧曝光","The third position completes one cycle of sampling. The three intensities determine the two quadratures of the fringe.","第三个位置补齐一个周期内的采样。三次强度可算出干涉条纹的正弦、余弦分量。","240°"],
 ["Recover the phase","恢复相位","Use both quadratures to recover phase, then subtract the cold reference. The color map initially wraps each result into a single cycle.","由正弦、余弦两分量恢复相位，再减去冷态参考。此时色彩图只保留一个周期内的相位。","atan2"],
 ["Undo the phase wraps","展开相位","Start outside the tube and follow neighboring pixels. Add a full cycle wherever a wrap would otherwise cause a discontinuity.","从管外开始检查相邻像元。遇到跨周期的跳变时补回整周，使温度投影连续。","2π"],
 ["Rotate the sample","旋转样品","Rotate the tube while keeping the temperature field steady. At each orientation the interferometer samples a different family of lines through the same water volume.","让温度场保持稳定并旋转水管。每转到一个角度，干涉仪就从新的方向穿过同一体积。","360°"],
 ["Build a sinogram","排列成正弦图","Stack one row from every projection. A feature away from the rotation axis traces a sinusoid as the tube turns.","从每张投影图取同一行，按角度依次排列。偏离转轴的结构会在图上留下正弦曲线。","500"],
 ["Apply the ramp filter","斜坡滤波","Raw backprojection spreads a point into a blur. Weighting higher spatial frequencies before backprojection makes the edges sharper.","简单反投影会使点扩散成一片。先在投影中加强较高的空间频率，可使重建边缘更清楚。","Ram-Lak"],
 ["Backproject a slice","反投影重建切片","Spread each filtered line back along the rays that contributed to it. The live reconstruction uses 50 angles from the half-turn of independent views.","把每条滤波后的投影沿原来的光线方向铺回切片。演示从半圈独立方向中等距取 50 个角度重建。","50"],
 ["Inspect each depth","逐层查看","Repeat the inversion at successive depths. The calibrated density change estimates the temperature rise of water at each point.","沿管高逐层执行逆变换。按水的密度变化标定，估计各处温升。","Δρ"],
 ["Assemble the water volume","叠成温度体图","Stack the reconstructed slices and cut away the near half. Warm colors concentrate near the upper heater.","把重建切片逐层叠放，剖开前半管。暖色主要集中在上端加热器附近。","3D"],
 ["Compare the center line","比较管心温度","Compare the recovered temperatures with the input field along the tube. The model uses a constant expansion coefficient. It is a synthetic demonstration.","沿管心对比重建温度与输入值。这里用恒定的体膨胀系数做合成演示，未使用实测温度。","T(y)"]
];
export const endText=Object.fromEntries(endStages.map((stage,i)=>[stage,rows[i]]));
export function endReading(stage,s,l){
 const {i,s:d,t,frame,view,row}=s;
 const E=[l('Photon energy','光子能量'),'17.8 keV'],loc=[l('Optical path','光程'),d.toFixed(2)+' m'];
 const beam=[l('Aperture V × H','开口 竖直 × 水平'),'40 × 8 mm'],w=[l('Wavelength','波长'),(G.lambda*1e3).toFixed(2)+' pm'];
 const focus=[l('Below the top','距水面'),G.depth(row).toFixed(2)+' mm'],temp=v=>v.toFixed(2)+' °C';
 if(i<2)return [loc,beam,[l('Ring energy','电子能量'),'2.5 GeV']];
 if(i<7)return [loc,E,i===2||i===3?[l('Bragg angle','布拉格角'),(G.theta*180/Math.PI).toFixed(2)+'°']:w];
 if(i===13)return [['Δφ',(s.t*360).toFixed(0)+'°'],[l('Image','成像出口'),(100*s.output).toFixed(1)+'%'],[l('Feedback','反馈出口'),(100*(1-s.output)).toFixed(1)+'%']];
 if(i<9||i===12)return [E,w,[l('Model arm length','几何臂长'),(G.k+G.l).toFixed(3)+' m']];
 if(i===9||i===10)return [[l('Diameter','水管直径'),'10 mm'],[l('Heating power','加热功率'),'5.3 W'],i===10?['Δφ',measure().phase[offset(0,G.plane,26)].toFixed(3)+' rad']:[l('Upper centre','上部中心'),temp(20+s.level*(temperature(26,26,0)-20))]];
 if(i===11)return [[l('Wedge phase','光楔相移'),(120*s.wedge).toFixed(1)+'°'],[l('Step','步距'),'120°'],E];
 if(i===14)return [[l('Angular stability','角稳定度'),'< 1 nrad'],[l('Correction','校正装置'),'PZT'],w];
 if(i===15||i===16||i===17)return [[l('GOS thickness','闪烁层厚度'),'30 µm'],[l('CCD pitch','CCD 像元'),'9 µm'],[l('Input sampling','输入采样间距'),'12.5 µm']];
 const signal=[l('Relative signal','相对强度'),signalAt(0,26,G.plane,frame,i===18).toFixed(3)];
 if(i<=21)return [[l('Reference phase','参考相位'),(120*frame)+'°'],signal,[l('Exposure','单次曝光'),'1 s']];
 if(i<=23){
  const data=measure(),j=offset(0,G.plane,s.column);
  return [[l('Position','横向位置'),G.coord(s.column).toFixed(3)+' mm'],[l('Wrapped','包裹相位'),data.wrapped[j].toFixed(3)+' rad'],[l('Unwrapped','展开相位'),data.phase[j].toFixed(3)+' rad']];
 }
 if(i<26)return [[l('Projection','投影序号'),(view+1)+' / 500'],[l('Rotation','转角'),(view*.72).toFixed(2)+'°'],focus];
 if(i<=27)return [focus,[l('Filter','滤波器'),'Ram-Lak'],[l('Views used','重建角数'),(i===26?50:s.pass+1)+' / 50']];
 return [focus,[l('Model input','温度输入'),temp(temperature(26,26,row))],[l('Recovered','反演温度'),temp(readAt(26,26,row))]];
}

