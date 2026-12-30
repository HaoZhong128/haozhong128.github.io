import {chart,label,line,dot,teal,blue,orange,navy,grey} from './facility-chart.js';
import {SA as G,pressure,streak,traceStart,traceEnd,probeAt,powder,hit,recover,sensitivities} from './sac-end.js';
import {lerp} from './sac-time.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:(a?.svg||'')+svg});
const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const rect=(x,y,w,h,c,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>';
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);




export function endPlot(stage,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,energy,velocity,time,pressure:p,order,q}=s;
 const sim=l('Synthetic illustration','模拟示例');
 if(i<=2||i>=6&&i<=10){
  const a=chart([0,50,100,150,200,250,300],[0,1,2,3,4],l('Model path / m','示意光程 / m'),l('Location','所在区段'));
  let svg='';
  const loc=x=>x<43?1:x<90?2:x<178?3:4;
  for(const [j,x,y,en,zh]of [[1,4,43,'Front end','前端'],[2,43,90,'Optics','光学棚屋'],[3,90,178,'Hall','实验大厅'],[4,178,261.2,'EH5','EH5']]){
   svg+=bar(a,x,j,y,j,teal,5)+label(a.X((x+y)*.5),a.Y(j)-10,l(en,zh));
  }
  return output(a,l('From BL3 to EH5','从 BL3 到 EH5'),l('Follow the selected pulse to the dedicated laser experiment.','跟随选中的单发脉冲，前往专用的激光实验区。'),l('Model station positions · one pulse per target','站位示意 · 每个靶取一发脉冲'),svg+pt(a,s.s,loc(s.s),orange,6));
 }
 if(i<=5){
  const a=chart([56,58,60,62,64,66],[0,5,10,15,20],l('Path / m','光程 / m'),l('Height / mm','高度 / mm'));
  const y=x=>Math.max(0,Math.min(20,(x-G.a.s)*Math.sin(.004)*1e3));
  return output(a,l('A constant height offset','固定高度偏移'),l('Two reflections turn the beam through equal and opposite angles.','两次反射造成大小相等、方向相反的偏转。'),l('Vertical dimension enlarged','竖直方向放大'),a.curve(y,blue)+pt(a,G.a.s,0,teal)+pt(a,G.b.s,20,teal)+a.cursor(s.s,y(s.s),orange));
 }
 if(i<=12){
  const a=chart([0,.3,.6,.9,1.2,1.5],[0,.5,1,1.5],l('Distance to target / m','距靶距离 / m'),l('Envelope / mm','束宽 / mm'));
  const f=(x,j)=>lerp(j?.04:.01,j?1.4:1.2,Math.min(1,x/(j?.8:1.2)));
  const x=Math.min(1.5,G.C-s.s);
  return output(a,l('Focus in two directions','双向聚焦'),l('Green is the vertical direction. Blue is horizontal. The example uses a broader spot than the tightest possible focus.','绿色表示竖直方向，蓝色表示水平方向。本例采用比最小焦点更宽的光斑。'),sim,a.curve(x=>f(x,1),blue)+a.curve(x=>f(x,0),teal)+a.cursor(x,f(x,i===12),orange));
 }
 if(i<=14){
  let svg='';
  for(const [x,w,c,n]of [[47,307,orange,'27 µm'],[354,13,navy,''],[367,169,teal,'15 µm'],[536,5,blue,'']]){
   svg+=rect(x,77,w,89,c,.87);if(n)svg+=label(x+w*.5,61,n,c);
  }
  svg+=label(202,191,l('Polyimide','聚酰亚胺'),orange)+label(451,191,'CaSiO₃',teal)+label(603,120,'Al 200 nm',blue);
  return output(null,l('Cut through the target','靶层截面'),l('A thin adhesive joins the ablator to the mineral. A thin metal film reflects the optical probe.','薄胶层连接烧蚀层与矿物靶，背面薄金属膜反射光学探针。'),l('Al thickness enlarged','铝层厚度放大'),svg);
 }
 if(i<=17||i===22||i===23){
  const a=chart([3,7,11,15,19],[0,30,60,90,120],l('Drive energy / J','驱动能量 / J'),l('Estimated peak pressure / GPa','峰值压力估计 / GPa'));
  return output(a,l('Estimate the peak pressure','估算峰值压力'),l('For targets without a window the study used a fitted energy–pressure relation. Its uncertainty is omitted here.','对无窗口靶，论文使用能量与压力的经验拟合关系。此处略去拟合不确定度。'),'P ≈ 11.8 E⁰·⁷⁷',a.curve(pressure,blue)+a.cursor(energy,p,orange));
 }
 if(i<=19){
  let svg='';
  for(let j=0;j<=1;j++){
   const c=j?teal:blue,y=j?125:30;
   svg+=label(33,y+32,'V'+(j+1),c)+rect(59,y,574,58,navy,.09);
   // Peak positions for every second recorded column. Draw a new
   // stroke at each phase wrap instead of connecting opposite edges.
   for(let h=0;h<4;h++){
    let points=[],prev;
    function flush(){if(points.length>1)svg+=line(points,c,3.8);points=[];}
    for(let k=0;k<=240;k+=2){
     const p=streak[k].shifts[j];
     if(Math.abs(p-prev)>.5)flush();
     points.push([59+574*k/240,y+2+13.5*(h+p)]);prev=p;
    }
    flush();
   }
   const x=59+574*(time-traceStart)/(traceEnd-traceStart);
   svg+=line([[x,y-3],[x,y+61]],orange,2.9)+label(341,y+77,sensitivities[j].toFixed(3)+l(' km/s per fringe',' km/s 每条纹'),c);
  }
  svg+=label(77,226,'−0.24 ns',navy)+label(344,226,'t = '+time.toFixed(3)+' ns',orange)+label(610,226,'0.62 ns',navy);
  return output(null,l('Read across the streak record','沿时间轴读取条纹'),l('Both channels see one surface. The moving marker selects a column. Each period of vertical shift counts as one fringe.','两路记录同一表面。竖线选出同一时刻的两列像素，条纹沿竖直方向每移一个周期就计一条。'),sim,svg);
 }
 if(i===20){
  const a=chart([-.24,0,.2,.4,.62],[0,2,4,6,9],l('Relative to breakout / ns','相对冲击出射时刻 / ns'),l('Free-surface velocity / km s⁻¹','自由表面速度 / km s⁻¹'));
  const points=streak.map(p=>[a.X(p.time),a.Y(p.x)]);
  let svg=line(points,teal,3)+bar(a,0,0,0,9,navy,1.7,'4 3')+bar(a,time,0,time,9,grey,1.35);
  for(const m of s.record.candidates){
   const selected=m.integer===s.record.integer,c=selected?orange:grey;
   const delta=time<.37?1:-1;
   svg+=pt(a,time,m.x,c,selected?6:4)+label(a.X(time)+delta*62,a.Y(m.x)+4,'n='+m.integer+'  '+m.error.toFixed(3),c);
  }
  return output(a,l('Resolve the integer order','找出整条纹数'),l('Each label gives a trial whole-fringe count and the mismatch in channel two, in cycles. Orange marks the closest match. The curve comes from both synthetic records.','每个标签列出尝试的整条纹数和第二路的相位误差，误差以周期计。橙色为误差最小的解，曲线由两组合成条纹还原。'),l('Three trial orders, n = 0, 1, 2','仅试算 n = 0、1、2 三档整周数'),svg);
 }
 if(i===21){
  const a=chart([-36,-18,0,18,36],[0,.25,.5,.75,1],l('Probe delay / fs','探针相对时刻 / fs'),l('Relative X-ray intensity','X 射线相对强度'));
  return output(a,l('A 7 fs snapshot','7 fs 的结构快照'),l('The pulse centre passes the mineral centre at the chosen breakout time. The two blue endpoints delimit half maximum. This time axis is in femtoseconds.','示例设定冲击出射时，光脉冲中心正经过矿物靶中心。两枚蓝色端点标出半高全宽，此处时间单位已切换为飞秒。'),l('Gaussian pulse model','高斯脉冲示意'),a.curve(t=>probeAt(t).weight,teal)+bar(a,-3.5,.5,3.5,.5,blue)+pt(a,-3.5,.5,blue)+pt(a,3.5,.5,blue)+a.cursor(s.probe.fs,s.probe.weight,orange));
 }
 if(i===24){
  const project=(x,y,z)=>[330+70*x+32*z,128-57*y-25*z];
  let svg='';
  for(const i of [-1,1])for(const j of [-1,1]){
   for(const k of [-1,1])svg+=dot(...project(i,j,k),teal,6);
   for(const pair of [[project(i,j,1),project(i,j,-1)],[project(i,1,j),project(i,-1,j)],[project(1,i,j),project(-1,i,j)]])svg+=line(pair,grey,1.9);
  }
  for(const j of [0,1,2])for(const k of [-1,1]){
   const p=[0,0,0];p[j]=k;
   const q=project(...p);svg+=line([[330,128],q],navy)+dot(...q,'#be4957',6);
  }
  svg+=dot(330,128,orange,9)+label(535,75,'Ca × 8 × ⅛',teal)+label(535,119,'Si × 1',orange)+label(535,163,'O × 6 × ½','#be4957');
  return output(null,l('One formula unit per cell','一个晶胞的组成'),l('Eight shared corners, one central atom and six shared faces give CaSiO₃.','八个共享顶角、一个体心和六个共享面心合计为一个 CaSiO₃ 单元。'),l('Cubic perovskite hypothesis','立方钙钛矿假设'),svg);
 }
 if(i<=27){
  const a=chart([14,25,35,45,55,65,72],[1,1.5,2,2.5,3,3.5,4,4.5,5],'2θ / °','d / Å');
  const y=x=>G.lambda/(2*Math.sin(x*Math.PI/360));
  return output(a,l('Bragg spacing','布拉格晶面间距'),l('Shorter interplanar distances give larger scattering angles at a fixed photon energy.','固定光子能量时，晶面间距越小，散射角越大。'),'2d sin θ = λ',a.curve(y,blue)+powder.map(p=>pt(a,p.q,y(p.q),teal)).join('')+a.cursor(powder[3].q,y(powder[3].q),orange));
 }
 if(i<=29){
  const a=chart([-110,-55,0,55,110],[-110,-55,0,55,110],l('Across panel / mm','探测板横坐标 / mm'),l('Up panel / mm','探测板纵坐标 / mm'));
  const arc=(angle,c)=>line(sequence(87,u=>hit(angle,(u-.5)*95)).filter(p=>Math.abs(p.x)<G.width/2&&Math.abs(p.y)<G.height/2).map(p=>[a.X(1e3*p.x),a.Y(1e3*p.y)]),c);
  return output(a,l('A tilted detector','倾斜的探测平面'),l('Each arc traces one scattering angle. Its distance from the detector centre varies along the arc.','每条弧线对应一个散射角。沿同一条弧线移动，像素与探测器中心的距离会变化。'),l('Flat-panel geometry illustrative','平板几何示意'),powder.map(p=>arc(p.q,teal)).join('')+arc(q,orange));
 }
 const m=recover();
 if(i===32||i===33){
  const a=chart([0,2,4,6,8,10],[0,.2,.4,.6,.8,1],'h² + k² + l²','1 / d² (Å⁻²)');
  const svg=a.curve(x=>x/m.a**2,teal)+m.peaks.map((p,j)=>pt(a,p.m,1/(p.d*p.d),j===order?orange:blue,j===order?6:4)).join('');
  return output(a,l('Check a cubic lattice','核验立方晶格假设'),l('Under this assignment all six peak positions imply nearly the same cell edge.','在这一索引假设下，六个峰位给出的晶胞边长接近。'),sim+' · a = '+m.a.toFixed(4)+' Å',svg);
 }
 const a=chart([14,25,35,45,55,65,72],[0,200,400,600,800,1000],'2θ / °',l('Mean counts','平均计数'));
 const v=m.ordered.line.map((a,j)=>lerp(m.glass.line[j].I,a.I,s.crystal));
 let svg=line(m.ordered.line.map((p,j)=>[a.X(p.q),a.Y(v[j])]),blue,2.13);
 if(i===31)svg+=m.peaks.map(p=>label(a.X(p.q),a.Y(p.I)-10,p.id,teal)).join('');
 if(i<=31)svg+=bar(a,q,0,q,950,orange,1.76,'4 4');
 return output(a,l('Azimuthal average','方位角平均'),i===35?l('The simplified release view blends two synthetic end states.','此处将两个合成端态插值，简化表示卸载过程。'):l('A narrow line on a broad background indicates a crystalline contribution.','宽背景上出现窄峰，提示存在晶体贡献。'),sim,svg);
}
