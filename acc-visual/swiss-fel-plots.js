import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {ATHOS,ARAMIS,delay,detour,resonance} from './swiss-fel-orbit.js';
import {atGain,streak,slicesOnScreen,energies,twoPulse,overlap,interference,pulseEnvelope,spectral,bin} from './swiss-fel-physics.js';
import {TAU,clamp,lerp} from './swiss-time.js';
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
 const h=s.hard,m=s.active;
 if([0,1,14,21,22,34,35].includes(i)){
  const a=chart(h?[1,1.2,1.4,1.6,1.8]:[2,2.4,2.8,3.2,3.6],h?[0,4,8,12,16]:[0,.2,.4,.6,.8,1],l('Deflection parameter K','偏转参数 K'),energy);
  const f=x=>resonance(x,B.energy,B.period)/1000,v=B.ids[i===21||i===22?8:0],x=lerp(h?1:2,v.K,u);
  return make(a,l('Tuning the resonant energy','调节共振能量'),l('Increasing the field increases K and shifts the fundamental to lower energy. The dots mark the illustrated settings.','增强磁场提高 K，使基波移向较低能量。圆点表示示例工作点。'),l('Planar on-axis resonance','平面场轴上共振'),a.curve(f,blue)+[0,...(h?[]:[8])].map(j=>point(a,B.ids[j].K,f(B.ids[j].K),violet)).join(''),a.cursor(x,f(x),orange));
 }
 if([2,3,36,37].includes(i)){
  const v=B.period*1000,a=chart([0,.25,.5,.75,1].map(t=>t*v),h?[-160,-80,0,80,160]:[-500,-250,0,250,500],l('Magnetic period / mm','磁周期 / mm'),l('Angle / µrad','偏角 / µrad')),x=v*u,f=t=>B.ids[0].K*1e6/B.gamma*Math.sin(TAU*t/v);
  return make(a,l('Oscillation within one period','一个磁周期内的振荡'),l('The angle varies with the magnetic field integral. A zero in the slope marks a transverse turning point.','偏角随磁场积分变化。斜率过零对应横向运动的转折点。'),l('Unscaled angles','真实偏角量级'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i===4||i===7){
  const a=chart([0,13,26,39,52],[0,30,60,90,120,150],l('Periods','磁周期数'),l('Slippage / nm','滑移 / nm')),x=u*52,f=x=>x*ATHOS.ids[0].lambda*1e9;
  return make(a,l('Light advances on the electrons','光波逐渐超前电子'),l('Each period adds one wavelength of natural slippage. A CHIC delay section can add more between modules.','每个周期产生一个波长的自然滑移。段间的小型磁延迟器可以进一步改变相对位置。'),l('Natural slip alone','只计自然滑移'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if([8,9,41,42].includes(i)){
  const a=chart([-45,-30,-15,0,15,30,45],[0,.25,.5,.75,1],l('Offset  /  µm','横向偏移  /  µm'),l('Relative overlap','相对重叠'));
  const x=42*(1-u);
  return make(a,l('Steering and overlap','轨道校正与重叠'),l('A steering correction restores spatial overlap with a straight X-ray mode.','小角度轨道校正使电子束重新与直行的 X 射线模式重叠。'),
   l('Illustrative Gaussian overlap scale of 15 µm.','采用 15 µm 的高斯重叠尺度示例。'),a.curve(overlap,blue),a.cursor(x,overlap(x),orange));
 }
 if(i===40||i===43){
  const a=chart([-180,-90,0,90,180],[0,.25,.5,.75,1],l('Relative phase  /  °','相对相位  /  °'),power);
  const x=i===40?(1-u)*180:-180+360*u,f=t=>interference(t*TAU/360);
  return make(a,l('Two equal waves','两列等幅波'),l('Their fields cancel at half a cycle and add at zero phase difference.','相差半个周期时两场相消，相位差为零时两场相加。'),l('Power normalized to the in-phase case.','同相时的功率归一为 1。'),a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 if([5,11,23,38,45].includes(i)){
  const a=chart([0,90,180,270,360],[-4,-2,0,2,4],l('Electron phase  /  °','电子相位  /  °'),l('Scaled energy offset','归一化能量偏差'));
  const p=s.gain;
  return make(a,l('The electron phase plane','电子相位空间'),l('Each dot is a sample electron. Colour separates positive and negative energy offsets.','每个点代表一个样本电子。颜色区分能量偏差的正负。'),
   l('One synthetic resonant slice with scaled energy.','单一共振切片的模拟结果，采用归一化能量。'),a.curve(()=>0,grey),p.phase.map((v,k)=>point(a,(v/TAU%1+1)%1*360,p.p[k],p.p[k]>0?orange:violet,2.85)).join(''));
 }
 if(i===12||i===44||i===46){
  const a=chart([0,90,180,270,360],[0,.1,.2,.3,.4,.5],l('Electron phase  /  °','电子相位  /  °'),l('Fraction per bin','各相位区间占比'));
  return make(a,l('Local density peaks','局部密度峰'),l('Each bar counts electrons in a 15 degree interval. The horizontal line is a uniform distribution.','每条竖线统计 15° 区间内的电子比例，水平线表示均匀分布。'),
   l('Histogram of the same slice used in the 3D view.','与三维模型取自同一计算切片。'),a.curve(()=>1/24,orange),bin(s.gain).map((v,j)=>vline(a,j*15+7.5,0,v,blue,13)).join(''));
 }
 if(i>=15&&i<=19){
  const a=chart([-1,0,.53,1.06,1.59,2.12,2.5],[-5,-4,-3,-2,-1,0],l('Chicane station / m','磁延迟段内 / m'),l('Lateral offset / mm','横向偏移 / mm'));
  const f=x=>1000*detour(x+delay.a).z,x=s.x-delay.a;
  return make(a,l('Four bends delay the electrons','四块弯铁延迟电子'),l('The orbit closes after an extra 29.98 µm. The first photon pulse follows the straight path in blue.','电子多走约 29.98 微米后回到原轴。第一束光沿蓝色直线前进。'),l('SATUN14 · 100 fs example','SATUN14 · 100 fs 示例'),a.curve(f,violet)+a.curve(()=>0,blue),a.cursor(x,f(x),orange));
 }
 if(i===20||i===25){
  const a=chart([-40,0,40,80,120],[0,.25,.5,.75,1],l('Pulse time / fs','脉冲时间 / fs'),power),x=-40+160*u;
  return make(a,l('Two pulses with different colours','两束能量不同的光脉冲'),l('For the chosen head and tail slices, a 100 fs electron delay offsets a 20 fs slice separation. Optical slippage is omitted.','本例中电子延迟 100 fs，扣除头尾切片相隔的 20 fs 后，示意脉冲相隔 80 fs。此处略去光波滑移。'),l('531 eV first · 405 eV second','先 531 eV · 后 405 eV'),a.curve(t=>twoPulse(t)[0],orange)+a.curve(t=>twoPulse(t)[1],violet),a.cursor(x,twoPulse(x)[0],orange)+point(a,x,twoPulse(x)[1],violet));
 }
 if(i===26||i===52||i===53){
  const a=chart([-60,-30,0,30,60],[-.3,-.15,0,.15,.3],l('Time in the bunch / fs','束团内时间 / fs'),l('Relative energy / %','相对能量 / %')),x=120*u-60;
  return make(a,l('A wake changes the energy slope','尾场改变能量斜率'),l('A leading slice excites a field in the plates. A trailing slice samples a different voltage. The lines compare two possible chirps.','前部切片在平板间激励电场。后部切片采到不同电压。两条线比较两种可能的能量斜率。'),l('Illustrative response only','响应取示意值'),a.curve(t=>t*.004,violet)+a.curve(t=>t*.0009,blue),a.cursor(x,x*.0009));
 }
 if(i===30){
  const a=chart([-60,-40,-20,0,20,40,60],[-1,-.5,0,.5,1],l('Electron time / fs','电子到达时刻 / fs'),l('Screen height / mm','屏上高度 / mm'));
  const p=s.column,curve=line(slicesOnScreen.map(b=>[a.X(b.t),a.Y(b.y*1000)]),orange,2.6);
  return make(a,l('Read the reference centroid','读出参考屏像的质心'),l('With lasing suppressed, each time column gives one mean height. The residual slope records the incoming energy chirp.','抑制激光增益，逐列从参考屏像读出竖直质心。残留斜率来自入射能量啁啾。'),l('Synthetic reference · 20 µm/fs horizontal scale','合成参考图，水平刻度 20 µm/fs'),curve,a.cursor(p.t,p.y*1000,blue));
 }
 if(i===31){
  const a=chart([-60,-40,-20,0,20,40,60],[-2,2,6,10,14,18],l('Electron time / fs','电子到达时刻 / fs'),l('Slice power / GW','切片功率 / GW'));
  const p=s.column,curve=line(slicesOnScreen.map(b=>[a.X(b.t),a.Y(b.power)]),blue,2.45);
  return make(a,l('Where did the electrons lose energy?','哪些电子损失了能量？'),l('Compare the two image centroids in each column. Current times energy loss per charge gives a slice power estimate. Peaks are separated on the electron clock, before correcting for the magnetic delay.','逐列比较两幅屏像的质心。电流乘单位电荷的能量损失，可估算切片功率。双峰间隔按电子时标读取，未折算磁延迟。'),l('Synthetic on/off pair · ηᵧ = +0.35 m','合成开关对照，ηᵧ = +0.35 m'),curve,a.cursor(p.t,p.power,orange));
 }
 if(i===58){
  const a=chart([-.24,-.12,0,.12,.24],[0,.25,.5,.75,1],l('Momentum offset / %','动量偏差 / %'),l('Relative counts','相对计数'));
  const p=s.energyBin;
  return make(a,l('One projected spectrum','一条投影能谱'),l('With no horizontal streak the vertical projection includes all arrivals. Electrons with lower momentum bend farther down.','这里没有水平时间展开。竖直投影汇集全部到达时刻，动量更低的电子向下偏更多。'),l('Illustrative sector and drift model','扇形磁铁与漂移段示意'),line(energies.map(b=>[a.X(100*b.delta),a.Y(b.intensity)]),blue,2.4),a.cursor(100*p.delta,p.intensity,orange));
 }
 if(i===27||i===28){
  const a=chart([-60,-30,0,30,60],[-1.2,-.6,0,.6,1.2],l('Slice arrival / fs','切片到达时间 / fs'),l('Streak position / mm','横向偏移 / mm')),x=96*u-48,f=x=>streak(x,0).x*1000;
  return make(a,l('Time becomes position','从时间到位置'),l('Near an RF zero crossing the horizontal kick varies linearly with arrival time. The vertical bend separates energies.','接近射频过零点时，水平偏转随到达时间近似线性变化。竖直弯铁再按能量分开电子。'),l('Athos diagnostic example','Athos 诊断示例'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i===33){
  const a=chart([0,2,4,6,8,10],[0,1,2],l('Macrocycle / ms','宏周期 / ms'),l('Pulse sequence','发次顺序')),x=10*u;
  return make(a,l('Wait for the next pair','等待下一对脉冲'),l('Each 100 Hz cycle starts with Aramis. The Athos bunch follows about 28 ns later. The two near-coincident times overlap on this scale.','每个 100 Hz 周期先出 Aramis 脉冲，约 28 ns 后出 Athos 脉冲。两个时刻在毫秒图上几乎重合。'),l('Timing example','时序示例'),[0,10].map(t=>vline(a,t,0,1.7,violet,3)).join(''),vline(a,x,0,1.9,orange));
 }
 if(i===54||i===55){
  const a=chart([-60,-30,0,30,60],[0,.25,.5,.75,1],l('Arrival time / fs','到达时间 / fs'),l('Relative current','相对电流')),x=120*u-60,f=t=>Math.exp(-.5*(t/20)**2);
  return make(a,l('A 200 pC electron pulse','200 pC 电子脉冲'),l('The pulse centroid provides timing. Its integral gives the charge measured by a transformer.','脉冲质心给出时序参考。电流对时间的积分给出电流变压器测得的电荷。'),l('Gaussian example · 20 fs rms','高斯示例 · 均方根 20 fs'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(s.type==='dump'||i===61){
  const a=chart([0,10,20,30,40,52],[-3.4,-2.55,-1.7,-.85,0],l('Downstream / m','下游距离 / m'),l('Height relative to light / m','相对光轴高度 / m'));
  const p=f=>s.dump.local(f*s.dump.end).slice(0,2),v=p(i===61?1-u:s.dx/s.dump.end);
  return make(a,l('A downward exit','向下偏转的出口'),l('The same beam pipe carries electrons and photons to AFD1. The light stays horizontal while the electron path descends to the copper core.','光子与电子沿同一通道到达 AFD1。光束保持水平，电子沿下倾轨道到达铜芯。'),l('8° vertical deflection','竖直向下偏转 8°'),path(a,186,p,blue)+a.curve(()=>0,orange),i===61?a.cursor(33.2*u,0,orange):a.cursor(...v,teal));
 }
 if(i===48||i===49){
  const a=chart([8960,8980,9000,9020,9040],[0,.25,.5,.75,1],l('Photon energy / eV','光子能量 / eV'),power);
  return make(a,l('Fine structure in SASE','SASE 谱中的精细结构'),l('A new noise realization changes the individual peaks from shot to shot. The envelope is illustrative.','初始噪声不同，各发脉冲的谱峰也不同。包络为示意曲线。'),l('Synthetic spectra','模拟单发光谱'),a.curve(t=>Math.exp(-.5*((t-9000)/8.49)**2),grey),a.curve(t=>spectral((t-9000)/20,Math.floor(17*u)),blue,2.27,430));
 }
 if(i===51){
  const a=chart([-80,-40,0,40,80],[0,.25,.5,.75,1],l('Pulse time / fs','脉冲时间 / fs'),power),x=160*u-80;
  return make(a,l('A 50 fs probe','50 fs 的探针脉冲'),l('The illustrative pulse falls to half its peak at ±25 fs.','示例光脉冲在 ±25 fs 处降到峰值一半。'),l('Gaussian illustration','高斯包络示意'),a.curve(pulseEnvelope,blue)+a.curve(()=>.5,orange),a.cursor(x,pulseEnvelope(x)));
 }
 const a=chart([0,.2,.4,.6,.8,1],[0,.4,.8,1.2,1.6],l('Fraction of active field length','磁有效长度占比'),l('Scaled power and bunching','归一化功率与聚束因子'));
 const next=!h&&s.x>=25.2,x=clamp(s.field/((h?13:8)*B.period*B.periods)-(next?1:0));
 return make(a,l('Single-slice amplification','单切片中的放大过程'),l('Violet tracks the bunching factor. Blue tracks the scaled radiation power.','紫色表示聚束因子，蓝色表示归一化辐射功率。'),
  l('Illustrative one-dimensional calculation, independent of measured pulse energy.','一维示例计算，未按实测脉冲能量定标。'),fixed(B.name+next,()=>a.curve(t=>atGain(B,t,next).power,blue,2.3,351)+a.curve(t=>atGain(B,t,next).bunching,violet,2.3,351)),a.cursor(x,s.gain.power,orange)+point(a,x,s.gain.bunching,teal));
}
