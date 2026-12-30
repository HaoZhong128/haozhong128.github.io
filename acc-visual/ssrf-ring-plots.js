import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SSRF,ssrfRing as ring,optics,track,budget,ssrfStraights,ssrfRF,fill,pulsePower,spectrum,photon,bump,critical,compton,scw,wiggle} from './ssrf-ring-orbit.js';
import {TAU,clamp,lerp} from './ssrf-time.js';
const {C,T,first,rf,phi,source,voltage,high}=SSRF;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function ssrfPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const z=l('Ring station / m','环里程 / m'),off=l('Inward offset / mm','向内位移 / mm'),t=l('Time / µs','时间 / µs'),rel=l('Relative signal','相对信号'),a0=l('RF phase / °','射频相位 / °');
 if(i<=4){
  const a=chart([-7,-5,-3,-1,1,3,5],[-5,0,5,10,15,20,25,30],z,off),x=i===4?12*u-7:loc;
  return make(a,l('Four kicks inside ID01','ID01 直线节的四次偏转'),l('Blue is the local bump and orange tracks the incoming bunch. Each bar marks a kicker centre.','蓝色为局部凸轨，橙色是注入束。竖线标出四块踢铁的中心。'),l('Inward positive','向环内为正'),fixed('kick',()=>a.curve(bump,blue)+path(a,201,t=>[5*t,track(5*t).x],orange)+[-6,-2.8,.6,3.8].map(x=>vline(a,x,-2,27,teal)).join('')),a.cursor(x,bump(x),blue)+(x>=0?point(a,x,track(x).x,orange):''));
 }
 if(i===6){
  const a=chart([-20,-10,0,10,20],[0,.25,.5,.75,1],off,l('Relative field','相对场强')),f=x=>(x/20)**2,x=6*Math.sin(TAU*u);
  return make(a,l('Sextupole field','六极铁的磁场'),l('Move across the median plane. The field rises quadratically on either side of the axis.','沿水平中面移动，轴两侧的场强都随离轴距离的平方增大。'),l('Normal sextupole','正六极磁铁'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i===9||i===10||i===12){
  const a=chart([6,9,12,15,18],[-18,-12,-6,0],z,l('Heading / °','方向角 / °')),f=x=>ring.frame(x).theta*360/TAU;
  return make(a,l('Two 9° arcs','两段九度圆弧'),l('Only the dipoles tilt the reference direction. Between them the heading stays fixed.','参考方向只在弯铁中改变，两块弯铁之间的切线方向恒定。'),l('One DBA','一个双弯铁单元'),a.curve(f,blue),a.cursor(loc,f(loc)));
 }
 if(i===18){
  const a=chart([20,60,100,140,180],[0,5,10,15,20,25],l('Collision angle / °','碰撞角 / °'),l('Photon energy / MeV','光子能量 / MeV'));
  const {angle,energy}=s.gamma;
  const series=(c,x)=>path(a,151,t=>[20+140*t,compton(20+140*t,x)],c)+point(a,180,compton(180,x),c,3.6);
  return make(a,l('Two ways to tune the γ rays','调节 γ 射线能量的两种因素'),
   l('Orange is forward emission. Purple is 1/γ off axis. The rotating optics span 20°–160°. A separate beam enters head-on at 180°.','橙色表示沿电子前进方向出光，紫色表示偏离 1/γ。转动光学支架可选 20°–160°，180° 另用迎头光路。'),
   '10.64 µm · 3.5 GeV',fixed('slegs',()=>series(orange,0)+series(violet,1/SSRF.gamma)),a.cursor(angle,energy,orange)+point(a,angle,compton(angle,1/SSRF.gamma),violet));
 }
 if(i===19||i===42){
  const a=chart([-70,-35,0,35,70],[-140,-105,-70,-35,0],'X / m','Z / m');
  return make(a,l('A ring and two super-bend cells','全环与两个超弯铁单元'),l('The dots mark C03 and C13. Their shorter dipoles turn through the same angles as the conventional magnets.','两点标出第 3、13 单元。超弯铁更短，偏转角与常规弯铁相同。'),l('Top view · Z down in the model','俯视 · 模型中 Z 向下'),fixed('ring',()=>path(a,644,t=>{const p=ring.at(C*t);return [p[0],p[2]]})+[source,source+C/2].map(x=>{const p=ring.at(x);return point(a,p[0],p[2],violet)}).join('')),point(a,s.point[0],s.point[2],orange));
 }
 if(i===20||i===21){
  const a=chart([-2,-1,0,1,2,3],[0,.25,.5,.75,1],t,l('Kicker drive','踢铁相对电流')),x=s.t/1000,f=x=>pulsePower(x*1000);
  return make(a,l('A 3.8 µs half-sine','跨越数圈的半正弦脉冲'),l('The first return catches the falling drive. After two turns the pulse is over.','首次返回时踢铁电流正在下降。两圈后脉冲已结束。'),'3.8 µs · 1.441 µs',a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i===22){
  const a=chart([0,6,12,18,24,30],[-10,-5,0,5,10],l('Elapsed time / ms','经过时间 / ms'),off),f=x=>10*Math.exp(-x/5.98),x=30*u;
  return make(a,l('Damping of coherent motion','相干振荡的阻尼'),l('The envelope falls by a factor of e in about six milliseconds. Individual turns are compressed.','约六毫秒后振荡包络降到原来的 1/e。逐圈运动已压缩。'),l('Scaled time','时间经压缩'),a.curve(f,teal)+a.curve(x=>-f(x),teal),a.cursor(x,s.x,orange));
 }
 if(i>=23&&i<=25){
  const a=chart([0,120,240,360,480,600,720],[0,1,2,3,4,5],l('RF bucket','射频桶编号'),l('√(current / mA)','√(流强 / mA)')),x=Math.min(719,Math.floor(u*720)),f=x=>x===0?Math.sqrt(20):x>=110&&x<610?Math.sqrt(.4):0;
  return make(a,l('An isolated bunch and a train','单独一团与一串束团'),l('The gap is split around bucket zero. A square-root scale keeps the 500 smaller bunches visible.','空隙置于 0 号桶两侧。纵轴开平方，便于看清 500 个小束团。'),l('Example fill','示例填充方式'),fixed('buckets',()=>fill.map(j=>vline(a,j,0,f(j),j?blue:orange,j?1:4)).join('')),a.cursor(x,f(x)));
 }
 if(i>=26&&i<=31){
  const a=chart([0,45,90,135,180],[-.3,0,.3,.6,.9,1.2,1.5,1.8],a0,l('Gain / MeV','增益 / MeV')),r=i===29?s.r:Math.PI*u,f=x=>1.5*Math.sin(x*TAU/360);
  return make(a,l('A single 500 MHz cavity','单只 500 MHz 腔'),l('The orange point samples the voltage required from each of three equal cavities. Arrival time changes that voltage.','橙点表示三腔均分损失所需的电压。到达相位改变实际采到的电压。'),l('4.5 MV total example','总峰值电压示例 4.5 MV'),a.curve(f,blue)+point(a,phi*360/TAU,1.7/3,orange),a.cursor(r*360/TAU,1.5*Math.sin(r)));
 }
 if(i>=32&&i<=34){
  const a=chart([-60,-30,0,30,60],[-4,-2,0,2,4],l('Local phase / °','局部相位 / °'),l('Voltage offset / MV','相对电压 / MV')),x=u*120-60,b=x=>-4.16*Math.sin(x*TAU/360),f=x=>b(x)+1.32*Math.sin(x*TAU/120);
  return make(a,l('The third harmonic flattens the slope','三次谐波使斜率变小'),l('Orange adds a beam-driven third harmonic to the main restoring voltage in blue. The packet can spread further in time.','蓝色为基频恢复电压，橙色叠加束流激励的三次谐波。纵向约束减弱，束团可沿时间方向展宽。'),l('Symmetric illustration','对称示意曲线'),a.curve(b,blue)+a.curve(f,orange),a.cursor(x,f(x)));
 }
 if(i===35){
  const a=chart([0,108,216,324,432],[-.5,0,.5,1,1.5],z,l('Energy change / MeV','能量变化 / MeV')),f=x=>budget(x).balance*.001;
  return make(a,l('Where the energy returns','一圈中的能量回补'),l('The steps at the three cavities balance a turn of radiation. The step down at ID12 includes the superconducting wiggler.','三腔的上跳台阶补回一圈辐射能。第 12 直线节的下降台阶计入了超导扭摆器的辐射。'),l('1.70 MeV per turn','每圈 1.70 MeV'),fixed('budget',()=>a.curve(f,blue,2.3,976)+point(a,scw.s+.54,f(scw.s+.54),violet,3.6)),a.cursor(C*u,f(C*u)));
 }
 if(i===37){
  const a=chart([-72,-48,-24,0,24,48,72],[-30,-15,0,15,30],l('From centre / mm','距磁中心 / mm'),l('Offset / µm','水平位移 / µm'));
  const z=x=>1e6*wiggle(x*.001).z,x=clamp(s.wiggle.x*1000,-72,72),m=1000*wiggle(x*.001).slope;
  const segment=(a,b)=>line([[a.X(x),a.Y(z(x))],[a.X(x+b),a.Y(z(x)+b*m)]],orange,2.1);
  return make(a,l('A tangent at every emission point','辐射沿发射点的切线飞出'),
   l('The graph shows three central periods at true scale. The 3D view enlarges the transverse displacement and the tangent angles.','曲线给出中央三个周期的实际位移。三维示意放大了横向位移和切线角。'),
   'K ≈ 18.8 · Ec ≈ 34.2 keV',fixed('scw',()=>a.curve(z,blue,2.3,270)),a.cursor(x,z(x),blue)+(s.wiggle.x<-.072?'':segment(a,Math.min(72-x,7))));
 }
 if(i===38){
  const a=chart([-3,-2,-1,0,1,2,3],[-.24,-.12,0,.12,.24],l('Relative momentum / ‰','动量偏差 / ‰'),l('Displacement / mm','径向偏差 / mm')),f=x=>x*.068,x=-2.3*u;
  return make(a,l('Momentum selects the orbit','动量偏差改变轨道'),l('A local dispersion bump makes off-energy electrons move sideways. Its amplitude here is illustrative.','局部色散凸起让偏能电子横向移动。此处色散值取示意量级。'),l('x = ηδ example','示例 x = ηδ'),a.curve(f,blue)+a.curve(()=>0,grey),a.cursor(x,f(x)));
 }
 if(i<43){
  const start=i<14?0:i<16?13:i<=17?32:i===36?203:i===37?226:i===39?257:311;
  const a=chart([0,6,12,18,24].map(x=>x+start),[0,5,10,15,20,25,30],z,l('Beta / m','β 函数 / m')),x=clamp(loc,start,start+24);
  return make(a,l('Two transverse envelopes','两个方向的包络'),l('Blue indicates horizontal beta, purple vertical beta. At fixed emittance a smaller beta gives a smaller betatron size.','蓝色为水平 β，紫色为垂直 β。发射度固定时，β 越小，横向振荡对束斑的贡献越小。'),l('Interpolated optics','插值光学函数'),fixed('beta'+start,()=>a.curve(x=>optics(x).bx,blue)+a.curve(x=>optics(x).by,violet)),a.cursor(x,optics(x).bx)+point(a,x,optics(x).by,violet));
 }
 if(i<47||i>=51){
  const a=chart([-.5,0,.5,1,1.5,2],[-120,-90,-60,-30,0],l('From source / m','距光源点 / m'),l('Offset / mm','横向偏差 / mm')),p=ring.frame(source),f=x=>{const b=ring.at(source+x);return 1000*((b[0]-p.p[0])*p.n[0]+(b[2]-p.p[2])*p.n[2]);},x=clamp(s.X,-.5,2);
  return make(a,l('Circular path and tangent','圆弧与切线'),l('The electron follows the arc in blue. Light follows the orange tangent and keeps separating in the drift.','电子沿蓝色弧线偏转。光沿橙色切线飞出，在漂移段仍与电子分开。'),l('Reference tangent','参考切线'),a.curve(f,blue)+path(a,2,t=>[t*2,0],orange),a.cursor(x,f(x))+(x>=0?point(a,x,0,orange):''));
 }
 if(i===48||i===49){
  const a=chart([-.6,-.3,0,.3,.6],[0,.25,.5,.75,1],l('Angle / mrad','角度 / mrad'),rel),f=x=>(1+(x*.001*SSRF.gamma)**2)**-2,x=1.2*u-.6;
  return make(a,l('The forward cone','沿瞬时切线的窄锥'),l('The angular scale is 1/γ. Successive narrow cones sweep across a broader horizontal fan.','特征角宽量级为 1/γ。连续的窄锥扫过一片较宽的水平扇面。'),l('Illustrative angular profile','示意角分布'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 const a=chart([0,10,20,30,40,50,60],[0,.25,.5,.75,1],l('Photon energy / keV','光子能量 / keV'),rel),x=i===50?7+23*u:60*u,f=x=>spectrum(x,high);
 return make(a,l('A harder bending spectrum','向高能延伸的弯铁谱'),l('Orange uses 2.29 T and blue 1.27 T. The two normalized spectral shapes show different high-energy tails.','橙线对应 2.29 T，蓝线对应 1.27 T。比较两条归一化谱形的高能尾部。'),l('Synchrotron function approximation','同步辐射函数近似'),a.curve(x=>spectrum(x,1.27),blue)+a.curve(f,orange)+[7,30].map(y=>vline(a,y,0,.975,teal)).join(''),a.cursor(x,f(x)));
}
