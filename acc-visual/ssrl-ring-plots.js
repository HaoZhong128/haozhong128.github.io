import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SSRL,ssrlRing as ring,optics,track,budget,ssrlStraights,ssrlRF,fill,pulsePower,oscillation,photon,bump,critical} from './ssrl-ring-orbit.js';
import {TAU,clamp,lerp} from './ssrl-time.js';
const {C,T,first,rf,phi,source,voltage,peak,period,side}=SSRL;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function ssrlPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const z=l('Ring station / m','环里程 / m'),off=l('Inward offset / mm','向内位移 / mm'),t=l('Time / ns','时间 / ns'),rel=l('Relative signal','相对信号'),a0=l('RF phase / °','射频相位 / °');
 if(i===0||i===12||i===13){
  const a=chart([-14,-10,-6,-2,2,6,10,14],[-20,-10,0,10,20,30],z,off),x=i===13?28*u-14:loc;
  return make(a,l('Three kickers across two cells','跨越两个单元的三块踢铁'),l('The blue bump changes sign between kicks. Orange follows the injected electrons from the septum exit.','两次偏转之间，蓝色凸轨的偏移会改变符号。橙色轨迹从隔板出口开始，表示注入电子。'),l('Thin-kick transport','薄踢近似输运'),fixed('kick',()=>a.curve(bump,blue)+path(a,221,t=>[14*t,track(14*t).x],orange)+[-12.81,-1.66,10.33].map(x=>vline(a,x,-18,27,teal)).join('')),a.cursor(x,bump(x),blue)+(x>=0?point(a,x,track(x).x,orange):''));
 }
 if(i===2||i===6||i===7||i===8){
  const a=chart([-20,-10,0,10,20],[-1,-.5,0,.5,1],off,l('Scaled field term','归一化场分量')),f=x=>i===7?-((x/20)**2):i===8?(x/20)**2:i===6?x/20:.48,x=40*u-20;
  return make(a,l('Field across the aperture','磁场的横向分布'),l('Compare a uniform steering term with the linear gradient and the curved sextupole field. The scale shows shape only.','比较均匀的校正分量、线性梯度和弯曲的六极场。归一化坐标用于比较形状。'),l('Midplane example','水平中面示例'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i===4||i===5||i===10||i===16){
  const z0=i===16?57:0,a=chart([0,3,6,9,12].map(v=>v+z0),[0,6,12,18,24],z,l('Turn angle / °','偏转角 / °')),f=x=>(ring.frame(x).theta-ring.frame(z0).theta)*360/TAU,x=clamp(loc,z0,z0+12);
  return make(a,l('Combined-function dipoles','兼具聚焦作用的弯铁'),l('The orbit turns more sharply inside the longer standard dipoles. The shorter matching magnets give three quarters of their angle.','标准单元的长弯铁使轨道转向。匹配单元中较短的弯铁提供前者四分之三的偏转角。'),l('Clockwise positive','顺时针为正'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i===24||i===32){
  const a=chart([0,50,100,150,200,235],[-1,-.75,-.5,-.25,0,.25],z,l('Energy change / MeV','能量变化 / MeV')),f=x=>budget(Math.min(C-.0001,x)).balance*.001;
  return make(a,l('Bending losses around SPEAR3','SPEAR3 全环弯铁损失'),l('Four positive steps in the west straight compensate the dipole losses. Opening or closing wigglers changes the real total.','西侧直线节的四次补能抵消弯铁辐射损失。实际损失还随扭摆器间隙变化。'),l('Dipoles only','只计弯铁贡献'),fixed('budget',()=>a.curve(f,blue,2.3,940)),a.cursor(C*u,f(C*u)));
 }
 if(i>=25&&i<=31){
  const a=chart([0,45,90,135,180],[0,.2,.4,.6,.8,1],a0,l('Gain / MeV','增益 / MeV')),r=i===28?s.r:Math.PI*u,f=x=>0.8*Math.sin(x*TAU/360);
  return make(a,l('A single 476 MHz cavity','单只 476 MHz 腔'),l('The orange point samples the voltage required from each of four equal cavities. Arrival time changes that voltage.','橙点表示四腔均分损失所需的电压。到达相位改变实际采到的电压。'),l('3.2 MV total example','总峰值电压示例 3.2 MV'),a.curve(f,blue)+point(a,phi*360/TAU,SSRL.loss*.00025,orange),a.cursor(r*360/TAU,0.8*Math.sin(r)));
 }
 if(i===33){
  const a=chart([-400,-200,0,200,400,600,800],[0,.25,.5,.75,1],t,l('Kicker drive','踢铁相对电流')),x=T*u;
  return make(a,l('An impulse shorter than a turn','短于一圈的脉冲'),l('The half-sine is over before the same bunch returns. The green cursor tracks elapsed time.','同一束团再次到达前，半正弦脉冲已经结束。绿色标记表示经过的时间。'),'750 ns · 781 ns',a.curve(pulsePower,blue),a.cursor(x,pulsePower(x)));
 }
 if(i===34||i===35){
  const a=chart([0,60,120,180,240,300,360],[-12,-6,0,6,12],l('Phase advance / °','相位推进 / °'),off),f=x=>7*Math.cos(TAU*x/360)-4.76*Math.sin(TAU*x/360),x=(i===34?1+u:2+6*u)*36;
  return make(a,l('Horizontal phase advance','水平相位推进'),l('Each passage samples about one tenth of an oscillation further along. The orange point shows the damped displacement.','每圈重新采样时，相位多走约十分之一个周期。橙点表示实际示意位移，包含阻尼。'),l('Fixed observation point','固定观测位置'),a.curve(f,blue),a.cursor(x,f(x))+point(a,x,s.x,orange));
 }
 if(i===38){
  const a=chart([-80,-60,-40,-20,0,20,40,60,80],[0,5,10,15,20],l('Relative arrival / ns','相对到达时间 / ns'),l('Bunch current / mA','单束流强 / mA'));
  const {dt,neighbour,current}=s.meter;
  const bars=fixed('camshaft',()=>fill.map(j=>{
   const x=(j>186?j-372:j)*T/372;
   return Math.abs(x)>80?'':vline(a,x,0,j?480/276:20,j?blue:orange,j?2.2:4.6);
  }).join(''));
  return make(a,l('A quiet window on each side','孤立束团两侧的时间窗'),l('The green brackets mark one fixed location. At time zero the orange bunch passes between them. The nearest trains arrive 60.9 ns before and after it.','青绿色标记固定在环上的同一点。橙色束团经过标记时记为零，前后相邻列车分别相隔 60.9 纳秒。'),l('One turn, slowed near zero','过零时减速显示'),bars,Math.abs(dt)<=80?a.cursor(dt,current):'');
 }
 if(i>=36&&i<=37){
  const a=chart([0,62,124,186,248,310,372],[0,1,2,3,4,5],l('RF bucket','射频桶编号'),l('√(current / mA)','√(流强 / mA)')),x=s.meter.bucket,f=x=>x===0?Math.sqrt(20):fill.includes(x)?Math.sqrt(480/276):0;
  return make(a,l('Four trains and the camshaft','四串束团与孤立束团'),l('Four groups of 69 bunches share the ring with a single 20 mA bunch. Its nearest train starts 29 buckets away.','四组各 69 团的列车与一个 20 mA 孤立束团共用储存环。最近列车与它相隔 29 个射频桶。'),l('Gap positions illustrated','具体桶号为示例'),fixed('buckets',()=>fill.map(j=>vline(a,j,0,f(j),j?blue:orange,j?1:4)).join('')),a.cursor(x,f(x)));
 }
 if(i<39){
  const start=i<14?0:i===14?10:i===15?34:i<=21?62:i===22?103:127;
  const a=chart([0,6,12,18,24].map(x=>x+start),[0,10,20,30,40],z,l('Beta / m','β 函数 / m')),x=clamp(loc,start,start+24);
  return make(a,l('Beta functions in the lattice','磁格中的 β 函数'),l('Blue follows the horizontal beta and violet the vertical beta. The matching cells reshape both curves near the chicane.','蓝线为水平 β，紫线为垂直 β。靠近偏转区时，匹配单元重新调整两个方向的包络。'),l('Linear optics fit','线性光学拟合'),fixed('beta'+start,()=>a.curve(x=>optics(x).bx,blue)+a.curve(x=>optics(x).by,violet)),a.cursor(x,optics(x).bx)+point(a,x,optics(x).by,violet));
 }
 if(i<44){
  const a=chart([-1150,-1092.5,-1035,-977.5,-920],[0,.2,.4,.6],l('Local position / mm','局部位置 / mm'),l('Displacement / mm','横向位移 / mm')),x=clamp(s.X*1000,-1150,-920),f=x=>oscillation(x/1000).z*1000;
  return make(a,l('The first magnetic period','第一个磁周期'),l('Two opposite half-periods close a lateral excursion. This curve shows millimetres before visual magnification.','相邻半周期的磁场相反，横向位移经过一个周期回到起点。曲线保留放大前的毫米尺寸。'),l('Sinusoidal field','正弦磁场模型'),a.curve(f,blue),a.cursor(x,f(x))+(i===39?point(a,-1150+230*u,f(-1150+230*u),orange):''));
 }
 if(i===46||i===49){
  const a=chart([0,5,10,15,20,25],[0,5,10,15],l('Photon energy / keV','光子能量 / keV'),l('Critical energy / keV','临界能量 / keV')),x=8.84+.88*u,y=critical(2),v=critical(SSRL.field);
  return make(a,l('Placing the copper edge','铜吸收边的位置'),l('Compare the 2 T peak and the standard ring dipole. Critical energy describes the continuum and does not limit its upper tail.','比较 2 T 峰值磁场和储存环标准弯铁。临界能量描述谱形，连续谱仍可延伸到更高能量。'),'Cu · 8.84–9.72 keV',a.curve(()=>v,blue)+a.curve(()=>y,orange)+vline(a,8.979,0,14,violet),a.cursor(x,y)+point(a,x,v,blue));
 }
 if(i<=48){
  const a=chart([-1.2,-.9,-.6,-.3,0,.3],[-8,-4,0,4,8],l('Local position / m','局部位置 / m'),l('Slope / mrad','方向角 / mrad')),x=s.X,f=x=>oscillation(x).slope*1000;
  return make(a,l('Directions from many poles','不同磁极的出射方向'),l('At every crossing of the orange line, radiation leaves toward the same off-axis station. This plot uses a sinusoidal magnetic field.','曲线与橙线每相交一次，就有一处辐射朝同一侧站方向发出。曲线采用正弦磁场模型。'),l('Example side ray','侧向示例光线'),a.curve(f,blue,2.4,460)+a.curve(()=>-4,orange),a.cursor(x,f(x)));
 }
 const a=chart([0,1,2,3,4],[-20,-10,0,10,20],l('From wiggler centre / m','距扭摆器中心 / m'),l('Ray offset / mm','光线横向位移 / mm')),x=clamp(s.X,0,4);
 return make(a,l('Three ports in the same fan','一个扇面内的三个光口'),l('Two illustrative side rays separate from the central one. A narrow angular slice supplies 4-1.','两条示例侧线逐渐偏离中心光线。4-1 只接收其中一小段角宽。'),l('Angle magnified in 3D','三维中部分角度放大'),a.curve(x=>x*4,violet)+a.curve(()=>0,blue)+a.curve(x=>-x*4,orange),a.cursor(x,-4*x));
}
