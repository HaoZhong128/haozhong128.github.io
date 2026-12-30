import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SLS,slsRing as ring,optics,track,budget,dV,pulsePower,grating,oscillation,bump,lambda,slip} from './sls-ring-orbit.js';
import {TAU,clamp,lerp} from './sls-time.js';
const {C,T,first,rf,phi,period,source,voltage,K}=SLS;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function slsPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const z=l('Ring station / m','环里程 / m'),off=l('Inward offset / mm','向内位移 / mm'),t=l('Time / µs','时间 / µs'),rel=l('Relative signal','相对信号'),a0=l('RF phase / °','射频相位 / °');
 if(i<6){
  const all=i===5,a=chart(all?[-8,-6,-4,-2,0,2,4]:[0,1,2,3,4],[-2,0,2,4,6,8],z,off);
  const x=all?12*u-8:loc;
  return make(a,l('Four kickers at 01L','01L 的四块踢铁'),l('Blue follows the stored beam. Orange begins at the Y3 exit.','蓝线表示储存轨道，橙线从 Y3 出口开始。'),l('Positive points inward','正方向朝环心'),fixed('inj'+all,()=>a.curve(bump,blue)+path(a,223,q=>[4*q,track(4*q).x],orange)),a.cursor(x,bump(x),blue)+(x>=0?point(a,x,track(x).x,orange):''));
 }
 if(i===7||i===8||i===10){
  const cub=i===8,k=x=>-((x/12)**(cub?3:2)),a=chart([-12,-6,0,6,12],[-1,-.5,0,.5,1],l('Horizontal offset / mm','水平位移 / mm'),l('Normalized kick','归一化偏转')),x=8.4+3.6*Math.sin(TAU*u);
  return make(a,cub?l('Odd symmetry','奇对称响应'):l('Even symmetry','偶对称响应'),l('Compare equal displacements on opposite sides of the axis.','比较轴线两侧相同偏移量对应的偏转。'),cub?'Δx′ ∝ −x³':'Δx′ ∝ −x²',fixed('multipole'+cub,()=>a.curve(k,blue)),a.cursor(x,k(x),teal)+a.cursor(-x,k(-x),violet));
 }
 if(i===6||i===22||i===23){
  const a=chart([0,10,20,30,40,50],[0,5,10,15,20,25],z,'β / m');
  return make(a,l('Envelope functions','包络函数'),l('Green gives horizontal beta and purple gives vertical beta. Width scales as the square root of beta.','绿色为水平 β，紫色为竖直 β。束宽正比于 β 的平方根。'),l('Interpolated optics','光学参数插值'),fixed('beta',()=>a.curve(x=>optics(x).bx,teal,2.3,921)+a.curve(x=>optics(x).by,violet,2.3,921)),a.cursor(loc,s.bx)+point(a,loc,s.by,violet));
 }
 if(i===13||i===18){
  const a=chart([6,7,8,9,10,11,12,13],[0,10,20,30,40,50],z,'ηₓ / mm');
  return make(a,l('Dispersion in a cell','单元内的色散'),l('The troughs fall in the central bends. A 1% momentum error produces 1% of the plotted offset.','谷底位于中央弯铁。动量偏差为 1% 时，位移等于图示数值的 1%。'),l('Interpolated optics','光学参数插值'),fixed('eta',()=>a.curve(x=>1e3*optics(x).eta,violet,2.4,541)),a.cursor(loc,s.eta*1e3,violet));
 }
 if(i===19||i===20){
  const a=chart([-250,-125,0,125,250],[0,3,6,9,12],l('From bend centre / mm','距磁铁中心 / mm'),l('Critical energy / keV','临界能量 / keV')),Ec=x=>4.84785*ring.frame(first+x*.001).field,x=500*u-250;
  return make(a,l('Permanent superbend','永磁高场弯铁'),l('The central high field raises the critical energy above that of the ordinary bend in grey.','高场弯铁中部的临界能量超过灰线表示的普通弯铁。'),l('Three field slices','三段磁场近似'),fixed('ec',()=>a.curve(x=>4.84785*ring.frame(first+2.16+x*.001).field,grey,3.5,390)+a.curve(Ec,teal,2.3,390)),a.cursor(x,Ec(x),orange));
 }
 if(i<=21){
  const a=chart([4,6,8,10,12,14,16,18,20,22],[-.5,0,.5,1,1.5,2,2.5],z,'B / T');
  return make(a,l('Signed bending field','带符号的弯转磁场'),l('Negative spikes mark reverse bends. Including them leaves 30° per arc.','零线下的尖峰对应反弯铁。计入反弯后，每个弧段净转 30°。'),l('Effective field','等效磁场强度'),fixed('arc',()=>a.curve(x=>ring.frame(x).field,teal,2,1507)),a.cursor(loc,s.field,orange));
 }
 if(i===24||i===25||i===37){
  const a=chart([-196,-50,0,50,196],[-50,-25,0,25,50],'X / m','−Z / m'),xy=x=>{const p=ring.at(x);return [p[0]-ring.centre[0],ring.centre[2]-p[2]];};
  return make(a,l('Threefold symmetry','三重对称'),l('The long straights 01L, 05L and 09L lie one third of a turn apart.','长直线 01L、05L 和 09L 两两相隔三分之一圈。'),l('Relative to ring centre','坐标以环心为原点'),fixed('plan',()=>path(a,597,t=>xy(t*C),blue)+[1,5,9].map(n=>{const [x,y]=xy(SLS.straight[n-1].s);return label(a.X(1.4*x),a.Y(.9*y)+4,'0'+n+'L');}).join('')),point(a,...xy(loc),orange,6));
 }
 if(i===26){
  const a=chart([-3,-2,-1,0,1,2,3,4],[0,1,2,3,4],t,off),f=x=>4*pulsePower(x*1000),x=s.t/1e3;
  return make(a,l('Kicker pulse','踢铁半正弦脉冲'),l('Markers sample the orbit bump at the septum once per turn.','圆点标出每圈经过切割磁铁时的凸轨偏移。'),l('6 µs half sine','6 µs 半正弦'),a.curve(f,blue)+[0,1,2,3,4].map(j=>point(a,j*T*.001,f(j*T*.001),blue)).join(''),a.cursor(x,f(x),orange));
 }
 if(i===27){
  const a=chart([0,4.2,8.4,12.6,16.8,21],[0,1,2,3],l('Time / ms','时间 / ms'),l('Amplitude / mm','振幅 / mm')),f=x=>3*Math.exp(-x/4.2);
  return make(a,l('Betatron envelope','横向振荡包络'),l('One damping time reduces the oscillation amplitude to about 37%.','每经过一个阻尼时间，振幅降至先前的约 37%。'),l('Compressed time','时间已压缩'),a.curve(f,orange),a.cursor(21*u,f(21*u)));
 }
 if(i===28){
  const a=chart([0,2,4,6,8,10],[0,.5,1],l('Time / ns','时间 / ns'),rel),f=x=>Math.exp(-17*Math.sin(Math.PI*x*rf*.001)**2);
  return make(a,l('Successive RF buckets','连续射频桶'),l('Follow six adjacent bucket centres at a fixed observation point.','观察固定位置依次经过的六个射频桶中心。'),l('Illustrative filling','示例填充方式'),a.curve(f,blue,2.5,427),a.cursor(10*u,f(10*u),orange));
 }
 if(i===29){
  const a=chart([0,.25,.5,.75,1],[399.6,399.8,400],l('Top-up interval','补充注入间隔'),l('Current / mA','束流强度 / mA')),f=x=>{const w=clamp((x-.615)/.075);return 400-.31*clamp(x/.615)+.31*w*w*(3-2*w);};
  return make(a,l('Charge replenishment','补充损失的电荷'),l('The vertical scale resolves small changes around the operating current.','放大纵轴以显示运行流强附近的微小波动。'),l('Synthetic trace','合成示例曲线'),a.curve(f,blue),a.cursor(u,s.current,orange));
 }
 if(i===30||i===35||i===36){
  const zoom=i===35,a=chart(zoom?[87,88,89,90,91,92]:[0,48,96,144,192,240,288],[0,175,350,525,700],z,l('Energy / keV','能量 / keV'));
  return make(a,l('Radiation and replenishment','辐射与补能'),l('Green sums four RF gains. Purple accumulates losses weighted by the squared local bending field.','绿色累加四次补能，紫色按局部弯转磁场的平方分配辐射损失。'),l('Bare ring example','裸环计算示例'),fixed('U'+zoom,()=>a.curve(x=>budget(x).gain,teal,2.5,1101)+a.curve(x=>budget(x).spent,violet,2.5,1101)),a.cursor(loc,s.gain)+point(a,loc,s.spent,violet));
 }
 if(i===34){
  const a=chart([0,1,2,3,4],[-1,-.5,0,.5,1],l('Mode periods','模式周期数'),l('Residual field','残余场强')),f=x=>Math.exp(-x)*Math.cos(TAU*x);
  return make(a,l('Higher-mode damping','高阶模阻尼'),l('The damped field in orange decays faster than the weakly coupled mode in blue.','橙色阻尼场比蓝色弱耦合模式衰减更快。'),l('Illustrative decay','示意衰减过程'),a.curve(x=>Math.exp(-.12*x)*Math.cos(TAU*x),blue)+a.curve(f,orange),a.cursor(4*u,f(4*u),orange));
 }
 if(i<=33){
  const a=chart([0,45,90,135,180,225,270,315,360],[-2,-1,0,1,2],a0,l('Energy gain / MeV','能量增益 / MeV')),f=x=>voltage*.001*Math.sin(Math.PI*x/180),x=s.r*180/Math.PI;
  return make(a,l('Four-cavity voltage','四只腔的总电压'),l('At the falling intersection the synchronous energy gain equals 668 keV.','在下降段的交点，同步电子获得 668 keV。'),l('Sine convention','采用正弦约定'),a.curve(f,blue)+a.curve(()=>.668,teal),a.cursor(x,f(x),orange));
 }
 if(i<=40){
  const a=chart([-60,-40,-20,0,20,40,60],[-2,-1,0,1,2],l('Phase offset / °','相位偏差 / °'),'ΔV / MV'),f=x=>dV(x*Math.PI/180)*.001,h=x=>dV(x*Math.PI/180,0)*.001,x=120*u-60;
  return make(a,l('Fundamental plus harmonic','基波叠加三次谐波'),l('Compare the blue fundamental with the green sum. The orange harmonic flattens the centre.','对比蓝色基波和绿色合成波。橙色谐波减小了中心斜率。'),l('Idealized voltage','理想化电压'),a.curve(h,blue)+a.curve(x=>f(x)-h(x),orange)+a.curve(f,teal),a.cursor(x,f(x))+point(a,x,h(x),blue));
 }
 if(i<43){
  const a=chart([-8,-4,0,4,8], [0,.2,.4,.6,.8,1],'t / σ₀',l('Relative density','相对密度')),f=(x,w)=>Math.exp(-.5*(x/w)**2)/w,x=16*u-8;
  return make(a,l('Equal bunch charge','等电荷的束团'),l('The initial distribution in blue and the stretched distribution in orange have equal area.','蓝色初始分布和橙色展宽分布面积相等。'),l('Gaussian profiles','高斯分布示例'),a.curve(x=>f(x,1),blue),a.curve(x=>f(x,s.length),orange)+a.cursor(x,f(x,s.length),orange));
 }
 if(i<=44){
  const a=chart([183,186,189,192,195,198],[0,3,6,9,12],z,'β / m');
  return make(a,l('The long straight at 09L','09L 长直线'),l('The orange interval locates the U70 poles downstream of the passive cavities.','橙色区间标出了无源腔下游 U70 磁列所在的位置。'),l('Interpolated optics','光学参数插值'),a.curve(x=>optics(x).bx,blue)+a.curve(x=>optics(x).by,violet)+path(a,2,q=>[source-.77+q*1.54,.43],orange,5),a.cursor(loc,s.bx));
 }
 if(i===47){
  const a=chart([0,17.5,35,52.5,70],[0,3,6,9,12,15],l('Along U70 / mm','沿 U70 的距离 / mm'),l('Photon lead / nm','光子超前量 / nm')),f=x=>1e9*slip(x/70);
  return make(a,l('One wavelength per period','每个周期超前一个波长'),l('Longitudinal slip grows fastest at the steepest part of the electron path.','轨迹斜率的绝对值越大，光相对电子的纵向超前量增长越快。'),l('Lead × 4,700,000','超前量放大 470 万倍'),a.curve(f,teal),a.cursor(70*u,1e9*s.lead,orange));
 }
 if(i<=46){
  const a=chart([0,35,70,105,140,175,210],[-1,-.5,0,.5,1],l('Along U70 / mm','沿 U70 的距离 / mm'),l('Normalized field and angle','归一化磁场和电子偏角')),x=(s.X+.77)*1000%210,f=x=>Math.cos(TAU*x/70),g=x=>-Math.sin(TAU*x/70);
  return make(a,l('Field and trajectory slope','磁场与轨迹斜率'),l('Electrons have negative charge. A positive vertical field bends the electron towards negative z.','电子带负电。竖直磁场为正时，电子向负 z 方向偏转。'),l('Three periods','三个周期示意'),a.curve(f,violet)+a.curve(g,teal),a.cursor(x,f(x),violet)+point(a,x,g(x),teal));
 }
 if(i===48){
  const a=chart([3,3.5,4,4.5,5],[5,10,15,20],'K','λ₁ / nm'),x=s.k,f=x=>1e9*lambda(x);
  return make(a,l('Fundamental resonance','基波共振'),l('A stronger horizontal oscillation reduces the axial speed and lengthens the wavelength.','水平振荡增强，轴向速度减小，共振波长增大。'),l('On axis at 2.7 GeV','2.7 GeV 轴上辐射'),a.curve(f,blue)+a.curve(()=>13.5,teal),a.cursor(x,f(x),orange));
 }
 if(i===49||i===51){
  const a=chart([82,87,92,97,102], [0,.25,.5,.75,1],l('Photon energy / eV','光子能量 / eV'),rel),n=s.N,f=x=>{const d=x/SLS.photon-1;return Math.abs(d)<1e-9?1:(Math.sin(Math.PI*n*d)/(n*Math.sin(Math.PI*d)))**2;},x=i===49?SLS.photon:82+20*u;
  return make(a,l('Wave trains from one electron','单电子辐射的波列'),l('More periods narrow the central peak. The calculation includes only the ideal interference factor.','周期数增加使中央峰变窄。计算仅包含理想干涉因子。'),'N = '+n,fixed('22',()=>a.curve(x=>grating(x/SLS.photon-1),grey,3.8,335)),a.curve(f,blue,2.4,335)+a.cursor(x,f(x),orange));
 }
 if(i===50){
  const a=chart([-.3,-.15,0,.15,.3],[13,14,15,16,17],'θ / mrad','λ₁ / nm'),x=1000*s.theta,f=x=>1e9*lambda(K,x*.001);
  return make(a,l('Angular redshift','离轴红移'),l('Both sides of the axis have a longer resonant wavelength.','轴线两侧的共振波长均比轴上更长。'),l('Single electron','单电子模型'),a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 const a=chart([0,1,2,3,4,5,6], [0,25,50,75,100,125],l('From U70 centre / m','距 U70 中心 / m'),off),f=x=>{
  const p=ring.at(source+x),o=ring.frame(source);
  return ((p[0]-o.p[0])*o.n[0]+(p[2]-o.p[2])*o.n[2])*1e3;
 };
 return make(a,l('A straight photon path','光子沿直线传播'),l('The electron orbit in blue curves inward. The orange light remains on the source tangent.','蓝色电子轨道向内弯曲，橙色光束沿源点切线前进。'),l('Transverse scale in mm','横向以毫米计'),a.curve(f,blue)+a.curve(()=>0,orange),a.cursor(s.X,0,orange)+point(a,s.X,f(s.X),blue));
}
