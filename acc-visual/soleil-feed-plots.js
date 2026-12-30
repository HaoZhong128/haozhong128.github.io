import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {gate,beta,bunch,width,energy,dispersive,injX,outX,loss,voltage,field,rise,eRamp,feedTR as H,feedLBT as B,feedBooster as R,exitS,kickS,layout,gun as G,hLimit,injS,bunchTrain,timing,loadWidth,signal,spectrum,rampState,lensWidth,orbitError,exBump,secondary,h0} from './soleil-feed.js';
import {feedText} from './soleil-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './soleil-time.js';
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

 }else if([1,4,5].includes(i)){
  axes([-2,-1,0,1,2],ticks,'ns',l('Gate','门控比例'),'A 2 ns window. The orange line marks the blocked fraction.','2 ns 窗口，橙色表示被阻挡比例。');curve(u=>1-gate(u),orange);track(gate,s.delay);
 }else if(i===2||i===3){
  axes([0,25,50,75,100],[0,.15,.3,.45,.6],'keV','v / c','Speed follows the relativistic energy relation.','由相对论动能计算电子速度。');track(u=>beta(.001*u),i===3?90*t:s.E*1000);
 }else if(i===6||i===16||i===21||i===22){
  axes([0,3,6,9,12],ticks,'ns',l('Current','相对电流'),'About 2.84 ns between pulse centres in this long-train example.','长脉冲列示例中，相邻峰中心相距约 2.84 ns。');track(bunchTrain,12*t);
 }else if(i>=7&&i<10){
  axes([-70,-35,0,35,70],[-70,-35,0,35,70],l('Initial / ps','初始 / ps'),l('Arrival / ps','到达 / ps'),'A central 120 ps sample of one RF period. A flatter slope means a narrower distribution.','选取一个射频周期内的中心 120 ps 片段。斜率越小，时间分布越窄。');curve(u=>u);track(u=>1e3*bunch(.001*u,x),60*phase);
 }else if(i===10||i===14||i===44){
  const m=i===10?4:i===14?3:2,a=i===44?5:12;
  axes(ruler(0,a),sym,l('Cell','腔格'),'E / E₀',i===14?'The phase advances through successive cells.':'The nodes stay fixed while the field reverses.',i===14?'相位随腔格依次推进。':'场的方向反转时，波节位置保持不动。');
  const fn=u=>i===14?Math.cos(TAU*(u/m-f)):Math.cos(TAU*u/m)*Math.cos(TAU*f);
  curve(fn,blue);for(let j=0;j<a;j++)point(j,fn(j),j%2?teal:orange);
 }else if(i===11||i===13||i===15){
  axes([0,4,8,12,16],[0,25,50,75,100],'m','MeV','15 MeV after the buncher and 100 MeV at the exit. Intermediate energy is illustrative.','聚束器出口 15 MeV，直线出口 100 MeV，中间能量是示例值。');track(energy,x);
 }else if(i===18||i===19){
  axes([0,75,150,225,300],[-2,-1,0,1,2],'ns','ΔE / MeV','The two synthetic slopes illustrate the effect of advancing the pulse into the RF filling time.','两条示意斜线说明把脉冲提前到射频填充期的效果。');
  curve(u=>3.75*(.5-u/300),orange);track(u=>loadWidth(s.comp)*(.5-u/300),t*300);
 }else if(i===20){
  axes([-5,-2.5,0,2.5,5],ticks,'ΔE / MeV',l('Density','相对密度'),'Gaussian profiles using commissioning FWHM values of 3.75 and 0.77 MeV at 9.3 nC.','以 9.3 nC 调试数据的 3.75 和 0.77 MeV 半高全宽构造高斯曲线。');
  curve(u=>gauss(u,3.75/2.355),orange);track(u=>gauss(u,.77/2.355),phase*3);
 }else if([12,17,23,24,28,30,38,39,40,57,63,66].includes(i)){
  timeline([0,.4,.8,1.2,1.6],'Envelope','包络','Blue and green show example horizontal and vertical half-widths.','蓝、绿线分别示意水平与垂直半宽。');
  for(const k of [-1,1])move(u=>i===12?.32+(.73+k*.08)*(u-1)**2:.92+.44*k*Math.cos(TAU*u*.817+i*.301),k<0?blue:teal);
 }else if(i===26||i===27||i===31){
  axes([0,4,8,12,18],[-10,-5,0,5,10],'m','mm','Illustrative dispersion for ±1% momentum error. Red marks show the slit jaws.','示例色散对应 ±1% 动量误差。红点表示狭缝开口。');
  for(const j of [-1,1]){track(u=>j*10*dispersive(u),i===27?10.3+phase*.71:x,j<0?teal:orange);point(10.316,7*j,hot)}
 }else if(i<33){
  axes([0,5,10,15,18],[-60,-45,-30,-15,0],'m','°','Two 15° turns and a 7.5° septum. Angles refer to the displayed frame.','两次 15° 转向和 7.5° 隔板偏转。方位角相对图中水平轴的反向。');
  track(u=>B.heading(u)/rad+180,x);
 }else if(i<=34){
  axes([-1.31,-.5,.2,1,1.75],[-55,-44,-33,-22,-11,0],'m','mm','The shared quadrupole turns the off-axis ray. The kicker removes its remaining slope.','共用四极铁改变偏轴入射轨迹，踢铁消除剩余斜率。');track(u=>1000*injX(u),x);
 }else if(i===35||i===45){
  axes([0,130,260,390,522],ticks,'ns',l('Field','相对场强'),'Orange marks the 300 ns train. The field falls before its head returns.','橙线表示 300 ns 脉冲列，第一束返回前场强降为零。');line2(0,.55,300,.55,orange);track(timing,s.trigger);
 }else if(i===36||i===41||i===56||i===64||i===67){
  axes([0,5,10,15,20,22],[-6,-3,0,3,6],l('Sample','采样序号'),'mm','Synthetic pickup samples before and after orbit correction.','轨道校正前后的合成位置读数。');
  curve(u=>orbitError(u,0),orange);track(u=>orbitError(u,t),22*t);
 }else if(i===42){
  axes([0,.2,.4,.6,.8,1],[0,.4,.8,1.2,1.6],l('Cycles per turn','每圈周期数'),l('Power','相对功率'),'BPM samples form mirror peaks. The lattice gives the nominal tune of 6.6.','逐圈采样形成成对镜像峰，结合磁格设计选取标称工作点 6.6。');
  const n=1+s.orbitSample;
  curve(v=>spectrum(v,n),blue);
  for(const q of [.4,.6])point(q,spectrum(q,n),orange,3.7);
 }else if(i===37||i===43){
  axes([0,20,40,60,80],[0,45,90,135,180],'m','°','Eighteen 10° turns per half. Horizontal sections show the missing bends.','每半环 18 次偏转，每次 10°，水平段对应无弯铁区。');track(u=>(R.heading(u)-R.heading(0))/rad,x);
 }else if(i===46||i===47||i===48){
  axes([0,42,84,126,168],i===46?[0,700,1400,2100,2800]:i===47?[0,.25,.5,.75,1]:[0,250,500,750,1000],'ms',i===46?'MeV':i===47?'T':'keV',i===48?'Blue shows available RF energy. Green adds the ramp demand to radiation losses in orange.':'A 3 Hz half-cycle. The eddy-current response is proportional to ramp slope in this example.',i===48?'蓝色为射频可供能量。绿色在橙色辐射损失上加上逐圈升能需求。':'3 Hz 的半周期，示例感应电流幅度与升能斜率成正比。');
  if(i===47)curve(u=>.32*Math.sin(.5*TAU*clamp(u/rise)),orange);
  if(i===48){curve(u=>loss(eRamp(u)),orange);curve(u=>rampState(u).required,teal);}
  track(u=>i===46?eRamp(u):i===47?field(eRamp(u)):voltage(eRamp(u)),s.elapsed);
 }else if(i<53){
  axes([72,77,82,87,92],[-20,-15,-10,-5,0],'m','mm','Green is the local bump. Blue is the outgoing ray after the fast kick.','绿色为局部凸轨，蓝色为快速踢出后的引出轨迹。');
  curve(u=>exBump(u)*(i===49?t:1)*1000,teal);
  if(i===49)point(x,0);else track(u=>lerp(exBump(u),outX(u),s.kex)*1000,i===50?lerp(kickS,exitS,ease(f,.54,1)):x);
 }else if(i<=55){
  axes([0,1,2,3,4.4],[-53,-51,-49,-47,-45],'m','°','The small kick of the passive septum precedes the larger bend of the active magnet.','无源隔板先提供小角偏转，随后有源磁铁完成大角偏转。');track(u=>H.heading(u)/rad,x);
 }else if(i===59||i===61){
  const y=x=>i===59?ease(x,.03,.38):1-ease(x,0,.32);
  axes(ticks,ticks,l('Sequence','过程'),l('Screen insertion','屏插入量'),'At full insertion the diagnostic shot stops at the screen. A new shot continues after it clears.','屏完全插入后截停诊断脉冲。退屏后用新脉冲继续输运。');
  track(y,t);
 }else if(i===60){
  axes(sym,[0,.7,1.4,2.1,2.8],l('Lens scan','透镜扫描'),'σₓ² / mm²','Illustrative quadratic fit using multiple shots. Each pulse ends at the inserted screen.','多次打束的二次曲线拟合示例。每次诊断脉冲都在插入的屏上结束。');
  track(u=>lensWidth(u)**2,s.lens);
 }else if(i<68){
  axes([0,10,20,30,40],[-6,-3,0,3,6],'m','mm','Example momentum slices in the four-bend transfer line.','四个弯铁中的示意动量切片。');
  for(const j of [-1,1])track(u=>secondary(u)*j*10,x-h0,j<0?blue:orange);
 }else if(i<71){
  axes([-5,-4,-3,-2,-1,0],[0,130,260,390,520],l('To exit / m','距出口 / m'),'mm','Both active sections share the 110 mrad bend before the 23.74 mrad passive septum.','两个有源段合计偏转 110 mrad，最后的无源隔板再偏转 23.74 mrad。');
  track(u=>H.at(u+H.C)[2]*1e3,x-H.C);
 }else{
  axes([-.6,-.45,-.3,-.15,0],[0,8,16,24,32],l('To exit / m','距出口 / m'),'mm','The shaded line represents the 3.5 mm effective barrier. The injected train reaches 21 mm in this example.','粗线表示 3.5 mm 有效隔板，本例在出口采用 21 mm 入射偏移。');
  line2(-.6,16.75,0,16.75,orange,9);track(u=>1000*H.at(H.C+u)[2],x-H.C);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
