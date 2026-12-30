import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {gate,beta,bunch,spanAt,lens,energy,bridge,width,injectAt,bumpAt,response,spectrum,extractAt,knee,finish,ramp,loss,pulseShape,SPS} from './siam-feed.js';
import {feedTR as H,feedLBT as B,feedBooster as R,syn,cell,exitS,kickS,layout,gun as G} from './siam-feed-orbit.js';
import {feedText} from './siam-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './siam-time.js';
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

 if(i===0){
  axes(ticks,ticks,l('Time sample','时间样本'),l('Fraction emitted','发射比例'),'Illustrative turn-on. Each dot stands for many electrons.','演示开启过程。每个点代表许多电子。');track(ease1,f);
 }else if(i===1){
  axes([-.2,.5,1.5,2.5,3.3],ticks,'µs',l('Transmission','通过比例'),'Model of a 3 µs grid pulse using the 2025 settings.','按 2025 年参数绘制约 3 µs 的栅极脉冲。');track(gate,s.delay);
 }else if(i===2){
  axes([0,25,50,75,100],[0,.15,.3,.45,.6],'keV','v / c','Speed is calculated from kinetic energy using the electron rest mass.','由动能与电子静质量按相对论计算速度。');track(v=>beta(.001*v),s.E*1000);
 }else if([4,10,17,25].includes(i)){
  const j=[4,10,17,25].indexOf(i),Q=[459.09,246.40,203.56,117.73];
  axes([1,2,3,4],[0,125,250,375,500],l('Monitor','测点'),'|Q| / nC','1–4 denote CM1, CM2, CM3 and L-CT. Dots are published June 2025 integrals. The moving bar highlights the selected reading.','1 至 4 依次为 CM1、CM2、CM3、L-CT。圆点为 2025 年 6 月测得的电荷积分，动态柱突出当前读数。');
  for(const [m,q] of Q.entries()){
   line2(m+1,0,m+1,q,grey,10);point(m+1,q,m===j?teal:navy);
  }
  line2(j+1,0,j+1,t*Q[j],teal,7);
 }else if(i===3||i===5){
  axes([-105,-50,0,50,105],[-6,-3,0,3,6],l('Initial time / ps','初始时差 / ps'),'ΔK / keV','A two-gap velocity-bunching example. Positive time means a late electron. The kick amplitudes are illustrative.','双间隙速度聚束示例。正时间表示晚到。调制幅度为示意值。');
  const c=v=>1000*(i===3?bunch(v,G.PB1).k1:bunch(v,G.PB2).k2);track(c,103*phase);
 }else if(i<=8){
  axes([-105,-50,0,50,105],[-105,-50,0,50,105],l('Initial / ps','入射 / ps'),l('Local / ps','当前 / ps'),'The diagonal marks no compression. A flatter curve means a smaller spread in arrival time. Velocities and drifts are modeled.','对角线代表时宽不变。曲线越平，到达时间分散越小。按示例速度差与漂移计算。');
  curve(v=>v);track(v=>bunch(v,x).t,103*phase);
 }else if(i===9){
  axes(ticks,[0,.3,.6,.9,1.2],l('Lens passage','透镜内进程'),l('Relative width','相对宽度'),'Illustrative waist and divergence beyond the focus.','示意束腰以及焦点后的发散。');track(lens,t);
 }else if(i===11||i===12){
  axes([-8,-4,0,4,8],ticks,'mm',l('Light','亮度'),'The horizontal profile is synthetic. Only the diagnostic shot strikes the screen.','横向光强分布为合成示例。仅诊断脉冲照射屏幕。');
  const g=v=>gauss(v-1.35,2.43);curve(g);track(v=>g(v)*s.shot.hit,phase*8,teal);
 }else if(i===13||i===33||i===39){
  const ring=i!==13;
  axes([-180,-90,0,90,180],ring?[-90,-45,0,45,90]:sym,l('Phase / °','相位 / °'),ring?'V / kV':'E / E₀',
  ring?'At 85 kV the orange line marks the estimated loss per turn at this energy. The phase origin gives maximum acceleration at zero.':'Three colors sample neighboring gaps separated by 120°. One step per third of a period follows the wave crest.',
  ring?'按峰值 85 kV 作图。橙线为当前能量下每圈损失对应的电压，零相位取最大加速。':'三种颜色取样相差 120° 的相邻间隙。每过三分之一周期，波峰推进一腔。');
  if(ring)line2(-180,loss(s.E),180,loss(s.E),orange);else for(let k of [-1,1])curve(v=>Math.cos((v+120*k)*rad),k<0?teal:orange);
  track(v=>(ring?85:1)*Math.cos(v*rad),phase*180);
 }else if(i<18){
  axes([2,3.5,5,6.5,8],[0,10,20,30,40],'m','MeV','Nominal 8 → 24 → 40 MeV. A June 2025 rigidity check estimated about 35.47 MeV from the first LBT bend.','标称能量依次为 8、24、40 MeV。2025 年 6 月根据首块低能弯铁的磁刚度估算约 35.47 MeV。');track(energy,x);
 }else if(i===18){
  axes([0,.25,.5,.75,1],[-90,-60,-30,0],'m','°','The 90° diagnostic branch is inactive. Blue is the straight transfer path.','90° 诊断支路停用。蓝色表示本次直行的输运路径。');
  curve(v=>-90*clamp(v/(.4025*Math.PI/2)));track(()=>0,t);
 }else if(i===19||i===24){
  axes([0,2.5,5,7.5,10.85],[0,3,6,9,12],'m',l('Width / mm','宽度 / mm'),'The blue and orange synthetic envelopes represent orthogonal transverse planes.','蓝色和橙色示例包络分别对应两个相互垂直的横向平面。');
  curve(v=>1000*width(v,-1),orange);track(v=>1000*width(v),x);
 }else if(i===20||i===23||i===26){
  axes([0,2.5,5,7.5,10.85],[0,25,50,75,105],'m','Δθ / °','Two identical bends each add 50.5°. The septum turns toward the booster. Its angle is fitted to the floor plan.','两块同型弯铁各偏转 50.5°。隔板向增强器回转，角度根据平面图拟合。');
  track(v=>(B.heading(v)-B.heading(0))/rad,x);
 }else if(i===21||i===22){
  axes([2.5,4,5,6.5,8],[-15,-7,0,7,15],'m','Δx / mm','A synthetic dispersion of up to 0.6 m separates ±2.1% rays. The example jaws have a 10 mm half gap.','示例色散最大 0.6 m，分开动量偏差 ±2.1% 的两条轨迹。示例狭缝半宽 10 mm。');
  curve(v=>-21*bridge(v),teal);track(v=>21*bridge(v),x,orange);line2(4.298,-15,4.298,-10,navy,5);line2(4.298,10,4.298,15,navy,5);
 }else if(i===27||i===28){
  axes([-2,0,2,4,7.2],[-25,-20,-15,-10,-5,0],'m','Δx / mm','Green marks the example bumped orbit. Blue shows the incoming envelope center on the downstream side. Offsets are illustrative.','绿色为示例凸轨，蓝色为隔板下游的入射束心。偏移量为示意值。');
  curve(v=>1000*bumpAt(v),teal);
  const offset=u=>1000*injectAt(u);marks+=line(Array.from({length:82},(_,j)=>{const z=lerp(.393,cell,j/81);return [a.X(z),a.Y(offset(z))]}),blue)+a.cursor(x,offset(x),blue);
 }else if(i===29||i===30){
  axes([0,1.8,3.6,5.4,7.2],[0,2,4,6,8],'m','β / m','One 7.20 m period repeated six times. The envelope curves are qualitative and share a fixed scale.','约 7.20 m 的周期重复六次。示意包络使用同一固定纵轴。');
  curve(v=>3.33+.88*Math.sin(TAU*.5*v/cell)**2,teal);track(v=>6.77-5.7*Math.sin(TAU*.5*v/cell)**2,x%cell);
 }else if(i===31){
  axes([0,1,2,3,4],[0,7,14,21,28],'nC','mA','Current equals circulating charge divided by the 144.1 ns revolution period. The charge sweep is illustrative.','平均电流为环内电荷除以约 144.1 ns 的回转周期。电荷扫描用于演示。');track(v=>v*1000/SPS.rev,4*t);
 }else if(i===32){
  axes([0,36,72,108,144.1],sym,'ns','V / V₀','Seventeen RF periods in one turn. Tick marks indicate time slots only.','一圈包含 17 个射频周期。刻度只表示时间槽位。');track(v=>Math.cos(TAU*.118*v),SPS.rev*s.lap);
 }else if(i===34){
  axes([0,12,24,36,48],sym,l('Turn','圈次'),l('Relative x','相对位移'),'A damped oscillation is sampled once per turn. The envelope and phase are synthetic.','对衰减振荡逐圈取样。相位与衰减包络为示例。');track(response,48*t);
 }else if(i===35){
  axes([0,.125,.25,.375,.5],[0,.3,.6,.9,1.2],l('Cycles / turn','每圈周期数'),l('Cosine component','余弦分量'),'The strongest cosine projection of these 48 example turns is near 0.25 cycles per turn.','这 48 圈示例信号的余弦投影在每圈 0.25 个周期附近最强。');track(spectrum,.5*t);
 }else if(i===36||i===38){
  axes([0,.3,.6,.9,1.2],[0,400,800,1200,1600],'s','A','Calculated from measured field polynomial and the 2.1 kA/s and 442 A/s slopes. Times are relative to capture and illustrative.','按实测磁场多项式与 2.1 kA/s、442 A/s 两段斜率计算。相对捕获时刻的时间为示例。');
  line2(knee,0,knee,1550,orange);track(v=>ramp(v).I,s.elapsed);
 }else if(i===37){
  axes([0,.4,.8,1.2,1.6],[0,1,2,3,4.5],'B / T','p / (GeV/c)','For a 3.03 m bending radius, p = 0.299792 Bρ with p in GeV/c.','弯转半径 3.03 m，动量按 p = 0.299792 Bρ 计算，单位为 GeV/c。');track(v=>.299792458*3.03*v,t*s.B);
 }else if(i===40||i===41){
  axes(sym,ticks,l('Relative time','相对时间'),l('Normalized field','归一化磁场'),'A broad septum pulse overlaps a much shorter kicker pulse. Timing diagrams use illustrative widths.','较宽的隔板磁场脉冲包住更短的踢铁脉冲。脉宽为示意值。');
  curve(v=>gauss(v,.56),teal);track(v=>gauss(v,.095),phase,orange);
 }else if(i===42||i===43){
  axes([7,9,11,13,14.8],[-160,-120,-80,-40,0],'m','Δx / mm','The kick opens an offset before the septum bends the beam away. The separation is schematic.','先由踢铁建立位移，再由隔板将电子引出。横向距离为示意。');
  track(v=>v<exitS?extractAt(v)*1000:-25-1000*(1-Math.cos((v-exitS)/3.333))*3.333,i===42?x:exitS+x);
 }else if(i===44||i===47||i===55){
  axes(sym,ticks,'ns',l('Relative signal','相对信号'),'A 0.5 ns example pulse under the HBT pickup. The profile is synthetic and does not report the charge of a live shot.','按高能线 0.5 ns 束长绘制的示例脉冲。波形为合成示例。');track(pulseShape,phase);
 }else if([45,48,51].includes(i)){
  const z=i===45?4.45:i===48?16.98:29.57;
  axes(ruler(z-1.54,z+1.54),[0,6,12,18,24],'m',l('Width / mm','宽度 / mm'),'Scaled horizontal and vertical beam widths near this quadrupole pair.','该四极磁铁对附近的水平与竖直束宽，按示意比例绘制。');curve(v=>12-10*Math.sin(v*2.71),orange);track(v=>12+10*Math.sin(v*2.71),z+phase*1.48);
 }else if(i===46||i===54){
  axes([0,11,22,33,46],[-16,-12,-8,-4,0,4],'m','θ / °','Plan angle measured against the final ring tangent. Terminal angles are fitted, the two horizontal bends are 4° and 2°.','方位角相对储存环注入切线。首末方位由布局拟合，水平弯铁分别转过 4° 与 2°。');track(v=>H.heading(v)/rad,x);
 }else if(i===50||i===53){
  axes([26,30,35,40,44],[0,5,10,15,20],'m',l('Pitch / °','仰角 / °'),'The pair of opposite 17.5° bends leaves zero final slope.','一对相反的 17.5° 弯铁使出口斜率回到零。');track(v=>H.tilt(v)/rad,x);
 }else if(i<56){
  axes([16,24,32,40,46],[-5,-4,-3,-2,-1,0],'m','y / m','Elevation is computed from the published angles and fitted drift lengths. The test port stays at the lower level.','按公开偏转角和拟合漂移长度计算标高。测试站留在下层。');line2(27.2,-4.36,32,-4.36,grey,3);track(v=>H.at(v)[1],x);
 }else{
  axes([44.25,44.7,45.1,45.5,45.94],[0,90,180,270,360],'m','z / mm','Green shows a model bumped orbit at +18 mm. The injected trajectory reaches +32 mm alongside it. Both offsets are schematic.','绿色示意凸轨位于 +18 mm，入射轨迹靠近到 +32 mm。两者均为示意偏移。');line2(44.25,18,45.94,18,teal);track(v=>1000*H.at(v)[2],x);
 }
 function ease1(z){return ease(z)}
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
