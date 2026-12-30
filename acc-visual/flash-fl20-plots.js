import {FL20 as c,shots,gasT,passage,fl20Path,fl20Angle,flight} from './flash-fl20.js';
import {clamp} from './flash-time.js';
const navy='#1f4561',muted='#56758c',grid='#d6e3ee',violet='#7846b4',teal='#007d70',orange='#be551a',blue='#106ac0',pale='#a9bfd1';
const num=x=>+x.toFixed(2),many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const label=(x,y,s,c=muted,h='start',fs=14)=>'<text x="'+num(x)+'" y="'+num(y)+'" text-anchor="'+h+'" style="font-size:'+fs+'px;fill:'+c+';font-weight:550">'+s+'</text>';
const poly=(p,c=grid,w=1,dash='none')=>'<polyline points="'+p.map(v=>v.map(num).join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>';
const dot=(x,y,c=violet,r=4.8)=>'<circle cx="'+num(x)+'" cy="'+num(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="1.3"/>';
const rect=(x,y,w,h,c)=>'<rect x="'+num(x)+'" y="'+num(y)+'" width="'+num(w)+'" height="'+num(h)+'" rx="1.2" fill="'+c+'"/>';
function axes(xs,ys,xt,yt){
 const x=a=>64+594*(a-xs[0])/(xs.at(-1)-xs[0]),y=a=>190-148*(a-ys[0])/(ys.at(-1)-ys[0]);
 let base='<g>'+label(18,21,yt,navy)+label(692,239,xt,navy,'end');
 for(const u of xs)base+=poly([[x(u),42],[x(u),190]])+label(x(u),213,u,muted,'middle');
 for(const v of ys)base+=poly([[64,y(v)],[658,y(v)]])+label(55,y(v)+5,v,muted,'end');
 const curve=(fn,c,a=xs[0],b=xs.at(-1),w=2.75)=>poly(many(181,t=>{const n=a+(b-a)*t;return [x(n),y(fn(n))];}),c,w);
 const marker=(a,b,c=teal)=>poly([[x(a),39],[x(a),190]],c,1.5,'4 4')+dot(x(a),y(b),c);
 return {x,y,base:base+'</g>',curve,marker};
}
export function fl20Plot(id,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en;
 const panel=(title,description,note,svg)=>({title,description,note,svg});
 if(id==='flAperture'){
  const {x,y,base,curve,marker}=axes([0,1.5,3,4.5,6,7.5,9],[0,25,50,75,100],l('Radius / mm','半径 / mm'),l('Encircled energy / %','半径以内的能量占比 / %'));
  const fn=r=>100*passage(r);
  return panel(l('How much light fits?','圆孔让多少光通过？'),l('The curve adds the light inside circles of increasing radius. The 4 mm edge passes about 82% of this centred Gaussian spot.','曲线表示从光斑中心向外累加的能量。半径 4 毫米的圆孔可以通过这个居中高斯光斑约 82% 的能量。'),l('Example spot · transverse scale ×4','示例光斑 · 横向放大 4 倍'),
   base+curve(fn,pale)+curve(fn,violet,0,s.tally)+poly([[x(4),42],[x(4),190]],orange,1.8,'4 3')+label(x(4)+9,174,'4 mm',orange)+dot(x(4),y(fn(4)),orange)+marker(s.tally,fn(s.tally)));
 }
 if(id==='gmd'){
  const {x,y,base}=axes([0,5,10,15,20,25,30,35,40],[0,35,70,105,140],l('Pulse index','脉冲序号'),l('Pulse energy / μJ','脉冲能量 / μJ'));
  const mean=shots.slice(0,s.shotsSeen).reduce((a,b)=>a+b,0)/s.shotsSeen;
  return panel(l('A different yield on every shot','每一发的能量都不同'),l('Shot noise changes the output from pulse to pulse. The line tracks the running mean. A 100 kHz train gives one reading every 10 μs.','散粒噪声会让每一发的输出不同。横线表示当前的平均值。串内重复频率为 100 千赫，每隔 10 微秒得到一个读数。'),l('40 simulated pulses · 44 eV per photon','40 个模拟脉冲 · 每个光子 44 eV'),
   base+shots.slice(0,s.shotsSeen).map((n,i)=>rect(x(i+1)-5,y(n),10,190-y(n),i+1===s.shotsSeen?teal:violet)).join('')+poly([[x(0),y(mean)],[x(40),y(mean)]],teal,1.8,'5 4')+label(649,22,l('Mean  ','均值  ')+mean.toFixed(1)+' μJ',teal,'end'));
 }
 if(id==='opis'){
  const {x,y,base,curve,marker}=axes([0,20,40,60,80,100,120],[0,80,160,240,320],l('Flight time / ns','飞行时间 / ns'),l('Distance / mm','飞行距离 / mm'));
  const distance=t=>c.speed*t*1e-6;
  return panel(l('A 109.99 ns flight','109.99 纳秒的飞行'),l('Without a retarding field, the electron crosses 309 mm at nearly constant speed. The flight time corresponds to 22.44 eV of kinetic energy.','不加减速电场时，光电子近似匀速飞过 309 毫米。由飞行时间可算出它的动能约为 22.44 电子伏。'),l('Zero retardation · ideal field-free flight','零减速电压 · 理想无场飞行'),
   base+curve(distance,pale,0,s.mean)+curve(distance,blue,0,s.ns)+marker(s.ns,distance(s.ns),blue)+poly([[x(0),y(309)],[x(120),y(309)]],teal,1.6,'4 4')+label(101,72,'MCP · 309 mm',teal));
 }
 if(id==='flightTime'){
  const {x,y,base,curve,marker}=axes([-.8,-.4,0,.4,.8],[109.6,109.8,110,110.2,110.4],l('Projected offset / mm','沿测时臂的偏移 / mm'),l('Arrival time / ns','抵达时间 / ns'));
  const a=s.dx*1000;
  return panel(l('Equal and opposite timing errors','两臂的时间误差方向相反'),l('The blue and purple times move apart. Their green average stays fixed. The neon 2p threshold contributes 21.56 eV to the inferred photon energy.','蓝线和紫线是两臂各自的飞行时间，绿线是两者的平均值。把氖 2p 的电离阈值 21.56 电子伏加回去，就能算出光子能量。'),l('First-order model · motion and timing offsets enlarged','一阶近似 · 位移和时间差放大'),
   base+curve(t=>flight(t*.001)[0],blue)+curve(t=>flight(t*.001)[1],violet)+curve(()=>s.mean,teal)+marker(a,s.mean)+dot(x(a),y(s.arrivals[0]),blue)+dot(x(a),y(s.arrivals[1]),violet)+label(605,22,l('Mean','平均'),teal));
 }
 if(id==='offsetPair'){
  const {x,y,base,curve,marker}=axes([6,8,10,12,14,16],[0,35,70,105,140],l('Optical path / m','光程 / m'),l('Lateral shift / mm','横移 / mm'));
  const Z=d=>1000*fl20Path.at(d)[2];
  return panel(l('Parallel again after two turns','两次偏转后恢复平行'),l('Between the mirrors the ray travels at 2° to the original axis. Across a four-metre path it shifts sideways by about 140 mm.','两块镜子之间，光线与原轴线成 2° 角。光走过 4 米后，横向偏移约 140 毫米。'),l('Illustrative mirror angles and spacing','镜面角度与间距为示例'),
   base+curve(Z,pale)+curve(Z,violet,6,s.d)+marker(s.d,Z(s.d))+label(x(c.M1),166,'M1',navy,'middle')+label(x(c.M2),76,'M2',navy,'middle'));
 }
 if(id==='gasCell'){
  const {x,y,base,curve,marker}=axes([0,2,4,6,8,10,12],[0,25,50,75,100],l('Gas path / m','气室内光程 / m'),l('Transmission / %','透过率 / %'));
  const fn=d=>100*gasT(d);
  return panel(l('The same fraction per metre','每米吸收相同的比例'),l('For this example the cell transmits about 23% of the pulse energy. The surviving photons still carry 44 eV each.','示例中气室让约 23% 的脉冲能量通过。没有被吸收的光子仍然各自携带 44 电子伏的能量。'),l('Example μ = 0.123 m⁻¹ · mirror losses omitted','示例 μ = 0.123 m⁻¹ · 忽略镜面损耗'),
   base+curve(fn,pale)+curve(fn,violet,0,s.length)+marker(s.length,100*s.T)+label(x(8),y(86),'T = exp(−μL)',navy));
 }
 if(id==='userMonitor'){
  const {x,y,base}=axes([0,1,2,3],[0,8,16,24,32],l('Train windows','脉冲串窗口'),l('Energy per pulse / μJ','每发能量 / μJ'));
  const index=s.frame.train+(s.frame.index+.5)/40;
  let svg=base;
  for(let j=0;j<3;j++){
   svg+=label(x(j+.5),32,j===1?l('Blocked','挡住'):l('Open','放行'),j===1?orange:teal,'middle');
   for(let i=0;i<40;i++){
    const v=shots[i]*gasT(12),t=j+(i+.5)/40;
    svg+=rect(x(t)-1.65,y(v),3.3,190-y(v),j===1||!s.selected||t>index?pale:violet);
   }
  }
  if(s.selected)svg+=dot(x(index),y(s.frame.energy),teal,5.1)+poly([[x(1),y(0)],[x(2),y(0)]],orange,3.5);
  return panel(l('A shutter acts on whole trains','快门选择整串脉冲'),l('Grey bars repeat the same test sequence at the input. Purple marks transmitted pulses. The middle train produces no output.','灰柱表示在快门前重复同一组测试脉冲，紫柱是通过快门的部分。中间一串没有输出。'),l('Repeated synthetic sequence · gaps compressed','重复合成序列 · 串间空档压缩'),svg);
 }
 const {x,y,base,curve,marker}=axes([0,3,6,9,12,15,18],[0,.6,1.2,1.8,2.4],l('Distance along FL26 / m','沿 FL26 的光程 / m'),l('Separation from FL24 / m','与 FL24 的横向间距 / m'));
 const d=clamp(s.d-c.divert,0,fl20Path.C-c.divert),z=u=>u*Math.sin(Math.abs(fl20Angle));
 return panel(l('A single reflection chooses the route','一次反射选定支线'),l('The turn is twice the angle between the incoming beam and the mirror surface. Separation from the straight reference increases with distance.','偏转角是入射光与镜面夹角的两倍。随着光程增加，反射光与直行参考线的距离逐渐增大。'),l('Fitted distances · measured from the switch mirror','间距示意 · 从切换镜起算'),
  base+curve(z,pale,0,16.5)+curve(z,violet,0,d)+marker(d,z(d))+curve(()=>0,navy,0,16.5,1.6)+label(x(14),174,'FL24',navy)+label(x(12),62,'FL26',violet));
}
