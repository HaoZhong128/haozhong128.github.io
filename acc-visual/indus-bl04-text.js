import {B,NX,NY,rows} from './indus-bl04.js';
import {rad} from './indus-time.js';
export const bl04Text={
 bl04Fan:['A tangent from DP-2','从 DP-2 沿切线出光',
 'As the electron turns through DP-2, the direction of its radiation changes. BL04 accepts a narrow fan at the 10° port. Its central ray follows the tangent as the electron continues around the ring.',
 '电子在 DP-2 弯铁内转向，辐射方向也随之改变。BL04 在 10° 端口接收其中一小片扇形光束。中心光线沿切线直行，电子继续沿环运动。','DP-2 · 10°'],
 bl04Front:['Carry the white beam','在真空中输送白光',
 'The port accepts 5.5 mrad horizontally and just 0.5 mrad vertically. A thin, wide ribbon develops in the evacuated pipe. At the entrance window the accepted fan is already about 102 mm wide.',
 '端口的水平接收角为 5.5 毫弧度，竖直方向只有 0.5 毫弧度。真空管中的光束逐渐展开成扁平光带，到入口窗时宽度已约为 102 毫米。','5.5 × 0.5 mrad'],
 bl04Window:['Remove heat at the Be window','铍窗吸热与水冷',
 'Low-energy photons are preferentially absorbed in the entrance foil. Heat flows into its copper frame and then into cooling water. The 180 W value is the design heat load of the assembly.',
 '较低能量的光子更容易被入口铍箔吸收。热量从铍箔传到铜框，再被冷却水带走。180 瓦是这一窗组件的设计热负荷。','Be · 0.4 mm'],
 bl04Blades:['Read the beam edges','从光束边缘测位置',
 'Two pairs of carbon blades sample opposite edges. A small horizontal shift changes the left and right photoelectron currents in opposite directions. Their normalized difference indicates the displacement.',
 '两对热解碳叶片分别接触光束的相对边缘。光束水平微移，两侧光电流一增一减。把电流差除以电流和，就能判断位移方向。','ΔI / ΣI'],
 bl04Slit:['Trim the fan with four jaws','四片狭缝裁出光带',
 'Tungsten carbide jaws move in horizontal and vertical pairs. Photons beyond the opening stop at the blades. The surviving rays keep their original directions.',
 '两对碳化钨刀片分别限定水平和竖直开口。开口外的光子被刀片挡住，穿过的光子仍沿原方向前进。','19.5 m'],
 bl04White:['The lower exit carries white light','白光走下层出口',
 'With the first crystal lowered, many photon energies pass straight through. Follow the lower window. The upper window stays dark. The next sequence switches to monochromatic operation.',
 '第一块晶体降到光路下方，不同能量的光子直行到下层铍窗。此时上层出口没有光。接下来切换到单色模式。','Δy = 0'],
 bl04Crystal:['Select a wavelength in silicon','硅晶体选择波长',
 'The first Si(111) crystal rises into the beam. Scattering from neighbouring planes adds in phase when the extra distance 2d sin θ equals a wavelength. Water cools the back of this crystal.',
 '第一块 Si(111) 晶体进入光路。相邻晶面散射出的光相差 2d sin θ 的路程，当它等于一个波长时，散射波同相叠加。第一块晶体背面采用水冷。','2d sin θ = λ'],
 bl04Return:['A second reflection restores direction','第二次反射恢复方向',
 'The first crystal sends the selected beam upwards by twice the Bragg angle. Parallel planes on the second crystal turn it through the opposite angle. The outgoing ray is horizontal again.',
 '第一块晶体把选出的光向上偏转两倍布拉格角。第二块晶体的晶面与第一块平行，光线反向偏转同样的角度，出射后重新水平前进。','+2θ · −2θ'],
 bl04Fixed:['Tune energy at a fixed height','调谐能量，固定出口高度',
 'Higher energy requires a smaller Bragg angle. The second reflection must then occur farther downstream to keep a 25 mm rise. Both crystals rotate together. Translation keeps the upper exit aligned.',
 '能量越高，布拉格角越小。要保持 25 毫米的高度差，第二次反射就要发生在更远的位置。两晶体同步转动，并通过平移始终对准上层出口。','8–35 keV'],
 bl04Exit:['Shape the selected beam','整形单色光束',
 'The demonstration settles at 24 keV. Exit slits trim the beam about the raised axis. The blades limit its footprint without moving the selected energy.',
 '演示将光子能量设在 24 千电子伏。出射狭缝围绕抬高后的光轴收拢，缩小光束截面，所选光子能量保持不变。','24 keV'],
 bl04Gate:['Clear the upper window','打开通往上层铍窗的光路',
 'A thick tungsten shutter blocks both paths when closed. Once clear, only the selected beam reaches the upper exit foil. Both exit foils are 0.4 mm thick and their centres are 25 mm apart.',
 '钨制安全快门关闭时会挡住两条光路。快门移开后，此时只有选出的单色光到达上层铍窗。两片出口铍箔均厚 0.4 毫米，中心相隔 25 毫米。','W · 200 mm'],
 bl04I0:['Measure the incident intensity','测量入射强度',
 'X-rays ionize gas between the chamber electrodes. The collected current tracks the incident intensity I₀. Dividing the downstream signal by this reference reduces the effect of source fluctuations.',
 'X 射线使电极之间的气体电离。收集到的电流随入射强度 I₀ 变化。把下游信号除以这个参考值，可减轻光源强度波动的影响。','I₀'],
 bl04Pencil:['Define one sampling point','用细束限定采样区域',
 'A small aperture selects a pencil beam from the wider stripe. The beam stays in one place while the sample moves. A smaller illuminated area can separate finer details but passes fewer photons.',
 '小孔从光带中选出一束细光。扫描时光束固定，样品移动。减小照射区域可以区分更细的结构，同时能通过的光子也会减少。','X · Y'],
 bl04Phantom:['Five rows of test spots','五排不同元素的圆斑',
 'The test pattern follows the BL04 demonstration. From top to bottom the rows contain Mo, Ni, Fe, Cu and Zn. Adjacent spots differ by 0.1 percentage point in this example. Colours identify elements.',
 '样品参照 BL04 的成像实验布置。自上而下五排依次为钼、镍、铁、铜、锌。本示例相邻圆斑的浓度相差 0.1 个百分点，颜色表示元素种类。','Mo · Ni · Fe · Cu · Zn'],
 bl04Pixel:['One dwell, two measurements','一次停留，同步采集',
 'A spot of molybdenum moves into the beam. The forward camera and the detector at right angles record during the same interval. Their measurements share one stage address.',
 '一个钼圆斑进入光束。正前方相机和侧向探测器在同一段时间内采集信号，并为两份数据写入同一个样品台坐标。','I · XRF'],
 bl04Pass:['Count what passes through','记录穿透样品的光',
 'The forward scintillator converts transmitted X-rays to visible light. A mirror directs that light into the camera. Transmission falls exponentially as the material along the ray attenuates it.',
 '正前方的闪烁屏把透过样品的 X 射线转成可见光，反射镜再把可见光引向相机。射线沿途受到的衰减越强，透射率就按指数规律降得越低。','I / I₀'],
 bl04Xrf:['Collect fluorescence at 90°','在 90° 方向接收荧光',
 'A 24 keV photon can eject a K-shell electron from Mo. As a vacancy is filled, an X-ray can leave in a new direction. The side detector accepts a small fraction of this fluorescence.',
 '24 千电子伏的光子能打出钼的 K 层电子。外层电子填补空位时，可能向新的方向发出 X 射线。侧方探测器接收其中一小部分荧光。','90°'],
 bl04Line:['Locate the Mo line','找到钼的特征峰',
 'The energy needed to remove a K electron from Mo is about 20 keV. The Kα₁ photon carries the smaller difference between the L₃ and K levels. Its peak appears near 17.479 keV.',
 '从钼的 K 层移走电子需要约 20 千电子伏。Kα₁ 光子的能量是 L₃ 层与 K 层之间较小的能级差，峰位约为 17.479 千电子伏。','Mo Kα₁'],
 bl04Row:['Build the first stripe','逐点写入第一排',
 'The stage steps across the Mo spots and reverses direction on the next line. Each completed location adds a transmission value and an energy spectrum. Empty cells have yet to be recorded.',
 '样品台逐步扫过钼圆斑，换行后反向移动。每个采集完的位置都写入一个透射值和一份能谱。空白网格表示尚未采集。','30 × 5'],
 bl04Raster:['Scan the remaining rows','蛇形扫描其余四排',
 'Divide the dark-corrected forward signal by the incident monitor reading. For the same position, subtract the background on either side of each line and choose the strongest response above the threshold.',
 '前向信号先减去暗计数，再除以入射监测读数。同一测点的侧向能谱用各条特征线两侧的信号估计背景，扣除后选出超过阈值的最强峰。','30 × 25'],
 bl04Peaks:['Match a line to an element','把峰位与元素对应',
 'Read back one stored spectrum from each row. The peak changes position with the element. Ni, Cu and Zn lie close together, while the Mo line lies well above this group.',
 '依次读出每排保存的一份能谱。元素不同，特征峰位置也不同。镍、铜、锌的峰比较接近，钼的峰位则远高于这一组。','Kα₁'],
 bl04Contrast:['Same element, different amounts','同种元素，不同含量',
 'Compare the six Zn spots. The peak stays at 8.639 keV while its intensity falls. The response shown here assumes the same matrix and thickness. A real concentration measurement needs calibration.',
 '对比六个锌圆斑，峰位保持在 8.639 千电子伏，峰强逐步下降。这里假设基体和厚度相同，真实的定量分析还需要标定。','Zn · 8.639 keV'],
 bl04Maps:['Compare the registered images','对照同一坐标的两幅图',
 'A dark transmission pixel indicates greater attenuation. On the fluorescence map, hue identifies the line and colour intensity follows the response. Both images come from one raster, with no second exposure.',
 '透射图越暗，表示衰减越强。荧光图用色相区分特征线，用颜色深浅表示响应强弱。两幅图来自同一次扫描，回看时无需再次曝光。','I / I₀ · XRF']
};
export function bl04Reading(id,s,l=(en,zh)=>en){
 if(!s||!Object.hasOwn(bl04Text,id))return null;
 const x=[l('Axial distance','轴向距离'),s.x.toFixed(2)+' m'],E=[l('Photon energy','光子能量'),s.energy.toFixed(2)+' keV'];
 const theta=[l('Bragg angle','布拉格角'),(s.theta/rad).toFixed(2)+'°'],gap=[l('Horizontal gap','水平间距'),((s.x2-B.first)*1000).toFixed(1)+' mm'];
 const T=[l('Transmission','透射率'),(s.pixel.T*100).toFixed(1)+'%'],el=s.pixel.element,r=rows[el],line=['Kα₁',r?r.line.toFixed(3)+' keV':'—'];
 const sample=[l('Element','元素'),r?.symbol??l('Support','基底')],amount=[l('Example content','示例浓度'),s.pixel.percent.toFixed(1)+'%'];
 const percent=p=>(100*p).toFixed(1)+'%',count=[l('Net response','净峰强'),String(Math.round(Math.max(...s.pixel.windows)*s.dwell))];
 switch(s.i){
  case 0:case 1:return [x,[l('Fan width','扇束宽度'),(s.x*5.5).toFixed(1)+' mm'],[l('Height','光带高度'),(s.x*.5).toFixed(2)+' mm']];
  case 2:return [x,[l('Be foil','铍箔厚度'),'0.4 mm'],[l('Design load','设计热负荷'),'180 W']];
  case 3:return [[l('Left','左侧'),percent(s.left)],[l('Right','右侧'),percent(s.right)],['ΔI / ΣI',s.offset.toFixed(3)]];
  case 4:return [x,[l('Model width','示意开口宽'),s.width.toFixed(1)+' mm'],[l('Model height','示意开口高'),s.height.toFixed(1)+' mm']];
  case 5:return [x,[l('First crystal','第一晶体'),l('Lowered','已降下')],[l('Exit height','出射高度'),'0 mm']];
  case 6:return [theta,['Si(111) · d','3.1356 Å'],['λ',s.lambda.toFixed(4)+' Å']];
  case 7:return [theta,gap,[l('Ray height','光线高度'),(s.path.at(s.x)[1]*1000).toFixed(1)+' mm']];
  case 8:return [E,theta,gap];
  case 9:return [E,[l('Slit width','狭缝宽度'),(2+12*s.exitOpen).toFixed(1)+' mm'],[l('Slit height','狭缝高度'),(1+2*s.exitOpen).toFixed(1)+' mm']];
  case 10:return [x,[l('Shutter lift','快门行程'),percent(s.gate)],[l('Exit height','出射高度'),'25 mm']];
  case 11:return [['I₀',s.I0.toFixed(3)],[l('Plate gap','极板间距'),'18 mm'],[l('Electrode','电极长度'),'50 mm']];
  case 12:return [x,E,[l('Model spot','示意束斑'),'0.6 mm']];
  case 13:return [sample,amount,[l('Rows','样品排数'),'5']];
  case 14:return [[l('Dwell progress','采集进度'),percent(s.dwell)],T,count];
  case 15:return [T,['Σμt',s.pixel.tau.toFixed(3)],[l('Traversal','传播进度'),percent(s.arrival)]];
  case 16:return [E,[l('Detector angle','探测夹角'),'90°'],line];
  case 17:return [E,[l('Mo K edge','钼 K 边'),'20.0 keV'],line];
  case 18:case 19:return [[l('Recorded','已采集'),s.written+' / '+(NX*NY)],T,sample];
  case 20:return [sample,line,count];
  case 21:return [[l('Inferred in model','示例反演浓度'),s.pixel.response.toFixed(2)+'%'],line,count];
  case 22:return [sample,T,line];
 }
}
