import {chart,label,line,dot,blue,violet,teal,orange,navy,hot,grey} from './facility-chart.js';
import {R1,R3,linac,gun,energyAt,ringFor,bc1,rf,transferOptics} from './maxiv-orbit.js';
import {train,select,chop,filterAt,achromat} from './maxiv-injector.js';
import {clamp,ease,lerp,rad,TAU} from './maxiv-time.js';
const plot=(a,title,description,note,marks,base='')=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});
const segment=(a,x,y,v,w,c=grey,r=1.7,dash)=>line([[a.X(x),a.Y(y)],[a.X(v),a.Y(w)]],c,r,dash);
const mark=(a,x,y,c=teal,r=5)=>dot(a.X(x),a.Y(y),c,r);
const along=l=>l('Model path from cathode  /  m','模型内距阴极的路程  /  m');
const example=l=>l('Illustrative envelope · fixed axes','包络示意 · 固定坐标轴');
const numbers=l=>l('Example allocation of energy gain · fitted drift lengths','逐管增能取示例值 · 漂移长度拟合');
function source(s,l){
 const {key,s:u,f}=s;
 if(key==='heat'){
  const a=chart([0,.2,.4,.6,.8,1],[0,25,50,75,100],l('Emission sequence','发射进度'),l('Released charge  /  %','累计发射电荷  /  %'));
  const q=x=>100*ease(x,0,.76);
  return plot(a,l('Charge leaves the cathode','电荷离开阴极'),l('The marker follows the released fraction of this example pulse.','圆点跟踪本次脉冲已经释放的电荷比例。'),l('Schematic turn-on · normalized charge','开启过程示意 · 电荷已归一化'),a.cursor(f,q(f)),a.curve(q,orange));
 }
 if(key==='capture'){
  const a=chart([0,20,40,60,80,100],[0,.5,1,1.5,2,2.5],l('From cathode  /  mm','距阴极  /  mm'),l('Kinetic energy  /  MeV','动能  /  MeV'));
  return plot(a,l('Energy at the gun exit','出枪能量'),l('The dot follows the packet through a half cell and a full cell.','圆点随微束团依次经过半腔和整腔。'),l('2.3 MeV example · gain interpolated','2.3 MeV 示例 · 腔内增能采用插值'),a.cursor(u*1e3,s.energy),a.curve(x=>energyAt(.001*x),blue));
 }
 if(key==='solenoid'){
  const a=chart([.08,.16,.24,.32,.4],[-15,-7.5,0,7.5,15],along(l),l('Transverse displacement  /  mm','横向位移  /  mm'));
  const r=x=>12.3-8.8*clamp((x-.095)/.325);
  const v=x=>r(x)*Math.sin(TAU*((x-.095)*1.25/.325+s.t));
  return plot(a,l('A narrowing family of helices','逐渐收束的螺旋轨迹'),l('The two outlines trace the envelope. The blue curve is one projected trajectory.','两条边界表示包络，蓝线是一条轨迹的横向投影。'),example(l),a.curve(v,blue)+a.cursor(u,v(u)),a.curve(r,teal)+a.curve(x=>-r(x),teal));
 }
 if(key==='gate'||key==='train'){
  const time=key==='gate',step=time?train.bucket:train.spacing;
  const a=chart(time?[-10,10,30,50,70,90,110]:[-30,-24,-18,-12,-6,0],[0,.5,1],time?l('Arrival time  /  ns','到达时间  /  ns'):l('Distance behind lead group  /  m','相对头部束组的位置  /  m'),l('Grouped pulses','束组示意'));
  let marks='',base='';
  for(let i=0;i<10;i++){
   const x=(time?1:-1)*i*step;
   const seg=c=>segment(a,x,0,x,1,c,5)+mark(a,x,1,c);
   base+=seg(grey);
   if(time?s.gate>=i:s.t*9>=i)marks+=seg(teal);
  }
  if(time)marks+=segment(a,Math.max(-10,s.gate*step),0,Math.max(-10,s.gate*step),1,hot,1.7,'5 3');
  else marks+=mark(a,-s.t*9*step,.51,blue,5.4);
  return plot(a,time?l('Limit the train to ten groups','选通十个束组'):l('A train extends for about 27 metres','束列首尾相隔约 27 米'),
   time?l('The vertical line sweeps across the ten arrival slots that fit inside the gate.','竖线依次扫过窗口内的十个到达时隙。'):l('Nine gaps separate the centres of ten groups. At nearly light speed the pitch is about 3 m.','十个束组的中心之间有九个间隔，在接近光速时组间距约为 3 米。'),
   l('Published timing example · heights normalized','已发表的时序示例 · 高度已归一化'),marks,base);
 }
 if(key==='aperture'||key==='harmonics'){
  const a=chart([-5,-3,-1,1,3,5],[-2,0,3,6,9,12],l('Time from centre  /  ns','相对中心时刻  /  ns'),l('Vertical displacement  /  mm','孔阑处竖直偏移  /  mm'));
  const base=a.curve(x=>chop(x/train.period),violet,1.8)+[-1,1].map(v=>segment(a,-5,v,5,v,teal,1.7,'5 4')).join('');
  let pts='';
  for(let j=-14;j<=14;j++)pts+=mark(a,j*train.period,chop(j),select(j)?teal:hot,3.9);
  const x=clamp(s.elapsed,-5,5);
  return plot(a,l('Three harmonic signals, one window','三种谐波选出一个窗口'),
   l('Each dot is an S-band packet. Three green dots lie between the edges at −1 and +1 mm.','一个点代表一个微束团。三颗绿点落在 −1 和 +1 毫米之间的开口内。'),
   l('Approximate 1st, 3rd and 7th harmonic sum · 2 mm gap','一、三、七次谐波近似叠加 · 开口 2 mm'),pts+a.cursor(x,chop(x/train.period),orange),base);
 }
 const a=chart([1.1,1.4,1.7,2,2.3,2.6],[-20,-15,-10,-5,0,5],along(l),l('Offset in bend plane  /  mm','弯转平面内偏移  /  mm'));
 const x=clamp(u,1.1,2.6),b=Math.min(x,gun.slit),y=v=>filterAt(v,-.1)*1000;
 const p=Array.from({length:98},(_,i)=>{const u=lerp(1.1,gun.slit,i/97);return [a.X(u),a.Y(y(u))];});
 return plot(a,l('Separate a low-momentum tail','分离低动量尾部'),l('The blue beam passes through the slit. The red trajectory ends at the lower jaw in this projection.','蓝色中心束通过窄缝，在此投影中红色偏离轨迹被下侧挡板截住。'),
  l('Illustrative 10% momentum deficit · fitted gun geometry','示例动量低 10% · 枪区几何为拟合值'),mark(a,x,0,blue)+mark(a,b,y(b),hot),
  line(p,hot)+segment(a,1.1,0,2.6,0,blue,2.3)+segment(a,gun.slit,3,gun.slit,5,navy,5)+segment(a,gun.slit,-20,gun.slit,-3,navy,5));
}
function rfSection(s,l){
 const {s:u,key}=s;
 if(key==='sled'){
  const a=chart([0,.2,.4,.6,.8,1],[0,.5,1,1.5,2],l('Relative time','相对时间'),l('RF field amplitude  /  relative','射频场幅值  /  相对值'));
  const cavity=x=>ease(x,0,.64)*(1-.92*ease(x,.64,1)),out=x=>x<.64?1-cavity(x):1+cavity(x);
  return plot(a,l('Phase reversal releases the stored field','翻转驱动相位，释放储能'),
   l('Green tracks the resonator field. The orange output jumps when the drive reverses and the two contributions add.','绿色表示储能腔内场。驱动相位翻转时两个贡献相加，橙色输出迅速变大。'),
   l('Normalized field model · schematic coupling','归一化场模型 · 耦合过程示意'),a.cursor(s.f,out(s.f),orange)+mark(a,s.f,cavity(s.f),teal),a.curve(cavity,teal)+a.curve(out,orange,2.6,301));
 }
 if(key==='wave'){
  const a=chart([0,10,20,30,40,50,60],[-1,-.5,0,.5,1],l('Along first structure  /  cm','第一支加速管内位置  /  cm'),l('Accelerating field  /  relative','加速场  /  相对值'));
  const x=(u-rf[0].a)*100,z=v=>Math.cos(TAU*.1*(v-x));
  return plot(a,l('Ride the accelerating crest','跟随加速场波峰'),l('The field pattern and the selected electron travel together over successive periods.','场分布与所选电子在连续多个周期内一起向前移动。'),
   l('S-band travelling wave · normalized accelerating sign','S 波段行波 · 正方向代表加速'),a.curve(z,violet,2.1,288)+mark(a,x,1,blue,6.1));
 }
 const small=['tube','pair'].includes(key),pre=['match','ms1','triplet','match3'].includes(key);
 if(pre){
  const [a,b]=key==='match'?[gun.join,rf[0].a]:key==='ms1'?[rf[2].b,bc1.a]:key==='triplet'?[rf[18].b,R1.branch]:[rf[38].b,R3.branch];
  const g=chart([0,.25,.5,.75,1],[0,.5,1,1.5,2],l('Fraction of matching section','匹配段相对位置'),l('Relative beam width','相对束宽'));
  const x=(u-a)/(b-a),h=t=>1+.65*Math.sin(2*Math.PI*t)*(1-.35*t),v=t=>1-.57*Math.sin(2*Math.PI*t)*(1-.35*t);
  return plot(g,l('Two planes, opposite focusing','两个方向交替聚焦'),l('Blue shows the horizontal envelope and orange the vertical. Their extrema occur at different positions.','蓝线为水平包络，橙线为竖直包络。两者极值出现在不同的位置。'),
   example(l),mark(g,x,h(x),blue)+mark(g,x,v(x),orange),g.curve(h,blue)+g.curve(v,orange));
 }
 const early=key==='i05'||key==='i09';
 const a=chart(small?[3,6,9,12,15,18,21]:early?[48,68,88,108,128,148]:[155,180,205,230,255,280],small?[0,65,130,195,260]:early?[0,300,600,900,1200,1500]:[1500,1800,2100,2400,2700,3000],along(l),l('Kinetic energy  /  MeV','动能  /  MeV'));
 return plot(a,l('Energy through the copper sections','电子沿铜加速管增能'),l('The dot climbs inside accelerating structures. Between them the energy stays constant.','圆点只在加速管内上升，管间的漂移段内能量保持不变。'),
  numbers(l),a.cursor(u,s.energy,orange),a.curve(energyAt,blue,2.4,411));
}
function bc(s,l){
 const a=chart([27,30,33,36,39,42],[-.3,-.15,0,.15,.3],along(l),l('Horizontal dispersion  /  m','水平色散  /  m'));
 const base=a.curve(achromat,violet)+bc1.sexts.map((v,i)=>segment(a,v.s,-.3,v.s,.3,navy,1,'4 5')+label(a.X(v.s)+7,i?61:178,'SXL',navy,'start')).join('');
 return plot(a,l('Two dispersion lobes in BC1','BC1 中的两段色散'),
  l('A particle with momentum error δ moves away from the reference by Dδ. Each four-bend section returns D to zero.','动量偏差为 δ 的粒子偏离参考轨道 Dδ。每组四块弯铁使色散 D 回到零。'),
  l('Shape and magnitude are illustrative · no SPF compression','色散形状和数值为示意 · 本次未进行短脉冲压缩'),a.cursor(s.s,s.delta,orange),base);
}
function switching(s,l){
 const off=s.key==='bypass'||s.key==='straight',R=off?R1:ringFor(s.r),a=chart([-3,-2,-1,0,1,2],[0,10,20,30,40,50],l('From lower septum  /  m','相对下端隔板  /  m'),l('Lateral shift  /  mm','水平偏移  /  mm'));
 const z=t=>(R.transfer.at(t)[2]-linac.at(R.branch)[2])*1000,v=s.s-R.takeoff;
 const target=off?0:z(v),base=segment(a,-3,0,2,0,off?blue:grey,2.7)+a.curve(z,off?grey:blue)+label(a.X(1.87),a.Y(32),'TR'+R.n,teal,'end');
 return plot(a,off?l('Straight through the first switch','直通第一处分束点'):l('The two dipoles cancel the angle','两块弯铁抵消偏转角'),
  l('The blue route is selected. The grey guide shows where a different shot could go.','蓝色是本次选中的路径，灰色参考线表示另一种选路。'),
  l('DIH pair · assumed offset · longitudinal scale in metres','一对 DIH 弯铁 · 横移量取示例值 · 横轴单位为米'),a.cursor(v,target,orange),base);
}
const cache=new Map();
function transfer(s,l,lang){
 const R=ringFor(s.r),T=R.transfer,axis=R===R1?[0,4,8,12,16]:[0,4,8,12,16,20],x=l('Along transfer line  /  m','输运线内路程  /  m');
 const model=R===R1?l('Nominal levels · TR1 drifts fitted','采用名义高差 · TR1 漂移长度拟合'):l('TR3 survey geometry · nominal levels','TR3 测量图几何 · 采用名义高差');
 const key=s.key;
 if(['focus','mirror','close'].includes(key)){
  const width=key==='focus',a=chart(axis,width?[0,25,50,75,100,125]:[-1.2,-.6,0,.6,1.2],x,width?l('Beta functions  /  m','β 函数  /  m'):l('Vertical dispersion  /  m','竖直色散  /  m'));
  const code=R.id+width+lang;
  if(!cache.has(code)){
   const val=(v,n)=>transferOptics(R,Math.min(T.C,v))[n];
   const line=width?a.curve(v=>val(v,'bx'),blue,2.6,321)+a.curve(v=>val(v,'by'),orange,2.6,321):a.curve(v=>val(v,'disp'),violet,2.6,321);
   cache.set(code,T.quads.map(m=>segment(a,m.s,width?0:-1.2,m.s,width?125:1.2,grey,1.4,'4 3')).join('')+line);
  }
  return plot(a,width?l('Six lenses in three mirrored pairs','三对镜像排列的四极铁'):l('Cancel displacement and slope','同时消除偏移与斜率'),
   width?l('Blue shows horizontal beta and orange vertical beta. Each grey line marks a quadrupole centre.','蓝线和橙线分别表示水平和竖直 β 函数，灰线表示四极铁中心。'):l('At the midpoint the dispersion crosses zero with finite slope. Both vanish at the exit.','色散在中点过零，斜率仍不为零。在出口，色散与斜率都回到零。'),
   l('Thin-lens example · strengths fitted for matching','薄透镜示例 · 强度按匹配条件拟合'),
   width?mark(a,s.tr,s.optics.bx,blue)+mark(a,s.tr,s.optics.by,orange):a.cursor(s.tr,s.optics.disp,teal),cache.get(code));
 }
 if(key==='blade'||key==='beside'){
  const a=chart([-100,-75,-50,-25,0],[-5,0,5,10,15,20],l('Distance to magnetic exit  /  cm','相对磁出口位置  /  cm'),l('Inward position  /  mm','向内偏移  /  mm'));
  const v=100*(s.tr-T.C),z=R.offset*1000,wall=R.blade*1e3;
  const base=segment(a,-100,0,0,0,blue,2.8)+segment(a,-100,z,0,z,orange,2.8)+segment(a,-100,wall+1.25,0,wall+1.25,grey,14.9);
  return plot(a,l('Two neighbouring channels','两条相邻的通道'),
   l('Seen from above, the orange injected group remains just inside the grey partition. Blue marks the stored orbit.','俯视时，橙色注入束始终贴近灰色隔板内侧。蓝色表示储存轨道。'),
   l('Horizontal projection · blade thickness 2.5 mm','水平投影 · 隔板厚 2.5 mm'),mark(a,clamp(v,-100,0),z,orange)+mark(a,clamp(v,-100,0),0,blue),base);
 }
 const a=chart(axis,[0,1.4,2.8,4.2,5.6],x,l('Height above linac  /  m','相对直线的高度  /  m'));
 const y=t=>T.at(t)[1]+5.6;
 const base=a.curve(y,blue)+T.bends.map(m=>segment(a,m.a,y(m.a),m.b,y(m.b),orange,3.6)).join('');
 return plot(a,l('From underground to the ring','从地下到储存环'),
  l('The four orange intervals are bends. The long straight incline connects the lower and upper pairs.','四段橙线对应四块弯铁，中间的斜直段连接下端和上端的两对弯铁。'),
  model,a.cursor(s.tr,y(s.tr),teal),base);
}
export function injectorPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 if(['heat','capture','solenoid','harmonics','gate','aperture','analyze','join','train'].includes(s.key))return source(s,l);
 if(['dispersion','achromat','translate'].includes(s.key))return bc(s,l);
 if(['steer','parallel','channel','bypass','straight'].includes(s.key))return switching(s,l);
 return id.startsWith('mx-')?rfSection(s,l):transfer(s,l,lang);
}
