import {chart,label,line,dot,teal,blue,violet,orange,navy,grey,hot} from './facility-chart.js';
import {XSS as G,width,delays,diffraction,integratedPixel,retrieve,dcm,pulseBand,gradient,diverging} from './pal-xss.js';
import {lerp,clamp} from './pal-time.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:(a?.svg||'')+svg});
const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const rect=(x,y,w,h,c,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>';
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);

const sim=l=>l('Simulation · synthetic crystal, fixed detector geometry','模拟结果 · 合成晶体，探测器角度固定');
const axis=l=>l('Distance from HX1 exit / m','距 HX1 出口 / m');
const position=l=>l('Vertical detector position / px','探测器竖直位置 / px');
const ysite=l=>l('Projected coordinate / nm','投影坐标 / nm');
const css=rgb=>'rgb('+rgb.join(',')+')';
function optics(s,l){
 const {t,i,s:x}=s;
 if(i===0||i===6){
  const a=chart([-1.8,-1.2,-.6,0,.6,1.2,1.8],[0,.25,.5,.75,1],l('Energy offset / eV','能量偏差 / eV'),l('Relative intensity','相对强度'));
  const z=s.photonShift,raw=x=>.18*Math.exp(-.1*x*x)+.82*pulseBand(x),filtered=x=>dcm(x)*raw(x);
  const g=i===6?a.curve(dcm,orange,1.7)+a.curve(filtered,teal,2.8):a.curve(pulseBand,teal);
  return output(a,l('A narrow peak on a broad pedestal','宽背景上的窄峰'),i===0?l('The blue spectrum includes residual SASE radiation. The teal curve isolates the seed contribution.','蓝线为含残余 SASE 背景的光谱，青线表示自种子峰。'):l('The orange passband is wider than the self-seeded peak. Teal shows the transmitted spectrum.','橙色通带比自种子峰稍宽，青线表示通过双晶的光谱。'),
   l('Gaussian profiles · illustrative relative weights','高斯轮廓 · 相对权重为示意'),a.curve(raw,blue)+g+a.cursor(z,i===6?filtered(z):raw(z),hot));
 }
 if(i===1){
  const a=chart([-.4,-.2,0,.2,.4],[0,.25,.5,.75,1],l('Transverse coordinate / mm','横向坐标 / mm'),l('Relative brightness','相对亮度'));
  const x=lerp(-.4,.4,t),h=x=>Math.exp(-.5*(x/.1191)**2),v=x=>Math.exp(-.5*(x/.1333)**2);
  return output(a,l('A fluorescent spot','荧光光斑'),l('A horizontal cut in teal and a vertical cut in orange reveal the two widths of the screen image.','青线和橙线分别是水平、竖直方向的光斑截面。'),l('Illustrative sections using published 9.7 keV widths','采用已发表的 9.7 keV 宽度绘制示例截面'),a.curve(h,teal)+a.curve(v,orange)+a.cursor(x,h(x)));
 }
 if(i===2||i===7){
  const a=chart([0,.25,.5,.75,1],[0,.25,.5,.75,1,1.25],l('Progress through a scan','扫描进度'),l('Relative signal','相对信号'));
  const sum=x=>1+.17*Math.sin(6*Math.PI*x),dif=x=>.18*Math.sin(2*Math.PI*x),h=x=>sum(x)*(1+dif(x))*.5,v=x=>sum(x)-h(x);
  return output(a,i===2?l('Difference over sum','差比和'):l('Correct intensity fluctuations','校正脉冲强度波动'),
   i===2?l('Opposite diodes respond in opposite ways to a shift. Dividing the difference by their sum removes common flux changes.','光束偏移时，左右信号反向变化。差值除以合值，可消除共同的强度起伏。'):l('Blue traces incident intensity and orange the response of an unchanged sample. The teal ratio stays fixed.','蓝线为入射强度，橙线为不变样品的响应。两者之比用青线表示，保持恒定。'),
   l('Illustrative synchronized pulses','同步脉冲示意'),i===2?a.curve(h,teal)+a.curve(v,orange)+a.cursor(t,h(t)):a.curve(sum,blue)+a.curve(x=>.62*sum(x),orange)+a.curve(x=>.62,teal)+a.cursor(t,.62));
 }
 if(i===3||i===5){
  const a=chart([55,57,59,61,63,65,67],[0,10,20,30,40],axis(l),l('Vertical offset / mm','竖直偏移 / mm'));
  const v=x=>30*clamp((x-G.a[0])/(G.b[0]-G.a[0])),u=clamp(x,55,67);
  const q=[[55,0],[G.a[0],0],[G.b[0],30],[67,30]].map(([x,y])=>[a.X(x),a.Y(y)]);
  return output(a,l('Two routes to one axis','两种方式到达同一光轴'),l('The active blue path uses Si(111). An alternative M1–M2 mirror pair in orange would reach the same height.','当前蓝色路径经过 Si(111) 双晶。备用的橙色路径通过 M1、M2 反射镜到达同一高度。'),
   l('Alternative settings · vertical distance enlarged','两种独立配置 · 竖直尺度放大'),line([[55,0],[55.5,0],[60.5,30],[67,30]].map(([x,y])=>[a.X(x),a.Y(y)]),orange,2,'5 4')+line(q,blue)+a.cursor(u,v(u)));
 }
 if(i===4){
  const a=chart([8,8.5,9,9.5,10],[11,12,13,14,15],l('Photon energy / keV','光子能量 / keV'),l('Bragg angle / °','布拉格角 / °'));
  const theta=x=>Math.asin(1.239841984/(2*x*G.Si))*180/Math.PI;
  return output(a,l('Plane spacing selects the angle','晶面间距决定角度'),l('At 9.0 keV the Si(111) condition singles out one angle. The reflected direction changes by twice that angle.','在 9.0 keV 下，Si(111) 选出一个布拉格角。衍射后的总偏转角为它的两倍。'),
   '2d sin θ = λ · d = 0.31356 nm',a.curve(theta,blue)+a.cursor(9,theta(9),orange));
 }
 if(i<=10){
  const a=chart([82.24,84,86,88,90.34],[0,40,80,120,160],axis(l),l('Beam σ / µm','光束 σ / µm'));
  const d=clamp(x,G.crl,G.C);
  return output(a,l('The beam waist','束腰'),l('Teal is horizontal and orange is vertical. At the sample the two widths approach 9.35 µm and 10.34 µm RMS.','青色为水平，橙色为竖直。样品处的均方根宽度分别接近 9.35 和 10.34 µm。'),l('Beam envelope fitted to the reported focus','以文献焦斑为约束的束宽示意'),a.curve(x=>width(x,0),teal)+a.curve(x=>width(x,1),orange)+pt(a,d,width(d,1),orange)+pt(a,d,width(d,0),teal));
 }
 if(i===11){
  const a=chart([0,1,2,3,4,5],[0,20,40,60,80,100,120],'2θ / °',l('Detector height / mm','探测器高度 / mm'));
  const h=x=>G.L*1e3*Math.sin(Math.PI*x/180),x=360*G.theta/Math.PI;
  return output(a,l('Aim the detector','探测器指向'),l('The detector arm follows a circular arc around the sample. The dot represents the illustrative (020) direction.','探测臂绕样品沿圆弧运动，圆点标出示例 (020) 反射方向。'),
   l('Reduced vertical geometry · q₀ = 3.14 nm⁻¹','竖直平面近似 · q₀ = 3.14 nm⁻¹'),a.curve(h,blue)+a.cursor(x,h(x),orange));
 }
 if(i===12){
  const a=chart([-200,-100,0,100,200],[0,.5,1],l('Position / µm','位置 / µm'),l('Relative intensity','相对强度'));
  const shift=100*(1-t);
  return output(a,l('Optical and X-ray overlap','紫外光与 X 射线重合'),l('The violet pump sweeps across the narrow orange X-ray focus until their centers coincide.','紫色泵浦光移向较窄的橙色 X 射线焦斑，直至中心重合。'),
   l('Illustrative widths · 200 and 20 µm FWHM','半高全宽示意值 · 200 和 20 µm'),a.curve(x=>Math.exp(-4*Math.LN2*((x-shift)/200)**2),violet)+a.curve(x=>Math.exp(-4*Math.LN2*(x/20)**2),orange));
 }
 if(i===13||i===14||i===16){
  const a=chart([-5,0,5,10,15,20,25,30,35],[0,.5,1],l('Time / ps','时间 / ps'),l('Pulse envelope','脉冲包络'));
  const z=s.delay,g=x=>Math.exp(-x*x/.44);
  return output(a,l('Pump first, probe later','先泵浦，后探测'),l('Violet marks optical excitation. Orange marks the delayed X-ray exposure. A separate pump–probe pair is required at each delay.','紫色标出光学激发，橙色标出延迟到达的 X 射线。每个延时都需要新的一对脉冲。'),
   l('Pulse widths enlarged for clarity','脉冲宽度已放大'),a.curve(g,violet,2.6,301)+a.curve(x=>g(x-z),orange,2.6,301)+bar(a,0,.62,z,.62,blue,1.4,'5 3'));
 }
 if(i===15||i===17){
  const a=chart([-250,-125,0,125,250],[-.4,-.2,0,.2,.4],ysite(l),l('Projected shift / nm','投影位移 / nm'));
  const v=diffraction(1).truth;
  const g=sequence(13,(_,j)=>[a.X((j-6)*G.dx),a.Y(s.strain*v[G.site(0,j-6)])]);
  return output(a,l('A cross section through the model','模型中心截面'),l('Top and bottom move in opposite directions. The local phase shift is −G times the projected displacement.','上下两端相向移动。局部相位变化等于投影位移乘以 −G。'),sim(l),line(g,blue)+dot(...g[Math.round(12*t)],orange));
 }
 if(i===19){
  const a=chart([-6,-3,0,3,6],[0,.25,.5,.75,1],l('Central row / pixel','中央行 / 像元'),l('Charge / peak','电荷 / 峰值'));
  const z=sequence(13,(_,j)=>bar(a,j-6,0,j-6,integratedPixel(s.frame,j-6,0,s.exposure),teal,19));
  return output(a,l('Integrate one exposure','一发脉冲的积分信号'),l('Each bar shows the charge collected by one central bin. More incoming photons deposit more charge.','每根柱代表中央行一个像素积累的电荷量。该处到达的光子越多，信号越强。'),l('30 ps · relative synthetic charge','30 ps · 合成相对电荷量'),z.join(''));
 }
 const a=chart([0,.3,.6,.9,1.3],[0,30,60,90,120],l('From sample / m','距样品 / m'),l('Separation / mm','束心间距 / mm'));
 const z=i===18?clamp(x-G.C,0,G.L):G.L,h=z=>1000*z*G.D[1];
 return output(a,l('Direct and diffracted beams','直射与衍射光束'),l('The orange line ends at the stop. The green beam travels to the sensor positioned at 2θ.','橙线在挡光器处截止。青色光束沿 2θ 方向到达传感器。'),
  'SDD = 1.3 m · JUNGFRAU 0.5 M',bar(a,0,0,.1,0,orange,3.5)+a.curve(h,teal)+a.cursor(z,h(z)));
}

function analyse(s,l){
 const {i,pass,t,frame}=s,r=diffraction(frame),u=retrieve(frame)[pass];
 if(i<=24||i===26){
  const a=chart([-12,-8,-4,0,4,8,12],[0,.25,.5,.75,1],position(l),i===26?l('Normalized magnitude','归一化振幅'):l('Normalized intensity','归一化强度'));
  const trace=(k,c,dash='none')=>{
   const v=diffraction(k),mx=Math.max(...v.row);
   return line(sequence(25,(_,j)=>[a.X(j-12),a.Y(v.row[j+20]/mx)]),c,2.5,dash);
  };
  if(i===26){
   const z=sequence(25,(_,j)=>r.I[G.site(0,j-12)]/r.peak);
   return output(a,l('Take the square root','对强度开方'),l('Compare intensity in blue with the corresponding Fourier magnitude in orange along the central column.','在中央一列，蓝线为强度，橙线为强度开方后对应的傅里叶振幅。'),sim(l),line(z.map((y,j)=>[a.X(j-12),a.Y(y)]),blue)+line(z.map((y,j)=>[a.X(j-12),a.Y(Math.sqrt(y))]),orange));
  }
  return output(a,l('The Bragg peak at ','布拉格峰 · ')+delays[frame]+' ps',
   i===20?l('Each point samples one row of the simulated detector. The fringes are resolved across multiple pixel pitches.','每个点代表模拟探测器的一行。干涉条纹横跨多个像元，能够分辨。'):
   l('The solid curve sums each row. The orange marker locates its centroid within the central window. The dashed reference is the zero-delay profile.','实线为逐行求和的强度，橙线标出中心窗口内的质心。虚线为零延迟参考。'),
   sim(l),trace(0,navy,'5 4')+trace(frame,teal)+bar(a,r.center,0,r.center,1,orange,1.9,'5 3'));
 }
 if(i===25){
  const a=chart([0,30,60,90,130],[-3,-1.5,0,1.5,3,4.5],l('Delay / ps','延迟 / ps'),'Δq / 10⁻³ nm⁻¹');
  const path=delays.map((d,j)=>[a.X(d),a.Y(diffraction(j).shift*1e3)]);
  return output(a,l('Track the centroid','跟踪质心'),l('Positive Δq indicates contraction. The four points are separate exposures. The line only guides the eye.','Δq 为正代表收缩。四个点对应独立曝光，连线仅用于引导视线。'),sim(l),line(path,blue)+path.map((p,j)=>dot(...p,j===frame?orange:blue,j===frame?6:3.7)).join(''));
 }
 if(i===27){
  const a=chart([-450,-225,0,225,450],[0,.5,1],ysite(l),l('Allowed support','允许的空间范围'));
  const g=sequence(25,(_,j)=>[a.X((j-12)*G.dx),a.Y(G.support[G.site(0,j-12)]?1:0)]);
  return output(a,l('Finite support','有限的晶体范围'),l('Along the central column the object may be nonzero only in the shaded region. This synthetic example supplies the outline.','沿中央截面，只允许阴影内的重建结果非零。本例预先给出晶体轮廓。'),
   l('Known support · phase withheld','已知轮廓 · 初始相位未知'),rect(a.X(-242),44,a.X(242)-a.X(-242),149,teal,.14)+line(g,teal,2.4));
 }
 if(i===28){
  const a=chart([0,6,12,18,24,30,36],[-4,-3,-2,-1,0],l('Iteration','迭代轮次'),l('log₁₀ relative error','相对误差的常用对数'));
  const path=retrieve(frame).slice(0,pass+1).map((p,j)=>[a.X(j),a.Y(Math.log10(p.error))]);
  return output(a,l('Magnitude mismatch','振幅误差'),l('Each step compares the recovered Fourier magnitude against the square root of the detector image. A low error alone cannot establish uniqueness.','每步将重建的傅里叶振幅与探测强度的平方根比较。小误差本身不能保证解唯一。'),
   l('36 alternating projections · normalized L² norm','36 次交替投影 · 归一化 L² 范数'),line(path,blue)+dot(...path.at(-1),orange));
 }
 if(i===32){
  let g='';
  for(const [j,d]of delays.entries()){
   const u=retrieve(j).at(-1).u;
   for(const k of G.indices){
    const [x,y]=G.grid[k];
    g+=rect(92+j*161+x*9,96-y*9,9.3,9.3,css(diverging(u[k]/.35)));
   }
   g+=label(96+j*161,188,d+' ps',j===frame?orange:navy)+label(96+j*161,207,(diffraction(j).strain*1e3).toFixed(2)+' ‰',teal);
  }
  for(let j=0;j<35;j++)g+=rect(248+j*5.8,223,6,9,css(diverging(j/17-1)));
  return output(null,l('Projected displacement','投影位移'),l('Color is displacement along the model Bragg vector. The number below each delay estimates mean strain from the peak shift.','色彩表示沿模型布拉格矢量的位移，下方数字为按峰位变化估出的平均应变。'),
   sim(l),g+label(209,233,'−0.35 nm')+label(496,233,'+0.35 nm'));
 }
 const values=i===29?[-1.2,-.6,0,.6,1.2]:i===30?[-.4,-.2,0,.2,.4]:[-2.5,-1.25,0,1.25,2.5];
 const a=chart([-250,-125,0,125,250],values,ysite(l),i===29?'φ / rad':i===30?'u∥ / nm':'ε∥ / ‰');
 const row=sequence(13,(_,j)=>{
  const k=G.site(0,j-6);
  return [a.X((j-6)*G.dx),a.Y(i===29?u.phase[k]:i===30?u.u[k]:gradient(u.u,k)*1000)];
 });
 const g=line(row,blue)+dot(...row[Math.round(t*12)],orange);
 const note=i===29?'φ = −G u∥':i===30?'u∥ = −φ/G':'ε∥ ≈ Δu∥ / Δy';
 return output(a,l('Reconstructed center line','重建的中心截面'),i===29?l('The phase is measured relative to the mean complex field. This fixes one arbitrary phase offset.','以复场平均值的辐角作为参考，去除任意的整体相位常数。'):
  i===30?l('At 30 ps, warm and cold colors indicate motion in opposite directions. The central slope is negative.','30 ps 时冷暖色表示相反方向的位移。曲线中央的斜率为负。'):
  l('Finite differences along this projected column give a strain estimate. Darker blue on the map marks stronger contraction.','沿这一投影列做有限差分估算应变。图中蓝色越深，局部收缩越明显。'),note,g);
}
export function xssPlot(id,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 return (s.i<20?optics:analyse)(s,l);
}
