import {FF,forwardLine as F,density,wavelength,track,shots,plateData} from './flash-forward.js';
import {clamp,fraction,lerp} from './flash-time.js';
const navy='#244562',grey='#5c7789',grid='#d5e3eb',teal='#008477',purple='#7241b6',blue='#156cba',gold='#c26806',red='#c84530';
const n=x=>+x.toFixed(2),seq=(k,fn)=>Array.from({length:k},(_,i)=>fn(i));
const txt=(x,y,a,c=navy,anchor='start',bold=false)=>'<text x="'+n(x)+'" y="'+n(y)+'" text-anchor="'+anchor+'" style="font-size:14px;fill:'+c+';font-weight:'+(bold?650:500)+'">'+a+'</text>';
const path=(q,c=grid,w=1.15,d='none')=>q.length<2?'':'<polyline points="'+q.map(p=>p.map(n).join(',')).join(' ')+'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+d+'"/>';
const dot=(x,y,c,r=5)=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+r+'" stroke="#fff" stroke-width="1.5" fill="'+c+'"/>';
const line=(a,b,c,w,d)=>path([a,b],c,w,d);
const label=(x,y,t,c=navy)=>txt(x,y,t,c,'middle',true);
function chart(xs,ys,caption,unit,top){
 const x=u=>64+590*(u-xs[0])/(xs.at(-1)-xs[0]);
 const y=v=>189-151*(v-ys[0])/(ys.at(-1)-ys[0]);
 let base=txt(18,20,unit,navy,'start',true)+label(360,238,caption);
 for(const u of xs)base+=line([x(u),38],[x(u),189])+txt(x(u),210,u,grey,'middle');
 for(const u of ys)base+=line([64,y(u)],[654,y(u)])+txt(55,y(u)+5,u,grey,'end');
 for(const [x,t,c]of top||[])base+=txt(x,21,t,c,'middle',true);
 const curve=(fn,c,w=2.4,count=239)=>path(seq(count,i=>{
  const p=lerp(xs[0],xs.at(-1),i/(count-1));return [x(p),y(fn(p))];
 }),c,w);
 const mark=(u,v,c=gold)=>line([x(u),36],[x(u),190],c,1.6,'5 4')+dot(x(u),y(v),c);
 return {x,y,base,curve,mark};
}
export function forwardPlot(id,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en;
 const z=l('Distance in capillary / mm','沿毛细管距离 / mm'),energy=l('Kinetic energy / MeV','动能 / MeV'),axis=l('Distance along beam / m','沿束线路程 / m');
 const den=l('Electron density / 10¹⁶ cm⁻³','电子密度 / 10¹⁶ cm⁻³'),head=l('Driver','驱动束'),newborn=l('New bunch','新生束');
 let title,description,note,svg;
 const {mm,f}=s;
 if(id==='ffBranch'||id==='ffMatch'){
  const bend=id==='ffBranch';
  title=bend?l('One route for the full bunch','整束电子进入同一条支线'):l('Parallel but displaced','方向回正，位置错开');
  description=bend?l('The first pair adds eight degrees. Both reverse bends bring the final deflection back to zero.','首对弯铁使偏角增至 8°，之后两次反向偏转使最终偏角回到零。'):l('The offset increases while the beam is at an angle. The flat part is the matching section leading to the cell.','束流斜向前进时，横向偏移增大。曲线末端的平段对应通向等离子体靶的匹配段。');
  note=l('FLASH3 setting · fitted magnet stations','FLASH3 独立设置 · 磁铁位置经拟合');
  const u=chart([0,8,16,24,32,40,46],bend?[0,2,4,6,8]:[0,1,2,3,4],axis,bend?l('Heading / °','偏转角 / °'):l('Offset / m','横向偏移 / m'));
  const fn=x=>bend?Math.atan2(F.dir(x)[2],F.dir(x)[0])*180/Math.PI:F.at(x)[2];
  svg=u.base+u.curve(fn,blue,2.7,461)+u.mark(s.s,fn(s.s));
  for(const [m]of F.bends)svg+=dot(u.x(m),u.y(fn(m)),teal,3.6);
 }else if(id==='ffArgon'||id==='ffSpike'){
  const side=id==='ffSpike';
  title=side?l('A narrow peak on the axis','轴线上的窄密度峰'):l('A long ionized channel','形成等离子体通道');
  description=side?l('The transverse laser raises the local density. The falling side of the peak provides the injection region.','横向激光提升局部密度。密度峰右侧的下降沿为电子注入提供条件。'):l('The laser progressively ionizes a fraction of the gas. The plasma density declines as the pulse defocuses.','激光沿途电离部分气体，电离引起的散焦让等离子体密度逐渐降低。');
  note=l('Schematic profile · n₀ ≈ 2 × 10¹⁶ cm⁻³','密度分布示意 · n₀ ≈ 2 × 10¹⁶ cm⁻³');
  const g=chart(side?[19.6,19.8,20,20.2,20.4]:[0,10,20,30,40,50],[0,2,4,6,8],z,den);
  svg=g.base+g.curve(x=>density(x,0),grey,1.4);
  if(side)svg+=g.curve(x=>density(x,s.spike),purple,2.7)+g.mark(20,density(20,s.spike),purple);
  else svg+=g.curve(x=>x<=s.column?density(x,0):0,teal,2.5,401)+g.mark(s.column,density(s.column,0),purple);
 }else if(id==='ffCavity'){
  title=l('One plasma wavelength behind the driver','驱动束后方的一个等离子体波长');
  description=l('The dashed marker spans one cold-plasma wavelength at the current density. The shaded cavity shape in the model is schematic.','虚线标出当地密度对应的一个冷等离子体波长。模型中的空腔形状用于示意。');
  note=l('Local linear oscillation · relative amplitude','局部线性振荡 · 相对幅度');
  const g=chart([0,100,200,300,400,500],[-1,-.5,0,.5,1],l('Distance behind driver / μm','距驱动束后方 / μm'),l('Restoring field / relative','回复场 / 相对值'));
  svg=g.base+g.curve(x=>Math.sin(2*Math.PI*x/s.period),blue)+g.mark(s.period,0,teal)+label(g.x(s.period)+43,48,'λₚ',teal);
 }else if(id==='ffCapture'){
  title=l('Why the back of the wake slows','为什么空腔后缘会减速');
  description=l('The wavelength grows as the density falls. As the wake lengthens, some electrons can overtake its rear boundary.','密度下降时，等离子体波长增加。空腔被拉长，一些回流电子得以追上它的后缘。');
  note=l('Cold-plasma estimate · capture shown schematically','冷等离子体估算 · 俘获过程为示意');
  const g=chart([19.6,19.8,20,20.2,20.4,20.6],[100,140,180,220,260],z,l('Plasma wavelength / μm','等离子体波长 / μm'));
  const fn=x=>wavelength(density(x));svg=g.base+g.curve(fn,teal)+g.mark(mm,fn(mm),blue);
 }else if(id==='ffGain'){
  title=l('Energy of the trapped electrons','被俘获电子的能量');
  description=l('The line interpolates from capture to the measured mean peak. The slope gives an illustrative average gradient near 1 GV/m.','曲线从俘获处插值到实验平均峰值能量，斜率对应约 1 GV/m 的示意平均加速梯度。');
  note=l('Illustrative gain · measured endpoint','增能过程示意 · 终点取实验均值');
  const g=chart([20,25,30,35,40,45,50],[0,10,20,30],z,energy);
  svg=g.base+g.curve(x=>30*fraction(x,20.105,50),teal)+g.mark(mm,s.witnessEnergy,blue);
 }else if(id==='ffBend'){
  title=l('Momentum determines the orbit radius','动量决定弯曲半径');
  description=l('The same field sends the lower-momentum bunch much farther down. The calculated intercepts use a uniform dipole field.','同一磁场下，动量较低的束团向下偏转得更多。图中落点按均匀磁场计算。');
  note=l('Illustrative ESPEC setting · 42 mT','ESPEC 示意设置 · 42 mT');
  const g=chart([0,.2,.4,.6,.8,1,1.1],[-300,-200,-100,0],l('Distance from magnet entrance / m','距磁铁入口 / m'),l('Height / mm','竖直位置 / mm'),[[391,head,blue],[534,newborn,teal]]);
  svg=g.base;
  for(const [e,c]of [[680,blue],[30,teal]]){
   const fn=x=>track(e,FF.magnet+x)[1]*1000,d=clamp(s.x-FF.magnet,0,1.07);
   svg+=path(seq(120,j=>{const u=1.07*j/119;return [g.x(u),g.y(fn(u))];}),c,2.5)+dot(g.x(d),g.y(fn(d)),c);
  }
 }else if(id==='ffImage'){
  title=l('Width of one energy peak','一发能谱的峰宽');
  description=l('Each point sums one 68-pixel row. The orange cursor follows the screen. Interpolating the two teal crossings gives the width.','每个数据点累加同一行的 68 个像元。橙色游标跟随屏幕选行，两侧半高处分别插值求交点，得到峰宽。');
  note=l('Synthetic peak · fixed energy calibration','合成能谱峰 · 固定能量刻度');
  const g=chart([28,29,30,31,32],[0,.25,.5,.75,1],energy,l('Intensity / relative','强度 / 相对值'));
  const {left,right,spectrum}=plateData;
  svg=g.base+path(spectrum.map(q=>[g.x(q.E),g.y(q.y)]),blue,2.7)+g.mark(s.row.E,s.row.y)+line([g.x(left),g.y(.5)],[g.x(right),g.y(.5)],teal,3)+[left,right].map(x=>dot(g.x(x),g.y(.5),teal,3.2)).join('');
 }else{
  title=l('Peak position across repeated shots','多发测量的峰位变化');
  description=l('Blue shows every fourth shot. The green line is the mean so far. The pale band spans one reported standard deviation either side of 30 MeV.','蓝色每四发取一个点，绿色显示截至当前的平均值。浅色区域是实验均值 30 MeV 上下各一个标准差。');
  note=l('Synthetic series · one column per shot in the 3D view','合成序列 · 三维屏幕每列表示一发');
  const g=chart([0,200,400,600,800,1000],[22,26,30,34,38],l('Shot number','发次'),l('Peak energy / MeV','峰值能量 / MeV'));
  svg=g.base+'<rect x="64" y="'+g.y(32)+'" width="590" height="'+(g.y(28)-g.y(32))+'" fill="#238c81" opacity=".09"/>';
  const n=Math.ceil(s.shot/4),draw=seq(n,j=>[g.x(1+4*j),g.y(shots[4*j].energy)]);
  svg+=path(draw,blue,1.25)+line([g.x(0),g.y(s.stats.energy)],[g.x(s.shot),g.y(s.stats.energy)],teal,3)+g.mark(s.shot,shots[s.shot-1].energy);
 }
 return {title,description,note,svg};
}
