import {chart,label,line,dot,blue,violet,teal,orange,grey,navy,hot} from './facility-chart.js';
import {micro,captureProfile,orbit,TL1,boosterGeometry as B,booster,beamSigma,bump,boostField,extractionField,extractorAt} from './indus-injector.js';
import {TAU,rad,clamp,lerp} from './indus-time.js';

const plot=(title,description,note,axes,draw)=>({title,description,note,svg:'<g>'+axes+'</g>'+draw});
const sample=(n,fn)=>Array.from({length:n},(_,j)=>fn(j/(n-1),j));
const tick=(a,x,y,c,r=5)=>dot(a.X(x),a.Y(y),c,r);
const vertical=(a,x,c=grey)=>line([[a.X(x),43],[a.X(x),193]],c,1.5,'4 4');
const horizontal=(a,y,c=grey)=>line([[64,a.Y(y)],[648,a.Y(y)]],c,1.5,'4 4');
const rfPeriod=1e12/micro.frequency;
const c=B.speed,dt=B.spacing/c;
function cathode(s,l){
 const a=chart([0,100,200,300,400,500],[0,2,4,6,8,10],'ns',l('Charge / nC','电荷量 / nC'));
 const x=s.f*500;
 return plot(l('How much charge leaves in one pulse?','一个脉冲携带多少电荷？'),
  l('The area under a 20 mA pulse grows by 2 nC per 100 ns. The trace follows charge magnitude at the microtron output.','按脉冲内 20 mA 计算，每过 100 ns 就多输出 2 nC。曲线表示微加速器出口处累计电荷量的绝对值。'),
  l('RRCAT 2017 pulse example · rectangular profile, 1 Hz repetition','RRCAT 2017 年参数示例 · 按矩形脉冲计算，重复频率 1 Hz'),
  a.svg,a.curve(t=>t*.02,grey)+line([[a.X(0),a.Y(0)],[a.X(x),a.Y(x*.02)]],blue,3.5)+a.cursor(x,x*.02));
}
function phase(s,l){
 const first=s.i===1,a=chart([0,175,350,525,700],[-1,-.5,0,.5,1],'ps',l('Accelerating force / peak','加速力 / 峰值'));
 const V=t=>Math.cos(TAU*t/rfPeriod),t=s.part*rfPeriod*2;
 const axes=a.svg+horizontal(a,0,navy)+vertical(a,rfPeriod,teal)+label(354,26,l('One RF period','一个射频周期'),teal);
 const draw=a.curve(V,blue)+a.cursor(t,V(t),V(t)>=0?orange:violet);
 return plot(first?l('A phase that accelerates','加速相位'):l('The field repeats before the next crossing','再次过缝前，电场已完成两个周期'),
  first?l('The orange marker starts at a force maximum. Once the electron leaves the gap, changes in the field there no longer act on it.','橙色标记从加速力峰值出发。电子一旦飞离加速缝，腔内的电场变化便不再作用于它。'):
  l('At the end of this first orbit, the electron returns to the same crest after about 700 ps. A negative value reverses the force at the gap.','第一圈约用 700 ps，回到缝口时正好再遇到波峰。负值表示此刻缝内的力已经反向。'),
  l('2.856 GHz · ideal sinusoidal gap force, illustrative launch phase','2.856 GHz · 理想正弦加速力，初始相位为示意'),axes,draw);
}
function microtron(s,l){
 const sync=s.i===3,outer=s.i===5;
 const a=chart(sync?[1,2,3,4,5,6]:[1,4,7,10,13,16,19,22],
  sync?[0,1,2,3,4,5,6,7]:outer?[0,4,8,12,16,20]:[0,80,160,240,320,400],
  l('Orbit number','轨道编号'),sync?l('Periods per turn','每圈射频周期数'):outer?l('Kinetic energy / MeV','动能 / MeV'):l('Bend radius / mm','弯转半径 / mm'));
 const v=n=>sync?n+1:outer?orbit(n).energy:1000*orbit(n).radius;
 const n=sync?6:22;
 let draw='';
 for(let j=1;j<=n;j++){
  const t=j>s.n?grey:j===s.n?orange:teal;
  if(j>1)draw+=line([[a.X(j-1),a.Y(v(j-1))],[a.X(j),a.Y(v(j))]],t,2.6);
  draw+=tick(a,j,v(j),t,j===s.n?6.3:4.1);
 }
 draw+=a.cursor(s.n,v(s.n),orange);
 if(sync)return plot(l('Return time is an integer multiple','回转时间是射频周期的整数倍'),
  l('Orbit 1 takes two cycles, orbit 2 takes three and orbit 3 takes four. The added 350.1 ps preserves the phase of the next crossing.','第一圈用两个周期，第二圈用三个周期，第三圈用四个周期。每次多出的 350.1 ps 正好维持下一次过缝时的相位。'),
  l('The model starts at two cycles and uses total energy to compute each period.','模型以两个周期起步，回转时间按含静能的总能量计算。'),a.svg,draw);
 return plot(outer?l('Energy increases in steps','动能逐圈增加'):l('Momentum sets the radius','动量决定弯转半径'),
  outer?l('Each dot represents the energy after a gap crossing. The final 20 MeV orbit exits at its opposite tangent.','每个点表示过缝后的动能。最外圈约为 20 MeV，电子在与加速缝相对的切点引出。'):
   l('At fixed field, radius is proportional to momentum. The diameter shows how far the opposite edge has moved away from the gap.','在固定磁场中，弯转半径与动量成正比。直径给出了轨道另一端到加速缝的距离。'),
  l('0.178 T · ideal thin gap with a 0.892 MeV gain on each return','0.178 T · 理想薄加速缝，每次返回的能量增益约 0.892 MeV'),a.svg,draw);
}
function takeoff(s,l){
 const r=micro.radius,a=chart([-.4,0,.4,.8,1.2],[-.4,-.3,-.2,-.1,0,.1],l('Along tangent / m','切线方向 / m'),l('Relative to exit / m','相对引出点的纵向位置 / m'));
 const branch=q=>[a.X(r*Math.sin(q)),a.Y(r*(Math.cos(q)-1))];
 const axes=a.svg+line(sample(90,u=>branch((u-1)*Math.PI/2)),teal,3)+line(sample(90,u=>branch(u*Math.PI/2)),grey,2,'4 4');
 return plot(l('Follow the tangent into TL1','沿切线进入 TL1'),
  l('The dashed continuation shows the bend in an unshielded field. The solid line shows the straight path after the field is screened.','虚线延续原来的磁场弯转轨迹。实线表示屏蔽磁场之后的切向直线路径。'),
  l('Ideal boundary at the extraction channel · axes use different scales','引出通道采用理想磁场边界 · 两轴比例不同'),
  axes,line([[a.X(0),a.Y(0)],[a.X(s.z),a.Y(0)]],blue,3)+a.cursor(s.z,0,orange));
}
function doublet(s,l){
 const a=chart([0,2,4,6,8,10,12,14],[0,1,2,3,4,5],l('TL1 distance / m','TL1 路程 / m'),l('RMS size / mm','均方根尺寸 / mm'));
 let axes=a.svg+label(472,22,'σₓ',teal)+label(530,22,'σᵧ',violet);
 for(const q of TL1.quads){
  axes+=vertical(a,q.s)+label(a.X(q.s),36,q.sign>0?'F':'D',q.sign>0?hot:blue);
 }
 return plot(l('Horizontal and vertical beam envelopes','水平与竖直束流包络'),
  l('Green shows the horizontal width and violet the vertical width. A quadrupole changes the slope of both curves, with opposite signs in the two planes.','绿色表示水平尺寸，紫色表示竖直尺寸。经过四极铁，两条曲线的斜率都会变化，变化方向相反。'),
  l('Illustrative thin lenses and initial spread · transverse offsets enlarged in 3D','初始分布与薄透镜强度为示例 · 三维模型放大横向偏移'),
  axes,a.curve(x=>beamSigma(x),teal,2.6,255)+a.curve(x=>beamSigma(x,-1),violet,2.6,255)+a.cursor(s.z,beamSigma(s.z),teal)+tick(a,s.z,beamSigma(s.z,-1),violet));
}
function bend(s,l){
 const inj=s.i===12;
 const a=chart(inj?[13.1,13.4,13.6,13.8,14,14.1]:[8,8.4,8.8,9.2,9.6,10],
  inj?[15,18,21,24,27,30]:[0,3,6,9,12,15],l('TL1 distance / m','TL1 路程 / m'),l('Accumulated turn / °','累计偏转角 / °'));
 const turn=t=>Math.abs(Math.atan2(TL1.dir(t)[2],TL1.dir(t)[0])/rad);
 const left=inj?14:TL1.bend-TL1.tlB/2,right=inj?TL1.C:TL1.bend+TL1.tlB/2;
 return plot(inj?l('A second 15° at the blade','隔板再偏转 15°'):l('A 15° turn in TL1','TL1 的 15° 偏转'),
  inj?l('The incoming beam now runs parallel to the booster axis. At the exit, the model retains a 40 mm offset from the unperturbed orbit.','出射束流在此处平行于增强器轨道。模型中它相对未受扰动的轨道仍向外偏移 40 mm。'):
   l('Direction changes only between the two dotted edges of the dipole. The short drift afterwards preserves the new direction.','仅在两条虚线标出的磁场范围内发生偏转。出磁铁后，电子在漂移段维持新的运动方向。'),
  l('RRCAT magnet angles · fitted positions and ideal sector fields','偏转角来自 RRCAT 磁铁参数 · 位置经拟合，采用理想扇形场'),
  a.svg+vertical(a,left,orange)+vertical(a,right,orange),a.curve(turn,blue,2.8,300)+a.cursor(s.z,turn(s.z)));
}
function prepare(s,l){
 const a=chart([-5,-4,-3,-2,-1,0,1,1.5],[0,10,20,30,40],l('From S1 centre / m','相对 S1 中心 / m'),l('Outward shift / mm','向外偏移 / mm'));
 let axes=a.svg;
 B.injectionKickers.forEach((x,j)=>{axes+=vertical(a,x)+label(a.X(x),34,'IK'+(j+1),navy);});
 const x=B.inj,H=z=>bump(z)*s.bumpScale*1000;
 return plot(l('A local closed-orbit bump','让闭轨只在局部凸起'),
  l('The green line rises towards the blade and returns to zero at the third kicker. The violet dot marks where the incoming pulse will emerge.','绿色轨道抬高并接近隔板，在第三台踢磁铁处回到原轨道。紫色点表示注入束即将离开隔板的位置。'),
  l('Three kickers · 13 µs half-sine with a fitted triangular response','三台踢磁铁 · 13 µs 半正弦脉冲，三角形凸轨响应为拟合'),
  axes,a.curve(H,teal,3,280)+tick(a,x,40,violet)+tick(a,x,H(x),teal)+line([[a.X(x)-15,a.Y(B.blade*1000)],[a.X(x)+15,a.Y(B.blade*1000)]],orange,4));
}
function injection(s,l){
 const a=chart([0,100,200,300,400,500],[0,1,2,3,4,5,6],'ns',l('Laps travelled by the head','脉冲头部经过的圈数'));
 let axes=a.svg;
 for(let j=1;j<=5;j++)axes+=vertical(a,dt*3*j)+tick(a,dt*3*j,j,navy,3.9);
 return plot(l('The front returns before injection ends','脉冲还没结束，头部已回到注入点'),
  l('Vertical lines mark successive returns of the first electrons to S1. The interval is about 94.9 ns, so the pulse spans 5.27 revolutions.','竖虚线表示最早一批电子再次经过 S1 的时刻。间隔约 94.9 ns，因此整个脉冲跨越约 5.27 圈。'),
  l('Relativistic flight time · the circulating slices show idealised transverse motion','按近光速估算飞行时间 · 返回电子的横向运动为示意'),
  axes,line([[a.X(0),a.Y(0)],[a.X(s.time),a.Y(s.turns)]],blue,3)+a.cursor(s.time,s.turns));
}
function capture(s,l){
 const a=chart([0,15.8,31.6,47.4,63.2,79,94.9],[0,.25,.5,.75,1],l('Time within one turn / ns','圈内时间 / ns'),l('Relative density','相对线密度'));
 const profile=x=>captureProfile(s.capture,x/dt-.5);
 return plot(l('Three stable phases around the ring','全环有三个稳定相位'),
  l('The dots and curves sample the same distribution. Each peak narrows around a stable phase. Its area stays constant and the peaks remain one RF period apart.','三维模型的每一群点和图中的峰采用同一分布。俘获时各峰围绕稳定相位变窄，峰面积不变，峰间距始终是一个射频周期。'),
  l('Periodic Gaussian profiles with constant area · illustrative capture, no loss model','面积守恒的周期高斯分布 · 俘获过程为示意，未计算损失'),
  a.svg+vertical(a,.5*dt)+vertical(a,1.5*dt)+vertical(a,2.5*dt),a.curve(profile,teal,2.8,352));
}
function resonator(s,l){
 const a=chart([0,10,20,30,40,50,60,70],[-1,-.5,0,.5,1],'ns',l('Gap voltage / peak','相对腔压'));
 const V=t=>Math.cos(TAU*(t-.85/c)/dt),t=(s.lead-B.rf+.85)/c;
 let axes=a.svg+horizontal(a,0,navy),draw=a.curve(V,blue,2.6,248);
 for(const j of [0,1,2]){
  const p=.85/c+j*dt;axes+=vertical(a,p);draw+=tick(a,p,1,t>=p?orange:grey);
 }
 return plot(l('One RF cycle between bunches','相邻束团相隔一个射频周期'),
  l('Each dot marks a gap crossing at S6. All three bunches arrive with the same sign of the RF voltage. The marker follows the field between crossings.','圆点表示三个束团先后通过 S6 加速缝的时刻，每次过缝看到的电压都同号。移动标记显示两次过缝之间的场变化。'),
  l('Crest chosen to show phasing · the operational synchronous phase varies with the ramp','选用波峰演示相位关系 · 实际同步相位随升能过程变化'),axes,draw+a.cursor(t,V(t),teal));
}
function lattice(s,l){
 const a=chart([0,4.74,9.48,14.22,18.96,23.7,28.44],[0,60,120,180,240,300,360],l('Distance from S1 / m','距 S1 路程 / m'),l('Accumulated bend / °','累计偏转角 / °'));
 const phi=x=>B.bends.reduce((p,q)=>p+60*clamp((x-q.s)/q.L+.5),0);
 const wrap=x=>x-B.C*Math.floor(x/B.C);
 let draw=a.curve(phi,teal,2.9,301);
 [blue,teal,violet].forEach((c,j)=>{const x=wrap(s.lead-j*B.spacing);draw+=tick(a,x,phi(x),c,6.2);});
 return plot(l('Six turns of 60°','六段弯转合计 360°'),
  l('Flat parts of the curve are straights. Each sloping section adds 60°. The markers follow three bunches that remain equally spaced along the orbit.','平坦段对应直节，斜坡对应六块弯铁，每段增加 60°。三个标记沿着轨道等距运动。'),
  l('28.44 m circumference · uniform sectors, fitted magnetic lengths','周长 28.44 m · 均匀扇形场，磁铁有效长度经拟合'),a.svg,draw);
}
function ramp(s,l){
 const a=chart([0,20,40,60,80,100],[0,.2,.4,.6,.8,1,1.2],l('Ramp completion / %','升能进度 / %'),l('Dipole field / T','弯铁磁场 / T'));
 const hi=s.i===19;
 const to=E=>x=>boostField(lerp(20,E,x/100));
 return plot(l('Fixed orbit, increasing dipole field','半径固定，弯铁场强随动量升高'),
  l('Blue reaches 450 MeV for Indus-1. Violet continues to 550 MeV for Indus-2. Each line represents a separate booster cycle. The marker shows this cycle.','蓝线对应向 Indus-1 供束的 450 MeV 周期，紫线对应向 Indus-2 供束的 550 MeV 周期。两轮升能单独进行，圆点跟随当前周期。'),
  l('Bρ = p/e · 1.8 m model bend radius, linear energy ramp, turns compressed','Bρ = p/e · 模型弯转半径 1.8 m，动能线性上升，圈数经压缩'),
  a.svg+label(462,24,'450 MeV',blue)+label(592,24,'550 MeV',violet),
  a.curve(to(450),blue,hi?1.9:3.5)+a.curve(to(550),violet,hi?3.5:1.9)+a.cursor(s.time*100,s.B,orange));
}
function kick(s,l){
 const a=chart([0,20,40,60,80,100],[0,25,50,75,100],l('After trigger / ns','触发后时间 / ns'),l('Kick / % of full value','踢角 / 峰值百分比'));
 let axes=a.svg,draw=a.curve(x=>100*extractionField(x),violet,2.9,301);
 B.arrivals.forEach((t,j)=>{
  const col=[navy,blue,teal][j];axes+=vertical(a,t)+label(a.X(t),30,[l('On rise','上升沿'),l('First','首束'),l('Second','次束')][j],col);
  draw+=tick(a,t,100*extractionField(t),s.time>=t?col:grey,6);
 });
 return plot(l('A narrow window for two bunches','只有两束赶上平顶'),
  l('The grey bunch receives only part of the kick. The next two arrival times fall on the flat top. Pale dots mark crossings that have yet to occur.','提前到达的束团只能得到部分踢角，后两束的到达时刻都落在平顶内。灰色圆点表示尚未发生的过磁铁时刻。'),
  l('APAC98 rise of about 40 ns · illustrative trigger and fall times, 100 ns pulse','APAC98 上升时间约 40 ns · 100 ns 脉冲，触发和下降时刻为示意'),
  axes,draw+a.cursor(s.time,100*s.kick,orange));
}
function separation(s,l){
 const a=chart([0,1,2,3,4,5],[0,30,60,90,120],l('From S3 kicker / m','距 S3 快踢磁铁 / m'),l('Outward offset / mm','向外位移 / mm'));
 const L=B.exitFromKicker,reach=L+(s.time-B.exitTime)*c,sep=L-B.exitL;
 function displacement(x){
  const p=extractorAt(x-L),origin=booster.at(B.kick+x),d=booster.dir(B.kick+x);
  return 1000*((p[0]-origin[0])*d[2]-(p[2]-origin[2])*d[0]);
 }
 const draw=line(sample(177,u=>[a.X(u*L),a.Y(displacement(u*L))]),violet,3)+a.cursor(reach,displacement(reach),orange);
 return plot(l('From a small kick to a separate line','从微小偏角到独立引出线'),
  l('The kick produces a growing offset before the blade. The 16° septum then sends the bunch away from the circulating orbit, shown along the zero line.','到达隔板前，快踢产生的偏角逐渐变成位置差。进入 16° 引出隔板后，束团迅速离开零线所示的循环轨道。'),
  l('S3 to S4 · fitted transfer and lateral scale, no measured orbit data','S3 至 S4 · 偏转响应与横向尺度经拟合，未使用实测轨道数据'),
  a.svg+vertical(a,sep,orange)+horizontal(a,0,teal)+label(a.X(sep),30,l('Septum','隔板'),orange),draw);
}
const plots=[cathode,phase,phase,microtron,microtron,microtron,takeoff,doublet,doublet,bend,doublet,prepare,bend,injection,capture,resonator,lattice,ramp,kick,ramp,kick,separation];
export function injectorPlot(id,s,lang='en'){
 return plots[s.i](s,(en,zh)=>lang==='zh'?zh:en);
}
