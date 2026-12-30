import {delayPair} from './sac-fel.js';
import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {BL2,BL3,delay,detour,resonance} from './sac-fel-orbit.js';
import {atGain,overlap,interference,pulseEnvelope,spectral,bin} from './sac-fel-physics.js';
import {TAU,clamp,lerp} from './sac-time.js';
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function felPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const B=s.B,energy=l('Photon energy  /  keV','光子能量  /  keV'),power=l('Relative power','相对功率');
 if(i===0||i===1||i===28||i===29){
  const a=chart([1.5,1.8,2.1,2.4,2.7,3],[0,4,8,12,16],l('Deflection parameter  K','偏转参数  K'),energy);
  const y=(x,v)=>resonance(x,v)/1000,x=1.5+u*(B.K-1.5);
  return make(a,l('Two settings for two lines','两条线的共振设置'),l('Blue uses 6.5 GeV and violet uses 7.8 GeV. The marker ends at the selected resonance.','蓝线为 6.5 GeV，紫线为 7.8 GeV。标记最终指向选定的共振能量。'),
   l('Ideal on-axis resonance with an 18 mm period.','取 18 mm 周期的理想轴上共振。'),a.curve(x=>y(x,6.5),blue)+a.curve(x=>y(x,7.8),violet),a.cursor(x,y(x,B.energy),orange));
 }
 if(i===2||i===3||i===30){
  const a=chart([0,4.5,9,13.5,18],[-240,-120,0,120,240],l('Magnetic period  /  mm','磁周期  /  mm'),l('Tangent angle  /  µrad','切线偏角  /  µrad'));
  const f=t=>B.K*1e6/B.gamma*Math.sin(TAU*t/18),x=18*u;
  return make(a,l('Alternating electron angle','交替变化的电子偏角'),l('The angular amplitude is K divided by the electron Lorentz factor.','偏角的振幅为 K 除以电子洛伦兹因子。'),
   l('True angular scale. Displacement enlarged in the model.','曲线为真实角尺度，模型放大横向位移。'),a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 if(i===4){
  const a=chart([0,60,120,180,240,277],[0,20,40,60,80],l('Magnetic periods','磁周期数'),l('Slip  /  nm','滑移量  /  nm'));
  const x=277*u,f=x=>x*B.lambda*1e9;
  return make(a,l('Light leads the electrons','光波逐渐超前'),l('One wavelength per magnetic period adds up to a measurable slip over one segment.','每周期滑移一个波长，一整段内累计到数十纳米。'),
   l('Resonant axial average.','取共振条件下轴向平均速度。'),a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 if([7,8,9,32].includes(i)){
  const a=chart([-45,-30,-15,0,15,30,45],[0,.25,.5,.75,1],l('Offset  /  µm','横向偏移  /  µm'),l('Relative overlap','相对重叠'));
  const x=42*(1-u);
  return make(a,l('Steering and overlap','轨道校正与重叠'),l('A steering correction restores spatial overlap with a straight X-ray mode.','小角度轨道校正使电子束重新与直行的 X 射线模式重叠。'),
   l('Illustrative Gaussian overlap scale of 15 µm.','采用 15 µm 的高斯重叠尺度示例。'),a.curve(overlap,blue),a.cursor(x,overlap(x),orange));
 }
 if(i===10||i===11){
  const a=chart([-180,-90,0,90,180],[0,.25,.5,.75,1],l('Relative phase  /  °','相对相位  /  °'),power);
  const x=i===10?(1-u)*180:-180+360*u,f=t=>interference(t*TAU/360);
  return make(a,l('Two equal waves','两列等幅波'),l('Their fields cancel at half a cycle and add at zero phase difference.','相差半个周期时两场相消，相位差为零时两场相加。'),l('Power normalized to the in-phase case.','同相时的功率归一为 1。'),a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 if([5,12,16,33,34,42].includes(i)){
  const a=chart([0,90,180,270,360],[-4,-2,0,2,4],l('Electron phase  /  °','电子相位  /  °'),l('Scaled energy offset','归一化能量偏差'));
  const p=s.gain;
  return make(a,l('The electron phase plane','电子相位空间'),l('Each dot is a sample electron. Colour separates positive and negative energy offsets.','每个点代表一个样本电子。颜色区分能量偏差的正负。'),
   l('One synthetic resonant slice with scaled energy.','单一共振切片的模拟结果，采用归一化能量。'),a.curve(()=>0,grey),p.phase.map((v,k)=>point(a,(v/TAU%1+1)%1*360,p.p[k],p.p[k]>0?orange:violet,2.85)).join(''));
 }
 if(i===13||i===15||i===43){
  const a=chart([0,90,180,270,360],[0,.1,.2,.3,.4,.5],l('Electron phase  /  °','电子相位  /  °'),l('Fraction per bin','各相位区间占比'));
  return make(a,l('Local density peaks','局部密度峰'),l('Each bar counts electrons in a 15 degree interval. The horizontal line is a uniform distribution.','每条竖线统计 15° 区间内的电子比例，水平线表示均匀分布。'),
   l('Histogram of the same slice used in the 3D view.','与三维模型取自同一计算切片。'),a.curve(()=>1/24,orange),bin(s.gain).map((v,j)=>vline(a,j*15+7.5,0,v,blue,13)).join(''));
 }
 if(s.type==='dump'||i===22||i===53){
  const a=chart([0,4,8,12,16,20],[-6,-4,-2,0],l('Downstream  /  m','下游距离  /  m'),l('Height relative to photons  /  m','相对光轴高度  /  m'));
  const p=f=>s.dump.local(f*s.dump.end).slice(0,2),v=p(s.type==='dump'?s.dx/s.dump.end:1-u);
  return make(a,l('The two exit paths','两条出口路径'),l('Blue follows the electron centreline toward graphite. Orange follows the transmitted photons.','蓝线为通往石墨的电子中心轨迹，橙线表示透过的光子。'),
   l('The 6.65 m bend points 20° down. Remaining distances are illustrative.','弯铁长 6.65 m，向下偏转 20°，其余距离为示意值。'),path(a,187,p,blue)+a.curve(()=>0,orange),s.type==='dump'?a.cursor(...v,teal):a.cursor(20*u,0,orange));
 }
 if(i>=23&&i<=26){
  const a=chart([-1,-.5,0,.5,1],[-1,-.5,0,.5,1],'Δx / Σx','Δy / Σy');
  return make(a,l('Two normalized differences','两个归一化差值'),l('The position marker uses opposite detector pairs. Its size follows their total signal.','标记位置由相对探测器读数决定，大小随四路信号之和变化。'),
   l('Synthetic signals in detector coordinates.','探测器坐标系内的合成信号。'),a.curve(()=>0,grey)+vline(a,0,-1,1),point(a,s.monitor.x,s.monitor.y,orange,7*s.monitor.flux));
 }
 if(s.back){
  const a=chart([0,8,16.7,25,33.3,41.7,50],[0,1,2],l('Time  /  ms','时间  /  ms'),l('Shot sequence','发次顺序'));
  return make(a,l('One switch, two destinations','一个开关，两条支线'),l('The blue BL2 pulse and the purple BL3 pulse alternate. Each branch receives one bunch every 33.3 ms.','蓝色 BL2 脉冲和紫色 BL3 脉冲交替，每条线间隔约 33.3 ms 接收一发。'),
   l('An illustrative 60 Hz schedule without storage-ring injection slots.','示例取 60 Hz，省略向储存环注入的发次。'),[0,1,2,3].map(j=>vline(a,j*50/3,0,j%2?1.68:.87,j%2?violet:blue,5)).join(''),vline(a,50*u/3,0,2,orange));
 }
 if(s.pair){
  const a=chart([-17,0,10,20,37],[0,.25,.5,.75,1],l('Arrival time at the midpoint / fs','中点到达时刻 / fs'),l('Relative strength','相对强度'));
  const p=s.pair;
  return make(a,l('Compare two arrivals','比较同一截面上的两次通过'),l('Gold is the prompt X-ray pulse. Blue is the delayed charge. At this plane the bunch has accumulated half of the 40 fs delay.','金色为直行的 X 射线，蓝色为延后的电子束。在这个截面，束团只积累了全段 40 fs 延迟的一半。'),l('Illustrative 7 and 18 fs widths. Longitudinal scale enlarged.','示例半高全宽取 7 和 18 fs，纵向尺度放大。'),a.curve(t=>delayPair(t,p.lag).light,orange)+a.curve(t=>delayPair(t,p.lag).charge,blue),vline(a,p.time,0,1,hot)+point(a,p.time,p.charge,blue)+point(a,p.time,p.light,orange));
 }
 if(s.preview||i===36||i===40){
  const a=chart([-1.4,0,1,2,3,4,5.1,6],[0,2,4,6,8,10],l('From the chicane entrance / m','距磁延迟区入口 / m'),l('Lateral offset  /  mm','横向偏移  /  mm'));
  const f=x=>1000*detour(x+delay.a,40).z,x=s.x-delay.a;
  return make(a,l('A 40 fs path comparison','40 fs 延迟对照'),l('Violet is the optional path through four dipoles. Blue is the straight path of the SASE example.','紫色为四只弯铁形成的可选路径，蓝色为单发 SASE 示例的直线路径。'),
   l('Published reference geometry. The delay is an example.','按已发表的参考几何计算，延迟量为示例。'),a.curve(x=>Math.max(0,f(x)),violet)+a.curve(()=>0,blue),a.cursor(x,s.preview?Math.max(0,f(x)):0,orange));
 }
 if(i===44||i===45){
  const a=chart([9970,9990,10010,10030,10050],[0,.25,.5,.75,1],l('Photon energy  /  eV','光子能量  /  eV'),power);
  return make(a,l('Varying SASE spikes','随发次改变的 SASE 尖峰'),l('A 0.2% bandwidth at 10.01 keV corresponds to about 20 eV. The fine peaks are synthetic.','10.01 keV 的 0.2% 带宽约为 20 eV。细峰为合成数据。'),
   l('The grey envelope uses the reported bandwidth.','灰色包络按文献带宽构造。'),a.curve(t=>Math.exp(-.5*((t-10010)/8.502)**2),grey),a.curve(t=>spectral((t-10010)/20.02,Math.floor(17*u)),blue,2.27,430));
 }
 if(i===46){
  const a=chart([-12,-6,0,6,12],[0,.25,.5,.75,1],l('Pulse time  /  fs','脉冲时间  /  fs'),power),x=24*u-12;
  return make(a,l('A seven-femtosecond probe','七飞秒的探针'),l('The illustrative pulse falls to half its peak at ±3.5 fs.','示例光脉冲在 ±3.5 fs 处降至峰值一半。'),
   l('Gaussian illustration of the reported duration.','按实验脉宽构造高斯示例。'),a.curve(pulseEnvelope,blue)+a.curve(()=>.5,orange),a.cursor(x,pulseEnvelope(x)));
 }
 const a=chart([0,.2,.4,.6,.8,1],[0,.4,.8,1.2,1.6],l('Fraction of active field length','磁有效长度占比'),l('Scaled power and bunching','归一化功率与聚束因子'));
 const x=s.field/(B.n*B.period*B.periods);
 return make(a,l('Single-slice amplification','单切片中的放大过程'),l('Violet tracks the bunching factor. Blue tracks the scaled radiation power.','紫色表示聚束因子，蓝色表示归一化辐射功率。'),
  l('Illustrative one-dimensional calculation, independent of measured pulse energy.','一维示例计算，未按实测脉冲能量定标。'),fixed(B.name,()=>a.curve(t=>atGain(B,t).power,blue,2.3,351)+a.curve(t=>atGain(B,t).bunching,violet,2.3,351)),a.cursor(x,s.gain.power,orange)+point(a,x,s.gain.bunching,teal));
}
