import {chart,teal,orange,violet,blue,navy,grey,hot,label,dot,line} from './facility-chart.js';
import {TPS as G,endPort,strip,center} from './tps-end.js';
const out=(title,description,note,svg)=>({title,description,note,svg});
const seg=(a,x,y,r,q,c,w=2,d='none')=>line([[a.X(x),a.Y(y)],[a.X(r),a.Y(q)]],c,w,d);
const series=(a,data,x,y,c,w=2.3)=>line(data.map(m=>[a.X(x(m)),a.Y(y(m))]),c,w);

export function endPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,peak:p,data}=s,r=Math.PI/180;
 const sim=l('Synthetic counts','合成计数'),unit=l('Position / m','位置 / m'),ang=l('Scattering angle 2θ / °','散射角 2θ / °');
 if(i<=4||i===7||i===10){
  const a=chart([0,10,20,30,40,46],[-5,0,10,20,30],unit,l('Offset / mm','光轴偏移 / mm'));
  const x=Math.min(G.C,s.s),xs=[0,...G.mirrors.map(q=>q.x),G.C];
  return out(l('19A optical axis','19A 光轴'),l('Blue follows height. Green follows lateral displacement towards station 1.','蓝线为高度，绿线为前往第一站时的横向偏移。'),l('Transverse dimensions enlarged','横向尺度放大'),a.svg+series(a,xs,v=>v,v=>endPort(v)[1]*1000,blue)+series(a,xs,v=>v,v=>endPort(v)[2]*1000,teal)+a.cursor(x,endPort(x)[1]*1000,orange)+label(a.X(24.9),33,'DCM',blue));
 }
 if(i===8||i===9){
  const a=chart([27.5,28,28.5,29,29.5],[0,1,2,3,4,5],unit,l('Inboard shift / mm','向环心侧偏移 / mm'));
  const x=Math.max(27.5,Math.min(29.5,s.s));
  let fig=a.svg+series(a,[27.5,28.05,28.95,29.5],u=>u,u=>endPort(u)[2]*1000,teal);
  for(const m of [G.hc,G.hf])fig+=seg(a,m.x-.23,m.p[2]*1000-.575,m.x+.23,m.p[2]*1000+.575,navy,3.86);
  return out(l('Horizontal mirror pair','水平反射镜组'),l('Two opposite deflections leave a 4.5 mm sideways shift.','两次反向偏转给中心光线留下约 4.5 mm 的横向偏移。'),'R = 22.44 km · 2.5 mrad',fig+a.cursor(x,endPort(x)[2]*1000,orange));
 }
 if(i<=6){
  const a=chart([24.95,25,25.05,25.10,25.15],[-5,0,10,20,25,30],unit,l('Height / mm','高度 / mm'));
  const x=Math.max(24.95,Math.min(25.15,s.s)),dx=.024,h=dx*1000*Math.tan(G.theta);
  let v=a.svg+series(a,[24.95,25,G.c2.x,25.15],v=>v,v=>endPort(v)[1]*1000,teal);
  v+=seg(a,25,0,25.15,0,hot,1.9,'4 3');
  for(const m of [G.c1,G.c2])v+=seg(a,m.x-dx,m.p[1]*1000-h,m.x+dx,m.p[1]*1000+h,navy,4);
  return out(l('Two parallel crystals','平行双晶'),l('Two Si(111) reflections restore the 16 keV direction. The dashed branch misses the second crystal.','硅 (111) 双晶让 16 keV 光恢复原方向。虚线表示直行、未到达第二块晶体的分量。'),'θᴮ = '+(G.theta/r).toFixed(3)+'°',v+a.cursor(x,endPort(x)[1]*1000,orange));
 }
 if(i<=16||i===22||i===23){
  const a=chart([0,10,20,30,40,50,60],[0,1,2,3,4,5],ang,l('Spacing / Å','面间距 / Å'));
  const points=Array.from({length:178},(_,j)=>8.95+j*51.05/177),q=x=>G.lambda/(2*Math.sin(x*r/2));
  let fig=a.svg+series(a,points,v=>v,q,teal);
  const ref=s.std?data.cal.peaks:data.peaks;
  for(const m of ref)if(m.b<60)fig+=dot(a.X(m.b),a.Y(q(m.b)),blue,3.64);
  return out(l('Plane spacing and angle','面间距与角度'),l('All families on the same curve share one wavelength.','同一条曲线上的不同晶面族共用相同波长。'),(s.std?'LaB₆':'Si')+' ('+p.key+') · 2d sin θ = λ',fig+a.cursor(p.b,q(p.b),orange));
 }
 if(i===17||i===18){
  const a=chart([0,20,40,60,80,100],[0,1],ang,l('Detector position','探测器位置'));
  let svg=a.svg;
  for(let j=0;j<G.modules;j++)for(const k of [0,1]){
   const b=k?s.step:0;
   svg+=seg(a,strip(j,0,b)-G.calibration,.2+.56*k,strip(j,1279,b)-G.calibration,.2+.56*k,k?teal:blue,17);
  }
  return out(l('Eighteen modules','18 个探测模块'),l('Each bar covers the 1,280 strips of a single module. Watch the upper row move.','每条色块覆盖一个模块的 1280 根微条。观察上排模块的移动。'),l('Illustrative arm geometry','转臂为示意几何'),svg+seg(a,p.b,0,p.b,1,orange,2.4,'5 3'));
 }
 if(i===20||i===21){
  const m=data.cal,zero=i===20;
  const a=chart([0,10,20,30,40,50,60],zero?[15.9,15.95,16,16.05,16.1]:[19,20,21,22],ang,zero?l('Offset / 10⁻³°','偏差 / 10⁻³°'):l('FWHM / 10⁻³°','半高全宽 / 10⁻³°'));
  const fn=x=>1000*(zero?m.zero:Math.sqrt(m.correction.b+m.correction.m*Math.tan(x*r/2)**2)),v=q=>1000*(zero?q.delta:q.w);
  const svg=m.peaks.map(q=>dot(a.X(q.b),a.Y(v(q)),blue,4.45)).join('');
  return out(zero?l('Common angular offset','共同角度偏差'):l('Instrument response','仪器展宽曲线'),zero?l('Subtract the mean shift from the silicon data.','从硅读数中扣除平均偏移。'):l('The width grows with angle even for the standard.','标样的峰宽也会随角度增大。'),'LaB₆ · '+sim,a.svg+a.curve(fn,teal)+svg+a.cursor(p.b,v(p),orange));
 }
 if(i===24||i===25){
  const a=chart([14,14.1,14.2,14.3,14.4],[0,4,8,12,16],ang,l('Counts / 10³','计数 / 10³'));
  const hit=x=>Math.abs(Math.tan((x-center(Math.round((x-G.base)/G.sep-s.step/2),s.step))*r)*G.L)<.032;
  let fig=a.svg+a.curve(x=>p.height*Math.exp(-4*Math.LN2*((x-p.b)/p.w)**2)/1000,grey,3);
  const mask=Array.from({length:100},(_,k)=>14.002+k*.004).filter(x=>hit(x+data.cal.zero));
  for(const x of mask)fig+=seg(a,x,14.9,x,15.8,teal,6);
  for(const q of p.trace)if(s.exposure!=='hold'&&q.p===(s.exposure==='A'?0:1)&&q.x-data.cal.zero>=14&&q.x-data.cal.zero<=14.4&&hit(q.x)){
   fig+=dot(a.X(q.x-data.cal.zero),a.Y(q.n/1000),q.p===0?blue:hot,3.19);
  }
  return out(l('Is the peak covered?','峰顶落在敏感区吗？'),l('Green tracks sensitive silicon. Counts appear after the arm stops. Grey gives the model.','绿条表示敏感硅片的位置。转臂停稳后才显示计数，灰线为信号模型。'),sim+' · Si(111)',fig+seg(a,p.b,0,p.b,16,orange,1.5,'4 4'));
 }
 if(i===27){
  const a=chart([10,20,30,40,50,60,70],[0,4,8,12,16],ang,l('Counts / 10³','计数 / 10³'));
  const v=data.peaks.map((p,j)=>seg(a,p.b,0,p.b,p.height/1000,j===s.j?orange:j<12?blue:violet,4.17)).join('');
  return out(l('Selected Si reflections','选出的硅衍射峰'),l('Violet marks the two lines reserved for validation.','紫色标出两个留作验证的峰。'),sim,a.svg+v+label(a.X(p.b),a.Y(p.height/1000)-10,p.key,orange));
 }
 if(i===19||i===26||i===28){
  const a=chart([-2,-1,0,1,2],[0,.25,.5,.75,1],l('Position / FWHM','距峰心位置 / 半高全宽'),l('Relative intensity','相对强度'));
  const xs=p.trace.filter(q=>Math.abs(q.x-p.x)<=2*p.w);
  const dots=xs.filter((q,j)=>j%Math.ceil(xs.length/103)===0).map(q=>dot(a.X((q.x-p.x)/p.w),a.Y((q.n-83)/p.height),q.p?hot:blue,3.35)).join('');
  return out(l('Gaussian line fit','高斯峰拟合'),l('Blue and red distinguish exposures A and B. Green follows the fit.','蓝红两色分别对应 A 和 B 两次曝光。绿线为拟合结果。'),sim+' · ('+p.key+')',a.svg+a.curve(x=>Math.exp(-4*Math.LN2*x*x),teal)+dots+seg(a,-.5,.5,.5,.5,orange,2.65));
 }
 if(i<=30){
  const a=chart([0,2,4,6,8,10,12],[-10,-5,0,5,10],l('Line number','峰序号'),l('a − mean / 10⁻⁶ Å','a 减去平均值 / 10⁻⁶ Å'));
  const svg=data.used.map((q,j)=>dot(a.X(j+1),a.Y((q.a-data.a)*1e6),q===p?orange:blue,4.67)).join('');
  return out(l('Cubic cell consistency','立方晶胞的一致性'),l('Each indexed spacing estimates the same cell edge.','各组面间距都可以独立推算同一个晶胞边长。'),'a = '+data.a.toFixed(5)+' Å',a.svg+seg(a,0,0,12,0,teal)+svg);
 }
 if(i<34){
  const a=chart([0,15,30,45,60,75],[0,40,80,120,160],ang,l('FWHM / 10⁻³°','半高全宽 / 10⁻³°'));
  const size=x=>1000*Math.sqrt(data.fit.b)/(r*Math.cos(x*r/2)),strain=x=>4000*data.strain*Math.tan(x*r/2)/r;
  const all=x=>Math.hypot(size(x),strain(x));
  const cloud=data.peaks.map(q=>dot(a.X(q.b),a.Y(q.w*1000),blue,3.69)).join('');
  return out(l('Three widths','三组宽度'),l('Green gives size, red gives strain and violet combines both. Blue includes the instrument.','绿线表示尺寸，红线表示应变，紫线为二者合成。蓝点含仪器展宽。'),sim,a.svg+a.curve(size,teal,i===31?4:2)+a.curve(strain,hot,i===32?4:2)+a.curve(all,violet,i===33?4:2)+cloud+a.cursor(p.b,1000*p.w,orange));
 }
 if(i===37){
  const a=chart([0,1,2,3],[-.4,-.2,0,.2,.4],l('Held-out line','预留峰'),l('Model − data / 10⁻³°','预测值减去测量值 / 10⁻³°'));
  const svg=data.check.map((q,j)=>dot(a.X(1+j),a.Y((data.predict(q)-q.w)*1000),p===q?orange:blue,5.44)+label(a.X(1+j),a.Y(.297),q.key,navy)).join('');
  return out(l('Width residuals','峰宽残差'),l('Both high-angle lines were excluded from the fit.','两个高角度峰均未参与直线拟合。'),'RMS = '+(data.rms*1000).toFixed(3)+' × 10⁻³°',a.svg+seg(a,0,0,3,0,teal)+svg);
 }
 const a=chart([0,1,2,3,4,5],[0,1,2,3,4],'(4 sin θ)²','(β cos θ)² / 10⁻⁶');
 let fig=a.svg+a.curve(x=>(data.fit.b+data.fit.m*x)*1e6,teal);
 for(const q of i===38?data.peaks:data.used)fig+=dot(a.X(q.X),a.Y(q.Y*1e6),data.check.includes(q)?hot:blue,4.72);
 const x=i===35?0:i===36?5*t:p.X;
 return out(l('A straight line in squared widths','平方展宽的直线关系'),l('The intercept gives coherent size. The slope gives the squared strain parameter.','截距用于求相干畴尺寸，斜率是有效微应变的平方。'),sim,fig+a.cursor(x,(data.fit.b+data.fit.m*x)*1e6,orange));
}

