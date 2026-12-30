import {VUV,pressures,slitWidths,wavelength,grazing,outputAngle,bandMilliEV} from './hls-vuv.js';
import {rad} from './hls-time.js';
export const vuvText={
 vuvFan:['From the ring to BL03U','从储存环进入 BL03U',
  'Light leaves the BL03U undulator along the tangent. The beamline accepts a narrow fan in both directions. The undulator centre acts as the source, so there is no entrance slit.',
  '光沿BL03U 波荡器的切线离开储存环。光束线在水平和竖直方向各接收一小束发散光。光学系统直接把波荡器中心作为物点，入口不设狭缝。','BL03U · 1 × 1 mrad²'],
 vuvM1:['M1 turns a fan into parallel rays','M1 准直发散光束',
  'The rays graze the gold face of M1 at 7°. Its long, shallow curve corrects the fan in the plane of reflection. A tighter curve across the mirror corrects the sideways spread. The outgoing rays run nearly parallel.',
  '光线以 7° 掠过 M1 镀金镜面。沿镜长方向的缓弯收拢反射面内的发散光，横向弯曲的镜面则修正侧向发散。反射后的光线近乎平行。','M1 · 7°'],
 vuvGrating:['G1 sorts wavelengths by angle','G1 让不同波长沿不同角度出射',
  'The parallel beam reaches a plane grating with 200 grooves per millimetre. Waves from successive grooves reinforce each other in directions that depend on wavelength. Follow the blue and green rays as they separate from violet.',
  '平行光照到每毫米刻有 200 条槽的平面光栅上。相邻刻槽发出的波会沿特定方向相互增强，这个方向随波长改变。注意蓝、绿两组光线逐渐偏离紫色主光线。','G1 · 200 mm⁻¹'],
 vuvOrder:['Two orders share one direction','两个衍射级次重合',
  'The grating responds to diffraction order times wavelength. At 21.6 eV the wavelength is half that at 10.8 eV. The orange second order therefore follows the violet first order, all the way to the gas filter.',
  '入射方向固定时，光栅的出射方向取决于衍射级次与波长的乘积。21.6 eV 光的波长是 10.8 eV 光的一半，因此橙色二级光和紫色一级光方向相同，一同前往气体滤波器。','mλ · 10.8 / 21.6 eV'],
 vuvM2:['M2 converts angle into position','M2 把角度差变成位置差',
  'The second toroidal mirror focuses each parallel bundle at a different height. The 10.8 eV rays meet at the slit centre. Nearby energies focus just above and below it. Follow the converging rays into the filter.',
  '第二块环面镜把不同方向的平行光聚到不同高度。10.8 eV 的光在狭缝中心相遇，两侧相邻能量的焦点则落在它的上方和下方。沿着逐渐收拢的光线进入滤波器。','M2 · ≈ 5 m'],
 vuvCells:['Ten sections isolate the gas','十个腔室隔开气体和高真空',
  'Nine narrow passages limit gas flow between ten sections. Pumps remove gas on both sides of the inlet. The outermost coloured rays hit the first aperture. The much closer pair reaches the slit.',
  '十个腔室之间有九道窄孔，限制气体流动。进气口两侧的泵持续把气体抽走。离主光线最远的两束光被第一道孔挡下，更靠近中心的两束则能到达狭缝。','BL03U · 1 → 10'],
 vuvArgon:['Argon absorbs the higher orders','氩气吸收高阶光',
  'Section 6 admits argon. The orange higher-order component fades as it is absorbed. The 10.8 eV beam continues. The reported tests suppressed 99.97% of higher-order light above 400 Pa of argon.',
  '氩气从第 6 腔注入。橙色的高阶光被吸收，逐渐减弱，10.8 eV 主光束继续前进。论文报告，进气腔氩压高于 400 Pa 时，高阶光抑制率可达 99.97%。','Ar · 99.97%'],
 vuvSlit:['Select the exit opening','切换出射狭缝',
  'Inside section 8 a steel plate carries six openings. The wide slit passes the two neighbours as well as the central ray. Slide in the narrow slit and those neighbours hit the steel. The transmitted band becomes narrower.',
  '第 8 腔的钢片上有六道不同高度的狭缝。宽缝允许两侧相邻能量的光和主光线一起通过。换到窄缝，两侧的光打在钢片上，透过的能带随之变窄。','0.50 → 0.17 mm'],
 vuvScan:['Tune the energy at a fixed slit','保持狭缝不动，改变光子能量',
  'Rotate G1 a fraction of a degree. A different wavelength now travels along the same outgoing axis and reaches the centre of the slit. The example goes down to 9.4 eV, then scans up to 10.8 eV.',
  '把 G1 旋转不到一度，另一种波长就能沿相同的出射轴线抵达狭缝中心。示例先调回 9.4 eV，再向上扫描至 10.8 eV。','G1 · 9.4–10.8 eV'],
 vuvSample:['Into the ionization chamber','把选出的光送到电离室',
  'After the slit the accepted rays spread out again. Follow the central ray through the last two pumping sections to the chamber flange. Just beyond it, vacuum ultraviolet light crosses the molecular beam.',
  '穿过出射狭缝后，获选光线重新发散。沿主光线经过最后两个抽气腔，抵达电离室入口法兰。再往前一小段，真空紫外光就会与分子束交会。','10.8 eV · 114.8 nm']
};
const pct=u=>(u*100).toFixed(2)+'%';
export function vuvReading(id,s,l){
 const E=s.energy,nm=wavelength(E),energy=E.toFixed(2)+' eV';
 switch(id){
  case 'vuvFan':return [[l('From source','距光源'),s.s.toFixed(2)+' m'],[l('Full angle','接收全角'),'1 mrad'],[l('Fan width','光束全宽'),s.s.toFixed(2)+' mm']];
  case 'vuvM1':return [[l('Grazing angle','掠入射角'),'7°'],[l('Beam turn','光线偏角'),'14°'],[l('Object distance','物距'),'8.00 m']];
  case 'vuvGrating':return [[l('Photon energy','光子能量'),s.neighbour.toFixed(3)+' eV'],[l('Groove pitch','刻槽间距'),'5 μm'],[l('Angular offset','角度偏差'),((outputAngle(s.neighbour,1,E)+VUV.fold)*1e6).toFixed(1)+' μrad']];
  case 'vuvOrder':return [[l('First order','一级光'),E.toFixed(1)+' eV'],[l('Second order','二级光'),(2*E).toFixed(1)+' eV'],['mλ',nm.toFixed(2)+' nm']];
  case 'vuvM2':return [[l('To slit','至狭缝'),(VUV.slit-s.s).toFixed(2)+' m'],[l('Image distance','像距'),'5.00 m'],[l('At +3 meV','高 3 meV 时'),s.shift.toFixed(3)+' mm']];
  case 'vuvCells':{
   const p=pressures.find(([j])=>j===s.section)?.[1];
   return [[l('Section','腔室'),s.section+' / 10'],[l('Ar pressure','氩压'),p===undefined?'—':p===5e-7?'5 × 10⁻⁷ Pa':p+' Pa'],[l('Inlet','进气腔'),'6']];
  }
  case 'vuvArgon':return [[l('Suppressed','高阶光抑制率'),pct(1-s.leak)],[l('Residual','高阶光残余'),pct(s.leak)],[l('Ar inlet','进气腔氩压'),'610 Pa']];
  case 'vuvSlit':{
   const moving=Math.abs(s.slider-s.slot)>.0001;
   return [[l('Slit height','缝高'),moving?l('Moving','切换中'):s.width.toFixed(2)+' mm'],[l('Opening','狭缝编号'),moving?'—':(s.slot+1)+' / '+slitWidths.length],[l('Geometric band','几何带宽'),moving?'—':bandMilliEV(s.width,E).toFixed(2)+' meV']];
  }
  case 'vuvScan':return [[l('Selected energy','选定能量'),energy],[l('G1 tilt','光栅倾角'),Math.abs(s.angle/rad).toFixed(3)+'°'],[l('Grazing angle','掠入射角'),(grazing(E)[0]/rad).toFixed(3)+'°']];
  case 'vuvSample':return [[l('Photon energy','光子能量'),energy],[l('Wavelength','波长'),nm.toFixed(2)+' nm'],[l('From slit','距狭缝'),((s.s-VUV.slit)*1000).toFixed(0)+' mm']];
 }
}
