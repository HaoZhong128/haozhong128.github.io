import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {feedState,sigma,emitted,velocity,energy,current,linearizer,BC1,BC2,heater,compression,dispersion,transform,bunching,fodo,eta,sled,csr,wake,dbaDelay,trigger,dogleg,softLine,hardLine} from './sx-feed.js';
import {feedText} from './sx-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './sx-time.js';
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
   'Sector bends, with enlarged transverse scale.','扇形磁场模型，横向比例放大。');
  track(off,clamp(x,c.a,c.b));
 };
 const profile=(w,k)=>current(600,w)*gauss(k,w/2.35482);
 const rf=()=>{
  const a=feedState(id,0).x,b=feedState(id,1).x;
  const lo=energy(a,false),hi=energy(b,false);
  if(hi-lo<1){
   axes(ruler(-180,180),sym,l('RF phase (°)','射频相位 (°)'),l('Field / peak','电场 / 峰值'),'Relative field at the time of passage.','束团通过时的相对电场。');
   track(u=>Math.cos(u*rad),phase*180);return;
  }
  axes(ruler(a,b),ruler(lo,hi),l('Projected x (m)','纵向坐标 (m)'),'MeV',
   'Gain is allocated by position within each structure, with no net gain in gaps.','按加速管位置与长度分配示例增益，漂移段能量不变。');
  track(u=>energy(u,false),x);
 };
 if(i===0||i===1){
  axes(ruler(-6,6),ticks,'ps',l('Relative pulse','相对脉形'),
   'Purple shows the laser. Blue shows a prompt emission example.','紫色为激光，蓝色为快速光电子发射示例。');
  curve(u=>gauss(u,4.24),violet);track(u=>gauss(u-.12,4.24)*.76,6*phase);
 }else if(i===2){
  axes(ruler(0,6),ticks,'MeV','v / c','Speed follows the relativistic energy relation.','由相对论动能关系计算速度。');track(velocity,s.E);
 }else if(i===3||i===10||i===41||i===49||i===68){
  axes(ruler(0,2),[0,.5,1,1.5,2],l('Position in cells','磁格内位置'),l('Relative size','相对束斑'),
   'The two colours track orthogonal beam envelopes in a reduced optics model.','两种颜色分别表示简化光学模型中互相垂直的束流包络。');
  const fn=(u,z)=>i===3||i===10?1.32-.72*ease(u,.26,1.8):fodo(127.11+7.91*u,z);
  curve(u=>fn(u,1),orange);track(u=>fn(u,0),2*t);
 }else if([4,67].includes(i)){
  axes(ruler(-4,4),ticks,l('Time / rms width','时间 / 均方根脉宽'),l('Signal, normalized','归一化信号'),
   'Blue shows current. Orange shows accumulated charge.','蓝色表示电流，橙色表示累积电荷。');
  curve(u=>gauss(u,1),blue);track(u=>.5+.5*Math.tanh(.847*u),4*phase,orange);
 }else if(i===5){
  timeline(ticks,'Travel','运动比例','UV and electrons move in opposite directions at the port.','光口处紫外光与电子沿相反方向传播。');
  curve(u=>1-u,violet);move(u=>u);
 }else if(i===6||i===44||i===69){
  axes(sym,sym,l('Beam offset','束心偏移'),l('Difference / sum','差和比'),
   'Opposite electrodes balance at zero offset.','束流居中时左右两侧电极信号相等。');track(u=>.87*u,i===44?.78*(1-t):phase);
 }else if(i===7||i===11||i===25||i===61||i===70){
  const w=i<20?10:.80523,span=i<20?15:1.36;
  axes(ruler(-span,span),ruler(0,i<20?60:750),'ps',l('Current (A)','束流电流 (A)'),
   'Gaussian current example, with 600 pC integrated charge.','高斯脉形示例，积分电荷为 600 pC。');track(u=>profile(w,u),span*phase);
 }else if(i===8){
  timeline(ticks,'Relative power','相对功率','The two RF paths share the input power.','两个射频通道分配输入功率。');
  curve(u=>.5*ease(u),orange);move(u=>ease(u));
 }else if(i===12)plan(heater);
 else if(i===13||i===14){
  axes(ticks,sym,l('Optical phase (cycles)','光学相位 (周期)'),l('Energy change','相对能量变化'),
   'An optical wave imprints a small energy modulation. The phase scale is illustrative.','激光场写入小幅能量调制，此处光学相位为示意。');
  const fn=u=>Math.sin(u*TAU),d=i===14?t:0;
  curve(fn,grey);for(let k=0;k<66;k++){const u=k/66;point((u+d*.534*Math.sin(14.121*k)+1)%1,fn(u),teal,2.72);}
  point(t,fn(t),orange,5.5);
 }else if(i===15){
  axes(ruler(0,3),ticks,l('Relative energy spread','相对能散'),l('Remaining modulation','剩余调制'),
   'A phase-mixing example. The horizontal scale represents normalized spread.','相位混合示例。横轴表示归一化的能散。');
  track(u=>bunching(u,1),t*3);
 }else if(i===16||i===17){
  axes(sym,sym,l('Bunch time','束内时间'),l('Relative energy','相对能差'),
   'Later particles gain more. The residual curvature appears at both ends.','越晚到的粒子增益越大，两端可见残余弯曲。');
  curve(u=>.73*u,grey);track(u=>.73*u-.23*u*u,phase);
 }else if(i===18||i===19){
  axes(sym,[-1.2,-.9,-.6,-.3,0,.3],l('t / 5 ps','时间 / 5 ps'),l('Curvature (MeV)','曲率项 (MeV)'),
   'Orange shows the uncorrected curvature. Blue includes the fourth harmonic.','橙色为未修正的曲率，蓝色计入四次谐波。');
  curve(u=>linearizer(u,x).raw,orange);track(u=>linearizer(u,x).flat,phase);
 }else if(i===20||i===21)plan(BC1);
 else if(i===22){
  axes(sym,ticks,l('Aperture coordinate','归一化孔径坐标'),l('Transmission','透过率'),
   'A narrow acceptance rejects the red example rays.','准直器小孔径挡下红色示例轨迹。');
  const cut=u=>1-ease(Math.abs(u),.52,.586);
  curve(cut,teal);point(phase,cut(phase),Math.abs(phase)<.54?blue:hot);
 }else if(i===23||i===24){
  axes(ruler(-5,5),ruler(-5,5),l('Before (ps)','压缩前 (ps)'),l('After (ps)','压缩后 (ps)'),
   'Longitudinal shear follows the design R₅₆ and an example linear energy slope.','按设计 R₅₆ 和示例能量斜率计算纵向剪切。');
  curve(u=>u,grey);track(u=>transform(x,u).dt,5*phase);
 }else if(i===26||i===27||i===28){
  timeline([0,1,2,3,4,5],'Relative power','相对功率','Normalized SLED envelope. Phase reversal releases stored energy.','归一化 SLED 包络。翻转相位后释放储存能量。');
  curve(u=>sled(u).stored**2,orange);track(u=>sled(u).power,s.rfTime);
 }else if(i===29){
  axes([0,1,2,3,4,5],sym,l('Cell index','腔室序号'),l('Normalized field','归一化电场'),
   'The RF phase advances by 144° per regular cell.','相邻常规腔室间的射频相位推进为 144°。');
  const fn=u=>Math.cos(.4*TAU*u-TAU*t);curve(fn,blue);
  for(let j=0;j<=5;j++)point(j,fn(j),orange);
 }else if(i===31||i===32){
  axes(ruler(64,76),[-1,-.5,0,.5,1],l('Projected x (m)','纵向坐标 (m)'),l('Offset, relative','相对偏移'),
   'The grey line illustrates an active chicane. BC2 is set to zero here.','灰线示意弯铁开启的情况。本例 BC2 磁场为零。');
  curve(u=>.8*dispersion(BC2,u),grey);track(()=>0,clamp(x,64,76));
 }else if(i===34||i===42||i===43){
  axes(sym,[-2,-1.5,-1,-.5,0,.5],l('Bunch time','束内时间'),l('Energy, relative','相对能量'),
   'The long chamber adds a curved wake component in this synthetic profile.','合成曲线中，长束管的尾场贡献引入额外弯曲。');
  curve(u=>.373*u,grey);track(u=>.373*u+wake(u,x),phase);
 }else if(i===36||i===37||i===38){
  axes(sym,sym,l('Energy coordinate','能量坐标'),l('Time coordinate','时间坐标'),
   'Each sample slice maps to one height. Curvature shows time-dependent energy.','各时间切片对应不同高度。弯曲部分表示能量随时间变化。');
  const u=ease(x,122,128.84);
  for(let j=0;j<85;j++){
   const z=j/42-1;point((.24*z-.63*z*z)*u+.052*Math.cos(2.4*j+f),.9*z*ease(x,121.387,125.3),z>0?orange:teal,2.78);
  }
 }else if(i===39||i===40){
  timeline(ticks,'Transmission','透过率','A new shot travels along the main axis.','下一次脉冲沿主轴通过。');move(u=>ease(u,.13,.8));
 }else if(i===45||i===46||i===62||i===63){
  axes([0,20,40,60,80],[0,1,2,3,4],'ms',l('Kicker angle (°)','踢轨偏转 (°)'),
   'Green markers route to SUD. Blue markers pass to SBP on alternate shots.','绿色点为偏转进入 SUD 的脉冲，蓝色点为交替直行进入 SBP 的脉冲。');
  for(let k=0;k<5;k++){const v=trigger(k);line2(v.ms,0,v.ms,v.deg,grey);point(v.ms,v.deg,k%2?blue:teal,5);}
  const u=s.clock;point(s.shot.ms,s.shot.deg,orange,i>=62?4+2*t:6);line2(u,0,u,3.8,orange);
 }else if(i===50||i===56||i===60){
  axes(ruler(254,298),[-200,0,200,400,600,800],l('Projected x (m)','纵向坐标 (m)'),l('R₅₆ example (µm)','示例 R₅₆ (µm)'),
   'Orange omits the micro-bends. Blue illustrates first-order compensation in both cells.','橙色为无微弯铁的示例，蓝色表示两个单元中的一阶补偿。');
  curve(u=>1000*dbaDelay(u,false),orange);track(u=>1000*dbaDelay(u),x);
 }else if(i===52||i===53||i===54){
  axes(sym,[-.1,.5,1,1.5,2],l('Position, normalized','归一化位置'),l('Angle, normalized','归一化角度'),
   'Rotating equal response vectors through π cancels them in this ideal case.','理想示例中，两次等强响应的相位相差 π 时互相抵消。');
  const w=s.phase,[p,q]=csr(w);line2(0,0,0,1,orange);line2(0,1,p,q,teal);line2(0,0,p,q,blue);point(p,q);
 }else if(i===58||i===59){
  axes(sym,sym,l('Momentum variation','相对动量变化'),l('Orbit variation','轨道变化'),
   'A flatter slope indicates lower residual dispersion. The samples are synthetic.','斜率减小表示剩余色散变小，图中为合成数据。');
  curve(v=>.65*v,grey);for(let j=0;j<33;j++){
   const v=j/16-1;point(v,.056*v+.031*Math.sin(j*2.38+f),teal,3);
  }point(phase,phase*.056);
 }else if(i>=47&&i<=57||i>=64&&i<=66){
  axes(ruler(254,296),ruler(0,3),l('Projected x (m)','纵向坐标 (m)'),l('Side offset (m)','侧向偏移 (m)'),
   'One 38.757 m dogleg. Green follows SUD. Blue is the SBP tangent.','折线投影长 38.757 m。绿色为 SUD，蓝色为 SBP 直行束路。');
  curve(u=>softLine.at(u)[2],teal);curve(()=>0,blue);point(x,s.point[2],orange,5.4);
 }else rf();
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
