import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {PF,pfRing as ring,pfPorts,track,optics,bump,kickerCurrent,budget,vertical} from './pf-ring-orbit.js';
import {tuneSignal,bunchCurrent,topup} from './pf-ring.js';
import {TAU,clamp,lerp} from './pf-time.js';
const {C,T,source}=PF;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function pfPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});

 const z=l('From S2  /  m','距 S2  /  m'),amp=l('Relative amplitude','相对振幅');
 if(i<=7){
  const a=chart([-9,-6,-3,0,3,6,9],[0,5,10,15,20,25],z,l('Outward  /  mm','向外偏移  /  mm'));
  const base=fixed('bump',()=>a.curve(bump,blue,2.8,380)+path(a,138,q=>[q*9,track(9*q).x],orange)
    +path(a,2,q=>[-1.01*(1-q),16],hot,4)+[[-8.07,'K1'],[.785,'K3'],[6.143,'K4']].map(([x,k])=>vline(a,x,0,23,grey)+label(a.X(x),37,k)).join(''));
  const x=i===7?-8.07+14.213*u:loc;
  return make(a,l('Kick and capture','脉冲偏转与俘获'),l('Blue follows the displaced stored orbit. Orange follows the injected electrons past the red wall.','蓝线表示储存束凸轨，橙线跟随新束越过红色隔板。'),
   l('Illustrative bump through the S2 design point.','凸轨按 S2 设计值近似拟合。'),base,a.cursor(x,bump(x),teal)+(x>=0?point(a,x,track(x).x,orange):''));
 }
 if(i===34){
  const a=chart([0,25,50,75,100,125,150],[-.3,-.15,0,.15,.3],l('Time / ms','时间 / ms'),l('Horizontal angle / mrad','水平角度 / mrad'));
  const p=t=>.15*(1-Math.cos(TAU*t/100)),v=t=>p(t)-.3,x=s.select.ms;
  return make(a,l('Five kickers select two sources','五踢铁交替选光'),l('When the angle reaches zero the source is aligned. Gold marks U16-1 and violet marks U16-2. The interval from one alignment to the next is 50 ms.','偏角为零时，光束对准接收轴。金色为 U16-1，紫色为 U16-2。两台光源交替对准，相隔 50 ms。'),l('Model angles · transverse motion enlarged','示例角度 · 横向位移放大'),a.curve(()=>0,teal,1.4)+a.curve(p,orange)+a.curve(v,violet),vline(a,x,-.3,.3,blue)+point(a,x,p(x),orange)+point(a,x,v(x),violet));
 }
 if(i===8||i===32||i===33){
  const a=chart([-1,-.5,0,.5,1],[-1,-.5,0,.5,1],l('Horizontal component','水平分量'),l('Vertical component','竖直分量'));
  const h=i===33?u:i===34?1-2*u:i===8?.62:0,f=t=>[Math.cos(TAU*t),.88*h*Math.sin(TAU*t)];
  return make(a,l('Two transverse components','两个横向分量'),l('Follow the point through a cycle. Reversing the phase offset reverses the sense of rotation.','跟随标记走过一个周期，相移反号会使旋向反转。'),
   l('Normalized example viewed along the beam.','顺着束流观察的归一化示例。'),a.curve(()=>0,grey)+vline(a,0,-1,1),path(a,153,f,blue)+point(a,...f(1.76*u),orange));
 }
 if(i===9||i===10||i===16||i===18||i===35){
  const lo=i===9||i===10?8:i===35?120:50,hi=lo+(lo===50?25:10);
  const a=chart(Array.from({length:6},(_,j)=>lo+(hi-lo)*j/5),[0,2,4,6,8,10],z,'βx, βy  /  m');
  const x=i===10?15.985+2*u-1:loc;
  return make(a,l('Where the envelope narrows','束流包络在哪里收窄'),l('Blue and purple show the horizontal and vertical beta functions. At fixed emittance, beam size scales as √β.','蓝线和紫线分别表示水平与竖直 β 函数。发射度给定时，束宽随 √β 变化。'),
   l('Teaching optics with the dispersion contribution omitted.','示意光学，束宽未计色散贡献。'),fixed('beta'+lo,()=>a.curve(z=>optics(z).bx,blue)+a.curve(z=>optics(z).by,violet)),a.cursor(x,optics(x).bx)+point(a,x,optics(x).by,orange));
 }
 if(i===11||i===12){
  const a=chart([0,.5,1,1.5,2,2.5],[0,4,8,12,16],l('Deflection parameter  K','偏转参数  K'),l('Fundamental  /  nm','基波波长  /  nm'));
  const fn=(k,mm)=>mm*1e6*(1+k*k/2)/(2*(2500/.510999)**2),x=2.5*u;
  const one=(mm,c)=>a.curve(k=>fn(k,mm),c)+label(a.X(2),a.Y(fn(2,mm))-10,mm+' mm',c);
  return make(a,l('Two periods on one straight','同一直线上的两种周期'),l('At equal K a longer magnetic period gives a longer wavelength.','相同 K 下，磁周期越长，基波波长越长。'),
   l('Planar on-axis resonance at 2.5 GeV, illustrative K scan.','2.5 GeV 平面模式轴上共振，示例扫描 K。'),one(60,blue)+one(160,violet),a.cursor(x,fn(x,60))+point(a,x,fn(x,160),orange));
 }
 if(i===13||i===14||i===36||i===37||i===41){
  const a=chart([0,40,80,120,160,187],[0,100,200,300,400],z,l('Cumulative energy  /  keV','累计能量  /  keV'));
  return make(a,l('Four gains per turn','一圈补能四次'),l('Blue rises at each cavity. Orange adds the bend losses. The curves meet at the end of the turn.','蓝线在每座腔处上升，橙线累加弯铁能损，两线在圈末相接。'),
   l('Equal loss per bend and equal gain per cavity.','示例把损失等分到弯铁，把补能等分到各腔。'),fixed('balance',()=>a.curve(x=>budget(x).loss,orange,2.3,567)+a.curve(x=>budget(x).gain,blue,2.3,567)),a.cursor(loc,s.gain)+point(a,loc,s.loss,orange));
 }
 if(i===15){
  const a=chart([0,30,60,90,120],[-4,-2,0,2,4],l('One magnetic period  /  mm','一个磁周期  /  mm'),l('Horizontal angle  /  mrad','水平偏角  /  mrad'));
  const f=x=>.934*1.4*12*.510999/2.5*Math.cos(x*TAU/120),x=u*120;
  return make(a,l('A broad angular sweep','水平辐射角展宽'),l('The electron tangent sweeps across a much wider range than the narrow cone from one point.','电子切线扫过的角度范围远大于一点发光的窄锥角。'),
   l('K/γ ≈ 3.2 mrad. Single-point scale 1/γ ≈ 0.20 mrad.','K/γ 约 3.2 mrad，单点角尺度 1/γ 约 0.20 mrad。'),a.curve(f,blue),a.cursor(x,f(x))+vline(a,x,f(x)-.204,f(x)+.204,orange,4));
 }
 if(i===17){
  const a=chart([-2,-1,0,1,2],[-1,-.5,0,.5,1],l('Horizontal offset  /  mm','水平偏移  /  mm'),l('Normalized horizontal kick','归一化水平偏转'));
  const x=4*u-2;
  return make(a,l('The sextupole midplane','六极铁中平面'),l('Offsets of opposite sign receive the same kick. The slope of the curve has opposite signs on the two sides.','两侧等量偏移受到同向偏转，但曲线斜率符号相反。'),
   l('A single polarity with zero vertical offset.','取一种磁极方向和零竖直偏移。'),a.curve(t=>-.25*t*t,blue),a.cursor(x,-.25*x*x));
 }
 if(i<=20){
  const a=chart([-600,-300,0,300,624],[0,.25,.5,.75,1],l('Time from peak  /  ns','距峰值的时间  /  ns'),amp);
  return make(a,l('One pulse, two passages','一个脉冲，两次通过'),l('The bunch returns just after the falling edge of the example pulse.','束团再次到达时，示例脉冲刚刚结束。'),
   l('The 1.2 µs half-sine peaks at injection.','示例半正弦脉宽 1.2 µs，注入时位于峰顶。'),a.curve(kickerCurrent,blue)+vline(a,T,0,1,orange),a.cursor(s.t,s.g));
 }
 if(i===21||i===28){
  const a=chart([0,8,16,24,32,40],[-1,-.5,0,.5,1],l('Turns after injection','注入后圈数'),l('Normalized pickup','归一化拾取信号'));
  const f=n=>tuneSignal(n,i===21?1:0),n=Math.round(40*u);
  return make(a,l('Turn-by-turn sampling','逐圈采样'),l('A position pickup samples the horizontal oscillation once per turn. The points trace a decaying residual.','位置拾取器每圈记录一次水平振荡，点列描出逐渐减弱的残余信号。'),
   l('Synthetic trace with a short envelope for visibility.','合成信号，包络衰减经过加快处理。'),path(a,41,t=>[40*t,f(40*t)],blue,1.55)+Array.from({length:41},(_,n)=>point(a,n,f(n),blue,3)).join(''),a.cursor(n,f(n),orange));
 }
 if(i===22){
  const a=chart([0,8,16,24,32,40],[0,.25,.5,.75,1],l('Elapsed time  /  ms','经过时间  /  ms'),amp);
  return make(a,l('Transverse damping','横向振荡阻尼'),l('After one damping time the oscillation amplitude is about 37% of its original value.','经过一个阻尼时间，振幅约为初始值的 37%。'),
   l('Camera motion compresses thousands of turns.','画面压缩了上千圈的过程。'),a.curve(t=>Math.exp(-t/PF.tau),blue)+vline(a,PF.tau,0,1,grey),a.cursor(5*u*PF.tau,s.envelope));
 }
 if(i===23||i===24){
  const a=chart([0,50,100,150,200,250,311],i===23?[0,.5,1,1.5,2]:[0,10,20,30,40,50],l('Bucket index','射频桶编号'),l('Current per bucket  /  mA','单桶电流  /  mA'));
  const n=i===23?s.buckets:250,bar=(j)=>vline(a,j,0,bunchCurrent(j,s.hybrid),j===220?orange:blue,j===220?3.7:1.36);
  return make(a,l('Filling the RF buckets','填充射频桶'),l('Each line is one occupied bucket. Empty sectors separate selected X-ray pulses from the train.','每条竖线代表一个占用的射频桶，留空扇区可使特定 X 射线脉冲远离束列。'),
   l('Illustrative bucket indices. The two fills are separate operating modes.','桶号仅示意。两种填充分别对应不同运行模式。'),'',Array.from({length:n},(_,j)=>bar(j)).join(''));
 }
 if(i===25){
  const a=chart([0,.25,.5,.75,1],[449.3,449.5,449.7,450],l('Top-up interval fraction','补注周期占比'),l('Stored current  /  mA','储存电流  /  mA'));
  return make(a,l('A small current step','一次补注的电流增量'),l('Divide the added charge by the revolution period to estimate the recovered average current.','补充的电荷除以回旋周期，就得到恢复的平均环流。'),
   l('Illustrative 0.27 nC capture, compressed time.','示例俘获 0.27 nC，时间压缩。'),a.curve(topup,blue),a.cursor(s.f,s.current,orange));
 }
 if(i===26||i===27){
  const a=chart([-80,-40,0,40,80],[.94,.96,.98,1],l('From target peak  /  ns','距目标峰值  /  ns'),amp);
  const drift=35*(i===26?u:1-u);
  return make(a,l('Peak timing correction','脉冲峰值时序校正'),l('The orange pulse moves away from the reference in blue, then returns when the trigger delay is corrected.','橙色波形先偏离蓝色参考脉冲，校正触发延迟后峰值重新对齐。'),
   l('Illustrative drift at fixed peak current.','固定峰值电流的时序漂移示例。'),a.curve(kickerCurrent,blue),a.curve(t=>kickerCurrent(t-drift),orange)+point(a,drift,1,hot));
 }
 if(i===29||i===30){
  const a=chart([.32,.34,.36,.38,.4,.42,.44],[0,.25,.5,.75,1],l('Cycles per turn','每圈振荡次数'),l('Relative Fourier amplitude','相对傅里叶振幅'));
  // Complex sum over an exponentially damped real signal sampled once per turn.
  const N=192,k=.382+.018*s.corr,trace=Array.from({length:N},(_,j)=>tuneSignal(j,s.corr));
  const sum=x=>{let r=0,v=0;for(let j=0;j<N;j++){r+=trace[j]*Math.cos(x*TAU*j);v+=trace[j]*Math.sin(x*TAU*j);}return Math.hypot(r,v);};
  const peak=sum(k),fn=x=>sum(x)/peak,x=i===29?.32+.12*u:k;
  return make(a,l('Finding the tune peak','寻找工作点谱峰'),l('The orange cursor reads the spectrum. The green line marks the 0.400 reference.','橙点读取频谱，绿色竖线标出 0.400 参考值。'),
   l('Discrete Fourier sum for 192 synthetic turns.','192 圈合成信号的离散傅里叶求和。'),vline(a,.4,0,1,teal),a.curve(fn,blue,2.4,121)+a.cursor(x,fn(x),orange));
 }
 if(i===31){
  const a=chart([0,40,80,120,160,187],[0,1,2],z,l('Source group','光源分组'));
  const base=pfPorts.map(p=>point(a,p.s,p.type==='ID'?1.56:.54,p.type==='ID'?blue:orange,5.6)).join('');
  return make(a,l('Port locations around PF','沿环分布的光口'),l('Blue marks insertion-device sections. Orange marks bending-magnet tangents.','蓝色标出插入件直线段，橙色标出弯铁切线光口。'),
   l('Nearby stations sharing one source are grouped.','共用同一光源的邻近实验站合并表示。'),base,vline(a,u*C,0,2,teal));
 }
 if(i===38||i===39){
  const a=chart([0,60,120,180,240,300,360],[-1.7,-.85,0,.85,1.7],l('Arrival phase  /  °','到达相位  /  °'),l('Gain  /  MeV','补能  /  MeV'));
  const x=(s.phase*360/TAU)%360,fn=t=>1.7*Math.sin(t*TAU/360);
  return make(a,l('Sampled RF voltage','电子采样射频电压'),l('On the falling flank an earlier electron gains more. The orange line gives the turn loss.','在下降段，较早到达的电子获得更多能量。橙线表示每圈能损。'),
   l('Four cavities combined with a common sine convention.','四腔合计，采用正弦相位约定。'),a.curve(fn,blue)+a.curve(()=>.4,orange),a.cursor(x,fn(x)));
 }
 if(i===40){
  const a=chart([0,2,4,6,8,10],[-1,-.5,0,.5,1],l('Mode cycles','振荡周期数'),amp);
  const f=(x,b)=>Math.exp(-b*x)*Math.cos(x*TAU),x=10*u;
  return make(a,l('Damping a higher-order mode','高阶模阻尼'),l('Compare a persistent oscillation in purple with the faster decay in blue when the absorber removes mode energy.','紫线表示持续振荡，蓝线表示吸收器带走模式能量后的快速衰减。'),
   l('Illustrative decay rates.','图中衰减速率为示意值。'),a.curve(t=>f(t,.046),violet,2,410)+a.curve(t=>f(t,.55),blue,2,410),a.cursor(x,f(x,.55)));
 }
 const h=l('From VW14 centre  /  m','距 VW14 中心  /  m');
 if(i===42||i===43){
  const a=chart([-.6,-.3,0,.3,.6],[-5,-2.5,0,2.5,5],h,l('Signed field  /  T','带符号磁场  /  T'));
  const x=i===42?1.12*u-.56:s.X;
  return make(a,l('Three magnetic poles in use','三个工作磁极'),l('The outer active poles have half the integrated field and the opposite sign to the centre pole.','两侧工作极的积分场各为中心极的一半，方向相反。'),
   l('Equivalent hard-edge fields fitted to the vertical excursion.','等效硬边场按竖直位移拟合。'),a.curve(t=>vertical(t).field,blue,2.6,471),a.cursor(x,vertical(x).field,orange));
 }
 if(i===44||i===45||i===48){
  const a=chart([-.4,-.2,0,.2,.4],[0,2,4,6,8],h,l('Vertical height  /  mm','竖直高度  /  mm'));
  return make(a,l('A closed vertical bump','竖直轨道闭合'),l('At the peak the vertical slope vanishes. The selected ray leaves horizontally while the electron returns to the plane.','顶点处竖直斜率为零，选中的光沿水平方向出射，电子回到轨道平面。'),
   l('Gold traces the central tangent.','金色表示中心极切线。'),a.curve(t=>vertical(t).y*1e3,blue)+path(a,2,t=>[.4*t,6],orange),a.cursor(s.X,s.w.y*1e3));
 }
 if(i===46){
  const a=chart([-1,-.5,0,.5,1],[-1,-.5,0,.5,1],l('Horizontal E','水平电场'),l('Vertical E','竖直电场'));
  return make(a,l('Vertical linear polarization','竖直线偏振'),l('The electric field changes sign along one axis in the electron orbit plane of this wiggler.','电场在摆动器电子轨道所在平面内沿一条竖直轴线反复变向。'),
   l('Central direction, normalized amplitude.','取中心方向，电场归一化。'),vline(a,0,-1,1,blue,3),point(a,0,Math.sin(TAU*2*u),orange,6));
 }
 if(i===47){
  const a=chart([0,1,2,3,4,5],[0,5,10,15,20,25],l('Field magnitude  /  T','磁场大小  /  T'),l('Critical energy  /  keV','临界能量  /  keV'));
  return make(a,l('Critical photon energy','临界光子能量'),l('At 2.5 GeV the critical energy is proportional to the field. Orange marks the 17.8 keV experiment.','在 2.5 GeV 下临界能量与磁场成正比。橙线表示实验选取的 17.8 keV。'),
   l('Field scan for comparison. VW14 operates at 5 T here.','扫描场强作比较，画面中 VW14 中心场为 5 T。'),a.curve(x=>x*PF.critical/5,blue)+a.curve(()=>17.8,orange),a.cursor(5*u,u*PF.critical));
 }
 const a=chart([0,1,2,3,4,5,6],[0,75,150,225,300],h,l('Distance between paths  /  mm','两轨迹间距  /  mm'));
 const gap=x=>Math.hypot(...vertical(x).p.map((t,j)=>t-vertical(0).p[j]-ring.dir(source)[j]*x))*1e3;
 return make(a,l('Separation in the bend','弯铁处的轨迹分离'),l('After the 6 mm vertical step, B14 increases the horizontal separation between the electron and the light.','先留下 6 mm 竖直高度差，随后 B14 使电子与光线的水平间距增大。'),
  l('Three-dimensional distance at equal path coordinates.','同一纵向坐标处的三维间距。'),fixed('exit',()=>a.curve(gap,blue)),a.cursor(s.X,gap(s.X),orange));
}
