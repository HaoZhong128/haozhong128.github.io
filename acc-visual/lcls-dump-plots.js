import {chart,label,line,dot,blue,teal,violet,orange,grey,hot} from './facility-chart.js';
import {dumpLines,sliceAt,screenImage,linearOptics,observed} from './lcls-dump.js';
import {lerp,clamp,ease} from './lcls-time.js';

const fig=(a,title,description,note,draw,base='')=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+draw});
const bar=(a,x,y,u,v,c=grey,w=1.5)=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w);
const tAxis=[-75,-50,-25,0,25,50,75];
const records=Object.fromEntries(Object.values(dumpLines).map(d=>[d.branch,[screenImage(d),screenImage(d,false)]]));
const run=(a,from,to,fn,color)=>line(Array.from({length:87},(_,i)=>{
 const x=lerp(from,to,i/86);return [a.X(x),a.Y(fn(x))];
}),color,3);

export function dumpPlot(id,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,d=dumpLines[s.branch],k=s.key,q=s.slice;
 const z=l('Distance from cathode  /  m','距阴极  /  m'),t=l('Arrival delay  /  fs','到达时间差  /  fs');
 const guide=l('SLAC 8 GeV lattice · reference orbit','SLAC 8 GeV 磁格 · 参考轨道');
 const model=l('Illustrative Gaussian bunch · synthetic power','高斯束团示例 · 合成功率');
 if(k==='exit'){
  const a=chart(tAxis,[0,.25,.5,.75,1],t,l('Fraction of peak','相对峰值'));
  const I=x=>sliceAt(d,x).current/d.peak,P=x=>sliceAt(d,x).power/sliceAt(d,0).power;
  const x=lerp(-75,75,s.u);
  return fig(a,l('A shorter flash inside the bunch','束团内更短的闪光'),
   l('Blue shows electron current. Orange shows the X-ray pulse. Both curves are normalised to their own peak.','蓝线表示电子束流强度，橙线表示 X 射线功率，均按各自峰值归一化。'),model,
   a.curve(I,blue)+a.curve(P,orange)+a.cursor(x,P(x),orange)+dot(a.X(x),a.Y(I(x)),blue,4));
 }
 if(k==='match'){
  const a=chart([1708,1710,1712,1714,1716,1718],[-1,0,1],z,l('Aperture  /  schematic','孔径示意'));
  let base=bar(a,1708,0,1718,0);
  for(const m of [...d.quads.slice(0,2),...d.cavities]){
   const c=d.cavities.includes(m)?orange:teal;
   for(const n of [-1,1])base+=bar(a,m.a,n*.42,m.b,n*.42,c,14);
   base+=label(a.X(m.s),a.Y(.75),m.name,c);
  }
  return fig(a,l('Focus and streak','聚焦与横扫'),
   l('Two green quadrupoles surround the orange RF section. Blue tracks the bunch approaching it.','两块绿色四极铁包围橙色射频段。蓝点跟踪正在靠近偏转腔的束团。'),guide,a.cursor(s.s,0,blue),base);
 }
 if(k==='streak'||k==='kick'){
  const a=chart(tAxis,[-60,-30,0,30,60],t,l('Horizontal kick  /  µrad','水平偏转角  /  µrad'));
  const kick=x=>sliceAt(d,x).kick*1e6*s.advance;
  return fig(a,l('Zero at the bunch centre','束团中心恰好过零'),
   l('Purple is the kick accumulated so far. Green and red mark opposite ends of a 70 fs interval. Grey shows the final slope.','紫线是已累积的偏转。绿点和红点标出相隔 70 fs 的两个切片。灰线是最终斜率。'),
   l('11.424 GHz · peak deflecting voltage ','11.424 GHz · 峰值偏转电压 ')+d.V+' MV',
   a.curve(kick,violet)+a.cursor(s.scan,kick(s.scan),blue)+dot(a.X(-35),a.Y(kick(-35)),teal)+dot(a.X(35),a.Y(kick(35)),hot),
   a.curve(x=>sliceAt(d,x).kick*1e6,grey));
 }
 if(k==='bend'){
  const a=chart([1715,1717,1719,1721,1723,1725,1727],[-300,-200,-100,0],z,l('Height relative to light  /  mm','相对光轴高度  /  mm'));
  const delta=x=>(d.path.at(x)[1]-d.ph.at(x-d.ph.origin)[1])*1000;
  let base=a.curve(delta,grey)+bar(a,1715,0,1727,0,orange);
  for(const m of d.bends)base+=bar(a,m.a,-265,m.b,-265,teal,7);
  return fig(a,l('A straight optical tangent','沿切线传播的光'),
   l('Teal bars mark the four bends. Follow the blue orbit below the orange X-ray axis. The height is magnified.','青色短线标记四块弯铁。蓝色电子轨道向下离开橙色光轴。竖直间距已放大。'),guide,
   run(a,1715,s.s,delta,blue)+a.cursor(s.s,delta(s.s),blue),base);
 }
 if(k==='dispersion'){
  const a=chart([1725,1730,1735,1740,1745,1750],[0,.25,.5,.75,1],z,l('Vertical dispersion  /  m','竖直色散  /  m'));
  const eta=x=>linearOptics(d,x)[1];
  let base=run(a,1725,d.screen.s,eta,grey);
  for(const m of d.quads.slice(2))base+=bar(a,m.a,.075,m.b,.075,teal,7);
  return fig(a,l('How far apart do energies land?','能量差映射成多大位移？'),
   l('Vertical dispersion peaks near the last two quadrupoles. Multiply it by the fractional momentum error to get the shift.','竖直色散在末端两块四极铁附近达到峰值。用它乘以相对动量偏差得到位移。'),
   l('SLAC Twiss samples · linear interpolation','SLAC Twiss 表取样 · 线性插值'),run(a,1725,s.s,eta,blue)+a.cursor(s.s,s.dispersion,teal),base);
 }
 if(k==='screen'||k==='reference'){
  const ref=k==='reference',a=chart([-4,-2,0,2,4],[-1,-.5,0,.5,1],l('Horizontal position  /  mm','水平位置  /  mm'),l('Vertical position  /  mm','竖直位置  /  mm'));
  const [on,off]=records[s.branch],draw=(arr,n,c)=>arr.slice(0,Math.ceil(n*arr.length)).map(p=>'<circle cx="'+a.X(p.x).toFixed(2)+'" cy="'+a.Y(p.y).toFixed(2)+'" r="'+(1.24+1.1*p.intensity).toFixed(2)+'" fill="'+c+'" opacity=".83"/>').join('');
  let marks=draw(on,s.image,blue);
  if(ref){
   const y=q.off*d.eta/8;
   marks+=draw(off,ease(s.f,0,.40),violet)+a.cursor(q.x,q.y,blue)+bar(a,q.x,q.y,q.x,y,teal,3.2)+dot(a.X(q.x),a.Y(y),violet);
  }else if(s.image===0){
   const n=clamp((d.screen.s-s.s)/.193);
   marks+=label(356,70,l('Screen in ','距屏 ')+(n*193).toFixed(0)+' mm',blue);
  }
  return fig(a,ref?l('Energy lost in each time slice','每个时间片的能量损失'):l('The two axes on the screen','屏上的两个坐标轴'),
   ref?l('The purple reference comes from another shot. Green shows the vertical distance to the blue lasing image at equal times.','紫色参考像来自另一发束团。绿线表示同一时刻参考像与蓝色出光图像的竖直间距。'):
    l('The image appears when electrons hit the screen. Earlier slices sit to the left and higher momenta above.','电子到达时屏像出现。左侧切片先到达，较高位置对应较大动量。'),
   l('Simulated screen · axes fixed in millimetres','模拟屏像 · 坐标范围固定，单位为毫米'),marks);
 }
 if(k==='power'){
  const a=chart(tAxis,[0,5,10,15,20,25],t,l('Inferred power  /  GW','重建功率  /  GW'));
  const curve=observed(d),p=x=>curve.at(x).power,y=curve.half;
  return fig(a,l('Current × energy loss per charge','电流 × 单位电荷的能量损失'),
   l('The green bar shows the reconstructed width. The displayed interval contains ','绿线标出反演的半高全宽。显示的时间窗内积分得到 ')+curve.mJ.toFixed(3)+' mJ'+l('.','。'),l('Synthetic screens · 2.35 fs smoothing','模拟屏像 · 按 2.35 飞秒宽度平滑'),
   run(a,-75,s.scan,p,hot)+a.cursor(s.scan,q.power,hot),
   a.curve(p,grey)+bar(a,curve.left,y,curve.right,y,teal,3)+label(a.X(0),a.Y(y)-9,curve.fwhm.toFixed(1)+' fs',teal));
 }
 const a=chart([54,56,58,60,62,64,66],[-2,-1.5,-1,-.5,0],l('From last module  /  m','距末段出口  /  m'),l('Height relative to X-rays  /  m','相对光轴高度  /  m'));
 const y=x=>d.path.at(x+d.ph.origin)[1]-d.ph.at(x)[1];
 const face=d.face.s-d.ph.origin,end=d.path.C-d.ph.origin;
 const base=bar(a,54,0,66,0,orange)+run(a,54,face,y,blue)+bar(a,face,y(face),end,y(end),teal,11);
 let marks=dot(a.X(s.r),a.Y(0),orange,6);
 if(k==='absorb')marks+=dot(a.X(s.r),a.Y(y(s.r)),blue,6*s.survival+.7);
 return fig(a,l('Two distinct destinations','电子和光的两处终点'),
  l('The electron path ends in the green absorber. The X-rays continue above it toward the front-end optics.','电子路径在绿色吸收体中结束。X 射线从上方通过，前往前端光学系统。'),guide,marks,base);
}
