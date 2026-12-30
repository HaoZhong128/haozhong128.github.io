import {chart,teal,orange,violet,blue,navy,grey,hot,label,dot,line} from './facility-chart.js';
import {BN as G,STO as F,endPort,dynamics,bins} from './swiss-end.js';
const out=(title,description,note,svg)=>({title,description,note,svg});
const seg=(a,x,y,r,q,c,w=2,d='none')=>line([[a.X(x),a.Y(y)],[a.X(r),a.Y(q)]],c,w,d);
const series=(a,data,x,y,c,w=2.3)=>line(data.map(m=>[a.X(x(m)),a.Y(y(m))]),c,w);
export function endPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,data,row,fit,time}=s;
 const sim=l('Synthetic SrTiO₃ data','钛酸锶合成数据'),mm=l('Position / m','位置 / m'),ps=l('Delay / ps','延迟 / ps'),fs=l('Time / fs','时间 / fs');
 if(i<7){
  const a=chart([0,30,60,90,120,150],[0,10,20,30,40,50],mm,l('Height / mm','高度 / mm'));
  let svg=a.svg+line([0,98,G.c2.x,G.kv.x,G.kh.x,G.C].map(q=>[a.X(q),a.Y(endPort(q)[1]*1000)]),teal,2.1);
  svg+=line([[a.X(73),a.Y(0)],[a.X(G.O1),a.Y(0)],[a.X(G.O2),a.Y(20)],[a.X(109),a.Y(20)]],orange,1.8,'4 3');
  svg+=label(a.X(95),90,'OM',orange)+label(a.X(113),110,'DCM',teal)+label(a.X(132),58,'KB');
  svg+=a.cursor(s.s,i===5?20*Math.max(0,Math.min(1,(s.s-G.O1)/(G.O2-G.O1))):1000*endPort(s.s)[1],blue);
  return out(l('The Bernina centerline','Bernina 中央光路'),l('Two alternative paths match the 20 mm vertical offset.','两条可选路径都实现 20 mm 的垂直偏移。'),l('Longitudinal positions approximate','纵向坐标为近似值'),svg);
 }
 if(i<10){
  const a=chart([-12,-8,-4,0,4,8,12],[0,.5,1],l('Offset from 9 keV / eV','相对 9 keV 的偏差 / eV'),l('Normalized spectrum','归一化光谱'));
  const fn=(x,b)=>Math.exp(-4*Math.log(2)*x*x/(b*b));
  return out(l('Select a 1 eV band','截取约 1 eV 带宽'),l('The crystal pair passes a narrow slice of the incoming spectrum.','一对晶体只放行入射谱中的狭窄部分。'),l('Gaussian profiles · independently normalized','高斯谱形，分别归一化'),a.svg+a.curve(x=>fn(x,13),violet)+a.curve(x=>fn(x,1),teal)+label(182,52,'SASE',violet)+label(410,45,'Si(111)',teal));
 }
 if(i===13){
  const a=chart([0,40,80,120,160],[.5,.6,.7,.8,.9,1.02],l('Optical spectrum / pixel','光谱像素'),l('Transmission ratio','透过率'));
  const p=row.timing;
  const curve=line(p.ratio.map((v,k)=>[a.X(k),a.Y(v)]),blue,2.55);
  return out(l('Time encoded in a spectral edge','光谱边缘标记到达时刻'),l('Different colours reach the foil at different times. The X-rays reduce transmission for later colours. Interpolate the half-height edge against pixel 80.','啁啾脉冲的各个颜色先后抵达薄膜。X 射线让后来颜色的透过率降低，插值求出半高边缘与基准像素 80 相差多少。'),l('Illustrative calibration · 2 fs per pixel','示例标定，每像素 2 fs'),a.svg+curve+seg(a,80,.5,80,1.02,grey,1.7,'4 4')+seg(a,0,p.half,160,p.half,teal,1.7,'4 4')+a.cursor(p.x,p.half,orange));
 }
 if(i<=14){
  const a=chart([-4,-3,-2,-1,0],[0,10,20,30],l('Relative to straight focus / m','相对直通焦点 / m'),l('Relative offset / mm','相对偏移 / mm'));
  let svg=a.svg+a.curve(x=>1000*(endPort(x+G.C0)[1]-.02),teal)+a.curve(x=>1000*endPort(x+G.C0)[2],blue);
  for(const x of [G.kv.x,G.kh.x,G.pick,G.atten])svg+=seg(a,x-G.C0,0,x-G.C0,30,grey,1.5,'3 5');
  svg+=label(280,23,l('Vertical','垂直'),teal)+label(448,23,l('Horizontal','水平'),blue);
  return out(l('Two focusing planes','两个聚焦面'),l('The second bend adds horizontal displacement to the vertical rise.','第二次偏转在垂直抬升的基础上加入水平偏移。'),l('Standard 4 mrad KB setting','标准 KB 掠角 4 mrad'),svg);
 }
 if(i<=18||i===23||i===24){
  const a=chart([-600,-400,-200,0,200,400,600,800],[0,.5,1],fs,l('Relative intensity','相对强度'));
  const dt=i>=23?1000*time:170,gauss=(x,b)=>Math.exp(-4*Math.log(2)*x*x/(b*b));
  let svg=a.svg+a.curve(x=>gauss(x,150),hot,2.8,270)+a.curve(x=>gauss(x-dt,50),blue,2.8,270);
  svg+=label(318,22,'IR · 150 fs',hot)+label(519,22,'X · 50 fs',blue);
  if(i===24) return out(l('One pair, one fixed delay','固定延迟的一对脉冲'),l('The yellow line marks the common clock. The pump crosses the crystal at zero. The short probe arrives later and creates a diffuse flash.','黄色线是共同的时间游标。零时刻泵浦到达晶体，短探针稍后通过，产生漫散射。'),l('Pulse lengths and separation enlarged together','脉冲长度和间隔同步放大'),svg+seg(a,s.shot.fs,0,s.shot.fs,1,orange)+dot(a.X(s.shot.fs),a.Y(s.shot.xray),blue,5)+dot(a.X(s.shot.fs),a.Y(s.shot.ir),hot,5));
  return out(l('Pump and probe timing','泵浦与探测的相对时间'),l('Move the blue pulse across the fixed infrared envelope.','蓝色探测脉冲相对中红外包络移动。'),l('Gaussian pulses · separate normalization','高斯脉冲，分别归一化'),svg);
 }
 if(i<=22||i===37){
  const fast=i<21,a=chart(fast?[-120,-60,0,60,120,180]:[0,1,2,3,4,5],[-1,-.5,0,.5,1],fast?fs:ps,l('Displacement / a.u.','位移 / 任意单位'));
  const u=x=>fast?Math.cos(.017*2*Math.PI*x)*Math.exp(-.5*(x/92)**2):Math.cos(Math.PI*dynamics.freq*x);
  let svg=a.svg+a.curve(u,violet)+a.curve(x=>fast?-.77*u(x):i===21?-u(x):u(x)**2,fast?hot:teal);
  svg+=label(337,22,fast?'Ti':'u',violet)+label(482,22,fast?'O':i===21?'−u':'u²',fast?hot:teal);
  return out(fast?l('Optically driven stretch','光驱动的伸缩模'):l('Alternating displacement and its square','交替位移及其平方'),fast?l('Titanium and oxygen move relative to each other.','钛和氧发生相对运动。'):l('Squaring removes the sign and doubles the oscillation frequency.','平方去掉正负号，振荡频率变成两倍。'),l('Illustrative mode coordinate','单模坐标示意'),svg);
 }
 if(i<28){
  const p=[314,170],q=[277,48];
  const svg=line([[43,170],p],blue,3)+line([p,q],teal,3)+line([[226,55],[327,24]],navy,8)+line([p,[440,170],q],violet,1.7,'5 4')+dot(...p,orange,6)+label(124,152,'9 keV',blue)+label(220,100,'100 mm',teal)+label(544,58,'|k′| = |k|')+label(555,98,'2θ ≈ 106.93°',teal)+label(525,139,'R (3.5, 2.5, 1.5)',navy)+label(532,194,l('Grazing exit · 1.5°','掠出角 · 1.5°'),orange);
  return out(l('Wavevector geometry','波矢几何'),l('The scattering angle and angle above the sample are different quantities.','散射角和相对样品表面的掠出角是两个不同的量。'),l('Vertical projection · wafer tilted out of plane','垂直投影，晶片还存在面外倾斜'),svg);
 }
 if(i<=32){
  const frame=i===28||i===32&&t<.5?row.off:row.on;
  const X=x=>154+7050*x,Y=y=>188-7050*y,groups=['','','','','','',''],colors=[navy,'#20597b','#238fad','#00beac','#80d28a','#ffc04e','#e85235'];
  bins.forEach((b,j)=>{
   const k=Math.floor(6.99*Math.sqrt(Math.min(1,Math.max(0,(frame.pixels[j]-(i===31?t*frame.bg:0))/600))));
   groups[k]+='M'+X(b.x).toFixed(1)+' '+Y(b.y).toFixed(1)+'h3.5v3.5h-3.5Z';
  });
  let svg=groups.map((g,j)=>'<path fill="'+colors[j]+'" d="'+g+'"/>').join('');
  svg+=line([[X(F.horizon),32],[X(F.horizon),221]],'#fff',1.3,'3 3');
  svg+=label(235,Y(0),'R',teal)+label(235,Y(F.my),'M',violet);
  svg+=label(455,48,l('Monitor','监测值')+' · '+frame.I0.toFixed(3),blue)+label(454,91,l('Background','本底')+' · '+frame.bg.toFixed(1));
  svg+=label(433,134,'R / I₀  ≈ '+Math.round(frame.r),teal)+label(433,172,'M / I₀  ≈ '+Math.round(frame.m),violet);
  return out(l('Two diffuse regions','两个漫散射区域'),l('The compact R feature and broader M feature use separate integration regions.','较集中的 R 点和展宽的 M 点分别积分。'),l('Synthetic detector bins · square-root scale','合成探测单元，平方根色标'),svg);
 }
 if(i===33){
  const a=chart([-.25,0,.25,.5,.75,1,1.25,1.5,1.65],[.76,.86,.96,1.06,1.16],ps,l('R · pump on / off','R · 开泵 / 关泵'));
  const group=data.rows.slice(8,26);
  let svg=a.svg;
  for(const b of group){
   svg+=seg(a,b.delay,b.R,b.t,b.R,grey,1.9)+dot(a.X(b.delay),a.Y(b.R),orange,3.6);
   if(b.j<=row.j)svg+=dot(a.X(b.t),a.Y(b.R),teal,4);
  }
  return out(l('Recover the sampling times','还原各发的取样时刻'),l('Orange marks commanded delays. Apply the spectrum-derived shift to place each value at its measured time in teal. Its intensity stays unchanged.','橙色表示设定延迟。由光谱边缘求出各发的偏差，把强度不变的点平移到青色的实测时刻。'),l('Synthetic timing records','合成到达时间记录'),svg+a.cursor(row.t,row.R,teal));
 }
 if(i===36){
  const a=chart([.4,.5,.6,.7,.8,.9,1,1.1],[0,.01,.02,.03,.04],'f / THz','RMS');
  return out(l('Scan the variance frequency','扫描方差振荡频率'),l('The best frequency gives the lowest RMS residual.','均方根残差最小的频率为最佳值。'),sim,a.svg+series(a,data.curve,q=>q.f,q=>q.err,teal)+a.cursor(fit.f,fit.err,hot));
 }
 const a=chart([-1,0,1,2,3,4,5,6,7,8,9],[.75,.85,.95,1.05,1.15],ps,l('Pump on / off','开泵 / 关泵'));
 const rows=i===34?data.rows.slice(0,row.j+1):data.rows;
 let svg=a.svg+series(a,rows,q=>q.t,q=>q.R,teal)+series(a,rows,q=>q.t,q=>q.M,violet,1.7);
 svg+=label(344,23,'R',teal)+label(420,23,'M',violet);
 if(i===38)svg+=a.curve(data.best.pred,orange,1.64)+label(545,23,l('Fit','拟合'),orange);
 return out(l('Relative diffuse scattering','相对漫散射强度'),l('Only the R signal has a strong transient followed by a long-lived reduction.','R 信号出现明显的瞬态变化和持续下降。'),sim,svg);
}
