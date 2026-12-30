import {density,bunching,photonGain,waveNumber} from './fermi-lines.js';
import {lineReading} from './fermi-lines-text.js';
import {clamp,lerp} from './fermi-time.js';
const blue='#106ab6',teal='#007b79',pink='#bf398c',amber='#bd650e',purple='#7340b2',ink='#294c61',grey='#ccdee8',pale='#e7f1f8';
const tau=2*Math.PI,q=x=>+x.toFixed(2),seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const rect=(x,y,w,h,c,r=1)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
const txt=(x,y,t,c=ink,align='start',size=14,weight=500)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-weight:'+weight+';font-size:'+size+'px">'+t+'</text>';
const line=(pts,c=grey,w=1.1,d='none')=>'<polyline fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-dasharray="'+d+'" points="'+pts.map(p=>p.map(q).join(',')).join(' ')+'"/>';
const point=(x,y,c=teal,r=4.8)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="1"/>';
function axis(xs,ys,Xunit,Yunit,top=39,bottom=188){
 const x=a=>52+(452-52)*(a-xs[0])/(xs.at(-1)-xs[0]),y=t=>lerp(bottom,top,(t-ys[0])/(ys.at(-1)-ys[0]));
 const base=txt(52,20,Yunit,ink,'start',14,640)+txt(252,235,Xunit,ink,'middle')+
  ys.map(t=>line([[52,y(t)],[452,y(t)]])+txt(43,y(t)+5,t,ink,'end')).join('')+
  xs.map(t=>line([[x(t),top],[x(t),bottom]])+txt(x(t),209,t,ink,'middle')).join('');
 const curve=(fn,c=blue,w=2.35,n=170)=>line(seq(n,t=>{const d=lerp(xs[0],xs.at(-1),t);return [x(d),y(fn(d))];}),c,w);
 return {x,y,curve,base};
}
const phases=new WeakMap();
// Bin the same particles used for the bunching factor. Coalesce runs of
// equal optical density into paths to avoid creating thousands of SVG nodes.
function phaseSpace(phase){
 if(phases.has(phase))return phases.get(phase);
 const w=136,h=111,bins=new Uint16Array(w*h);
 for(let i=0;i<phase.p.length;i++){
  const a=phase.theta[i]/tau;
  const row=Math.floor(h*(9-phase.p[i])/18),col=Math.floor((a-Math.floor(a))*w);
  if(row>=0&&row<h)bins[row*w+col]++;
 }
 const colour=['','#c6deef','#88b8da','#3687bc','#07578f','#103b62'],paths=colour.map(()=>'');
 const level=n=>n<2?0:n<=3?1:n<=5?2:n<=8?3:n<=11?4:5;
 for(let j=0;j<h;j++){
  for(let i=0,m=0;i<w;i=m){
   const k=level(bins[j*w+i]);m=i+1;while(m<w&&level(bins[j*w+m])===k)m++;
   if(k)paths[k]+='M'+i+' '+j+'h'+(m-i)+'v1h-'+(m-i)+'Z';
  }
 }
 const svg='<g transform="translate(52 39) scale('+(400/w)+' '+149/h+')" shape-rendering="crispEdges">'+
  paths.map((d,i)=>d?'<path fill="'+colour[i]+'" d="'+d+'"/>':'').join('')+'</g>';
 phases.set(phase,svg);return svg;
}
const spectrumCache=new WeakMap();
function spectrum(phase){
 if(!spectrumCache.has(phase))spectrumCache.set(phase,seq(24,(_,i)=>bunching(phase,i+1)));
 return spectrumCache.get(phase);
}
export function linePlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a,rows=lineReading(id,s,l);
 if(!rows)return null;
 const panel=(title,description,note,base,graphic)=>{
  const data=rect(479,9,221,224,pale,12)+rows.map(([k,v],i)=>{
   const y=34+i*72;
   return (i?line([[493,y-19],[684,y-19]]):'')+txt(497,y,k,ink,'start',14)+txt(497,y+27,v,[blue,teal,ink][i],'start',18,680);
  }).join('');
  return {title,description,note,svg:'<g>'+base+'</g>'+graphic+'<g>'+data+'</g>'};
 };
 const cycle=l('Position within one seed period','一个种子周期内的相对位置');
 const ensemble=l('32,768 simulated electrons per slice','每个切片模拟 32768 个电子');

 if(['seed1','shear','seed2','tail','m2'].includes(id)){
  const {base,curve}=axis([0,.25,.5,.75,1],[-9,-6,-3,0,3,6,9],cycle,'ΔE / σᴇ');
  const kick=id==='shear'?0:id==='seed1'?s.m1*3:id==='tail'?s.m1*6:s.m2*3;
  const pair={
   seed1:[l('Energy before density','先改变能量'),l('The pink curve is the energy change from the laser. The blue cloud has a finite initial energy spread.','粉线表示激光引起的能量变化。蓝色电子云本身有一定的能量分散。')],
   shear:[l('Fine energy bands','能量细条纹'),l('The vertical coordinate stays fixed as each electron moves horizontally by an amount proportional to its energy error. The phase wraps every cycle.','电子的纵坐标不变，横向移动量与能量偏差成正比。越过一个周期后从另一侧出现。')],
   seed2:[l('Bend without bunching','条纹弯曲，密度未变'),l('A second sinusoidal kick acts vertically. The same stripes now curve, ready for the second shear.','第二束光只改变纵坐标。已有的斜纹开始弯折，为下一次剪切创造条件。')],
   tail:[l('Rear slice only','只看尾部切片'),l('A short pulse writes this energy pattern into the rear slice. The front has not met a seed yet.','短光脉冲在尾部切片写下这一能量结构，束团前部尚未遇到种子光。')],
   m2:[l('A new cycle at 39.9 nm','新的 39.9 纳米周期'),l('Now follow the front slice. Its energy is modulated by light made in R1. This cycle spans one sixth of the initial UV wavelength.','转而观察前部切片。第一级辐射光调制它的能量，横轴覆盖的波长只有原紫外光的六分之一。')]
  }[id];
  return panel(...pair,ensemble,base,phaseSpace(s.slice)+(id==='shear'?'':curve(t=>kick*Math.sin(tau*t),id==='m2'?amber:pink,1.7)));
 }
 if(['echo','bunch6','bunch3'].includes(id)){
  const top=id==='echo'?3:6;
  const {base,x,y}=axis([0,.25,.5,.75,1],top===3?[0,1,2,3]:[0,2,4,6],cycle,l('Density / mean','密度 / 平均值'));
  const bins=density(s.slice,id==='echo'?170:120);
  const plot=Array.from(bins,(v,i)=>[x((i+.5)/bins.length),y(v)]);
  return panel(l('Where electrons gather','电子聚集在哪里'),
   id==='echo'?l('The teal pattern shows the 17th harmonic alone. The measured density of the simulated particles in blue includes the other harmonics as well.','青色曲线只表示第 17 次谐波。蓝线由模拟粒子直接计数，还包含其他谐波。'):
   l('The blue line counts electrons in each position bin. Narrow peaks contain many harmonics. The indicator on the right measures only the selected one.','蓝线表示按位置分组的电子密度。窄峰里包含许多谐波，右侧数值只计算选中的那一项。'),
   ensemble,base,line([[52,y(1)],[452,y(1)]],ink,1.1,'4 4')+line(plot,blue,1.85)+
   (id==='echo'?harmonicOverlay(s.slice,s.h,x,y):''));
 }
 if(id==='harmonic'){
  const {x,y,base}=axis([1,4,8,12,16,20,24],[0,.1,.2,.3,.4],l('Harmonic order','谐波阶次'),'bₕ');
  const spec=spectrum(s.slice),cursor=Math.min(17,Math.floor(s.f*22)+1);
  return panel(l('One pattern, many harmonics','一种密度分布，多个谐波'),
   l('For each harmonic h, average the unit phasors exp(ihθ) and take the magnitude. The highlight stops at the selected order.','逐阶计算单位相量 exp(ihθ) 的平均值，再取模。高亮停在辐射器选中的阶次上。'),
   l('Harmonic content of the simulated electron density','电子密度的谐波分解，未测量实际光谱'),base,
   spec.map((b,i)=>rect(x(i+1)-5.7,y(b),11.4,y(0)-y(b),cursor===i+1?pink:i===16?teal:blue)).join('')+
   txt(x(cursor),24,'h = '+cursor,pink,cursor<4?'start':'middle'));
 }
 if(id==='fresh'){
  const {x,y,base,curve}=axis([-200,-100,0,100,200],[0,.5,1],l('Toward the head / fs','向束头方向 / 飞秒'),l('Envelope','包络'));
  const pulse=(d,centre,r)=>Math.exp(-.5*((d-centre)/r)**2);
  return panel(l('The light gets ahead','光脉冲追上前部'),
   l('The grey line marks the spent slice. The blue one marks the fresh slice. The amber pulse moves between them while the electron bunch stays together.','灰线是已用过的切片，蓝线是未受扰动的切片。金色光脉冲从前者移动到后者，电子一直属于同一个束团。'),
   l('Relative time · schematic pulse width','相对时间 · 脉宽示意'),base,
   curve(t=>pulse(t,-100,31),'#91a5b8',3.7)+curve(t=>pulse(t,100,31),blue,3.7)+
   curve(t=>pulse(t,-100+s.delay,24),amber,2.7)+point(x(s.delay-100),y(1),amber));
 }
 if(id==='gain1'||id==='gain2'||id==='r1'){
  const initial=id==='r1',value=initial?s.r1:s.modules;
  const {x,y,base,curve}=axis(initial?[0,.5,1,1.5,2]:[0,1,2,3,4,5,6],[0,.25,.5,.75,1],l('Equivalent segments crossed','等效通过段数'),l('Relative power','相对功率'));
  const fn=initial?u=>u*u/4:photonGain,col=initial?amber:s.first?teal:purple;
  return panel(initial?l('A low-gain first stage','第一级保持低增益'):l('From gain to saturation','从增益到饱和'),
    initial?l('In this low-gain example the field from a prebunched beam increases with active length. Power grows as its square.','在这个低增益示例里，预聚束电子产生的场随有效长度增长，功率按长度的平方增长。'):
    l('The marker advances only in a magnetic segment. The growth rate drops close to saturation. The curve is illustrative.','标记只在磁阵内前进。接近饱和时，增长速率变小。曲线为增益过程示意。'),
    initial?l('Normalized to the R1 exit','按 R1 出口功率归一化'):id==='gain2'?l('Gold is an arbitrary constant R1 reference','金线是示意的恒定 R1 参考值'):l('Normalized gain model · no measured power','归一化增益模型 · 非实测功率'),base,
    (id==='gain2'?curve(()=>.174,amber,1.8):'')+curve(fn,col,3.1)+line([[x(value),y(0)],[x(value),y(fn(value))]],col,1.1,'3 3')+point(x(value),y(fn(value)),col));
 }
 if(id==='twoColour'){
  const {base,curve}=axis([0,39.9,79.8,119.7],[-1,0,1],l('Position / nm','位置 / 纳米'),l('Field component','电场分量'));
  const field=lambda=>t=>Math.cos(waveNumber(lambda)*(t-s.f*39.9));
  return panel(l('Three cycles inside one','一个周期里有三个短周期'),
   l('Within one 39.9 nm cycle there are three cycles at 13.3 nm. Both curves show the vertical field component, normalized separately.','39.9 纳米的一个周期里恰好有三个 13.3 纳米周期。两条曲线显示各自归一化的电场竖直分量。'),
   l('Phase and amplitudes illustrative · common axis','同轴传播 · 相位和振幅为示意'),base,curve(field(39.9),amber,3)+curve(field(13.3),purple,2.4,261));
 }
 const isFirst=id==='radiator1',d=s.route.devices[isFirst?2:4];
 const {x,y,base,curve}=axis([0,1,2,3,4,5],[-1,-.5,0,.5,1],l('Undulator periods','磁周期数'),isFirst?l('Horizontal orbit','水平轨迹'):l('Vertical orbit','竖直轨迹'));
 const z=clamp((s.x-d.a)/d.period,0,d.n);
 const w=t=>Math.sin(tau*t),u=z-Math.floor(z/5)*5;
 return panel(l('Light gains one wavelength','光每周期领先一个波长'),
  l('In each magnetic period the light advances one resonant wavelength relative to the electron. A new crest reinforces the field emitted upstream.','每经过一个磁周期，光相对电子前进一个共振波长。新的波峰与上游发出的波列同相增强。'),
  l('On axis · fundamental · orbit normalized','轴向基频 · 轨迹按摆幅归一化'),base,
  curve(w,blue,2.25,211)+line([[52,y(1)],[452,y(1)]],isFirst?teal:purple,2)+
  seq(5,(_,j)=>point(x(j+.25),y(1),isFirst?teal:purple,3.7)).join('')+point(x(u),y(w(u)),pink,5.3));
}
function harmonicOverlay(phase,h,x,y){
 const b=2*bunching(phase,h),arg=phase.angles[h];
 return line(seq(341,t=>[x(t),y(1+b*Math.cos(tau*h*t-arg))]),teal,2);
}
