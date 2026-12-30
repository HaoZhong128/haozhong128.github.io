import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SOLEIL,soleilRing as ring,optics,track,budget,soleilStraights,pulsePower,grating,oscillation,bump,lambda,slip} from './soleil-ring-orbit.js';
import {dampingEnvelope,replenish} from './soleil-ring.js';
import {TAU,clamp,lerp} from './soleil-time.js';
const {C,T,first,rf,phi,period,source,voltage,K}=SOLEIL;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function soleilPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const z=l('Ring station / m','环里程 / m'),off=l('Inward offset / mm','向内位移 / mm'),t=l('Time / µs','时间 / µs'),rel=l('Relative signal','相对信号'),a0=l('RF phase / °','射频相位 / °');
 if(i<6){
  const all=i===5,a=chart(all?[-7,-5,-3,-1,1,3,5]:[0,1,2,3,4],[-5,0,5,10,15,20,25],z,off);
  const x=all?12*u-7:loc;
  return make(a,l('Four kickers at SDL01','SDL01 的四块踢铁'),l('Blue follows the stored beam. Orange begins at the thin septum.','蓝线表示储存轨道，橙线从 薄隔板 出口开始。'),l('Positive points inward','正方向朝环心'),fixed('inj'+all,()=>a.curve(bump,blue)+path(a,223,q=>[4*q,track(4*q).x],orange)),a.cursor(x,bump(x),blue)+(x>=0?point(a,x,track(x).x,orange):''));
 }
 if(i===6){
  const a=chart([-12,-6,0,6,12],[-1,-.5,0,.5,1],off,'Δ / Σ'),x=24*u-12,f=x=>x/22;
  return make(a,l('Two opposing pickups','相对的两只探头'),l('A larger signal on the inside electrode shifts the normalized difference above zero.','内侧电极信号较强时，差比和信号大于零。'),l('Linear response near the centre','中心附近的线性响应'),a.curve(f,blue),a.cursor(x,f(x),teal)+point(a,s.x,f(s.x),orange));
 }
 if(i===7||i===9||i===10||i===45){
  const close=i===45,a=chart(close?[80,83,86,89,92,95]:[0,2,4,6,8,10,12,14,16],[0,7,14,21,28,35],z,'β / m');
  return make(a,l('Alternating gradients','交变梯度'),l('Green traces horizontal beta. Violet traces vertical beta. The transverse beam size also depends on emittance and dispersion.','绿色为水平 β，紫色为竖直 β。横向束宽还取决于发射度和色散。'),l('Linear transport','线性传输模型'),fixed('q'+close,()=>a.curve(x=>optics(x).bx,teal,2.5,432)+a.curve(x=>optics(x).by,violet,2.5,432)),a.cursor(loc,s.bx)+point(a,loc,s.by,violet));
 }
 if(i===8){
  const a=chart([-15,-10,-5,0,5,10,15],[-1,-.5,0],l('Initial offset / mm','初始偏移 / mm'),l('Normalized kick','归一化偏转')),x=11+4*Math.sin(TAU*u),f=x=>-(x*x)/225;
  return make(a,l('Sextupole deflection','六极偏转'),l('On the midplane particles on either side receive kicks with the same sign.','在水平中面，轴线两侧粒子的偏转方向相同。'),'Δx′ ∝ −x²',a.curve(f,blue),a.cursor(x,f(x))+point(a,-x,f(-x),violet));
 }
 if(i===11||i===12||i===13){
  const a=chart([6,7,8,9,10,11,12,13,14,15],[0,5,10,15,20,25],z,l('Heading / °','偏转角 / °')),f=x=>ring.frame(x).theta*360/TAU;
  return make(a,l('Two 11.25° turns','两次 11.25° 弯转'),l('The two inclined sections show where the orbit bends. The tangent changes continuously through each magnet.','两段斜线对应弯转区域，电子的切向在每块磁铁内连续变化。'),l('First double bend','第一组双弯铁'),a.curve(f,blue),a.cursor(loc,f(loc),orange));
 }
 if(i<=18){
  const a=chart([8,16,24,32,40,48,56],[0,100,200,300,400],z,'ηₓ / mm');
  return make(a,l('Dispersion in the straights','直线段内的色散'),l('An electron with a 1% momentum error shifts sideways by 1% of the plotted dispersion.','动量偏差为 1% 时，横向位移等于图示色散值的 1%。'),l('Linear lattice','线性磁格模型'),fixed('disp',()=>a.curve(x=>optics(x).eta*1000,violet,2.38,572)),a.cursor(loc,1000*s.eta,violet));
 }
 if(i===20){
  const a=chart([-6,-3,0,3,6,9,12],[-50,-25,0,25,50],l('From SDL13 centre / m','相对 SDL13 中点 / m'),off),v=3.25,y=x=>-v*clamp(5.209-Math.abs(x),0,3.549),x=-6+18*u;
  return make(a,l('Two canted sources','两个有夹角的光源'),l('The blue electron path closes locally. The photon paths separate at 6.5 mrad.','蓝色电子轨道在局部闭合，两条光路以 6.5 mrad 分开。'),l('Thin steering kicks','薄透镜近似'),a.curve(y,blue)+[-1,1].map(k=>path(a,2,q=>{const t=lerp(k*3.4345,12,q);return [t,y(k*3.4345)+v*k*(t-k*3.4345)];},k>0?teal:orange)).join(''),a.cursor(x,y(x),blue));
 }
 if(i===19||i===21||i===22){
  const a=chart([-235,-60,0,60,235],[-60,-30,0,30,60],'X / m','−Z / m'),xy=x=>{const p=ring.at(x);return [p[0]-ring.centre[0],ring.centre[2]-p[2]];};
  return make(a,l('Four long straights','四段长直线'),l('The four sectors share the same bending layout.','四个扇区使用相同的弯铁布局。'),l('Relative to ring centre','坐标以环心为原点'),fixed('plan',()=>path(a,597,t=>xy(t*C),blue)+[0,6,12,18].map(n=>{const [x,y]=xy(soleilStraights[n].s);return label(a.X(1.56*x),a.Y(.8*y)+4,soleilStraights[n].name);}).join('')),point(a,...xy(loc),orange,6));
 }
 if(i===23){
  const a=chart([-3,-2,-1,0,1,2,3,4],[0,3,6,9,12,15],t,off),f=x=>13*pulsePower(x*1000),x=s.t/1e3;
  return make(a,l('Kicker pulse','踢铁半正弦脉冲'),l('Markers sample the orbit bump at the septum once per turn.','圆点标出每圈经过切割磁铁时的凸轨偏移。'),l('6.5 µs half sine','6.5 µs 半正弦'),a.curve(f,blue)+[0,1,2,3].map(j=>point(a,j*T*.001,f(j*T*.001),blue)).join(''),a.cursor(x,f(x),orange));
 }
 if(i===24){
  const peak=Math.ceil(dampingEnvelope(0)/4)*4;
  const a=chart([0,6.9,13.8,20.7,27.6,34.5],[0,.25*peak,.5*peak,.75*peak,peak],l('Time / ms','时间 / ms'),l('Amplitude / mm','振幅 / mm')),f=x=>dampingEnvelope(x/34.5);
  return make(a,l('Betatron envelope','横向振荡包络'),l('One damping time reduces the oscillation amplitude to about 37%.','每经过一个阻尼时间，振幅降至先前的约 37%。'),l('Compressed time','时间已压缩'),a.curve(f,orange),a.cursor(34.5*u,f(34.5*u)));
 }
 if(i===25){
  const a=chart([0,3,6,9,12,15],[0,.5,1],l('Time / ns','时间 / ns'),rel),f=x=>Math.exp(-17*Math.sin(Math.PI*x*rf*.001)**2);
  return make(a,l('Successive RF buckets','连续射频桶'),l('Follow six adjacent bucket centres at a fixed observation point.','观察固定位置依次经过的六个射频桶中心。'),l('Illustrative filling','示例填充方式'),a.curve(f,blue,2.5,427),a.cursor(15*u,f(15*u),orange));
 }
 if(i===26){
  const a=chart([0,.25,.5,.75,1],[499.4,499.6,499.8,500],l('Top-up interval','补充注入间隔'),l('Current / mA','束流强度 / mA')),f=replenish;
  return make(a,l('Charge replenishment','补充损失的电荷'),l('The vertical scale resolves small changes around the operating current.','放大纵轴以显示运行流强附近的微小波动。'),l('Synthetic trace','合成示例曲线'),a.curve(f,blue),a.cursor(u,s.current,orange));
 }
 if(i===27||i===32||i===34||i===35){
  const zoom=i===32||i===34,a=chart(zoom?[17,18,19,20,21,22,23,24]:[0,60,120,180,240,300,360],[0,300,600,900,1200],z,l('Energy / keV','能量 / keV')),g=x=>budget(Math.min(x,C-1e-6));
  return make(a,l('Energy restored in four gaps','四个间隙补回能量'),l('Green sums the RF gains. Purple includes dipoles, a distributed allowance for insertion devices and other modes.','绿色为累积补能，紫色计入弯铁以及沿环分摊的插入件和其他模式损失。'),l('Nominal RF example','标称射频示例'),fixed('U'+zoom,()=>a.curve(x=>g(x).gain,teal,2.5,1101)+a.curve(x=>g(x).spent,violet,2.5,1101)),a.cursor(loc,s.gain)+point(a,loc,s.spent,violet));
 }
 if(i===33){
  const a=chart([0,100,200,300,400,500],[0,150,300,450,600],l('Stored current / mA','储存流强 / mA'),l('Beam power / kW','束流功率 / kW')),x=500*u;
  return make(a,l('Power delivered to the beam','送入束流的功率'),l('The total in blue scales with current. Orange shows the equal share of one cell.','蓝色总功率随流强等比例增加，橙色表示一只腔均摊的份额。'),l('At 1.15 MeV loss per turn','每圈损失 1.15 MeV'),a.curve(v=>v*1.15,blue)+a.curve(v=>v*.2875,orange),a.cursor(x,x*1.15,blue)+point(a,x,x*.2875,orange));
 }
 if(i===31){
  const a=chart([0,1,2,3,4],[-1,-.5,0,.5,1],l('Mode periods','模式周期数'),l('Residual field','残余场强')),f=x=>Math.exp(-x)*Math.cos(TAU*x);
  return make(a,l('Higher-mode damping','高阶模阻尼'),l('The damped field in orange decays faster than the weakly coupled mode in blue.','橙色阻尼场比蓝色弱耦合模式衰减更快。'),l('Illustrative decay','示意衰减过程'),a.curve(x=>Math.exp(-.12*x)*Math.cos(TAU*x),blue)+a.curve(f,orange),a.cursor(4*u,f(4*u),orange));
 }
 if(i<=30){
  const a=chart([0,45,90,135,180,225,270,315,360],[-3,-2,-1,0,1,2,3],a0,l('Energy gain / MeV','能量增益 / MeV')),f=x=>voltage*.001*Math.sin(Math.PI*x/180),x=s.r*180/Math.PI;
  return make(a,l('Four-cavity voltage','四只腔的总电压'),l('At the falling intersection the synchronous energy gain equals 1.15 MeV.','在下降段的交点，同步电子获得 1.15 MeV。'),l('Sine convention','采用正弦约定'),a.curve(f,blue)+a.curve(()=>1.15,teal),a.cursor(x,f(x),orange));
 }
 if(i===36){
  const a=chart([24,26,28,30,32,34,36],[-14,-7,0,7,14],z,off);
  return make(a,l('Short straight at SDC02','SDC02 短直线'),l('Orange replays the first bunch passage. The multipole kicker at the vertical line stays off in this example.','橙色回放新束团首圈轨迹。本示例中，竖线位置的多极踢铁不通电。'),l('Four-kicker operation','四踢铁注入模式'),fixed('mik',()=>a.curve(v=>track(v).x,orange)+vline(a,SOLEIL.M,-14,14,teal)),a.cursor(24+u*12,track(24+u*12).x,orange));
 }
 if(i===37){
  const a=chart([0,25,50,75,100,125,150],[-2.5,-1,0,1,2.5],l('Along WSV50 / mm','沿 WSV50 的距离 / mm'),'B / T'),f=x=>2.1*Math.sin(TAU*x/50),x=150*u;
  return make(a,l('Wiggler field','扭摆器磁场'),l('Three of the 38 periods illustrate alternate deflection with peak field 2.1 T.','这里选取 38 个周期中的三个，峰值场强 2.1 T，偏转方向交替变化。'),'λᵤ = 50 mm',a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 if(i===38||i===39||i===52||i===53||i===54){
  const a=chart([-6,-4,-2,0,2,4,6],[-80,-40,0,40,80],l('From HU640 centre / m','距 HU640 中点 / m'),l('Horizontal field / mT','水平磁场 / mT')),x=i===38?12*u-6:s.X,f=x=>oscillation(x).b*1e3;
  return make(a,l('Magnetic length','有效磁长'),l('The teal train shows 14 working periods. Grey lines mark the extra end sections.','青色为 14 个有效周期。灰线标出两端的校正段。'),l('Ideal end fields','理想端场模型'),fixed('hu',()=>a.curve(f,teal,2.25,786)+[-5.12,-4.48,4.48,5.12].map(x=>vline(a,x,-80,80)).join('')),a.cursor(x,f(x),orange));
 }
 if(i===40||i===41||i===42){
  const a=chart([0,160,320,480,640],[-1,-.5,0,.5,1],l('Coil position / mm','线圈位置 / mm'),l('Unit field patterns','单位场分布')),x=640*u,r=x=>Math.sin(TAU*x/640),q=x=>Math.cos(TAU*x/640);
  return make(a,l('Two spatial phases','两个空间相位'),l('The red and blue circuits for vertical field are a quarter period apart. Their currents set the resultant phase.','红蓝两路产生竖直磁场的线圈相差四分之一周期，电流配比决定合成相位。'),l('Individual responses','单路响应示意'),a.curve(r,hot)+a.curve(q,blue),a.cursor(x,r(x),hot)+point(a,x,q(x),blue));
 }
 if(i<=44){
  const a=chart([0,160,320,480,640],[-1,-.5,0,.5,1],l('Along a period / mm','周期内位置 / mm'),l('Normalized field and slope','归一化场强与斜率')),x=clamp((s.X+4.48)*1000,0,640),r=x=>Math.sin(TAU*x/640),q=x=>Math.cos(TAU*x/640);
  return make(a,l('Vertical electron motion','电子的竖直运动'),l('The violet horizontal field drives the green vertical slope. The extrema occur one quarter period apart.','紫色为水平磁场，绿色为电子的竖直斜率，两者的极值相差四分之一周期。'),l('One period','一个完整周期'),a.curve(r,teal)+a.curve(q,violet),a.cursor(x,r(x),teal)+point(a,x,q(x),violet));
 }
 if(i===46||i===47){
  const a=chart([-3.92,-1,-.5,0,.5,1,3.92],[-1,-.5,0,.5,1],'Eₕ / E₀','Eᵥ / E₀'),f=t=>[Math.sin(s.mixAngle)*Math.cos(TAU*t),Math.cos(s.mixAngle)*Math.sin(TAU*t)],v=f(4*u);
  return make(a,l('Electric field tip','电场矢量端点'),l('The ellipse is a polarization comparison. The DESIRS example continues with vertical linear polarization.','椭圆用于比较偏振态，DESIRS 示例随后采用竖直线偏振。'),'S₃ / S₀ ≈ '+Math.sin(2*s.mixAngle).toFixed(2),'',path(a,137,f,teal)+path(a,2,t=>v.map(x=>x*t),orange)+point(a,...v,orange));
 }
 if(i===49){
  const a=chart([0,160,320,480,640],[0,25,50,75,100],l('Along a period / mm','周期内位置 / mm'),l('Photon lead / nm','光子超前量 / nm'));
  const f=x=>slip(x/640)*1e9;
  return make(a,l('Light advances during one period','一个周期内的滑移'),l('The lead grows fastest where the vertical slope is steepest. The red marker is the photon.','电子的竖直斜率绝对值越大，超前量增长越快。红色标记代表光子。'),l('Longitudinal lead × 1,420,000','纵向超前量放大 142 万倍'),a.curve(f,blue),a.cursor(u*640,s.lead*1e9,orange));
 }
 if(i===48){
  const a=chart([1,2,3,4,5],[0,40,80,120,160],'K','λ₁ / nm'),x=s.k,f=x=>1e9*lambda(x);
  return make(a,l('Fundamental wavelength','基波波长'),l('A larger transverse oscillation reduces longitudinal speed. Light slips farther ahead in each period.','横向振荡增强时，纵向速度下降，光每周期超前得更多。'),l('On axis at 2.75 GeV','2.75 GeV 轴上辐射'),a.curve(f,blue)+a.curve(()=>100,teal),a.cursor(x,f(x),orange));
 }
 if(i===50){
  const a=chart([10,11,12,13,14,15], [0,.25,.5,.75,1],l('Photon energy / eV','光子能量 / eV'),rel),n=s.N,f=x=>{const d=x/SOLEIL.photon-1;return Math.abs(d)<1e-9?1:(Math.sin(Math.PI*n*d)/(n*Math.sin(Math.PI*d)))**2;};
  return make(a,l('Single-electron interference','单电子干涉'),l('Increasing the number of periods narrows the spectral peak. Only the ideal interference factor is plotted.','周期数增加使谱峰变窄。仅绘出理想干涉因子。'),'N = '+n,fixed('14',()=>a.curve(x=>grating(x/SOLEIL.photon-1),grey,3.8,335)),a.curve(f,blue,2.4,335)+a.cursor(SOLEIL.photon,1,orange));
 }
 const a=chart([-.3,-.15,0,.15,.3],[95,105,115,125,135],'θ / mrad','λ₁ / nm'),x=s.theta*1000,f=x=>1e9*lambda(K,x*.001);
 return make(a,l('Angular selection','观察角的影响'),l('The resonant wavelength increases away from the axis, symmetrically on both sides.','轴线两侧的共振波长对称增加。'),l('Single electron','单电子模型'),a.curve(f,blue),a.cursor(x,f(x),orange));
}
