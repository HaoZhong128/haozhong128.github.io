import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {gate,beta,pulsePeak,rfShift,linError,rfEnvelope,transfer,slide,lengthAt,energy,trigger,eta,profile,widthTR,turns,timingResidual} from './sp8-feed.js';
import {feedLine as L,feedTR as H,BC1,BC2,BC3,mid,compressors} from './sp8-feed-orbit.js';
import {feedLine as sac} from './sac-feed-orbit.js';
import {feedText} from './sp8-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './sp8-time.js';
const ticks=[0,.25,.5,.75,1],sym=[-1,-.5,0,.5,1],gauss=(x,w)=>Math.exp(-.5*(x/w)**2);
const ruler=(a,b)=>ticks.map(v=>+lerp(a,b,v).toFixed(3));
export function feedPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 const [en,zh,d,h]=feedText[id],{i,t,f,x,idx}=s;
 let a,marks='',note='';
 const axes=(xs,ys,xu,yu,b,c)=>{a=chart(xs,ys,xu,yu);note=l(b,c);};
 const curve=(fn,c=grey,w=2.2)=>{marks+=a.curve(fn,c,w);};
 const track=(fn,v,c=blue)=>{marks+=a.curve(fn,c)+a.cursor(v,fn(v),c);};
 const point=(u,v,c=blue,r=4.1)=>{marks+=dot(a.X(u),a.Y(v),c,r);};
 const line2=(u,v,w,z,c=grey,r=2)=>{marks+=line([[a.X(u),a.Y(v)],[a.X(w),a.Y(z)]],c,r);};
 const phase=2*t-1;

 if(i===0){
  axes(ticks,ticks,l('Emission time','发射时间'),l('Relative charge','相对电荷'),'Sample particles represent extraction from the emitting surface. Counts and times are scaled.','从阴极表面引出的电荷以示例粒子表示，数量与时间经过缩放。');track(v=>ease(v),f);
 }else if(i===1){
  axes([0,125,250,375,500],ticks,'keV','v / c','The reference electron gains 500 keV in the gun gap. Its speed is computed relativistically.','参考电子在枪内获得 500 keV，速度按相对论计算。');track(v=>beta(.001*v),s.E*1000);
 }else if(i===2){
  axes([-2,-1,0,1,2],ticks,'µs',l('Relative current','相对电流'),'A schematic three-microsecond pulse. A much narrower slice is admitted by the chopper.','示意的三微秒长脉冲。切束器只放行其中极窄的一段。');
  track(v=>ease(v,-1.64,-1.36)*(1-ease(v,1.36,1.64)),phase*2);
 }else if(i<=4){
  axes([-1.5,-.75,0,.75,1.5],ticks,'ns',l('Transmission','透过率'),'The illustrative central gate has a 1 ns full width at half maximum. The time axis is now in nanoseconds.','示意时间窗的半高全宽为 1 ns。此处横轴已切换到纳秒。');
  track(gate,i===3?lerp(-1.29,-.5,t):lerp(-.5,1.25,t),teal);
 }else if(i===5||i===6){
  axes([-500,-250,0,250,500],[300,375,450,525,600],'ps','keV','An example 200 kV subharmonic field. The centre loses about 100 keV while the slope is positive.','示例按 200 kV 次谐波场计算。中心损失约 100 keV，同时能量斜率为正。');
  curve(()=>500);track(v=>400+1000*rfShift(v*.001),500*phase,phase<0?teal:orange);
 }else if(i===7||i===8||i===11){
  axes([1.25,2.75,4.25,5.75,7.25],[0,250,500,750,1000],'m',l('Width / ps','脉宽 / ps'),'The narrowing envelope is interpolated from published bunching landmarks. The widths are illustrative.','压缩包络依据公开的聚束节点插值，脉宽为演示值。');track(lengthAt,x);
 }else if(i===9||i===14){
  const n=i===9?1:2;
  axes(sym,[0,.3,.6,.9,1.2],l('Within bunch','束内位置'),l('Relative curvature','相对曲率'),'Grey shows sinusoidal RF curvature. Blue subtracts the leading term with a harmonic field. The cancellation is illustrative.','灰色为正弦场的曲率。蓝色表示用谐波场抵消主要弯曲项的原理示例。');
  const peak=linError(1,n).raw;
  curve(v=>linError(v,n).raw/peak);track(v=>(linError(v,n).raw-linError(v,n).cor)/peak,phase);
 }else if(i===10||i===12){
  axes(ticks,ticks,l('Position fraction','位置比例'),l('Relative deviation','相对偏差'),'Grey is an illustrative uncorrected deflection. Teal represents the smaller deviation after compensation.','灰色为未校正的偏转示例。青色表示补偿后更小的轨道偏差。');
  curve(v=>v*v);track(v=>.12*v*v,t,teal);
 }else if(i===13||i===21||i===28||i===36){
  const deg=i===13?-15:i===21?-22:i===28?-27:0;
  axes([-90,-45,0,45,90],ticks,l('Phase / °','相位 / °'),l('Relative gain','相对增能'),'An illustrative cosine response. The orange marker is the operating phase and blue samples the field around it.','示例按余弦场计算。橙点为采用的相位，蓝点在该相位附近扫描。');
  track(v=>Math.cos(v*rad),deg+16*phase);point(deg,Math.cos(deg*rad),orange);
 }else if(i===15){
  axes(sym.map(v=>v*140),sym,'fs',l('Timing error','时间误差'),'A small timing offset produces a proportional phase offset. The vertical axis is normalized to the display range.','小的到达时差对应成比例的相位偏差。纵轴按显示范围归一化。');
  track(v=>v/140,phase*140);
 }else if(i===16||i===17||i===22||i===29||i===30||i===37||i===38){
  const c=i<=17?BC1:i===22?BC2:i<=30?BC3:mid;
  const top=c===mid?10:c===BC3?200:c===BC2?400:200;
  axes(ruler(Math.floor(c.a-2),Math.ceil(c.b+1)),ruler(0,top),'m','z / mm','The curve follows the reference orbit through four finite bending magnets. The transverse scale is enlarged.','曲线沿四块有限长度的弯铁跟踪参考轨道。横向尺度经过放大。');
  track(v=>1000*sac.at(v)[2],x);
 }else if(i===18){
  axes([-8,-4,0,4,8],ticks,'mm',l('Relative density','相对密度'),'Orange marks an example opening. Outside trajectories are stopped. The accepted charge is a model value.','橙线标出示例开口。外侧轨迹在狭缝处截止，接收电荷为模型值。');
  curve(v=>gauss(v,2.93));for(const j of [-1,1])line2(3.8*j,0,3.8*j,1,orange,3);
  point(phase*8,gauss(phase*8,2.93),Math.abs(phase*8)>3.8?orange:teal);
 }else if(i===19||i===23||i===24||i===32){
  const c=i===19?BC1:i<=24?BC2:BC3,d0=lengthAt(c.a)/2;
  axes(sym.map(v=>v*d0),sym.map(v=>v*d0),'Δt₀ / ps','Δt / ps','A thin linear chirp is propagated with Δt = Δt₀ + R₅₆δ / c. The schematic interpolation omits collective effects.','按 Δt = Δt₀ + R₅₆δ / c 传播线性能量斜率。示意插值省略了集体效应。');
  curve(v=>v);curve(v=>transfer(c,v,x).after,blue);
  for(let j=-5;j<=5;j++){const v=d0*j/5;point(v,transfer(c,v,x).after,j<0?teal:orange,3);}
 }else if(i===25){
  axes(ticks,ticks,l('Radial distance','径向距离'),l('Relative field','相对场幅'),'The accelerating mode stays near the beam. A higher-order wake can propagate to a lossy ring. The two profiles are schematic.','加速模式保留在轴线附近，高阶尾场可传播至吸收环。两条分布均为示意。');
  curve(v=>gauss(v,.214),blue);track(v=>gauss(v-.641,.265),t,teal);
 }else if(i===26){
  axes([0,.5,1,1.5,2,2.5],[-1,0,1,2,3],'µs',l('Field ratio','场幅比'),'Teal is the stored field and orange the outgoing wave. The example drive switches phase after 2 µs.','青色为储能场，橙色为输出波。示例在 2 µs 后切换驱动相位。');
  curve(v=>rfEnvelope(v).cavity,teal);track(v=>rfEnvelope(v).out,t*2.5,orange);
 }else if(i===31){
  axes([0,1,2,3,4],ticks,'kσ',l('Coherence factor','相干因子'),'For a Gaussian bunch the coherent intensity factor falls as exp[−(kσ)²]. The chosen frequency is a scan variable.','高斯束团的相干强度因子按 exp[−(kσ)²] 衰减。频率为示意扫描变量。');
  track(v=>Math.exp(-v*v),4*t,violet);
 }else if(i===33||i===34||i===35){
  axes(sym.map(v=>v*800),sym,'fs',l('Relative offset','相对位置'),'The diagnostic streak maps time to screen position. With the deflector off all slices return near the centre.','诊断偏转把时间映射到屏上位置。关闭偏转场后，各切片重新靠近中心。');
  const g=i===33?t:i===34?1:1-t;
  track(v=>v*g/800,800*phase,teal);
 }else if(i===40||i===43){
  const energy=i===40;
  axes([0,20,40,60,80,100],energy?[0,2,4,6,8]:[-1,-.5,0,.5,1],'ms',energy?'GeV':l('Kicker polarity','踢铁极性'),'Six example slots at 60 Hz. Orange marks XSBT. Red is a reverse-current reset without a bunch.','60 Hz 时钟的六个示例时隙。橙色送往 XSBT，红色反向励磁复位，时隙内没有束团。');
  for(let j=0;j<6;j++){
   const g=trigger(j),h=energy?g.E*.001:g.polarity,c=g.blank?hot:g.id===8?orange:g.id===3?blue:teal;
   const live=s.clock.slot===j;
   line2(g.ms,0,g.ms,h,c,live?3.4:1.8);point(g.ms,h,c,live?energy?6.7:4+3*s.t:3.4);
   if(g.blank&&energy)line2(g.ms-1,.55,g.ms+1,.55,hot,3);
  }
 }else if(i===42||i===44){
  const {current,best}=s.sync;
  axes([0,10,20,30,40],[-2.2,-1.1,0,1.1,2.2],l('Candidate turn','候选圈次'),'ns','Wrapped error to the nearest 238 MHz edge. Blue shows the search, green the smallest error so far.','折算到最近的 238 MHz 边沿。蓝点显示依次检查的圈次，绿点保留目前最接近零的结果。');
  line2(0,0,40,0,grey,1.2);
  for(const {turn,ps} of turns)point(turn,ps*.001,turn<=current.turn?blue:grey,turn===current.turn?5.1:2.45);
  point(best.turn,best.ps*.001,teal,6.2);
 }else if(i===45){
  axes(ticks,[-50,-25,0,25,50],l('Fine adjustment','精调过程'),'ps','Zoom to ±50 ps for a simulated correction. The ±6 ps guides give the scale of the rms specification.','将时间轴放大至 ±50 ps，演示微调。两条 ±6 ps 参考线表示均方根指标的量级。');for(const j of [-1,1])line2(0,6*j,1,6*j,teal);track(timingResidual,t);
 }else if(i<42){
  const range=i===20?[17,49,0,400]:i===27?[65,120,400,1400]:[200,382,3000,8000];
  axes(ruler(range[0],range[1]),ruler(range[2],range[3]),'m','MeV','A sample station sequence for the 8 GeV injection pulse.','按 8 GeV 注入脉冲构造各站能量增益。');track(energy,x);
 }else if(i===47){
  axes([0,150,300,450,610],[0,100,200,300,400],'m','A','The model spreads a 200 pC pulse in time. The estimated Gaussian peak current falls.','示例中 200 pC 脉冲随时间展宽，估计的高斯峰值电流降低。');track(u=>pulsePeak(200,widthTR(u)),x);
 }else if(i===51){
  axes([0,150,300,450,610],[0,.2,.4,.6,.8],'m','nm rad','The emittance trend illustrates photon recoil over the transport line using the NAPAC 2022 example as a guide.','参考 NAPAC 2022 示例构造发射度增长趋势，说明光子反冲的影响。');track(profile,x);
 }else if([48,49,50,68,71,74].includes(i)){
  const bounds=i<=50?[25,130]:i===68?[429,486]:i===71?[490,559]:[550,603];
  axes(ruler(...bounds),[-3,-1.5,0,1.5,3],'m','η / m','Schematic, based on the published optics. Blue is horizontal dispersion, green vertical.','根据公开光学图构造的示意曲线。蓝色表示水平色散，绿色表示垂直色散。');
  for(let j=0;j<2;j++)track(u=>eta(u)[j],x,j?teal:blue);
 }else if([53,54,55,67,70,72].includes(i)){
  const bounds=i<56?[122,209]:[387,560];
  axes(ruler(...bounds),[-10,-7.5,-5,-2.5,0],'m',l('Level / m','高度 / m'),'The lower tunnel is 9 m below the storage orbit. Horizontal scale follows path length.','下层隧道低于储存轨道 9 米。横轴为沿束路的里程。');track(v=>H.at(v)[1],x);
 }else if(i===56||i===57||i===75){
  axes(sym,ticks,'x / mm','A · B','Normalised difference signals from opposite electrodes. The orbit scan is synthetic.','相对电极的归一化读数，轨道扫描为合成数据。');for(const j of [-1,1])track(u=>.5+.267*j*u,phase,j<0?teal:blue);
 }else if(i>=58&&i<=60){
  axes([-2,-1,0,1,2],ticks,'mm',l('Density','相对密度'),'The spot is enlarged. Widths illustrate repeated diagnostic pulses on a fixed scale.','束斑画面放大显示。图上以固定标尺比较多个诊断脉冲的示意束宽。');curve(u=>gauss(u,.558),grey);
  track(u=>gauss(u,.558-.324*(i===58?0:i===59?t:1)),1.54*phase);
 }else if([62,69,73,76].includes(i)){
  axes([-3,-1.5,0,1.5,3],ticks,'ps',l('Signal','相对信号'),'A normalised model waveform for the current transformer. The area gives charge after calibration.','电流变压器的归一化模拟波形。标定后可按面积得到电荷。');track(u=>gauss(u,widthTR(x)/2.355),phase*3);
 }else if([61,65,66].includes(i)){
  axes(ticks,[0,.4,.8,1.2,1.6],l('Lattice fraction','区间进度'),l('Envelope','归一化包络'),'Illustrative envelope oscillations. Opposite planes peak at different positions.','示意包络振荡。两个平面在不同位置达到峰值。');for(const j of [-1,1])track(u=>.88+j*.45*Math.cos(TAU*2.73*u),t,j<0?blue:teal);
 }else if(i<77){
  axes([0,90,180,270,360],[-30,-10,10,30,50],'m','°','The 55.2° arc is followed by a vertical descent. A switching magnet joins the old line.','55.2° 弧段之后进入下坡，切换磁铁将轨迹接入原有输运线。');track(u=>H.heading(u)/rad,x);
 }else if(i<80){
  axes([-9,-7,-5,-3,-1],[0,180,360,540,720],l('To exit / m','距出口 / m'),'mm','A fitted sequence of three DC sections precedes the pulsed septum.','按三段直流磁铁拟合进入脉冲隔板之前的轨迹。');track(u=>-1000*H.at(603+u)[2],x-603);
 }else if(i===81){
  axes(ticks,ticks,l('Pulse time','脉冲时序'),l('Relative field','相对磁场'),'A half sine illustrates pulsed operation. The crossing is timed near the maximum.','半正弦表示脉冲励磁方式。束团在场强接近最大处通过。');track(u=>Math.sin(Math.PI*u),t);
 }else{
  axes([-2.4,-1.8,-1.2,-.6,0],[0,15,30,45,60],l('To exit / m','距出口 / m'),'mm','The grey line is the example bump amplitude. The last bend straightens at 21.7 mm inward.','灰线表示示例凸轨幅度，末级弯铁使新束在向内偏移 21.7 mm 处恢复平行。');
  line2(-2.4,12.4,0,12.4);line2(-1.3,17,0,17,orange,5);track(u=>-1000*H.at(603+u)[2],x-603);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
