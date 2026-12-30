import {chart,teal,orange,violet,blue,navy,grey,hot,label,dot,line} from './facility-chart.js';
import {BL,CU,phase,crystal,windowK,signal,energy,damping} from './ssrl-end.js';
const out=(title,description,note,svg)=>({title,description,note,svg});
const seg=(a,x,y,r,q,c,w=2,d='none')=>line([[a.X(x),a.Y(y)],[a.X(r),a.Y(q)]],c,w,d);
const list=(a,data,x,y,c,w=2.3)=>line(data.map(m=>[a.X(x(m)),a.Y(y(m))]),c,w);
export function endPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,m,cr,data,trial}=s;
 const sim=l('Synthetic foil · one Cu shell','合成铜箔，单壳层模型'),eu=l('Energy / eV','能量 / eV'),ku='k / Å⁻¹';
 const es=[8840,8979,9150,9350,9550,9730],ks=[3,5,7,9,11,14],yr=[0,.25,.5,.75,1];
 if(i<4){
  const a=chart([0,5,10,15,20],[-80,-40,0,40,80],l('Position / m','位置 / m'),l('Horizontal offset / mm','横向偏离 / mm'));
  let svg=a.svg;
  for(const j of [-1,0,1])svg+=seg(a,0,0,j<0?20:13.5,j<0?-80:54*j,j<0?teal:j===0?violet:orange,j<0?3.2:1.9)+label(a.X(15.5),a.Y(54*j)+5,['4-1','4-2','4-3'][j+1]);
  svg+=dot(a.X(s.s),a.Y(-4*s.s),blue);
  return out(l('Select a wing of the fan','取辐射扇的一翼'),l('The colored routes feed three distinct experimental stations.','不同颜色表示去往三个实验站的路径。'),l('Side angles illustrative · transverse offsets enlarged','侧向角度示意，横向偏移放大'),svg);
 }
 if(i<10){
  const a=chart(es,[21.6,21.7,21.8,21.9],eu,l('Exit height / mm','出射高度 / mm'));
  return out(l('Parallel rays, changing height','方向平行，高度改变'),l('The normal gap between two crystal planes stays fixed during this scan.','本例扫描中，两晶面法向间距保持不变。'),l('Example gap · 11.6 mm','示例间距 11.6 mm'),a.svg+a.curve(e=>1000*crystal(e).height,teal)+a.cursor(m.e,1000*cr.height,orange));
 }
 if(i<13||i>=23&&i<=27){
  const a=chart(es,[0,.3,.6,.9,1.2],eu,l('Relative chamber signals','电离室相对读数'));
  const u=q=>(q.I0-237)/1860000,v=q=>(q.I1-143)/(.864*1860000);
  let svg=a.svg+list(a,data.raw,q=>q.e,u,blue,1.5)+label(386,22,'I₀',blue);
  if(i>=23)svg+=list(a,data.raw,q=>q.e,v,violet,1.8)+label(476,22,'Iₜ',violet);
  if(i>=26)svg+=list(a,data.raw,q=>q.e,q=>q.ratio,orange)+label(572,22,'T',orange);
  if(i>=26)svg+=a.cursor(m.e,m.ratio,orange)+dot(a.X(m.e),a.Y(u(m)),blue,3.8)+dot(a.X(m.e),a.Y(v(m)),violet,3.8);
  return out(l('Incident and transmitted flux','入射与透射通量'),l('Compare the shared intensity fluctuations with the gain-corrected ratio.','对照两个通道的共同起伏与校正增益后的比值。'),l('Simulated charge counts · arbitrary units','模拟电荷计数，任意单位'),svg);
 }
 if(i===13||i===14||i===28||i===29){
  const a=chart(es,[0,.5,1,1.5,2],eu,'μt');
  let svg=a.svg+list(a,data.raw,q=>q.e,q=>q.mu,blue)+seg(a,8979,0,8979,2,orange,1.4,'5 4')+label(196,22,'8979 eV',orange);
  if(i===29)svg+=list(a,data.raw,q=>q.e,q=>q.bg,teal,2)+label(474,22,l('Smooth reference','平滑参照'),teal);
  svg+=a.cursor(m.e,m.mu,hot);
  return out(l('Cu K-edge optical depth','铜 K 边光学厚度'),l('A smooth step and a decaying oscillation represent the absorption edge and EXAFS.','平滑台阶和衰减振荡分别表示吸收边及扩展精细结构。'),sim,svg);
 }
 if(i===15||i===16){
  const a=chart([0,2,4,6,8,10,12,14],[0,200,400,600,800],ku,'E − E₀ / eV');
  return out(l('From excess energy to wave number','过剩能量与波数'),l('A uniform k step corresponds to a wider energy step as k grows.','同样的波数步长，在高波数时对应更大的能量间隔。'),sim,a.svg+a.curve(k=>energy(k)-8979,blue)+a.cursor(m.k,energy(m.k)-8979,orange));
 }
 if(i>=17&&i<=21){
  const a=chart([3,4,5,6,7],[-1,-.5,0,.5,1],ku,'sin(2kR + δ)');
  const w=k=>Math.sin(2*k*CU.R+phase(k));
  return out(l('Phase at the absorbing atom','吸收原子处的相位'),l('Positive values raise the absorption relative to the smooth baseline.','正值意味着吸收相对于平滑背景增加。'),sim,a.svg+a.curve(w,teal)+seg(a,3,0,7,0,navy,1)+a.cursor(m.k,w(m.k),orange));
 }
 if(i===22){
  const a=chart(ks,yr,ku,'exp(−2σ²k²)');
  const X=a.X(11.3),Y=a.Y(.69),R=39;
  const phaseFan=s.spread.angles.map(v=>line([[X,Y],[X+R*Math.cos(v),Y-R*Math.sin(v)]],violet,1.35)).join('');
  const coherent=line([[X,Y],[X+R*s.spread.coherent,Y]],orange,4)+dot(X+R*s.spread.coherent,Y,orange,4);
  const unitCircle='<circle cx="'+X+'" cy="'+Y+'" r="'+R+'" fill="#f7faff" stroke="#c9d6e1"/>';
  return out(l('High-k damping','高波数衰减'),l('Violet shows twelve example phase shifts 2kΔR. The orange vector gives the Gaussian mean. More angular spread leaves less coherent amplitude.','紫线表示十二个距离样本各自带来的相移 2kΔR，橙线表示高斯分布的平均振幅。相位越分散，叠加后的振幅越小。'),'σ² = 0.0072 Å²',a.svg+a.curve(k=>damping(k),teal)+unitCircle+phaseFan+coherent+a.cursor(m.k,damping(m.k),hot));
 }
 if(i<=32){
  const a=chart(ks,i===30?[-.26,-.13,0,.13,.26]:[-3,-1.5,0,1.5,3],ku,i===30?'χ(k)':'k²χ(k)');
  const y=i===30?q=>q.chi:q=>q.weighted;
  let svg=a.svg+list(a,data.data,q=>q.k,y,i===32?violet:blue,i===32?1.45:2.1);
  if(i===32)svg+=list(a,data.data,q=>q.k,q=>q.v,teal)+label(428,22,l('After taper','加窗后'),teal);
  return out(l('A finite oscillation train','有限长度的振荡序列'),l('The last 221 energies use equal k steps. The chamber signals come from the same scan.','同一次扫描的最后 221 个能量点按波数等间隔采集，采用同一对电离室的读数。'),sim,svg+a.cursor(m.k,y(m),hot));
 }
 const a=chart([1,1.5,2,2.5,3,3.5,4,4.5],[0,2,4,6,8],l('Trial radius / Å','试探半径 / Å'),l('Transform magnitude','变换幅值'));
 let svg=a.svg+list(a,data.naive.grid,x=>x.r,x=>x.A,violet)+label(334,22,l('Raw','未校正')+' · '+data.naive.peak.toFixed(3),violet);
 if(s.corrected)svg+=list(a,data.cal.grid,x=>x.r,x=>x.A,teal)+label(562,22,l('Corrected','相位校正')+' · '+data.cal.peak.toFixed(3),teal);
 svg+=seg(a,CU.R,0,CU.R,7.39,orange,1.6,'5 4')+a.cursor(trial.r,trial.A,s.corrected?teal:violet);
 return out(l('The effect of scattering phase','散射相移对峰位的影响'),l('The dashed line shows the Cu–Cu distance used to generate these data.','虚线标出生成这组数据时设定的铜原子间距。'),l('Analytic phase model · no measured spectrum','解析相位模型，数据为合成谱'),svg);
}
