import {chart,label,line,dot,teal,blue,orange,navy,grey} from './facility-chart.js';
import {PL as G,measure,scatter,hit,orders,interference,envelope,count,qAt,transmission,beamSize} from './pls-end.js';
import {lerp} from './pls-time.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:(a?.svg||'')+svg});
const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const rect=(x,y,w,h,c,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>';
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);



const langNote=l=>l('Illustration · synthetic counts','示意图 · 合成计数');
export function endPlot(stage,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,tilt,height,phase,order,scanX}=s;
 const m=measure(),note=langNote(l);
 if(i<=2||i>=5&&i<=9){
  const a=chart([0,6,12,18,24,30,36],[0,.2,.4,.6,.8],l('Model path / m','示意光程 / m'),l('Beam width / mm','束宽 / mm'));
  const h=x=>beamSize(x,'h')*1e3,v=x=>beamSize(x,'v')*1e3;
  let svg=a.curve(h,blue)+a.curve(v,teal)+label(402,23,l('Horizontal','水平'),blue)+label(559,23,l('Vertical','竖直'),teal);
  for(const x of [G.v.s,G.h.s])svg+=bar(a,x,0,x,.74,grey,1.3,'3 3');
  svg+=a.cursor(s.s,i===5?v(s.s):h(s.s),orange);
  return output(a,l('Two focusing directions','两个聚焦方向'),l('The mirrors act in sequence on the vertical and horizontal envelopes.','两块镜依次改变竖直和水平包络。'),l('Model envelope · detector widths from 9A','包络示意 · 探测面束宽取自 9A 规格'),svg);
 }
 if(i<=4){
  const a=chart([0,40,80,120,160],[0,10,20,30,40],l('Forward distance / mm','沿入射方向的距离 / mm'),l('Height / mm','高度 / mm'));
  const x=(G.b.p[0]-G.a.p[0])*1000;
  const y=q=>Math.min(31,q*31/x);
  const p=Math.max(0,Math.min(160,(s.focus[0]-G.a.p[0])*1e3));
  return output(a,l('Two Bragg reflections','两次布拉格衍射'),l('Two parallel crystal planes select a wavelength while restoring the original direction.','两块平行晶面选择波长，同时恢复原来的传播方向。'),l('Illustrative 31 mm lift','示例抬升量 31 mm'),
   a.curve(y,orange)+bar(a,0,0,27,27*Math.tan(G.bragg),blue,4)+bar(a,x-25,31-25*Math.tan(G.bragg),x+25,31+25*Math.tan(G.bragg),blue,4)+pt(a,p,y(p),teal));
 }
 if(i<=13){
  const r=i===13?45:300,angular=i===12;
  const a=chart(angular?[-2.5,-1.25,0,1.25,2.5]:[-r,-r/2,0,r/2,r],[0,.25,.5,.75,1],angular?'θ / mrad':l('Height / µm','高度 / µm'),l('Transmission','透射比例'));
  const y=x=>angular?transmission(0,x*.001):transmission(x*1e-6,0);
  const x=angular?tilt*1000:height*1e6;
  return output(a,l('Locate the aligned position','找到对准位置'),angular?l('The maximum marks the parallel setting.','峰顶对应基片平行于光束的角度。'):l('The surface crosses the beam centre at half transmission.','透射信号降至一半时，表面经过光束中心。'),l('Illustrative alignment scan','对准扫描示例'),a.curve(y,blue)+a.cursor(x,y(x),orange));
 }
 if(i<=15){
  const a=chart([.04,.08,.12,.16,.2],[0,20,40,60,80,100],l('Incidence / °','入射角 / °'),l('Footprint / mm','足迹长度 / mm'));
  const len=x=>.06/Math.sin(x*Math.PI/180),x=tilt*180/Math.PI;
  return output(a,l('A shallow angle stretches the beam','掠入射拉长光斑'),l('Only the segment below the dashed length fits on this model wafer.','虚线以下的照射长度才可完全落在示例基片上。'),'h / sin αᵢ',a.curve(len,blue)+bar(a,.04,39,.2,39,teal,1.8,'4 4')+(x>=.04?a.cursor(x,len(x),orange):''));
 }
 if(i<=17){
  let x=115,y=119,svg='';
  const q=phase;
  for(let j=0;j<18;j++){
   const u=x+25*Math.cos(j*q),v=y+25*Math.sin(j*q);
   svg+=line([[x,y],[u,v]],j%2?teal:blue,2.7)+dot(u,v,blue,2.8);x=u;y=v;
  }
  svg+=line([[115,119],[x,y]],orange,2.5,'5 3')+dot(115,119,orange,4);
  svg='<g transform="translate(311 80) scale(.35)">'+svg+'</g>'+label(356,32,'Δφ = '+(q/Math.PI).toFixed(2)+'π',blue);
  svg+=label(356,220,'|A|² / N² = '+interference(q/G.pitch).toFixed(3),orange);
  return output(null,l('Sum 18 complex amplitudes','叠加 18 个复振幅'),l('At a full turn each contribution points the same way. The resultant reaches its maximum.','相差整周时，各项指向相同方向，合成振幅最大。'),l('One vector per repeat','每个周期贡献一个矢量'),svg);
 }
 if(i<=20){
  const a=chart([0,1,2,3,4,5],[0,.25,.5,.75,1],'qᵧd / 2π',l('Relative intensity','相对强度'));
  const y=n=>envelope(n*G.q1),j=phase/(Math.PI*2);
  let svg=a.curve(y,teal,1.8)+line(sequence(721,u=>[a.X(5*u),a.Y(y(5*u)*interference(5*u*G.q1))]),blue,1.3);
  for(let n=1;n<=5;n++)svg+=bar(a,n,0,n,y(n),blue,5)+pt(a,n,y(n),blue,4);
  return output(a,l('Odd-order selection','奇数级的选择规律'),l('Green traces the two-domain envelope. Blue includes all 18 periods. The second order cancels.','绿色包络取自两个等宽微区，蓝线合入 18 个周期的干涉。二级峰在包络零点抵消。'),l('Equal widths · square-wave contrast','等宽 · 方波反差模型'),svg+a.cursor(j,s.strength,orange));
 }
 if(i<=24){
  const a=chart([-75,-50,-25,0,25,50,75],[0,10,20,30,40],l('Horizontal / mm','水平 / mm'),l('Vertical / mm','竖直 / mm'));
  let svg=rect(a.X(-2.76),a.Y(22.6),a.X(2.76)-a.X(-2.76),a.Y(0)-a.Y(22.6),navy,.49);
  for(const n of orders){
   const u=hit(scatter(n)),x=u.x*1e3,y=u.y*1e3;
   svg+=bar(a,x,10,x,31,teal,2)+pt(a,x,y,n===order?orange:blue,5)+label(a.X(x),a.Y(34),n);
  }
  return output(a,l('Where the orders land','各级衍射的落点'),l('Six orders clear the central stop. The brighter first-order spots lie about 12 mm either side of centre.','六个衍射级次都避开中央挡片。较亮的一级峰位于中心两侧约 12 mm 处。'),note,svg);
 }
 if(i<=27){
  const a=chart([11,11.5,12,12.5,13],[0,6000,12000,18000,24000],l('Detector x / mm','探测器横坐标 / mm'),l('Counts','计数'));
  if(i===27){
   const sample=x=>count(Math.round(x*.001/G.pixel)*G.pixel,G.row,s.exposure);
   const svg=a.curve(x=>sample(x).raw,blue,2.1)+a.curve(x=>{const q=sample(x);return lerp(q.raw,q.corrected,t);},teal,1.9);
   return output(a,l('Pixel response','像素响应'),l('Blue is the raw profile. Green removes dark offset and gain variation.','蓝色为原始计数，绿色逐步去除暗场偏置和增益差异。'),note,svg);
  }
  const raw=x=>count(x*.001,G.row,s.exposure).raw;
  const svg=a.curve(raw,blue,2)+a.curve(x=>count(x*.001,G.row,m.preview).raw,teal,2)+bar(a,11,23000,13,23000,orange,1.3,'5 4');
  return output(a,l('A short test exposure','短时试曝光'),l('Green shows the preview. Blue follows the selected exposure. The dashed line is the target.','绿色为试曝光，蓝色随选取曝光时长变化，虚线为目标值。'),note,svg);
 }
 if(i<=30){
  const mm=i===28,a=chart(mm?[-70,-35,0,35,70]:[-.9,-.6,-.3,0,.3,.6,.9],[0,1,2,3,4,5],mm?l('Detector x / mm','探测器横坐标 / mm'):'qᵧ / nm⁻¹','log₁₀ (1 + I)');
  const x=p=>mm?p.x*1e3:p.q,y=p=>Math.log10(1+p.value);
  let svg=line(m.profile.filter((p,j)=>Math.abs(p.x)<.07&&j%3===0).map(p=>[a.X(x(p)),a.Y(y(p))]),blue,1.84);
  if(i===30)for(const p of m.peaks)svg+=pt(a,x(p),y(p),p.n===order?orange:teal,4.7)+label(a.X(x(p)),a.Y(y(p))-12,p.n,teal);
  else{const u=mm?scanX*1e3:qAt(scanX,G.row).qy;svg+=bar(a,u,0,u,5,orange,1.5,'4 4');}
  return output(a,l('A horizontal cut','一条水平切线'),l('Residual features between the peaks come from the finite array and simulated counting fluctuations.','峰间细小结构来自有限周期数和模拟计数起伏。'),note,svg);
 }
 const a=chart([-5,-3,-1,0,1,3,5],[-.8,-.4,0,.4,.8],l('Signed order','带符号级次'),'qᵧ / nm⁻¹');
 const svg=a.curve(n=>n*s.slope,teal)+s.peaks.map(p=>pt(a,p.n,p.q,p.n===order?orange:blue,5.8)).join('');
 return output(a,l('Slope to spacing','从斜率到周期'),l('A fit through the origin yields the wavevector step per order. Invert that slope to recover the period.','过原点拟合给出每一级对应的波矢增量。用 2π 除以斜率得到周期。'),note+' · d = '+s.result.toFixed(3)+' nm',svg);
}
