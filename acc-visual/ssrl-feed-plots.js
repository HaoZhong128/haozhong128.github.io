import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {gate,beta,bunch,width,energy,dispersive,injX,outX,loss,voltage,field,rise,eRamp,feedTR as H,feedLBT as B,feedBooster as R,exitS,kickS,layout,gun as G,hLimit,injS,phaseSlip,sweep,signal,synBPM,transit,alphaAt,secondary,feedLine as L} from './ssrl-feed.js';
import {feedText} from './ssrl-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './ssrl-time.js';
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

 }else if(i===1||i===2){
  axes([0,20,40,60,80],[0,.5,1,1.5,2],'s / mm','MeV','Half cell followed by a full cell. The field profile inside each cell is schematic.','先半腔，再整腔。腔内场分布为示例。');track(u=>energy(.001*u),1000*x);
 }else if(i===4||i===14||i===23||i===42){
  axes([-1.4,-.7,0,.7,1.4],ticks,'ns',l('Current','相对电流'),'Markers denote individual S-band bunches. The axis spans about one booster bucket.','各峰代表独立微束团，横轴约为一个增强器射频周期。');
  const n=i===4?3:1;
  const fn=u=>{let a=0;for(let j=-n;j<=n;j++)a+=gauss((u-j*layout.period),.039);return a};
  if(i===42){curve(fn,grey);track(u=>gauss(u,lerp(.41,.078,t)),1.36*phase)}else track(fn,1.36*phase);
 }else if(i===5||i===6||i===7){
  axes([-100,-50,0,50,100],[0,50,100,150,200],'z / mm',l('Depth / mm','深度 / mm'),'Gradient-field orbit with ±8.7% momentum comparison. Both traces return to one opening.','梯度磁场中的轨迹，动量示例为 ±8.7%。两条轨迹回到同一开口。');
  const o=alphaAt(0),w=L.heading(G.alpha)-.860228,q=(u,d)=>{const [xx,,zz]=alphaAt(u,d);return [1000*((xx-o[0])*Math.cos(w)+(zz-o[2])*Math.sin(w)),1000*((zz-o[2])*Math.cos(w)-(xx-o[0])*Math.sin(w))]};
  for(const d of [-.087,.087]){
   const c=d<0?orange:teal;
   for(let k=0;k<74;k++)line2(...q(k/74,d),...q((k+1)/74,d),c);
   point(...q(t,d),c,5.1);
  }
 }else if(i===8||i===9||i===10){
  axes([-3,-1.5,0,1.5,3],[-24,-12,0,12,24],'Δp / p (%)','Δt / ps','Orange is the incoming time correlation. Blue adds the extra flight time along each trajectory.','橙色表示入射时刻相关性，蓝色叠加各条轨迹的额外飞行时间。');
  curve(u=>-6.1*u,orange);track(u=>bunch(u*.01,x),3*phase);
 }else if(i===11||i===12||i===13){
  axes([-2,-1,0,1,2],[-20,-10,0,10,20],'ns','y / mm','A vertical scan sends only three timing samples through the example slit.','垂直扫描只让三个取样时刻对应的微束团通过示例缝口。');curve(u=>1000*sweep(u));for(let k=-5;k<=5;k++)point(k*layout.period,1000*sweep(k*layout.period),Math.abs(k)>1?hot:blue,3.8);point(2*phase,1000*sweep(2*phase),teal,6);
 }else if([16,41].includes(i)){
  const m=i>=36?2:3,n=i>=36?5:12;
  axes(ruler(0,n),sym,l('Cell','腔格'),'E / E₀',m===3?'The phase advances through successive cells.':'The nodes stay fixed while the field reverses.',m===3?'相位随腔格依次推进。':'场的方向反转时，波节位置保持不动。');
  const fn=u=>m===3?Math.cos(TAU*(u/m-f)):Math.cos(TAU*u/m)*Math.cos(TAU*f);
  curve(fn,blue);for(let j=0;j<n;j++)point(j,fn(j),j%2?teal:orange);
 }else if(i===3||i===15){
  timeline(ticks,'RF level','微波幅度','Illustrative rise of the driving pulse and the field inside a structure.','微波驱动脉冲与管内场的建立过程示意。');curve(u=>ease(u,0,.17),orange);move(u=>ease(u,.08,.85));
 }else if([26,39,64,65].includes(i)){
  axes([-8,-4,0,4,8],sym,'z / mm','Δ / Σ','Opposed pickup signals give a signed beam position. Illustrative linear response.','用相对电极的信号恢复带符号的位置，采用示例线性响应。');
  curve(u=>.5-u/16,orange);curve(u=>.5+u/16,teal);track(u=>u/8,8*phase);
 }else if(i===18){
  axes([0,.5,1,1.5,2],[-2,-1,0,1,2],'s / m','z / mm','A one-milliradian kick changes position by one millimetre per metre.','一毫弧度的偏角让电子每前进一米偏移一毫米。');track(u=>phase*u,2*t);
 }else if(i<21){
  axes([0,3.25,6.5,9.75,13],[0,30,60,90,120],'m','MeV','Illustrative equal gains in the three accelerating sections.','三根盘荷波导各获得相同的示例能量增量。');track(energy,x);
 }else if(i===21){
  axes([0,125,250,375,500],[0,90,180,270,360],'ns','Δφ / °','Relative phase of the divided linac clock and booster RF before correction.','校正前，直线分频时钟相对增强器射频的相位变化。');track(u=>phaseSlip(u)/rad,500*t);
 }else if([24,25,29,37,60,62].includes(i)){
  axes([0,1,2,3,4],[0,3,6,9,12],'s / m','σ / mm','Example transverse envelope in two planes.','两个横向平面的示例包络。');
  const p=i*.291,k=i===4?1.2:3.1;
  curve(u=>5-k*Math.cos(p+u*1.7),orange);track(u=>5+k*Math.cos(p+u*1.7),4*t);
 }else if(i===28){
  axes([-60,-30,0,30,60],[0,.25,.5,.75,1],'z / mm','B / B₀','Illustration of field roll-off near the aperture. The dashed ideal is replaced here by a grey reference.','磁极边缘场下降示意，灰线给出理想匀强场。');curve(()=>1);track(u=>1-.43*(u/60)**6,58*phase);
 }else if(i<32){
  axes([0,3.5,7,10.5,14],[-45,-20,5,30,55],'LTB / m','θ / °','B1, B2 and B3 use the beam-optics survey angles. The septum bend is illustrative.','B1 至 B3 采用输运光学论文给出的偏角，隔板角度为示意。');track(u=>(B.heading(u)-B.heading(0))/rad,x);
 }else if(i<34){
  axes([8,8.4,8.8,9.2,9.6],[0,15,30,45,60],'s / m','z / mm','Approach from outside the closed orbit. The kick cancels the slope.','束团从闭轨外侧靠近，踢场消去剩余角度。');track(u=>1000*injX(u),x);
 }else if(i===34||i===48){
  axes([0,125,250,375,500],ticks,'ns','B / B₀','The next passage occurs after about 446 ns. The curves illustrate the specified switching time.','下一圈约在 446 ns 后到达，曲线按给出的开关时间示意。');
  line2(446,0,446,1,orange);track(u=>i===34?1-ease(u,0,200):ease(u,0,260),500*t);
 }else if(i<=36){
  axes([0,1,2,3,4,5],[0,3,6,9,12],l('Block','铁芯段'),'θ / °','Five equal blocks of 2.25 degrees form one 11.25-degree dipole.','五段各 2.25 度的铁芯组成一块 11.25 度弯铁。');track(u=>2.25*u,5*t);
 }else if(i===38){
  axes([-10,-5,0,5,10],sym,'z / mm','B / B₀','The slope changes sign across the centre of a sextupole.','越过六极磁铁中心后，场梯度反号。');track(u=>(u/10)**2,phase*10);curve(u=>u/10,orange);
 }else if(i===40){
  axes([0,10,20,30,40],[-6,-3,0,3,6],'BPM','z / mm','An illustrative distributed response to a local quadrupole error.','局部四极磁铁误差在全环引起的响应示例。');
  const fn=u=>4*Math.sin(TAU*6.25*u/40)*(1-.78*t);track(fn,t*40);for(let j=0;j<40;j++)point(j,fn(j),teal,2.93);
 }else if(i===43){
  axes([0,40,80,120,160],[0,120,240,360,480],'h','ns','With 160 buckets one turn takes approximately 446 ns.','每圈有 160 个桶位，一圈约 446 ns。');track(u=>1000*u/layout.br,t*160);
 }else if(i===44||i===45){
  axes([0,12.5,25,37.5,50],[0,.25,.5,.75,1],'ms','B / T','Half-cycle in a 10 Hz magnet ramp. Orange is the normalized rate of field change.','10 Hz 磁场爬升的上半周期，橙色表示归一化磁场变化速率。');curve(u=>Math.sin(Math.PI*u/50),orange);track(u=>field(eRamp(u)),i===44?s.elapsed:50*t);
 }else if(i===46){
  axes([0,750,1500,2250,3000],[0,300,600,900,1200],'MeV','keV','Radiation per turn for the model dipoles. Orange shows an example RF gain ceiling.','按模型弯铁计算每圈辐射损失，橙色为示例射频增益上限。');curve(voltage,orange);track(loss,s.E);
 }else if(i===47){
  axes([0,1.75,3.5,5.25,7],[0,1,2,3,4],l('Booster turns','增强器圈数'),l('SPEAR3 turns','储存环圈数'),'Seven turns in the booster equal four in the ring. The marker follows one timing cycle.','增强器七圈对应储存环四圈。标记跟随一个配对周期。');track(u=>4*u/7,7*t);
 }else if(i<=51){
  axes([125,126.5,128,129.5,131],[0,6,12,18,24],'BO / m','z / mm','Illustrative outgoing trajectory. The pulse builds before the outward displacement.','示意引出轨迹，踢场先建立，随后束流向外偏移。');track(u=>1e3*outX(u)*(i===49?t:1),x);
 }else if(i<57||i===63||i===66){
  axes([0,11,22,33,44],[0,.325,.65,.975,1.3],'BTS / m','y / m','A raised section carries electrons over the booster. Heights are estimated from the injection approach.','高架输运线越过增强器。高度由注入前的下倾段估算。');track(u=>H.at(Math.min(u,hLimit))[1],x);
 }else if(i<=62){
  axes([0,9,18,27,36],[-60,-45,-30,-15,0],'BTS / m','θ / °','In plan view, the final bend corrects the horizontal angle. Bend sharing is illustrative.','俯视方向的最后一块水平弯铁调整入射角。各段偏转角分配为示意。');track(u=>(H.heading(u)-H.heading(0))/rad,x);
 }else if(i===67){
  axes([0,6,12,18,24],ticks,'−x / mm','B / B₀','Schematic field separation. Lines show bumped orbit at 13.5 mm and incoming beam at 20.5 mm.','磁场分区示意。两条线分别为 13.5 mm 的凸轨和 20.5 mm 的入射束。');track(u=>ease(u,15.25,17.75),24*t);for(const v of [13.5,20.5])line2(v,0,v,1,orange);
 }else{
  axes([-1.25,-1,-.75,-.5,-.25,0],[0,25,50,75,100],'s / m','y / mm','The final septum turns the beam upwards through 8.792 degrees until it is level.','最后的隔板磁铁把束流向上偏转 8.792 度，逐渐回到水平。');track(u=>1e3*H.at(hLimit+u)[1],x-hLimit);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
