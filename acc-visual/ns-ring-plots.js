import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {NS,nsRing as ring,nsPorts,track,optics,bump,strength,turnEnergy} from './ns-ring-orbit.js';
import {signal,heat,currentExample,residual,rfGain,aperture,sigmaX} from './ns-ring.js';
import {TAU,clamp,lerp} from './ns-time.js';
const {L,C,T,source}=NS;
const sides=[-1,1];
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function nsPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});
 const z=l('From C30  /  m','距 C30  /  m'),shift=l('Inward offset  /  mm','向内偏移  /  mm');
 if(i<=5){
  const a=chart([-4,-2,0,2,4],[-2,5,10,15,20,25],z,shift);
  const base=fixed('bump',()=>a.curve(x=>bump(x).x,blue)+path(a,158,t=>[.65+3.35*t,track(.65+3.35*t).x],orange)
   +path(a,2,t=>[-.648+t*1.298,17.5],navy,4)+[-3.516,-1.636,1.636,3.516].map((x,j)=>label(a.X(x),36,'K'+(j+1))).join(''));
  const marks=i===5?path(a,184,t=>[-4+t*8,bump(-4+t*8,(1-u)*2600).x],teal,3):a.cursor(loc,s.x,orange)+point(a,loc,s.bump,blue);
  return make(a,l('A local four-kicker bump','四踢铁局部凸轨'),l('Blue is stored, orange is injected. The short bar marks the blade.','蓝色为储存束，橙色为新束，短横条为隔板。'),
   i===5?l('Green replays the rise to the peak.','绿色回放凸轨从零到峰值。'):l('Design offsets with a matched effective kick.','采用设计偏移和匹配的等效偏转角。'),base,marks);
 }
 if(i===6||i===41){
  const a=chart([-15,-10,-5,0,5,10,15],[-1,-.5,0,.5,1],i===6?shift:l('Example offset  /  µm','偏移示例  /  µm'),'Δ / Σ');
  const x=i===6?s.x:residual(v,0),scale=i===6?1/25:1/30000;
  const g=Math.exp(-((u-.5)**2)/.037);
  const signals=sides.map(n=>vline(a,n*14,0,.59*g*(1+n*scale*x),n>0?teal:violet,9)).join('');
  const amp=i===6?1:1200;
  return make(a,l('Difference over sum','差和比测位置'),l('Signals balance at the electrical centre.','束团位于电中心时，两侧信号相等。'),
   i===6?l('Bars show the two pickup pulses.','两根竖条示意两侧拾取器的脉冲。'):l('Position response enlarged ×1,200.','位置响应放大 1200 倍。'),a.curve(x=>x*scale*amp,blue),a.cursor(x,x*scale*amp,orange)+signals);
 }
 if([7,9,14,15].includes(i)){
  const a=chart([0,13.2,26.4,39.6,52.8],[0,10,20,30,40],z,'β  /  m');
  const base=fixed('beta',()=>a.curve(x=>optics(x).bx,blue,2.6,412)+a.curve(x=>optics(x).by,violet,2.3,412));
  return make(a,l('Alternating beta functions','交替变化的 β 函数'),l('Blue shows horizontal size squared per emittance, purple shows vertical.','蓝色为水平 β，紫色为竖直 β。β 表示单位发射度对应的束宽平方。'),
   l('A linear fit to both design waists and tunes.','按两种设计束腰和工作点拟合的线性模型。'),base,a.cursor(loc,s.bx,blue)+point(a,loc,s.by,violet));
 }
 if(i===8){
  const a=chart([-3,-1.5,0,1.5,3],[-3,-1.5,0,1.5,3],'x / σₓ','y / σᵧ');
  const loop=(f,c)=>path(a,110,t=>[2*Math.cos(t*TAU),Math.sin(t*TAU)+f*1.5*Math.cos(t*TAU)],c);
  return make(a,l('Skew coupling after a drift','漂移后的斜四极耦合'),l('Both sides receive opposite vertical deflections.','束斑左右两侧受到方向相反的竖直偏转。'),
   l('Normalized ellipse, illustrative strength.','归一化椭圆，示例强度。'),loop(0,violet),loop(u,teal));
 }
 if([10,11,13].includes(i)){
  const a=chart([8,11,14,17,20],[-.6,-.3,0,.3,.6],z,l('Outward shift  /  mm','向外偏移  /  mm'));
  const base=fixed('eta',()=>a.curve(x=>optics(x).eta,blue)+a.curve(x=>-optics(x).eta,violet));
  const p=clamp(loc,8,20),e=optics(p).eta;
  return make(a,l('Dispersion within one DBA','双弯单元内的色散'),l('The +0.1% momentum orbit is blue, −0.1% is purple.','蓝色为动量偏高 0.1%，紫色为偏低 0.1%。'),
   l('After both bends the position and angle errors vanish.','两弯之后，动量差引起的位置和角度偏差同时消失。'),base,a.cursor(p,e,blue)+point(a,p,-e,violet));
 }
 if(i===12){
  const a=chart([-2,-1,0,1,2],[0,1,2,3,4],'x / σₓ',l('Kick magnitude  /  a.u.','偏转幅度  /  相对值'));
  return make(a,l('Quadratic kick on the midplane','中平面的二次偏转'),l('The field magnitude grows fourfold when the offset doubles.','偏移加倍，场强增为四倍。'),
   l('A thin sextupole at zero vertical offset.','竖直位移为零的薄六极铁示意。'),a.curve(x=>x*x,blue),sides.map(n=>point(a,2*n*u,4*u*u,n>0?teal:orange)).join(''));
 }
 if(i===16||i===17){
  const a=chart([0,.66,1.32,1.98,2.64,3.3],[0,.25,.5,.75,1],l('From crest  /  µs','距脉冲峰值  /  µs'),'I / I₀');
  return make(a,l('One turn after the crest','从脉冲峰值到第一圈返回'),l('A 5.2 µs design pulse ends 2.6 µs after its maximum.','示例脉冲全宽 5.2 µs，峰值后 2.6 µs 回零。'),
   l('The vertical bar marks the next arrival.','竖线标记下一圈返回。'),a.curve(x=>strength(x*1e3),blue)+vline(a,T/1e3,0,1,orange),a.cursor(s.t/1e3,s.g,teal));
 }
 if(i===18){
  const a=chart([-12,-6,0,6,12],[-12,-6,0,6,12],l('At C30 centre  /  mm','C30 中心偏移  /  mm'),'βₓ x′  /  mm');
  const at=t=>[9.5*Math.cos(TAU*.22*t),-9.5*Math.sin(TAU*.22*t)];
  return make(a,l('Fractional tune in phase space','相空间中的小数工作点'),l('Each dot samples the same straight after one more turn.','每个点表示再绕一圈后回到同一直线段时的状态。'),
   l('The moving dot interpolates successive samples.','移动圆点在逐圈采样点之间插值。'),path(a,120,t=>at(t/.22),grey)+[0,1,2,3,4,5].map(j=>point(a,...at(j),blue,4)).join(''),point(a,...at(1+u),orange,6));
 }
 if(i===19||i===26||i===27){
  const beam=i===27,a=chart([0,20,40,60,80,100],beam?[900,1200,1500,1800,2100]:[0,.25,.5,.75,1],l('Time  /  ms','时间  /  ms'),beam?'εₓ  /  pm·rad':'A / A₀');
  const val=t=>beam?957+1129*Math.exp(-t/12):Math.exp(-t/(i===19?19:24)),x=(beam?72:i===19?95:100)*u;
  return make(a,beam?l('Emittance equilibrium','发射度平衡'):l('Damping envelopes','阻尼包络'),
   beam?l('The emittance relaxes toward 957 pm·rad in the three-pair model.','三对摆动器模型的发射度趋向 957 pm·rad。'):l('Bare ring in purple, three pairs in green and all IDs in blue.','紫色为裸环，绿色为三对阻尼摆动器，蓝色为全插入件。'),
   l('Exponential relaxation using design damping times.','按设计阻尼时间计算的指数衰减。'),
   beam?a.curve(val,blue):[55,24,19].map((d,j)=>a.curve(t=>Math.exp(-t/d),[violet,teal,blue][j])).join(''),a.cursor(x,val(x),orange));
 }
 if(i===20){
  const a=chart([0,264,528,792,1056,1320],[0,125,250,375,500],l('Buckets filled','已填充桶数'),l('Stored current  /  mA','储存电流  /  mA'));
  return make(a,l('A train and a gap','束列与空隙'),l('The example adds equal charge to each of 1,056 buckets.','示例给 1056 个桶逐一填入相同电荷。'),
   l('Filling pattern and 500 mA combined for illustration.','填充方式和 500 mA 组合为示例。'),a.curve(x=>500*clamp(x/1056),blue),a.cursor(s.buckets,500*s.buckets/1056));
 }
 if(i===21){
  const a=chart([0,25,50,75,100],[499.8,499.85,499.9,499.95,500],l('Example cycle  /  %','示例周期  /  %'),'I  /  mA');
  return make(a,l('Current between top-ups','补注间隔内的电流'),l('Capturing 0.45 nC adds 0.170 mA at C30.','C30 俘获 0.45 nC，增加约 0.170 mA。'),
   l('Illustrative cycle, no live current data.','示例周期，不使用实时电流。'),a.curve(x=>currentExample(x/100),blue,2.3,501),a.cursor(100*s.f,s.current,orange));
 }
 if(i===22||i===44){
  const a=chart([-150,-75,0,75,150],[-150,-75,0,75,150],l('East  /  m','东  /  m'),l('North  /  m','北  /  m'));
  const xy=([x,y,z])=>[x,-z],base=fixed('ports',()=>path(a,361,t=>xy(ring.at(t*C)),blue)+nsPorts.map(p=>point(a,...xy(p.p),p.type==='ID'?teal:violet,3.7)).join(''));
  const p=ring.at(i===22?C*u:loc);
  return make(a,l('Source positions around the ring','沿环的辐射源位置'),l('Green points are ID straights, purple points lie in arcs.','绿色为插入件直线，紫色为弧区光源。'),
   l('One point may supply more than one beamline.','一个点可为多条光束线供光。'),base,point(a,...xy(p),orange,6.3)+point(a,...xy(ring.at(source)),hot,4.8));
 }
 if(i===23){
  const a=chart([-.2,-.1,0,.1,.2],[-1,-.5,0,.5,1],l('Along device  /  m','沿器件位置  /  m'),'Bᵧ / B₀');
  const field=x=>Math.abs(x)<.07?1:Math.abs(x)<.14?-1:0,p=.4*u-.2;
  return make(a,l('Opposite integrated fields','互相抵消的积分场'),l('The two ends together cancel the central pole.','两个端极的积分场之和抵消中心极。'),
   l('Idealised square poles with zero total field integral.','理想化方波磁极，积分场之和为零。'),a.curve(field,blue,2.45,201),a.cursor(p,field(p)));
 }
 if([24,25,28,39].includes(i)){
  const a=chart([0,1,2,3,4,5],[0,6,12,18,24,30],'B  /  T',l('Critical energy  /  keV','临界能量  /  keV'));
  const field=i===39?4.3:i===28?.40:1.8,p=field*u,val=x=>.665*9*x;
  return make(a,l('Field and critical energy','磁场与临界能量'),l('At 3 GeV a stronger field shifts the characteristic radiation to higher energy.','对于 3 GeV 电子，更强的场让特征辐射能量升高。'),
   l('Markers compare a bend, DW100 and HEX at peak field.','标记比较常规弯铁、DW100 与 HEX 的峰值场。'),a.curve(val,blue)+[.4,1.8,4.3].map(x=>point(a,x,val(x),violet)).join(''),a.cursor(p,val(p),orange));
 }
 if([29,33,35,36].includes(i)){
  const a=chart([0,198,396,594,792],[0,250,500,750,1000],z,l('Cumulative  /  keV','累积  /  keV'));
  const base=fixed('energy',()=>a.curve(z=>turnEnergy(z).loss,orange,2.5,503)+a.curve(z=>turnEnergy(z).gain,blue,2.4,903));
  return make(a,l('Radiation and RF over one turn','一圈内的辐射和射频增益'),l('Orange accumulates radiated energy, blue adds three RF steps.','橙色为累计辐射能损，蓝色为三座射频腔的累计补能。'),
   l('960 keV per turn in the operating report. Device shares are illustrative.','运行报告为每圈 960 keV，各设备份额为示意。'),base,a.cursor(loc,s.loss,orange)+point(a,loc,s.gain,blue));
 }
 if(i===30||i===31||i===32){
  const a=chart([0,90,180,270,360],[-3,-1.5,0,1.5,3],l('Arrival phase  /  °','到达相位  /  °'),l('Total RF gain  /  MeV','总射频增益  /  MeV'));
  const phase=i===30?u*TAU:(s.phase%TAU+TAU)%TAU;
  return make(a,l('RF phase and energy gain','射频相位与补能'),l('The stable crossing is on the descending slope.','下降段与能损线相交于稳定相位。'),
   l('3 MV total peak voltage and 960 keV loss per turn.','总峰值电压 3 MV，每圈能损 960 keV。'),a.curve(x=>3*Math.sin(x*TAU/360),blue)+a.curve(()=>NS.loss/1000,orange,1.5)+point(a,NS.phi*360/TAU,NS.loss/1000,orange),a.cursor(phase*360/TAU,.003*rfGain(phase)));
 }
 if(i===34){
  const a=chart([0,1,2,3,4,5],[-1,-.5,0,.5,1],l('Cycles','振荡周期'),'E / E₀'),mode=(x,d)=>Math.cos(x*TAU)*Math.exp(-d*x);
  return make(a,l('Decay of unwanted fields','寄生场的衰减'),l('The absorber shortens the wake seen by following bunches.','吸收器缩短后续束团感受到的尾场。'),
   l('Two illustrative decay rates for one mode.','单个模式的两种示例衰减率。'),a.curve(x=>mode(x,.13),violet)+a.curve(x=>mode(x,1.21),teal),a.cursor(5*u,mode(5*u,1.21)));
 }
 if(i===37||i===38){
  const a=chart([0,100,200,300,400,500],[0,.25,.5,.75,1],l('Beam current  /  mA','束流电流  /  mA'),'P / P₅₀₀');
  const current=s.current;
  return make(a,l('Image-current heating','镜像电流发热'),l('Raising the current by one quarter increases power by about 56%.','流强提高四分之一时，功率增加约 56%。'),
   l('Fixed spectrum and impedance.','假定电流频谱形状与阻抗不变。'),a.curve(heat,blue)+point(a,400,.64,orange),a.cursor(current,heat(current),hot));
 }
 if(i===40){
  const a=chart([0,10,20,30,40,50],[0,.25,.5,.75,1],l('Frequency  /  GHz','频率  /  GHz'),'|F|²');
  const form=(f,h)=>Math.exp(-((TAU*f*h/299.792458)**2));
  return make(a,l('Bunch form factor','高斯束团形状因子'),l('The high-frequency tail falls more rapidly as the bunch length grows.','束团变长，高频尾部下降更快。'),
   l('RMS length interpolated from 2.7 to 4.27 mm for comparison.','示例均方根束长从 2.7 mm 插值到 4.27 mm。'),a.curve(f=>form(f,2.7),violet),a.curve(f=>form(f,2.7+1.57*u),teal));
 }
 if(i===42||i===43){
  const a=chart([3,5,7,9,11,13],[-20,-10,0,10,20],l('From C27  /  m','距 C27  /  m'),'Δx  /  µm');
  return make(a,l('Residual orbit motion','轨道残余偏差'),l('A small correction at several magnets reduces the measured error.','多只磁铁的小幅校正可减小测得的轨道偏差。'),
   l('Synthetic response for a single correction cycle.','单次校正的合成响应。'),a.curve(z=>residual(z,0),violet),
   i===42?a.cursor(v,residual(v,0),teal):a.curve(z=>residual(z,u),teal));
 }
 if(i===45){
  const a=chart([-1.5,-.75,0,.75,1.5],[30,35,40,45,50],l('From C11 centre  /  m','距 C11 中心  /  m'),'σₓ  /  µm');
  const beam=z=>sigmaX(optics(source+z).bx),x=-1.5+u*1.5;
  return make(a,l('Waist at the centre','束腰位于直线段中心'),l('The marker previews the reduction in RMS size from the entrance to the waist.','标记预览从入口到束腰的均方根束宽变化。'),
   l('Horizontal emittance of 747 pm·rad with zero dispersion.','按零色散和 747 pm·rad 水平发射度计算。'),a.curve(beam,blue),a.cursor(x,beam(x),orange));
 }
 if(i>=46&&i<=48){
  const a=chart([0,10,20,30,40],[-1,-.5,0,.5,1],l('Across two periods  /  mm','两个周期内的距离  /  mm'),i===48?'x  /  µm':'Bᵧ  /  T');
  const f=z=>(i===48?1e6*NS.amplitude:.834)*Math.cos(TAU*z/20),p=i===46?40*u:(s.periods%2)*20;
  return make(a,i===48?l('Electron oscillation','电子轨道摆动'):l('Alternating vertical field','交替变化的竖直磁场'),
   l('One horizontal oscillation spans one magnetic period.','每个磁周期对应一次完整的水平摆动。'),
   l('Two ideal periods away from the end fields.','取中间两个理想周期，略去端场。'),a.curve(f,blue),a.cursor(p,f(p),orange));
 }
 if(i===49){
  const a=chart([8,10,12,14,16,18],[40,50,60,70,80,90],l('Magnetic periods','磁周期数'),l('Slip  /  wavelengths','滑移  /  波长数'));
  return make(a,l('Axial slip at resonance','共振时的轴向滑移'),l('Radiation advances five wavelengths per period.','光每周期领先五个波长。'),
   l('From period 8 to 18 of the same electron trajectory.','对应同一条电子轨道的第 8 至第 18 周期。'),a.curve(t=>5*t,blue)+[8,9,10,11,12,13,14,15,16,17,18].map(t=>point(a,t,5*t,blue,4)).join(''),a.cursor(s.periods,s.periods*5,orange));
 }
 if(i===50){
  const a=chart([-.5,-.25,0,.25,.5],[0,.25,.5,.75,1],l('Relative photon energy error  /  %','光子相对能量偏差  /  %'),'I / I₁₅₀');
  const n=clamp(Math.floor(s.periods),1,150);
  return make(a,l('On-axis fifth harmonic','轴上第五谐波'),l('Each period adds field amplitude at the resonant energy.','在共振能量处，各周期的辐射场振幅相加。'),
   l('One electron, normalized to 150 ideal periods.','单电子理想模型，以 150 个周期的峰值归一化。'),a.curve(x=>signal(150,x/100),grey,2,285),a.curve(x=>signal(n,x/100),blue,2.5,285)+point(a,0,signal(n,0),orange));
 }
 if(i===51){
  const a=chart([-.4,-.2,0,.2,.4],[-.3,-.15,0,.15,.3],'θₓ  /  mrad','θᵧ  /  mrad');
  const box=line([[-.25,-.15],[.25,-.15],[.25,.15],[-.25,.15],[-.25,-.15]].map(([x,y])=>[a.X(x),a.Y(y)]),teal);
  const dots=Array.from({length:87},(_,j)=>{
   const r=.37*Math.sqrt(j/87),x=r*Math.cos(j*2.374),y=.74*r*Math.sin(j*2.374);
   return point(a,x,y,aperture(x,y)?orange:violet,2.7);
  }).join('');
  return make(a,l('Front-end angular window','前端的角度窗口'),l('Gold rays enter the rectangle, purple rays miss it.','金色射线落入矩形窗口，紫色落在窗口外。'),
   l('Illustrative rays and a 0.5 × 0.3 mrad opening.','示例光线与 0.5 × 0.3 mrad 窗口。'),box+dots,vline(a,-.4+.8*u,-.3,.3,blue));
 }
 const a=chart([0,2,4,6,8,10],[0,50,100,150,200],l('Along the C11 axis  /  m','沿 C11 轴线的距离  /  m'),l('Separation  /  mm','两轴间距  /  mm'));
 const gap=z=>Math.hypot(...ring.at(source+z).map((x,j)=>x-ring.at(source)[j]-z*ring.dir(source)[j]))*1e3;
 return make(a,l('Photon and electron paths','光与电子的路径'),l('The first bend opens a gap between the axes beyond 7.09 m.','超过 7.09 m 后，首只弯铁使两轴分开。'),
  l('The marker follows the shared path up to 4 m.','标记跟随两者共用的路径，到达 4 m 处。'),fixed('exit',()=>a.curve(gap,blue)+vline(a,7.0886,0,200,orange)),a.cursor(s.sourceX,gap(s.sourceX),teal));
}
