import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {gate,beta,pulsePeak,rfShift,linError,rfEnvelope,transfer,slide,dba,csr,lengthAt,energy,trigger} from './sac-feed.js';
import {feedLine as L,bl2Line as A,bl3Line as B,BC1,BC2,BC3,BC4,mid,compressors,dogleg} from './sac-feed-orbit.js';
import {feedText} from './sac-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './sac-time.js';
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

 const clocks=()=>{
  axes([0,20,40,60,80,100],[0,2,4,6,8],'ms','GeV','Example alternation at 60 Hz. Teal marks BL2 and blue marks BL3. Times are relative to the first illustrated slot.','示例按 60 Hz 交替。青色为 BL2，蓝色为 BL3。时刻以示例的第一个时隙为零点。');
  for(let j=0;j<6;j++){
   const p=trigger(j),y=p.E/1e3,c=j%2?blue:teal;
   line2(p.ms,0,p.ms,y,c,2.5);point(p.ms,y,c,3+4*gauss(5*t-j,.275));
  }
 };
 const match=(lo,hi)=>{
  axes(ruler(lo,hi),[0,.5,1,1.5,2],'m',l('Relative width','相对宽度'),'Illustrative beam envelopes along the last quadrupoles. Teal is horizontal and violet vertical.','末段四极铁之间的示意包络。青色为水平，紫色为竖直。');
  for(const k of [-1,1])track(v=>1.2-.51*(v-lo)/(hi-lo)+k*.36*Math.sin(2*TAU*(v-lo)/(hi-lo)),x,k<0?teal:violet);
 };
 if(idx===2){
  if(i<3||i===8){
   axes([382,400,418,436,454],[-1,0,1,2,3,4],'m',l('Heading / °','方向角 / °'),'Four 1.5° bends take the BL2 orbit away from the central line and restore a parallel tangent.','四块 1.5° 弯铁使 BL2 离开中央轴线，最后恢复平行方向。');
   track(v=>A.heading(v)/rad,x,teal);
  }else if(i===3){
   axes([382,400,418,436,454],[-.2,-.1,0,.1,.2],'m',l('Dispersion / m','色散 / m'),'Fitted dispersion lobes in the two achromats have opposite signs. The scale is approximate.','两组消色散段内的色散峰符号相反。曲线依据布局拟合，纵轴为近似值。');
   track(dba,x,teal);
  }else if(i<=7){
   axes([382,400,418,436,454],[-1.1,-.55,0,.55,1.1],'m',l('Relative kick','相对偏转'),'Teal shows π phase advance and orange an example 0.75π mismatch. Only a first-order pair of equal kicks is represented.','青色表示相位推进 π，橙色表示 0.75π 的失配示例。仅保留一阶等强偏转。');
   curve(v=>csr(v,.75*Math.PI)[1],orange);track(v=>csr(v)[1],x,teal);
   point(x,csr(x)[0],violet);
  }else if(i===9){
   axes(sym.map(v=>v*.3),[-9,-4.5,0,4.5,9],'δ / %','Δt / fs','Teal is the near-isochronous BL2 ideal. Blue shows the BL3 energy chicane for comparison.','青色为 BL2 接近等时的理想值，蓝色为 BL3 测能折线的对照。');
   curve(v=>BC4.R*v*10/.299792458,blue);track(()=>0,.3*phase,teal);
  }else match(464,480);
 }else if(idx===3){
  if(i===0)clocks();
  else if(i===1||i===2){
   axes([382,386,390,394,398],[0,.1,.2,.3,.4,.5],'m','z / m','BL3 stays on the blue centreline. The teal trajectory shows where a different pulse would be sent.','BL3 保持在蓝色中心线上。青色轨迹表示另一脉冲可能选择的路径。');
   curve(v=>A.at(v)[2],teal);track(()=>0,x);
  }else if(i===3||i===4){
   axes([394,402,410,418,426],[-80,-60,-40,-20,0],'m','z / mm','The blue curve shows the BL3 reference trajectory. The orange curve illustrates an off-energy electron rejected near the centre.','蓝线为 BL3 参考轨道。橙线示意能量异常的电子在中心附近被截去。');
   const z=v=>1000*B.at(v)[2];curve(v=>z(v)-8*slide(BC4,v),orange);track(z,x);
  }else if(i<=6){
   axes(sym.map(v=>v*.3),[-9,-4.5,0,4.5,9],'δ / %','Δt / fs','The first-order delay is R₅₆δ / c. The grey reference corresponds to zero R₅₆.','一阶时差按 R₅₆δ / c 估算。灰线对应零纵向色散。');
   curve(()=>0);track(v=>BC4.R*v*10/.299792458,.3*phase);
  }else if(i===7){
   axes(sym.map(v=>v*32),[0,65,130,195,260],'fs','pC','A synthetic integrated charge signal approaches 250 pC for the selected core.','所选核心的合成积分信号逐渐接近 250 pC。');track(v=>125*(1+Math.tanh(v/9)),32*phase);
  }else match(436,460);
 }else if(i===0){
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
  const deg=i===13?-15:i===21?-22:i===28?-48:0;
  axes([-90,-45,0,45,90],ticks,l('Phase / °','相位 / °'),l('Relative gain','相对增能'),'An illustrative cosine response. The orange marker is the operating phase and blue samples the field around it.','示例按余弦场计算。橙点为采用的相位，蓝点在该相位附近扫描。');
  track(v=>Math.cos(v*rad),deg+16*phase);point(deg,Math.cos(deg*rad),orange);
 }else if(i===15){
  axes(sym.map(v=>v*140),sym,'fs',l('Timing error','时间误差'),'A small timing offset produces a proportional phase offset. The vertical axis is normalized to the display range.','小的到达时差对应成比例的相位偏差。纵轴按显示范围归一化。');
  track(v=>v/140,phase*140);
 }else if(i===16||i===17||i===22||i===29||i===30||i===37||i===38){
  const c=i<=17?BC1:i===22?BC2:i<=30?BC3:mid;
  const top=c===mid?10:c===BC3?200:c===BC2?400:200;
  axes(ruler(Math.floor(c.a-2),Math.ceil(c.b+1)),ruler(0,top),'m','z / mm','The curve follows the reference orbit through four finite bending magnets. The transverse scale is enlarged.','曲线沿四块有限长度的弯铁跟踪参考轨道。横向尺度经过放大。');
  track(v=>1000*L.at(v)[2],x);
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
  axes(sym.map(v=>v*24),sym,'fs',l('Relative offset','相对位置'),'The diagnostic streak maps time to screen position. With the deflector off all slices return near the centre.','诊断偏转把时间映射到屏上位置。关闭偏转场后，各切片重新靠近中心。');
  const g=i===33?t:i===34?1:1-t;
  track(v=>v*g/24,24*phase,teal);
 }else if(i===40||i===42)clocks();
 else if(i===41){
  axes([332,344,356,368,380],[6.4,6.8,7.2,7.6,8],'m','GeV','Only the higher-energy pulse receives the additional 1.3 GeV. Station assignments are schematic.','只有高能脉冲额外获得 1.3 GeV。射频站分配为示意。');
  curve(v=>energy(v,true)/1e3,blue);track(v=>energy(v)/1e3,x,teal);
 }else{
  const range=i===20?[17,49,0,400]:i===27?[65,120,400,1400]:[200,335,3000,6600];
  axes(ruler(range[0],range[1]),ruler(range[2],range[3]),'m','MeV','Energy changes in the powered sections only. Individual station gains interpolate the published landmarks.','仅在供电的加速管中增能。各站增量按公开能量节点插值。');
  track(v=>energy(v),x);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
