import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SUD,SBP,echo,delays,detour,resonance} from './sx-fel-orbit.js';
import {screenBin,traceBins,atGain,streak,loss,power,current,echoMap,echoSource,factor,full,b46,spectral,bin} from './sx-fel-physics.js';
import {TAU,clamp,lerp} from './sx-time.js';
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


 const {B,hard,active:m,gain,field}=s;
 const phase=l('Optical phase / turns','光学相位 / 周'),frac=x=>x-Math.floor(x);
 if(i<17){
  if([4,5,8,9,13,14].includes(i)){
   const c=delays[i>9?1:0],a=chart([0,.25,.5,.75,1].map(t=>t*c.l),c.i===1?[-150,-100,-50,0,50]:[-10,-7.5,-5,-2.5,0],l('Within DS','色散段内')+c.i+' / m',l('Offset / mm','侧向偏移 / mm'));
   const f=x=>detour(x+c.a).z*1000,x=clamp(s.x-c.a,0,c.l);
   return make(a,l('A closed four-bend detour','四块磁铁形成的闭合绕行'),l('The orbit returns to zero while electrons retain an energy-dependent arrival time.','轨道偏移回到零，电子仍保留与能量有关的到达时间差。'),l('Illustrative dispersion','示意色散设置')+'  |R₅₆| = '+(c.R56*1000).toFixed(3)+' mm',a.curve(f,blue),a.cursor(x,f(x)));
  }
  if(i>=15){
   const a=chart([.25,.28,.31,.34,.37],[0,.025,.05,.075,.1],l('Second shear B₂','第二段色散参数 B₂'),'b₄₆');
   const f=x=>factor([...full.slice(0,3),x]),x=i===16?lerp(.25,.37,u):clamp(s.strengths[3],.25,.37);
   return make(a,l('Bunching is selective','高次聚束只在窄范围内增强'),l('Scan the second shear for a fixed first modulation. A larger shear need not give a larger 46th harmonic.','保持此前的调制与色散，扫描第二段色散参数。剪切更大并不一定产生更强的第 46 次谐波。'),l('Dot marks the chosen setting','圆点标出示例设定值'),fixed('scan',()=>a.curve(f,blue,2.5,172)+point(a,full[3],b46,violet)),a.cursor(x,f(x)));
  }
  const a=chart([0,.25,.5,.75,1],[-10,-5,0,5,10],phase,'ΔE / σ');
  const marks=echoSource.map(([p,v])=>{const r=echoMap(s.strengths,p,v);return point(a,frac(r.theta/TAU),r.p,r.p>0?orange:violet,1.91);}).join('');
  return make(a,l('Energy versus optical phase','光学相位与能量偏差'),l('Each point follows the same two kicks and shears as the animated slice. Phase wraps at one seed wavelength.','每个点依次经历与动画相同的调制和剪切。横轴把相位折回一个种子波长。'),l('Energy units use the initial rms spread.','能量以初始均方根能散为单位。'),a.curve(x=>0,grey),marks+point(a,u,0,teal,3));
 }
 if([17,24,25,26,27,31,32,33].includes(i)){
  const t=hard?.016:.03,a=chart([1,1.25,1.5,1.75,2,2.25],hard?[0,200,400,600,800]:[0,100,200,300,400],l('Deflection parameter K','偏转参数 K'),l('Energy / eV','光子能量 / eV'));
  const f=x=>resonance(x,B.energy,t),x=lerp(1,B.ids[0].K,u);
  return make(a,l('Planar resonance','平面波荡器共振'),l('Increasing the field reduces the resonant photon energy at fixed electron energy.','保持电子能量不变，增大磁场会降低共振光子能量。'),(hard?'IVU16':'U30')+' · 1.35 GeV',a.curve(f,blue)+point(a,B.ids[0].K,B.photon,violet),a.cursor(x,f(x)));
 }
 if([18,34,35].includes(i)){
  const v=B.period*1000,a=chart([0,.25,.5,.75,1].map(t=>t*v),[-800,-400,0,400,800],l('Within one period / mm','周期内位置 / mm'),l('Slope / µrad','偏角 / µrad'));
  const x=v*u,f=t=>m.K*1e6/B.gamma*Math.sin(TAU*t/v);
  return make(a,l('Electron tangent','电子的切线方向'),l('The deflection changes sign across the magnetic period. Light leaves along the local tangent.','偏角在一个磁周期中改变符号，光沿发射点的局部切线飞出。'),l('Unscaled angles','真实偏角量级'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if([19,20,21,36,38,42,43].includes(i)){
  const a=chart([0,.25,.5,.75,1],[-3,-1.5,0,1.5,3],phase,l('Scaled momentum','归一化动量'));
  const dots=gain.phase.map((x,j)=>point(a,frac(x/TAU),gain.p[j],gain.p[j]>0?orange:violet,2.28)).join('');
  return make(a,l('A single optical period','一个光学周期内的电子'),l('Folding particle phases into one cycle reveals how the field redistributes their momenta.','将粒子的相位折回一个周期，就能看见光场如何改变电子的动量分布。'),l('One resonant slice','单个共振切片'),a.curve(x=>0,grey),dots);
 }
 if([44,45].includes(i)){
  const a=chart([0,.25,.5,.75,1],[0,.06,.12,.18,.24],phase,l('Particle fraction','电子占比'));
  return make(a,l('Where electrons accumulate','电子聚集在哪些相位'),l('Equal-width bins show the departure from a uniform phase distribution.','等宽区间的粒子数反映电子分布如何偏离均匀分布。'),l('24 phase bins','24 个相位区间'),a.curve(()=>1/24,grey),bin(gain).map((v,j)=>vline(a,(j+.5)/24,0,v,teal,8)).join(''));
 }
 if(i===37||i===39){
  const a=chart([0,60,120,180,240],[0,150,300,450,600],l('Magnetic periods','磁周期数'),l('Slip / nm','滑移 / nm')),x=u*240,f=x=>x*m.lambda*1e9;
  return make(a,l('Optical slippage','光波的自然滑移'),l('Each full period adds one resonant wavelength of slippage.','每经过一个完整周期，光子相对电子向前滑移一个共振波长。'),l('No added delay','无附加延迟'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i===40||i===41){
  const a=chart([-1,-.5,0,.5,1],[0,.25,.5,.75,1],l('Normalized offset','归一化偏移'),l('Relative signal','相对信号')),x=lerp(-1,1,u),f=x=>.5+.41*x;
  return make(a,l('Opposite pickups','相对电极信号'),l('One signal rises as the other falls. Their normalized difference is sensitive to offset.','一侧电极信号增加，另一侧减小。归一化差值对偏移很敏感。'),l('Linear response illustration','线性响应示意'),a.curve(f,blue)+a.curve(t=>f(-t),violet),a.cursor(x,f(x))+point(a,x,f(-x),orange));
 }
 if([28,29,30,55,56,60,61,62].includes(i)){
  const a=chart([0,4,8,12,16],[-3,-2,-1,0,1],l('Path length / m','路径长度 / m'),l('Elevation / m','高度 / m'));
  const f=x=>s.dump.local(x)[1],x=i===30||i===62?lerp(0,s.dump.end,u):clamp(s.dx,0,s.dump.end);
  return make(a,l('Two exit paths','两条出口轨迹'),l('The photons remain level and the spent electrons bend toward the absorber.','光子保持直行，用后的电子向下转向吸收器。'),l('Schematic bend and distances','偏角与距离按功能示意'),a.curve(()=>0,orange)+a.curve(f,blue),a.cursor(x,f(x))+point(a,x,0,orange));
 }
 if(i===48||i===49||i===51){
  const a=chart([518,519,520,521,522],[0,.25,.5,.75,1],l('Photon energy / eV','光子能量 / eV'),l('Relative intensity','相对强度'));
  return make(a,l('Single-shot structure','单发光谱结构'),l('Illustrative random-phase fine structure lies under a common spectral envelope.','改变初始噪声相位，固定包络下的细谱峰随之变化。'),l('Synthetic spectra','合成光谱示意'),a.curve(t=>Math.exp(-.5*((t-520)/.43)**2),grey),a.curve(t=>spectral((t-520),Math.floor(15*u)),blue,2.16,340));
 }
 if(i>=57&&i<=59){
  const power=i===59,key=power?'power':'energy',bin=screenBin(u);
  const a=chart([-900,-450,0,450,900],power?[0,250,500,750,1000]:[0,.4,.8,1.2,1.6],l('Time / fs','时间 / fs'),power?l('Power / MW','功率 / MW'):l('Energy loss / MeV','能量损失 / MeV'));
  const pts=traceBins.map(r=>[a.X(r.t),a.Y(r[key])]);
  const marks=line(pts,blue,2.15)+pts.map(([x,y])=>dot(x,y,teal,2.7)).join('');
  return make(a,power?l('Power from the screen','由屏幕读数反演功率'):l('Difference of two centroids','比较两条能量重心线'),power?l('Multiply the measured loss per charge by the current at the highlighted time.','用高亮时刻每单位电荷的能量损失乘以该时刻的电流。'):l('The vertical separation of the two screen centroids measures the energy lost to light.','屏幕同一列的两组电子在竖直方向的重心差给出转移到光场的能量。'),l('Synthetic screen · 50 fs bins','合成屏幕图，时间间隔 50 fs'),marks,a.cursor(bin.t,bin[key]));
 }
 if(i>=52&&i<=56){
  const k=i===52,j=i===53||i===54;
  const a=chart([-900,-450,0,450,900],k?[0,200,400,600,800]:j?[-8,-4,0,4,8]:[0,.4,.8,1.2,1.6],l('Time / fs','时间 / fs'),k?l('Current / A','电流 / A'):j?l('Streak / mm','条纹位置 / mm'):l('Loss / MeV','能量损失 / MeV'));
  const x=lerp(-900,900,u),f=k?current:j?t=>streak(t,0).x*1000:loss;
  return make(a,k?l('Bunch current','束团电流'):j?l('Time calibration','时间标定'):l('Lasing-induced loss','起光造成的能量损失'),l('The energy difference of reference and lasing shots, multiplied by current in each time bin, gives the pulse profile.','参考和起光脉冲之间的能量差乘以各时间区间的束流电流，给出光脉冲轮廓。'),l('Synthetic 600 pC example','600 pC 合成示例'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 const a=chart([0,.2,.4,.6,.8,1],[0,.4,.8,1.2,1.6],l('Fraction of active length','有效磁长度占比'),l('Power and bunching','相对功率与聚束因子'));
 const x=clamp(field/B.magnetic);
 return make(a,l('Single-slice amplification','单切片中的放大过程'),l('Violet tracks bunching and blue tracks scaled power.','紫色表示聚束因子，蓝色表示归一化辐射功率。'),l('Illustrative one-dimensional calculation','一维示例计算'),fixed(B.name,()=>a.curve(t=>atGain(B,t).power,blue,2.3,351)+a.curve(t=>atGain(B,t).bunching,violet,2.3,351)),a.cursor(x,gain.power,orange)+point(a,x,gain.bunching,teal));
}
