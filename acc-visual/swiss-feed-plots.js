import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {feedState,gainMap,velocity,energy,current,linearizer,BC1,BC2,heater,modDelay,athosChicane,collimator,compression,dispersion,transform,lengthAt,modulation,wake,separator,softLine,hardLine} from './swiss-feed.js';
import {feedText} from './swiss-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './swiss-time.js';
const ticks=[0,.25,.5,.75,1],sym=[-1,-.5,0,.5,1],gauss=(x,w)=>Math.exp(-.5*(x/w)**2);
const ruler=(a,b)=>ticks.map(v=>+lerp(a,b,v).toFixed(3));
export function feedPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 const [en,zh,d,h]=feedText[id],{i,t,f,x}=s;
 let a,marks='',note='';
 const axes=(xs,ys,xu,yu,b,c)=>{a=chart(xs,ys,xu,yu);note=l(b,c);};
 const curve=(fn,c=grey,w=2.2)=>{marks+=a.curve(fn,c,w);};
 const track=(fn,v,c=blue)=>{marks+=a.curve(fn,c)+a.cursor(v,fn(v),c);};
 const point=(u,v,c=blue,r=4.1)=>{marks+=dot(a.X(u),a.Y(v),c,r);};
 const line2=(u,v,w,z,c=grey,r=2)=>{marks+=line([[a.X(u),a.Y(v)],[a.X(w),a.Y(z)]],c,r);};
 const phase=2*t-1;


 const move=(fn,col=blue)=>track(fn,t,col);
 const timeline=(y,name,cn,desc,z)=>axes(ticks,y,l('Sequence','过程'),l(name,cn),desc,z);
 const plan=(c,scale=1000)=>{
  const p=c.p,ref=p.at(c.a)[2],height=(p.at(c.mid)[2]-ref)*scale;
  const off=v=>(p.at(v)[2]-ref)*scale;
  axes(ruler(c.a,c.b),ruler(Math.min(height,0),Math.max(height,0)),l('Projected x (m)','纵向坐标 (m)'),l('Local offset (mm)','局部偏移 (mm)'),
   'Orbit from the PSI magnet coordinates. The lateral scale changes between sections.','按 PSI 磁铁坐标生成轨道，各段横向比例不同。');
  track(off,clamp(x,c.a,c.b));
 };
 const slice=(b,width)=>{
  axes(ruler(-width,width),ruler(-width,width),l('Before (fs)','压缩前 (fs)'),l('After (fs)','压缩后 (fs)'),
   'The slope gives the rms length ratio in the linear model.','线性模型中斜率等于压缩后的均方根脉宽与初始值之比。');
  curve(u=>u,grey);track(u=>transform(b,x,u).dt,width*phase);
 };
 const peak=(w,limit,max)=>{
  axes(ruler(-limit,limit),ruler(0,max),'fs',l('Peak profile (A)','电流 (A)'),
   'A Gaussian at fixed charge. Width is rms, the current is calculated.','固定电荷的高斯示例，脉宽采用均方根，电流由模型计算。');
  track(u=>current(200,w)*gauss(u,w),limit*phase);
 };
 const rf=()=>{
  const a=feedState(id,0).x,b=feedState(id,1).x;
  const lo=energy(a,i>=70),hi=energy(b,i>=70);
  if(hi-lo<1){
   axes(ruler(-180,180),sym,l('RF phase (°)','射频相位 (°)'),l('Field / peak','电场 / 峰值'),'Relative field at the time of passage.','束团通过时的相对电场。');
   track(u=>Math.cos(u*rad),phase*180);return;
  }
  axes(ruler(a,b),ruler(lo,hi),l('Projected x (m)','纵向坐标 (m)'),'MeV',
   'Gain is allocated by surveyed structure length, with no net gain in gaps.','按加速管位置与长度分配示例增益，漂移段能量不变。');
  track(u=>energy(u,i>=70),x);
 };
 if(i===0||i===1){
  axes(ruler(-6,6),ticks,'ps',l('Relative pulse','相对脉形'),
   'Purple shows the laser. Blue shows a prompt emission example.','紫色为激光，蓝色为快速光电子发射示例。');
  curve(u=>gauss(u,2.9),violet);track(u=>gauss(u-.12,2.9)*.76,6*phase);
 }else if(i===2){
  axes(ruler(0,6),ticks,'MeV','v / c','Speed follows the relativistic energy relation.','由相对论动能关系计算速度。');track(velocity,s.E);
 }else if([3,10,41,86,90].includes(i)){
  axes(sym,sym,l('Horizontal','横向位置'),l('Kick, relative','归一化偏转'),
   'Linear and quadratic responses are compared at a fixed scale.','在固定尺度上比较一次和二次磁场的响应。');
  curve(u=>-u,grey);track(u=>i===86?-(u*u):u*.84,phase);
 }else if([4,6,89].includes(i)){
  axes(ruler(-4,4),ticks,l('Time / rms width','时间 / 均方根脉宽'),l('Signal, normalized','归一化信号'),
   'Blue shows current. Orange shows accumulated charge.','蓝色表示电流，橙色表示累积电荷。');
  curve(u=>gauss(u,1),blue);track(u=>.5+.5*Math.tanh(.847*u),4*phase,orange);
 }else if(i===5){
  timeline(ticks,'Travel','运动比例','UV and electrons move in opposite directions at the port.','光口处紫外光与电子沿相反方向传播。');
  curve(u=>1-u,violet);move(u=>u);
 }else if(i===7||i===32||i===64||i===79){
  timeline(ticks,'Transmission','透过率','Blue shows the open path. The dashed cursor follows the selected pulse.','蓝色表示打开的通道，虚线跟随选中的脉冲。');
  curve(u=>1-ease(u,.38,.67),grey);move(u=>.96);
 }else if(i===8||i>=43&&i<=45){
  axes([-7,0,7,14,21,28,35],ticks,'ns',l('Two bunches','两束电子'),
   'Bunch separation is to scale. Individual widths are enlarged.','束团间隔按比例绘制，单束宽度被放大。');
  track(u=>gauss(u,1.39)+gauss(u-28,1.39),42*t-7);
 }else if(i===12||i===20||i===82){
  axes(sym,sym,l('Arrival error','到达偏差'),l('Relative voltage','相对电压'),
   'The steep slope around zero makes a sensitive time reference.','过零附近的陡峭斜率提供灵敏的时间参考。');
  track(u=>Math.sin(1.4*u),phase);
 }else if(i===13)plan(heater);
 else if(i===14||i===15||i===59||i===67){
  axes(ticks,sym,l('Optical phase (cycles)','光学相位 (周期)'),l('Energy change','相对能量变化'),
   'An optical wave imprints a small energy modulation. The phase scale is illustrative.','激光场写入小幅能量调制，此处光学相位为示意。');
  const fn=u=>Math.sin(u*TAU),d=i===15?t:0;
  curve(fn,grey);for(let k=0;k<66;k++){const u=k/66;point((u+d*.534*Math.sin(14.121*k)+1)%1,fn(u),teal,2.72);}
  point(t,fn(t),orange,5.5);
 }else if(i===16||i===17){
  axes(sym,sym,l('Bunch time','束内时间'),l('Relative energy','相对能差'),
   'Later particles gain more. The residual curvature appears at both ends.','越晚到的粒子增益越大，两端可见残余弯曲。');
  curve(u=>.73*u,grey);track(u=>.73*u-.23*u*u,phase);
 }else if(i===18||i===19){
  axes(sym,[-3,-2,-1,0,1],l('Bunch time','束内时间'),l('Curvature (MeV)','曲率项 (MeV)'),
   'Orange shows the uncorrected curvature. Blue includes the fourth harmonic.','橙色为未修正的曲率，蓝色计入四次谐波。');
  curve(u=>linearizer(u,x).raw,orange);track(u=>linearizer(u,x).flat,phase);
 }else if([21,22,24].includes(i))plan(BC1);
 else if([35,36].includes(i))plan(BC2);
 else if([23,57,77,85].includes(i)){
  axes(sym,ticks,l('Aperture coordinate','归一化孔径坐标'),l('Transmission','透过率'),
   'A narrow acceptance rejects the red example rays.','准直器小孔径挡下红色示例轨迹。');
  const cut=u=>1-ease(Math.abs(u),.52,.586);
  curve(cut,teal);point(phase,cut(phase),Math.abs(phase)<.54?blue:hot);
 }else if(i===25||i===39)slice(i===25?BC1:BC2,i===25?2900:360);
 else if(i===26||i===40){
  const k=i===26?.36:.02;
  axes(ruler(0,1/k),ticks,'THz',l('Form factor squared','形状因子平方'),
   'Shorter Gaussian pulses retain coherence at higher frequencies.','更短的高斯脉冲在更高频率仍能保持相干。');
  curve(u=>Math.exp(-((TAU*u*k*2)**2)),orange);track(u=>Math.exp(-((TAU*u*k)**2)),t/k);
 }else if(i===27||i===28){
  axes(sym,sym,l('Bunch time','束内时间'),l('Relative height','归一化高度'),
   'Deflection grows into a vertical trace along the drift.','偏转角经过漂移转为竖向条纹。');
  track(u=>u*ease(x,84.5,90.47),phase);
 }else if(i===29){
  timeline(ticks,'Screen travel','屏幕行程','The diagnostic shot ends before the screen moves.','诊断束团已停止，随后屏幕退出。');
  move(u=>ease(u,0,.67));
 }else if(i===37||i===38){
  axes(sym,ticks,l('Bunch time','束内时间'),l('Relative signal','归一化信号'),
   'The blue core is short compared with the orange envelope.','蓝色短核心与橙色宽包络采用同一时间轴。');
  curve(u=>gauss(u,.6),orange);track(u=>gauss(u,.196),phase);
 }else if(i>=46&&i<=48||i===70||i===71){
  axes([0,14,28,42,56],[-1,0,1,2],'ns',l('Vertical kick (mrad)','竖直偏转 (mrad)'),
   'Orange is DC and purple is AC. The sum cancels for slot one and adds for slot two.','橙色为直流，紫色为交流。第一束相消，第二束相加。');
  curve(u=>separator(u).dc,orange);curve(u=>separator(u).ac,violet);
  track(u=>separator(u).total,56*t);point(i<70?28:0,i<70?1.8:0,teal,6.3);
 }else if(i===49||i===50||i===72||i===73){
  axes([264,267,270,273,276],[0,2.5,5,7.5,10],l('Projected x (m)','纵向坐标 (m)'),l('Height (mm)','高度 (mm)'),
   'A smooth transfer models the measured 10 mm separation at the septum.','用平滑曲线示意隔板处 10 mm 的设计分离。');
  const fn=u=>softLine.at(u)[1]*1e3;curve(fn,teal);curve(()=>0,blue);point(x,i<70?fn(x):0,i<70?teal:blue,5.9);
 }else if(i===54||i===55){
  axes(ruler(304,313),ruler(0,10),l('Projected x (m)','纵向坐标 (m)'),l('Height (mm)','高度 (mm)'),
   'The pair of vertical bends restores the common height.','一对竖直弯铁使两条支路恢复同一高度。');
  track(u=>softLine.at(u)[1]*1000,x);
 }else if(i>=51&&i<=58||i===74){
  axes([274,290,306,322,339],[-4,-3,-2,-1,0],l('Projected x (m)','纵向坐标 (m)'),l('Side offset (m)','侧向偏移 (m)'),
   'The two paths end up parallel. Green follows Athos.','两条支路最后恢复平行，绿色为 Athos。');
  const fn=u=>softLine.at(u)[2];curve(fn,teal);curve(()=>0,blue);point(x,i<70?fn(x):0,i<70?teal:blue);
 }else if([60,61,63,80,81].includes(i)){
  axes(ticks,sym,l('Head to tail','束头至束尾'),l('Relative energy','归一化能差'),
   'A stronger wake lowers tail energy and flattens a positive chirp.','较强尾场降低束尾能量，可修正正斜率啁啾。');
  curve(u=>u-.5,orange);track(u=>u-.5-.94*t*wake(u),t);
 }else if(i===65||i===66)plan(athosChicane);
 else if(i===68)plan(modDelay);
 else if(i===69||i===91)peak(20,70,4000);
 else if(i>=83&&i<=88)plan(collimator);
 else rf();
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
