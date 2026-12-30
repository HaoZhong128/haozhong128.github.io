import {chart,label,line,dot,teal,blue,violet,orange,navy,grey} from './facility-chart.js';
import {AR as G,braggAt,cycleIndex,seriesData,spectrum,holeSignal,shiftSignal,fit,occupation} from './ar-end.js';
import {lerp} from './pf-time.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:(a?.svg||'')+svg});
const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const rect=(x,y,w,h,c,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>';
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);


const exp=(x,v,width)=>Math.exp(-.5*((x-v)/width)**2);
const arrow=(x,y,u,v,c)=>line([[x,y],[u,v]],c,3)+line([[u-9*Math.sign(u-x),v-6],[u,v],[u-9*Math.sign(u-x),v+6]],c,3);
export function endPlot(stage,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,energy,delay,frame}=s;
 const sim=l('Illustration with synthetic data','示意图与合成数据'),src=l('Path from U36 / m','距 U36 的光程 / m');
 if(i===0||i===24){
  const a=chart([-2,0,2,4,6,8],[0,.5,1],l('Turn index','相对圈次'),l('Pulse train','脉冲序列'));
  let svg='';
  for(let j=-2;j<=8;j++){
   if(i===24&&(j===-1||j===0))svg+=rect(a.X(j)-12,39,24,155,j?teal:violet,.13);
   svg+=bar(a,j,0,j,.59,orange,4)+pt(a,j,.59,orange);
   if(i===24&&j%cycleIndex===0)svg+=bar(a,j,.76,j,1,violet,5);
  }
  svg+=a.cursor(i===24?s.gate.turn:lerp(-2,8,t),.22,blue);
  return output(a,l('The single-bunch clock','单束团时钟'),i?l('Shaded gates take a reference one turn before the pumped probe. Violet marks the UV pump.','阴影门分别读取激发前一圈的参考与激发后的探针，紫色为泵浦。'):l('One pass of the bunch produces one pulse at this beamline.','束团每经过一次波荡器，这条光束线就收到一个脉冲。'),l('1 turn ≈ 1.26 µs · UV cadence illustrative','每圈约 1.26 µs · 紫外激发频率为示例'),svg);
 }
 if(i<4||i===9||i===10){
  const a=chart([0,10,20,30,40],[-4,-2,0,2,4],src,l('Beam half-width / mm','光束半宽 / mm'));
  const W=x=>x<G.m1.s?.12*x:lerp(G.m1.s*.12,.25,(x-G.m1.s)/(G.C-G.m1.s));
  const z=Math.min(40,s.s);
  let svg=a.curve(x=>W(x),blue)+a.curve(x=>-W(x),blue);
  for(const x of [12,16,21.85,33.38])svg+=bar(a,x,-4,x,4,grey,2,'4 4');
  return output(a,l('The horizontal envelope','水平束流包络'),l('Follow the ray bundle through the front end to the focusing mirror.','追踪光束怎样穿过前端并到达聚焦镜。'),l('Synthetic fan · focus at 40.9 m','示例光扇 · 40.9 m 处聚焦'),svg+a.cursor(z,W(z),orange));
 }
 if(i<=5){
  const a=chart([11204,11212,11220,11228,11236],[10.13,10.14,10.15,10.16,10.17],l('Photon energy / eV','光子能量 / eV'),'θ / °');
  const deg=x=>braggAt(x)*180/Math.PI;
  return output(a,l('The Si(111) setting','Si(111) 晶体角度'),l('A higher energy requires a smaller angle. Both crystals rotate together.','能量越高，所需角度越小。两块晶体同步旋转。'),'2d sin θ = hc / E',a.curve(deg,blue)+a.cursor(energy,deg(energy),orange));
 }
 if(i<=8){
  const a=chart([32,34,36,38,40],[28,36,44,52,60,68],src,l('Ray height / mm','光线高度 / mm'));
  const h=x=>1000*G.mirrors.slice(2).reduce((w,m)=>w+Math.max(0,x-m.s)*(m.out[1]-m.d[1]),.032);
  return output(a,l('The three reflections','三次反射'),l('M₁ focuses the beam. M₂ and M₃ preserve its final direction with a small offset.','M₁ 负责聚焦，M₂ 和 M₃ 引入微小偏移并恢复传播方向。'),l('Model cut-off angle · vertical scale enlarged','截止镜角度为示例 · 纵向放大'),a.curve(h,blue)+G.mirrors.slice(2).map((m,j)=>label(a.X(m.s),a.Y(h(m.s))-14,'M'+(j+1))).join('')+a.cursor(s.s,h(s.s),orange));
 }
 if(i<=12){
  const a=chart([-500,-300,-100,100,300,500],[0,.5,1],l('Time / ps','时间 / ps'),l('Intensity','相对强度'));
  const y=x=>exp(x,delay*1e3,100/2.355);
  return output(a,l('Move the probe past time zero','让探针跨过零延迟'),l('The UV pulse sets zero. The orange X-ray pulse probes a finite time interval.','紫外脉冲定义时间零点，橙色 X 射线脉冲探测有限的时间区间。'),l('UV width exaggerated · X-ray FWHM ≈ 100 ps','紫外脉宽夸大 · X 射线半高全宽约 100 ps'),a.curve(x=>exp(x,0,6),violet)+a.curve(y,orange)+pt(a,delay*1000,1,orange));
 }
 if(i<16){
  const x=i<15?0:t;
  return output(null,l('One transfer, two descriptions','一次转移的两种描述'),l('The electron and the vacancy move in opposite directions across the interface.','电子与空穴跨界面运动的方向相反。'),l('Schematic levels · positions enlarged','能级示意 · 原子位置放大'),
   rect(62,31,241,179,blue,.07)+rect(377,31,241,179,teal,.08)+label(181,58,'TiO₂',blue)+label(500,58,'IrOₓ',teal)+
   arrow(491,94,184,94,blue)+arrow(184,162,491,162,orange)+dot(lerp(491,184,x),94,blue,9)+dot(lerp(184,491,x),162,orange,9)+
   label(340,82,'e⁻',blue)+label(340,191,'h⁺',orange));
 }
 if(i<=17||i>=29){
  const short=i<18,a=chart(short?[0,15,30,45,60,75,90]:[0,200,400,600,800,1000],[0,.25,.5,.75,1],l('Delay / ns','延迟 / ns'),l('Relative population','剩余比例'));
  let svg='';
  for(const j of [0,1]){
   const c=j?teal:orange,y=x=>short?occupation(x,j):fit[j].amplitude*Math.exp(-x/fit[j].tau);
   if(i!==29)svg+=a.curve(y,c,2.3);
   if(!short)for(const q of seriesData[j].slice(0,i===29?frame+1:undefined))svg+=pt(a,q.t,q.value,c,3.5);
   if(i!==29)svg+=pt(a,delay,y(delay),c,5);
   svg+=label(355+167*j,23,j?'TiO₂:N,F':'TiO₂',c);
  }
  if(i>=30)svg+=bar(a,0,1/Math.E,1e3,1/Math.E,navy,1,'5 4')+label(622,a.Y(1/Math.E)-6,'1/e');
  return output(a,l('Holes remaining on IrOₓ','留在 IrOₓ 上的空穴'),l('At a given delay the doped sample retains more holes. The reference levels used to create the synthetic traces are 27 ns and 420 ns.','同一延迟下，共掺杂样品保留更多空穴。合成曲线采用 27 ns 与 420 ns 作为参考寿命。'),sim,svg);
 }
 if(i<22){
  const y=[181,115,45],n=['2p₃⁄₂','3d₅⁄₂','5d'];
  let svg=y.map((v,j)=>label(146,v+6,n[j])+line([[193,v],[539,v]],navy,2)).join('');
  svg+=line([[290,181],[290,45]],orange,3)+line([[441,115],[441,181]],teal,3);
  svg+=dot(290,lerp(181,45,i<19?0:i===19?t:1),blue,8)+dot(441,lerp(115,181,i<20?0:i===20?t:1),blue,8);
  svg+=label(290,25,'Ir L₃',orange)+label(441,207,'Ir Lα₁',teal);
  return output(null,l('Core excitation and relaxation','内层激发与退激'),l('A 2p electron moves up to 5d. A 3d electron falls into the vacancy, emitting fluorescence.','2p 电子跃迁至 5d，随后 3d 电子填补内层空穴并发射荧光。'),l('Levels drawn schematically · one radiative branch','能级示意 · 展示一种辐射分支'),svg);
 }
 if(i<=23){
  const a=chart([0,40,80,120,160,200,240],[-20,-10,0,10,20],l('Path / mm','路径 / mm'),l('Position / mm','横向位置 / mm'));
  let svg=bar(a,0,0,124,0,teal,3)+bar(a,0,0,37,5,orange)+bar(a,0,0,37,-5,orange);
  for(let j=-5;j<=5;j++)svg+=bar(a,29,(j+.5)*3.2,80,(j+.5)*3.2,grey,2);
  svg+=rect(a.X(118),44,a.X(130)-a.X(118),149,teal,.21);
  svg+=line(sequence(100,u=>[a.X(145+u*95),a.Y(14*Math.cos(u*Math.PI*7))]),blue);
  return output(a,l('Follow the detector arm','沿探测臂观察'),l('Accepted fluorescence reaches a scintillator. Secondary electrons then multiply at successive electrodes.','通过狭缝的荧光到达闪烁体，次级电子在后续各级电极上倍增。'),l('Detector layout illustrative','探测器结构示意'),svg);
 }
 if(i===25){
  const {I0,I1,ref,signal}=s.data;
  const a=chart([1,2,3],[0,1,2,3,4],l('Correction step','校正步骤'),l('Relative signal','相对信号'));
  let svg='';
  for(const [j,r] of [[0,[I0,I0-.003,ref]],[1,[I1,I1-.003,signal]]]){
   r.forEach((h,k)=>{if(k>Math.min(2,Math.floor(3*t)))return;const x=a.X(1+k)+(j?12:-12);svg+=rect(x-8,a.Y(h),16,a.Y(0)-a.Y(h),j?orange:teal,.83);});
  }
  return output(a,l('Scale each gate separately','分别归一化两个时间窗'),l('First read the raw signal, then subtract the baseline and divide by the incident flux.','先记录原始信号，再扣除基线，最后除以对应的入射通量。'),sim,svg);
 }
 const a=chart([11204,11212,11220,11228,11236],[-.03,-.015,0,.015,.03],l('Photon energy / eV','光子能量 / eV'),'Δμ');
 const y=i===27?shiftSignal:i===28?holeSignal:spectrum;
 let svg=a.curve(spectrum,orange)+a.cursor(energy,y(energy),teal);
 if(i!==26)svg+=a.curve(y,teal);
 return output(a,l('Ir L₃ difference spectrum','铱 L₃ 差谱'),i===26?l('Subtract the unpumped spectrum after normalization.','归一化之后，逐点减去未激发的参考谱。'):i===27?l('Green shows the contribution of a shift to higher energy. Orange shows the combined response.','绿色显示向高能方向移动产生的贡献，橙色为总信号。'):l('Green shows the extra 5d hole component. Orange includes the shift as well.','绿色显示新增的 5d 空穴贡献，橙色还叠加了位移信号。'),sim,svg);
}

