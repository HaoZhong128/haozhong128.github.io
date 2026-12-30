import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {energy,beta,gate,slice,trim,opticalRms} from './pf-feed.js';
import {PF,AR,feedLine as L,pfBT as P,arBT as A,gun,AB,cSector,target} from './pf-feed-orbit.js';
import {feedText} from './pf-feed-text.js';
import {ease,rad,TAU,clamp,lerp,sub} from './pf-time.js';
const ticks=[0,.25,.5,.75,1],sym=[-1,-.5,0,.5,1],gauss=(x,w)=>Math.exp(-.5*(x/w)**2);
const ruler=(a,b)=>ticks.map(v=>+lerp(a,b,v).toFixed(3));
export function feedPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 const [en,zh,d,h]=feedText[id],{R,i,ar,p,t,f,x}=s;
 let a,marks='',note='';
 const axes=(xs,ys,xu,yu,b,c)=>{a=chart(xs,ys,xu,yu);note=l(b,c);};
 const curve=(fn,c=grey,w=2.2)=>{marks+=a.curve(fn,c,w);};
 const track=(fn,v,c=blue)=>{marks+=a.curve(fn,c)+a.cursor(v,fn(v),c);};
 const point=(u,v,c=blue,r=4.1)=>{marks+=dot(a.X(u),a.Y(v),c,r);};
 const val=2*t-1;
 if(i===0){
  axes(ticks,ticks,l('Emission window','发射时间窗'),l('Fraction','发射比例'),'Illustrative sample. The number of dots is scaled.','示意采样，发射点数量经过缩放。');track(v=>ease(v),f);
 }else if(i===1){
  axes([-720,-360,0,360,720],ticks,'ps',l('Grid transmission','栅极透过率'),'For the timing illustration the half-height width is 1.2 ns.','示例栅极脉冲的半高全宽为 1.2 ns。');
  track(gate,s.elapsed,teal);
 }else if(i===2){
  axes([0,50,100,150,200],[0,.2,.4,.6,.8],'keV','v / c','Relativistic speed rises nonlinearly as the electron crosses the voltage gap.','电子通过电压间隙时，相对论速度随动能非线性增长。');
  track(v=>beta(v*.001),s.energy*1e3);
 }else if(i===3||i===5){
  const scale=i===3?600:400,rf=i===3?.00011424:.0005712;
  axes(sym.map(v=>v*scale),sym,'ps',l('Energy kick / peak','能量变化 / 峰值'),'Left is early, right is late. The tail gains kinetic energy relative to the head.','左侧先到，右侧后到。束尾相对束头获得更多动能。');
  track(v=>Math.sin(TAU*v*rf),scale*val,val<0?teal:orange);
 }else if(i<=7){
  const scale=i===7?340:620;
  axes(sym.map(v=>v*600),sym.map(v=>v*scale),l('Initial time / ps','初始时间 / ps'),l('Arrival time / ps','到达时间 / ps'),'A flatter line means less head-to-tail delay. Two thin-gap kicks and a simplified capture illustrate bunching.','曲线越平，头尾时差越小。示例按间隙调制、漂移和简化的捕获过程计算。');
  curve(v=>slice(v,x),blue);
  for(let j=-8;j<=8;j++)point(j*75,slice(j*75,x),j<0?teal:orange);
 }else if(i===8||i===23){
  const merge=i===8;
  axes(merge?ruler(-.67,.31):ruler(-5.26,5.26),merge?[-.8,-.55,-.3,-.05,.2]:[-.2,.1,.4,.7,1],'m',l('Local z / m','局部 z / m'),'The blue path stays on axis. Grey indicates the inactive collider branch. Junction shapes are schematic.','蓝线表示轴上的直行电子。灰线表示未启用的对撞机支路，接口形状为示意。');
  if(merge)marks+=line(Array.from({length:60},(_,k)=>[a.X(-.63*Math.sin(k*Math.PI/118)),a.Y(-.63*(1-Math.cos(k*Math.PI/118)))]),grey);
  else curve(z=>.918*(z/5.26)**2,grey);
  track(()=>0,merge?x-9.21:x-cSector-219);
 }else if(i===24){
  axes([0,10,20,30,40,50,60],[-1,-.5,0,.5,1],'ms',l('Field / peak','磁场 / 峰值'),'Three example magnet settings are selected on successive machine cycles. Field polarities and pulse widths are illustrative.','连续三个机器周期按需选择不同的磁铁设定。极性和脉宽为示意。');
  track(v=>.62*gauss(v-10,1.75)-.8*gauss(v-30,1.75)+gauss(v-50,1.75),60*t,teal);
 }else if(i===9){
  axes([0,35,70,105,140,175,210],sym,'mm',l('RF field / peak','射频场 / 峰值'),'One S-band period spans about 105 mm for an electron moving near c.','电子接近光速时，一个 S 波段周期内约前进 105 mm。');
  track(v=>Math.cos(TAU*(v-210*t)/104.97),210*t,orange);
 }else if(i>=12&&i<=15){
  axes(ruler(121,148),[0,45,90,135,180],'m',l('Net turn / °','累计转角 / °'),'The stepped curve includes six magnetic sectors. Drift spaces contribute zero angle.','阶梯状曲线来自六块弯铁。漂移空间不增加转角。');
  track(v=>180-L.heading(v)/rad,clamp(x,121,148));
 }else if(i>=18&&i<=20){
  axes([-3,0,3,6,9],ticks,'mm',l('Beam density / peak','束流密度 / 峰值'),'The target and the electron passage are 3.5 mm apart. The orange reference shows a separate positron-production pulse.','转换靶与通孔相距 3.5 mm。橙色参考分布代表另一个用于产生正电子的脉冲。');
  curve(v=>gauss(v-3.5,.56),orange);track(v=>gauss(v,.39),3*val);
 }else if(i<28){
  const pre=i<17;
  axes(pre?[0,40,80,120,160,200]:[190,300,410,520,640],pre?[0,.6,1.2,1.8,2.4]:[0,1.75,3.5,5.25,7],'m','GeV','Blue is PF, teal is PF-AR at 6.5 GeV. Grey gives the 5 GeV alternative. Intermediate RF gains are schematic.','蓝色为 PF，青色为 6.5 GeV 的 PF-AR，灰色为 5 GeV 备选工况。中间射频增能为示意值。');
  for(const v of [5,AR,PF])curve(z=>energy(z,v)/1e3,v===5?grey:v===PF?blue:teal);
  marks+=a.cursor(clamp(x,pre?0:190,pre?200:640),s.E/1000,ar?teal:blue);
 }else if(i<=29){
  axes([0,20,40,60,80,100],[0,1,2],'ms',l('1 · PF     2 · PF-AR','1 · PF     2 · PF-AR'),'Example request pattern. The light sources share the pulsed bend. Empty slots do not represent other injected bunches.','示例时隙分配。两台光源共用脉冲弯铁，空白时隙没有画入其他束团。');
  for(let j=0;j<3;j++){
   const c=j%2?teal:blue,y=j%2+1;
   marks+=line([[a.X(40*j),a.Y(0)],[a.X(40*j),a.Y(y)]],c);
   point(40*j,y,c,3+5*gauss(2*t-j,.135));
  }
 }else if(!ar&&(i===35||i===41)){
  const early=i===35;
  axes(early?ruler(24.38,34.64):ruler(59.67,76.07),[0,.5,1,1.5,2,2.5],'m','σ / σ₀','Teal is horizontal and violet vertical. A thin-lens example shows the opposite effects of each quadrupole on the two projections.','青色为水平，紫色为垂直。薄透镜示例显示每块四极铁对两个投影的相反作用。');
  track(v=>opticalRms(v,1,early),x,teal);track(v=>opticalRms(v,-1,early),x,violet);
 }else if(i<=33||i===35||i===36){
  const u=i===30?0:i===31?0:i<34?9:20,v=i===30?1.5:i===31?10:i<34?23:39;
  const ys=i===30?[-.12,-.09,-.06,-.03,0]:i===31?[-1.2,-.9,-.6,-.3,0]:i<34?[-3,-2.25,-1.5,-.75,0]:[-3.5,-3,-2.5,-2,-1.5];
  axes(ruler(u,v),ys,'s / m','z / m','Blue follows PFBT and teal follows ARBT. Each beamline has its own arclength ruler.','蓝线表示 PFBT，青线表示 ARBT。横轴分别按各自的弧长计算。');
  curve(z=>P.at(z)[2],blue);curve(z=>A.at(z)[2],teal);
  marks+=a.cursor(x,p.at(x)[2],ar?teal:blue);
 }else if(i===34){
  axes([0,1,2,3,4,5],ar?[0,6,12,18,24]:[0,16,32,48,64],'m','Δz / mm','Grey extrapolates a local angular error in 5 GeV operation. Orange shows an illustrative orbit correction.','灰线外推 5 GeV 模式下的局部角度误差。橙线示意校正后的位置变化。');
  curve(v=>trim(v,ar).unchecked);track(v=>trim(v,ar).corrected,5*t,orange);
 }else if(!ar&&i===37){
  axes([-30,-15,0,15,30],ticks,'ps',l('Current / peak','电流 / 峰值'),'A synthesised wall-current signal. Detector bandwidth is omitted.','示例壁流信号，省略探测器带宽。');
  track(v=>gauss(v,6.34),30*val,teal);
 }else if(!ar&&(i===38||i===39||i===42)){
  axes([-10,-5,0,5,10],ticks,'mm',l('Projected density','投影密度'),'The wider profile illustrates dispersion before the aperture. Orange marks a selected acceptance.','宽分布示意色散造成的位置差。橙色标出狭缝选择的范围。');
  const w=i===42?3.8-2.56*t:i===38?1.1+2.7*t:3.8;
  curve(v=>gauss(v,w),blue);
  for(const j of [-1,1]){
   const u=a.X(j*(i===39?8-4.5*t:3.5));
   marks+=line([[u,a.Y(0)],[u,a.Y(1)]],orange,3.7);
  }
 }else if(i===45){
  axes(sym.map(v=>2*v),[0,25,50,75,100],'mm','%','An example difference-over-sum position readout. Teal and orange indicate opposing pickups.','示例位置读数采用差和比。青色与橙色分别对应两个相对电极。');
  for(const j of [-1,1])track(v=>50+j*21*v,1.67*(1-t)*Math.cos(TAU*t),j<0?teal:orange);
 }else if(ar&&i>=37&&i<=40||!ar&&i===43){
  axes(ar?[36,80,124,168,212]:[104,115,126,137,148],ar?[-40,-10,20,50,80]:[0,100,200,300,400],'m','y / mm',ar?'The four-bend bump passes +60 mm and exits at −28 mm. Distances are fitted to the tunnel plan.':'Schematic height step. Vertical coordinates of these two magnets are not survey data.',ar?'四磁铁凸轨经过 +60 mm，在 −28 mm 处出射。距离依据隧道图拟合。':'高差仅为示意。这两块磁铁的竖向坐标未采用测量数据。');
  track(v=>1e3*p.at(v)[1],x,teal);
 }else if(ar&&i===42){
  axes([236,242,248,254,260],[-700,-500,-300,-100,100],'m','y / mm','The suspended 12 m section spans the crossing. The line below is 600 mm lower.','12 m 的悬吊段跨越交叉区域。下方输运线比该段低 600 mm。');
  marks+=line([[a.X(247.5),a.Y(-628)],[a.X(259.5),a.Y(-628)]],orange);
  track(v=>-28,x);
 }else if(i<46){
  axes(ar?[206,234,262,290,318]:[54,80,106,132,158],ar?[-30,-15,0,15,30]:[-60,-45,-30,-15,0],'m',l('Heading / °','方向角 / °'),'Plan-view direction relative to the long straight. The matching section is fitted to the published layout.','俯视方向角相对于长直线。匹配段按公开布局拟合。');
  track(v=>p.heading(v)/rad,x,ar?teal:blue);
 }else{
  const last=i===48,span=last?.38:i===47?2.22:5.9;
  const axis=v=>1e3*(ar?-1:1)*sub(p.at(p.C+v),R.origin).reduce((u,w,j)=>u+w*R.dir([0,0,1])[j],0);
  axes(ruler(-span,0),last?[0,12,24,36,48]:i===47?[0,50,100,150,200]:[0,200,400,600,800],'m',l('Outwards / mm','向外偏移 / mm'),'Teal marks the displaced storage centroid. Blue is the incoming bunch. The reference axis is zero.','青线标出偏移后的储存束心。蓝线为入射束团。名义轨道为零。');
  curve(()=>ar?25:12.5,teal);track(axis,x-p.C);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
