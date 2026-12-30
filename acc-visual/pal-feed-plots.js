import {chart,line,dot,blue,teal,orange,hot,violet,navy,grey} from './facility-chart.js';
import {energy,curvature,feedLine,softLine,hardLine,peak,PAL,sigmaAtJaw,photonEnergy} from './pal-feed.js';
import {feedText} from './pal-feed-text.js';
import {TAU,rad,lerp,clamp} from './pal-time.js';
const {sin,cos,exp,PI}=Math,unitTicks=[0,.25,.5,.75,1],symmetric=[-1,-.5,0,.5,1],times=[-3,-1.5,0,1.5,3];
const gauss=(x,w)=>exp(-.5*(x/w)**2);
export function feedPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 const [en,zh,d,h]=feedText[id],{i,p,f,t,x,E,bc}=s;
 let a,marks='',note='';
 const axes=(xs,ys,xu,yu,b,c)=>{a=chart(xs,ys,xu,yu);note=l(b,c);};
 const curve=(fn,c=grey,w=2.2)=>{marks+=a.curve(fn,c,w);};
 const track=(fn,v,c=blue)=>{marks+=a.curve(fn,c)+a.cursor(v,fn(v),c);};
 const point=(u,v,c=blue,r=4.1)=>{marks+=dot(a.X(u),a.Y(v),c,r);};
 const zero=()=>{marks+=line([[64,a.Y(0)],[648,a.Y(0)]],navy,1.1);};
 const val=t*2-1;
 if(i<=2){
  axes(times,unitTicks,'ps',l('Pulse / peak','脉冲 / 峰值'),'Infrared in red, ultraviolet in violet. The two optical envelopes use independent normalisation.','红色为红外，紫色为紫外。两个光脉冲包络分别归一化。');
  track(v=>gauss(v,1.28),3*val,hot);
  if(i>0)track(v=>gauss(v,.82),3*val,violet);
 }else if(i===3){
  axes([0,1,2,3,4,5,6],[0,.4,.8,1.2,1.6],'hν / eV','K / eV','Threshold model with a 4.5 eV example work function. Surface conditions and RF fields can shift it.','用 4.5 eV 的示例逸出功展示阈值。实际阈值受到表面状况和射频场影响。');
  track(v=>Math.max(0,v-4.5),photonEnergy(253)*s.q,violet);
 }else if(i===4||i===8||i===24||i===25||i===29||i===38||i===48||i===53||i===56){
  const [x0,x1,n]=i===4?[0,.08,6]:i===8?[0,10,150]:i===29?[216,252,3000]:i===38?[342,366,3150]:i===48?[270,306,3500]:i>=53?[324,714,8500]:[55,199,2500];
  const lo=i===29?2500:i===38||i===48?3000:i>=53?3500:0;
  axes(unitTicks.map(v=>+lerp(x0,x1,v).toFixed(3)),unitTicks.map(v=>lerp(lo,n,v)),'m','MeV','Steps follow individual RF structures. Equal gains within a section approximate the selected energy.','各级台阶对应各根加速管。段内采用等增能近似来达到示例能量。');
  track(v=>energy(p,v),clamp(x,x0,x1));
 }else if([5,43,60].includes(i)){
  axes(unitTicks,[0,.5,1,1.5,2],l('Normalised length','归一化长度'),'σ / σ₀','Teal and orange show two transverse envelope projections. This is a matching sketch.','青色和橙色分别表示两个平面的横向包络，曲线示意光学匹配。');
  for(const j of [-1,1])track(v=>i===5?1.39-.8*v+.24*j*v*(1-v):1.34-.52*v+j*.33*sin(2*TAU*v)*(1-.51*v),t,j<0?teal:orange);
 }else if(i===6||[20,28,41,51,45,62].includes(i)){
  const fs=i===6?3000:i===20?565:i===28?100:s.soft?27:18;
  const hi=i===6?.04:i===20?.12:i===28?.72:s.soft?2.4:3.6;
  const current=u=>peak(u,i===6?PAL.initialCharge:PAL.charge);
  axes([-4,-2,0,2,4].map(w=>w*fs),unitTicks.map(w=>+(w*hi).toFixed(4)),'fs',l('Current / kA','流强 / kA'),'Gaussian reference. The area gives charge. A shorter duration raises the peak at fixed charge.','用高斯分布示意，面积对应电荷。同样电荷下，时宽越短峰值越高。');
  const dt=i===6?3000:s.dt;
  if(i!==6)curve(v=>current(s.bc.inFs)*gauss(v,s.bc.inFs));
  track(v=>current(dt)*gauss(v,dt),4*fs*val,teal);
 }else if(i===7){
  axes([0,35,70,105,140,175,210],symmetric,'mm',l('Field / peak','电场 / 峰值'),'The 2π/3 phase advance repeats every three cells. The highlighted point follows a crest.','相邻腔节相差 2π/3，三个腔节后恢复同一相位。亮点跟随波峰运动。');
  track(v=>cos(TAU*(v-210*t)/104.969),210*t,orange);
 }else if([9,21,42,52].includes(i)){
  axes(times,times,'Δt / σt','ΔE / σE','Synthetic diagnostic shot. Horizontal and vertical screen coordinates are calibrated to energy and time.','示例诊断脉冲。可把屏上的水平、竖直坐标分别标定为能量和时间。');
  for(let j=0;j<74;j++){
   const v=-2.6+5.2*j/73;
   point(v,.71*v+.41*cos(2.4*j),v<0?teal:orange,2.6);
  }
  track(v=>.71*v,val*2.6);
 }else if(i===10||i===11){
  axes([12,13,14,15,16,17],[-60,-45,-30,-15,0],'m','z / mm','The straight red segment is the infrared pulse path through the short undulator.','红色直段表示红外激光在短波荡器内的光路。');
  track(v=>feedLine.at(v)[2]*1e3,clamp(x,12,17),teal);
  marks+=line([[a.X(13.86),a.Y(-55)],[a.X(14.68),a.Y(-55)]],hot,2);
  point(13.86+.82*t,-55,hot);
 }else if(i<=13){
  axes([0,.76,1.52,2.28,3.04],symmetric,'µm',l('Energy change / peak','能量变化 / 峰值'),'Phase mixing broadens local energy spread while washing out the sharp optical modulation.','相位混合抹去清晰的光学调制，并增加局部能量分散。');
  const amp=i===12?t:1;
  for(let j=0;j<76;j++){
   const v=3.04*j/75;
   point(v,amp*sin(TAU*v/.76+(i===13?3.14*t*cos(2.3999*j):0)),j%2?hot:violet,2.8);
  }
  curve(v=>sin(TAU*v/.76)*amp*(i===13?1-t:1),blue);
 }else if(i<=15){
  axes(times,[-4,-2,0,2,4],'ps','ΔE / MeV','A negative phase relative to crest gives a positive energy slope with arrival time.','相位位于峰值之前时，电子能量随到达时间增加。');
  const amp=clamp((E-138)/232);
  track(v=>amp*232*(cos(-11.6*rad+TAU*.002856*v)/cos(-11.6*rad)-1),3*val,t<.5?teal:orange);
 }else if(i<=17){
  axes(times,[-.4,-.2,0,.2,.4],'ps',l('Curvature / MeV','曲率残差 / MeV'),'Grey gives the S-band error. Violet includes the decelerating fourth harmonic. The linear term is removed.','灰色表示基频误差，紫色计入减速的四次谐波。已减去线性项。');
  zero();curve(v=>curvature(v,0));track(v=>curvature(v,clamp((x-35.75)/.75)),3*val,violet);
 }else if([18,26,39,49].includes(i)){
  const x0=+bc.start,x1=Math.ceil(bc.end);
  axes(unitTicks.map(v=>lerp(x0,x1,v)),bc.sign<0?[-420,-315,-210,-105,0]:[0,60,120,180,240],'m','Δz / mm','Drawn transport geometry. The bend angles, magnet sizes and time scale use separate display scales.','曲线显示几何偏移。转角、磁铁外形和时间采用各自的示意尺度。');
  const ref=p.at(x0)[2];track(v=>(p.at(v)[2]-ref)*1000,clamp(x,x0,x1));
 }else if(i===19){
  axes([-10,-5,0,5,10],unitTicks,'mm',l('Density / peak','密度 / 峰值'),'Red lines mark the jaws. The pale tails are rejected. The central area contains 150 of the initial 250 pC in this model.','红线标出准直块的内沿。灰色尾部被挡下，示例中间保留 250 pC 里的 150 pC。');
  curve(v=>gauss(v,sigmaAtJaw),grey);
  curve(v=>Math.abs(v)<=s.jaw?gauss(v,sigmaAtJaw):0,blue);
  for(const j of [-1,1]){
   const u=j*s.jaw;
   marks+=line([[a.X(u),a.Y(0)],[a.X(u),a.Y(1)]],hot,5);
  }
 }else if(i===22||i===23||i===54){
  axes(unitTicks,[0,.5,1,1.5,2],l('Normalised RF time','归一化射频时间'),l('RF envelope','射频包络'),'A phase flip near the end of the drive releases stored microwave power. The vertical line marks a timing sample.','驱动脉冲接近末端时翻转相位，释放储存的微波能量。竖线标出采样时刻。');
  curve(v=>v<.79?1:0,teal);track(v=>v<.79?.78*exp(-2.25*v):1.86*exp(-6*(v-.79)),t,orange);
 }else if([27,40,50].includes(i)){
  axes([-2,-1,0,1,2],[-2,-1,0,1,2],'Δt / σ₀','Δp / σp','Grey shows the entrance. A negative R₅₆ brings the high-momentum tail towards the low-momentum head.','灰色表示入口。负 R₅₆ 使高动量束尾向低动量束头靠拢。');
  curve(v=>v);
  for(let j=-18;j<=18;j++)point(j/10*s.dt/bc.inFs,j/10,j<0?teal:orange,3.2);
 }else if(i===30||i===31){
  axes([0,16.67,33.33,50,66.67,83.33],[0,1,2],'ms',l('1 · SX     2 · HX','1 · 软线     2 · 硬线'),'Six separate pulses in the example. Each branch receives one pulse every 33.33 ms.','例图中六个脉冲相互独立。每条支路每 33.33 ms 收到一个脉冲。');
  for(let j=0;j<6;j++){
   const c=j%2?blue:teal,v=j*1000/60,y=j%2+1;
   marks+=line([[a.X(v),a.Y(0)],[a.X(v),a.Y(y)]],c,2.3);
   point(v,y,c,4+4*gauss(5*t-j,.25));
  }
 }else if([32,33,34,46,47].includes(i)){
  axes([257,261,265,269,273],[0,2.5,5,7.5,10],'m','y / mm','Teal shows the soft pulse and blue the following hard pulse. The vertical separation follows the early design.','青色表示软线脉冲，蓝色为随后到达的硬线脉冲。竖直间隔参考早期设计。');
  curve(v=>softLine.at(v)[1]*1000,teal);
  curve(()=>0,blue);marks+=a.cursor(x,s.offset*1e3,s.soft?teal:blue);
  marks+=line([[a.X(272),a.Y(4.5)],[a.X(273),a.Y(4.5)]],orange,5);
 }else if(i<=37){
  axes([272,290,308,326,345],[0,1.5,3,4.5,6],'m','z / m','Horizontal view with an expanded transverse scale. The four 3° turns restore the original heading.','横向尺度已展开。经过四次 3° 转弯后，束流恢复原有方向。');
  track(v=>softLine.at(v)[2],clamp(x,272,345),teal);
 }else if(i===44||i===61){
  axes([-2,-1,0,1,2],[0,25,50,75,100],'mm','%','A centred pulse gives equal signals on opposite electrodes. The example uses a linear pickup response.','位于电中心的脉冲在相对电极上产生相等信号。示例采用线性响应。');
  for(const j of [-1,1])track(v=>50+j*v*21,1.78*(1-t)*cos(t*2*PI),j<0?teal:orange);
 }else if(i===55){
  axes(times,[-1,-.75,-.5,-.25,0],'Δt / σt',l('Wake loss / peak','尾场损失 / 峰值'),'An illustrative causal wake. Later slices sample fields excited by electrons ahead.','示例因果尾场。后到的时间片会遇到前方电子激发的场。');
  track(v=>-1/(1+exp(-1.68*v)),val*3,hot);
 }else if(i===58){
  axes([-.4,-.2,0,.2,.4],[-260,-130,0,130,260],'Δp / p (%)','Δz / µm','A dispersion of 63 mm converts a 0.1% momentum error into about 63 µm of displacement.','63 mm 的色散可把 0.1% 动量偏差转换为约 63 µm 的位置变化。');
  track(v=>630*v,val*.4,teal);
 }else{
  axes([713,721,729,737,745],[-150,-100,-50,0],'m','z / mm','The small offset is expanded here. The two bends have equal and opposite angles.','图中放大了微小的横向偏移。两块弯铁的转角大小相同、方向相反。');
  track(v=>hardLine.at(v)[2]*1000,x,blue);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
