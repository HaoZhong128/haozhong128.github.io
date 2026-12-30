import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SIAM,siamRing as ring,siamIDs,track,optics,bump,pulsePower,budget,idOrbit,idField,critical,spectrum,angular} from './siam-ring-orbit.js';
import {lineShape,returnSignal} from './siam-ring.js';
import {TAU,clamp,lerp} from './siam-time.js';
const {C,T,cell,rho,R,Ec,source}=SIAM;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function siamPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const z=l('Ring station / m','环里程 / m'),amp=l('Relative amplitude','相对振幅'),t=l('Time / ns','时间 / ns'),e=l('Photon energy / keV','光子能量 / keV');
 if(i<=1||i===3||i===9){
  const a=chart([-12,-6,0,6,12],[-20,0,20,40],z,l('Inward offset / mm','向内位移 / mm'));
  const base=fixed('bump',()=>a.curve(x=>track(x).bump,blue,2.8,284)+path(a,147,q=>[q*12,track(12*q).x],orange)
    +[[-11.4,'K1'],[.438,'K2'],[11.4,'K3']].map(([x,k])=>vline(a,x,-20,39,grey)+label(a.X(x),37,k)).join(''));
  return make(a,l('A distributed injection bump','跨越弯铁的注入凸轨'),l('Blue tracks stored charge. Orange tracks the injected bunch.','蓝色跟随储存束，橙色跟随新束。'),
   l('Illustrative response to three kickers. Positive points towards the centre.','三只脉冲磁铁的示意响应。正数表示朝向环心。'),base,a.cursor(loc,s.bumped,blue)+point(a,loc,s.x,orange));
 }
 if(i===13){
  const a=chart([1,1.5,2,2.5,3],[-15,-10,-5,0,5,10,15],l('Return number','回到注入点的圈次'),l('Inward offset / mm','向内位移 / mm'));
  const base=a.curve(q=>returnSignal(q).bumped,blue)+a.curve(q=>returnSignal(q).x,orange)+
   [1,2,3].map(q=>point(a,q,returnSignal(q).x,orange,3.8)).join('');
  return make(a,l('Across the moving orbit','越过凸轨'),l('At the second return the new bunch lies 14 mm outward from the stored bunch.','第二次回到注入点时，新束在储存束外侧 14 mm。'),l('Samples joined at Qₓ = 4.75. Angle enlarged 140×.','按 Qₓ = 4.75 连接逐圈样本。夹角示意放大 140 倍。'),base,a.cursor(s.turns,s.bumped,blue)+point(a,s.turns,s.x,orange));
 }
 if(i===2||i===12){
  const a=chart([-600,-300,0,300,600],[0,25,50,75,100],t,l('Drive / %','驱动 / %')),ns=i===2?1200*u-600:clamp(s.t,-600,600);
  return make(a,l('Pulse and return times','脉冲与回旋时刻'),l('Dots mark passages separated by one revolution period.','各个圆点的时间间隔为一个回旋周期。'),
   l('1.2 µs trigger. Illustrative current profile centred on injection.','触发宽度 1.2 µs，示意电流波形以注入时刻为中心。'),a.curve(q=>100*pulsePower(q),blue)+[-2,-1,0,1,2].map(j=>point(a,j*T,100*pulsePower(j*T),blue)).join(''),a.cursor(ns,100*pulsePower(ns),orange));
 }
 if(i===14){
  const a=chart([0,1,2,3,4,5],[-1,-.5,0,.5,1],'t / τₓ',amp),fn=x=>Math.exp(-x)*Math.sin(TAU*x);
  return make(a,l('Centroid damping','束心振幅衰减'),l('The two envelopes decay exponentially.','两条包络线呈指数衰减。'),l('Oscillation cycles compressed. Time in damping constants.','压缩振荡圈数，时间以阻尼常数为单位。'),a.curve(x=>Math.exp(-x),grey)+a.curve(x=>-Math.exp(-x),grey)+a.curve(fn,blue),a.cursor(5*u,s.x/14,orange));
 }
 if(i===5||i===11||i===37||i===38){
  const a=chart([-14,-7,0,7,14],[0,6,12,18,24,30],l('Horizontal / m','水平 / m'),l('Plan depth / m','俯视纵深 / m'));
  const base=fixed('ring',()=>path(a,377,f=>{const p=ring.at(C*f);return [p[0],24.0814-p[2]];}));
  const p=ring.at(i===37?2*C*u:loc);
  return make(a,l('Eight sector bends','八块扇形弯铁'),l('Clockwise motion from the upper straight.','从图上方的直段开始顺时针运行。'),l('Horizontal scale expanded for readability.','横向坐标展宽显示。'),base,point(a,p[0],24.0814-p[2],orange,6));
 }
 if(i===7){
  const a=chart([-24,-12,0,12,24],[-10,-8,-6,-4,-2,0],l('Offset / mm','位移 / mm'),l('Kick / mrad','偏转 / mrad')),kick=x=>-.016*x*x,x=13+9*Math.sin(TAU*u);
  return make(a,l('A quadratic kick','平方关系'),l('Opposite offsets give the same horizontal kick.','相反的水平位移对应同向偏转。'),l('Thin sextupole illustration in the midplane.','水平中面上的薄六极铁示意。'),a.curve(kick,blue),point(a,x,kick(x),teal)+point(a,-x,kick(x),violet));
 }
 if(i<=10){
  const a=chart([0,5,10,15,20.325],[0,5,10,15,20],z,'βₓ · βᵧ · 10ηₓ / m');
  return make(a,l('Inside one achromat','一个消色散单元'),l('Blue and purple show βₓ and βᵧ. Orange shows ten times the dispersion.','蓝色与紫色表示水平和垂直 β，橙色表示放大十倍的色散。'),l('Illustrative interpolation of the published achromat optics.','按已发表的消色散光学曲线示意插值。'),fixed('optics',()=>a.curve(q=>optics(q).bx,blue)+a.curve(q=>optics(q).by,violet)+a.curve(q=>10*optics(q).eta,orange)),a.cursor(loc,s.bx,blue)+point(a,loc,s.by,violet)+point(a,loc,s.eta*10,orange));
 }
 if(i<=16){
  const a=chart([0,8,16,24,32],[0,.5,1,1.5],l('RF bucket','射频桶'),l('Bunch charge / nC','束团电荷 / nC')),q=.15*T/32;
  return make(a,l('One revolution, 32 slots','每圈 32 个位置'),l('An example with equal charge in each RF bucket.','示例中每个桶携带相同电荷。'),l('150 mA circulating current, 118 MHz RF.','环流 150 mA，射频 118 MHz。'),Array.from({length:32},(_,j)=>vline(a,j+.5,0,q,blue,5)).join(''),point(a,.5+Math.floor(31.999*u),q,orange));
 }
 if(i===22||i===23){
  const a=chart([-6,-3,0,3,6],[0,.25,.5,.75,1],'ΔE / E₁ (%)',l('Interference factor','干涉因子')),x=(i===22?-6:0)+u*6;
  return make(a,l('Finite train of waves','有限长度波列'),l('The first zero lies about 1/41 from the central frequency.','第一处零点与中心频率的相对间隔约为 1/41。'),l('Ideal on-axis interference, 41 identical periods.','理想轴上干涉，41 个相同周期。'),a.curve(x=>lineShape(x/100),teal,2.56,227),a.cursor(x,lineShape(x/100),orange));
 }
 if(i===35){
  const a=chart([0,4,8,12,16],[0,.25,.5,.75,1],e,l('Normalized shape','归一化谱形')),ec=critical(6.5);
  return make(a,l('A higher critical energy','临界能量上移'),l('Blue shows a 1.44 T bend. Gold shows the 6.5 T main pole.','蓝色为 1.44 T 弯铁，金色为 6.5 T 主极。'),l('Spectral shapes share a scale. Absolute flux is omitted.','统一尺度比较谱形，未计算绝对通量。'),fixed('shift',()=>a.curve(x=>spectrum(x/Ec),blue)+a.curve(x=>spectrum(x/ec),orange)),a.cursor(ec*u,spectrum(u),hot));
 }
 if(i<=26||i===34||i===36){
  const k=i<20?0:i<24?1:i<27?2:3,m=siamIDs[k],a=chart([0,.25,.5,.75,1],[-1,-.5,0,.5,1],l('Fraction through magnet','磁铁内相对位置'),amp),f=x=>m.a+x*m.l,n=[.00174,.0000251,.000263,.0153][k];
  const p=[17,20,24,34].includes(i)?u:clamp((loc-m.a)/m.l);
  return make(a,m.name+l(' field and orbit',' 磁场与轨迹'),l('Purple tracks the signed field. Green follows the transverse displacement.','紫色表示带符号磁场，绿色跟随横向位移。'),l('Independent normalizations. Field envelopes are schematic.','两条线独立归一化，采用示意场型。'),fixed('id'+k,()=>a.curve(x=>idField(m,f(x))/m.field,violet,1.95,681)+a.curve(x=>idOrbit(m,f(x)).z/n,teal,1.93,681)),a.cursor(p,idField(m,f(p))/m.field,violet)+point(a,p,idOrbit(m,f(p)).z/n,teal));
 }

 if(i===27||i===33){
  const a=chart([0,20,40,60,81.3],[0,25,50,75,100],z,l('Energy per electron / keV','每个电子的能量 / keV')),v=i===27?loc:C*u;
  return make(a,l('Loss and recovery','损失与补偿'),l('Orange accumulates radiation loss. Blue marks the RF gain.','橙色累加辐射损失，蓝色表示射频补能。'),l('65.94 keV bare ring plus illustrative device integrals.','裸环每圈 65.94 keV，再叠加插入件示意积分。'),fixed('loss',()=>a.curve(q=>budget(q).loss,orange,2.6,501)+a.curve(q=>budget(q).gain,blue,2.4,501)),a.cursor(v,budget(v).loss,orange)+point(a,v,budget(v).gain,blue));
 }
 if(i===32){
  const a=chart([0,200,400,600,800],[0,50,100,150],l('Frequency / MHz','频率 / MHz'),'R / Q (Ω)'),lines=[[117.88,136.19],[457.34,0],[534.78,7.02],[695.16,0],[722.37,6.41]];
  return make(a,l('Cavity eigenmodes','腔体本征模式'),l('Computed modes with different longitudinal coupling.','各计算模式与束流的纵向耦合不同。'),l('Selected simulated modes, IPAC 2024.','选取 2024 年 IPAC 报道的部分模拟模式。'),lines.map(([x,r])=>vline(a,x,0,r,blue,6)).join(''),point(a,534.78,7.02,orange,5+u*3));
 }
 if(i<=31){
  const a=chart([0,45,90,135,180],[0,50,100,150,200],l('Arrival phase / °','到达相位 / °'),l('RF gain / keV','射频增益 / keV')),fn=x=>200*Math.sin(x*Math.PI/180),x=i===31?s.phase*180/Math.PI:180*u;
  return make(a,l('Energy seen by one electron','单个电子获得的能量'),l('The horizontal line is the model turn loss.','水平线为模型中的每圈辐射损失。'),l('Peak voltage fixed at 200 kV. The reference point is on the falling slope.','峰值固定为 200 kV，参考点位于下降沿。'),a.curve(fn,blue)+a.curve(()=>SIAM.load,orange)+point(a,SIAM.phi*180/Math.PI,SIAM.load,orange),a.cursor(x,fn(x),teal));
 }
 if(i<=41||i>=48){
  const a=chart([0,.25,.5,.75,1],[0,50,100,150,200],l('Along tangent / m','沿切线距离 / m'),l('Inward displacement / mm','向内位移 / mm')),sep=x=>1e3*(rho-Math.sqrt(rho*rho-x*x)),x=i<48?u:s.X;
  return make(a,l('Electron and photon paths','电子与光子的路径'),l('At the same axial coordinate the electron lies inside the photon ray.','在相同轴向坐标处，电子在光线的内侧。'),l('Circular arc compared with the straight tangent.','对照圆弧与直切线。'),a.curve(sep,blue)+a.curve(()=>0,orange),a.cursor(x,sep(x),blue)+point(a,x,0,orange));
 }
 if(i===42){
  const a=chart([-2,-1,0,1,2],[0,.5,1,1.5,2],'γψ',l('Angular intensity / rel.','相对角强度'));
  return make(a,l('Vertical cone at the critical energy','临界能量下的竖直张角'),l('Blue and purple are the in-plane and vertical components.','蓝色与紫色分别表示平面内和竖直分量。'),l('Single-electron angular profile, elevation ψ in radians.','单电子角分布，仰角 ψ 以弧度计。'),fixed('cone',()=>a.curve(x=>angular(1,x).sigma,blue)+a.curve(x=>angular(1,x).pi,violet)),a.cursor(s.angle,s.sigma,blue)+point(a,s.angle,s.pi,violet));
 }
 if(i<=44){
  const a=chart([-3,-1.5,0,1.5,3],[-.75,-.5,0,.5,.75],'Eσ','Eπ'),h=s.h/Math.hypot(s.h,s.p),p=s.p/Math.hypot(s.h,s.p),xy=t=>[h*Math.cos(-t*TAU),p*Math.sin(-t*TAU)],q=xy(u);
  return make(a,l('Two components in quadrature','相差四分之一周期的电场分量'),l('Reversing elevation reverses the signed vertical component.','仰角反号，垂直分量随之反号。'),l('Amplitudes normalized to the total field.','电场振幅按总场归一化。'),'',path(a,149,xy,blue)+line([[a.X(0),a.Y(0)],[a.X(q[0]),a.Y(q[1])]],orange)+point(a,...q,orange));
 }
 const a=chart([0,2,4,6,8],[0,.25,.5,.75,1],e,'F(E / Ec)');
 return make(a,l('Bending-magnet spectrum','弯铁辐射谱'),l('The titanium K edge lies well into the continuous tail.','钛 K 边位于连续谱的高能尾部。'),l('Ideal angle-integrated spectral power. Common units are omitted.','理想角积分谱功率，省略公共比例系数。'),fixed('spec',()=>a.curve(x=>spectrum(x/Ec),blue,2.68,333)+vline(a,Ec,0,1,teal)+vline(a,4.966,0,1,violet)+label(a.X(Ec),36,'Ec')+label(a.X(4.966),36,'Ti K')),a.cursor(s.energy,s.intensity,orange));
}
