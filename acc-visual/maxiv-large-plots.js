import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {largeRing as ring,LI,RF,largeIDs,trackAt,optics,turnLoss,turnGain,kicks,fieldMIK,sampleMIK,rfField} from './maxiv-large-orbit.js';
import {fortify,interference,nanoX} from './maxiv-large.js';
import {TAU,lerp,clamp} from './maxiv-time.js';
const {L,ip,mik,T}=LI,disp=q=>1e3*optics(q).eta;
const marker=(a,x,y,c=teal,r=5.4)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.3)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const span=(a,x1,x2,fn,c=blue,n=121,w)=>path(a,n,t=>{const x=lerp(x1,x2,t);return [x,fn(x)];},c,w);
const vert=(a,x,y,z,c=grey,w=1.5)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(z)]],c,w);
const data=(a,title,description,note,base,mark)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+mark});
const lead=x=>ring.at(x)[2]*1000;
const cache=new Map();
function fixed(key,f){if(!cache.has(key))cache.set(key,f());return cache.get(key);}
export function largePlot(id,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,{key,i,u,loc,v}=s;
 const station=l('Station  /  m','沿环里程  /  m'),time=l('From crest  /  ns','相对峰顶时间  /  ns');
 if(i<=10){
  const [x0,x1]=[[1.9,2.4],[2.2,2.8],[2.45,3.28],[2.8,3.75],[3.3,4.5],[4,8.75],[8,13.4],[11,21],[20,24.5],[24,28.1],[27.8,28.4]][i];
  const ticks=Array.from({length:5},(_,j)=>+lerp(x0,x1,j/4).toFixed(3));
  const a=chart(ticks,[-15,-10,-5,0,5,10],station,l('Horizontal offset  /  mm','水平偏移  /  mm'));
  const z=clamp(s.s,x0,x1);
  const base=fixed('path'+i,()=>span(a,x0,x1,()=>0,blue)+span(a,x0,x1,q=>trackAt(q).x,orange,211));
  return data(a,l('Injection through the first 7BA','穿过首个七弯消色散段'),
   l('Orange traces the injected centroid. Blue marks the circulating reference. A crossing alone does not match the slopes.',
     '橙色为注入束心，蓝色为储存参考轨道。位置相交时两者的斜率仍可不同。'),
   l('2014 bare lattice · split-step map in one horizontal plane','2014 裸环格点 · 水平面分步输运'),base,a.cursor(z,trackAt(z).x,orange));
 }
 if(key==='wire'){
  const a=chart([-16,-8,0,8,16],[-12,-6,0,6,12],'x  /  mm','y  /  mm');
  const base=path(a,101,t=>[15.4*Math.cos(TAU*t),11.8*Math.sin(TAU*t)],teal);
  let marks=marker(a,s.x,0,orange)+marker(a,0,0,blue);
  for(const j of [-1,1])for(const k of [-1,1]){
   marks+=marker(a,12.3*j,5.9*k,hot,5+1.35*Math.sin(2*TAU*u))+marker(a,3.7*j,8.6*k,teal,5-1.35*Math.sin(2*TAU*u));
  }
  return data(a,l('Two conductor groups','两组反向电流'),
   l('The two colours indicate opposing current directions. The blue stored beam passes through a region of very weak field.','两种颜色表示相反的电流方向。蓝色储存束穿过接近零场的区域。'),
   l('Schematic cross-section · dimensions illustrative','截面示意 · 导体位置近似'),base,marks);
 }
 if(key==='notch'){
  const a=chart([-10,-5,0,5,10],[-1.2,-.6,0,.6,1.2],'x  /  mm','Δx′  /  mrad');
  return data(a,l('A weak field at the centre','轴心附近的弱响应'),
   l('The centre feels almost no kick. The orange point samples a steep, nonlinear field away from it.','中心偏转接近零，橙色点则采样轴外的非线性磁场。'),
   l('Scaled to −1.176 mrad at −4.66 mm · analytic example','按 −4.66 mm 处 −1.176 mrad 标定 · 解析示例'),
   a.curve(fieldMIK,grey),a.curve(x=>fieldMIK(x)*u,violet)+marker(a,s.x,fieldMIK(s.x)*u,orange)+marker(a,0,0,blue));
 }
 if(key==='kick'){
  const a=chart([-12,-6,0,6,12],[-1.5,-1,-.5,0,.5,1,1.5],'x  /  mm','x′  /  mrad');
  const ellipse=(b,c)=>path(a,151,t=>{
   const slope=Math.sqrt(b/LI.bx)*Math.sin(TAU*t);
   return [Math.sqrt(b*LI.bx)*Math.cos(TAU*t)+(mik-L)*slope,slope];
  },c);
  return data(a,l('A smaller oscillation after the kick','踢束后进入较小振幅的轨道'),
   l('The centroid moves vertically in phase space. The ellipse it occupies shrinks toward the stored orbit.','相空间中的束心沿竖直方向移动，对应的振荡椭圆收缩到储存轨道附近。'),
   l('Local Courant–Snyder invariant · thin kick','局部 Courant–Snyder 不变量 · 薄踢近似'),
   ellipse(kicks[0].beforeAction,grey)+vert(a,s.x,kicks[0].before,kicks[0].after,orange),
   ellipse(s.action,violet)+marker(a,s.x,s.xp,orange));
 }
 if(key==='train'){
  const a=chart([0,20,40,60,80,100],[-1.176,-1.174,-1.172,-1.17],time,'Δx′  /  mrad');
  return data(a,l('Ten samples of one pulse','同一脉冲上的十个采样'),
   l('The last bunch arrives about 90 ns behind the first. The vertical scale magnifies the small change near the crest.','末束团比首束团晚约 90 ns 到达。纵轴放大了峰顶附近的细小偏转差异。'),
   l('Common initial orbit · ideal pulse timing','相同初始轨道 · 理想脉冲时序'),a.curve(t=>kicks[0].delta*sampleMIK(t),grey),
   kicks.map((k,j)=>marker(a,k.time,k.delta,s.train.samples[j].passed?orange:grey)).join(''));
 }
 if(key==='lap'||key==='return'){
  const a=chart([-1750,-875,0,875,1750],[0,.25,.5,.75,1],time,l('Normalised kick','归一化踢束幅值'));
  return data(a,l('One strong sample','一次主要偏转'),
   l('A full revolution takes slightly longer than the time from peak to zero. The next passage is outside the model pulse.','回转时间略大于脉冲从峰值回到零所需的时间。束团再次到达时，模型脉冲已经结束。'),
   l('3.5 µs half-sine · pulse tails omitted','3.5 µs 半正弦 · 忽略拖尾'),a.curve(sampleMIK,blue)+marker(a,0,1,orange)+marker(a,T,0,blue),a.cursor(s.t,s.g,orange));
 }
 if(key==='damp'){
  const a=chart([0,16,32,48,64,80],[-1,-.5,0,.5,1],l('Time  /  ms','时间  /  ms'),l('Relative amplitude','相对振幅'));
  const env=x=>Math.exp(-x/LI.tau),t=5*u*LI.tau;
  return data(a,l('Horizontal damping','水平辐射阻尼'),
   l('The envelope falls by a factor of e every 15.725 ms in this bare-lattice example.','裸环示例中，振幅包络每过 15.725 ms 减小为原来的 1/e。'),
   l('Compressed betatron cycles · bare ring','压缩横向振荡周期 · 裸环'),
   a.curve(env,teal)+a.curve(x=>-env(x),teal),span(a,0,t,x=>env(x)*Math.cos(6*TAU*x/(5*LI.tau)),orange,210)+marker(a,t,env(t),teal));
 }
 if(key==='buckets'){
  const a=chart([0,44,88,132,176],[0,.5,1,1.5,2],l('Bucket number','桶序号'),l('Time within turn  /  µs','圈内飞行时间  /  µs'));
  const slot=n=>n*T/176000;
  return data(a,l('RF clock around the ring','沿环的射频时钟'),
   l('Adjacent slots are one RF cycle apart. The next revolution starts 176 periods after the first.','相邻桶相隔一个射频周期。从第一个桶起经过 176 个周期就开始下一圈。'),
   l('99.931 MHz · uniform example','99.931 MHz · 均匀填充示例'),a.curve(slot,grey),
   Array.from({length:s.buckets},(_,n)=>marker(a,n,slot(n),blue,2.4)).join(''));
 }
 if(key==='refill'){
  const a=chart([0,2,4,6,8,10,12,14],[296,297,298,299,300],l('Minutes to 10 · then shots in groups of five','前 10 分钟 · 之后每格五发'),l('Stored current  /  mA','储存电流  /  mA'));
  const f=x=>fortify(x<10?.06*x:.6+(x-10)*.1).current;
  const x=s.dt/60+s.refill*4;
  return data(a,l('A top-up example','一次补束计算'),
   l('After ten minutes the axis changes to shot count. Each full shot delivers 300 pC at an assumed 95% capture.','十分钟后横轴改按发数计。每发 300 pC，假设俘获率为 95%，最后一发按需减少。'),
   l('Historical 300 mA example · 500 mA nominal','历史工况示例 300 mA · 标称 500 mA'),a.curve(f,blue,2.3,800)+vert(a,10,296,300,teal),a.cursor(x,s.current,orange));
 }
 if(i<=23){
  const show=i<22,xx=key==='close'?clamp(s.s-LI.C-2*L,0,L):v;
  const a=chart([0,4,8,12,16,20,24,26.4],show?[0,4,8,12,16,20]:[0,20,40,60,80,100],
   l('Within one 7BA  /  m','单个七弯段内里程  /  m'),show?l('Beta functions  /  m','β 函数  /  m'):l('Dispersion  /  mm','色散  /  mm'));
  const base=fixed(show?'b':'eta',()=>show?a.curve(x=>optics(x).bx,violet,2.4,376)+a.curve(x=>optics(x).by,teal,2.4,376):a.curve(disp,blue,2.4,376));
  return data(a,show?l('Focusing in two planes','两平面的交替聚焦'):l('Dispersion in one achromat','单个消色散段内的色散'),
   show?l('Horizontal beta is purple, vertical beta is teal. The straight centre has βₓ ≈ 9 m and βᵧ ≈ 2 m.','紫色为水平 β，青色为竖直 β。长直节中心约为 βₓ = 9 m、βᵧ = 2 m。'):l('At +0.1% the numerical dispersion in mm also gives the offset in µm. Both momentum slices converge at the end.','动量偏差为 +0.1% 时，色散的毫米读数恰好等于水平偏移的微米读数。周期末端两轨迹会合。'),
   l('Linear transfer matrices · 2014 bare lattice','线性传输矩阵 · 2014 裸环格点'),base,show?a.cursor(xx,optics(xx).bx,violet)+marker(a,xx,optics(xx).by,teal):a.cursor(xx,disp(xx),orange));
 }
 if(i<=26){
  if(key==='wall'){
   const a=chart([4.6,4.9,5.2,5.5,5.8],[0,20,40,60],l('From LS04  /  m','距 LS04 中心  /  m'),l('Inward offset  /  mm','向内偏移  /  mm'));
   const z=loc-3*L;
   return data(a,l('Open a path for the tangent','为切线光留出通道'),
    l('The reference orbit bends away from the accepted ray. Copper intercepts part of the off-axis power.','参考轨道偏离被接收的切线光。铜吸收器截获部分轴外功率。'),
    l('Centreline geometry · absorber schematic','中心线几何 · 吸收器示意'),a.curve(lead,blue)+a.curve(()=>0,orange),a.cursor(z,lead(z),blue)+marker(a,z,0,orange));
  }
  const a=chart([-24,-12,0,12,24],[-12,-6,0,6,12],'x  /  mm','y  /  mm');
  const arc=r=>path(a,96,t=>[r*Math.cos(TAU*t),r*Math.sin(TAU*t)],r>11?orange:teal);
  const marks=Array.from({length:28},(_,j)=>{
   const v=j*2.39996,r=key==='neg'?lerp(5,11,clamp(u*1.43-.36*(j%3))):lerp(1,5,u);
   return marker(a,r*Math.cos(v),r*Math.sin(v),r>10.98?teal:violet,3);
  }).join('');
  return data(a,l('Molecules reach the coated wall','气体分子到达吸气剂表面'),
   l('Violet markers represent gas molecules. Teal marks a captured molecule on the active getter surface.','紫色代表气体分子，变成青色表示到达并吸附在活化的吸气剂表面。'),
   l('Standard Ø22 mm bore · coating thickness enlarged','标准孔径 22 mm · 涂层厚度放大'),arc(11)+arc(12),marks);
 }
 if(key==='loss'){
  const a=chart([5,6,7,8,9],[0,1,2,3,4],l('Within the 7BA  /  m','周期内里程  /  m'),l('Loss in UC1  /  keV','UC1 能量损失  /  keV'));
  const loss=x=>turnLoss(x)-turnLoss(5);
  return data(a,l('Radiation follows curvature squared','曲率平方决定辐射能量分布'),
   l('The curve rises most steeply inside the full-field part of the dipole. In a drift it stays flat.','弯铁强场区域的能量损失增长最快。在漂移段曲线保持水平。'),
   l('Bare-ring total normalised to 363.8 keV','全环按裸环 363.8 keV 归一化'),a.curve(loss,blue),a.cursor(v,loss(v),orange));
 }
 if(key==='passive'||key==='flat'){
  const a=chart([-.5,-.25,0,.25,.5],[-200,0,200,400,600,800,1000],l('Arrival phase offset  /  rad','到达相位差  /  rad'),l('Voltage  /  kV','电压  /  kV'));
  const v=x=>rfField(x,s.strength);
  return data(a,l('Reduce the restoring slope','减小相位恢复斜率'),
   l('The grey curve is the main RF alone. The third harmonic changes the slope of the total voltage while keeping its central value.','灰色为主射频。叠加三次谐波后，合成电压中心值保持不变，斜率减小。'),
   l('1.02 MV main peak · illustrative 90% slope cancellation','主射频峰值 1.02 MV · 示例抵消 90% 的斜率'),a.curve(x=>rfField(x,0),grey),a.curve(v,violet)+a.cursor(s.phase,v(s.phase),orange));
 }
 if(key==='length'){
  const a=chart([-6,-3,0,3,6],[0,.25,.5,.75,1],'t / σ₀',l('Relative density','相对密度'));
  const gauss=(x,w)=>Math.exp(-.5*(x/w)**2)/w;
  return data(a,l('A fixed-area bunch','总电量保持不变'),
   l('Doubling the RMS length halves the peak of an ideal Gaussian profile. Both curves use the same scale.','在理想高斯模型中，均方根束长加倍后峰值降为一半。两条曲线使用相同坐标轴。'),
   l('Shape example · no equilibrium solver','分布示例 · 未求解平衡分布'),a.curve(x=>gauss(x,1),grey),a.curve(x=>gauss(x,s.stretch),teal)+marker(a,0,1/s.stretch,orange));
 }
 if(key==='gain'){
  const a=chart([-.2,-.1,0,.1,.2],[0,20,40,60,80],l('Relative to gap  /  m','距间隙中心  /  m'),l('Energy gain  /  keV','能量增益  /  keV'));
  const gain=x=>LI.U/6*clamp(.5+x/.126),x=loc-RF[4].s;
  return data(a,l('One of the six gaps','六个补能间隙之一'),
   l('The synchronous electron gains energy only in the effective gap. The six equal contributions add to one turn of radiation loss.','同步电子在等效间隙内获得能量。六次等量增益之和补回一圈辐射损失。'),
   l('Equal RF sharing · schematic gap length','六腔均分 · 等效间隙长度示意'),a.curve(gain,blue),a.cursor(x,gain(x),orange));
 }
 if(i<=33){
  const a=chart([0,88,176,264,352,440,528],[-240,-180,-120,-60,0,60],station,l('Energy relative to LS01  /  keV','相对 LS01 的能量变化  /  keV'));
  const fn=x=>turnGain(x)-turnLoss(x);
  return data(a,l('Energy sawtooth around the ring','沿环能量锯齿'),
   l('The six jumps come from the powered cavities. Passive cavities have zero central gain in this idealised example.','六次跃升来自有源主腔。此处理想化的被动腔对中心粒子的净增益为零。'),
   l('528 m · bare-ring losses · equal main voltages','528 m · 裸环损失 · 主腔均分'),
   fixed('turn',()=>a.curve(fn,blue,2.3,1481)+RF.map(d=>marker(a,d.s,fn(d.s),d.main?orange:violet,4)).join('')),a.cursor(loc,fn(loc),teal));
 }
 if(i<=35){
  const a=chart([1,3,5,7,9,11,13,15,17,19,20],[0,10,20,30,40,50,60],l('Long straight','长直节编号'),l('Magnetic period  /  mm','磁周期  /  mm'));
  const colour=m=>m.type==='IVU'?blue:m.type==='EPU'?violet:orange;
  const base=largeIDs.map(d=>vert(a,d.ls,0,d.mm,colour(d),6)+marker(a,d.ls,d.mm,colour(d),4.2)).join('');
  const d=largeIDs[key==='ports'?Math.min(9,Math.floor(u*10)):0];
  return data(a,l('Sources by long straight','按长直节排列的插入件'),
   l('Blue marks in-vacuum undulators, amber the wiggler and purple the elliptically polarising devices. NanoMAX sits in LS03.','蓝色为真空内波荡器，金色为扭摆器，紫色为椭圆偏振波荡器。NanoMAX 位于 LS03。'),
   l('Ten user sources · diagnostics excluded','十个用户源点 · 诊断光口另计'),base,marker(a,d.ls,d.mm,teal,key==='ports'?8:5+6*u)+label(636,22,d.name,navy,'end'));
 }
 if(key==='spot'){
  const a=chart([-144,-96,-48,0,48,96,144],[-36,-18,0,18,36],'x  /  µm','y  /  µm');
  const base=[1,2].map(r=>path(a,129,t=>[48*r*Math.cos(TAU*t),3*r*Math.sin(TAU*t)],r===1?teal:grey)).join('');
  return data(a,l('A sixteen-to-one source','宽高比为十六的光源'),
   l('Both axes share the same spatial scale. The contours show one and two RMS widths.','横纵坐标采用同一空间比例。两条轮廓表示一倍和两倍 RMS 宽度。'),
   l('Illustrative 48 × 3 µm cross-section','示例截面 48 × 3 µm'),base,
   Array.from({length:1+Math.floor(98*u)},(_,j)=>{const r=2.36*Math.sqrt((j%17)/17);return marker(a,r*48*Math.cos(j*2.4),r*3*Math.sin(j*2.4),blue,1.9);}).join(''));
 }
 if(key==='rows'||key==='period'){
  const a=chart([-36,-18,0,18,36,54],[-1,-.5,0,.5,1],l('From array entrance  /  mm','距磁阵入口  /  mm'),l('Horizontal excursion  /  µm','水平位移  /  µm'));
  const w=x=>nanoX(x/1000-.999)*1e6;
  return data(a,l('The first three oscillations','最初三个摆动周期'),
   l('The horizontal displacement repeats after two successive poles. Gold follows the current tangent. Cyan marks appear when the tangent points along the axis.','横向位移每经过两个相邻磁极重复一次，金线沿瞬时切线发出。切线平行束轴时出现青色光迹。'),
   l('K = 1.658 · amplitude Kλᵤ/(2πγ)','K = 1.658 · 振幅 Kλᵤ/(2πγ)'),a.curve(w,blue,2.4,225),a.cursor((s.sourceX+.999)*1e3,w((s.sourceX+.999)*1e3),orange));
 }
 if(key==='slip'||key==='harmonic'){
  const a=chart([0,3,6,9,12,15,18],[0,2,4,6,8,10,12],l('Undulator periods','波荡周期数'),l('Accumulated lead  /  nm','累计滑移量  /  nm'));
  const f=x=>5*x*LI.lambda*1e9;
  return data(a,l('Five wavelengths per period','每周期领先五个波长'),
   l('The axial lead per period is one fundamental wavelength, or five wavelengths at 10 keV.','光每周期领先一个基波波长，也等于五个 10 keV 光子的波长。'),
   l('3 GeV · 18 mm · ideal on-axis resonance','3 GeV · 18 mm · 理想轴上共振'),a.curve(f,teal),a.cursor(s.periods,f(s.periods),orange));
 }
 if(key==='add'){
  const a=chart([-60,-40,-20,0,20,40,60],[0,.25,.5,.75,1],l('Offset from 10 keV  /  eV','相对 10 keV 的偏移  /  eV'),l('Relative intensity','相对强度'));
  const n=Math.min(111,Math.floor(s.periods+1e-8));
  return data(a,l('Constructive interference on axis','轴向共振增强'),
   l('The centre peak scales as the square of the number of periods. The distance to the first minimum decreases.','峰值按已通过周期数的平方增长，共振峰与第一个极小值的间距逐渐减小。'),
   l('One electron · ideal fifth harmonic · fixed full-length peak','单电子 · 理想五次谐波 · 按全长峰值归一化'),a.curve(x=>interference(111,x/10000),grey,2.3,301),a.curve(x=>interference(n,x/10000),blue,2.3,301)+marker(a,0,interference(n,0),orange));
 }
 const a=chart([1,1.5,2,2.5,3,3.5,4],[0,1,2,3,4,5,6],l('From LS03  /  m','距 LS03 中心  /  m'),l('Electron to tangent  /  mm','电子偏离切线  /  mm'));
 return data(a,l('The first millimetres of separation','从共线到分离几毫米'),
  l('The X-rays continue on the original tangent. The separation grows smoothly through the field at the bend entrance.','X 射线沿原切线直行。随着入口磁场增强，电子和光线的间距平滑增大。'),
  l('Field-slice geometry · tangent from IVU centre','分片磁场几何 · 从 IVU 中心作切线'),a.curve(lead,blue),a.cursor(s.sourceX,lead(s.sourceX),orange));
}
