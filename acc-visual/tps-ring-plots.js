import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {TPS,tpsRing as ring,optics,track,budget,tpsStraights,tpsRF,resonance,coherence,tpsKickers,pulsePower,oscillation,photon,bump,critical} from './tps-ring-orbit.js';
import {TAU,clamp,lerp} from './tps-time.js';
const {C,T,first,rf,phi,source,voltage,peak,period,side}=TPS;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function tpsPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const z=l('Ring station / m','环里程 / m'),off=l('Inward offset / mm','向内位移 / mm'),t=l('Time / ns','时间 / ns'),rel=l('Relative signal','相对信号'),a0=l('RF phase / °','射频相位 / °');
 if(i<=4){
  const a=chart([-6,-4,-2,0,2,4,6],[-5,0,5,10,15,20,25,30],z,off),x=i===4?12*u-6:loc;
  return make(a,l('A bump around the septum','隔板两侧的局部凸轨'),l('The blue bump closes at K4. The incoming bunch keeps 8.3 mm of horizontal displacement at that point.','蓝色凸轨在 K4 结束，入射束在这里仍保留 8.3 mm 的水平偏移。'),l('Thin-kick approximation','薄踢近似'),fixed('kick',()=>a.curve(bump,blue)+path(a,166,t=>[6*t,track(6*t).x],orange)+tpsKickers.map(m=>vline(a,m.s,-4,27,teal)).join('')),a.cursor(x,bump(x),blue)+(x>=0?point(a,x,track(x).x,orange):''));
 }
 if([5,6,7,8,9,12,20].includes(i)){
  const a=chart([-20,-10,0,10,20],[-1,-.5,0,.5,1],off,i===5?l('Normalized difference','归一化差值'):l('Scaled field','归一化场强')),f=x=>i===12?-((x/20)**2):i===7?(x/20)**2:[6,9,20].includes(i)?-x/20:x/20,x=40*u-20;
  return make(a,i===5?l('Electrode balance','电极信号平衡'):l('Magnetic profile','磁场横向分布'),i===5?l('The difference signal passes through zero on the electrical axis.','差比和信号在电中心过零。'):l('The linear term changes sign across the axis. The sextupole term has the same sign on either side.','线性项在轴线两侧反号，六极场的二次项在两侧同号。'),l('Midplane illustration','水平中面示意'),a.curve(f,blue),a.cursor(x,f(x)));
 }

 if([10,11,14,15].includes(i)){
  const a=chart([0,4,8,12,16,20],[0,3.75,7.5,11.25,15],z,l('Heading / °','方向角 / °')),f=x=>ring.frame(x).theta*360/TAU,x=clamp(loc,0,20);
  return make(a,l('Two bends per cell','每个单元两块弯铁'),l('Each 1.10 m bend turns the beam 7.5°. The slope between magnets stays constant.','每块 1.10 m 弯铁使电子转过 7.5°，其间的直线段保持方向不变。'),l('Clockwise positive','顺时针为正'),a.curve(f,blue),a.cursor(x,f(x)));
 }
 if(i===13){
  const a=chart([0,4,8,12,16,20],[-.05,.05,.15,.25,.35,.45],z,l('Dispersion / m','色散 / m')),f=x=>optics(x).eta;
  return make(a,l('Energy-dependent displacement','动量差造成的偏移'),l('Multiply the dispersion by a small fractional momentum error to get the outward shift.','色散乘以小的相对动量偏差，就是电子向外的横向位移。'),l('Linear model','线性模型'),a.curve(f,blue),a.cursor(loc,f(loc)));
 }

 if([23,37,39,45,46].includes(i)){
  const a=chart([0,100,200,300,400,518.4],[-500,-350,-200,-50,100,250,400],z,l('Energy change / keV','能量变化 / keV')),f=x=>budget(Math.min(C-.0001,x)).balance;
  return make(a,l('Two steps per revolution','每圈两次补能'),l('RF units at 29 and 35 share the main bending losses equally in this example.','本例由 29 和 35 两处射频站平均补偿主弯铁辐射损失。'),l('Dipole radiation only','仅计弯铁辐射'),fixed('budget',()=>a.curve(f,blue,2.3,1171)),a.cursor(s.s,f(s.s)));
 }
 if(i>=32&&i<=36||i===38){
  const a=chart([0,45,90,135,180,225],[-1.2,-.6,0,.6,1.2,1.8],a0,l('Energy gain / MeV','增益 / MeV')),r=s.r,f=x=>voltage*.0005*Math.sin(x*TAU/360);
  return make(a,l('One KEKB cavity','每台 KEKB 超导腔'),l('Sampling the descending side of the waveform gives a late electron less energy.','到达相位位于波形的下降段时，晚到的电子会少得到一些能量。'),l('Bend-only equilibrium','仅计弯铁的平衡点'),a.curve(f,blue)+point(a,phi*360/TAU,TPS.loss*.0005,orange),a.cursor(r*360/TAU,f(r*360/TAU))+point(a,r*360/TAU,f(r*360/TAU),teal,4+2*Math.sin(Math.PI*u)));
 }

 if(i===47||i===48){
  const a=chart([-3000,-1500,0,1500,3000,4500],[0,.25,.5,.75,1],t,l('Kicker drive','踢铁相对电流')),x=s.t;
  return make(a,l('A pulse longer than one turn','超过一圈的脉冲'),l('The first return still sees a residual field. The second return comes after the pulse ends.','第一次返回时仍有残余场，第二次返回时脉冲已经结束。'),l('5.5 μs design waveform','5.5 μs 设计波形'),a.curve(pulsePower,blue)+[0,1,2].map(j=>point(a,j*T,pulsePower(j*T),violet,3)).join(''),a.cursor(x,pulsePower(x))+point(a,x,pulsePower(x),teal,4+2*Math.sin(Math.PI*u)));
 }
 if(i===49){
  const a=chart([0,.25,.5,.75,1],[-12,-6,0,6,12],l('Compressed time','压缩时间'),off),f=x=>(track(2*C).x-track(2*C).bump)*Math.exp(-5*x)*Math.cos(TAU*6*x);
  return make(a,l('Radiation damping','辐射阻尼'),l('The envelope shrinks as the new charge settles into the stored bunch.','随着新增电荷并入原有束团，振荡包络逐渐缩小。'),l('Illustrative time scale','示意时间尺度'),a.curve(f,blue),a.cursor(u,f(u)));
 }

 if(i>=50&&i<=52){
  const a=chart([0,216,432,648,864],[0,.25,.5,.75,1],l('Bucket number','桶编号'),rel),x=Math.floor((864*s.pattern+1e-8)%864);
  const f=j=>j===0?1:i===50?0:i===51&&(j<155||j>709)?0:.63;
  return make(a,l('From one to many pulses','从单束团到多束团'),l('Compare single, hybrid and dense timing examples. The isolated pulse in the hybrid pattern has 310 ns on either side.','比较单束团、混合和密集模式的时序。混合模式的孤立脉冲两侧各有约 310 ns。'),l('Relative heights illustrative','相对高度示意'),fixed(i,()=>Array.from({length:864},(_,j)=>f(j)?vline(a,j,0,f(j),j===0?orange:teal,j===0?4:.85):'').join('')),a.cursor(x,f(x)));
 }
 if([19,21,22,30,41,42,43].includes(i)){
  const center=i<23?tpsStraights[4].s:i===30?tpsStraights[12].s:TPS.D;
  const a=chart([-6,-3,0,3,6],[0,3,6,9,12,15],l('From triplet / m','相对三联铁中心 / m'),l('Vertical beta / m','垂直 β / m')),f=x=>optics(center+x).by,x=clamp(s.loc-center,-6,6);
  return make(a,l('A waist on each side','两侧各有一个束腰'),l('The central triplet splits one long straight into two regions with low vertical beta. Points mark the illustrated ID centers.','中间的三联四极铁在长直线两侧各形成一片低垂直 β 区域。圆点表示示意插入件位置。'),l('Fitted optics, not surveyed values','线性拟合示意'),fixed('mini',()=>a.curve(f,blue)+[-3.34,3.34].map(t=>point(a,t,f(t),violet)).join('')),a.cursor(x,f(x)));
 }
 if(i===31||i===44){
  const phi=s.epuFraction*Math.PI/2,angle=t=>TAU*t,ex=t=>Math.cos(angle(t)),ey=t=>Math.cos(angle(t)+phi);
  const left={X:t=>44+321*t,Y:v=>118-74*v},right={X:v=>550+74*v,Y:left.Y};
  const axes=line([[44,118],[365,118]],grey)+line([[44,44],[44,192]],grey)+line([[476,118],[624,118]],grey)+line([[550,44],[550,192]],grey);
  const svg=axes+label(66,25,'Eₓ',blue)+label(146,25,'Eᵧ',orange)+label(190,221,l('One cycle','一个周期'))+label(547,25,'Eᵧ / E₀')+label(636,144,'Eₓ / E₀');
  const v=(4*s.f)%1;
  const phasor=path(right,161,t=>[ex(t),ey(t)],teal)+line([[550,118],[right.X(ex(v)),right.Y(ey(v))]],navy)+point(right,ex(v),ey(v),violet);
  const fields=path(left,161,t=>[t,ey(t)],orange)+point(left,v,ex(v),blue)+point(left,v,ey(v),orange);
  return make({svg},l('From linear to circular','从线偏振到圆偏振'),l('A diagonal pair of rows moves. Watch the two fields move a quarter cycle apart. Their vector tip traces the circle at right.','对角两列磁块沿纵向移动，两个分量的相位差从零增至四分之一周期。右侧的合成矢量末端随之画出圆形。'),l('Ideal equal field amplitudes','等振幅理想示意'),path(left,161,t=>[t,ex(t)],blue),fields+phasor);
 }
 if(i<53){
  const a=chart([0,43.2,86.4,129.6,172.8],[0,6,12,18,24],l('Within superperiod / m','超周期内位置 / m'),l('Beta / m','β 函数 / m')),x=s.loc%172.8;
  return make(a,l('The eight-cell superperiod','八个单元的超周期'),l('Blue and violet give horizontal and vertical beta. Three such superperiods reproduce the ring.','蓝色和紫色分别表示水平和垂直 β 函数。三个这样的超周期组成全环。'),l('Linear optics fit','线性光学拟合'),fixed('beta',()=>a.curve(x=>optics(x).bx,blue,2,820)+a.curve(x=>optics(x).by,violet,2,820)),a.cursor(x,optics(x).bx)+point(a,x,optics(x).by,violet));
 }
 if(i<=57){
  const a=chart([0,3.75,7.5,11.25,15],[-.6,-.3,0,.3,.6],l('One period / mm','周期内位置 / mm'),l('Displacement / µm','横向位移 / µm')),x=15*((clamp(s.X+TPS.L/2,0,TPS.L)/TPS.period)%1),f=x=>(oscillation((x-7.5)/1000).z-TPS.amplitude)*1e6;
  return make(a,l('A cryogenic magnetic period','低温磁阵的一个周期'),l('The unscaled displacement from the mean trajectory is about half a micrometre.','相对平均轨道的实际偏移只有约半微米。'),l('Ideal field','理想磁场'),a.curve(f,blue),a.cursor(x,f(x))+point(a,x,f(x),teal,4+2*Math.sin(Math.PI*u)));
 }
 if(i<61){
  const a=chart([1,3,5,7,9],[0,6,12,18,24,30],l('Odd harmonic','奇次谐波'),l('Energy / keV','能量 / keV')),v=n=>resonance(0,n)*.001,x=1+2*Math.floor(2.99*u);
  return make(a,l('Odd harmonics on axis','轴上的奇次谐波'),l('A planar undulator reinforces odd harmonics on axis. The fifth reaches 16 keV here.','理想平面波荡器的轴上奇次谐波相长叠加。本例第五谐波达到 16 keV。'),l('Peak positions only','仅表示谱峰位置'),[1,3,5,7,9].map(n=>vline(a,n,0,v(n),teal,6)).join(''),a.cursor(x,v(x)));
 }
 if(i<=63||i===65){
  const a=chart([-24,-12,0,12,24],[0,.25,.5,.75,1],l('Angle / µrad','观察角 / µrad'),rel),n=s.nPeriods,x=48*u-24;
  return make(a,l('Angular interference','角向干涉'),l('At fixed energy the on-axis maximum narrows as fields add over more periods.','光子能量固定时，参与叠加的磁周期越多，轴向主峰就越窄。'),l('Grey shows 133 periods','灰色为 133 周期'),a.curve(t=>coherence(133,t*1e-6),grey),a.curve(t=>coherence(n,t*1e-6),blue)+a.cursor(x,coherence(n,x*1e-6)));
 }
 const a=chart([15.94,15.97,16,16.03,16.06],[0,.25,.5,.75,1],l('Energy / keV','光子能量 / keV'),rel),x=15.94+.12*u,f=x=>coherence(133,0,x*1000);
 return make(a,l('The fifth harmonic','第五谐波'),l('The first spectral zero is about 24 eV from the peak. Energy spread and divergence broaden the actual line.','理想模型中，第一个零点离峰值约 24 eV。实际谱线还受能散与角发散影响。'),l('Finite-train interference only','仅计有限周期干涉'),a.curve(f,blue,2.38,340),a.cursor(x,f(x)));
}
