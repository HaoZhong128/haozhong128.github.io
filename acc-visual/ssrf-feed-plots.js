import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {gate,beta,bunch,width,energy,dispersive,injX,outX,loss,voltage,field,rise,eRamp,feedTR as H,feedLBT as B,feedBooster as R,exitS,kickS,layout,gun as G,hLimit,injS,slots,sepPulse,signal,orbitError,exBump,secondary,h0} from './ssrf-feed.js';
import {feedText} from './ssrf-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './ssrf-time.js';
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
 if(i===0){
  timeline(ticks,'Emission','发射比例','Illustrative turn-on of a thermionic source.','热阴极的开启过程示意。');move(u=>ease(u));

 }else if(i===1||i===3){
  axes([-1,-.5,0,.5,1],ticks,'ns',l('Current','相对电流'),'Gaussian current example, FWHM 0.3 ns.','高斯型脉冲示例，半高全宽 0.3 ns。');track(gate,.95*phase);
 }else if(i===2){
  axes([0,25,50,75,100],[0,.15,.3,.45,.6],'keV','v / c','Speed follows the relativistic energy relation.','由相对论动能求出电子速度。');track(u=>beta(.001*u),s.E*1000);
 }else if([4,16,30,37,42,54].includes(i)){
  axes([0,1,2,3,4],[0,3,6,9,12],'s / m','σ / mm','Example transverse envelope in two planes.','两个横向平面的示例包络。');
  const p=i*.291,k=i===4?1.2:3.1;
  curve(u=>5-k*Math.cos(p+u*1.7),orange);track(u=>5+k*Math.cos(p+u*1.7),4*t);
 }else if(i>=5&&i<8){
  axes([-150,-75,0,75,150],[-170,-85,0,85,170],l('Initial / ps','初始 / ps'),l('Arrival / ps','到达 / ps'),'The arrival-time slope flattens in the drift. Equal scales at all three stations.','电子在漂移段追赶，曲线斜率变小。三个位置采用相同刻度。');curve(u=>u);track(u=>1e3*bunch(.001*u,x),150*phase);
 }else if(i===8){
  axes([0,10,20,30,40],[0,.25,.5,.75,1],l('Cell','腔格'),'vφ / c','Nine graded cells followed by 31 fixed-phase-velocity cells. Intermediate velocities are schematic.','前九格变相速度，随后 31 格相速度固定。中间速度为示意。');track(u=>.55+.45*ease(u,0,9),40*t);
 }else if([9,12,36,43].includes(i)){
  const m=i>=36?2:3,n=i>=36?5:12;
  axes(ruler(0,n),sym,l('Cell','腔格'),'E / E₀',m===3?'The phase advances through successive cells.':'The nodes stay fixed while the field reverses.',m===3?'相位随腔格依次推进。':'场的方向反转时，波节位置保持不动。');
  const fn=u=>m===3?Math.cos(TAU*(u/m-f)):Math.cos(TAU*u/m)*Math.cos(TAU*f);
  curve(fn,blue);for(let j=0;j<n;j++)point(j,fn(j),j%2?teal:orange);
 }else if(i===11||i===17){
  timeline(ticks,'RF level','微波幅度','Illustrative rise of the driving pulse and the field inside a structure.','微波驱动脉冲与管内场的建立过程示意。');curve(u=>ease(u,0,.17),orange);move(u=>ease(u,.08,.85));
 }else if([14,39,57,66].includes(i)){
  axes([-8,-4,0,4,8],sym,'z / mm','Δ / Σ','Opposed pickup signals give a signed beam position. Illustrative linear response.','用相对电极的信号恢复带符号的位置，采用示例线性响应。');
  curve(u=>.5-u/16,orange);curve(u=>.5+u/16,teal);track(u=>u/8,8*phase);
 }else if(i<20){
  axes([0,5,10,15,20],[0,40,80,120,160],'m','MeV','14 MeV at the buncher exit, then four equal increments in this example.','示例按聚束器出口 14 MeV、四根管均分增益计算。');track(energy,x);
 }else if(i<24){
  axes([-1,-.5,0,.5,1],ticks,'ns','nC','Integral of an example 1 nC current pulse. The thin curve shows relative current.','示例 1 nC 脉冲的积分曲线，细线表示相对电流。');curve(gate,orange);track(u=>.5*(1+Math.tanh(13*u/2)),phase);
 }else if(i===24||i===27||i===29||i===31){
  axes([0,4.5,9,13.5,18],[-32,-24,-16,-8,0],'LT / m','θ / °','Bend angles relative to the straight linac. The end magnet lines up the beam with the entry channel.','偏转角相对于直线加速器，最后一块磁铁让束流对准注入通道。');track(u=>(B.heading(u)-B.heading(0))/rad,x);
 }else if(i===25||i===26||i===64){
  axes([-16,-8,0,8,16],ticks,i===26?'y / mm':'z / mm',l('Density','相对密度'),'Red marks show blade positions. The blue profile is transmitted.','红线表示挡块位置，蓝色曲线表示透过的部分。');
  const h=11-4*t;curve(u=>gauss(u,7));curve(u=>Math.abs(u)<h?gauss(u,7):0,blue);for(const k of [-1,1])line2(k*h,0,k*h,1,hot);
 }else if(i===28||i===62){
  const fn=i===28?dispersive:secondary;
  axes(ruler(0,i===28?18:44),[-8,-4,0,4,8],i===28?'LT / m':'HT / m','Δz / mm','Momentum slices at ±1% with illustrative dispersion.','示例色散下相对动量相差 ±1% 的轨迹。');curve(u=>-10*fn(u),orange);track(u=>10*fn(u),i===28?x:x-h0);
 }else if(i<=33){
  axes([-1.5,-.5,.5,1.5,2.5],[0,12,24,36,48],'s / m','z / mm','Quadrupole and kicker represented as local changes of slope.','用局部斜率变化示意四极磁铁与踢轨磁铁的作用。');track(u=>1000*injX(u),x);
 }else if(i===34||i===44){
  axes([0,600,1200,1800,2400],ticks,'ns',l('Signal','相对信号'),'One pickup, one circulating bunch, one pulse every 600 ns. Peaks broadened for visibility.','同一束团每 600 ns 经过同一探头一次，脉冲已放宽以方便辨认。');track(u=>gauss(u-600*Math.round(u/600),21),2400*t);
 }else if(i===35){
  axes(ruler(0,1.9),[0,2,4,6,8],'s / m','θ / °','An approximately uniform dipole turns the orbit at constant curvature.','匀强弯铁内的曲率近似不变。');track(v=>7.5*v/1.9,1.9*t);
 }else if(i===38){
  axes([-10,-5,0,5,10],sym,'z / mm','B / B₀','The slope changes sign across the centre of a sextupole.','越过六极磁铁中心后，场梯度反号。');track(u=>(u/10)**2,phase*10);curve(u=>u/10,orange);
 }else if(i===40){
  axes([0,5,10,15,20],sym,l('Turns','圈数'),'Δz / z₀','Example with a fractional horizontal tune of 0.181. Samples are taken once a turn.','水平小数工作点取 0.181，每圈采样一次。');for(let j=0;j<=20;j++)point(j,signal(j),teal,3);track(signal,t*20);
 }else if(i===41){
  axes([0,.375,.75,1.125,1.5],[0,.75,1.5,2.25,3],'nC','mA','For one bunch, I = q fᵣₑᵥ with fᵣₑᵥ ≈ 1.666 MHz.','单束团平均环流 I = q fᵣₑᵥ，回旋频率约 1.666 MHz。');track(u=>u*299.792458/180,1.5*t);
 }else if(i===45||i===46){
  axes([0,62.5,125,187.5,250],[0,.25,.5,.75,1],'ms','B / T','Illustrative half-cosine ramp to 0.804 T. Orange is the scaled rate of field change.','示意半余弦爬升至 0.804 T，橙线表示归一化磁场变化速率。');curve(u=>Math.sin(Math.PI*u/250),orange);track(u=>field(eRamp(u)),i===45?s.elapsed:250*t);
 }else if(i===47){
  axes([0,875,1750,2625,3500],[0,450,900,1350,1800],'MeV','keV','Energy loss per turn in blue and maximum RF energy gain in orange. Radiation grows as E⁴.','蓝色为每圈辐射损失，橙色为最大射频增益。辐射损失按能量四次方增长。');curve(voltage,orange);track(loss,s.E);
 }else if(i===48){
  axes([0,3,6,9,12],[0,180,360,540,720],l('Turns','圈数'),l('Bucket','桶位'),'Assume bucket zero at turn zero. The same pair returns after twelve booster turns.','以第零圈为桶位零。增强器十二圈后回到同一配对。');
  for(let j=0;j<=12;j++)point(j,slots(j),teal,3);const n=Math.round(12*t);point(n,slots(n),orange,6);
 }else if(i<=52){
  axes([84,87,90,93,96],[0,6,12,18,24],'BO / m','z / mm','Green shows the local bump. Orange follows the extra kick until the first blade. Illustrative offsets.','绿色为局部凸轨，橙色为附加踢角后到达第一道隔板的引出轨迹。偏移为示例。');
  curve(u=>1000*exBump(u)*(i===49?t:1),teal);for(let k=1;k<=64;k++){const a=lerp(kickS,exitS,(k-1)/64),b=lerp(kickS,exitS,k/64);line2(a,outX(a)*1000,b,outX(b)*1000,orange)}
  if(i===50)line2(x,0,x,12*Math.sin(Math.PI*t),blue,4);else if(i!==49)point(x,1000*outX(x),blue);
 }else if(i<=56){
  axes([0,1,2,3,4.25],[0,2,4,6,8],'s / m','θ / °','One thin septum and two thick sections. The angular split is illustrative.','一段薄隔板与两段厚隔板。各段分配的角度为示意。');track(u=>(H.heading(u)-H.heading(0))/rad,x);
 }else if(i>=58&&i<=60){
  axes([-2,-1,0,1,2],[0,20,40,60,80],'Δk','σ² / mm²','Calculated width squared for an illustrative scan of the upstream quadrupole.','上游四极磁铁扫描对应的示例束宽平方。');track(u=>3.47**2*(.352**2+(.675*u-.19)**2),4*t-2);
 }else if(i<=66){
  axes([0,11,22,33,44],[-48,-36,-24,-12,0],'HT / m','θ / °','Five transfer bends seen relative to the entrance tangent. The entry septa follow the last pickup.','相对高能输运线入口方向显示五次偏转，末端位置探头之后才是注入隔板。');track(u=>(H.heading(Math.min(u,42)+h0)-H.heading(h0))/rad,x-h0);
 }else if(i===68||i===69){
  axes([-30,-15,0,15,30],[0,2.25,4.5,6.75,9],'µs','kA','A 60 µs half sine with 8.5 kA peak current. The shielding current opposes flux changes.','60 µs 半正弦脉冲峰值为 8.5 kA。屏蔽电流阻碍磁通变化。');track(u=>8.5*sepPulse(u),30*phase);
 }else{
  axes([-2.5,-2,-1.5,-1,-.5,0],[0,50,100,150,200],'s / m','−z / mm','Inward position relative to the storage orbit. Green is the 14.5 mm bump.','以储存轨道为基准标出向内偏移，绿色为内移 14.5 mm 的凸轨。');curve(()=>14.5,teal);track(u=>-1e3*H.at(hLimit+u)[2],Math.max(-2.5,x-hLimit));
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
