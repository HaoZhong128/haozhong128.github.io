import {chart,line,dot,label,blue,teal,orange,hot,violet,navy,grey} from './facility-chart.js';
import {feedLine,feedTR,arrival,particleEnergy,duration,shbVoltage,gate,gapVoltage,beta,qScan,points,fit,variance,twiss,sled,mainWave,gun,achromats,beamEnergy,rf,length} from './nt-feed.js';
import {localZ} from './nt-feed-orbit.js';
import {TAU,lerp,clamp,rad} from './nt-time.js';
import {series,sides} from './facility-hardware.js';
const plot=(a,title,description,note,extra)=>({title,description,note,svg:'<g>'+a.svg+'</g>'+extra});
const at=(a,x,y)=>[a.X(x),a.Y(y)];
const panel=(a,x,y,c=orange)=>a.cursor(x,y,c);
const mark=(a,x,y,c=orange)=>dot(a.X(x),a.Y(y),c);
const phase=(a,x,y,c=orange)=>line([[a.X(x),a.Y(y)],[a.X(x),193]],c,1.6,'3 3')+mark(a,x,y,c);
const gauss=(x,w,m=0)=>Math.exp(-.5*((x-m)/w)**2);
export function feedPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 const {i,f,t,s:x,tr,k}=s;
 if(i<2){
  const a=chart([-240,-120,0,120,240],[0,.25,.5,.75,1],'ps',l('relative current','相对电流'));
  const q=s.gatePhase,v=i===0?s.emitted:1;
  return plot(a,l('Thermionic pulse through the grid','热电子经过栅极'),l('Only electrons emitted within the gate pass into the gap.','只有在栅极开启时间内发射的电子才能进入加速间隙。'),l('A schematic 300 ps window. The vertical scale is normalized.','300 ps 示意窗口。纵轴为归一化电流。'),a.curve(gate,grey,3)+a.curve(t=>v*gate(t),teal)+panel(a,q,v*gate(q)));
 }
 if(i===2||i===4){
  const a=chart([0,100,200,300,400,500],[0,.25,.5,.75,1],'keV','v / c');
  return plot(a,l('Speed rises fastest at low energy','低能时速度变化最明显'),l('The same energy gain produces a smaller speed change as the beam becomes relativistic.','进入相对论能区后，相同的能量增量只引起较小的速度变化。'),l('γ = 1 + K/(m c²) and v/c = √(1 − γ⁻²).','γ = 1 + K/(m c²)，v/c = √(1 − γ⁻²)。'),a.curve(e=>beta(e/1000),blue)+mark(a,50,beta(.05),teal)+panel(a,1000*s.energy,s.beta));
 }
 if(i===3||i===6||i===7){
  const first=i===3,fn=first?gapVoltage:shbVoltage;
  const a=chart([-500,-250,0,250,500],first?[0,150,300,450]:[-120,-60,0,60,120],'ps','keV');
  const V=x=>fn(x)*1000;
  const m=a.curve(V,grey,2.5)+line(series(79,t=>at(a,300*t-150,V(300*t-150))),blue,3.7);
  const q=s.transit;
  return plot(a,first?l('Arrival near crest','在波峰附近到达'):l('Arrival near zero crossing','在过零点附近到达'),
   first?l('The whole pulse sees an accelerating voltage.','整个脉冲都能获得正能量增益。'):l('The leading slice loses energy and the trailing slice gains it.','先到的部分损失能量，后到的部分获得能量。'),
   l('Blue spans the incoming pulse. The voltage amplitude in the buncher is illustrative.','蓝线覆盖入射脉冲的时间范围。聚束腔电压幅值为示意设置。'),m+mark(a,-150,V(-150),teal)+panel(a,q,V(q)));
 }
 if(i===5||i===9){
  const a=chart([.5,1,1.5,2,2.5,3],[-7,-3.5,0,3.5,7],'m','mm');
  const env=z=>3.6+1.74*Math.cos((z-.38)*15);
  let m=a.curve(env,blue)+a.curve(z=>-env(z),blue);
  for(const z of gun.lenses)m+=line([at(a,z,-6.7),at(a,z,6.7)],teal,2.8,'6 3');
  for(const j of sides)m+=line([at(a,gun.collimator,4.5*j),at(a,gun.collimator,7*j)],hot,7);
  const q=clamp(x,.5,3);
  return plot(a,l('Six lenses and a physical aperture','六只磁透镜与限束孔'),l('The blue guide follows the transverse envelope. The narrow stop can remove a halo.','蓝色示意横向包络，窄孔可截去外围粒子。'),l('Lens positions, radius and aperture are illustrative.','透镜位置、包络半径与开口大小均作示意。'),m+panel(a,q,env(q)));
 }
 if(i<=11){
  const a=chart([-150,-75,0,75,150],[430,465,500,535,570],'ps','keV');
  const marks=series(41,t=>{
   const dt=t*300-150,v=arrival(dt,x);
   return mark(a,v,500+1000*shbVoltage(dt),dt<0?teal:dt>0?orange:blue);
  }).join('');
  return plot(a,l('The head and tail converge','头尾的时间差逐渐缩小'),l('The horizontal span shrinks as the time of flight depends on energy. Colors follow the original slices.','飞行时间取决于能量，横向时间跨度因此缩小。颜色跟踪原来的电子分片。'),l('Vertical labels show energy just after the buncher. Final S-band compression is interpolated.','纵轴保留聚束腔出口能量标签。进入 S 波段后的压缩采用插值演示。'),marks+phase(a,arrival(150,x),500+1000*shbVoltage(150)));
 }
 if(i===12){
  const a=chart([2.9,3.4,3.9,4.4,4.9],[0,10,20,30,40],'m','MeV');
  return plot(a,l('Capture then accelerate','先捕获再加速'),l('The early cells bunch and accelerate. Most of the energy comes from the cells that follow.','前几胞兼顾聚束和加速。主要能量来自后续加速胞。'),l('The 40 MeV endpoint is reported. The internal gradient is illustrative.','出口 40 MeV 来自文献，内部梯度为示意设置。'),a.curve(beamEnergy,blue)+panel(a,clamp(x,2.9,4.9),s.energy));
 }
 if(i===13||i===14||i===17){
  const a=chart([0,.245,.49,.735,.98],[-1,-.5,0,.5,1],'m','mm');
  const L=clamp(x-qScan.a,0,qScan.L),w=m=>Math.sqrt(variance(k,m));
  const marker=i===17?L*(1-t):i===13?t*L:L;
  const c=i===13?lerp(.04,.59,t):w(marker);
  return plot(a,l('Transport from the scanning lens','从扫描磁铁到荧光屏'),l('The profile width depends on both initial position and angle.','光斑宽度同时受到初始位置和角度的影响。'),l('Thin-lens model followed by an effective 0.98 m drift. Intervening elements are omitted.','薄透镜后接等效 0.98 m 漂移的示例，忽略区间内其他元件。'),a.curve(w,blue)+a.curve(z=>-w(z),blue)+line([at(a,.98,-s.screenIn),at(a,.98,s.screenIn)],teal,5)+panel(a,marker,c));
 }
 if(i===15||i===16){
  const a=chart([-.7,0,.7,1.4,2.1],[0,.25,.5,.75,1],'kL · m⁻¹','σₓ² · mm²');
  const q=i===15?k:lerp(-.7,2.1,t);
  const m=points.filter(v=>v.k<=k+1e-5).map(v=>mark(a,v.k,v.width**2,teal)).join('');
  return plot(a,l('Width squared is a parabola','宽度的平方是抛物线'),l('The minimum gives the narrowest spot at the screen. Curvature also matters for the emittance.','最低点对应屏上的最窄光斑。求发射度还需要利用曲率信息。'),l('The three fitted coefficients use eleven synthetic observations.','三个拟合系数来自 11 个合成观测值。'),a.curve(x=>fit.a*x*x+fit.b*x+fit.c,i===15?grey:blue)+m+panel(a,q,variance(q)));
 }
 if(i<=21){
  const a=chart([6,7,8,9,10,11,12],[-140,-105,-70,-35,0],'m','z · mm');
  const m=z=>feedLine.at(z)[2]*1000;
  return plot(a,l('Offset and recombination','侧向分开与重合'),l('Equal and opposite turns restore the position and direction.','成对的反向偏转使位置和方向一起恢复。'),l('The two momentum offsets and the bend angles are illustrative. Transverse scale enlarged.','两组动量偏差和弯转角作示意，横向尺度放大。'),a.curve(z=>m(z)*1.083,teal)+a.curve(z=>m(z)*.917,orange)+a.curve(m,blue)+panel(a,x,m(x)));
 }
 if(i===22){
  const a=chart([0,.25,.5,.75,1],[-1,-.5,0,.5,1],l('relative axial distance','相对轴向位置'),l('velocity modulation','速度调制'));
  let rows='';
  for(let k=0;k<41;k++){
   const h=k/40,r=Math.sin(TAU*h);
   rows+=mark(a,h+.15*t*r,r,teal);
  }
  return plot(a,l('A second electron stream','另一股电子流'),l('A velocity modulation turns into density modulation in the klystron drift.','速调管漂移区让速度调制转化为密度调制。'),l('Conceptual grouping within one RF cycle, independent of the injected bunch.','示意一个射频周期内的聚集过程，与注入束团独立。'),rows);
 }
 if(i<=25){
  const a=chart([0,.5,1,1.5,2,2.5],[0,50,100,150,200],'µs','MW');
  const w=i===25?2.2+.30*t:s.elapsed;
  return plot(a,l('Resonant RF pulse compression','谐振式射频脉冲压缩'),l('The driving wave and the wave from the cavities add after the phase reversal.','驱动相位反转后，直接波与腔体释放的波相长叠加。'),l('Green is the incident power. Blue is an illustrative SLED output and omits the post-pulse tail.','绿色为输入功率，蓝色为 SLED 示意输出。未画出驱动结束后的尾波。'),a.curve(()=>50,teal)+a.curve(t=>sled(t).power,blue,2.7,501)+panel(a,w,sled(w).power));
 }
 if(i===26||i===27){
  const a=chart([0,17.5,35,52.5,70,87.5,105],[-1,-.5,0,.5,1],'mm',l('relative acceleration','相对加速分量'));
  const v=104.97*t,E=z=>mainWave((z-v)/1000);
  let dots='';for(let j=0;j<7;j++)dots+=mark(a,j*17.495,E(j*17.495),teal);
  return plot(a,l('Travel with the RF crest','随行波波峰前进'),l('Three regular cells cover one wavelength. The electron stays near the moving crest.','一个波长覆盖约三个普通胞。电子跟随向前移动的波峰。'),l('Two representative C-band periods with time expanded.','取两个代表性的 C 波段周期，时间尺度放大。'),a.curve(E,blue)+dots+panel(a,v,1));
 }
 if(i<=31||i===36){
  const front=i<=29,a=front?chart([12,13,14,15,16,17],[0,50,100,150,200],'m','MeV'):chart([0,20,40,60,80,100,112.4],[0,1,2,3],'m','GeV');
  const V=z=>beamEnergy(z)/(front?1:1000);
  return plot(a,l('Gain only in active cells','在加速胞中增能'),l('The flat parts are gaps between structures. Each pair contributes the same model gain.','平坦的小段对应加速管间隙。模型中每对加速管的净增益相同。'),l('Nominal linac length 110 m. Axis ruler follows the published cathode-based drawing.','直线标称长 110 m。横轴按文献中从阴极起算的图尺表示。'),a.curve(V,blue,2.8,510)+panel(a,x,V(x)));
 }
 if(i<37){
  const a=chart([40,52,64,76,88,100,112.4],[0,20,40,60,80],'m','β · m');
  return plot(a,l('Alternating envelope maxima','交替出现的包络极大值'),l('Blue and green follow the horizontal and vertical beta functions. A wider beam corresponds to larger beta at fixed emittance.','蓝、绿分别表示水平和竖直 β 函数。发射度固定时，β 越大，束流越宽。'),l('Approximate interpolation of the PASJ 2025 optics illustration.','依照 PASJ 2025 文献中的光学函数图近似插值。'),a.curve(v=>twiss(v)[0],blue)+a.curve(v=>twiss(v)[1],teal)+panel(a,x,s.twiss[0])+mark(a,x,s.twiss[1],teal));
 }
 if(i===37){
  const a=chart([-.15,-.1,-.05,0,.05,.1,.15],[0,.25,.5,.75,1],'ΔE/E · %',l('relative density','相对密度'));
  const mu=.057*Math.sin(TAU*f),V=v=>gauss(v,.043/2.35482,mu);
  return plot(a,l('One distribution and a moving center','单个分布与移动的中心'),l('The blue profile is one pulse. The wider reference shows the scale of possible centroid variation.','蓝色为一个脉冲的示意分布。较宽的参考曲线标出质心变化的量级。'),l('FWHM describes the profile and rms describes the centroid variation. Synthetic shapes.','半高全宽描述束内分布，均方根描述质心波动。图形为合成示例。'),a.curve(v=>gauss(v,.057),grey)+a.curve(V,blue)+panel(a,mu,1));
 }
 if(i===38||i===39||i===44||i===48||i===49){
  const a=chart([0,10,20,30,40,50,60,70,80],[0,11,22,33,44],'m','θ · °');
  const angle=v=>feedTR.heading(v)/rad;
  return plot(a,l('Heading along the transfer','输运线各处航向'),l('Each inclined segment is a horizontal dipole. The vertical pair changes height without changing this angle.','每一小段斜线对应一块水平弯铁。竖直弯铁改变高度，水平航向保持不变。'),l('Projected station from the linac exit. Horizontal turns are shared equally within each bend group.','从直线出口起算的投影里程。每组横向偏转在各弯铁中等分。'),a.curve(angle,blue,2.6,601)+panel(a,tr,angle(tr)));
 }
 if(i===40||i===41){
  const a=chart([8,12,16,20,24],[-.1,0,.1,.2,.3,.4,.5],'m','D · m');
  const q=achromats[0],D=v=>q.at(v)[0];
  let m='';
  for(const v of q.qs)m+=line([at(a,v,-.1),at(a,v,.5)],grey,2.5);
  return plot(a,l('Dispersion closes at both ends','首尾色散为零'),l('The slope changes at each quadrupole. The last bend returns both the curve and its slope to zero.','每只四极磁铁都会改变斜率。最后一块弯铁使曲线及其斜率都回到零。'),l('First-order sector bends and fitted thin lenses. The 3D offset is exaggerated.','一阶扇形弯铁加拟合薄透镜。三维图放大了离动量偏移。'),m+a.curve(D,blue)+panel(a,tr,D(tr)));
 }
 if(i<48){
  const a=chart([20,30,40,50,60,70],[-1.6,-1.2,-.8,-.4,0],'m','y · m');
  const floor=line([[20,-1.4],[32.41,-1.4],[32.41,-1.2],[70,-1.2]].map(([x,y])=>at(a,x,y)),navy,3);
  const m=floor+a.curve(x=>feedTR.at(x)[1],blue)+a.curve(()=>0,teal,1.8)+line([at(a,tr,s.y),at(a,tr,0)],orange,2,'4 4');
  return plot(a,l('Two levels at the crossing','交叉处的两个高度'),l('Blue is the transfer axis. Green is the ring height. The floor step comes before the crossing.','蓝色为输运轴线，绿色为环轨道高度。地坪在交叉点之前已抬高。'),l('The vertical scale is expanded. The wall station and lengths of the two vertical magnets are fitted.','纵向高度已放大，墙体位置和竖直磁铁长度采用拟合值。'),m+panel(a,tr,s.y));
 }
 const close=i>=53;
 const a=close?chart([79.2,79.4,79.6,79.8,80],[-60,-45,-30,-15,0],'m','z · mm'):chart([77,78,79,80],[-360,-270,-180,-90,0],'m','z · mm');
 const z=v=>localZ(feedTR.at(v))*1000;
 let m=a.curve(z,blue)+a.curve(()=>-7.5,teal,1.9);
 if(close)m+=line([at(a,79.5,-10.25),at(a,80,-10.25)],orange,2.1);
 return plot(a,l('Two centroids on the inner side','环内侧的两个质心'),l('The blue trajectory becomes parallel to the green bumped orbit while retaining a small separation.','蓝色入射轨迹逐渐平行于绿色凸轨，两者保留一个小间距。'),l('Negative z points inward. The green line is the flat-bump reference extended upstream for comparison.','负 z 指向环内。绿色线把平顶凸轨向上游延伸作比较。'),m+panel(a,tr,z(tr)));
}
