import {chart,line,dot,label,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {layout as P,gun as G,gateLevel,feedBooster as R,feedTR as H,linPhase,arrive,micro,energy as E,sigma,scan,dispLt,dispDump,dispTr,injX,outX,injS,kickS,exitS,ki,probe,tracks,eRamp,gain,field,loss,phase,voltage,turns,capture,sliceAt,gap,bucket} from './tps-feed.js';
import {feedText} from './tps-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './tps-time.js';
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

 const direction=l('Direction / °','方向 / °'),amp=l('Signal / a.u.','信号 / 任意单位'),mm=l('Offset / mm','偏移 / mm'),disp=l('Dispersion / m','色散 / m');
 if(i===1){
  axes([-1,-.5,0,.5,1],ticks,time,amp,'The green grid admits the pulse during the central 1 ns.','绿色栅极在正中 1 ns 内放行脉冲。');
  track(gateLevel,2*t-1);
 }else if(i<=2){
  axes([0,25,50,75,106],[0,25,50,75,100],l('Gap / mm','间隙 / mm'),l('Energy / keV','能量 / keV'),'Uniform field across the illustrative gun gap.','枪间隙采用匀强场示例。');
  track(u=>1000*E(u/1000),x*1000);
 }else if(i<=4){
  axes([-1,-.5,0,.5,1],ticks,time,amp,'A 1 ns window and a rounded synthetic pulse.','1 ns 栅极窗口与具有圆滑边缘的合成脉冲。');
  track(gateLevel,t*2-1);
 }else if(i===5){
  axes(sym,[75,82.5,90,97.5,105],time,l('Kinetic energy / keV','动能 / keV'),'Later slices get a positive energy increment.','晚到切片获得正能量增量。');
  track(u=>linPhase(u)*1000,2*t-1);
 }else if(i<=7){
  axes([-.4,-.2,0,.2,.4],[-.4,-.2,0,.2,.4],l('Before / ns','调制前 / ns'),l('After / ns','漂移后 / ns'),'Grey shows no chirp. Compare the slope near the origin.','灰线表示无调制，比较两条线在原点附近的斜率。');
  seg(-.4,-.4,.4,.4,grey,2);track(v=>arrive(v,x),.3);
  pt(-.3,arrive(-.3,x),blue);
 }else if(i<=10){
  axes([1.2,1.5,1.8,2.1,2.4],[0,.75,1.5,2.25,3],pos,energy,'Illustrative gain within the 4-cell and 16-cell structures.','四腔、十六腔结构内部按均匀能量增益示意。');
  track(E,x);
 }else if(i===12||i===13){
  axes([0,1,2,3,4,5,6],sym,l('Cell index','腔节序号'),'E / E₀','Consecutive cells advance by 120°. Orange follows the crest.','相邻腔节相移 120°，橙点跟随波峰。');
  const u=(x-G.tube[0])*156/G.len%3;
  const fn=v=>Math.cos(TAU*(v-u)/3);
  track(fn,u+3);for(let j=0;j<=6;j++)pt(j,fn(j),blue);
 }else if(i<=17){
  axes([0,5,10,15,20.72],[0,50,100,150],pos,energy,'Equal example gains in three separate tubes.','三根加速管按等能量增益举例。');
  track(E,x);
 }else if(i<=19){
  axes([-.6,-.3,0,.3,.6],ticks,time,amp,'Three synthetic peaks separated by one S-band cycle.','三个合成峰的间距等于一个 S 波段周期。');
  track(v=>gauss(v,.049)+.23*gauss(v+micro,.038)+.17*gauss(v-micro,.038),1.2*t-.6);
 }else if(i<=22){
  axes([0,.25,.5,.75,1.1],[0,.2,.4,.6,.8],'1 / f (m⁻¹)','σₓ² (mm²)','A three-point quadratic fit reconstructs the input covariance.','用三点确定二次函数，重建入射束协方差。');
  track(v=>sigma(v)**2,.05+(i===20?.5:t));
  scan.forEach(([u,v])=>pt(u,v*v,blue,3.1));
 }else if(i===25||i===26){
  axes([-.5,-.25,0,.25,.5],[-8,-4,0,4,8],'δ (%)',mm,'Outward is positive. D includes the sector magnet and a drift.','向外为正。色散包含扇形弯铁及后续漂移段。');
  track(v=>10*dispDump(Math.min(z,3.157))*v,.5);
 }else if(i<=28){
  axes([0,100,200,300,400,450],[0,8,16,24,32],l('Path in magnet / mm','磁铁内路程 / mm'),l('Turn / °','偏转角 / °'),'Violet is the 232 A test shot. Green is the 83 A injection shot.','紫色为 232 A 诊断脉冲，绿色为 83 A 注入脉冲。');
  track(v=>31*clamp(v/446.6),i===24?z*1000:undefined,violet);
  track(v=>11*clamp(v/442.2),i===28?(z-4.9069)*1000:undefined);
 }else if(i===30||i===31){
  axes([-.75,-.375,0,.375,.75],[-10,-5,0,5,10],'δ (%)',mm,'Orange marks both slit edges. The example accepts about ±0.45%.','两条橙线标出狭缝边界，示例接收范围约为 ±0.45%。');
  for(const k of [-1,1])seg(lo,5.5*k,hi,5.5*k,orange);
  track(v=>12.3*v,1.45*t-.725);
 }else if(i===33||i===41||i===67||i===74){
  axes([1,2,3,4],[0,.3,.6,.9,1.2],l('Electrode','电极'),amp,'Synthetic signals in the order right, left, top, bottom.','合成电极信号按右、左、上、下排列。');
  const v=probe(...(i===33?[.107,-.313]:i===41?[.432,-.557]:tracks[i===67?0:5]));
  v.forEach((w,k)=>{seg(k+1,0,k+1,w,k%2?blue:teal,12);pt(k+1,w,orange);});
 }else if(i===34||i===75){
  axes([1,2],[0,.4,.8,1.2,1.6],'ICT','Q (nC)','Compare synthetic charge integrals at the entrance and exit.','比较入口、出口的合成电荷积分。');
  (i===34?[1.5,1.32]:[1.1,1.03]).forEach((v,j)=>{seg(j+1,0,j+1,v,teal,21);pt(j+1,v,orange);});
 }else if(i<=34){
  axes([0,5,10,15,21.78],[0,.35,.7,1.05,1.4],pos,disp,'Example optical function with a maximum at the energy slit.','示例光学函数在能量狭缝附近达到峰值。');
  track(dispLt,x);
 }else if(i===38||i===60){
  axes([-350,0,500,1000,1350,1657],ticks,time,l('Kick fraction','偏转角比例'),'The 1 µs flat top covers the passage, with room for the field to fall.','磁场平顶为 1 µs，电子通过后还留有退磁时间。');
  track(gap,i===38?970+450*t:475*t-379);
 }else if(i<=37){
  axes([-1.1,-.7,-.3,.1,.53],[0,6,12,18,24],pos,mm,'The angle vanishes after the 0.5 m kicker. Positive points inward.','通过 0.5 m 冲击磁铁后夹角归零，向内为正。');
  track(v=>injX(v)*1e3,i===35?injS:z);
 }else if(i<=45){
  if(i===42||i===43){
   axes(sym,[-1.5,-.75,0,.75,1.5],l('Normalised x','归一化 x'),l('Field term','场分量'),'Illustrative quadrupole and sextupole terms scale as x and x².','示例四极、六极场分量分别正比于 x 和 x²。');
   track(u=>u,undefined,blue);track(u=>.38*u*u,undefined,violet);track(u=>u+.38*u*u,t*2-1);
  }else{
   axes([0,20,40,60,82.8],[0,15,30,45,60],pos,l('Sector turn / °','超周期偏转角 / °'),'Seven 7.5° turns and two 3.75° turns add to 60°.','七次 7.5° 和两次 3.75° 合计 60°。');
   track(u=>R.heading(u)/rad,z,teal,2.31,421);
  }
 }else if(i<=47){
  axes([1,2,3,4,5],sym,l('Gap index','间隙序号'),'E / E₀','Each cell reverses sign during the flight to the next gap.','飞过一个腔节时，每腔的电场都反向。');
  const p=(x-P.rf)*Math.PI/.3+s.phase;
  for(let k=1;k<=5;k++){
   const v=Math.sin(p+(3-k)*Math.PI);seg(k,0,k,v,v>0?orange:violet,9);pt(k,v,blue);
  }
 }else if(i<=51){
  axes([-.4,-.2,0,.2,.4],sym,'Δt (ns)','δ (%)','Centroids in phase space. The orange point matches the reading.','纵向相空间中的束团中心。橙点对应右侧读数。');
  const n=i===48?0:i===49?15*t:i===50?15+15*t:30+270*t;
  const colors=[blue,teal,orange];
  for(let j=0;j<3;j++){
   const v=sliceAt(j,n),path=capture[j].slice(Math.max(0,Math.floor(n)-63),Math.floor(n)+1).concat(v);
   marks+=line(path.map(q=>[a.X(q.dt),a.Y(100*q.delta)]),colors[j],2.06);
   pt(v.dt,v.delta*100,colors[j],5.7);
  }
 }else if(i===54){
  axes([150,850,1550,2250,3000],[0,.22,.44,.66,.88],energy,'B (T)','Bρ = p / e','磁刚度 Bρ = p / e');
  track(field,s.E);
 }else if(i===55){
  axes([0,40,80,120,166.67],[0,12,24,36,48],ramp,l('Net gain / keV','每圈净增益 / keV'),'Multiplying the ramp slope by one turn time gives the net gain.','升能斜率乘以每圈时间，得到每圈净增益。');
  track(gain,s.elapsed);
 }else if(i===56){
  axes([150,850,1550,2250,3000],[0,150,300,450,600],energy,'U₀ (keV)','The fourth power makes radiation matter most near full energy.','能量的四次方关系使高能端的辐射损失最显著。');
  track(loss,s.E);
 }else if(i===57){
  axes([0,45,90,135,180],[0,250,500,750,900],'φ (°)',l('RF gain / keV','射频增益 / keV'),'The stable crossing lies on the falling slope.','稳定同步点位于正弦电压的下降沿。');
  const q=s.loss+s.gain;seg(lo,q,hi,q,orange,2,'5 4');track(v=>s.voltage*Math.sin(v*rad),s.phase/rad);
 }else if(i===59){
  axes([0,6,12,18,24],[0,216,432,648,864],l('BR turn','增强器圈数'),l('SR bucket','储存环桶序号'),'Advance the reference by 828 clocks modulo 864.','每圈前进 828 个时钟周期，再对 864 取余。');
  for(let j=0;j<=24;j++)pt(j,bucket(j),blue,3.51);
  const j=Math.round(24*t);pt(j,bucket(j),orange,6.29);
 }else if(i<=58){
  axes([0,40,80,120,166.67],[0,750,1500,2250,3000],ramp,energy,'Model ramp from 150 MeV to 3 GeV. Visible turns are compressed.','示例升能从 150 MeV 到 3 GeV。显示圈数已压缩。');
  track(eRamp,s.elapsed);
 }else if(i<=64){
  axes([465,467,469,471,473,475],[0,6,12,18,24],pos,mm,'Outward separation from two finite-length kicks, with focusing omitted.','两次有限长度偏转产生的向外偏移，忽略聚焦修正。');
  track(u=>-1000*outX(u),z);
 }else if(i>=76){
  axes([-1.71,-1.2,-.8,-.4,0],[0,32,64,96,128],'X (m)',l('Inward / mm','向内 / mm'),'The orbit bump is 16.2 mm. The injection centroid ends at 24.5 mm.','储存束示例凸轨为 16.2 mm，注入束最终偏移为 24.5 mm。');
  seg(lo,16.2,hi,16.2,navy);track(u=>H.at(H.C+u)[2]*1e3,s.point[0]);
 }else if([65,66,70,72].includes(i)){
  axes([0,6,12,18,24.25],[-20,-15,-10,-5,0],pos,direction,'Two extraction septa, two dipoles and two injection septa close the direction.','两块引出隔板、两块弯铁和两块注入隔板使方向闭合。');
  track(u=>H.heading(u)/rad,x,teal,2.41,332);
 }else{
  axes([0,6,12,18,24.25],[0,.15,.3,.45,.6],pos,disp,'Schematic dispersion example in the short inter-ring transfer.','两座环之间短输运线的色散函数示意。');
  track(dispTr,z);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}

