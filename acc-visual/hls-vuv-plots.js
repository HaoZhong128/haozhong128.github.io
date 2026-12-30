import {chart,label,line,dot,blue,teal,violet,orange,navy,grey} from './facility-chart.js';
import {VUV as c,wavelength,tilt,outputAngle,slitY,slitWidths,pressures,transmission,ray,pointOnRay} from './hls-vuv.js';
import {rad,clamp,lerp} from './hls-time.js';
const p=(title,description,note,axes,body)=>({title,description,note,svg:'<g>'+axes+'</g>'+body});
const xy=(a,x,y)=>[a.X(x),a.Y(y)];
const stroke=(a,pts,col,w=2.6,dash)=>line(pts.map(([x,y])=>xy(a,x,y)),col,w,dash);
const mark=(a,x,y,col,r=5)=>dot(a.X(x),a.Y(y),col,r);
const colors=[blue,violet,teal];
const shade=(a,x1,y1,x2,y2,color)=>'<rect x="'+a.X(x1)+'" y="'+a.Y(y2)+'" width="'+(a.X(x2)-a.X(x1))+'" height="'+(a.Y(y1)-a.Y(y2))+'" fill="'+color+'" opacity=".17"/>';
const span=(a,x,lo,hi)=>stroke(a,[[x,lo],[x,hi]],navy,1.3,'4 4');
export function vuvPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a,{s:d,energy:E}=s;
 const offset=l('Vertical offset / mm','竖直偏移 / mm'),distance=l('Optical path / m','光程 / m');
 if(id==='vuvFan'){
  const a=chart([0,2,4,6,8],[-4,-2,0,2,4],l('From source / m','距光源 / m'),offset);
  const x=Math.min(8,d);
  return p(l('The accepted cone of light','接收角限定了光束范围'),
   l('A full angle of 1 mrad spans about a millimetre per metre. The same acceptance applies across the beam.','接收全角为 1 毫弧度，光每前进 1 米，接收范围就展宽约 1 毫米。水平方向也采用相同的接收角。'),
   l('Point source · full acceptance, independent of the actual photon distribution','点光源示意 · 显示接收范围，实际光子分布更集中'),
   a.svg+label(562,22,'BL03U · 1 mrad',violet),
   a.curve(t=>.5*t,blue)+a.curve(t=>-.5*t,blue)+a.curve(()=>0,violet)+span(a,x,-.5*x,.5*x)+mark(a,x,.5*x,orange)+mark(a,x,-.5*x,orange));
 }
 if(id==='vuvM1'){
  const a=chart([0,2,4,6,8,10],[-4,-2,0,2,4],distance,l('Offset from central ray / mm','相对主光线偏移 / mm'));
  let body=span(a,c.M1,-4,4);
  for(const k of [-1,-.5,0,.5,1]){
   const h=x=>k*.5*Math.min(x,8),color=k?blue:violet;
   body+=stroke(a,[[0,0],[8,h(8)],[9.5,h(8)]],color,2)+mark(a,d,h(d),k?teal:violet,4.5);
  }
  return p(l('The fan stops widening at M1','经过 M1 后光束不再展宽'),
   l('Before M1 the separation grows with distance. After reflection it stays constant up to G1. The chart unfolds the 14° turn.','到达 M1 前，光线间距随距离增大。反射后，光线间距保持不变，直到 G1。图中已将 14° 转角展平。'),
   l('Ideal toroidal collimation · horizontal and vertical planes','理想环面镜准直 · 水平和竖直两个方向'),
   a.svg+label(a.X(8),22,'M1',teal)+label(a.X(9.5),22,'G1',violet),body);
 }
 if(id==='vuvGrating'){
  const a=chart([-30,-20,-10,0,10,20,30],[-400,-200,0,200,400],l('Offset from 10.8 eV / meV','相对 10.8 eV 的能量差 / meV'),l('Angular offset / μrad','出射角偏差 / μrad'));
  const bend=x=>(outputAngle(E+x*.001,1,E)+c.fold)*1e6;
  const x=(s.neighbour-E)*1000;
  return p(l('Energy becomes an angle','能量差转换为角度差'),
   l('The cursor samples neighbouring first-order energies. The fixed included angle is 152°. The two outer rays differ from the centre by 26 meV.','光标依次标出相邻的一级光。入射与出射光束的固定夹角为 152°。最外侧两条光线与中心能量各相差 26 meV。'),
   l('G1 grating equation · true offsets here · 3D dispersion enlarged 18×','G1 光栅方程 · 图中为实际计算值 · 三维色散放大 18 倍'),
   a.svg+label(545,22,'m = 1',violet),a.curve(bend,violet)+[-26,-3,3,26].map(n=>mark(a,n,bend(n),n<0?blue:teal,4.6)).join('')+a.cursor(x,bend(x),orange));
 }
 if(id==='vuvOrder'){
  const a=chart([9,12,15,18,21,24],[0,75,150,225,300],l('Photon energy / eV','光子能量 / eV'),'mλ / nm');
  const nm=wavelength(E);
  return p(l('The grating cannot separate this pair','光栅无法分开这一对光'),
   l('The dashed line joins equal values of mλ. Both orders would pass even a very narrow exit slit. Argon removes the higher-energy contribution.','虚线连接两个相同的 mλ 值。即便把狭缝缩得很窄，这两级光也会一同通过。之后要用氩气除去其中的高能成分。'),
   l('Illustrative second order · no harmonic yield assumed','二级光为示例 · 未指定其实际占比'),
   a.svg+label(437,22,'m = 1',violet)+label(565,22,'m = 2',orange),
   a.curve(wavelength,violet)+a.curve(e=>2*wavelength(e),orange)+stroke(a,[[E,nm],[lerp(E,2*E,s.overlap),nm]],navy,1.6,'5 4')+mark(a,E,nm,violet)+mark(a,2*E,nm,orange));
 }
 if(id==='vuvM2'){
  const a=chart([0,1,2,3,4,5],[-4,-2,0,2,4],l('From M2 / m','距 M2 / m'),offset);
  const x=clamp(d-c.M2,0,5);
  let body=span(a,x,-4,4);
  for(const [j,delta]of [-.026,0,.026].entries()){
   for(const k of [-1,1]){
    const r=ray(E+delta,1,E,k*.00030),start=r[3][1]*1000,target=r[4][1]*1000;
    body+=stroke(a,[[0,start],[5,target]],colors[j],j===1?2.7:1.7)+mark(a,x,lerp(start,target,x/5),colors[j],4);
   }
  }
  return p(l('Distinct images at the focal plane','不同能量在焦平面上分开'),
   l('Within each colour, rays from opposite sides converge. The three colours would meet the focal plane at three different heights. The first aperture intercepts the outer pair before they arrive.','同色光线从两侧汇聚。三种颜色原本会聚焦到三个不同高度，最外侧的两组光在抵达焦面前就会被第一道孔挡下。'),
   l('First-order imaging · ideal rays continued to the focal plane','近轴成像 · 虚拟延长至焦平面'),
   a.svg+label(380,22,'−26 meV',blue)+label(488,22,'10.8 eV',violet)+label(601,22,'+26 meV',teal),body);
 }
 if(id==='vuvCells'){
  const a=chart([1,2,3,4,5,6,7,8,9,10],[-7,-5,-3,-1,1,3],l('Filter section','气体滤波器腔号'),'log₁₀(p / Pa)');
  let body=span(a,s.section,-7,3);
  for(const [j,pressure] of pressures){
   const y=Math.log10(pressure),color=j===6?orange:j===s.section?violet:teal;
   body+=stroke(a,[[j,-7],[j,y]],color,4)+mark(a,j,y,color,5.4);
  }
  return p(l('Argon stays near the inlet','氩气主要集中在进气腔附近'),
   l('The inlet reaches 610 Pa while the first section stays at 5 × 10⁻⁷ Pa. The vertical scale is logarithmic. Empty positions have no reported pressure.','进气口处为 610 Pa，首腔仍维持在 5 × 10⁻⁷ Pa。纵轴使用对数刻度，空白位置没有报告压力值。'),
   l('Published Ar test at 200 sccm · Table 2 · pump at half speed','论文表 2 的氩气测试 · 流量 200 sccm · 分流泵半速'),
   a.svg+label(a.X(6),22,l('Ar inlet','氩气入口'),orange)+label(a.X(8),22,l('Slit','狭缝'),navy),body);
 }
 if(id==='vuvArgon'){
  const a=chart([0,25,50,75,100],[-4,-3,-2,-1,0],l('Gas column traversed / %','已通过的气柱比例 / %'),l('log₁₀ of remaining fraction','剩余比例的常用对数'));
  const remaining=x=>Math.log10(transmission(x/100));
  return p(l('Higher-order light falls to 0.03%','高阶光降到原来的 0.03%'),
   l('Orange follows a model gas column. Each vertical step means ten times less light. Violet tracks the transmitted 10.8 eV beam, with its small losses neglected.','橙线表示穿过示例气柱的高阶光。纵轴每向下一格，剩余光强就减少至十分之一。紫线表示 10.8 eV 主光，忽略其小量损失。'),
   l('Illustrative exponential decay · measured suppression applies to the sum of higher orders','指数衰减为示意 · 报道的抑制率针对高阶光总量'),
   a.svg+label(444,22,'10.8 eV',violet)+label(595,22,l('Higher orders','高阶光'),orange),
   a.curve(()=>0,violet)+a.curve(remaining,orange)+a.cursor(s.gasDepth*100,Math.log10(s.leak),orange));
 }
 if(id==='vuvSlit'){
  const a=chart([-6,-3,0,3,6],[-.4,-.2,0,.2,.4],l('Energy offset / meV','能量偏差 / meV'),l('Height at slit / mm','狭缝处高度 / mm'));
  const h=x=>slitY(E+x*.001,1,E);
  let body=shade(a,-6,-.4,6,.4,navy);
  for(const [i,w] of slitWidths.entries()){
   const y=(i-s.slider)*13.6/c.display,lo=Math.max(-.4,y-w/2),hi=Math.min(.4,y+w/2);
   if(hi<=lo)continue;
   body+=shade(a,-6,lo,6,hi,teal)+stroke(a,[[-6,lo],[6,lo]],teal,1.6)+stroke(a,[[-6,hi],[6,hi]],teal,1.6);
  }
  body+=a.curve(h,violet);
  for(const [i,x] of [-3,0,3].entries()){
   const y=h(x),ok=slitWidths.some((w,j)=>Math.abs(y-(j-s.slider)*13.6/c.display)<=w/2);
   body+=mark(a,x,y,ok?colors[i]:orange,6);
  }
  return p(l('How much of the spectrum fits?','狭缝能放过多宽的能带？'),
   l('The green band is the opening. Points turn orange where the plate intercepts them. The outer points are 3 meV from the centre.','绿色区域是狭缝开口。被钢片拦住的点变为橙色。两侧测试点与中心各相差 3 meV。'),
   l('Geometric bandwidth only · source size and optical errors omitted','几何带宽示意 · 忽略光源尺寸和光学误差'),
   a.svg+label(448,22,l('Opening','开口'),teal)+label(585,22,l('Blocked','被挡下'),orange),body);
 }
 if(id==='vuvScan'){
  const a=chart([9.4,9.6,9.8,10,10.2,10.4,10.6,10.8],[2.6,2.8,3,3.2,3.4],l('Selected energy / eV','中心能量 / eV'),l('G1 tilt magnitude / °','光栅倾角绝对值 / °'));
  const phi=e=>Math.abs(tilt(e)/rad);
  return p(l('Move the grating, keep the axis','光栅转动，出射轴线保持不变'),
   l('Turning G1 changes its grazing angles while their sum stays at 28°. The slit remains at the same point as the transmitted energy changes.','G1 转动时，入射和出射的两个掠角随之改变，其和始终为 28°。透过的能量改变了，狭缝位置保持不变。'),
   l('G1 setting relative to horizontal · separate settings during the scan','G1 相对水平面的倾角 · 扫描时依次切换能量'),
   a.svg+label(555,22,'0.17 mm',teal),a.curve(phi,violet)+a.cursor(E,phi(E),orange));
 }
 if(id==='vuvSample'){
  const a=chart([0,100,200,300,400,500,600,700],[-.5,-.25,0,.25,.5],l('Beyond slit / mm','离开狭缝的距离 / mm'),offset);
  const x=(d-c.slit)*1000;
  let body=span(a,480,-.5,.5);
  for(const j of [-1,-.5,0,.5,1]){
   const r=ray(E,1,E,.0004*j),height=(r[5][1]-r[4][1])*1000;
   const color=j?blue:violet;
   body+=stroke(a,[[0,0],[480,height]],color,2.2)+stroke(a,[[480,height],[700,height*700/480]],color,1.8,'5 4')+mark(a,x,height*x/480,color,4);
  }
  return p(l('The focus is inside the filter','焦点在滤波器内部'),
   l('The solid lines reach the chamber flange. The dashed extension shows the short drift from the flange to the molecular beam. There is no additional focusing mirror.','实线画到电离室入口法兰，虚线延伸至分子束交点。光束在这段距离内自由传播，途中没有额外的聚焦镜。'),
   l('Point-source ray fan · fitted chamber distance · beam width illustrative','点光源光束示意 · 电离室距离经拟合 · 光束宽度为示意'),
   a.svg+label(a.X(480),22,l('Flange','法兰'),teal)+label(a.X(700),22,l('Sample','样品'),navy),body);
 }
}
