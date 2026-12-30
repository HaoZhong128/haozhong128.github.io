import {XPCS,pixelP,referenceFrame,shells,specklesAt,particlesAt,intensityAt,qForRadius} from './aps-xpcs.js';
const q=n=>+n.toFixed(2),navy='#203e5f',blue='#126bbf',dim='#506b80',soft='#d5e3ec',teal='#007b76',amber='#bd5c0b';
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const text=(x,y,value,c=dim,a='start',bold=false,size=14)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+a+'" style="fill:'+c+';font-size:'+size+'px;font-weight:'+(bold?650:450)+'">'+value+'</text>';
const line=(points,c=soft,w=1,dash='none')=>points.length>1?'<polyline fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'" points="'+points.map(p=>p.map(q).join(',')).join(' ')+'"/>':'';
const circle=(x,y,r,c,edge='none',w=1)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
const dot=(x,y,c,r=4)=>circle(x,y,r,c,'white',1.2);
const box=(x,y,w,h,c,r=5)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
function notes(rows){
 return box(478,10,222,224,'#e8f1f7',10)+rows.map(([k,v,c],i)=>{
  const y=34+72*i;
  return (i?line([[495,y-17],[681,y-17]],'#c3d8e5'):'')+text(495,y,k)+text(495,y+26,v,c||navy,'start',true,17);
 }).join('');
}
function plot(xt,yt,h,v,min=yt[0],max=yt.at(-1)){
 const x=a=>58+(a-xt[0])/(xt.at(-1)-xt[0])*380,y=a=>185-(a-min)/(max-min)*150;
 let svg=text(58,20,v,navy,'start',true)+text(248,233,h,navy,'middle');
 for(const u of xt)svg+=line([[x(u),35],[x(u),185]])+text(x(u),207,u,dim,'middle');
 for(const u of yt)svg+=line([[58,y(u)],[438,y(u)]])+text(48,y(u)+5,u,dim,'end');
 return {x,y,svg};
}
const fixedP=()=>series(41,i=>intensityAt(referenceFrame+i,...pixelP));
let intensityTrace,squareTrace;
function square(i){
 const baseline=particlesAt(0);
 return particlesAt(i).reduce((sum,[x,y],j)=>sum+(x-baseline[j][0])**2+(y-baseline[j][1])**2,0)/XPCS.count;
}
export function xpcsPlot(stage,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 let title,description,note,svg='';
 if(stage==='sample'){
  title=l('Adding fields at pixel P','在像素 P 处叠加电场');
  description=l('The highlighted particle adds one step to the teal path. The orange vector is the field sum at P. Squaring its length gives the intensity.','高亮粒子为青绿色折线添加一步。橙色向量是 P 点的合电场，长度平方给出该处的相对强度。');
  note=l('64 model scatterers · same initial frame','64 个模拟散射体 · 同一初始帧');
  const {points,n,re,im,intensity}=s.field,X=v=>257+72*v,Y=v=>119-72*v;
  for(const u of [-2,-1,0,1,2])svg+=line([[X(u),30],[X(u),208]])+text(X(u),228,u,dim,'middle');
  for(const v of [-1,0,1])svg+=line([[74,Y(v)],[440,Y(v)]])+text(64,Y(v)+4,v,dim,'end');
  svg+=text(74,21,'Im A',navy,'start',true)+text(444,228,'Re A',navy,'end',true);
  const trail=points.map(([x,y])=>[X(x),Y(y)]);
  svg+=line(trail,teal,2)+line(trail.slice(-2),navy,3)+dot(...trail[0],navy,3);
  svg+=line([trail[0],trail.at(-1)],amber,3.1)+dot(...trail.at(-1),amber,5);
  svg+=notes([[l('Terms added','叠加项数'),n+' / 64',teal],['|A|',Math.hypot(re,im).toFixed(3),amber],['I(P) = |A|²',intensity.toFixed(3),amber]]);
 }else if(stage==='brownian'){
  title=l('Motion in two dimensions','二维平面内的扩散');
  description=l('Average the squared distance from each starting point. Blue follows all 64 particles. The dashed line gives the Brownian expectation.','计算各粒子到起点的距离平方并取平均。蓝线来自 64 个粒子，虚线给出布朗运动的理论期望。');
  note=l('Initial patch · 6 µm','初始区域 · 6 微米');
  const {x,y,svg:grid}=plot([0,60,120,180,240,300],[0,.04,.08,.12,.16],'t / ms','⟨Δr²⟩ / µm²');
  const a=squareTrace??=series(61,square);
  svg=grid+line([[x(0),y(0)],[x(300),y(.12)]],teal,2,'5 4')+line(a.slice(0,s.frame+1).map((v,i)=>[x(i*5),y(v)]),blue,2.6)+dot(x(s.frame*5),y(s.msd),blue,5);
  svg+=notes([[l('Single-axis step','单轴步幅'),'31.6 nm RMS',amber],[l('From trajectories','轨迹统计'),s.msd.toFixed(4)+' µm²',blue],['4Dt',(.4*s.frame*.005).toFixed(4)+' µm²',teal]]);
 }else if(stage==='speckle'){
  title=l('A line through the sensor','沿探测面取一行');
  description=l('One row resolves many bright and dark features. The ratio of wavelength times distance to spot width sets their characteristic size.','同一行像素上出现明暗起伏。散斑的典型尺度由波长乘以样品到探测器的距离，再除以光斑宽度得到。');
  note=l('137 × 137 pixel crop · synthetic','137 × 137 像素局部窗 · 合成数据');
  const {x,y,svg:grid}=plot([-68,-34,0,34,68],[0,2,4,6,8,10],l('Pixel offset','像素偏移'),l('Intensity · relative','相对强度'));
  const p=specklesAt(s.frame),row=(68+pixelP[1])*137;
  svg=grid;
  if(s.travel>.96){
   svg+=line(series(137,i=>[x(i-68),y(p[row+i])]),blue,2.1)+dot(x(pixelP[0]),y(p[row+68+pixelP[0]]),amber,4.8);
  }else svg+=text(248,108,l('Scattered wave in flight','散射波正在传播'),teal,'middle',true);
  svg+=notes([[l('Sample to sensor','样品至探测器'),'11.5 m',teal],['λL / w','≈ 264 µm',blue],[l('In pixels','折合像素'),'≈ 3.5 px',amber]]);
 }else if(stage==='pairs'){
  title=l('Intensity at P','像素 P 的强度');
  description=l('Compare the same patch around P. Teal is fixed and orange advances by τ. The product of the two centre intensities gives one correlation sample.','对照像素 P 周围的同一区域。青色框固定在参考帧，橙色框延迟 τ。两个中心像素的强度乘积给出一次相关取样。');
  note=l('Relative intensity · 5 ms steps','相对强度 · 步长 5 毫秒');
  const {x,y,svg:grid}=plot([0,40,80,120,160,200],[0,1,2,3,4],'τ / ms','I(P)');
  const a=intensityTrace??=fixedP(),t=s.lag*5;
  svg=grid+line(a.map((v,i)=>[x(i*5),y(v)]),'#abc1d4',1.6)+line(a.slice(0,s.lag+1).map((v,i)=>[x(i*5),y(v)]),blue,2.5)+line([[x(t),35],[x(t),185]],amber,1.6,'4 3')+dot(x(0),y(a[0]),teal,6)+dot(x(t),y(a[s.lag]),amber,5);
  svg+=notes([['I(P, t)',s.pair[0].toFixed(3),teal],['I(P, t + τ)',s.pair[1].toFixed(3),amber],[l('Product','乘积'),(s.pair[0]*s.pair[1]).toFixed(3),blue]]);
 }else if(stage==='shells'){
  title=l('Radius maps to q','从半径换算 q');
  description=l('The markers select independent directions. One half of the pattern suffices for this projection. The rings guide analysis and add no signal.','标记点选取不同方位的像素。该投影近似下，取半个圆周即可。圆圈只供选区分析，不产生散射信号。');
  note=l('Beamstop and support excluded','排除挡束器及其支架');
  const {x,y,svg:grid}=plot([0,20,40,60,70],[0,5,10,15,20],l('Radius / px','半径 / 像素'),'q / 10⁻³ nm⁻¹',0,22);
  svg=grid+line(series(71,i=>[x(i),y(qForRadius(i)*1000)]),'#9ebacc',2);
  for(const [i,r]of shells.entries()){
   if(s.scan<i)continue;
   const yy=y(r.q*1000),xx=x(r.radius);
   svg+=line([[xx,185],[xx,yy],[58,yy]],r.color,1.6,'4 4')+dot(xx,yy,r.color,6);
  }
  svg+=notes(shells.map(r=>[r.radius+' px · 2π / q',(2*Math.PI/r.q).toFixed(0)+' nm',r.color]));
 }else if(stage==='relax'){
  title=l('Correlation versus delay','比较不同延迟的相关性');
  description=l('Each curve uses the same 640 frames. At larger q, less particle motion is needed to change a phase, so the correlation decays faster.','三条曲线取自相同的 640 帧。q 越大，粒子只需移动更小的距离就能改变相位，相关性衰减得更快。');
  note=l('Colored points on the detector select the pixels','探测面彩色点标出取样像素');
  const {x,y,svg:grid}=plot([0,40,80,120,160,200],[1,1.25,1.5,1.75,2],'τ / ms','g₂(q, τ)',.88,2.18);
  svg=grid+line([[x(0),y(1)],[x(200),y(1)]],navy,1.5,'5 4')+line([[x(5*s.lag),35],[x(5*s.lag),185]],'#7c99ac',1.3);
  for(const r of s.series)svg+=line(r.g2.slice(0,s.lag+1).map((v,i)=>[x(i*5),y(v)]),r.color,2.5)+dot(x(5*s.lag),y(r.g2[s.lag]),r.color,5);
  svg+=notes(s.series.map(r=>[r.radius+' px · '+s.lag*5+' ms','g₂ = '+r.g2[s.lag].toFixed(3),r.color]));
 }else if(stage==='diffusion'){
  title=l('Slope gives D','由斜率读出 D');
  description=l('Each point comes from a measured decay. The solid line is fitted through zero. The dashed reference uses the simulation input.','每个点对应一条散斑衰减曲线。实线为过原点的拟合结果，虚线使用模拟输入值。');
  note=l('Synthetic data · finite sampling','合成数据 · 有限采样');
  const {x,y,svg:grid}=plot([0,80,160,240,320],[0,8,16,24,32],'q² / µm⁻²','Γ / s⁻¹',0,35);
  svg=grid+line([[x(0),y(0)],[x(320),y(320*XPCS.input)]],'#7994a7',2.2,'6 4')+line([[x(0),y(0)],[x(320),y(320*s.D)]],blue,2.8);
  for(const [i,r] of s.series.entries())if(i<=s.zone)svg+=dot(x((r.q*1000)**2),y(r.rate),r.color,6);
  svg+=notes(s.series.map((r,i)=>[r.radius+' px · Γ',i<=s.zone?r.rate.toFixed(2)+' s⁻¹':'—',r.color]));
 }
 return {title,description,note,svg};
}
