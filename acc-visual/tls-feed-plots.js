import {chart,line,dot,label,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {layout,gun as G,feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,chop,arrive,linPhase,phase,micro,energy as kinetic,rigidity,beta,turns,gain,eRamp,loss,field,voltage,monitors,bpm,read,Hbpm,injX,bumped,outX,injS,kickS,exitS,kickDown,pulseKick,pulseBump,dispLt,offsetAt,yAt,ctCharges,injectPhase} from './tls-feed.js';
import {feedText} from './tls-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './tls-time.js';
const ticks=[0,.25,.5,.75,1],sym=[-1,-.5,0,.5,1],gauss=(x,w)=>Math.exp(-.5*(x/w)**2);
const ruler=(a,b)=>ticks.map(v=>+lerp(a,b,v).toFixed(3));
export function feedPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 const [en,zh,d,h]=feedText[id],{i,t,f,x,z}=s;
 let a,marks='',note='',lo,hi;
 const axes=(xs,ys,xu,yu,b,c)=>{a=chart(xs,ys,xu,yu);note=l(b,c);lo=xs[0];hi=xs.at(-1);};
 const track=(fn,x,c=teal,w=2.4,n=154)=>{marks+=a.curve(fn,c,w,n);
  if(typeof x==='number'){x=clamp(x,lo,hi);marks+=a.cursor(x,fn(x),orange);}};
 const seg=(u,v,x,y,c=blue,w=2.4,d='none')=>{marks+=line([[a.X(u),a.Y(v)],[a.X(x),a.Y(y)]],c,w,d)};
 const pt=(u,v,c=blue,r=4.7)=>{marks+=dot(a.X(u),a.Y(v),c,r)};
 const pos=l('Distance / m','路程 / m'),time=l('Time / ns','时间 / ns'),ramp=l('Ramp / ms','升能时间 / ms'),energy=l('Energy / MeV','能量 / MeV');

 if(i<2){
  axes([0,25,50,75,106],[0,35,70,105,140],l('Gap / mm','间隙 / mm'),l('Kinetic energy / keV','动能 / keV'),'Uniform-field example across the enlarged gun gap.','示意放大的枪间隙内采用匀强场。');
  track(u=>kinetic(u/1000)*1000,x*1000);
 }else if(i===2||i===12||i===17){
  axes([1,2,3,4],[0,.3,.6,.9,1.2],'CT',l('Integrated charge / nC','积分电荷 / nC'),'Synthetic charge at each toroid. Compare downstream charge to CT1.','各电流环的合成电荷。把下游读数与 CT1 比较。');
  for(const [j,q] of ctCharges.entries())seg(j+1,0,j+1,q,j===(i===2?0:i===12?2:3)?orange:teal,29);
 }else if(i===3){
  axes([0,.15,.3,.45,.6,.75],[-10,-5,0,5,10],pos,l('Envelope / mm','包络 / mm'),'Two illustrative radius traces narrow before the chopper.','示意的包络边界在斩波器前逐渐收窄。');
  for(const k of [-1,1])track(q=>k*(9-7*ease(q,.23,.75)),x,k>0?teal:blue);
 }else if(i===4){
  axes([-160,-80,0,80,160],[-5,-2.5,0,2.5,5],'Δt / ps',l('Sweep / mm','扫动 / mm'),'A transverse sinusoidal model in one S-band cycle.','一个 S 波段周期内的横向正弦扫动模型。');
  track(q=>1000*chop(q/1e3),320*(f-.5));
 }else if(i===5||i===6){
  const pre=i===5;
  axes([-60,-30,0,30,60],pre?[126,133,140,147,154]:[-60,-30,0,30,60],l('Initial time / ps','初始时间 / ps'),pre?l('Energy / keV','能量 / keV'):l('Arrival time / ps','到达时间 / ps'),'Example ±11.8 keV modulation and relativistic drift to the tube entrance.','以 ±11.8 keV 调制为例，按相对论速度漂移到管入口。');
  if(!pre)seg(-60,-60,60,60,grey,1.5,'4 4');
  track(q=>pre?linPhase(q/1e3)*1e3:arrive(q/1e3,x)*1e3,120*t-60);
 }else if(i===7||i===8){
  axes([0,1,2,3,4,5,6,7,8],sym,l('Cell','小室'),l('Relative field','相对电场'),'Illustrative 120° advance. The field sign reverses across the guide.','模型相邻小室相位差为 120°，轴向电场沿管道交替变化。');
  const fn=v=>Math.sin(TAU*(v/3-f));track(fn);
  for(let q=0;q<9;q++)seg(q,0,q,fn(q),fn(q)>0?orange:blue,18);
 }else if(i<12){
  axes([0,1,2,2.8],[0,10,20,30,40,50],pos,energy,'Average-gradient example, with the measured endpoint fixed at 50 MeV.','采用平均梯度作示意，出口能量固定在 50 MeV。');
  track(u=>kinetic(G.start+u),x-G.start);
 }else if(i<=16){
  axes([0,.7,1.4,2.1,2.8,3.4],[-8,-4,0,4,8],pos,l('Offset / mm','偏移 / mm'),'Example dispersion for momentum errors of ±1.4%. The jaws are 7.6 mm apart.','用 ±1.4% 的动量误差演示色散。示例缝宽为 7.6 mm。');
  track(u=>14*dispLt(u),x,teal);track(u=>-14*dispLt(u),x,violet);
  for(const k of [-1,1])seg(2.669,k*3.8,2.669,k*8,navy,7);
 }else if(i===18||i===19||i===21||i===24){
  axes([0,1.42,3,4.58,6],[-30,-20,-10,0,10],pos,'x / mm','Outward-positive coordinate in the injection study. The first common-axis crossing is at 6 m.','采用原文向外为正的坐标。首个交点在 6 m 处。');
  track(u=>-1000*injX(u),i===18?0:z);seg(0,0,6,0,navy,1.2,'3 4');
 }else if(i<=23){
  axes([-30,-20,-10,0],[-2,0,3,6,9,12],'x / mm','x′ / mrad','Published injection phase portrait. Vertical arrows represent thin-lens kicks.','注入文献的相空间轨迹。竖直线段表示薄透镜角度变化。');
  for(const [j,q]of injectPhase.entries()){
   if(j){const prev=injectPhase[j-1];seg(prev[1],prev[2],q[1],q[2],q[0]===prev[0]?violet:teal);}
   pt(q[1],q[2],j===(i===20?2:i===22?4:6)?orange:blue);
  }
 }else if(i===25||i===31||i===32){
  axes([0,6,12,18,24,30,36,42,48,54,60,66,72],[0,1,2],pos,l('Per six-metre cell','每 6 m 单元'),'Blue marks dipoles. Amber marks the light diagnostic at pickup location 12.','蓝色标出弯铁，橙色标出第 12 个探测位置的光学诊断。');
  for(let k=0;k<12;k++){seg(k*6+1.8,1.43,k*6+4.2,1.43,blue,11);
   for(const u of [1.676,4.324])pt(k*6+u,.671,k===5&&u>4?orange:teal,4);}
  seg(z,0,z,2,orange,1.97);
 }else if(i===26||i===27){
  axes([0,.5,1,1.5,2],sym,time,l('Relative voltage','相对电压'),'Six S-band cycles fit inside one booster RF period.','一个增强器射频周期容纳六个 S 波段周期。');
  track(v=>Math.sin(TAU*v/micro),s.t*2,blue);track(v=>Math.sin(TAU*v/layout.period),null,teal);
 }else if(i===28||i===39){
  axes([-50,0,50,100,150,190],[0,.25,.5,.75,1],time,l('Relative field','相对磁场'),'Example field edges. Blue indicates the 25 occupied buckets.','示例脉冲边沿。蓝色表示束列占据的 25 个桶。');
  for(let j=0;j<25;j++)seg(j*layout.period,0,j*layout.period,.4,blue,2.6);
  track(i===28?kickDown:pulseKick,t*240-50);
 }else if(i===29||i===30||i===35){
  const mag=i!==35;
  axes([0,10,20,30,40,50],mag?[0,.3,.6,.9,1.2]:[0,500,1000,1500],ramp,mag?'B / T':energy,'A 10 Hz half-cycle takes 50 ms. Field follows momentum.','10 Hz 的半周期为 50 ms，磁场跟随动量变化。');
  track(v=>mag?field(eRamp(v)):eRamp(v),s.elapsed);
 }else if(i===33||i===34){
  axes([0,10,20,30,40,50],[0,25,50,75,100,125],ramp,l('Energy per turn / keV','每圈能量 / keV'),'Violet gives radiation loss. Green adds the energy for ramping.','紫线表示辐射损失，绿线再加上升能需求。');
  track(v=>loss(eRamp(v)),null,violet);track(v=>gain(v)+loss(eRamp(v)),s.elapsed);
 }else if(i===36){
  axes([0,.24,.48,.72,.96,1.2],[0,1,2,3,4,5],l('Elapsed time / μs','时间 / μs'),l('Turns','圈数'),'600 RF periods line up both reference buckets again.','经过 600 个射频周期后，两环的参考桶再次对齐。');
  track(v=>v*5/1.2,t*1.2,teal);track(v=>v*3/1.2,t*1.2,violet);
 }else if(i===37){
  axes([0,.5,1,1.5,2],[0,6,12,18,24],l('Pulse / ms','脉冲时间 / ms'),l('Bump / mm','凸轨 / mm'),'A slow half-sine moves the orbit through the first 22 mm.','慢半正弦脉冲让轨道先外移 22 mm。');
  track(u=>22*pulseBump(u),t);
 }else if(i<=43){
  axes([40,42,44,46,48,50,52,54],[0,8,16,24,32,40],pos,l('Outward / mm','向外偏移 / mm'),'Green shows the slow bump. Orange crosses the 1 mm blade into the extraction channel.','绿色为慢凸轨，橙线越过 1 mm 隔板位置进入引出通道。');
  track(v=>-1000*bumped(v),i===38?z:null);
  marks+=line(Array.from({length:71},(_,k)=>{const u=lerp(kickS,exitS,k/70);return [a.X(u),a.Y(-1000*outX(u))]}),orange);
  seg(exitS,25.5,exitS+.65,25.5,navy,3.74);
  if(i>=40)pt(i===43?exitS:z,i===43?29:-1000*outX(z),hot);
 }else if([45,46,48,50,52,57,63].includes(i)){
  axes([1,2,3,4,5,6,7],[-.8,-.4,0,.4,.8],l('Monitor','测点'),l('Offset / mm','偏移 / mm'),'Synthetic readback. Blue marks horizontal and violet marks vertical displacements.','合成读数。蓝色表示水平偏移，紫色表示局部竖直偏移。');
  const j=Hbpm.reduce((h,v,k)=>Math.abs(z-v)<Math.abs(z-Hbpm[h])?k:h,0);
  for(const [k,q]of monitors.entries()){
   const [h,v]=read(bpm(...q));pt(k+1,h,blue,j===k?7.2:4.41);pt(k+1,v,violet,j===k?7.2:4.41);
  }
 }else if(i>=53&&i<=58){
  axes([42,46,50,54,58,62],[-5,-4,-3,-2,-1,0],pos,l('Level / m','高度 / m'),'The two vertical bends connect the lower booster to the main ring.','两块竖直弯铁把下层增强器与上层主环连接起来。');
  track(u=>H.at(u)[1],z,teal);seg(44.17,-4.15,47.79,-4.15,navy,1.8,'4 4');
 }else if(i<64){
  axes([0,10,20,30,40,50,60,70],[-40,-30,-20,-10,0,10],pos,l('Plan heading / °','俯视图切线角 / °'),'The four horizontal dipoles and both septa set the heading.','四块水平弯铁和首尾两块隔板决定行进方向。');
  track(q=>H.heading(q)/rad,z);
 }else{
  axes([-1.5,-1,-.5,0],[0,40,80,120,160,200],l('Relative to exit / m','距出口 / m'),l('Inward / mm','向内偏移 / mm'),'Incoming and bumped centres finish at 28.7 and 17.3 mm respectively.','注入束与凸轨储存束的最终偏移分别为 28.7 与 17.3 mm。');
  seg(-1.5,17.3,0,17.3,teal);seg(-1.5,0,0,0,navy);track(q=>H.at(H.C+q)[2]*1000,z-H.C,blue);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}

