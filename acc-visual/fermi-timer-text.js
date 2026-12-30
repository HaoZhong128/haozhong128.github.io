import {SAW} from './fermi-saw.js';
import {chart,blue,line,dot,teal,navy,violet,orange,label,grey} from './fermi-chart.js';
import {clamp,fraction,lerp} from './fermi-time.js';
export const timerText={
 splitter:['Divide a single wavefront','把同一波前分成三路',
 'A switching mirror sends both wavelengths to TIMER. M1 intercepts half of the wavefront and lifts it above the other half. M2 then divides the lower part sideways. At this point each path still carries both wavelengths.',
 '切换镜把两种波长一起送入 TIMER。M1 截取一半波前并向上反射，剩下的一半再由 M2 沿水平方向分成两路。此时每一路都仍含两种波长。','M1 → M2'],
 pumps:['Equal paths for the pumps','让两路泵浦同时到达',
 'The transmission filters suppress 13.3 nm light in both pump arms. Two toroidal mirrors direct the remaining 39.9 nm pulses toward the sample. Their paths look very different, but their total lengths match.',
 '两条泵浦支路的透射滤片抑制 13.3 纳米光。两块环面镜把余下的 39.9 纳米脉冲引向样品。两条光路的形状不同，总长度却相同，因此两束光同时到达。','2 × 39.9 nm'],
 delay:['Give the probe a longer path','让探测光晚一点到',
 'M3 and M4 return the upper branch to the plane of the pumps. Four mirrors at 45° form a detour. Move the middle pair sideways and two legs lengthen together. The delay grows while the exit direction stays fixed.',
 'M3 和 M4 让上方的支路回到泵浦所在平面。四块 45° 反射镜围出一段折线路径。横移中间两块镜子会让两段光程一起增长，出射方向保持不变。','ΔL = c Δt'],
 coatings:['Select the short wavelength','多层膜选出短波长',
 'The four mirrors also select the probe wavelength. The chosen multilayers have a band centred near 13.4 nm. They reflect the 13.3 nm component while strongly suppressing 39.9 nm. The expanded layers are schematic.',
 '四块镜子也负责选色。这组多层膜的反射带中心约为 13.4 纳米，能反射 13.3 纳米探测光，同时强烈抑制 39.9 纳米光。画面放大了膜层结构。','13.4 nm → 13.3 nm'],
 focus:['Bring three pulses together','三束光会聚在同一处',
 'Set the probe delay to four acoustic cycles, about 77 ps. The two pumps approach from opposite sides of the normal at 13.8°. The probe arrives at 4.56°. All three beams reach the same spot. A later scan varies only the probe delay.',
 '将探测光延迟设为四个声波周期，约 77 皮秒。两束泵浦光在水平面内从两侧以 13.8° 入射，探测光以 4.56° 入射。三束光聚到同一处，稍后的扫描只改变探测光的延迟。','27.6° · 4.56°']
};
export function timerReading(id,s,l){
 const gap=[l('Added path','增加光程'),s.extra.toFixed(2)+' mm'];
 if(id==='splitter')return [['M1',l('Vertical','上下分束')],['M2',l('Horizontal','左右分束')],[l('Paths','支路数'),'3']];
 if(id==='pumps')return [['A · λ','39.9 nm'],['B · λ','39.9 nm'],['Δt · A/B','0 fs']];
 if(id==='delay')return [[l('Probe delay','探测延迟'),s.ps.toFixed(1)+' ps'],gap,[l('Pair travel','镜对行程'),(s.extra/2).toFixed(2)+' mm']];
 if(id==='coatings')return [[l('Centre','反射带中心'),'13.4 nm'],[l('Probe','探测光'),'13.3 nm'],[l('Incidence','入射角'),'45°']];
 return [[l('Crossing angle','交叉角'),'27.6°'],[l('Probe angle','探测角'),'4.56°'],['Δt',s.ps.toFixed(1)+' ps']];
}
export function timerPlot(stage,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 if(stage==='delay'){
  const a=chart([0,100,200,300,400,500,600],[0,45,90,135,180],'Δt / ps','mm');
  return {title:l('How far must the mirrors move?','反射镜移动多少？'),description:l('Purple is the total extra path. Teal is the displacement of this mirror pair. Each millimetre of travel adds two millimetres to the route.','紫线为总光程增量，青线为这对反射镜的平移量。镜对每移动 1 毫米，光程增加 2 毫米。'),note:l('Two-pass geometry shown · c = 0.299792 mm/ps','图示双程结构 · c = 0.299792 毫米/皮秒'),svg:a.svg+a.curve(x=>.299792458*x,violet)+a.curve(x=>.149896229*x,teal)+a.cursor(s.ps,s.extra,violet)+dot(a.X(s.ps),a.Y(s.extra/2),teal)};
 }
 if(stage==='coatings'){
  const a=chart([0,10,20,30,40,50],[0,20,40,60,80,100],'λ / nm','E / eV');
  const v=a.svg+line(Array.from({length:161},(_,i)=>{const w=12.4+37.6*i/160;return [a.X(w),a.Y(1239.841984/w)];}),navy);
  let svg=v;
  for(const [w,c]of [[13.3,violet],[39.9,orange]]){
   const x=a.X(w),y=a.Y(1239.841984/w);
   svg+=line([[x,a.Y(0)],[x,y]],c,2,'4 3')+dot(x,y,c,w===13.3?5+4*s.coating:6-3*s.coating)+label(x+16,y-5,(1239.841984/w).toFixed(2)+' eV',c,'start');
  }
  return {title:l('Three times the photon energy','光子能量相差三倍'),description:l('The coating selects photons already present in the pulse. The purple component has three times the photon energy of the gold component.','多层膜选择脉冲里已经存在的光子。紫色光子的能量是金色光子的三倍。'),note:l('E = hc / λ · no reflectivity data implied','E = hc / λ · 未绘制实际反射率'),svg};
 }
 if(stage==='splitter'){
  let svg='';
  for(const [j,t]of [l('Incident','入射'),l('After M1','经过 M1'),l('After M2','经过 M2')].entries()){
   const x=126+230*j,h=44,y=128,slice=s.f>.34,raised=j>0&&slice,cut=j===2&&s.f>.78;
   svg+=label(x,30,t);
   for(const k of [0,1,2]){
    const w=k?h:2*h,dx=k===0?-h:k===1?-h-(cut?12:0):(cut?12:0);
    for(let i=0;i<12;i++)svg+='<rect x="'+(x+dx+i*w/12)+'" y="'+(k===0?y-h-(raised?26:0):y+4)+'" width="'+(w/12+.08)+'" height="43" fill="'+(i%2?orange:violet)+'" opacity=".82"/>';
   }
  }
  return {title:l('The beam seen end-on','迎着光看分束'),description:l('Half goes to the probe arm. The other half is split into two pump beams. Stripes mark the two wavelengths in each portion.','一半波前送往探测支路，另一半分给两条泵浦支路。条纹表示各部分都含两种波长。'),note:l('Ideal wavefront division · not a power ratio','理想波前分割 · 面积不代表实际功率比'),svg};
 }
 const near=stage==='focus',a=chart(near?[-1,-.75,-.5,-.25,0]:[-15,-12,-9,-6,-3,0],near?[-.25,-.125,0,.125,.25]:[-1.5,-1,-.5,0,.5],'z / m','x / m');
 let svg=a.svg;
 const ray=(r,z)=>{
  let i=1;while(i<r.points.length-1&&r.points[i][2]<z)i++;
  const p=r.points[i-1],q=r.points[i];
  return lerp(p[0],q[0],fraction(z,p[2],q[2]));
 };
 const z=clamp(s.focus[2],near?-1:-15,0);
 for(const [key,c]of near?[['A',orange],['B',orange],['probe',violet]]:[['A',orange],['B',teal]]){
  const fn=z=>ray(s.arms[key],z);
  svg+=a.curve(fn,c)+dot(a.X(z),a.Y(fn(z)),c);
 }
 return {title:near?l('A shared focal point','三路光的共同焦点'):l('Two unequal shapes, equal times','光路形状不同，飞行时间相同'),description:near?l('The last metre in plan. The probe crosses between the two pumps and meets them on the crystal.','俯视最后一米。探测光从两束泵浦光之间入射，在晶面上与它们重合。'):l('The two focusing mirrors are at different distances. The routes from M2 to the sample are equal in length in this model.','两块聚焦镜到样品的距离不同。模型中，从 M2 经各自聚焦镜到样品的两条光路等长。'),note:l('Plan view · fitted mirror spacing','俯视图 · 镜间距离按示意拟合'),svg};
}
