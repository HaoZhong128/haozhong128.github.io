import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {NT,ntRing as ring,ntIDs,ntRF,track,optics,bump,strength,turnEnergy} from './nt-ring-orbit.js';
import {tm020,rfNode,delayPS,currentExample,interference,wOrbit} from './nt-ring.js';
import {TAU,clamp,lerp} from './nt-time.js';
const {L,C,T,rfS:R}=NT;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function ntPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});
 const pos=l('From C04U  /  m','距 C04U  /  m'),shift=l('Radial displacement  /  mm','径向位移  /  mm');
 if(i<=4){
  const a=chart([-2.5,-1.1,0,1.1,2.5],[-12,-9,-6,-3,0],pos,shift);
  const base=fixed('bump',()=>a.curve(z=>bump(z).x,blue)+path(a,131,t=>[.5+2*t,track(.5+2*t).x],orange)+
   [-2.35,-1.1,1.1,2.35].map((x,j)=>label(a.X(x),37,'K'+(j+1))).join(''));
  const z=Math.min(loc,2.5);
  const mark=key==='current'?a.curve(x=>bump(x,1500*(1-u)).x,violet):point(a,z,s.bump,blue)+point(a,z,s.x,orange);
  return make(a,l('The injection bump','注入凸轨'),
   l('Blue shows the stored beam, orange the injected beam after the septum. K3 and K4 bend both by the same amount.','蓝色表示储存束，橙色为切割磁铁之后的新束。K3 与 K4 对两束的偏转相同。'),
   l('Positive direction outward · four equal 300 mm effective lengths','向环外为正 · 四只踢铁有效长度各 300 mm'),base,mark);
 }
 if(key==='bpm'){
  const a=chart([-6,-3,0,3,6],[-.4,-.2,0,.2,.4],shift,'(R − L) / (R + L)');
  const x=lerp(0,s.x,u);
  return make(a,l('Difference over sum','差和比读出偏移'),
   l('Move a test bunch off centre. The normalised difference changes sign when the beam crosses the centre.','把示例束团移离轴心。越过轴心时归一化差值反号。'),
   l('Linearised response · illustrative calibration','近轴线性响应 · 示例标定'),a.curve(x=>x/17.6,teal),a.cursor(x,x/17.6,orange));
 }
 if(i<=11&&key!=='skew'){
  const beta=i<=7;
  const a=chart([0,4,8,12,16,20,22],beta?[0,7,14,21,28,35]:[0,50,100,150,200],
    l('Within one 4BA  /  m','单个四弯段内里程  /  m'),beta?l('Beta functions  /  m','β 函数  /  m'):l('Dispersion  /  mm','水平色散  /  mm'));
  const xx=Math.min(s.s,L),sample=x=>optics(Math.min(L,x));
  const base=fixed(beta?'beta':'eta',()=>beta?a.curve(x=>sample(x).bx,teal,2.35,350)+a.curve(x=>sample(x).by,violet,2.35,350):a.curve(x=>1000*sample(x).eta,blue,2.35,350));
  return make(a,beta?l('Alternating focusing','交替聚焦'):l('Different roles for the two straights','两处直节的色散不同'),
   beta?l('Compare horizontal beta in teal with vertical beta in purple. The B-Q field gradient contributes vertical focusing.','青色为水平 β，紫色为竖直 β。B-Q 的场梯度也贡献竖直聚焦。'):l('The W straight retains about 52 mm of dispersion. The U straight returns to nearly zero. The 3D splitting is exaggerated.','W 短直节保留约 52 mm 的色散，U 长直节回到接近零。场景中放大了两轨迹间距。'),
   l('First-order optics from tabulated magnet gradients','用公开磁铁梯度计算一阶光学'),
   base,beta?a.cursor(xx,s.bx,teal)+point(a,xx,s.by,violet):a.cursor(xx,s.eta*1000,orange));
 }
 if(key==='skew'){
  const a=chart([-4,-2,0,2,4],[-2,-1,0,1,2],'x / σ','y / σ');
  const shape=(q,c)=>path(a,101,t=>{
   const x=1.96*Math.cos(TAU*t),y=.55*Math.sin(TAU*t);
   return [x*Math.cos(q)-y*Math.sin(q),x*Math.sin(q)+y*Math.cos(q)];
  },c);
  return make(a,l('Horizontal–vertical coupling','横向与竖向耦合'),
   l('The projected ellipse tilts when a horizontal displacement produces a vertical kick.','水平位移产生竖直偏转，屏幕上的椭圆投影随之倾斜。'),
   l('Illustrative unit ellipse · not a magnet setting','归一化椭圆示例 · 未对应实际磁铁电流'),shape(0,grey),shape(u*Math.PI/4,violet));
 }
 if(i<=14){
  const a=chart([-1500,-750,0,750,1500,2250,2500],[0,.25,.5,.75,1],l('Time since peak  /  ns','距脉冲峰顶  /  ns'),l('Normalised field','归一化场强'));
  return make(a,l('Three passages of the bump','连续三次通过注入区'),
   l('The markers show injection at the crest and the next two turns. The third encounter is after the end of the pulse.','标记对应峰顶注入及其后两圈。第三次经过注入区时，脉冲已经结束。'),
   l('3 µs matched half-sines · rise and fall across a local passage ignored','3 µs 配对半正弦 · 略去穿越局部区间时的场变化'),
   a.curve(strength,blue)+[0,T,2*T].map(t=>point(a,t,strength(t),teal)).join(''),a.cursor(s.t,s.g,orange));
 }
 if(key==='damp'){
  const a=chart([0,10,20,30,40,45],[-1,-.5,0,.5,1],l('Time  /  ms','时间  /  ms'),l('Relative amplitude','相对振幅'));
  const t=5*NT.tau*u,env=t=>Math.exp(-t/NT.tau);
  return make(a,l('Damping from bend radiation','弯铁辐射产生阻尼'),
   l('The envelope follows exp(−t/τₓ). RF replaces the radiated energy. The oscillation rate is slowed for display.','包络按 exp(−t/τₓ) 衰减，射频补回损失的能量。示意曲线压低了振荡频率。'),
   l('Jₓ = 1.389 · bend losses only','Jₓ = 1.389 · 仅计弯铁损失'),
   a.curve(env,teal)+a.curve(t=>-env(t),teal),
   path(a,195,u=>[u*t,env(u*t)*Math.cos(7*TAU*u*t/(5*NT.tau))],orange)+point(a,t,env(t),teal));
 }
 if(key==='fill'){
  const a=chart([0,100,200,300,400,500,592],[0,.25,.5,.75,1],l('RF bucket','射频桶号'),l('Charge  /  nC','电荷量  /  nC'));
  const value=.4*T/550;
  return make(a,l('A 550-bunch pattern','550 个束团的填充示例'),
   l('A uniform 400 mA distribution over 550 bunches would give approximately 0.846 nC per bunch.','把 400 mA 电流均分给 550 个束团，每个束团约含 0.846 nC。'),
   l('Bucket order illustrative · 42 empty places','排列方式示意 · 共 42 个空桶'),
   vline(a,550,0,1),path(a,Math.min(s.buckets+1,150),u=>[s.buckets*u,value],blue,5)+point(a,s.buckets,value,orange));
 }
 if(key==='topup'){
  const a=chart([0,5,10,15,20,23],[399.7,399.8,399.9,400],l('Elapsed time  /  s','经过时间  /  s'),l('Ring current  /  mA','储存电流  /  mA'));
  return make(a,l('One illustrative top-up','一次补束示例'),
   l('Charge divided by revolution period gives the current step. A 0.3 nC pulse changes the current by less than 0.1%.','补入电荷量除以回转周期得到电流台阶。0.3 nC 一发带来的变化小于 0.1%。'),
   l('20 s interval · full capture · injection stretched in time','20 s 示例间隔 · 假设完全俘获 · 展宽注入时间'),
   a.curve(x=>currentExample(x/23),blue),a.cursor(23*s.f,s.current,orange));
 }
 if(key==='ports'||key==='choose'){
  const a=chart([1,2,4,6,8,10,12,14,16],[0,1,2],l('Cell number','周期号'),l('1 = W · 2 = U','1 为 W 短直节 · 2 为 U 长直节'));
  const map=m=>[Number(m.id.slice(0,2)),m.type==='MPW'?1:2];
  const d=ntIDs[key==='ports'?Math.min(9,Math.floor(u*10)):9];
  return make(a,l('One point per operating source','每个光源对应一个端口'),
   l('C08 and C09 have two distinct source points. C04U and C16U are reserved for injection and RF.','C08 与 C09 各有两个独立光源。C04U 与 C16U 分别用于注入与射频。'),
   l('User lines only · diagnostics shown separately','只计用户线 · 诊断端口单列'),
   ntIDs.map(m=>point(a,...map(m),m.type==='MPW'?orange:blue)).join(''),
   point(a,...map(d),teal,8+2*u)+label(637,23,d.name,navy,'end'));
 }
 if(key==='long'||key==='hard'){
  const a=chart([20,30,40,50,60,70,80],[0,.5,1,1.5,2,2.5],l('Magnet period  /  mm','磁周期  /  mm'),l('Fundamental  /  keV','基波能量  /  keV'));
  const energy=x=>.853*56/x,x=key==='long'?lerp(75,56,u):lerp(56,22,u);
  return make(a,l('Photon energy and period','磁周期与光子能量'),
   l('At fixed electron energy and K the fundamental energy is inversely proportional to magnetic period.','电子能量与 K 固定时，轴上基波能量与磁周期成反比。'),
   l('K = 1.254 for comparison only · no beamline settings','统一取 K = 1.254 作比较 · 非束线实际参数'),
   a.curve(energy,blue),a.cursor(x,energy(x),orange));
 }
 if(key==='wiggler'||key==='white'){
  const a=chart([0,1,2,3,4,5],[-1,-.5,0,.5,1],l('Magnetic periods','磁周期数'),l('Relative displacement','相对横移'));
  const fn=x=>wOrbit((x-2.5)*.12).z/.011,x=clamp(s.mpw.x/.12+2.5,0,5);
  return make(a,l('Five periods at BL08W','BL08W 的五个磁周期'),
   l('The emission direction follows the electron tangent as its curvature changes sign.','电子曲率交替改变符号，光线沿瞬时切线射出。'),
   l('Normalised sweep · no measured angular distribution','归一化摆动 · 未采用实测角分布'),a.curve(fn,blue),a.cursor(x,fn(x),orange));
 }
 if(key==='phase'){
  const a=chart([0,90,180,270,360],[-1,-.5,0,.5,1],l('PS2 phase / °','PS2 相位 / °'),l('Stokes component','斯托克斯分量'));
  const x=s.ps.phi*360/TAU;
  return make(a,l('From linear to circular','从线偏振到圆偏振'),
   l('The teal ±45° component varies as cos φ₂ and the violet circular component as sin φ₂. PS1 and PS3 keep like-polarised sections in phase.','青色的 ±45° 分量按 cos φ₂ 变化，紫色的圆偏振分量按 sin φ₂ 变化。PS1 和 PS3 保持同偏振的磁段同相。'),
   l('835 eV · ideal V–H–V–H setting','835 eV · 理想竖直与水平交替设置'),
   a.curve(v=>Math.cos(v*TAU/360),teal)+a.curve(v=>Math.sin(v*TAU/360),violet),a.cursor(x,s.ps.S2,teal)+point(a,x,s.ps.S3,violet));
 }
 if(key==='segment'){
  const a=chart([0,90,180,270,360],[0,.25,.5,.75,1],l('Relative phase  /  °','相对相位  /  °'),l('Relative intensity','相对强度'));
  const fn=x=>Math.cos(x*TAU/720)**2,x=360*(1-u);
  return make(a,l('Two equal, parallel wave trains','两列等幅同偏振的波'),
   l('In a single polarisation channel aligned waves add. A half-cycle delay can cancel equal amplitudes.','在同一偏振通道内，同相波相加，相差半个周期的等幅波可以相消。'),
   l('Two of four sections · ideal coherent sum','选取四段中的两段 · 理想相干叠加'),a.curve(fn,teal),a.cursor(x,fn(x),orange));
 }
 if(key==='pair'||key==='apple'||key==='polar'||key==='horizontal'){
  const a=chart([-4,-2,0,2,4],[-1,-.5,0,.5,1],'Eₓ / E₀','Eᵧ / E₀');
  const z=key==='pair'?(u<.5?1:-1):s.shift,fn=t=>[Math.cos(TAU*t),z*Math.sin(TAU*t)];
  const p=fn((key==='pair'?2:1)*u);
  return make(a,l('Electric-field tip','电场矢量端点'),
   l('A straight trace corresponds to linear polarisation. With equal orthogonal components in quadrature the field rotates on a circle.','直线表示线偏振。两正交分量等幅且相差四分之一周期时，端点沿圆周旋转。'),
   l('Ideal polarisation illustration · component ratio illustrative','偏振示意 · 分量比为演示设置'),
   '',path(a,111,fn,violet)+line([[a.X(0),a.Y(0)],[a.X(p[0]),a.Y(p[1])]],orange)+point(a,...p,orange));
 }
 if(key==='loss'||key==='station'||key==='voltage'||key==='gain'){
  const loss=key==='loss',gain=key==='gain',a=chart(loss?[-6,-5.5,-5,-4.5,-4]:gain?[-2,-1.9,-1.8,-1.7,-1.5]:[-2.5,-2,-1,0,1,1.5],
   loss?[440,450,460,470]:gain?[0,50,100,150,200]:[0,160,320,480,640],
   l('From C16U  /  m','距 C16U  /  m'),loss?l('Loss from C04U  /  keV','自 C04U 起损失  /  keV'):l('RF energy gain  /  keV','射频增益  /  keV'));
  const fn=x=>turnEnergy(R+x)[loss?'loss':'gain'],x=clamp(loc-R,loss?-6:gain?-2:-2.5,loss?-4:gain?-1.5:1.5);
  return make(a,loss?l('Loss in the last bend before RF','射频区前最后一块弯铁的损失'):l('Four energy increments','四个能量台阶'),
   loss?l('Each 5.625° bend removes about 9.70 keV in the ideal lattice.','按理想格点计算，每块 5.625° 弯铁带走约 9.70 keV。'):l('Synchronous gain is shared between the four TM020 cavities. The full turn total is 621 keV in this model.','四座 TM020 腔分担同步增益。示例一圈共补回 621 keV。'),
   l('Bend radiation only · equal cavity voltages','只计弯铁损失 · 各腔电压相等'),fixed(key,()=>a.curve(fn,blue,2.3,280)),a.cursor(x,fn(x),orange));
 }
 if(key==='split'){
  const a=chart([0,1,2],[0,.25,.5,.75,1],l('Divider stage','分配级数'),l('Power per branch','每支路相对功率'));
  const fn=x=>2**(-Math.floor(clamp(x,0,2)));
  return make(a,l('A two-stage power split','两级功率分配'),
   l('One source drives two branches, each of which divides again. An ideal output branch receives a quarter of the input power.','一路输入分成两路，每路再一分为二。理想情况下每个末端分得输入功率的四分之一。'),
   l('Lossless hybrid junctions · matched loads','理想无损混合接头 · 负载匹配'),a.curve(fn,teal),a.cursor(2*u,fn(2*u),orange));
 }
 if(key==='mode'||key==='slots'){
  const a=chart([0,.2,.4,.6,.8,1],[-.6,-.3,0,.3,.6,.9,1.2],'r / R',l('Normalised mode fields','归一化模式场'));
  const x=key==='mode'?u:rfNode;
  return make(a,l('The radial structure of TM020','TM020 的径向场分布'),
   l('Teal is the longitudinal electric amplitude. Purple is the azimuthal magnetic amplitude. The inner magnetic node is near 0.694 R.','青色为纵向电场幅值，紫色为环向磁场幅值。内侧磁场节点约在 0.694 R。'),
   l('Ideal cylindrical cavity · signed J₀ and J₁ profiles','理想圆柱腔 · 保留符号的 J₀ 与 J₁ 分布'),
   fixed('tm',()=>a.curve(x=>tm020(x).E,teal)+a.curve(x=>tm020(x).B,violet)+vline(a,rfNode,-.6,1,grey)),
   point(a,x,tm020(x).E,teal)+point(a,x,tm020(x).B,violet,key==='slots'?5+3*u:5));
 }
 if(key==='rfphase'){
  const a=chart([0,.3,.6,.9,1.2,1.5],[-1,-.5,0,.5,1],l('RF cycles after cavity 1','经过一号腔后的射频周期数'),'V / V₀');
  const fn=x=>Math.sin(NT.phi+TAU*x),x=1.5*u;
  return make(a,l('A phase reversal after 1.5 cycles','一个半周期后的反相'),
   l('The reference field is blue. The second cavity reverses phase so its effective voltage at arrival equals the first.','蓝线是参考场。第二座腔反转相位，使电子到达时感受到与第一座腔相同的有效电压。'),
   l('0.884 m spacing · ideal 180° shift','间距 0.884 m · 理想相移 180°'),a.curve(fn,blue)+a.curve(x=>-fn(x),teal),
   point(a,x,fn(x),blue)+point(a,x,-fn(x),teal));
 }
 if(key==='hom'){
  const a=chart([0,2,4,6,8,10,12],[-1,-.5,0,.5,1],l('Bunch index','束团序号'),l('Normalised mode voltage','归一化模式电压'));
  const fn=j=>Math.sin(TAU*j*NT.hom/NT.rf+.47),j=Math.floor(12*u);
  return make(a,l('Different phases of the same mode','同一模式的不同相位'),
   l('The main RF is synchronous. Successive bunches sample a different component of a parasitic mode near 1.9 GHz.','主射频与束团同步。连续束团在约 1.9 GHz 的寄生模式上采样到不同电压。'),
   l('One mode · illustrative phase and amplitude','单一寄生模式 · 相位与幅值示意'),
   a.curve(fn,grey,1.55,477)+Array.from({length:13},(_,n)=>vline(a,n,0,fn(n),blue,4)).join(''),point(a,j,fn(j),orange));
 }
 if(key==='delay'){
  const a=chart([0,.25,.5,.75,1],[-.6,-.3,0,.3,.6],l('Fraction of a turn','已通过的圈数'),l('Accumulated delay  /  ps','累计到达时差  /  ps'));
  const dt=x=>1e3*x*T*4.3e-4*.001;
  return make(a,l('Path length and energy','路径长度与能量'),
   l('For +0.1% momentum error the extra path corresponds to about 0.5 ps per turn. Lower momentum gives the opposite sign.','动量偏高 0.1% 时，额外路程对应每圈约 0.5 ps 的延迟。动量偏低时偏移反号。'),
   l('First-order average · αc = 4.3 × 10⁻⁴','一阶周平均 · αc = 4.3 × 10⁻⁴'),
   a.curve(dt,violet)+a.curve(x=>-dt(x),teal),point(a,s.q,dt(s.q),violet)+point(a,s.q,-dt(s.q),teal));
 }
 if(i>=35&&i<=38){
  const full=key==='stabilise',a=chart(full?[0,110,220,330,440,550]:[0,5,10,15,20],[-9,-6,-3,0,3,6,9],l('Bunch index','束团序号'),l('Timing error  /  ps','到达时差  /  ps'));
  const n=Math.min(19,Math.floor(20*u));
  const marks=full?Array.from({length:550},(_,j)=>point(a,j,delayPS(j,u),teal,1.72)).join(''):
   point(a,n,delayPS(n),orange)+(key==='correct'?point(a,n,-delayPS(n),teal):'');
  return make(a,full?l('One timing sample per bunch','每个束团一个时间采样'):l('Identify the disturbed bunch','找到偏离时钟的束团'),
   full?l('The synthetic spread shrinks to the reported 0.5 ps RMS scale. The longitudinal size of each bunch is a separate quantity.','合成时间分布逐步收缩到已报道的 0.5 ps RMS 量级。单束团自身的纵向尺寸另行定义。'):l('Orange marks a timing sample. In the correction step, teal shows the compensating sign. The actual controller uses a history of samples.','橙色为时间采样。在校正阶段，青色表示补偿方向。实际控制器使用历次采样记录。'),
   l('Illustrative waveform · 2025 400 mA study','合成波形 · 2025 年 400 mA 研究'),
   full?vline(a,0,-.5,.5):Array.from({length:20},(_,j)=>vline(a,j,0,delayPS(j),violet,4)).join(''),marks);
 }
 if(key==='camera'){
  const a=chart([0,1,2,3,4,5,6],[-1,-.5,0,.5,1],l('Along the diagnostic ray  /  m','沿诊断光路  /  m'),l('Relative position','归一化位置'));
  const x=s.advance,fn=x=>1-x/3.72;
  return make(a,l('Geometric inversion at the pinhole','针孔使图像倒转'),
   l('A ray from the upper source edge reaches the lower part of the screen. All accepted rays cross in the small aperture.','来自上边缘的光线到达屏幕下方。通过的光线在针孔处相交。'),
   l('Schematic distances · diagnostic line only','距离示意 · 独立诊断线'),a.curve(fn,blue)+a.curve(x=>-fn(x),teal)+vline(a,3.72,-1,1,grey),
   point(a,x,fn(x),orange)+point(a,x,-fn(x),orange));
 }
 if(key==='profile'||key==='source'){
  const xpc=key==='profile',w=xpc?83.9:121,h=xpc?9.1:5.8;
  const a=chart([-300,-200,-100,0,100,200,300],[-75,-50,-25,0,25,50,75],'x  /  µm','y  /  µm');
  const ellipse=r=>path(a,119,t=>[r*w*Math.sin(TAU*t),r*h*Math.cos(TAU*t)],r===1?teal:grey);
  const count=1+Math.floor(146*u);
  const m=Array.from({length:count},(_,j)=>{const p=j*2.399963,k=Math.sqrt(-2*Math.log(.057+.943*((j*107)%149)/149));return point(a,w*k*Math.cos(p),h*k*Math.sin(p),blue,1.84);}).join('');
  return make(a,xpc?l('Pinhole image in source coordinates','换算回光源平面的针孔像'):l('Long-straight beam footprint','长直节束斑'),
   xpc?l('An ellipse with 83.9 × 9.1 µm RMS illustrates the commissioning profile at 16W.','这里按调试记录的 83.9 × 9.1 µm RMS 宽度合成 16W 的束斑。'):l('The design widths are 121 × 5.8 µm. The two axes are drawn at nearly the same physical scale.','设计宽度为 121 × 5.8 µm。两个方向采用近似相同的空间比例。'),
   l('Synthetic distribution · one and two RMS contours','合成分布 · 一倍和两倍 RMS 轮廓'),ellipse(1)+ellipse(2),m);
 }
 if(key==='bend'){
  const a=chart([0,28,56,84,112,140,168],[-2,-1,0,1,2],l('From first full period  /  mm','距磁阵入口  /  mm'),l('Displacement  /  µm','横向位移  /  µm'));
  const fn=x=>NT.amplitude*1e6*Math.cos(TAU*x/56),x=s.periods*56;
  return make(a,l('Resolve one 56 mm period','分辨 56 mm 周期'),
   l('The curve shows the ideal periodic orbit before entrance and exit corrections. Three full cycles fit into 168 mm.','曲线示意忽略端部修正时的理想周期轨迹。168 mm 内有三个完整周期。'),
   l('K = 1.254 · transverse scale in µm','K = 1.254 · 纵轴单位 µm'),a.curve(fn,blue,2.4,218),a.cursor(x,fn(x),orange));
 }
 if(key==='slip'){
  const a=chart([0,2,4,6,8],[0,3,6,9,12],l('Number of periods','经过周期数'),l('Axial lead  /  nm','轴向滑移  /  nm'));
  return make(a,l('A wavelength of slip','每周期滑移一个波长'),
   l('At the on-axis fundamental the photon gains one wavelength over each magnetic period.','在轴上基频条件下，光每个磁周期领先一个波长。'),
   l('Ideal 853 eV setting · λ = 1.454 nm','理想 853 eV 设置 · λ = 1.454 nm'),a.curve(x=>NT.lambda*x*1e9,teal),a.cursor(s.periods,s.lead*1e9,orange));
 }
 if(key==='stack'){
  const a=chart([-40,-20,0,20,40],[0,.25,.5,.75,1],l('Offset from 853 eV  /  eV','相对 853 eV 的偏差  /  eV'),l('Relative intensity','相对强度'));
  const n=Math.floor(s.periods+1e-8);
  return make(a,l('On-axis spectral peak','轴向谱峰'),
   l('Amber is resonant. Red is 853/71 eV higher and cancels at 71 periods. Both use the same electron.','同一电子的金色共振分量按周期同相叠加。红色分量高出 853/71 eV，恰在 71 周期时抵消。'),
   l('Ideal single-electron fundamental · fixed axes','理想单电子基波 · 固定坐标轴'),
   a.curve(x=>interference(71,x/853),grey,2.34,360),a.curve(x=>interference(n,x/853),blue,2.34,360)+point(a,0,interference(n,0),orange)+point(a,853/71,interference(n,1/71),hot));
 }
 const a=chart([1.9,2.5,3,3.5,4,4.5,5],[0,10,20,30],l('From C02U  /  m','距 C02U 中心  /  m'),l('Separation  /  mm','与光线的间距  /  mm'));
 const fn=x=>{const h=5.625*Math.PI/(180*1.13);return x<=4.265?0:(1-Math.cos(h*(x-4.265)))/h*1e3;};
 return make(a,l('The light leaves on a tangent','光沿切线离开'),
  l('The paths share the straight at the handoff. The curve previews the separation after the B-Q bend begins at 4.265 m.','交接处两条轨迹仍重合。曲线预示 4.265 m 处进入 B-Q 弯铁后，电子与光逐渐分开。'),
  l('Reference trajectory and central ray','参考电子轨道与中心光线'),a.curve(fn,blue)+a.curve(()=>0,orange),a.cursor(s.sourceX,0,teal));
}
