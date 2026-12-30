import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {gate,beta,bunch,width,energy,dispersive,injX,outX,loss,voltage,field,rise,eRamp,total,eta,scan,imageWidth,ctl,feedTR as H,feedLBT as B,feedBooster as R,exitS,kickS,layout,gun as G,hLimit,injS} from './sls-feed.js';
import {feedText} from './sls-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './sls-time.js';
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
 }else if(i===1){
  axes([-180,-90,0,90,180],[-300,-225,-150,-75,0],'ps','V','The cathode pulse is drawn as a Gaussian with the published width and amplitude.','按公开幅度与半高全宽绘制的高斯近似。');track(u=>-300*gate(u),s.delay);
 }else if(i===2){
  axes([0,25,50,75,100],[0,.15,.3,.45,.6],'keV','v / c','Speed follows the relativistic energy relation.','由相对论动能计算电子速度。');track(u=>beta(.001*u),s.E*1000);
 }else if([3,9,16,17,25,39,46,48].includes(i)){
  const p=i===46||i===48,z=i===9?333:1;
  axes([-2*z,-z,0,z,2*z],[0,.3,.6,.9,1.2],i===9?'ps':l('Time sample','时间采样'),p?'A · B':l('Signal','信号'),
   p?'Simulated strip signals. Normalise A − B by A + B.':i===9?'Open circles mark neighbouring S-band periods. Pulses here are illustrative.':'Normalised pickup signals. Heights are illustrative.',
   p?'模拟条带信号。两侧差值除以总和可得到归一化位置。':i===9?'圆点表示相邻的 S 波段周期。脉冲仅为示例。':'归一化拾取信号，峰高为示例。');
  const fn=v=>gauss(v/z,i===9?.076:.218);
  if(p||i===16||i===39)curve(v=>fn(v)*(p?.64:.9),teal);
  if(i===9)for(const j of [-1,1])point(j*z,.02,orange);
  track(fn,2*z*phase);
 }else if(i<9){
  axes([-100,-50,0,50,100],[-100,-50,0,50,100],l('At gun / ps','枪口 / ps'),l('Here / ps','当前 / ps'),'Synthetic arrival times. Orange lags at the entrance, green leads.','示例到达时间。橙色初始落后，绿色初始领先。');
  curve(u=>u);curve(u=>bunch(u,x),blue);
  for(const j of [-1,1])point(60*j,bunch(60*j,x),j<0?teal:orange);
  point(86*phase,bunch(86*phase,x),blue);
 }else if(i===10||i===14||i===36){
  const factor=i===36?s.voltage:1;
  axes([-180,-90,0,90,180],sym.map(y=>y*factor),'°',i===36?'kV':'E / E₀',i===36?'The cursor samples a full voltage cycle.':'Adjacent cells differ by 120° in the travelling wave.',i===36?'游标扫描完整射频周期。':'行波在相邻加速腔格相差 120°。');
  if(i!==36)curve(u=>Math.cos((u+120)*rad),teal);
  track(u=>factor*Math.cos(u*rad),phase*180);
 }else if(i===11||i===13||i===18||i===24||i===29||i===30||i===31||i===32||i===33||i===57){
  timeline([0,.4,.8,1.2,1.6],'Envelope','包络','Blue and green show normalised envelopes in the two planes.','蓝、绿两线分别代表两个平面，纵轴为示意归一化包络。');
  const v=i===31?1:-1;
  for(const k of [-1,1])move(u=>i===11?.32+(.73+k*.08)*(u-1)**2:.92+.44*v*k*Math.cos(TAU*u*.817+i*.301),k<0?blue:teal);
 }else if(i===12||i===15){
  axes([0,4,8,12,16],[0,25,50,75,100],'m','MeV','The two long slopes represent 5.2 m structures. The intermediate energy is approximate.','两段长斜线对应两支 5.2 米加速管，中间能量为近似值。');track(energy,x);
 }else if(i===19||i===26||i===34||i===45){
  const p=s.p,A=i===19?0:i===26?14:i===34?0:0,C=i===19?3:i===26?16:i===34?90:2;
  const y=i===34?[0,30,60,90,120]:i===45?[-32,-29,-26,-23,-20]:[-40,-30,-20,-10,0];
  axes(ruler(A,C),y,'m','°','Tangent angle in the drawing. Low-energy line angles are fitted.','图中切线方位角，低能输运线偏转角为拟合值。');
  track(u=>p.heading(u)/rad,x);
 }else if(i<25){
  axes([0,4,8,12,16],[-10,-5,0,5,10],'m','mm','Illustrative dispersion for ±1% momentum error. Red marks show the scraper jaws.','示例色散对应 ±1% 动量误差。红点表示刮束器开口。');
  for(const j of [-1,1]){track(u=>j*10*dispersive(u),x,j<0?teal:orange);point(6.895,7*j,hot)}
 }else if(i===27||i===28){
  axes([-1.01,-.5,0,.5,1],[0,6,12,18,24],'m','mm','Local injection angle and position are schematic. The kicker cancels the residual slope.','局部入射位置与角度为示意。踢铁抵消剩余倾角。');track(u=>1000*injX(u),x);
 }else if(i===35){
  axes([0,750,1500,2250,3000],[0,150,300,450,600],'MeV','keV','Green adds the ramp demand to radiation losses in orange. Blue shows available energy.','绿色把逐圈升能需求加到橙色辐射损失上，蓝色为射频可供能量。');curve(voltage,blue);curve(loss,orange);curve(e=>total(rise*Math.acos(1-2*clamp((e-100)/2600))/Math.PI),teal);point(100+2600*t,voltage(100+2600*t),blue);
 }else if(i===37){
  axes([0,225,450,675,900],[-1,-.5,0,.5,1],'ns','V / V₀','One turn spans 450 periods. This guide line connects equal phases.','一圈跨越 450 个射频周期。图中连线连接相同相位。');line2(0,.62,900,.62,teal);for(let j=0;j<10;j++)point(100*j,.62,teal,2.8);point(900*t,.62,orange,5);
 }else if(i===38||i===40){
  axes([0,42,84,126,168],i===38?[0,700,1400,2100,2800]:[0,.25,.5,.75,1],'ms',i===38?'MeV':'T','Example half-cycle of a 3 Hz ramp. Field estimates use the design bend angles.','按 3 Hz 的半周期构造升能曲线，磁场根据设计偏转角估计。');
  if(i===40)curve(u=>field(eRamp(u),true),teal);
  track(u=>i===38?eRamp(u):field(eRamp(u)),s.elapsed);
 }else if(i===41){
  timeline([0,4,8,12,16],'ε / nm rad','ε / nm rad','The end values are measured cases. Between them the curves interpolate.','两端为实测工况，曲线中间采用插值。');track(v=>lerp(14,4.8,v),s.swap);track(v=>lerp(1.1,11.3,v),s.swap,teal);
 }else if(i<45){
  axes(i===42?[235,238,241,244,247,250]:[244,245,246,247,248,249],[-16,-12,-8,-4,0],'m','mm','The outgoing orbit matches the published BD-6E exit position and slope.','引出轨迹与公开的 BD-6E 末端位置和斜率匹配。');track(u=>1000*outX(u),x);
 }else if(i===51){
  axes(sym,[0,.15,.3,.45,.6],l('Lens scan','透镜扫描'),'σₓ² / mm²','Synthetic fit to separate shots. The minimum indicates a waist at the screen.','由独立脉冲合成的拟合曲线，极小值对应束腰靠近屏的位置。');track(u=>scan(u)**2,s.lens);
 }else if(i===55){
  axes([-4,-2,0,2,4],ticks,'mm',l('Intensity','强度'),'Measured width in blue. Grey is the betatron contribution. Subtract their variances to infer the energy spread.','蓝线为合成屏像的宽度，灰线为横向振荡贡献。方差相减后可求相对能散。');
  curve(v=>gauss(v,imageWidth(0)));track(v=>gauss(v,s.scrm2.width),phase*2.6);
 }else if(i===50){
  axes(ticks,ticks,l('Sequence','过程'),l('Screen insertion','屏插入量'),'A diagnostic shot stops at SCRM1.','诊断脉冲停在 SCRM1 上。');track(v=>ease(v,.03,.40),t);
 }else if(i===54){
  axes([-4,-2,0,2,4],ticks,'mm',l('Intensity','强度'),'Grey shows an example betatron profile alone. The wider trace includes dispersion.','灰色只含示例横向振动贡献，色散会使束斑展宽。');
  curve(u=>gauss(u,imageWidth(0)));track(u=>gauss(u,i===50?scan(-1):imageWidth(1.15)),phase*2.6);
 }else if(i===52||i===56){
  timeline(ticks,'Aperture','开口比例','The following pulse waits until the screen has cleared.','下一脉冲在屏完全退出后通过。');move(u=>ease(u,0,i===52?.32:.35));
 }else if(i===58||i===59){
  axes([18,19,20,21,22],[-.1,.1,.3,.5,.7],'m','mm','Synthetic trajectory. The two BPMs measure both offset and slope.','合成轨迹。两个 BPM 可同时约束位置与角度。');
  const [y,k]=ctl(i===58?0:t),fn=u=>y+k*(u-18.812);
  curve(fn,blue);for(const u of [18.812,20.117])point(u,fn(u),teal);point(i===58?x:20.79,fn(i===58?x:20.79),orange);
 }else if(i<60){
  axes([0,6,12,18,24],[0,.3,.6,.9,1.2],'m','ηₓ / m','The profile interpolates between a nondispersive first screen and ηₓ = 1.15 m at the second.','曲线在第一块屏的零色散与第二块屏的实测 1.15 米之间插值。');
  track(eta,x);for(const z of [10.537,15.89])point(z,eta(z),teal,3.2);
 }else if(i<=62){
  axes([20.5,21,21.5,22,22.5],[0,70,140,210,280],'m','mm','Two field regions are separated by the DC trim gap. The thick septum exit lies 26.5 mm from the axis.','两个有场区之间留有直流微调间隙，厚隔板出口距轴线 26.5 mm。');track(u=>H.at(u)[2]*1e3,x);
 }else{
  const z=i===63?-1.91:-.64;
  axes(ruler(z,0),i===63?[0,7,14,21,28]:[0,4,8,12,16],l('To exit / m','距出口 / m'),'mm','The incoming orbit stays on the inner side of the 1 mm wall. The exit tangent is parallel to the storage orbit.','入射轨迹保持在 1 mm 隔板内侧，出口切线平行于储存轨道。');
  line2(-.3,5.5,0,5.5,orange,4);track(u=>1000*H.at(H.C+u)[2],x-H.C);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
