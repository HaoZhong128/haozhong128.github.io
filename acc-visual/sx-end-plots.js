import {chart,teal,orange,violet,blue,navy,grey,hot,label,dot,line} from './facility-chart.js';
import {SX as G,AU as F,transmission,kbEnvelope,endPort,form,amplitude,pixel} from './sx-end.js';
const out=(title,description,note,svg)=>({title,description,note,svg});
const seg=(a,x,y,r,q,c,w=2,d='none')=>line([[a.X(x),a.Y(y)],[a.X(r),a.Y(q)]],c,w,d);
const series=(a,data,x,y,c,w=2.3)=>line(data.map(m=>[a.X(x(m)),a.Y(y(m))]),c,w);
let image;
function render(frame){
 if(image)return image;
 const colors=['#173754','#185578','#347cb0','#2bb6bc','#81cbaa','#fec24c','#ec5839'],d=colors.map(()=>'');
 const max=Math.log1p(Math.max(...frame.map(q=>q.n||0)));
 for(let j=0;j<frame.length;j+=2){
  const q=frame[j];
  if(q.ok&&Math.floor(j/75)%2===0&&j%75%2===0){
   const k=Math.floor(6.999*Math.log1p(q.n)/max);
   d[k]+='M'+(152+q.x*30000).toFixed(1)+' '+(120-q.y*30000).toFixed(1)+'h5.5v5.5h-5.5Z';
  }
 }
 image=d.map((q,j)=>'<path d="'+q+'" fill="'+colors[j]+'"/>').join('');return image;
}
export function endPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,data,pair,m}=s;
 const sim=l('Synthetic counts · known sites','合成计数，球位已知'),mm=l('Distance / m','距离 / m'),u=[0,.25,.5,.75,1];
 if(i<4){
  const a=chart([0,10,20,30,40,50,60],u,mm,l('Pulse energy / input','脉冲能量 / 入射能量'));
  const x=s.s;
  const svg=a.svg+a.curve(transmission,teal,2.6)+dot(a.X(16),a.Y(1),blue,4.6)+dot(a.X(46),a.Y(.36),blue,4.6)+label(a.X(16),50,'GMD 1')+label(a.X(46),115,'GMD 2')+a.cursor(x,s.transmission,orange);
  return out(l('Two monitors, one pulse','同一脉冲经过两台监测器'),l('The ratio of calibrated pulse energies gives the gas transmission. The photon energy stays at 520 eV.','两台监测器的校准读数之比给出气体透过率。光子能量保持在 520 eV。'),l('Example optical depth · 1.022','示例光学厚度 1.022'),svg);
 }
 if(i<10){
  const a=chart([0,20,40,60,80,100,120],[-400,-300,-200,-100,0],mm,l('Horizontal offset / mm','水平偏移 / mm'));
  const path=[0,59,65,118.5,120];
  let svg=a.svg+line(path.map(q=>[a.X(q),a.Y(endPort(q)[2]*1000)]),teal,3)+seg(a,59,0,68,0,hot,2,'5 4');
  svg+=label(a.X(51),76,'PM1')+label(a.X(74),148,'PM2')+label(a.X(113),132,'KB');
  svg+=a.cursor(s.s,endPort(s.s)[2]*1000,orange);
  return out(l('Offset the coherent beam','相干光束的横向偏移'),l('PM1 and PM2 leave the beam parallel to the undulator axis.','PM1 和 PM2 保持出射光与波荡器轴线平行。'),l('Transverse distance enlarged','横向距离放大'),svg);
 }
 if(i===10){
  const a=chart([117,117.5,118,118.5,119,119.5,120],[-80,-40,0,40],mm,l('Relative offset / mm','相对偏移 / mm'));
  const q=[117,117.5,118,118.5,120];
  const svg=a.svg+line(q.map(x=>[a.X(x),a.Y(endPort(x)[1]*1000)]),teal)+line(q.map(x=>[a.X(x),a.Y((endPort(x)[2]-G.pm2.p[2])*1000)]),violet)+label(455,22,l('Vertical','垂直'),teal)+label(586,22,l('Horizontal','水平'),violet);
  return out(l('Three reflections in the final chamber','末端镜箱中的三次反射'),l('PM7 compensates the vertical turn of ECM8. ECM9 bends the horizontal ray.','PM7 补偿 ECM8 的竖直偏转，ECM9 使主光线水平偏转。'),l('Mirror separation · 0.5 m','镜间距 0.5 m'),svg);
 }
 if(i<14){
  const a=chart([117.5,118,118.5,119,119.5,120],[0,.5,1,1.5,2],mm,l('Ray half-width / mm','边缘光线半宽 / mm'));
  const x=Math.min(120,Math.max(117.5,s.s)),v=x=>kbEnvelope(x)[1],h=x=>kbEnvelope(x)[0];
  const svg=a.svg+a.curve(h,violet)+a.curve(v,teal)+a.cursor(x,v(x),teal)+dot(a.X(x),a.Y(h(x)),violet,5)+label(154,60,'ECM8',teal)+label(321,49,'ECM9',violet);
  return out(l('Convergence in two planes','两个方向分别会聚'),l('Green traces the vertical rays from ECM8. Violet traces the horizontal rays from ECM9.','绿色光线经 ECM8 在竖直方向会聚，紫色光线经 ECM9 在水平方向会聚。'),l('Point focus · geometric rays','几何光线示意，焦点按点处理'),svg);
 }
 if(i<18||i===30||i===31||i===32||i===36){
  const fit=i<18?F.reference:data.fit;
  const project=(x,y)=>[185+x*73,122-y*73];
  let svg=line([[56,122],[315,122]],grey,1.5)+line([[185,21],[185,224]],grey,1.5);
  for(const p of [1,.75,.5,.25]){
   const row=Array.from({length:73},(_,k)=>project(fit.x0+.5*p*fit.wx*Math.cos(k*Math.PI/36),fit.y0+.5*p*fit.wy*Math.sin(k*Math.PI/36)));
   svg+=line(row,p===1?teal:grey,1.6);
  }
  F.points.forEach(([x,y],j)=>{
   const [a,b]=project(x,y),r=amplitude([x,y],fit);
   svg+=dot(a,b,j===6?orange:blue,4+r*4)+label(a+13,b-4,j+1);
  });
  svg+=label(485,51,i<18?l('Input field','输入场'):l('Recovered field','反演场'),teal);
  svg+=label(486,91,'x₀ = '+fit.x0.toFixed(3)+' μm')+label(486,124,'y₀ = '+fit.y0.toFixed(3)+' μm');
  svg+=label(483,174,i===36?'A₇ = '+data.amps[6].toFixed(4):l('Seventh site held out','第七点留作验证'),orange);
  return out(l('Sample the beam at seven positions','在七个位置取样光束'),l('The outer ellipse is the half-intensity contour.','最外层椭圆是半强度等值线。'),sim,svg);
 }
 if(i===20||i===21||i===22){
  const {sum,sample}=s;
  // Each term carries its phase and signed sphere amplitude.
  const scale=35,pt=([x,y])=>[180+scale*x,121-scale*y];
  let svg=line([[32,121],[326,121]],grey,1.3)+line([[180,12],[180,231]],grey,1.3);
  svg+=label(317,111,'Re',grey)+label(198,22,'Im',grey);
  for(const [j,q]of sum.rows.entries()){
   const [x,y]=pt(q.end),color=j%2?violet:teal;
   svg+=line([pt(q.start),[x,y]],color,3)+dot(x,y,color,2.7);
  }
  const [x,y]=pt([sum.re,sum.im]);
  svg+=line([[180,121],[x,y]],orange,2.4,'4 2')+dot(x,y,orange,3.2);
  svg+=label(484,42,l('Detector row · y = 0.235 mm','探测器行 y = 0.235 mm'),navy);
  svg+=label(482,79,'x = '+(sample.x*1000).toFixed(3)+' mm');
  svg+=label(482,121,'Σ Re = '+sum.re.toFixed(3)+'    Σ Im = '+sum.im.toFixed(3),teal);
  svg+=label(482,169,'I = |Σ E|² = '+sum.I.toFixed(4),orange);
  return out(l('Add the complex fields','叠加复振幅'),l('Each step adds one sphere. The orange vector joins the origin to the sum. Its squared length gives one intensity.','每一段代表一颗金球的贡献。橙线连接原点和叠加终点，长度平方给出此处的强度。'),sim,svg);
 }
 if(i<=19||i===27){
  const a=chart([0,1,2,3,4,5],[0,.5,1,1.5,2],l('Horizontal coordinate / mm','水平坐标 / mm'),l('Intensity / a.u.','相对强度'));
  const envelope=x=>pixel(.001*x,.000235).f**2;
  const term=x=>{const p=pixel(.001*x,.000235);return envelope(x)*(1+Math.cos(p.qx*pair.x+p.qy*pair.y));};
  const svg=a.svg+a.curve(envelope,teal,2.4,201)+(i===18?a.cursor(s.sample.x*1000,envelope(s.sample.x*1000),orange):a.curve(term,violet,2.2,321)+a.cursor(s.sample.x*1000,term(1000*s.sample.x),orange));
  if(i===18)return out(l('One sphere','单球衍射'),l('The first minimum is a zero of the sphere form factor.','第一处暗纹对应球形状因子的零点。'),l('Horizontal cut at y = 0.235 mm','水平截线 y = 0.235 mm'),svg);
  return out(l('Fringes under a sphere envelope','球形包络中的干涉条纹'),l('For comparison the violet curve uses an equally illuminated pair.','紫色曲线取等照明双球作对照。'),l('Thin cross-section · beamstop omitted','一维截线，省略挡光片'),svg);
 }
 if(i<=26){
  let svg=render(data.frame);
  svg+=label(457,53,'CCD · 4096²',blue)+label(455,88,'15 μm / px')+label(455,123,'L = 250 mm');
  svg+=label(475,166,l('Physical stop · 2 mm','挡光片直径 2 mm'),orange)+label(475,199,l('Shadow · 2.21 mm','阴影直径 2.21 mm'),teal);
  return out(l('Masked detector center','遮挡后的探测器中心'),l('The white disk marks missing samples in the direct-beam shadow.','白色圆盘表示直射光阴影区的缺失数据。'),l('Central 6.7 mm crop · log counts','中央 6.7 mm 区域，对数计数'),svg);
 }
 if(i<=29){
  const a=chart([1,5,9,13,17,21],u,l('Pair index','颗粒对序号'),'Aᵢ Aⱼ');
  let svg=a.svg;
  for(let j=0;j<21;j++){
   const p=j+1,v=data.products[j],c=j===s.n?orange:teal;
   svg+=seg(a,p,0,p,v,c,6)+dot(a.X(p),a.Y(v),c,4.2);
  }
  return out(l('Pair-amplitude products','双球振幅乘积'),l('The 21 products constrain seven positive field amplitudes.','21 个乘积共同约束七个取正值的场振幅。'),sim,svg);
 }
 if(i===37){
  const a=chart([1,2,3,4,5,6,7],u,l('Particle','颗粒序号'),'A');
  let svg=a.svg+series(a,data.pred.map((y,j)=>[j+1,y]),q=>q[0],q=>q[1],teal);
  svg+=data.amps.map((y,j)=>dot(a.X(j+1),a.Y(y),j===6?orange:violet,5)).join('');
  return out(l('Measured and predicted amplitudes','反演振幅与预测振幅'),l('The orange site tests only the Gaussian fitting step.','橙色点只检验高斯拟合这一步。'),sim,svg);
 }
 const y=i===34,a=chart([-2,-1,0,1,2],u,l('Relative position / μm','相对中心位置 / μm'),l('Normalized field or intensity','归一化场或强度'));
 const w=y?data.fit.wy:data.fit.wx,field=x=>Math.exp(-2*Math.LN2*(x/w)**2);
 const b=i===35?1+(Math.SQRT2-1)*Math.sin(Math.PI*t):1;
 const svg=a.svg+a.curve(field,violet)+a.curve(x=>field(x)**2,teal)+seg(a,-w*.5*b,.5,w*.5*b,.5,orange,3)+label(381,22,'A',violet)+label(499,22,'A²',teal);
 return out(l('Field and intensity widths','振幅与强度的宽度'),i===35?l('The orange line compares the two widths and returns to the intensity width.','橙线比较振幅和强度的半高全宽，最后回到强度宽度。'):l('The orange segment spans the intensity FWHM.','橙线标出强度半高全宽。'),(y?'y':'x')+' · '+w.toFixed(3)+' μm',svg);
}
