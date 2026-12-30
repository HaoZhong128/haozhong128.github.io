import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {TLS,tlsRing as ring,optics,track,budget,tlsStraights,tlsRF,fillAt,addresses,coherence,tlsKickers,pulsePower,oscillation,photon,bump,critical,shifter,wiggler,sw6,fundamental} from './tls-ring-orbit.js';
import {TAU,clamp,lerp} from './tls-time.js';
const {C,T,first,rf,phi,source,voltage,peak,period,side}=TLS;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function tlsPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const z=l('Ring station / m','环里程 / m'),off=l('Inward offset / mm','向内位移 / mm'),t=l('Time / ns','时间 / ns'),rel=l('Relative signal','相对信号'),a0=l('RF phase / °','射频相位 / °');
 if(i===3||i===4){
  const a=chart([-.45,-.3,-.15,0,.15,.3],[-8,-6,-4,-2,0,2],l('From centre / m','距中心 / m'),l('Excursion / mm','附加位移 / mm'));
  const x=clamp(loc-TLS.D,-.45,.3),f=x=>1e3*shifter(x).z;
  return make(a,l('Local orbit in three poles','三个磁极内的局部轨迹'),l('Subtract the kicker bump. The two 3 T end poles and the opposite 5 T centre pole bring the orbit and slope back to zero.','先减去注入凸轨。两端 3 T 磁极与反向 5 T 中心极配合，出口的附加角度和位移都回到零。'),l('Equivalent hard-edge fields','等效硬边场'),a.curve(f,blue)+[-.166,0,.166].map(z=>vline(a,z,-7,1,z?teal:orange)).join(''),a.cursor(x,f(x)));
 }
 if(i===28){
  const a=chart([-.24,-.18,-.12,-.06,0,.06,.12,.18,.24],[-75,-50,-25,0,25,50,75],l('From centre / m','距中心 / m'),l('Excursion / µm','附加位移 / µm')),x=clamp(s.sw.x,-.24,.24),f=x=>1e6*wiggler(x).z;
  const q=wiggler(x),angle=1e6*q.slope,d=.005;
  return make(a,l('SW60 · a fan of tangents','SW60 的辐射扇面'),l('Each tangent shows where the light goes as the electrons swing back. The central 28 poles give the effective field.','电子反向摆动时，光仍沿发射点的切线飞出。中央 28 极为有效磁极。'),l('32 poles · 60 mm period','共 32 极 · 周期 60 mm'),a.curve(f,blue,2.3,320),a.cursor(x,f(x))+line([[a.X(x),a.Y(q.z*1e6)],[a.X(x+d),a.Y(q.z*1e6+d*angle)]],orange,2.6));
 }
 if(i<=6){
  const a=chart([-4,-3,-2,-1,0,1,2,3],[-5,0,5,10,15,20,25,30],z,off),x=i===6?7*u-4:loc;
  return make(a,l('A bump around the septum','隔板两侧的局部凸轨'),l('The blue bump closes at K4. The incoming bunch keeps 11.4 mm of horizontal displacement at that point.','蓝色凸轨在 K4 结束，入射束在这里仍保留 11.4 mm 的水平偏移。'),l('Thin-kick approximation','薄踢近似'),fixed('kick',()=>a.curve(x=>bump(x)+1000*shifter(x-TLS.D).z,blue)+path(a,166,t=>[3*t,track(3*t).x],orange)+tlsKickers.map(m=>vline(a,m.s,-4,27,teal)).join('')),a.cursor(x,bump(x)+1000*shifter(x-TLS.D).z,blue)+(x>=0?point(a,x,track(x).x,orange):''));
 }
 if([7,8,9,13,15].includes(i)){
  const a=chart([-20,-10,0,10,20],[-1,-.5,0,.5,1],off,i===7?l('Normalized difference','归一化差值'):l('Scaled field','归一化场强')),f=x=>i===13?-((x/20)**2):i===15?(x/20)**2:i===8?-x/20:x/20,x=40*u-20;
  return make(a,i===7?l('Electrode balance','电极信号平衡'):l('Magnetic profile','磁场横向分布'),i===7?l('The difference signal passes through zero on the electrical axis.','差比和信号在电中心过零。'):l('The linear term changes sign across the axis. The sextupole term has the same sign on either side.','线性项在轴线两侧反号，六极场的二次项在两侧同号。'),l('Midplane illustration','水平中面示意'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if([11,12,16,17,18].includes(i)){
  const a=chart([0,4,8,12,16,20],[0,20,40,60],z,l('Heading / °','方向角 / °')),f=x=>ring.frame(x).theta*360/TAU,x=clamp(loc,0,20);
  return make(a,l('Triple-bend achromat','三弯铁消色散单元'),l('Three equal 20° turns make a 60° cell. Six such cells complete the ring.','三次 20° 偏转组成一个 60° 单元。六个这样的单元构成闭合轨道。'),l('Clockwise positive','顺时针为正'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i===14){
  const a=chart([0,4,8,12,16,20],[0,.2,.4,.6,.8],z,l('Dispersion / m','色散 / m')),f=x=>optics(x).eta;
  return make(a,l('Energy-dependent displacement','动量差造成的偏移'),l('Multiply the dispersion by a small fractional momentum error to get the outward shift.','色散乘以小的相对动量偏差，就是电子向外的横向位移。'),l('Linear model','线性模型'),a.curve(f,blue),a.cursor(loc,f(loc)));
 }
 if([22,23,31,32].includes(i)){
  const a=chart([0,20,40,60,80,100,120],[-80,-40,0,40,80],z,l('Energy change / keV','能量变化 / keV')),f=x=>budget(Math.min(C-.0001,x)).balance;
  return make(a,l('Closing the energy balance','一圈能量收支'),l('One RF step restores the energy lost in 18 dipoles. Insertion devices add extra loss in operation.','射频腔一次性补回 18 块弯铁中的辐射损失。实际运行还要计入插入件的额外损失。'),l('Dipole losses only','仅计弯铁辐射'),fixed('budget',()=>a.curve(f,blue,2.3,740)),a.cursor(C*u,f(C*u)));
 }
 if(i>=24&&i<=27){
  const a=chart([0,45,90,135,180,225],[-1.2,-.6,0,.6,1.2,1.8],a0,l('Energy gain / MeV','增益 / MeV')),r=i===26?s.r:Math.PI*u,f=x=>voltage*.001*Math.sin(x*TAU/360);
  return make(a,l('One superconducting cell','单个超导腔'),l('Sampling the descending side of the waveform gives a late electron less energy.','到达相位位于波形的下降段时，晚到的电子会少得到一些能量。'),l('Bend-only equilibrium','仅计弯铁的平衡点'),a.curve(f,blue)+point(a,phi*360/TAU,TLS.loss*.001,orange),a.cursor(r*360/TAU,f(r*360/TAU)));
 }
 if(i===33||i===34){
  const a=chart([-1000,-500,0,500,1000,1500],[0,.25,.5,.75,1],t,l('Kicker drive','踢铁相对电流')),x=i===33?u*T:s.t;
  return make(a,l('One pulse spans several turns','一次踢铁脉冲跨越数圈'),l('Trace the first turn, then compare the next. The 2 μs pulse is still active at both returns.','先回看第一圈，再比较第二圈。两次返回时，2 μs 的脉冲都还未结束。'),l('Half-sine, peak at injection','半正弦示意，峰值对应注入时刻'),a.curve(pulsePower,blue)+[0,1,2,3].map(j=>point(a,j*T,pulsePower(j*T),violet,3)).join(''),a.cursor(x,pulsePower(x)));
 }
 if(i===35){
  const a=chart([0,.25,.5,.75,1],[-12,-6,0,6,12],l('Compressed time','压缩时间'),off),f=x=>(track(2*C).x-track(2*C).bump)*Math.exp(-5*x)*Math.cos(TAU*6*x);
  return make(a,l('Radiation damping','辐射阻尼'),l('The envelope shrinks as the new charge settles into the stored bunch.','随着新增电荷并入原有束团，振荡包络逐渐缩小。'),l('Illustrative time scale','示意时间尺度'),a.curve(f,blue),a.cursor(u,f(u)));
 }
 if(i===36){
  const a=chart([0,40,80,120,160,200],[0,.25,.5,.75,1],l('RF bucket','射频桶编号'),l('Turn fraction','单圈比例')),x=Math.min(199,Math.floor(u*200));
  return make(a,l('Equal bucket spacing','等间距射频桶'),l('Blue points show the 200 available slots during one turn. Filling starts in the next step.','每个蓝点是单圈中的一个可用桶位，共 200 个。下一步开始演示填充。'),'400.28 ns · 200',fixed('empty',()=>Array.from({length:200},(_,j)=>point(a,j,j/200,blue,1.67)).join('')),a.cursor(x,x/200));
 }
 if(i>=37&&i<=39){
  const a=chart([0,40,80,120,160,200],[0,4,8,12,16],l('RF bucket','射频桶编号'),l('Overlaps','覆盖次数')),x=Math.min(199,Math.floor(u*200)),head=s.head,q=s.values;
  return make(a,l('Scanning 25-bunch trains','25 束团列的往返扫描'),l('The orange segment is the most recent train. Overlap counts build up a trapezoidal distribution.','橙色部分表示最近一次注入。重叠次数累积成近似梯形分布。'),l('Illustrative address range','扫描地址范围为示例'),'',q.map((v,j)=>v?vline(a,j,0,v,j>=head&&j<head+s.active?orange:blue,2.22):'').join('')+a.cursor(x,q[x]));
 }
 if(i<41){
  const a=chart([0,4,8,12,16,20], [0,6,12,18,24],l('Within sector / m','单元内位置 / m'),l('Beta / m','β 函数 / m')),x=loc%20;
  return make(a,l('Six repetitions of the optics','六次重复的聚焦结构'),l('Blue and violet give the horizontal and vertical beta functions in a fitted reference cell.','蓝色和紫色分别给出拟合单元内的水平和垂直 β 函数。'),l('Linear optics fit','线性光学拟合'),fixed('beta',()=>a.curve(x=>optics(x).bx,blue)+a.curve(x=>optics(x).by,violet)),a.cursor(x,optics(x).bx)+point(a,x,optics(x).by,violet));
 }
 if(i<45){
  const a=chart([0,12.5,25,37.5,50],[0,2,4,6,8],l('Within one period / mm','周期内位置 / mm'),l('Excursion / µm','横向偏移 / µm')),x=s.phase,f=x=>oscillation(x/1000).z*1e6;
  return make(a,l('A single magnetic period','一个磁周期'),l('The electron returns to the axis after two opposite half periods. The plotted distance is in micrometres.','两个相反的半周期后，电子回到轴线。曲线保留真实的微米量级。'),l('Sinusoidal field','正弦磁场'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i<49){
  const a=chart([-120,-60,0,60,120],[0,.25,.5,.75,1],l('Viewing angle / µrad','观察角 / µrad'),rel),n=s.interference.n,x=s.view*1e6;
  return make(a,l('Forward interference','前向干涉'),l('Blue uses the periods traversed so far. Grey is the final 76-period profile. The side waves show the field at the cursor angle.','蓝色为已走过的周期，灰色为全部 76 个周期的分布。两侧波形对应游标角度的电场。'),l('At 265 eV','光子能量固定为 265 eV'),a.curve(t=>coherence(76,t*1e-6),grey),a.curve(t=>coherence(n,t*1e-6),blue)+a.cursor(x,s.interference.profile));
 }
 if(i===50){
  const a=chart([1,1.25,1.5,1.75,2],[125,175,225,275,325],'K',l('Fundamental / eV','基波能量 / eV'));
  return make(a,l('Tune by moving the poles','移动磁列调节光子能量'),l('A smaller magnetic gap raises K. The longer wavelength shifts the fundamental towards lower energy. The gap motion is schematic.','减小磁隙使 K 增大，波长变长，基波能量降低。磁隙运动为示意。'),l('Separate settings · fixed beam energy','不同磁隙示例 · 电子能量固定'),a.curve(fundamental,blue),a.cursor(s.setting,s.energy));
 }
 const a=chart([254,260,265,270,276],[0,.25,.5,.75,1],l('Energy / eV','光子能量 / eV'),rel),x=i===49?s.sample:254+22*u,f=x=>coherence(76,0,x);
 return make(a,l('U50 on-axis spectrum','U50 轴上光谱'),l('At the fundamental the phase advance between periods is one full turn. Nearby energies lose phase coherence.','在基波能量处，相邻周期之间的相位差恰好为一圈。偏离基波时会逐步失相。'),l('Finite train without emittance or energy spread','有限周期列，忽略发射度与能散'),a.curve(f,blue,2.46,351),a.cursor(x,f(x)));
}
