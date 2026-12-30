import {chart,line,dot,label,blue,teal,orange,hot,violet,navy,grey} from './facility-chart.js';
import {nanoPort,NANO,preRay,crossRay,ellipseHit} from './maxiv-nano-optics.js';
import {grid,positions,simulation,iterates,oneStep,displayIntensity,sinc} from './maxiv-nano-imaging.js';
import {tone,colorId} from './maxiv-nano-maps.js';
import {clamp,TAU,lerp} from './maxiv-time.js';
import {series,sides} from './facility-hardware.js';
const heatCache=new Map();
// Group equal colors into paths. The scale stays fixed over the acquisition.
function tile(arr,kind,x,y,w,n,span=n){
 const key=[kind,x,y,w,n,span].join(':');
 let cache=heatCache.get(key);if(!cache){cache=new WeakMap();heatCache.set(key,cache);}
 if(cache.has(arr))return cache.get(arr);
 const bands={};
 for(let j=0;j<span;j++)for(let i=0;i<span;i++){
  const off=(n-span)/2,q=arr[(off+span-j-1)*n+off+i];
  const u=kind==='intensity'?Math.expm1(Math.round(displayIntensity(q)*24)/24*Math.log1p(simulation().limit)):Math.round(q*36)/36;
  const c=colorId(tone(kind,u));bands[c]=(bands[c]||'')+'M'+i+' '+j+'h1v1h-1z';
 }
 const svg='<g transform="translate('+x+' '+y+') scale('+w/span+')" shape-rendering="crispEdges">'+Object.entries(bands).map(([c,d])=>'<path fill="'+c+'" d="'+d+'"/>').join('')+'</g>';
 cache.set(arr,svg);return svg;
}
const ring=(x,y,r,c=orange)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+c+'" stroke-width="2" fill="none"/>';
const cursor=(x,y,u=0,w=160)=>line([[x+w*u,y],[x+w*u,y+w]],orange,1.7);
function answer(title,description,note,base,marks){
 return {title,description,note,svg:'<g>'+base+'</g>'+marks};
}
const linear=(a,m,v)=>[a.X(m),a.Y(v)];
function rayPlot(s,l){
 const {i,u,f,x}=s;
 function out(a,title,description,note,extra){
  return answer(title,description,note,a.svg,extra);
 }
 if(i===1||i===2){
  const a=chart([0,.25,.5,.75,1],[-.25,0,.25,.5,.75],l('test cycle','测试周期'),l('relative current','相对电流'));
  const v=t=>.21*Math.sin(t*TAU);
  let lines='';
  for(const j of sides){
   const c=j<0?blue:teal;
   lines+=a.curve(t=>(1+j*v(t))*.5,c)+dot(a.X(f),a.Y((1+j*v(f))*.5),c);
  }
  return out(a,l('Blade currents and position','刃片电流与光束位置'),l('The sum stays constant while opposite blade currents move apart.','两片电流一增一减，电流和保持不变。'),l('Blue and green are opposite blades. Orange gives the difference over the sum. Synthetic motion.','蓝、绿为对置刃片，橙色为差和比。采用合成偏移。'),lines+a.curve(v,orange)+a.cursor(f,v(f),orange));
 }
 if(i<8){
  const a=chart([-80,-40,0,40,80],[0,.25,.5,.75,1],'µrad',l('angular profile','角分布'));
  const p=x=>Math.exp(-.5*(x/45)**2),limit=i===7?25:50;
  let marks=a.curve(p,grey,3.1);
  for(const j of sides)marks+=line([linear(a,j*limit,0),linear(a,j*limit,1)],teal,1.3,'4 4');
  marks+=line(series(123,t=>{const q=limit*(2*t-1);return linear(a,q,p(q));}),blue,3.4);
  const d=160*u-80;
  return out(a,l('Angular acceptance','角度接收范围'),l('Only the rays between the green edges enter the next section.','只有落在两条绿线之间的光线能进入下一段。'),l('Horizontal cut through an illustrative incident cone. The quoted powers are design limits.','示意光锥的水平截面。标注功率为设计上限。'),marks+a.cursor(d,p(d),Math.abs(d)>limit?hot:orange));
 }
 if(i===8){
  const a=chart([2,6,10,14,18],[0,.25,.5,.75,1],'keV',l('relative intensity','相对强度'));
  let m='';
  for(const [j,e]of [2,6,10,14,18].entries()){
   const h=[1,.6,.89,.57,.32][j],v=h*(1-u*[.98,.21,.06,.03,.02][j]);
   m+=line([linear(a,e,0),linear(a,e,h)],grey,12)+line([linear(a,e,0),linear(a,e,v)],j===2?orange:teal,8);
  }
  return out(a,l('Odd harmonics through diamond','金刚石滤片与奇次谐波'),l('The fundamental is preferentially absorbed. The fifth harmonic survives.','基频光受到较强吸收，第五谐波大多通过。'),l('Bar heights illustrate spectral filtering. They are not a transmission calibration.','柱高仅示意滤波效果，不能用于标定透过率。'),m);
 }
 if(i===9||i===10||i===15||i===16){
  const a=chart([0,10,20,30,40,51],[-.8,-.4,0,.4,.8],'m',l('half span · mm','相对中心 · mm'));
  const width=(t,j)=>1000*(preRay(t,1,1)[j]-nanoPort(t)[j]);
  let marks='';
  for(const j of [1,2])for(const v of sides)marks+=a.curve(t=>v*width(t,j),j===1?teal:blue);
  return out(a,l('The two image planes coincide','两个方向的成像面重合'),l('M1 makes the vertical span shrink. M2 acts on the horizontal span.','M1 让竖直包络开始收缩，M2 让水平包络也收缩。'),l('Green shows the vertical envelope and blue the horizontal. The construction uses a point source.','绿色为竖直包络，蓝色为水平包络。几何作图采用点源。'),marks+a.cursor(Math.min(51,x),0,orange)+dot(a.X(51),a.Y(.62*s.open),orange));
 }
 if(i<=14){
  const mono=i===12||i===13;
  const a=chart(mono?[27.98,28,28.02,28.04]:[25,26,27,28,29,30,31,32],[0,4,8,12,16],'m',l('horizontal offset · mm','水平错位 · mm'));
  const lo=mono?27.98:25,hi=mono?28.04:32;
  const axis=mono?[lo,28,NANO.c2,hi]:[lo,25.2,25.8,28,NANO.c2,hi];
  const marks=line(axis.map(t=>linear(a,t,1000*nanoPort(t)[2])),blue,3)+line([linear(a,lo,0),linear(a,hi,0)],hot,1.4,'6 4');
  const q=clamp(x,lo,hi);
  return out(a,l('Horizontal diffraction geometry','水平衍射几何'),l('The selected beam moves sideways and leaves parallel to its incident direction.','选中的光束横向移位，出射方向与原方向平行。'),l('Red is the undeflected reference. The transverse axis is expanded. 2 d sin θ = λ.','红线为原直线。横向尺度放大。2 d sin θ = λ。'),marks+a.cursor(q,1000*nanoPort(q)[2],orange));
 }
 if(i<20){
  const a=chart([51,58,65,72,79,85],[-300,-150,0,150,300],'m','µm');
  let m='';
  for(const j of sides)for(const k of [1,2])m+=a.curve(t=>(crossRay(t,j,j)[k]-nanoPort(t)[k])*1e6,k===1?teal:blue);
  return out(a,l('Fill the crossed pupil','照亮两块聚焦镜'),l('The vertical mirror accepts a wider fan than the horizontal mirror.','竖直聚焦镜接收的光束宽于水平聚焦镜。'),l('Green and blue show vertical and horizontal edge rays relative to the chief ray.','以中心光线为基准，绿色和蓝色分别表示竖直、水平边缘光线。'),m+a.cursor(clamp(x,51,85),0,orange));
 }
 if(i===20||i===21){
  const j=i-20,m=NANO.kb[j];
  const a=chart([85.2,85.3,85.4,85.5],j?[-.2,0,.2,.4,.6]:[-1.6,-1.2,-.8,-.4,0,.4],'m',j?l('horizontal · mm','水平 · mm'):l('vertical · mm','竖直 · mm'));
  let lines='';
  for(const v of [-1,-.5,0,.5,1]){
   const h=ellipseHit(m,v);
   lines+=line([85.2,h.x,85.5].map(t=>linear(a,t,(crossRay(t,v,v)[j+1]-(j?NANO.z0:0))*1000)),v===0?orange:blue,1.9);
  }
  const q=clamp(x,85.2,85.5);
  return out(a,l('Equal path to the focus','等光程会聚'),l('Each ray meets a different local tangent. Equal incidence and reflection angles direct it to the same focus.','各光线在不同位置碰到镜面，入射角与反射角相等，最后会聚于同一点。'),l('The green curve traces the elliptical surface. The transverse scale is expanded.','绿线是椭圆镜面，横向尺度放大。'),lines+line(series(48,u=>{const h=ellipseHit(m,u*2-1);return linear(a,h.x,h.y*1000);}),teal,4)+a.cursor(q,(nanoPort(q)[j+1]-(j?NANO.z0:0))*1000,orange));
 }
 const a=chart([-100,-50,0,50,100],[0,.25,.5,.75,1],'nm',l('relative intensity','相对光强'));
 const q=200*u-100,p=t=>sinc(t/grid.zero)**2;
 return out(a,l('A line through the focus','焦斑中心剖面'),l('The first minimum lies at λ/(2 NA) from the center.','中心到首个零点的距离为 λ/(2 NA)。'),l('The two-dimensional intensity is the product of two perpendicular sinc² profiles.','二维强度由互相垂直的两个 sinc² 分布相乘得到。'),a.curve(p,blue,3)+a.cursor(q,p(q),orange));
}
function imagePlot(s,l){
 const {i,u,frame:j}=s,data=simulation();
 const mid=grid.width,raw=grid.n;
 const panel=(a,k,x,n,w)=>tile(a,k,x,39,156,n,w);
 const frame=(j,x)=>panel(data.frames[j],'intensity',x,64,64);
 const pair=(l1,l2)=>label(210,24,l1)+label(494,24,l2);
 const view=(arr,k,x)=>panel(arr[k],k,x,mid,36);
 const display=(title,desc,note,m,base='')=>answer(title,desc,note,base,m);
 const field=l('field amplitude','光场振幅'),counts=l('expected counts','期望计数'),step=l('Object coordinates','样品坐标');
 const unit=l('Synthetic object · 5.73 nm grid','合成样品 · 网格 5.73 nm');
 const log=l('Same log color scale for every frame. All data are simulated.','所有帧共用同一对数色标。数据均为模拟。');
 if(i===25||i===26){
  const a=chart([-120,-60,0,60,120],[-.4,0,.4,.8,1.2],'nm',field);
  const probe=v=>sinc(v/grid.zero),object=v=>data.truth.amp[32*82+32+Math.round(v/grid.dx)],exit=v=>probe(v)*object(v);
  return display(l('Multiply through one row','沿一行计算透射'),l('The known probe is weighted by the local transmission at each point.','探针在每个位置受到局部透射函数的调制。'),l('Green is the probe, orange the object modulus and blue the signed probe times that modulus.','绿色为探针，橙色为透射振幅，蓝色为有符号探针乘以透射振幅。'),a.curve(object,orange,1.8)+a.curve(probe,teal,2)+a.curve(exit,blue,3)+a.cursor(240*u-120,exit(240*u-120),blue),a.svg);
 }
 if(i===27){
  const a=chart([0,1,2,3,4,5,6,7.1],[-75,-50,-25,0,25,50,75],'m','mm');
  let lines='';
  for(const k of [-10,-5,0,5,10])lines+=a.curve(x=>k*x,k?blue:orange,1.9);
  return display(l('Position measures angle','用位置测量角度'),l('At a fixed flight distance the transverse displacement is approximately Lθ.','在固定传播距离 L 上，横向位移近似为 Lθ。'),l('Representative directions from −10 to +10 mrad.','示例方向覆盖 −10 到 +10 mrad。'),lines+a.cursor(clamp(s.x-85.5,0,7.1),0,orange),a.svg);
 }
 if(i===32){
  return display(l('Adjacent exposures','相邻曝光'),l('One 17.2 nm step redistributes the scattered intensity.','移动 17.2 nm 后，散射强度重新分布。'),log,frame(0,132)+frame(1,416)+cursor(132,39,u,156)+cursor(416,39,u,156),pair('01','02'));
 }
 if(i===35){
  const p=[210,118],radius=68,source=s.rotation;
  let m=frame(j,416)+ring(...p,radius,grey)+line([[126,118],[294,118]],grey,1)+line([[210,34],[210,202]],grey,1);
  for(const [j,v] of source.pair.entries()){
   const c=j?violet:orange,tip=[p[0]+radius*v.x,p[1]-radius*v.y];
   m+=line([p,tip],c,3)+dot(...tip,c,5);
   const x=416+156*((v.pixel%64+.5)/64),y=39+156*(1-(Math.floor(v.pixel/64)+.5)/64);
   m+=ring(x,y,3.7,c);
  }
  return display(l('One rotation, unchanged intensities','一起旋转，强度不变'),
   l('The two unit phasors turn together. Their angular separation and both detector counts stay fixed.','两根单位相量同时转动。它们的夹角以及右侧两个像元的期望计数都不变。'),
   l('Complex plane overlay · last exposure','复平面叠图 · 第 49 次曝光'),
   m+label(210,225,'Δφ = '+(source.relative*180/Math.PI).toFixed(1)+'°')+label(494,225,'I = |Fψ|²'),
   pair(l('Phase directions','相位方向'),l('Detector frame 49','第 49 帧')));
 }
 if(i<36){
  const mag=156/(36*grid.dx),coord=k=>[210+positions[k].x*mag,117-positions[k].y*mag];
  let path=view(data.truth,'amp',132)+frame(j,416);
  if(j>0)path+=line(positions.slice(0,j+1).map((q,k)=>coord(k)),teal,1.8);
  for(let k=0;k<j;k++)path+=dot(...coord(k),teal,2.9);
  const z=210-s.move.x*mag,w=117+s.move.y*mag;
  path+=ring(z,w,grid.zero*mag*.5)+dot(z,w,orange,3.2)+cursor(416,39,u,156)+label(210,220,(j+1)+' / 49')+label(494,220,Math.round(data.counts[j])+' '+l('counts','计数'));
  return display(l('Scan positions and far field','扫描位置与远场'),l('Left shows the object and probe center. Right shows the corresponding diffraction frame.','左侧为样品和探针中心，右侧为对应衍射图。'),log,path,pair(step,counts));
 }
 if(i<=39){
  const q=oneStep(),a=iterates(0)[0];
  const names=[[l('Uniform guess','均匀初值'),l('Prediction','预测强度')],[l('Prediction','预测强度'),l('Constraint','强度约束')],[l('Before','修正前'),l('After','修正后')],[l('Unit object','初始样品'),l('One update','单次更新')]];
  let m=i===36?view(a,'amp',132)+panel(q.before,'intensity',416,64,64):
   i===37?panel(q.before,'intensity',132,64,64)+frame(24,416):
   i===38?panel(q.prior.amp,'field',132,64,36)+panel(q.after.amp,'field',416,64,36):
   view(a,'amp',132)+view(q.write,'amp',416);
  return display(l('One central exposure','取扫描中心的一帧'),l('Track the central patch before applying the same rule to every position.','先检查扫描中心的局部，再把相同规则应用到每个位置。'),i<38?log:i===38?l('Exit-wave modulus before and after the intensity constraint.','应用强度约束前后的出射波模长。'):unit,m+cursor(132,39,u,156)+cursor(416,39,u,156),pair(...names[i-36]));
 }
 const a=iterates(s.iteration),q=a[s.iteration];
 if(i===40){
  const c=chart([0,2,4,6,8,10,12,14],[0,10,20,30,40],l('pass','轮次'),l('RMS amplitude mismatch · %','振幅相对均方根残差 · %'));
  return display(l('Check all 49 exposures','检验全部 49 次曝光'),l('After each pass the current estimate predicts every diffraction amplitude again.','每轮结束后，用当前估计重新预测全部衍射振幅。'),l('Root mean of the per-frame squared relative L² errors.','取各帧相对 L² 误差的均方根。'),line(a.slice(0,s.iteration+1).map(p=>linear(c,p.step,p.error*100)),blue,3)+c.cursor(s.iteration,q.error*100,orange),c.svg);
 }
 const k=i===41?'amp':'phase',scale=k==='amp'?l('amplitude · 0.4–1','振幅 · 0.4–1'):l('phase · −1.5 to +0.3 rad','相位 · −1.5 至 +0.3 rad');
 return display(l('Input and recovered object','输入与重建样品'),l('Two maps from the same field of view and with identical color limits.','两幅图的视野和色标范围完全相同。'),unit,view(data.truth,k,132)+view(q,k,416)+cursor(132,39,u,156)+cursor(416,39,u,156)+label(352,224,scale),pair(l('Synthetic input','合成输入'),l('Reconstruction','重建结果')));
}
export function nanoPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 return s.i<24?rayPlot(s,l):imagePlot(s,l);
}
