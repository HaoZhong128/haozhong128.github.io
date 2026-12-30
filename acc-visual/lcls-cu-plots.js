import {chart,label,line,dot,blue,violet,teal,orange,grey,navy,hot} from './facility-chart.js';
import {cu,hardware} from './lcls-orbit.js';
import {refOffset,compressors,laserSamples,rfProfile,beamAt,sigmaXY} from './lcls-cu.js';
import {ease,rad} from './lcls-time.js';

const plot=(a,title,description,note,marks,base='')=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});
const marker=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);
const running=(a,x,y,c=hot)=>a.cursor(x,y,c);
const segment=(a,x,y,v,w,c=grey,r=1.5)=>line([[a.X(x),a.Y(y)],[a.X(v),a.Y(w)]],c,r);
const sLabel=l=>l('Distance from cathode  /  m','距阴极  /  m');
const rfNote=l=>l('SLAC 8 GeV setting · energy interpolated inside each RF structure','SLAC 的 8 GeV 磁格 · 加速管内按通过长度插值');
const axel=(s,l)=>{
 const {i,u,s:x}=s;
 if(i===0){
  const a=chart([0,100,200,300,400,500],[-5,0,5,10,15],l('From cathode  /  mm','距阴极  /  mm'),l('Mirror offset  /  mm','反射镜横向偏移  /  mm'));
  return plot(a,l('The drive pulse returns upstream','驱动激光沿束管逆行'),l('Follow the violet dot from AM00 to the cathode at zero.','沿紫点从 AM00 转向镜走到零点处的阴极。'),
   l('AM00 station from SLAC · mirror offset enlarged for clarity','AM00 位置取自 SLAC 磁格 · 镜面偏移示意放大'),
   segment(a,490.61,13,0,0,violet,2.5)+marker(a,490.61*(1-u),13*(1-u),violet,6));
 }
 if(i===1){
  const a=chart([0,.25,.5,.75,1],[0,60,120,180],l('Emission sequence','发射进度'),l('Released charge  /  pC','累计发射电荷  /  pC'));
  const q=t=>180*ease(t,0,.78);
  return plot(a,l('Building a single bunch','一束电子逐渐形成'),l('The dot follows the cumulative charge as the illuminated copper releases electrons.','随着铜表面受光并发射电子，圆点给出累计释放的电荷。'),l('180 pC reference · schematic emission profile','180 pC 参考电荷 · 发射曲线为示意'),a.curve(q,blue)+running(a,s.f,q(s.f)));
 }
 const bounds=i===3?[[0,.3,.6,.9,1.2,1.5],[0,.3,.6,.9]]:[[4.5,4.7,4.9,5.1,5.3,5.5],[0,.25,.5,.75]];
 const a=chart(...bounds,sLabel(l),l('RMS width  /  mm','均方根束宽  /  mm'));
 return plot(a,l('Two transverse widths','横向两个方向的束宽'),l('Blue is the horizontal rms width. Orange is vertical. Each dot follows the moving bunch.','蓝色表示水平方向，橙色表示竖直方向，圆点随束团同步移动。'),
  i===3?l('Gun envelope example · no measured Twiss fit','枪口束流包络为示意 · 未拟合实测 Twiss 参数'):l('SLAC β functions · 1 µm normalised emittance example','SLAC 的 β 函数 · 取归一化发射度 1 µm'),
  a.curve(x=>sigmaXY(x)[0],blue)+a.curve(x=>sigmaXY(x)[1],orange)+running(a,x,s.sx,blue)+marker(a,x,s.sy,orange,5));
};
const energyRanges={
 2:[[0,.025,.05,.075,.1],[0,2,4,6]],4:[[1.4,2.2,3,3.8,4.6],[0,20,40,60,80]],6:[[5,6,7,8,9],[60,80,100,120,140]],
 18:[[40,100,160,220,280,340,400],[0,1,2,3,4,5]],23:[[420,460,500,540,580,620,660],[5,6,7,8,9]]
};
function energy(s,l){
 const [xs,ys]=energyRanges[s.i],scale=s.i>17?.001:1;
 const a=chart(xs,ys,sLabel(l),l('Energy  /  ','能量  /  ')+(scale===1?'MeV':'GeV'));
 const fn=x=>beamAt(x).energy*scale;
 const g=s.i===2;
 return plot(a,g?l('Leaving the RF gun','从阴极到枪口'):l('Energy along the copper structures','沿加速结构的能量变化'),
  g?l('The radio-frequency field takes the newly emitted electrons to the gun exit energy.','射频电场让刚逸出的电子逐渐接近枪口能量。'):
   l('The marker climbs inside powered structures. Short gaps or idle structures leave a plateau.','圆点在供能的加速管内上升，漂移段或关闭的加速管会留下平台。'),
  g?l('Schematic gun field · first solenoid starts at 96 mm','枪场为示意 · 主螺线管从约 96 mm 处起始'):rfNote(l),
  a.curve(fn,blue,2.5,281)+running(a,s.s,fn(s.s)));
}
function geometry(s,l){
 const n=s.i===7?0:s.i===16?1:2;
 const [xs,ys]=[[[8.8,9.2,9.6,10,10.4,10.8],[-40,-30,-20,-10,0,10]],[[31,33,35,37,39],[-300,-200,-100,0,100]],[[398,404,410,416,422],[-450,-300,-150,0,150]]][n];
 const a=chart(xs,ys,sLabel(l),l('Lateral position  /  mm','横向位置  /  mm'));
 const fn=x=>refOffset(x,n),v=fn(s.s),amp=n===1?14:30;
 let marks=a.curve(fn,blue)+running(a,s.s,v,blue);
 if(n){
  const d=x=>beamAt(x),delta=x=>{const p=d(x);return p.eta*p.delta*1e3*amp;};
  for(const [k,c]of [[-1,teal],[1,orange]])marks+=a.curve(x=>fn(x)+delta(x)*k,c,1.9)+marker(a,s.s,v+k*delta(s.s),c,4);
 }else marks+=segment(a,9.02,-35.035,10.75,-35.035,hot,2);
 return plot(a,n?l('Dispersion separates the slices','色散让不同能量的切片分开'):l('Offset into the heater','加热器中的横向偏移'),
  n?l('Teal marks the head and orange the tail. Both paths close back onto the blue orbit.','青色束头与橙色束尾在中部分开，随后回到蓝色参考轨道。'):l('The blue electron path joins the red infrared path and then returns to the gun axis.','蓝色电子束轨迹与红色红外光轴重合一段，随后回到原来的枪线。'),
  n?l('Slice separation ×','切片间距放大 ')+amp+l(' · SLAC dispersion samples',' 倍 · 色散取自 SLAC 磁格'):l('Direction restored after the second and fourth bends','第二和第四块弯铁后恢复原来的方向'),marks);
}
function heater(s,l){
 const a=chart([-2,-1,0,1,2],[-36,-18,0,18,36],l('Local delay coordinate  /  µm','局部延迟坐标  /  µm'),l('Energy shift  /  keV','能量偏差  /  keV'));
 const pts=laserSamples(s.heater,s.mixing);
 return plot(a,l('Optical phase and local energy','光学相位与局部能量'),
  s.i===8?l('Every 758 nm the same pattern repeats. High and low energy slices grow around the original mean.','每隔 758 nm 重复一次。原平均能量两侧逐渐出现规律的高能和低能切片。'):
   l('The points spread sideways in arrival time. Their vertical spread survives after the stripes wash out.','圆点沿到达时间方向散开。条纹消失后，纵向表示的能散依然存在。'),
  l('Synthetic optical slice · 28 keV peak modulation in this example','光学切片为合成示例 · 调制峰值取 28 keV'),
  pts.map(p=>marker(a,p.z,p.dE,p.dE< -7?teal:p.dE>7?orange:blue,2.5)).join(''));
}
function diagnostic(s,l){
 const a=chart([10,12,14,16,18],[-1,-.5,0,.5,1],sLabel(l),l('BPM response  /  %','位置探头差比和信号  /  %'));
 const fn=x=>.73*Math.sin(1.8*(x-11))+.21*Math.sin(2.41*x);
 const pickups=hardware.shared.filter(d=>/^BPM/.test(d.name)&&d.s>=10&&d.s<=18);
 return plot(a,l('Signals on opposite electrodes','相对电极上的信号'),
  l('Normalising the difference by the sum gives a signed position signal. Each pickup lights when the beam passes.','两侧信号之差除以总和，得到带正负号的位置信号。各探头在束流通过时点亮。'),
  l('Synthetic readings at the published pickup stations','测点取自公开磁格 · 读数为合成示例'),
  segment(a,s.s,-1,s.s,1,blue)+pickups.map(d=>marker(a,d.s,fn(d.s),d.s<=s.s?teal:grey,5)).join(''));
}
function merging(s,l){
 const a=chart([16,17,18,19,20,21],[0,10,20,30,40],sLabel(l),l('Heading  /  °','与主轴夹角  /  °'));
 const fn=x=>Math.atan2(cu.dir(x)[2],cu.dir(x)[0])/rad;
 return plot(a,l('Two turns in the same direction','两次同向转弯'),l('The flat step at 17.5° is the straight between BX01 and BX02.','两块弯铁之间的直段对应图中 17.5° 的平台。'),
  l('Heading relative to the main linac axis','相对于主直线轴线的方向角'),a.curve(fn,teal)+running(a,s.s,fn(s.s)));
}
function voltage(s,l){
 const corr=s.i===14;
 const a=chart([-1.5,-1,-.5,0,.5,1,1.5],corr?[-1,-.5,0,.5,1]:[-5,-2.5,0,2.5,5],
   l('Tailward coordinate  /  mm','向束尾方向  /  mm'),corr?l('Curvature residual  /  MeV','非线性余项  /  MeV'):l('Relative energy  /  MeV','能量偏差  /  MeV'));
 function curve(x,t){
  const fn=m=>rfProfile(m,t,s.l1),slope=(fn(.001)-fn(-.001))/.002;
  return fn(x)-fn(0)-(corr?slope*x:0);
 }
 const f=x=>curve(x,s.lin);
 const marks=(corr?a.curve(x=>curve(x,0),violet,1.7):'')+a.curve(f,blue)+
  marker(a,-.55,f(-.55),teal,5.9)+marker(a,.55,f(.55),orange,5.9);
 return plot(a,corr?l('How the fourth harmonic bends the profile','四次谐波如何改变曲率'):l('Early and late electrons see different voltages','先后抵达的电子看到不同电压'),
  corr?l('After subtracting the tangent at the centre, purple shows the S-band curvature alone. Blue includes the growing X-band correction.','扣除中心切线后，紫线表示单独的 S 波段曲率，蓝线叠加了逐渐增强的 X 波段修正。'):
   l('Teal and orange are one rms length ahead of and behind the centre on the same RF waveform.','青点和橙点分别位于中心前后一个均方根束长处，两者取自同一射频波形。'),
  l('RF terms only · compressor nonlinearities and collective fields omitted','仅计算射频项 · 未计入压缩器非线性和集体场'),marks);
}
function compress(s,l){
 const n=s.i>=20?1:0,c=compressors[n],current=s.i===17||s.i===22;
 const xs=n?[-200,-100,0,100,200]:[-1200,-600,0,600,1200];
 if(current){
  const a=chart(xs,n?[0,.6,1.2,1.8,2.4]:[0,60,120,180,240],
   l('Delay coordinate  /  µm','延迟坐标  /  µm'),l('Current  /  ','电流  /  ')+(n?'kA':'A'));
  const profile=(x,b)=>b.peak*Math.exp(-.5*(x/b.sigma)**2)/(n?1000:1),start=beamAt(c.a);
  return plot(a,l('A shorter pulse has a higher peak','脉冲越短，峰流越大'),l('Grey is the incoming profile. The blue distribution keeps the same integrated charge as it narrows.','灰色表示压缩前的分布。蓝色电流分布逐渐变窄，总电荷保持不变。'),
   l('180 pC Gaussian example · axes held fixed','180 pC 高斯示例 · 坐标范围固定'),
   a.curve(x=>profile(x,start),grey,2)+a.curve(x=>profile(x,s),blue,2.6,261)+marker(a,0,profile(0,s),blue,5));
 }
 const a=chart(xs,n?[-.8,-.4,0,.4,.8]:[-2.4,-1.2,0,1.2,2.4],
  l('Delay coordinate  /  µm','延迟坐标  /  µm'),l('Momentum error  /  %','相对动量偏差  /  %'));
 let marks=segment(a,-2*c.from,-200*s.delta,2*c.from,200*s.delta,grey,2);
 for(let j=-18;j<=18;j++){
  const v=j/9;marks+=marker(a,s.sigma*v,s.delta*100*v,j<0?teal:j>0?orange:blue,3.2);
 }
 return plot(a,l('Path length shears phase space','路程差改变纵向相空间'),
  l('At a fixed momentum error, the tail moves left and the head moves right. Grey shows the incoming slope.','动量偏差不变，束尾向左、束头向右移动。灰线标出入口处的斜率。'),
  l('Linear example · positive delay points toward the tail','一阶压缩示例 · 延迟为正指向束尾'),marks);
}
function chirp(s,l){
 const late=s.i>19,a=chart(late?[-20,-10,0,10,20]:[-200,-100,0,100,200],[-36,-18,0,18,36],
  l('Delay coordinate  /  µm','延迟坐标  /  µm'),l('Slice energy error  /  MeV','切片能量差  /  MeV'));
 const marks=(late?segment(a,-20,-2*beamAt(423).dE,20,2*beamAt(423).dE,grey,2):'')+
   segment(a,-2*s.sigma,-2*s.dE,2*s.sigma,2*s.dE,blue,2.7)+
   marker(a,-s.sigma,-s.dE,teal,5)+marker(a,s.sigma,s.dE,orange,5);
 return plot(a,late?l('Wakefields reduce the energy tilt','尾场减小首尾能量斜率'):l('L2 increases the head-to-tail energy difference','L2 加大首尾能量差'),
  late?l('The later slices lose more energy. The coloured slope flattens relative to the grey BC2 output.','后到达的切片损失更多能量，彩色斜率逐渐小于灰色的 BC2 出口斜率。'):
   l('The tail gains more energy than the head. The two points are one rms length from the centre.','束尾获得的能量比束头更多。两个圆点各自距离中心一个均方根束长。'),
  late?l('Linear wake example · 80% slope reduction over L3','线性尾场示例 · 通过 L3 后斜率减小 80%'):l('Effective chirp fitted to the 95 to 10 µm example','按 95 至 10 µm 压缩示例选取的等效斜率'),marks);
}
function end(s,l){
 const aperture=s.i===26,bs=s.i===27;
 const a=chart(aperture?[820,860,900,940,980,1020]:bs?[990,1000,1010,1020,1030,1040]:[1034,1036,1038,1040,1042,1044],
  [-2,-1,0,1,2],sLabel(l),l('Relative aperture','相对孔径'));
 const dev=hardware.shared.filter(d=>(aperture?d.kind==='RCollimator':d.kind==='Quadrupole')&&a.X(d.s)>66&&a.X(d.s)<646);
 let base=segment(a,aperture?820:bs?990:1034,0,aperture?1020:bs?1040:1044,0,grey,1.8);
 for(const d of dev)for(const n of [-1,1])base+=segment(a,d.s,n,d.s,n*1.92,aperture?navy:teal,6);
 const draw=running(a,s.s,0,blue);
 return plot(a,aperture?l('A clear central aperture','准直器中心的通道'):l('Magnetic transport to the branch','沿磁性输运段抵达分束点'),
  aperture?l('Dark bars mark pairs of collimator jaws. The tracked core stays between them.','深色短线标出成对的准直器叶片，跟踪的束团核心从中间通过。'):
   l('Green bars mark the quadrupole stations. The reference orbit stays centred in the clear channel.','绿色短线标出四极铁的位置，参考束流保持在孔径中心。'),
  l('Longitudinal stations from SLAC · aperture normalised to unity','纵向位置取自 SLAC 磁格 · 孔径归一化'),draw,base);
}
const charts=[axel,axel,energy,axel,energy,axel,energy,geometry,heater,heater,diagnostic,merging,voltage,voltage,voltage,
 compress,geometry,compress,energy,chirp,compress,geometry,compress,energy,chirp,chirp,end,end,end];
export function cuPlot(id,s,lang='en'){
 return charts[s.i](s,(en,zh)=>lang==='zh'?zh:en);
}
