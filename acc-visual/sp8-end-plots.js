import {chart,teal,orange,violet,blue,navy,grey,hot,label,dot,line} from './facility-chart.js';
import {BP as G,NFS as F,endPort,intensity,amplitude,phase,envelope,predicted,binTime,binOf,pulseHeight,risingEdge,threshold,transit} from './sp8-end.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:a.svg+svg});
const seg=(a,x,y,r,q,c,w=2,d='none')=>line([[a.X(x),a.Y(y)],[a.X(r),a.Y(q)]],c,w,d);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);
const list=(a,p,c,w=2)=>line(p.map(([x,y])=>[a.X(x),a.Y(y)]),c,w);
export function endPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,fit:f,time,data,m,gate}=s;
 const delay=l('Delay / ns','延迟 / ns'),rate=l('Relative intensity','相对强度'),times=[0,60,120,180,240,300],z=[0,.25,.5,.75,1];
 const sim=l('Simulated thin absorber','模拟薄吸收体'),split=l('Splitting / neV','能级差 / neV');
 if(i<=2){
  const a=chart([-400,0,400,800,1200,1600],z,delay,l('Pulse position','脉冲位置'));
  let svg=seg(a,0,0,0,1,orange,4);
  for(let j=0;j<10;j++)svg+=seg(a,1486+11.8*j,0,1486+11.8*j,.42,blue,1.38);
  svg+=seg(a,0,.81,1486,.81,teal,2.2)+label(a.X(743),a.Y(.86),'1486 ns',teal);
  if(i===1)svg+=pt(a,time,.81,orange);
  return output(a,l('An isolated bunch','孤立束团'),l('The 300 ns measurement ends before the next part of the train reaches the undulator.','300 ns 的测量窗口结束时，后续束团列还未到达波荡器。'),l('H mode · normalized markers','H 模式 · 高度示意'),svg);
 }
 if(i<=4){
  const a=chart([0,30,60,90,120,150],[0,10,20,30,40],l('Distance along x / mm','沿 x 方向距离 / mm'),l('Height / mm','高度 / mm'));
  const d=(G.h2.p[0]-36)*1e3,u=Math.max(0,Math.min((endPort(s.s)[0]-36)*1e3,150));
  return output(a,l('A parallel exit','平行出射'),l('The two Si(111) reflections leave a vertical offset, shown as 30 mm in the model.','两次 Si(111) 反射产生竖直高度差，模型中取 30 mm。'),l('Model geometry','几何示意'),list(a,[[0,0],[d,30],[150,30]],blue,3)+a.cursor(u,Math.min(1,u/d)*30,orange));
 }
 if(i<=10){
  const a=chart([-10,0,10,20,30,40,50,60],[-60,-30,0,30,60],l('Horizontal / mm','横向 / mm'),l('Relative height / mm','相对高度 / mm'));
  const loc=p=>[(p[0]-G.col.p[0])*1e3,(p[1]-.03)*1e3];
  const q=G.mirrors.slice(2,6).map(m=>loc(m.p));
  const p=loc(endPort(Math.max(G.col.s-.01,Math.min(G.exit.s+.016,s.s))));
  return output(a,l('Two nested channels','两组嵌套沟道'),l('The steep inner segment travels to the left, then the beam turns towards the exit again.','内层最陡的一段向左折返，随后光束再次转向出口。'),l('Illustrative separations','间隔为示意值'),list(a,[[-10,0],...q,[60,0]],navy,2.6)+q.map(([x,y],j)=>pt(a,x,y,j===1||j===2?hot:blue)).join('')+pt(a,...p,orange,6));
 }
 if(i===11||i===36){
  const a=chart([0,1,2,3,4,5,6,7],[0,1,2,3],'log₁₀(ΔE / neV)',l('Energy scales','能量尺度'));
  const entries=[[F.linewidth,l('Natural width','自然线宽'),teal],[i===11?F.split:f.d,l('Doublet','双线间距'),hot],[3.5e6,l('HRM width','通光带宽'),blue]];
  let svg='';
  entries.forEach(([v,k,c],j)=>{
   const x=Math.log10(v),y=j+.5;
   svg+=seg(a,0,y,x,y,c,5)+pt(a,x,y,c)+label(a.X(x)+(j===2?-12:12),a.Y(y)-9,k,c,j===2?'end':'start');
  });
  return output(a,l('Widths on a logarithmic scale','对数坐标上的能标'),l('The optics pass both transitions. Timing reveals their separation within that broad band.','光学带宽包含两条跃迁。时间谱揭示带宽内更小的能量间隔。'),sim,svg);
 }
 if(i<=15){
  const a=chart([0,1,2,3],[0,.25,.5,.75,1],l('From mirror / m','距反射镜距离 / m'),l('Relative size','相对光斑尺寸'));
  const u=Math.min(3,Math.max(0,s.s-G.glass.s));
  return output(a,l('The NRS1 waist','NRS1 束腰'),l('The representative focal spot is wider horizontally than vertically. Both profiles share a waist plane.','代表性焦斑水平比竖直更宽。两个方向在同一位置形成束腰。'),l('Envelope schematic','包络示意'),a.curve(x=>1-.95*x/3,blue)+a.curve(x=>.7-.675*x/3,teal)+a.cursor(u,1-.95*u/3,orange));
 }
 if(i<=18){
  const a=chart([-100,-50,0,50,100],z,l('Offset / neV','偏离中心 / neV'),rate);
  const u=F.split*.5*(i===16?0:i===17?t:1);
  const lor=(x,c)=>1/(1+(2*(x-c)/F.linewidth)**2);
  return output(a,l('Two resonant components','两条共振线'),l('The line pair is drawn relative to a common energy origin. The separation is an illustrative input.','两条共振线以共同的中心能量为原点。间隔为模型输入。'),sim,a.curve(x=>lor(x,u),hot,2.5,404)+a.curve(x=>lor(x,-u),blue,2.2,404));
 }
 if(i<=24){
  const a=chart(times,z,delay,rate),one=i===20;
  const q=t=>one?envelope(t):intensity(t,F.split,i===21||i===22?1:F.contrast);
  return output(a,one?l('Natural decay','自然衰减'):l('Forward intensity','前向强度'),one?l('At 141 ns the population has dropped to about 37%.','141 ns 时，激发态数目降至初始值的约 37%。'):l('The dashed line is the natural envelope. Relative phase modulates the delayed intensity below it.','虚线为自然衰减包络。相对相位使其下方的延迟强度发生调制。'),sim,
   line(Array.from({length:151},(_,j)=>[a.X(2*j),a.Y(envelope(2*j))]),blue,1.6,'5 4')+a.curve(q,teal,2.6,257)+a.cursor(time,q(time),orange));
 }
 if(i<=26){
  const a=chart([0,.25,.5,.75,1],[0,5,10,15,20,25],l('From photon to signal','从光子到信号'),l('Carrier markers','载流子示意数'));
  const x=i===25?Math.min(.5,.5*(s.photonS-(G.face-.039))/.03994):.5+.5*t;
  const q=x=>x<.5?0:1+22*(Math.exp(3*(2*x-1))-1)/(Math.exp(3)-1);
  return output(a,l('Absorption and multiplication','吸收与倍增'),l('No carriers appear before absorption. Each marker stands for many carriers. The rising curve illustrates avalanche multiplication.','光子被吸收后才出现载流子，每个标记代表许多载流子。上升曲线示意雪崩倍增。'),l('Schematic population','数量示意'),a.curve(q,blue)+seg(a,.5,0,.5,25,orange,1.5,'4 4')+a.cursor(Math.max(x,0),s.carriers,teal));
 }
 if(i===27){
  const a=chart([0,1,2,3,4,5],z,l('Relative time','相对时间'),l('Pulse height','脉冲幅度'));
  return output(a,l('Event timing','事件定时'),l('Tag the first threshold crossing and subtract the common flight time to obtain the sample delay.','记录前沿第一次越过阈值的时刻，减去共同的飞行时间得到样品延迟。'),l('Flight time','飞行时间')+' ≈ '+transit.toFixed(3)+' ns',a.curve(pulseHeight,blue)+seg(a,0,threshold,5,threshold,orange,1.5,'4 4')+a.cursor(5*t,pulseHeight(5*t),teal)+(s.received?pt(a,risingEdge,threshold,teal,6):''));
 }
 if(i<=29){
  const a=chart([0,80,160,240,320],[0,1,2,3,4],delay,'log₁₀(1 + N)');
  const sig=t=>Math.log10(1+2400*Math.exp(-t/2.65)+360*intensity(t));
  return output(a,l('Timing gate','延迟时间门'),l('Move the two edges. Blue example tags pass the gate, pink tags are rejected. The upper endpoint is excluded.','移动两侧时间门。蓝色示例时刻通过门选，粉色被拒绝。到达时间等于上限时也排除。'),l('Eight sample tags','八个示例时刻'),a.curve(sig,teal,2.3,253)+seg(a,gate,0,gate,4,hot)+seg(a,s.upper,0,s.upper,4,orange)+s.samples.map(({x,accept},j)=>pt(a,x,.35+j%2*.34,accept?blue:hot)).join(''));
 }
 if(i===33||i===34){
  const coarse=i===33;
  const a=chart(coarse?[25,50,75,100,125,155]:[74.4,74.7,75,75.3,75.6],coarse?[0,20,40,60,80]:[10,10.5,11,11.5,12,12.5],split,l('RMS residual','均方根残差'));
  return output(a,l('Find the best agreement','寻找最佳拟合'),l('A lower curve means a smaller typical difference between predicted and binned counts.','曲线越低，说明预测值和分箱计数间的典型偏差越小。'),sim,list(a,(coarse?data.sweep:data.fine).slice(0,s.steps).map(q=>[q.d,q.err]),teal)+a.cursor(f.d,f.err,orange)+pt(a,s.best.d,s.best.err,blue));
 }
 const a=chart(times,[0,100,200,300,400,500],delay,l('Counts / 2 ns','每 2 ns 计数'));
 const bins=new Uint16Array(F.n);
 if(i===30){for(let j=0;j<m;j++)bins[binOf(data.hits[j].t)]++;}
 else data.hist.forEach((h,j)=>bins[j]=h.y);
 let svg='';
 for(let j=0;j<F.n;j++){
  if(!bins[j])continue;
  svg+=seg(a,binTime(j),0,binTime(j),bins[j],s.highlight===j?orange:blue,2.47);
 }
 if(i>=32)svg+=list(a,Array.from({length:281},(_,j)=>[j+20,predicted(f,j+20)]),orange,2.5);
 if(i===32)svg+=list(a,Array.from({length:141},(_,j)=>[20+2*j,F.background+f.u*envelope(20+2*j)]),teal,2);
 if(i===35)svg+=seg(a,f.period,365,2*f.period,365,teal,3)+label(a.X(1.5*f.period),a.Y(390),f.period.toFixed(2)+' ns',teal);
 return output(a,l('Accumulated time spectrum','累积时间谱'),l('Blue marks accepted counts. The model assumes a thin sample and a single quadrupole splitting.','蓝色标出窗口内的计数。模型假设样品足够薄，只有一组四极分裂。'),sim,svg);
}
