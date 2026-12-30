import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {PLS,beta,timeGate,slice,kick,lens,scan,compression,response,feedback,energy,offAxis,dispersion,hLimit,rotateRay,limit,climbDisp} from './pls-feed.js';
import {feedTR as B,slits,layout,otr,mag,modules} from './pls-feed-orbit.js';
import {feedText} from './pls-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './pls-time.js';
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
  axes(ticks,ticks,l('Emission time','释放时间'),l('Fraction','发射比例'),'The sample represents charge leaving a heated surface. The particle count and timing are scaled.','发射点表示离开热阴极表面的电荷。粒子数和时间经过缩放。');track(v=>ease(v),f);
 }else if(i===1||i===4){
  axes(sym.map(u=>u*450),ticks,'ps',l('Relative current','相对电流'),'Illustrative Gaussian with a 250 ps full width at half maximum. Grey marks the half-height level.','按 250 ps 半高全宽生成示例高斯波形。灰线标出半峰高度。');
  line2(-450,.5,450,.5);track(timeGate,s.elapsed);
 }else if(i===2){
  axes([0,20,40,60,80],[0,.15,.3,.45,.6],'keV','v / c','Relativistic velocity at the local kinetic energy. The voltage profile in the gap is simplified.','速度由局部动能按相对论计算。间隙内电压分布已简化。');
  track(v=>beta(v/1000),s.E*1e3);
 }else if(i===3){
  axes(ticks,[0,.5,1,1.5,2],l('Distance fraction','路程比例'),l('Relative radius','相对半径'),'An illustrative envelope expands and then converges under the axial lens.','示意包络先扩展，再受轴向磁透镜约束而会聚。');track(lens,t,teal);
 }else if(i===5){
  axes(sym.map(u=>u*125),[-3,-1.5,0,1.5,3],'ps','ΔE / keV','The example gap voltage is phased for a positive slope about the bunch centre.','示例间隙电压在束团中心附近取正斜率。');
  track(v=>kick(v)*1e3,125*phase,phase<0?teal:orange);
 }else if(i===6||i===7){
  axes(sym.map(v=>v*125),sym.map(v=>v*125),l('Initial / ps','初始时间 / ps'),l('Arrival / ps','到达时间 / ps'),'Grey is the uncompressed pulse. The blue slope falls as flight times converge. Capture is modelled by interpolation.','灰线为未压缩脉冲。蓝线斜率降低，表示到达时间靠拢。捕获阶段采用插值。');
  curve(v=>v,grey);curve(v=>slice(v,x),blue);
  for(let k=-5;k<=5;k++)point(k*25,slice(k*25,x),k<0?teal:orange);
 }else if(i===8){
  axes(sym.map(v=>v*300),[0,1,2,3,4,5],'ps',l('Signal / first peak','信号 / 首次峰值'),'Grey shows the first pickup. Teal uses a narrower synthetic signal with a smaller area. Instrument bandwidth is omitted.','灰色对应第一个探头。青色是更窄、积分面积更小的合成信号，未考虑带宽限制。');
  curve(timeGate);track(v=>4*gauss(v,17),phase*300,teal);
 }else if(i===9||i===10){
  axes([0,35,70,105,140,175,210],sym,'mm',l('Field / peak','场强 / 峰值'),'One 2856 MHz wavelength is about 105 mm. Consecutive cells sample fields about a third of a cycle apart.','2856 MHz 对应约 105 mm 波长。相邻腔格的电场相位相差约三分之一周期。');
  const field=v=>Math.cos(TAU*(v-210*t)/104.97);
  track(field,210*t,orange);for(let j=0;j<7;j++)point(35*j,field(35*j),blue,3);
 }else if(i===12||i===13||i===21){
  axes([-.4,0,.4,.8,1.2,1.6],[0,1,2,3,4],'m⁻¹','σ² / mm²','A thin-lens scan at a fixed screen. Marks represent sequential test shots with different gradients.','按薄透镜和固定观测平面计算。标记表示逐次改变梯度的测试脉冲。');
  for(let j=0;j<=15*t;j++){const v=-.31+.102*j;point(v,scan(v),teal,3.1);}
  track(scan,s.k);
 }else if(i===14){
  axes(ticks,[0,.5,1,1.5,2],l('Drift length','漂移长度'),l('Relative density','相对密度'),'Velocity modulation produces bunching in the separate klystron beam. The ripple represents RF phase.','速调管内独立的驱动电子束先受速度调制，随后聚束。起伏用来表示射频相位。');
  track(v=>1+.83*v*Math.cos(8*TAU*(v-t)),t,teal);
 }else if(i===15||i===16||i===18){
  axes([0,1,2,3,4,5],[-1,0,1,2,3],'µs',l('Relative field','相对场幅'),'Teal is the stored field. Orange is the input drive, blue the coherent output. The drive reverses at 3.1 µs in this example.','青线为储能场，橙线为驱动场，蓝线为相干叠加后的输出。示例在 3.1 µs 翻转驱动相位。');
  curve(v=>compression(v).stored,teal);curve(v=>compression(v).drive,orange);track(v=>compression(v).output,s.rfTime);
 }else if(i===17){
  axes([-3,-1.5,0,1.5,3],ticks,l('Detuning','偏谐量'),l('Relative response','相对响应'),'Two normalized resonances move toward the same drive. The detuning scale is arbitrary.','两条归一化谐振曲线向同一驱动频率靠拢。偏谐量采用任意单位。');
  for(const k of [-1,1])track(v=>response(v,k*1.13*(1-t)),0,k<0?teal:orange);
 }else if(i===20||i===23){
  axes([0,1,2,3,4,5],[0,.2,.4,.6,.8,1],l('Output arm','输出支路'),l('Power fraction','功率占比'),'Equal power division neglects losses. Two outputs receive one half each, four outputs one quarter each.','等功率分配示例省略损耗。两路输出各得一半，四路各得四分之一。');
  const n=i===20?4:2;
  for(let j=0;j<n;j++){const z=ease(t,j*.13,.52+j*.13)/n;line2(j+1,0,j+1,z,teal,8);point(j+1,z,blue);}
 }else if(i<27){
  const u=i===11?0:i===19?8:i===22?37:i===24?105:147,v=i===11?9:i===19?25:i===22?112:i===24?156:170;
  axes(ruler(u,v),i===11?[0,30,60,90,120]:i===19?[0,100,200,300,400]:[0,750,1500,2250,3000],'m','MeV','Station gains are scaled from a published operating example to a 3 GeV exit. Intermediate values are illustrative.','按公开运行示例的各站增能比例缩放至 3 GeV 出口。中间能量为示意。');
  track(energy,x);
 }else if(i===27){
  axes(sym.map(v=>v*24),[0,5,10,15,20],'ps','pC','The integrated signal tends toward the total charge of one example top-up pulse.','示例补注脉冲通过时，积分电荷逐渐接近该脉冲的总电荷。');track(v=>10*(1+Math.tanh(v/5.2)),24*phase,teal);
 }else if(i===28||i===35){
  axes([2,5,8,11,14],[-4,-2,0,2,4],'m','Δx / mm','Equal and opposite momentum offsets separate through HB1. The example returns dispersion to zero beyond HB2.','动量偏差大小相等、符号相反的两条轨迹在 HB1 后分离。示例在 HB2 后使色散归零。');
  for(const k of [-1,1])track(v=>offAxis(v,k*(i===28?2.97:1.35))*1000,x,k<0?teal:orange);
 }else if(i===29){
  axes([-2,-1,0,1,2],[0,25,50,75,100],'mm','%','Opposing electrodes produce a difference-over-sum position signal in this linear example.','在线性示例中，两个相对电极的信号通过差和比给出位置。');
  for(const j of [-1,1])track(v=>50+j*21*v,1.67*phase,j<0?teal:orange);
 }else if(i===30){
  axes([0,2,4,6,8,10],[-.04,0,.04,.08,.12],l('Shot','脉冲序号'),'ΔE / E (%)','An example shot-to-shot feedback response. The controller cannot change the energy of electrons that have already passed T02.','示例展示逐脉冲反馈。控制器无法再改变已经越过 T02 的那批电子的能量。');
  for(let j=0;j<=s.shot;j++)point(j,feedback(j),teal);
  point(s.shot,s.err,orange,5.1);
 }else if(i===31||i===32){
  axes(sym.map(v=>v*4),ticks,'mm',l('Intensity / peak','强度 / 峰值'),'The wider trace includes dispersion. Grey is the betatron term. The profile is synthesized from independent Gaussian contributions.','宽分布包含色散贡献。灰线为横向振荡项。两项按独立高斯分布合成。');
  const w=i===31?.78:.78-.52*t;
  curve(v=>gauss(v,w));track(v=>gauss(v,Math.hypot(w,dispersion(x))),phase*4,blue);
 }else if(i===33||i===34||i===36){
  axes(sym.map(v=>v*5),ticks,'mm',l('Relative density','相对密度'),'Orange marks the example clear opening. The width is scaled for comparison across devices.','橙线标出示意净开口。不同装置的开口按展示需要缩放。');
  const gap=i===33?hLimit*dispersion(slits[0]):i===34?4.65:3.65;
  curve(v=>gauss(v,1.55));for(const k of [-1,1])line2(k*gap,0,k*gap,1,orange,3.3);
  point(phase*5,gauss(phase*5,1.55),Math.abs(phase*5)>gap?orange:blue,5);
 }else if(i<=39){
  axes(sym.map(v=>v*4),sym.map(v=>v*4),'Y','Pᵧ','Normalized phase space. The first jaws select Y and the second sample the original slope after 90° of phase advance.','归一化相空间。第一道狭缝选择位置，经过 90° 相位推进后，第二道狭缝选择初始斜率。');
  for(const k of [-1,1])line2(k*limit,-4,k*limit,4,orange,2.5);
  for(let j=0;j<127;j++){
   const u=3.74*Math.sqrt(j/127)*Math.sin(j*2.4),v=3.74*Math.sqrt(j/127)*Math.cos(j*2.4);
   if(i>=38&&Math.abs(u)>limit)continue;
   const [z,g]=rotateRay(clamp(x,slits[1],slits[2]),u,v);
   point(z,g,Math.abs(z)>limit?orange:teal,2.78*(i===38?1:Math.abs(z)>limit?1-t:1));
  }
 }else if(i===41||i===45){
  axes([38,50,62,74,86],sym,'m',l('Relative separation','相对分离量'),'The two signs of momentum error produce opposite vertical displacements. The envelopes are illustrative.','动量误差的两个符号对应相反的竖直偏移，包络为示意。');
  for(const k of [-1,1])track(v=>k*climbDisp(v),x,k<0?teal:orange);
 }else if(i===46||i===47){
  axes(ruler(81.5,86),[-560,-420,-280,-140,0],'m','y / mm','The tangent becomes horizontal only at the Lambertson exit. The grey line is the storage height.','到 Lambertson 出口时切线才回到水平。灰线为储存环高度。');
  line2(81.5,0,86,0);track(v=>1000*B.at(v)[1],x,blue);
 }else if(i===48){
  axes([-1.5,-1,-.5,0],[-32,-24,-16,-8,0],'m','z / mm','Top view. Blue is the incoming beam, teal the bumped orbit. The grey reference stays at zero and orange marks the shield.','俯视图。蓝色为入射束，青色为凸轨，灰色为零偏移参考线，橙色标出隔板。');
  curve(()=>0);curve(()=>1000*layout.bump,teal);curve(()=>1000*layout.wall,orange);track(()=>1000*layout.offset,x-86);
 }else{
  axes([34,47,60,73,86],[-6,-4.5,-3,-1.5,0],'m','y / m','The transport rises from the underground linac in two stages. Individual magnet positions are fitted to the published layout.','从地下直线分两段抬升到储存环。各磁铁位置根据公开布局拟合。');
  track(v=>B.at(v)[1],x);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
