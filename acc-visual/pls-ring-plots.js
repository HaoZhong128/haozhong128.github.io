import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {PLS,plsRing as ring,plsPorts,track,optics,bump,kickerCurrent,budget,resonance} from './pls-ring-orbit.js';
import {sample,fir,currentAt,topup,trainOffset,feedbackTurns} from './pls-ring.js';
import {TAU,clamp,lerp} from './pls-time.js';
const {C,T,source,L}=PLS;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function plsPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});

 const z=l('From Lambertson  /  m','距 Lambertson  /  m'),amp=l('Relative amplitude','相对振幅');

 const e=l('Photon energy  /  keV','光子能量  /  keV'),time=l('Time  /  ns','时间  /  ns');

 if(i<=4){
  const a=chart([-4,-3,-2,-1,0,1,2,3],[0,10,20,30],z,l('Toward ring centre  /  mm','向环内偏移  /  mm'));
  const base=fixed('kick',()=>a.curve(t=>-bump(t),blue,2.81,201)+path(a,115,t=>[3*t,-track(3*t).x],orange)
   +[-3.67,-1.927,.527,2.27].map((v,j)=>vline(a,v,0,29,grey)+label(a.X(v),35,'K'+(j+1))).join(''));
  const x=i===4?-3.67+5.94*u:loc;
  return make(a,l('Four-kicker injection bump','四只踢铁形成局部凸轨'),l('Blue follows the displaced stored bunch. Orange follows the injected beam beyond the Lambertson.','蓝线表示循环束凸轨，橙线跟随新束越过兰伯森隔板。'),
   l('Ideal synchronized pulses and representative kicker spacing.','理想匹配脉冲和示例踢铁间距。'),base,a.cursor(x,-bump(x),teal)+(x>=0?point(a,x,-track(x).x,orange):''));
 }
 if(i===6){
  const a=chart([-2,-1,0,1,2],[-1,-.5,0,.5,1],l('Horizontal offset  /  mm','水平偏移  /  mm'),l('Normalized horizontal kick','归一化水平偏转'));
  const x=4*u-2;
  return make(a,l('The sextupole midplane','六极铁中平面'),l('Offsets of opposite sign receive the same kick. The slope of the curve has opposite signs on the two sides.','两侧等量偏移受到同向偏转，但曲线斜率符号相反。'),
   l('A single polarity with zero vertical offset.','取一种磁极方向和零竖直偏移。'),a.curve(t=>-.25*t*t,blue),a.cursor(x,-.25*x*x));
 }

 if(i===8||i===9||i===12){
  const a=chart([-20,-10,0,10,20],[1.35,1.4,1.45,1.5,1.55],l('Across the gap  /  mm','间隙横向坐标  /  mm'),l('Field magnitude  /  T','磁场大小  /  T'));
  const f=t=>1.4557+.0040035*t,x=40*u-20;
  return make(a,l('A gradient inside the dipole','弯铁内的磁场梯度'),l('One part of the field bends the central orbit. Its variation across the gap changes the focusing.','中心场使轨道偏转，间隙内的场强变化还会改变聚焦。'),
   l('Modelled linear gradient, positive coordinate toward increasing field.','示例线性梯度，坐标正向指向场强增大一侧。'),a.curve(f,blue)+a.curve(()=>1.4557,orange),a.cursor(x,f(x)));
 }
 if(i===10||i===11){
  const a=chart([0,4,8,12,16,20,24],[0,.1,.2,.3,.4],l('From the long straight  /  m','距长直线中心  /  m'),'ηₓ  /  m');
  const f=x=>optics(x-.7).eta,x=loc+.7;
  return make(a,l('Dispersion along the DBA','双弯单元的色散'),l('A 0.1% momentum difference gives a horizontal orbit shift in millimetres numerically equal to this curve.','动量相差 0.1% 时，曲线读数在数值上等于以毫米计的水平位移。'),
   l('Illustrative reconstruction of the design envelope.','按设计曲线示意重建。'),a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 if(i<=15){
  const a=chart([0,4,8,12,16,20,24],[0,5,10,15,20],l('One DBA period  /  m','一个双弯周期  /  m'),'βx, βy  /  m');
  const x=i===14?L*u:(loc+.7)%L,b=optics(x-.7);
  return make(a,l('Alternating beta functions','交替变化的 β 函数'),l('Blue is horizontal and violet is vertical. Small beta functions reduce the betatron contribution to the beam size.','蓝线对应水平方向，紫线对应竖直方向。较小的 β 函数可以减小横向振荡对束宽的贡献。'),
   l('Representative envelope through one cell.','用一个单元的示意包络作比较。'),fixed('beta',()=>a.curve(t=>optics(t-.7).bx,blue,2.5,316)+a.curve(t=>optics(t-.7).by,violet,2.5,316)),a.cursor(x,b.bx)+point(a,x,b.by,orange));
 }
 if(i===18){
  const a=chart([0,.1,.2,.3,.4],[0,1,2,3],l('Radius in cutaway  /  m','剖面模型的半径  /  m'),l('Cavity layers','谐振腔的各层'));
  const f=x=>x<.25?1:x<.294?2:3,x=.4*u;
  return make(a,l('Outside the niobium wall','从铌壁向外观察'),l('The field region ends at the niobium equator. Helium surrounds the metal, then comes the insulation space.','从场区向外依次经过铌腔赤道、液氦区和绝热层。'),
   l('Radius values refer to the teaching model.','半径为示意模型中的数值。'),a.curve(f,blue,2.55,312)+vline(a,.25,0,3,teal)+vline(a,.294,0,3,violet),a.cursor(x,f(x),orange));
 }
 if(i===19||i===20){
  const a=chart([0,60,120,180,240,300,360],[-4.5,-2,0,2,4.5],l('Arrival phase  /  °','到达相位  /  °'),l('RF gain  /  MeV','射频补能  /  MeV'));
  const fn=t=>4.5*Math.sin(t*TAU/360),x=i===19?720*u%360:s.phase*360/TAU;
  return make(a,l('A stable arrival phase','稳定的到达相位'),l('On the falling side the RF gain equals the turn loss near 164°. Later arrivals gain less.','下降段约 164° 处，补能与能损相等。晚到电子获得的补能更少。'),
   l('Three cells combined, positive energy convention.','三腔合计，以电子得能为正。'),a.curve(fn,blue)+a.curve(()=>1.242,orange),a.cursor(x,fn(x)));
 }
 if(i<23){
  const a=chart([0,50,100,150,200,250,282],[0,.4,.8,1.2,1.6],z,l('Cumulative energy  /  MeV','累计能量  /  MeV'));
  return make(a,l('Where the energy changes','补能和辐射发生在哪里'),l('Blue rises at three cavities near the end of the turn. Orange adds losses from bends and insertion devices.','蓝线在圈末附近的三座腔处上升，橙线累计弯铁与插入件的能量损失。'),
   l('Design example. The 200 keV insertion-device share is split equally.','采用设计示例，插入件平均分摊 200 keV。'),fixed('rf',()=>a.curve(t=>budget(t).loss,orange,2.2,650)+a.curve(t=>budget(t).gain,blue,2.3,920)),a.cursor(loc,s.gain)+point(a,loc,s.loss,orange));
 }
 if(i<=26){
  const a=chart([0,1,2,3,4],[0,.25,.5,.75,1],l('Elapsed time  /  µs','经过时间  /  µs'),amp);
  return make(a,l('A pulse spanning several turns','持续多圈的注入脉冲'),l('The four marked times correspond to the first four returns of the bunch to the septum.','四个标记时刻分别表示束团前四次返回隔板。'),
   l('Injection at the peak of a 6.8 µs half-sine.','以 6.8 µs 半正弦的峰值时刻为注入点。'),a.curve(t=>kickerCurrent(t*1000),blue)+[1,2,3,4].map(n=>point(a,n*T/1000,kickerCurrent(n*T),violet)).join(''),a.cursor(s.t/1000,s.g,orange));
 }
 if(i===27){
  const a=chart([0,1,2,3,4,5],[0,.25,.5,.75,1],'t / τₓ',amp);
  return make(a,l('Radiation damping','辐射阻尼'),l('After one damping time the coherent amplitude falls to about 37%.','经过一个阻尼时间，相干振幅降至约 37%。'),
   l('Time in units of the damping constant.','横轴以阻尼时间为单位。'),a.curve(t=>Math.exp(-t),blue),a.cursor(u*5,s.envelope,orange));
 }
 if(i===28||i===29){
  const a=chart([0,100,200,300,399,469],i===28?[0,.5,1,1.5]:[0,2,4,6,8,10],l('RF slot','射频桶号'),l('Bunch current  /  mA','单束团电流  /  mA'));
  return make(a,l('Timing the isolated bunch','安排孤立束团的位置'),l('The long train is blue. The isolated bunch in orange occupies one slot in the empty sector.','蓝色为长束列，橙色孤立束团在空档中占用一个桶。'),
   l('Slot numbers are illustrative. Total hybrid current 400 mA.','桶号仅为示意，混合填充总环流 400 mA。'),'',Array.from({length:s.buckets},(_,j)=>vline(a,j,0,currentAt(j,s.hybrid),blue,1)).join('')+vline(a,399,0,currentAt(399,s.hybrid),orange,4));
 }
 if(i===30){
  const a=chart([-180,-140,-70,0,70,140,180],[0,2,4,6,8,10],l('From isolated pulse  /  ns','距孤立脉冲  /  ns'),l('Bunch current  /  mA','单束团电流  /  mA'));
  return make(a,l('The dark interval','孤立脉冲两侧的空档'),l('An isolated pulse has roughly 140 ns of clearance on each side before the train resumes.','孤立脉冲前后各有约 140 ns 的间隔，随后束列再次到达。'),
   l('A clock tick is about 2 ns.','相邻时间槽相隔约 2 ns。'),Array.from({length:21},(_,j)=>[-1,1].map(k=>vline(a,k*(140+j*2),0,390/330,blue)).join('')).join('')+vline(a,0,0,10,orange,4),vline(a,360*u-180,0,10,teal));
 }
 if(i===31){
  const a=chart([0,.25,.5,.75,1],[399.976,399.982,399.988,399.994,400],l('Refill interval','补注周期'),l('Current  /  mA','环流  /  mA'));
  return make(a,l('Small current increments','小步补回环流'),l('The captured charge replaces part of the beam lost since the previous injection.','补注俘获的新电荷补回两次注入之间损失的部分束流。'),
   l('20 pC injected, 19.2 pC captured. Time compressed.','注入 20 pC，示例俘获 19.2 pC。时间压缩。'),a.curve(topup,blue),a.cursor(s.f,s.current,orange));
 }
 if(i===32||i===33){
  const a=chart([0,60,120,180,240,300,330],[-1,-.5,0,.5,1],l('Train index','束列内编号'),l('Relative vertical position','相对竖直位置')),x=329*u;
  return make(a,l('A wake along the train','沿束列增长的尾场'),l('Violet illustrates increasing vertical displacement toward the tail of a synthetic train. Green marks the reference orbit.','紫色表示合成束列中逐渐增大的竖直偏移，绿色为参考轨道。'),l('One turn · many bunches','同一圈内的多个束团'),a.curve(trainOffset,violet,2.1,476)+a.curve(()=>0,teal),a.cursor(x,trainOffset(x),orange));
 }
 if(i>=34&&i<=36){
  const {y,up,down,charge}=s.fb;
  const a=chart([-1,-.5,0,.5,1],i===36?[0,2,4,6,8,10]:[0,.3,.6,.9,1.2],l('Relative position','相对位置'),l('Pickup signal / a.u.','拾取信号 / 任意单位'));
  const trace=q=>a.curve(x=>(.5+.4*x)*q,blue)+a.curve(x=>(.5-.4*x)*q,violet);
  return make(a,l('Position from opposing pickups','相对电极测量位置'),l('The difference changes sign as the bunch crosses the axis. Dividing by the sum removes the current dependence in this example.','束团越过轴线时差值变号。除以和信号，示例中的位置估计不再随束流强度改变。'),
   i===36?l('Train and isolated bunch','列车与孤立束团'):l('Linear pickup model','线性拾取模型'),trace(390/330)+(i===36?trace(10):''),a.cursor(y,up,orange)+point(a,y,down,teal));
 }
 if(i===37||i===38){
  const weighted=i===38,a=chart([1,2,3,4,5,6,7,8,9],[-1,-.5,0,.5,1],l('Delay / turns','延迟 / 圈'),weighted?l('Contribution','加权分量'):l('Pickup signal','拾取信号'));
  const values=weighted?s.fb.terms:s.fb.history;
  const marks=values.map((v,j)=>vline(a,1+j,0,v,weighted&&j>=s.fb.done?grey:v>0?teal:violet,5)).join('');
  return make(a,weighted?l('Build the nine-tap sum','九个抽头依次累加'):l('A history for one bunch','同一束团的历史记录'),l('Turn n cannot use its own measurement. The newest available sample comes from turn n−1.','第 n 圈的校正不能使用本圈的位置，最新可用值来自第 n−1 圈。'),l('Published weights · synthetic input','已发表系数 · 模拟输入'),a.curve(()=>0,grey),marks+point(a,weighted?Math.max(1,s.fb.done):1+8*u,0,orange));
 }
 if(i===39){
  const a=chart([0,.25,.5,.75,1],[-.6,-.3,0,.3,.6],l('Through kicker','穿越踢铁'),l('Normalized slope','归一化斜率'));
  const q=t=>s.fb.p+s.fb.kick*t;
  return make(a,l('A kick to the slope','改变束团斜率'),l('The filtered signal acts on the next pass. A kick changes the slope before the next turn transports that slope into position.','滤波信号在下一次经过时作用于束团，先改变斜率，随后一圈的输运把斜率变化转化为位置变化。'),l('Illustrative loop gain 0.12','示例环路增益 0.12'),a.curve(()=>s.fb.p,violet)+a.curve(q,teal),a.cursor(u,q(u),orange));
 }
 if(i===40){
  const a=chart([0,8,16,24,32,40],[-1,-.5,0,.5,1],l('Turn','圈数'),l('Relative position','相对位置'));
  const g=(key,c)=>path(a,41,t=>{const n=Math.round(40*t);return [n,feedbackTurns[n][key]];},c,2.1);
  return make(a,l('One bunch over forty turns','追踪同一束团四十圈'),l('Violet shows free motion. Green applies the nine-tap correction on every turn and feeds the new measurements back.','紫色为自由振荡。绿色逐圈施加九抽头校正，再将新的位置测量反馈。'),l('Illustrative normalized motion','归一化运动示例'),g('free',violet)+g('x',teal),a.cursor(s.fb.n,s.fb.x,teal)+point(a,s.fb.n,s.fb.free,violet));
 }
 if(i===41){
  const a=chart([0,50,100,150,200,250,282],[0,1,2],z,l('Source group','光源分组'));
  const base=plsPorts.map(p=>point(a,p.s,p.type==='ID'?1.56:.54,p.active?p.type==='ID'?blue:orange:grey,5.4)).join('');
  return make(a,l('Source positions around the ring','储存环上的光源分布'),l('Blue marks insertion devices, orange marks bend sources and grey marks ports outside this call.','蓝点表示插入件，橙点表示弯铁光源，灰点表示这轮未开放申请的光口。'),
   l('First 2027 call. Branches sharing a source are grouped.','按 2027 年首轮申请情况，分支共用同一标记。'),base,vline(a,u*C,0,2,teal));
 }
 if(i===42||i===43||i===48){
  const a=chart([-1,-.5,0,.5,1],[-1,-.5,0,.5,1],l('Horizontal component','水平分量'),l('Vertical component','竖直分量'));
  const f=t=>[Math.cos(t*TAU),i===48?0:.784*Math.sin(t*TAU)];
  return make(a,l('Two orthogonal components','两个正交分量'),l('A quarter-cycle phase difference can produce an ellipse. A single component gives a line.','两分量相差四分之一周期时可以形成椭圆，单分量形成直线。'),
   l('Normalized polarizations viewed along the beam.','沿轴观察的归一化偏振示例。'),path(a,158,f,blue),point(a,...f(1.64*u),orange));
 }
 if(i===44||i===45||i===49||i===50||i===56){
  const a=chart([0,.3,.6,.9,1.2,1.5,1.8],[0,10,20,30,40],l('Deflection parameter  K','偏转参数  K'),e);
  const x=PLS.K*u;
  return make(a,l('Odd harmonics of a 20 mm device','20 mm 波荡器的奇次谐波'),l('Blue, violet and green trace harmonics 5, 7 and 9. Their energies move together as K changes.','蓝、紫、绿线依次为五、七、九次谐波。改变 K，几条曲线的能量一起移动。'),
   l('Ideal planar resonance at 3 GeV. Gold marks 11.08 keV.','3 GeV 平面轴上共振。金色标出 11.08 keV。'),[5,7,9].map((n,j)=>a.curve(t=>resonance(t,n),[blue,violet,teal][j])).join('')+a.curve(()=>11.08,orange),a.cursor(x,resonance(x),hot));
 }
 if(i===46||i===47||i===51||i===52||i===53){
  const mpw=i<=47,a=chart(mpw?[0,25,50,75,100]:[0,5,10,15,20],mpw?[-3,-1.5,0,1.5,3]:[-.25,-.12,0,.12,.25],l('One magnetic period  /  mm','一个磁周期  /  mm'),l('Tangent angle  /  mrad','切线偏角  /  mrad'));
  const L=mpw?100:20,f=t=>(mpw?16.8:PLS.K)*1e3*Math.sin(TAU*t/L)/PLS.gamma,x=u*L;
  return make(a,l('The electron tangent','电子轨迹的切线'),l('Angular amplitude scales as K divided by the Lorentz factor. The angle changes sign twice per period.','角振幅为 K 除以洛伦兹因子。每个磁周期内，偏角两次变号。'),
   l('Ideal sinusoidal field. Model motion enlarged.','理想正弦场，模型中横向运动已放大。'),a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 if(i===54){
  const a=chart([0,5,10,15,20],[0,.14,.28,.42,.56],l('One period / mm','一个周期 / mm'),l('Light lead / nm','光超前量 / nm'));
  const f=t=>t/20*(1.239841984/(PLS.photon/5));
  return make(a,l('One fundamental wavelength','一个基波波长'),l('The light gains one fundamental wavelength in a magnetic period. Five wavelengths of the 11.08 keV harmonic fit in that interval.','一个磁周期内，光超前电子一个基波波长，这正好容纳五个 11.08 keV 光子的波长。'),l('Period-averaged velocity','按周期平均速度'),a.curve(f,blue),a.cursor(u*20,s.light.slip,orange));
 }
 if(i===55){
  const a=chart([-.03,-.02,-.01,0,.01,.02,.03],[0,.25,.5,.75,1],l('Phase error  /  cycles per period','每周期相位误差  /  周'),l('Relative intensity','相对强度'));
  const fn=(x,m)=>Math.abs(x)<1e-8?1:(Math.sin(TAU*x*m/2)/(m*Math.sin(TAU*x/2)))**2;
  const x=s.light.error;
  return make(a,l('Interference from successive periods','相邻周期发光的干涉'),l('Violet is a 20-period comparison. The narrower blue peak uses all 90 nominal periods of the 9A model.','紫色为 20 周期对照，较窄的蓝峰采用 9A 模型全部 90 个标称周期。'),
   l('Single-electron interference factor with normalized peaks.','单电子干涉因子，峰值归一化。'),a.curve(t=>fn(t,20),violet)+a.curve(t=>fn(t,90),blue,2.4,361),a.cursor(x,fn(x,90),orange));
 }
 const a=chart([0,2,4,6,8,10],[0,250,500,750,1000],l('From 9A  /  m','距 9A 源点  /  m'),l('Distance from the photon axis  /  mm','距光轴  /  mm'));
 const f=x=>Math.hypot(...ring.at(source+x).map((v,k)=>v-ring.at(source)[k]-x*ring.dir(source)[k]))*1e3;
 return make(a,l('Leaving the 9A straight','离开 9A 直线段'),l('The curve stays near zero to the first bend. Electron and photon paths separate rapidly beyond it.','进入弯铁前间距维持在零附近，随后电子与光子的轨迹迅速分开。'),
  l('Separation at equal path coordinates.','按相同纵向坐标比较间距。'),fixed('9A',()=>a.curve(f,blue)),a.cursor(s.X,f(s.X),orange));
}
