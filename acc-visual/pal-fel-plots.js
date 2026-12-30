import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SX,HX,seed,SSS,detour,dispersion,sssEnvelope} from './pal-fel-orbit.js';
import {sase,acquire,softGain,startGain,seedGain,atGain,bins,coherence,initialPulse,wake,overlap,reflected,seedBand,edgePoints} from './pal-fel-physics.js';
import {TAU,clamp,lerp} from './pal-time.js';
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const bar=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
const signed=t=>t-TAU*Math.floor((t+Math.PI)/TAU);
const phaseLabel='φ  /  °';
export function felPlot(id,s,lang='en'){
 const {i,u,x,z,hx,B,gain}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});
 const station=l('Distance from source  /  m','距源点  /  m'),power=l('Scaled power','归一化功率');
 const delta=l('Photon energy offset  /  eV','光子能量偏差  /  eV'),intensity=l('Relative intensity','相对强度');
 if(i===0||i===43){
  const a=hx?chart([5,6,7,8,9,10,11],[0,4,8,12,16],l('Electron energy  /  GeV','电子能量  /  GeV'),'Eγ  /  keV'):
   chart([1.5,2,2.5,3,3.5],[0,300,600,900,1200,1500],'K','Eγ  /  eV');
  const energy=p=>B.photon*(hx?(p/B.energy)**2*.001:(1+B.K**2/2)/(1+p**2/2));
  const param=lerp(hx?6:3.32,hx?B.energy:B.K,u);
  return make(a,hx?l('Hold K near 1.87','K 保持在 1.87 附近'):l('Vary K by changing the gap','改变磁隙调节 K'),
   hx?l('The resonant energy varies as the square of beam energy.','共振光子能量与电子能量的平方成正比。'):l('A weaker field moves the resonance to higher photon energy.','磁场减弱时，共振光子能量升高。'),
   l('The marker scans settings for comparison.','标记扫描参数，方便比较。'),a.curve(energy,blue),a.cursor(param,energy(param),orange));
 }
 if([1,2,3,44].includes(i)){
  const field=i===1,slip=i===3,a=chart([0,1,2,3,4],field?[-1,-.5,0,.5,1]:slip?[0,2,4,6,8]:hx?[-.6,-.3,0,.3,.6]:[-2.5,-1.25,0,1.25,2.5],
   l('Magnetic periods','磁周期数'),field?'Bᵧ  /  T':slip?l('Lead  /  nm','轴向领先  /  nm'):'x  /  µm');
  const f=t=>slip?t*B.lambda*1e9:Math.cos(TAU*t)*(field?B.field:B.amplitude*1e6),p=4*u;
  return make(a,field?l('Reversing poles','磁极交替反向'):slip?l('Optical slippage','光波滑移'):l('Physical displacement','实际位移'),
   slip?l('At resonance the axial lead reaches one wavelength per period.','共振时，每个磁周期对应一个波长的轴向滑移。'):l('Four ideal periods with the end fields removed.','取中间四个理想周期，忽略端场。'),
   hx?l('Each magnetic period is 26 mm.','每个磁周期为 26 mm。'):l('Each magnetic period is 35 mm.','每个磁周期为 35 mm。'),a.curve(f,blue,2.35,213),a.cursor(p,f(p),orange));
 }
 if(i===4||i===9||i===10||i===50||i===57||i===58){
  const a=chart([-180,-90,0,90,180],[-.7,-.35,0,.35,.7],phaseLabel,l('Scaled energy','归一化能量'));
  const points=gain.phase.map((v,j)=>point(a,signed(v)*360/TAU,gain.p[j],gain.p[j]>0?teal:violet,2.78)).join('');
  return make(a,i===50?l('Phase mixing in the chicane','磁旁路中的相位混合'):l('Electron phase space','电子相空间'),
   l('Each point tracks a sample particle within one optical cycle.','每个点代表一个光学周期内的采样粒子。'),
   l('One-dimensional model with 109 representative particles.','一维模型含 109 个代表粒子。'),'',points);
 }
 if(i===6||i===7||i===46){
  const quad=i===6,a=chart([-2,-1,0,1,2],[-2,-1,0,1,2],quad?'x / σₓ':l('Displacement  /  a.u.','相对偏移'),quad?'y / σᵧ':l('Dipole signal','偶极模信号'));
  const oval=(t,c)=>path(a,132,v=>[(1.59-.72*t)*Math.cos(v*TAU),(.68+.93*t)*Math.sin(v*TAU)],c);
  const beam=1.4*Math.cos(.5*TAU*u);
  return make(a,quad?l('Opposing lens action','两方向的透镜作用'):l('BPM response','位置探测器响应'),
   quad?l('One transverse plane contracts as the other expands.','一个横向平面会聚，另一个平面发散。'):l('The signal changes sign when the orbit crosses the centre.','轨道经过中心时，信号变号。'),
   l('Illustrative normalized response.','归一化响应示意。'),quad?oval(0,violet):a.curve(t=>t,blue),quad?oval(u,teal):a.cursor(beam,beam,orange));
 }
 if(i===8){
  const a=chart([-180,-90,0,90,180],[0,.25,.5,.75,1],'Δφ  /  °',intensity);
  return make(a,l('Match two waves','匹配两段光波相位'),l('Equal amplitudes reinforce each other as the phase error reaches zero.','相位差回到零时，两个等振幅的光场同相增强。'),
   l('Two ideal fields at one frequency.','同一频率的两个理想光场。'),a.curve(t=>coherence(t*TAU/360),blue),a.cursor(s.phase*360/TAU,coherence(s.phase),orange));
 }
 if(i===12){
  const a=chart([0,90,180,270,360],[0,15,30,45,60],phaseLabel,l('Population  /  %','相位区间占比  /  %'));
  const bars=bins(gain).map((q,j)=>bar(a,10+20*j,0,q*100,teal,19)).join('');
  return make(a,l('One optical period','一个光学周期'),l('Microbunching increases the population in selected phase bins.','微聚束使某些相位区间内的粒子明显增多。'),
   l('The horizontal line is a uniform distribution.','水平线表示均匀分布。'),a.curve(()=>100/18,grey),bars);
 }
 if([5,11,13,45,47,48,59,60,61].includes(i)){
  if([45,47,59,61].includes(i)){
   const narrow=i===59||i===61,a=chart([-15,-10,-5,0,5,10,15],[0,.25,.5,.75,1],delta,intensity);
   const alpha=narrow?clamp(gain.power):Math.sqrt(gain.power)*3+.134;
   const marks=a.curve(e=>narrow?lerp(.48*sase(e),seedBand(e),alpha):alpha*sase(e),narrow?teal:blue,2.25,400);
   return make(a,narrow?l('Seed and background','种子峰与背景'):l('Spiky SASE spectrum','多尖峰的 SASE 谱'),
    narrow?l('A narrow feature grows above a broad SASE background.','窄峰从较宽的 SASE 背景中逐步突出。'):l('Noise at start-up leads to many spectral peaks.','启动噪声形成许多频谱尖峰。'),
    l('Synthetic spectral shapes, separate from the one-slice solver.','频谱形状为合成示例，独立于单切片计算。'),'',marks);
  }
  const post=i===60,table=post?seedGain:hx?startGain:softGain;
  const max=post?65:hx?40:35,start=post?40:0;
  const a=chart([0,max/4,max/2,max*.75,max],hx&&!post?[0,.012,.024,.036,.048]:[0,.3,.6,.9,1.2,1.5],l('Active undulator length  /  m','有效磁长  /  m'),power);
  const val=z=>atGain(table,z/max).power,pos=clamp(s.field-start,0,max);
  return make(a,l('FEL power gain','自由电子激光增益'),l('The optical field takes energy from the electron distribution.','光场从电子分布中获得能量。'),
   l('Dimensionless gain in one slice. Intersections are omitted.','单切片无量纲增益，横轴略去段间距离。'),fixed('gain'+post+hx,()=>a.curve(val,blue,2.48,287)),a.cursor(pos,gain.power,orange));
 }
 if([14,15,16,62,63,64,65].includes(i)){
  const a=chart([0,3,6,9,12,15],[-2.4,-1.8,-1.2,-.6,0],l('From last undulator  /  m','距末台波荡器  /  m'),l('Vertical offset  /  m','竖直位置  /  m'));
  const dump=s.dump,y=t=>dump.at(t)[1]-B.end[1],x0=clamp(s.dx,0,dump.end),out=s.type==='out';
  return make(a,l('Charged and neutral paths','带电粒子与光子路径'),l('The blue electron path ends at the absorber, the gold ray continues straight.','蓝色电子轨迹止于吸收体，金色光线仍沿直线前进。'),
   l('Separation schematic, distances approximate.','分离结构示意，距离为近似值。'),a.curve(()=>0,orange)+path(a,121,t=>[t*dump.end,y(t*dump.end)],blue),a.cursor(x0,out?0:y(x0),out?orange:blue));
 }
 if([17,18,21,31,37].includes(i)){
  const a=chart([0,.5,1,1.5,2,2.5],[0,.25,.5,.75,1],l('Optical depth','光学厚度'),'I / I₀'),p=(i===17?Math.log(10):1.75)*u;
  return make(a,l('Attenuation','透射衰减'),l('The transmitted fraction falls exponentially with optical depth.','透射率随光学厚度呈指数下降。'),
   l('A variable optical depth for comparison.','扫描示例光学厚度，便于比较。'),a.curve(t=>Math.exp(-t),blue),a.cursor(p,Math.exp(-p),teal));
 }
 if(i===19||i===20){
  const a=chart([59,59.6,60.2,60.8,61.4,62],[0,10,20,30,40],station,l('Horizontal offset  /  mm','横向偏移  /  mm'));
  const y=t=>Math.sin(.024)*1000*clamp(t-59.61,0,1.458),p=clamp(z,59,62);
  return make(a,l('Offset mirror pair','偏置镜对'),l('Two 12 mrad grazing reflections recover parallel propagation.','两次 12 mrad 掠入射反射，使出射光恢复平行。'),
   l('Boron carbide surfaces on silicon.','硅基底上的碳化硼反射面。'),a.curve(y,blue),a.cursor(p,y(p),orange));
 }
 if([22,27,32,33,34,35].includes(i)){
  const a=chart([60,70,80,90,100,110,114],[0,1,2,3,4],station,l('Ray envelope  /  mm','示意光束包络  /  mm'));
  const env=(t,h)=>sssEnvelope(t)[h]*1000;
  const base=fixed('focus',()=>a.curve(t=>env(t,0),blue,2.3,550)+a.curve(t=>env(t,1),violet,2.3,550));
  return make(a,l('Horizontal and vertical foci','水平与竖直焦点'),l('Blue and purple rays reach different intermediate waists and one common sample.','蓝色和紫色光线先后到达不同的中间束腰，最后在样品上重合。'),
   l('Representative source sizes, published mirror positions.','光源尺寸为示例，镜位按文献。'),base,a.cursor(z,env(z,0),blue)+point(a,z,env(z,1),violet));
 }
 if(i>=23&&i<=26){
  const a=chart([-1,-.5,0,.5,1],[-350,-175,0,175,350],delta,l('Vertical shift  /  µm','竖直位移  /  µm'));
  const f=t=>1e6*dispersion(776+t),w=clamp((z-SSS.G)/20),p=2*u-1;
  const base=a.curve(f,grey)+a.curve(()=>15,teal,1.3)+a.curve(()=>-15,teal,1.3);
  return make(a,l('Energy sorting at the slit','狭缝处按能量分开'),l('Green lines mark the ±15 µm edges. Gray is the final dispersion.','绿线标出 ±15 µm 缝边，灰线为最终色散。'),
   l('First-order geometry using the central groove density.','按中心刻线密度计算一级衍射几何。'),base,a.curve(t=>f(t)*w,blue)+point(a,p,f(p)*w,orange));
 }
 if(i===28||i===39){
  const a=chart([0,7,14,21,28],[0,.35,.7,1.05,1.4],l('Shot index','脉冲序号'),intensity),pulse=j=>acquire(776,i===39?-1:1,j);
  const data=fixed('shot'+i,()=>path(a,29,t=>[t*28,pulse(t*28).input],blue)+path(a,29,t=>[t*28,pulse(t*28).measured],orange)+path(a,29,t=>{
   const p=pulse(t*28);return [t*28,p.measured/p.input];
  },teal));
  const q=pulse(s.pulse.j);
  return make(a,l('Shot matching','逐发匹配'),l('Blue is incident, orange is transmitted and green is their ratio.','蓝色为入射强度，橙色为透射强度，绿色为两者之比。'),
   l('Synthetic fluctuations at 776 eV.','776 eV 处的合成脉冲涨落。'),data,a.cursor(q.j,q.input,blue)+point(a,q.j,q.measured,orange)+point(a,q.j,q.measured/q.input,teal));
 }
 if(i===29||i===30){
  const a=chart([-1,-.5,0,.5,1],[-1,-.5,0,.5,1],'Eₓ / E₀','Eᵧ / E₀');
  const h=s.helical,at=t=>[Math.cos(TAU*t),.57*h*Math.sin(TAU*t)];
  return make(a,l('Handedness of polarization','偏振旋向'),l('The field vector changes its rotation sense when the assembly reverses.','偏振器翻转时，场矢量旋转方向反转。'),
   l('The ellipse represents the polarized part only.','椭圆仅示意偏振分量。'),a.curve(()=>0,grey),path(a,96,at,teal)+point(a,...at(2*u),orange));
 }
 if(i===36||i===40||i===41){
  const diff=i===41,a=chart([773,775,777,779,781],diff?[-.03,0,.03,.06,.09,.12,.15]:[0,.3,.6,.9,1.2,1.5],l('Photon energy  /  eV','光子能量  /  eV'),diff?'ΔOD':'−ln(I / I₀)');
  const E=s.E;
  const trace=(fn,c)=>line(edgePoints.map(r=>[a.X(r.E),a.Y(fn(r))]),c,2.15);
  const base=diff?trace(t=>t.difference,teal):trace(t=>t.plus.depth,blue)+trace(t=>t.minus.depth,orange);
  return make(a,diff?l('XMCD contrast','磁圆二色性衬度'):l('Absorption at two helicities','两种偏振下的吸收'),
   diff?l('Subtracting opposite helicities cancels the common background.','两种偏振的吸收相减，抵消共同的背景。'):l('The magnetic contribution changes sign under helicity reversal.','改变偏振旋向后，磁性贡献变号。'),
   l('Dark-corrected CCD bins at 81 synthetic energies.','81 个模拟能量点，CCD 积分前先扣暗场。'),base,diff?a.cursor(E,s.delta):a.cursor(E,s.plus.depth,blue)+point(a,E,s.minus.depth,orange));
 }
 if(i===38){
  const a=chart([-8,-4,0,4,8],[0,200,400,600,800],l('Binned column','合并后的列'),l('Counts','计数'));
  const bars=Array.from({length:16},(_,j)=>bar(a,j-7.5,0,s.pulse.pixels[96+j],blue,26)).join('');
  return make(a,l('One CCD row','CCD 读出的一行'),l('Spot intensity follows the incoming pulse energy and film transmission.','光斑强度随入射脉冲能量和薄膜透射率改变。'),
   l('Synthetic pixels with background.','像素及背景均为合成数据。'),'',bars);
 }
 if(i===42){
  const a=chart([0,16.67,33.33,50,66.67],[-1,0,1],l('Time  /  ms','时间  /  ms'),l('Branch','支线'));
  const base=Array.from({length:5},(_,k)=>bar(a,k*1000/60,0,k%2?1:-1,k%2?teal:blue,4)).join('')+label(691,48,'HX1',teal)+label(691,193,'SX1',blue);
  return make(a,l('Alternating destinations','逐发交替分束'),l('The next bunch goes to HX1. Consecutive pulses on one branch are 33.33 ms apart.','下一束进入 HX1，同一支线的相邻脉冲相隔 33.33 ms。'),
   l('60 Hz at the switch, 30 Hz per line.','开关处 60 Hz，每条支线 30 Hz。'),base,bar(a,1000*u/60,-1,1,orange));
 }
 if(i===49||i===55){
  const a=chart([0,1,2,3,4,5],[0,.8,1.6,2.4,3.2],l('Within magnetic bypass  /  m','旁路内位置  /  m'),l('Offset  /  mm','偏移  /  mm'));
  const y=t=>1000*detour(seed.start+t).z,p=clamp(x-seed.start,0,5);
  return make(a,l('Four weak bends','四次小角度偏转'),l('The blue trajectory leaves the gold axis and returns parallel to it.','蓝色电子轨迹离开金色光轴，最后平行返回。'),
   l('A symmetric layout adjusted for 20 fs delay.','按 20 fs 延迟计算的对称示例布局。'),a.curve(y,blue)+a.curve(()=>0,orange),a.cursor(p,y(p),teal));
 }
 if(i===51||i===52){
  const a=chart([8,8.5,9,9.5,10],[40,45,50,55,60,65],l('Photon energy  /  keV','光子能量  /  keV'),'θʙ  /  °');
  const h=E=>Math.asin(Math.sin(seed.theta)*9/E)*360/TAU,E=i===51?8+u:9+.87*Math.sin(TAU*u);
  return make(a,l('Diamond (400) reflection','金刚石 (400) 反射'),l('Rotating the crystal moves the reflection through the incident spectrum.','转动晶片使布拉格反射扫过入射光谱。'),
   l('First-order Bragg law for 0.0892 nm plane spacing.','按约 0.0892 nm 晶面间距计算一级布拉格角。'),a.curve(h,blue),a.cursor(E,h(E),orange));
 }
 if(i===53){
  const a=chart([-2,-1,0,1,2],[0,.25,.5,.75,1],delta,intensity),p=-2+u*4;
  return make(a,l('Forward transmission notch','前向透射谱缺口'),l('The reflected band leaves a narrow dip in broadband transmission.','窄带反射使宽带透射谱出现一个缺口。'),
   l('An idealized profile without absorption.','忽略吸收的理想化轮廓。'),a.curve(reflected,violet)+a.curve(t=>1-reflected(t),blue),a.cursor(p,1-reflected(p),orange));
 }
 const a=chart([-10,0,10,20,30,40,50],[0,.25,.5,.75,1],l('Time from prompt pulse  /  fs','距主脉冲  /  fs'),intensity),p=i===54?40*u:s.delay;
 return make(a,l('The delayed forward wake','延迟的前向尾波'),l('Purple marks the prompt pulse. Gold marks the forward wake. The green marker samples the wake. During recombination its time follows the electron delay.','紫色为主脉冲，金色为前向尾波，绿色标记是取样点。束光重合时，取样点跟随电子的实际延迟。'),
  l('Synthetic wake enlarged ×4 for visibility.','合成尾波放大四倍显示。'),a.curve(initialPulse,violet)+a.curve(t=>4*wake(t),orange),a.cursor(p,4*wake(p),teal));
}
