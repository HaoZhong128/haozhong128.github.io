import {chart,line,dot,blue,teal,orange,violet,navy,grey,hot} from './facility-chart.js';
import {gate,charge,current,emitted,beta,bunch,modulation,energy,dispersion,betaWave,injX,outX,eRamp,loss,voltage,field,phase as turnSignal,crossing,tunes,exchange,deltaS,rfSlip,SR} from './sirius-feed.js';
import {feedLine as L,feedLBT as B,feedBooster as R,feedTR as H,layout,injS,kickS,exitS,tsShot} from './sirius-feed-orbit.js';
import {feedText} from './sirius-feed-text.js';
import {clamp,lerp,ease,rad,TAU} from './sirius-time.js';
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


 const angle=(p,u)=>p.heading(u)/rad;
 if(i===0){
  axes(ticks,ticks,l('Time','时间'),l('Emission','发射量'),'A sampling of emitted charge as the surface heats. Time and dot count are illustrative.','取样表示表面受热后的发射电荷。时间与点数为示意。');track(u=>ease(u),f);
 }else if(i===1){
  axes([-.7,-.35,0,.35,.7],ticks,'ns',l('Gate','栅极门控'),'Blue shows the gate. Orange accumulates the fraction of the pulse already transmitted.','蓝线为门控强度，橙线为已经通过栅极的脉冲份额。');track(gate,s.delay);track(emitted,s.delay,orange);
 }else if(i===2){
  axes([0,20,40,60,90],[0,.15,.3,.45,.6],'keV','v / c','Relativistic velocity from the example gun energy. The supply limit is used for scale.','按电子相对论动能计算速度。用电源上限给出示例尺度。');track(v=>beta(v*.001),s.E*1000);
 }else if(i===3||i===17||i===28||i===56){
  axes(sym,ticks,'ns',l('Relative I, Q','相对电流、电荷'),'The synthetic blue pulse integrates to the orange charge curve. Both are normalized to one.','蓝色示例脉冲积分得到橙色电荷曲线。两者分别归一化。');
  curve(current,blue);
  track(charge,phase,orange);
 }else if(i===4){
  axes([-.4,-.2,0,.2,.4],[-12,-6,0,6,12],'ns','ΔE / keV','The phase convention accelerates a late particle. The modulation amplitude is illustrative.','本图相位约定使晚到电子加速。能量调制幅度为示例。');track(v=>modulation(v)*1000,.4*phase);
 }else if(i===5){
  axes([0,.5,1,1.5,2],sym,'ns','V / V₀','Orange is the subharmonic voltage. The blue trace oscillates six times as fast.','橙色为次谐波电压。蓝色曲线的频率约为其六倍。');curve(v=>Math.sin(TAU*v/SR.period),orange);track(v=>Math.sin(6*TAU*v/SR.period),2*t);
 }else if(i<=8){
  axes([-.4,-.2,0,.2,.4],[-.4,-.2,0,.2,.4],l('Initial / ns','初始 / ns'),l('Local / ns','当前 / ns'),'Horizontal flattening corresponds to a shorter sample. The S-band capture factor is illustrative.','曲线变平对应样本时间跨度缩短。S 波段的捕获系数为示例。');curve(v=>v);track(v=>bunch(v,x),phase*.39);
 }else if(i===9||i===13||i===16||i===20||i===24||i===25||i===38||i===39){
  const m=i===9?4:i===13?10:i===16?17.45:i===20?1.32:i===24?5.2:i===25?9:19.8,w=i>36?7:i===25?4:.744;
  axes(ruler(m-w,m+w),[0,.5,1,1.5,2],'m',l('Scaled width','相对束宽'),'The two colors represent orthogonal beam envelopes. These normalized widths illustrate the focusing sequence.','两色曲线表示正交的束流包络。归一化束宽用于展示聚焦顺序。');
  const fn=(v,k)=>betaWave((v-m)*5.2/w,k);curve(v=>fn(v,-1),orange);track(v=>fn(v,1),m+phase*w);
 }else if(i===10||i===41||i===42){
  axes([-180,-90,0,90,180],sym,l('Phase / °','相位 / °'),'V / V₀','Orange and blue mark fields at neighboring gaps. The electron arrives at different times in adjacent cells.','橙色和蓝色对应相邻间隙的场。电子依次经过各腔时，到达时间也在变化。');
  curve(v=>Math.cos((v+(i===10?120:180))*rad),orange);track(v=>Math.cos(v*rad),180*phase);
 }else if(i<18){
  axes([0,4,8,12,17],[0,40,80,120,160],'m','MeV','The 150 MeV endpoint is nominal. Intermediate energies use equal gains in four illustrative sections centered at the model markers.','终点采用 150 MeV 标称值。四段结构以磁格标记为中心，中间能量按等增益示例分配。');track(energy,Math.min(17,x));
 }else if(i===18){
  axes([17.9,18.1,18.3,18.45,18.63],[-15,-10,-5,0],'m','Δθ / °','Injection mode uses the −15° spectrometer branch from LI. It joins the TB model downstream of that magnet.','注入模式采用直线末端分析磁铁的 −15° 路径。低能输运模型从磁铁末端衔接。');track(v=>angle(L,v)-angle(L,0),x);
 }else if(i===19){
  axes(sym,ticks,l('Relative x','相对位置'),l('Pickup','电极信号'),'Opposite electrodes move in opposite directions. Their normalized difference estimates the beam offset.','束心移动时，相对电极信号一增一减。归一化差值可估计位置。');curve(v=>(1-v)*.5,orange);track(v=>(1+v)*.5,phase);
 }else if(i===21||i===22){
  axes([-15,-7,0,7,15],ticks,'mm',l('Intensity','相对强度'),'Gray indicates the uncut distribution. The two vertical bars mark the example ±7 mm jaw opening.','灰色表示截切前的分布。两条竖线标出示例狭缝的 ±7 mm 边界。');
  const g=v=>gauss(v,i===21?6.1:5.1);curve(g);track(v=>Math.abs(v)>7?0:g(v),15*phase);for(let k of [-1,1])line2(7*k,0,7*k,1,orange);
 }else if(i===23||i===26||i===27||i===30){
  axes([0,5,10,15,19.374],[-60,-50,-40,-30,-20,0],'m',l('Plan angle / °','平面角 / °'),'Three 15° dipoles and the 21.75° septum. The angle is relative to the SI tangent.','三块 15° 弯铁和一块 21.75° 隔板。方位角相对储存环注入切线。');track(v=>angle(B,v),x);
 }else if(i===29){
  axes([-12,-6,0,6,12],[-12,-6,0,6,12],'x / mm','y / mm','Skew action on a synthetic tilted beam. The scale stays fixed as the ellipse straightens.','示例斜四极磁场作用于倾斜束斑。椭圆转正时坐标尺度保持固定。');
  for(let j=0;j<81;j++){
   const v=TAU*j/81,h=10*Math.cos(v);point(h,3.5*Math.sin(v)+.67*(1-t)*h,teal,2.65);
  }
 }else if(i<=33){
  axes([0,1,2,3,4],[0,7.5,15,22.5,30],'m',l('Inward / mm','向内 / mm'),'The nominal TB offset is 30 mm. The intervening trajectory and the thin kick are illustrative.','低能线末端参考偏移为 30 mm。中间轨迹和薄踢角模型为示意。');line2(injS,0,injS,30,orange);track(v=>injX(v)*1000,x);
 }else if(i===34){
  axes([5.2,5.6,6,6.4,6.9],[0,2,4,6,8],'m','Δθ / °','The twenty slices of the published dipole model include the entrance and exit fringes.','公开弯铁模型的二十个切片包含入口和出口边缘场。');track(v=>angle(R,v)-angle(R,0),clamp(x,5.2,6.9));
 }else if(i===35||i===36){
  axes([-20,-10,0,10,20],i===35?[.98,.99,1,1.01,1.02]:ticks,'mm',i===35?'B / B₀':'|Δθ| / |Δθ|ₘₐₓ',
   i===35?'The illustrative gradient changes the field across the opening.':'A sextupole has a quadratic kick on the horizontal midplane. The local slope changes sign at the origin.',
   i===35?'示例磁场梯度使不同横向位置的磁场强度有所不同。':'六极磁铁在水平中平面给出二次踢角。原点两侧的局部斜率符号相反。');
  track(v=>i===35?field(150,v*.001)/field(150):(v/20)**2,phase*20);
 }else if(i===37||i===40){
  axes([0,8,16,24,32],sym,l('Turn','圈次'),l('Relative signal','相对信号'),'Synthetic turn samples at the nominal fractional tunes of 0.204 and 0.314.','按标称工作点小数部分 0.204 和 0.314 合成逐圈信号。');curve(v=>turnSignal(v,.314),orange);track(v=>turnSignal(v,.204),32*t);
 }else if(i===43||i===62){
  axes([0,6,12,18,24],[0,216,432,648,864],l('BO turns','增强器圈数'),l('RF slot','槽位'),'828n modulo 864. This arithmetic ignores the constant transport delay and illustrates the relative clock only.','计算 828n 对 864 的余数。忽略固定输运时间，只展示两环时钟关系。');
  for(let j=0;j<=24;j++)point(j,rfSlip(j),j<=24*t?blue:grey,3.6);const k=Math.floor(24*t);point(k,rfSlip(k),orange,6.4);
 }else if(i===44){
  axes([0,75,150,225,300],[0,750,1500,2250,3000],'ms','MeV','A smooth 300 ms illustrative ramp connects the nominal energies. The 500 ms cycle also includes reset time.','以平滑曲线示意约 300 ms 升能过程。500 ms 周期还包含复位时间。');track(eRamp,s.elapsed);
 }else if(i===45){
  axes([0,1,2,3,4],[0,.6,1.2,1.8,2.5],'nC','mA','Charge divided by the booster turn time of about 1.657 µs. The sweep is illustrative.','电荷除以增强器约 1.657 µs 的回转周期。电荷扫描为示例。');track(v=>v/SR.rev,4*t);
 }else if(i===46){
  axes([0,.75,1.5,2.25,3],[0,250,500,750,1000],'GeV','kV','Blue follows the model voltage limit. Orange gives the energy loss per turn as an equivalent voltage.','蓝色沿模型射频电压曲线，橙色表示每圈辐射损失对应的电压。');curve(v=>loss(v*1000),orange);track(v=>voltage(1000*v),s.E/1e3);
 }else if(i===47||i===48){
  axes([-3,-2,-1,0],[.14,.18,.22,.26,.32],l('Time to extraction / ms','相对引出 / ms'),'ν mod 1','An illustrative two-mode crossing takes the measured fractional coupling of about 0.006 as its closest separation.','双模耦合示例采用约 0.006 的实测耦合强度作为最小间距。');
  curve(v=>tunes(v)[0],orange);track(v=>tunes(v)[1],s.dtime);
 }else if(i===49||i===50||i===57){
  axes([-3,-2,-1,0],[0,.1,.2,.3,.4],l('Scan / ms','扫描 / ms'),'σ / mm','Synthetic screen widths reproduce the reported 1.5× horizontal reduction. Orange shows the increase in vertical size.','示例束宽重现已报道的水平束宽缩小约 1.5 倍。橙色表示竖直束宽增加。');
  const time=i===57?s.shot.v:s.dtime;
  curve(v=>deltaS(v)[1],orange);
  if(i===57&&s.f<.64)curve(v=>deltaS(v)[0],blue);
  else {track(v=>deltaS(v)[0],time);point(time,deltaS(time)[1],orange,4.5);}
 }else if(i>=51&&i<=53){
  axes([468,470,472,474,476],[-24,-18,-12,-6,0],'m',l('Inward / mm','向内 / mm'),'Negative displacement points outward, toward the storage ring. The last point is the TS reference entrance.','负位移表示向外靠近储存环。末点为高能线参考入口。');track(v=>1000*outX(Math.min(v,exitS)),clamp(x,468,476));
 }else if(i<=55||i===63||i===64){
  axes([0,7,14,21,26.894],[-27,-20,-13,-6,0],'m',l('Plan angle / °','平面角 / °'),'Two extraction septa, three dipoles and three injection septa. The mechanical reference and the steered trajectory differ near the end.','两块引出隔板、三块弯铁和三块注入隔板。末端机械参考线与调整后的示例轨迹略有差异。');track(v=>angle(H,v),x);
 }else if(i<65){
  axes([5,9,13,17,21],[-15,-7,0,7,15],'m','Δx / mm','A symmetric pair of off-momentum examples illustrates the horizontal separation. Widths are exaggerated.','相对参考动量一高一低的两条轨迹展示水平分散，宽度经过放大。');
  const g=v=>15*Math.sin(Math.PI*v/25)**2;curve(v=>-g(v),orange);track(g,clamp(x,5,21));
 }else{
  axes([26.12,26.3,26.5,26.7,26.894],[0,12,24,36,48],'m',l('Inward / mm','向内 / mm'),'Gray indicates the TS mechanical frame. Blue is the 2016 nonlinear-kicker example with illustrative steering to 19.35 mm.','灰色为高能线机械参考轨道。蓝色为 2016 年非线性踢铁示例，末段示意校正至 19.35 mm。');
  curve(v=>H.at(v)[2]*1e3);track(v=>tsShot(v)[2]*1e3,x);
 }
 return {title:l(en,zh),description:l(d,h),note,svg:'<g>'+a.svg+'</g>'+marks};
}
