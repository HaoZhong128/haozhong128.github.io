import {chart,teal,orange,violet,blue,navy,grey,hot,label,dot,line} from './facility-chart.js';
import {LA as G,science as F,whiteSlit,acceptWhite,reflection,residual,dot as scalar} from './ssrf-end.js';
const out=(title,description,note,svg)=>({title,description,note,svg});
const seg=(a,x,y,r,q,c,w=2,d='none')=>line([[a.X(x),a.Y(y)],[a.X(r),a.Y(q)]],c,w,d);
const rect=(x,y,w,h,c)=>'<rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+w.toFixed(2)+'" height="'+h.toFixed(2)+'" fill="'+c+'"/>';
const deg=r=>180*r/Math.PI;
export function endPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,data,count,hit,theta}=s;
 const sim=l('Synthetic Si(111) exposures','合成 Si(111) 曝光'),mm=l('Position / m','位置 / m');
 const r=data.selected;
 if(i===2){
  const a=chart([-.5,-.25,0,.25,.5],[-.25,-.125,0,.125,.25],l('Horizontal / mrad','水平 / mrad'),l('Vertical / mrad','竖直 / mrad'));
  const {hw,hh,s:x}=whiteSlit,h=1000*hw/x,v=1000*hh/x;
  let svg=a.svg+line([[-h,-v],[h,-v],[h,v],[-h,v],[-h,-v]].map(([u,w])=>[a.X(u),a.Y(w)]),blue,2.2);
  for(let j=0;j<15;j++){
   const p=acceptWhite((j-7)*.056,.167*Math.sin(j*1.861));
   svg+=dot(a.X(p.qh),a.Y(p.qv),p.plane==='open'?teal:hot,3.4);
  }
  const q=s.probe;
  return out(l('Two pairs of blades','两对正交狭缝'),l('Each dot is a ray direction. Pink rays hit the blades. All three energies can pass through the blue rectangle.','每个点代表一条光线的方向。粉色表示被挡住的光线。三种能量的光都能通过蓝框内的方向。'),
   l('Illustrative opening · 9 × 4.4 mm','示例全开口 · 9 × 4.4 mm'),svg+a.cursor(q.qh,q.qv,q.plane==='open'?teal:hot));
 }
 if(i<15){
  const a=chart([0,10,20,30,40,50,55],[0,.5,1],mm,l('Relative half-width','相对半宽'));
  let svg=a.svg;
  for(const [m,k,w,c] of [[20,G.kh.s,.38,blue],[26,G.kv.s,.57,teal]]){
   const path=[[0,0],[m,1],[36,.03],[k,w],[51.85,0]];
   svg+=line(path.map(([x,y])=>[a.X(x),a.Y(y)]),c,2.7);
  }
  svg+=seg(a,s.s,0,s.s,1,orange,2.1,'4 3')+label(231,23,l('Width','宽度'),blue)+label(305,23,l('Height','高度'),teal);
  svg+=label(a.X(36),132,l('Slit','狭缝'))+label(a.X(51),81,'KB');
  if(i===4||i===5)svg+=label(a.X(23),162,'Si(111)',violet);
  if(i===9||i===10)svg+=seg(a,46,0,46,.63,hot,1.8,'4 4')+label(a.X(46),86,l('Parked','已移开'),hot);
  return out(l('Two successive images','两级成像'),l('Trace the width and height to 36 m, then the materials focus at 51.85 m.','先跟随宽度与高度到 36 m，再看 51.85 m 处的材料焦点。'),l('Envelope sketch · axes normalized independently','包络示意，两轴分别归一化'),svg);
 }
 if(i<21){
  let svg=line([[32,156],[296,156]],blue,3)+line([[258,202],[384,76]],navy,8);
  svg+=line([[304,156],[304,39]],teal,3)+line([[207,39],[402,39]],navy,10);
  for(const v of data.pairs.slice(0,11))svg+=line([[304,156],[304+v.p.y*468,39]],violet,1.1);
  svg+=label(305,21,'PILATUS 2M')+label(116,138,l('White beam','白光'),blue)+label(366,190,'45°',orange);
  svg+=label(534,53,'Si (111)',navy)+label(534,90,'a = 0.543102 nm',blue);
  svg+=label(534,126,'d₂₂₄ = a / √24',teal)+label(534,157,'≈ 0.1109 nm',teal);
  svg+=label(531,201,l('Panel distance · 213 mm','探测器距离 · 213 mm'),navy);
  return out(l('Reflection geometry','反射几何'),l('The detector faces down toward a tilted silicon surface.','面探测器朝下，对准倾斜的硅表面。'),l('Side projection · illustrative dimensions','侧投影，几何尺寸为示意'),svg);
 }
 if(i<=23){
  const k=[143,172],p=[278,172],b=[143+135*hit.out[0],172-135*Math.sqrt(1-hit.out[0]**2)];
  let svg=line([k,p],blue,3)+line([k,b],teal,3)+line([p,b],violet,2.8);
  svg+=label(208,198,'s',blue)+label(108,82,'s′',teal)+label(243,92,'λg',violet);
  svg+=dot(...k,navy,4)+dot(...p,blue,4)+dot(...b,teal,4);
  svg+=label(510,37,'|s + λg| = |s| = 1')+label(510,73,'λ = −2 s·g / |g|²',violet);
  for(const [j,m] of r.p.orders.entries()){
   const y=112+j*39;
   svg+=label(415,y,'('+m.hkl.join(' ')+')',j===s.order?teal:navy)+label(568,y,m.E.toFixed(3)+' keV',j===s.order?teal:navy);
   if(j===s.order)svg+=dot(351,y-5,teal);
  }
  return out(l('Three reciprocal vectors, one exit ray','三个倒格矢，同一出射方向'),l('As g increases, λ decreases. The scaled difference λg stays fixed.','倒格矢增大时，波长缩短，乘积 λg 保持不变。'),l('Unit directions · g in cycles per nanometre','单位方向矢量，g 用每纳米周期数表示'),svg);
 }
 if(i===27||i===28){
  const {x,y,patch}=r.a,dx=j=>154+(j-r.p.i)*28,dy=k=>122-(k-r.p.j)*28;
  let svg='';
  for(const [j,{i:u,k,n,w}] of patch.entries()){
   const c=i===27&&j>t*49?grey:'hsl('+(200-178*w/310).toFixed(0)+' 71% '+(24+47*w/310).toFixed(0)+'%)';
   svg+=rect(dx(u)-13,dy(k)-13,26,26,c)+label(dx(u),dy(k)+5,i===27&&j>t*49?'':String(n),'#fff');
  }
  if(i===28)svg+=line([[dx(x)-17,dy(y)],[dx(x)+17,dy(y)]],navy,2.6)+line([[dx(x),dy(y)-17],[dx(x),dy(y)+17]],navy,2.6);
  svg+=label(473,54,'w = max(0, n − 7)',teal)+label(473,87,'ū = Σ wu / Σ w')+label(473,119,'v̄ = Σ wv / Σ w');
  svg+=label(473,161,x.toFixed(3)+'   ×   '+y.toFixed(3)+' px',blue)+label(473,195,l('Weighted pixel centers','像素中心加权平均'),teal);
  return out(l('A centroid inside the central pixel','精确到像素内的质心'),l('Neighboring pixels determine the fractional offset.','邻近像素的计数决定小数部分。'),sim,svg);
 }
 if(i<34){
  const at=(p,j=0)=>[95+j*322+157*(p.x/(G.nx*G.pitch)+.5),207-179*(p.y/(G.ny*G.pitch)+.5)];
  const image=(idx,arr)=>{
   let q=rect(95+322*idx,28,157,179,'#d1dfea');
   for(let k=0;k<3;k++)for(let h=0;h<8;h++)q+=rect(95+322*idx+157*k*494/G.nx,28+179*h*212/G.ny,157*487/G.nx,179*195/G.ny,navy);
   for(const m of arr){const [x,y]=at(m,idx);q+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="1.34" fill="#79dfef"/>';}
   return q;
  };
  let svg=image(0,data.original)+label(174,230,l('Initial pattern','初始斑图'))+dot(...at(r.p),orange,3.7);
  if(i<30){
   svg+=label(474,54,l('Active positions','有效斑点数')+' · '+data.original.length,teal)+label(474,91,'1475 × 1679 px')+label(474,127,'487 × 195 px  ×  24');
   svg+=label(474,168,l('Gaps · 7 and 17 px','缝隙 · 7 与 17 px'),hot);
   if(i===26)svg+=dot(...at(data.gap),hot,3.5)+label(474,203,l('(555) in gap','(555) 落入缝隙'),hot);
  }else{
   const shown=i===30?data.original.map(a=>reflection(a.hkl,theta)).filter(Boolean):data.final;
   svg+=image(1,shown)+dot(...at(hit,1),orange,3.7)+label(493,230,deg(theta).toFixed(3)+'°',teal);
   for(const pair of data.used.slice(0,7)){
    const p=reflection(pair.p.hkl,theta);
    if(p)svg+=dot(...at(pair.p),hot,2.8)+dot(...at(p,1),teal,2.8);
   }
  }
  return out(l('Where does each ray land?','光线落在哪里'),l('The detector coordinates and module boundaries stay fixed across exposures.','两次曝光采用相同的探测器坐标和模块边界。'),sim,svg);
 }
 if(i===34){
  const a=chart([1,3,6,9,12],[1.366,1.368,1.37,1.372,1.374],l('Pair','斑点对'),l('Recovered azimuth / °','反演方位角 / °'));
  return out(l('Combine signed angles','汇总有向夹角'),l('The line tracks the circular mean of the included angles.','横线追踪参与计算角度的圆周均值。'),sim,a.svg+seg(a,1,deg(s.fit),12,deg(s.fit),orange,2.4)+data.used.slice(0,count).map((v,j)=>dot(a.X(j+1),a.Y(deg(v.delta)),teal)).join(''));
 }
 const a=chart([1,3,6,9,12,15],[0,.01,.02,.03,.04,.05],l('Pair','斑点对'),l('Predicted minus observed · distance / px','预测与观测位置的距离 / px'));
 const svg=a.svg+seg(a,12.5,0,12.5,.05,grey,2,'5 4')+label(415,24,l('Fit','用于拟合'),teal)+label(555,24,l('Held out','独立验证'),orange)+data.pairs.map((m,j)=>dot(a.X(j+1),a.Y(residual(m,s.fit)),j>=12?orange:teal,i===36&&s.n+12===j?7:4.6)).join('');
 return out(l('Prediction errors in pixels','以像素为单位的预测误差'),l('Orange points use the angle inferred from the twelve green points.','橙点使用从十二个绿色点反演的转角。'),l('Simulated residuals · no instrument precision claim','模拟残差，不能用来评估仪器精度'),svg);
}
