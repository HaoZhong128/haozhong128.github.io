import {scan,coord,probeU} from './cls-ct.js';
export const ctText={
 cell:['Illuminate a narrow band','照亮电芯的一段',
  'A sheet of parallel 70 keV X-rays crosses an upright 18650 cell. The beam illuminates just 7.48 mm of its height. A rotation stage turns the cell about its long axis.',
  '平行的 70 keV X 射线穿过竖立的 18650 电芯。一次只能照亮高度为 7.48 mm 的窄带。下方转台带动电芯绕长轴转动。','05ID-2 · 70 keV'],
 section:['Open the winding','剖开卷绕层',
  'Look down the rotation axis. Two spiral layers surround the bore. A dense tab and a gap sit off centre. Tracking the tab tells us how a single location moves across projections.',
  '沿转轴看向电芯截面，两层材料绕中心孔卷成螺旋。偏心位置各有一块高衰减标记和一处空隙。跟踪标记，就能辨认同一点在不同角度的投影。','18650 · Ø 18 mm'],
 attenuation:['What reaches the screen?','穿过电芯后还剩多少光',
  'The highlighted ray moves across one horizontal row of the beam. Every small thickness adds to the path integral p. The transmitted fraction falls exponentially as p increases.',
  '高亮光线在光束的一排采样位置上横向移动。沿途每一小段材料都对线积分 p 有贡献。p 越大，透射比例按指数规律降低。','T = exp(−∫ μ dl)'],
 scintillator:['Convert X-rays to light','闪烁体把 X 射线转成可见光',
  'Follow the transmitted beam to a LuAG:Ce crystal 55 cm away. Deposited energy produces visible light. The resulting stripe is brighter where more X-rays made it through the cell.',
  '跟随透射束到达 55 cm 外的 LuAG:Ce 晶体。X 射线在晶体内沉积能量，激发可见光。透过电芯的 X 射线越多，对应的条带就越亮。','LuAG:Ce · 500 µm'],
 camera:['Image the light stripe','将光带缩小成像',
  'A lens maps each point on the scintillator onto the camera. A pair of light cones shows the inversion and half-size optical image. Each 11 µm pixel spans 22 µm at the cell. The active field covers 1000 × 340 pixels.',
  '闪烁体上的各个发光点通过透镜在相机上成像。两束光锥展示倒像和缩小一半的过程。传感器的 11 µm 像元在电芯处对应 22 µm，有效视场为 1000 × 340 像素。','PCO Dimax HS4 · 0.5×'],
 calibrate:['Recover a line integral','从读数恢复线积分',
  'Subtract the dark count D from both the sample I and the open-beam flat F. Their ratio gives transmission. Taking its negative logarithm converts each corrected pixel into a line integral.',
  '样品读数 I 和空束平场 F 分别减去暗场 D，再取比值得到透射率。对透射率取负对数，就能将每一个校正后的像素变成沿光线的衰减积分。','p = −ln[(I − D)/(F − D)]'],
 rotation:['Rotate only the cell','只转动电芯',
  'Keep the beam and camera still. Rotate the cell and follow the off-centre tab. Its projected position u moves along the detector even though the distance to the rotation axis stays constant.',
  '光束与相机固定。转动电芯并跟踪偏心标记。它到转轴的距离始终不变，但在探测器上的投影位置 u 会随角度移动。','u = x cosθ + z sinθ'],
 sinogram:['Stack the projections','将投影排成正弦图',
  'Add one detector row per angle. The tab draws a sinusoid as the cylinder turns. The published scan used 700 views over a half turn. This synthetic slice uses 180 views and 176 detector bins.',
  '每转过一个角度就把探测器上的一排数据写入新的一行，偏心标记留下正弦轨迹。文献中每半圈采集 700 幅图。合成截面简化为 180 个角度、176 个探测通道。','180 × 176'],
 backproject:['Smear each ray back','沿光线反投影',
  'Watch the gold channel on each recorded row. Its value spreads back along an entire ray. All twelve rays pass through the same tab, while the other channels leave a blurred, streaky image.',
  '金圈标出每行投影中对应偏心标记的通道。探测值沿整条射线回填，十二个方向的金线都穿过同一标记。所有通道直接叠加会留下模糊的条纹。','12 × 15°'],
 ramp:['Restore fine boundaries','用斜坡滤波恢复边界',
  'A windowed ramp filter gives more weight to fine structure and suppresses the broad background. Notice the negative lobes beside strong edges. They help cancel the blur during backprojection.',
  '带窗斜坡滤波器提高细节的相对权重，抑制缓慢起伏的背景。强边界两侧出现负旁瓣，反投影时它们会抵消一部分模糊。','Hamming · |ν|'],
 reconstruct:['Recover one slice','重建一张横截面',
  'Each step adds six filtered views. On the last row of each group, orange adds and blue subtracts. The bore and winding emerge around the gold marker. This synthetic slice uses absorption alone.',
  '每步加入六个滤波角度。色带回放本组最后一行，橙色加、蓝色减。金圈所在的偏心标记、卷绕层和中心孔逐渐显现。合成图只模拟吸收。','FBP · 180 × 176'],
 stack:['Cover the full height','分段覆盖整节电芯',
  'In the experiment, nine overlapping scans covered the upright cell with 11 ms per exposure. The bands show their approximate positions. Only the selected cross section has been reconstructed here.',
  '实验中每幅曝光 11 ms，要完成九次高度略有重叠的扫描，才能覆盖这节竖立的电芯。彩带示意各次扫描的大致位置。这里仅重建了选定的一张截面。','9 × 700 · 365 s']
};
export function ctReading(id,s,l){
 const {row,channel:i,acquired,frame,band}=s;
 if(id==='cell')return [[l('Photon energy','光子能量'),'70 keV'],[l('Beam height','光束高度'),'7.48 mm'],[l('Cell height','电芯高度'),'65 mm']];
 if(id==='section')return [[l('Cell diameter','电芯直径'),'18 mm'],[l('Tab position','标记位置'),'(4, −3) mm'],[l('Axis distance','到轴距离'),'5.00 mm']];
 if(id==='scintillator')return [[l('Flight distance','传播距离'),(100*s.z).toFixed(1)+' cm'],[l('Screen','闪烁体'),'LuAG:Ce'],[l('Thickness','厚度'),'500 µm']];
 if(id==='camera')return [[l('Magnification','光学倍率'),'0.5×'],[l('Sensor pixel','传感器像元'),'11 µm'],[l('At sample','样品面等效像元'),'22 µm']];
 if(id==='rotation')return [[l('Rotation','转角'),row+'°'],[l('Tab on detector','标记投影'),probeU(s.theta).toFixed(2)+' mm'],[l('Tab radius','标记半径'),'5.00 mm']];
 if(id==='sinogram')return [[l('Simulated rows','模拟行数'),acquired+' / 180'],[l('Projection','投影角度'),row+'°'],[l('Tab position','标记投影'),probeU(s.theta).toFixed(2)+' mm']];
 if(id==='backproject')return [[l('Views added','已叠加方向'),frame+' / 12'],[l('Direction','投影方向'),s.rayRow+'°'],[l('Filter','滤波'),l('None','未滤波')]];
 if(id==='ramp')return [[l('Filter','滤波器'),l('Ramp','斜坡')],[l('Window','窗函数'),l('Hamming','汉明窗')],[l('Projection','投影角度'),'60°']];
 if(id==='reconstruct')return [[l('Views added','已叠加方向'),6*frame+' / 180'],[l('Row replay','回放角度'),s.rayRow+'°'],[l('Field','视场'),'22 × 22 mm']];
 if(id==='stack')return [[l('Height bands','覆盖分段'),band+' / 9'],[l('Views per band','每段投影数'),'700'],[l('Scan and return','扫描及复位'),'365 s']];
 const {p,raw,dark,flat}=scan();
 if(id==='attenuation')return [[l('Transmission','透射率'),(100*Math.exp(-p[i])).toFixed(1)+'%'],['u',coord(i).toFixed(2)+' mm'],['∫ μ dl',p[i].toFixed(3)]];
 return [[l('Corrected p','校正值 p'),p[i].toFixed(3)],['I − D',raw[i]+' − '+dark[i]],['F − D',flat[i]+' − '+dark[i]]];
}
