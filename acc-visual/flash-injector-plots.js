import {geometry as G,injectorLine as L,train,profile,energyAt,formFactor,signal,rfField} from './flash-injector.js';
import {injectorReading} from './flash-injector-text.js';
import {lerp,clamp,smooth} from './flash-time.js';
const pi=Math.PI,tau=pi*2,ocean='#1665b2',sea='#007f78',pink='#ad337e',purple='#7f3dbb',slate='#526b80',grid='#cedee9',navy='#213e56',orange='#bf5d14';
const each=(a,fn)=>a.map(fn).join(''),run=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const rnd=x=>+x.toFixed(2);
const label=(x,y,t,c=slate,anchor='middle',size=14,bold=false)=>'<text x="'+rnd(x)+'" y="'+rnd(y)+'" text-anchor="'+anchor+'" style="font-size:'+size+'px;font-weight:'+(bold?620:480)+';fill:'+c+'">'+t+'</text>';
const line=(ps,c=grid,w=1,d='none')=>'<polyline points="'+ps.map(p=>p.map(rnd).join(',')).join(' ')+'" stroke-width="'+w+'" stroke="'+c+'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+d+'"/>';
const dot=(x,y,c,r=5)=>'<circle cx="'+rnd(x)+'" cy="'+rnd(y)+'" r="'+r+'" fill="'+c+'" stroke="#fff" stroke-width="1"/>';
const rect=(x,y,w,h,c,r=0)=>'<rect x="'+rnd(x)+'" y="'+rnd(y)+'" width="'+rnd(w)+'" height="'+rnd(h)+'" rx="'+r+'" fill="'+c+'"/>';
function axes(xs,ys,h,v){
 const X=x=>64+388*(x-xs[0])/(xs.at(-1)-xs[0]),Y=y=>185-145*(y-ys[0])/(ys.at(-1)-ys[0]);
 const base=label(61,19,v,navy,'start',14,true)+label(258,235,h)+each(xs,x=>line([[X(x),40],[X(x),185]])+label(X(x),208,x))+
  each(ys,y=>line([[64,Y(y)],[452,Y(y)]])+label(55,Y(y)+5,y,slate,'end'));
 const graph=(fn,c,w=2.6,d='none')=>line(run(201,u=>{const x=lerp(xs[0],xs.at(-1),u);return [X(x),Y(fn(x))];}),c,w,d);
 const cursor=(x,y,c=ocean)=>line([[X(x),38],[X(x),185]],c,1.25,'4 4')+dot(X(x),Y(y),c);
 return {X,Y,base,graph,cursor};
}
export function injectorPlot(id,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,rows=injectorReading(id,s,l);if(!rows)return null;
 function card(a,body,title,description,note){
  const reads=rect(481,8,219,225,'#edf4f8',12)+each(rows,([name,value],j)=>{
   const y=33+j*72;
   return (j?line([[497,y-18],[682,y-18]]):'')+label(499,y,name,slate,'start',13)+label(499,y+27,value,[ocean,sea,navy][j],'start',18,true);
  });
  return {title,description,note,svg:'<g class="flash-axes">'+a.base+'</g>'+body+reads};
 }
 const xUnit=l('Projected distance / m','轴向距离 / m'),time=l('Arrival time / ps','到达时间 / ps'),sim=l('Illustrative settings','示例设置');
 if(id==='burst'){
  const a=axes([0,200,400,600,800],[0,100,200,300,400],'μs',l('Pulses since the RF window opened','射频窗口内的累计脉冲数'));
  let shape=rect(a.X(300),40,a.X(350)-a.X(300),145,'#e3eaf0');
  for(const [n,c]of [[1,purple],[2,sea]]){
   const t=train.filter(b=>b.line===n);
   shape+=line(t.map(({t},i)=>[a.X(t),a.Y(1+i+(n===2?300:0))]),c,3.4);
  }
  shape+=line([[a.X(299),a.Y(300)],[a.X(350),a.Y(300)]],slate,2,'3 3')+a.cursor(s.window,s.pulses);
  return card(a,shape,l('Different rates in one RF pulse','同一个射频窗口内的两种节奏'),l('The slope counts pulses per microsecond. Purple climbs ten times faster than teal. The grey interval leaves the switchyard time to change state.','斜率表示每微秒有多少发脉冲。紫线的斜率为青线的 10 倍，灰色空档留给下游切换磁铁。'),l('1 MHz → 50 μs gap → 100 kHz','1 MHz → 50 μs 空档 → 100 kHz'));
 }
 if(id==='cathode'){
  const a=axes([-5,0,5,10,15],[0,25,50,75,100],l('Time from emission onset / ps','相对发射起点 / ps'),l('Drive intensity and released charge / %','驱动光强与累计发射电荷 / %'));
  const x=clamp((s.f-.42)/.28*10,-5,15);
  return card(a,a.graph(z=>z<0||z>10?0:4*z*(10-z),purple)+a.graph(z=>100*smooth(z/10),ocean)+a.cursor(x,s.charge*.4),
   l('From a photon to a free electron','一个光子怎样释放电子'),l('The purple line is the pulse envelope. Integrating it gives the blue charge curve. The total reaches 250 pC as the laser pulse ends.','紫线是驱动光的包络。对光强积分得到蓝色电荷曲线，光脉冲结束时共释放 250 皮库。'),l('Illustrative emission profile','示意发射包络'));
 }
 if(id==='tesla'){
  const a=axes([1,3,5,7,9],[-1,-.5,0,.5,1],l('Cell number','腔室编号'),l('Longitudinal force / peak','纵向力与峰值之比'));
  const q=G.cavities[0],t=clamp((s.x-q.a)/q.cell,0,9),u=~~Math.min(8,t);
  const bars=each(run(9,(_,j)=>j),j=>{
   const gain=rfField(j,t-.5,q),y=a.Y(gain);
   return rect(a.X(j+1)-10,Math.min(y,a.Y(0)),20,Math.abs(y-a.Y(0)),gain>0?sea:orange,2);
  });
  return card(a,bars+a.cursor(1+u,rfField(u,t-.5,q)),l('A reversal every half period','每过半周期反向一次'),l('Teal pushes forward and orange pushes back. At each successive cell centre the bunch samples the same forward force. The marker follows the first cavity.','青色为向前，橙色为向后。束团逐个通过腔室中心时，采样到相同的向前作用力。标记跟随第一个腔内的电子。'),l('π mode · idealised field','π 模 · 理想场'));
 }
 if(id==='chirp'||id==='harmonic'){
  const t=id==='chirp'?s.chirp:1,h=id==='chirp'?0:s.flat;
  const a=axes([-5,-2.5,0,2.5,5],[-1.5,-.75,0,.75,1.5],time,'ΔE / MeV');
  const change=(x,h)=>profile(x*.000299792458,h)-profile(0,h),fn=x=>t*change(x,h);
  return card(a,a.graph(x=>change(x,0),slate,2,'4 4')+a.graph(fn,ocean)+dot(a.X(-4),a.Y(fn(-4)),sea)+dot(a.X(4),a.Y(fn(4)),orange),
   id==='chirp'?l('An energy difference for compression','用能量差准备压缩'):l('Keep the slope, remove curvature','保留斜率，减小弯曲'),
   l('Dashed grey shows the full ACC1 modulation. Blue shows the evolving energy relative to the bunch centre. The head arrives first, on the left.','灰色虚线是 ACC1 完成调制时的分布，蓝线表示当前能量相对于束团中心的偏差。左侧是先到达的束头。'),l('RF waveform · height enlarged in 3D','射频波形 · 三维高度示意放大'));
 }
 if(id==='inCouple'){
  const a=axes([20,20.5,21,21.5,22],[-40,-30,-20,-10,0],xUnit,l('Horizontal offset / mm','水平偏移 / mm')),q=G.bypass;
  return card(a,a.graph(x=>L.at(x)[2]*1000,ocean)+line([[a.X(q.mid),40],[a.X(22),40]],sea,3)+dot(a.X(q.mid),40,orange)+a.cursor(clamp(s.x,20,22),s.point[2]*1000),
   l('A bypass for electrons only','电子绕行，绿光直行'),l('The entrance mirror sits on the straight axis. Four bends move the orbit away and back so the beams overlap downstream of the mirror.','注入镜位于直线轴上。四次偏转让电子避开镜面后回到原轴，在下游和绿光重合。'),l('Fitted geometry · transverse axis enlarged','拟合几何 · 横向比例放大'));
 }
 if(id==='heater'){
  const a=axes([0,.5,1,1.5,2],[-16,-8,0,8,16],l('Cycles of green light','绿光周期数'),'ΔE / keV');
  return card(a,a.graph(x=>Math.SQRT2*s.spread*Math.sin(tau*x),sea)+a.graph(()=>s.spread,ocean,1.3,'4 4')+a.graph(()=>-s.spread,ocean,1.3,'4 4'),
   l('A small ripple before compression','压缩前的小幅能量起伏'),l('The green curve resolves two optical cycles. Its rms amplitude reaches 10 keV in this example. Dashed lines mark the positive and negative rms values.','绿线展开两个光学周期，示例中能量调制的均方根值达到 10 千电子伏。两条虚线标出正负一个均方根值。'),sim);
 }
 if(id==='bc1'||id==='bc2'){
  const one=id==='bc1',a=axes(one?[-6,-3,0,3,6]:[-1.2,-.6,0,.6,1.2],one?[0,35,70,105,140]:[0,200,400,600,800],time,l('Current / A','电流 / A'));
  const wave=(x,w)=>250/w*Math.exp(-pi*(x/w)**2);
  return card(a,a.graph(x=>wave(x,one?10:2),slate,2,'4 4')+a.graph(x=>wave(x,s.width),ocean)+dot(a.X(0),a.Y(s.current),sea),
   l('Same charge, higher peak','电荷相同，峰值升高'),l('The two Gaussian profiles have equal total area when integrated over time. The dashed curve gives the input to this stage. Effective duration is charge divided by peak current.','两条高斯曲线对全部时间积分，面积相等。虚线为这一级入口的分布。等效时长按总电荷除以峰值电流计算。'),
   one?l('5× · |R₅₆| = 140 mm','5 倍 · |R₅₆| = 140 mm'):l('6× · |R₅₆| = 65 mm','6 倍 · |R₅₆| = 65 mm'));
 }
 if(id==='eosd'){
  const a=axes([-3,-1.5,0,1.5,3],[0,.25,.5,.75,1],l('Encoded time / ps','编码时间 / ps'),l('Optical response / peak','归一化光学响应'));
  let bars='';
  for(let i=0;i<31;i++){
   const t=-3+i*.2,y=a.Y(signal(t));
   if(t<s.delay)bars+=rect(a.X(t)-4,y,8,185-y,pink,1);
  }
  return card(a,bars+a.graph(signal,slate,1.4,'3 4')+a.cursor(s.delay,signal(s.delay),pink),
   l('A single shot in spectral bins','一次曝光记录多个时间切片'),l('The crystal encodes the passing electric field on a chirped pulse. Here the response is linearised and each wavelength bin is labelled by its calibrated arrival time.','晶体把瞬时电场编码到啁啾脉冲上。这里采用线性化响应，逐个波长通道按对应的到达时间标出。'),l('Simulated optical response','模拟光学响应'));
 }
 if(id==='crisp'){
  const a=axes([.7,1.5,2,3,4,5],[0,.15,.3,.45,.6,.75],'THz','|F|²');
  const fn=t=>formFactor(t,s.width);
  return card(a,a.graph(t=>formFactor(t,2*s.width),slate,2,'4 4')+a.graph(fn,sea)+a.cursor(s.frequency,fn(s.frequency)),
   l('Shorter pulses extend the spectrum','脉冲越短，频谱越宽'),l('The dashed Gaussian bunch is twice as long. Its coherent signal falls faster at high frequency. This is a small window of the spectrometer and shows no measured data.','虚线对应时长加倍的高斯束团，其高频相干信号下降更快。图中仅展示光谱仪范围内的一小段模拟数据。'),l('Simulated form factor · linear scale','模拟形状因子 · 线性坐标'));
 }
 const small=id==='gun',mid=id==='modules',xs=small?[0,.3,.6,.9]:mid?[30,40,50,60,70]:[80,95,110,125,140];
 const a=axes(xs,small?[0,2,4,6]:mid?[100,200,300,400,500,600]:[550,600,650,700],xUnit,l('Energy / MeV','能量 / MeV'));
 return card(a,a.graph(energyAt,ocean)+a.cursor(s.x,s.energy),small?l('Energy at the gun exit','电子枪出口能量'):mid?l('The second accelerating section','第二段加速'):l('The 700 MeV setting','700 MeV 工作点'),
  small?l('Total energy includes 0.511 MeV of rest energy. The RF field accelerates the bunch over 18 cm. The surrounding solenoid changes transverse motion without adding energy.','总能量包含 0.511 MeV 的静能。枪内电场在最初约 18 厘米内加速电子。螺线管改变横向运动，不增加电子能量。'):l('Energy increases in the accelerating cavities and stays constant through the intervening drifts. The gradient is averaged over each cavity.','加速腔内电子能量升高，各腔之间的漂移段中能量保持不变。图中采用每个腔的平均梯度。'),sim);
}
