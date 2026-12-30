import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SI,smallLattice,smallIDs,smallPaths,blochWorld,smallRing as ring,trackAt,fieldMIK,sampleMIK,turnGain,turnLoss,rfField} from './maxiv-small-orbit.js';
import {interference,polarization} from './maxiv-small.js';
import {TAU,lerp,clamp} from './maxiv-time.js';
const fig=(a,title,description,note,draw,base='')=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+draw});
const bar=(a,x,y,u,v,c=grey,w=1.5)=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w);
const mark=(a,x,y,c=blue,r=5)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.4)=>line(Array.from({length:n},(_,i)=>{const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];}),c,w);
const run=(a,from,to,fn,c=blue,n=145)=>path(a,n,u=>{const x=lerp(from,to,u);return [x,fn(x)];},c);
const track=(a,st,en,c)=>run(a,st,en,x=>trackAt(x).x,c,Math.max(49,Math.ceil((en-st)*10)));
const drift=x=>Math.hypot(...ring.at(72+x).map((v,i)=>v-blochWorld([x,0,0])[i]))*1000;
export function smallPlot(id,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,{i,key:k,u,x,xp}=s;
 const pos=l('Ring station  /  m','沿环里程  /  m'),offset=l('Outward displacement  /  mm','向外偏移  /  mm');
 const model=l('2011 reference cell · illustrative tracking','2011 年参考格点 · 轨道积分示例');
 const obs=l('Design example · energy gain equals loss in one turn','设计示例 · 一圈内射频增益等于辐射损失');
 const fid=l('Normalised field shape · illustrative kick map','归一化场形 · 示意偏转曲线');
 const width=l('Relative density','相对密度');
 if(i<7||k==='return'){
  const next=k==='return',start=next?96:0,lo=next?[96,100,104,108,112]:[0,4,8,12,16];
  const a=chart(lo,[-20,-10,0,10,20],l('Unwrapped station  /  m','沿轨道累计里程  /  m'),offset);
  let base=bar(a,start,0,start+16,0,blue);
  for(const m of smallLattice.slice(0,50))if(m.id==='DIP'||m.id==='SQFi')base+=bar(a,start+m.a,18,start+m.b,18,m.id==='DIP'?teal:violet,6);
  base+=bar(a,start+.225,-13.5,start+SI.ip,-13.5,hot,3);
  const from=start+SI.ip;
  return fig(a,l('Displacement across two achromats','两个消色散单元内的水平位移'),
   l('Orange tracks the injected bunch. Blue marks the stored orbit. Teal bars locate the bends and purple bars the central quadrupoles.','橙色轨迹表示注入束，蓝线表示储存轨道。青色短线标出弯铁，紫色短线是中间四极铁。'),model,
   track(a,from,s.s,orange)+a.cursor(s.s,x,orange),base);
 }
 if(k==='field'||k==='wires'||k==='sample'||k==='kick2'){
  const a=chart([-12,-8,-4,0,4,8,12],[-3,-1.5,0,1.5,3],offset,l('Change in slope  /  mrad','斜率变化  /  mrad'));
  const [first]=smallPaths[0].kicks;
  const scale=k==='field'?u:k==='kick2'?s.g*u:s.g;
  const fx=p=>fieldMIK(p)*scale;
  const base=a.curve(fieldMIK,grey)+mark(a,0,0,blue);
  let draw=a.curve(fx,violet)+a.cursor(x,fx(x),orange);
  if(k==='kick2'||k==='sample')draw+=mark(a,first.x,first.delta,teal,5);
  return fig(a,l('An amplitude that depends on position','偏转强度取决于位置'),
   k==='kick2'||k==='sample'?l('Green marks the first sample. The returning bunch is orange. Its new position and the reduced drive both change the kick.','绿点是第一次采样，橙点是返回的束团。位置变化和脉冲减弱共同改变了第二次偏转。'):
   l('The stored orbit is at zero. The off-axis beam samples a much stronger field. Grey is the full pulse.','储存轨道位于零点。离轴新束遇到更强的场，灰线为峰值脉冲。'),fid,draw,base);
 }
 if(k==='kick1'){
  const a=chart([-16,-8,0,8,16],[-3,-1.5,0,1.5,3],offset,l('Horizontal slope  /  mrad','水平斜率  /  mrad'));
  const q=s.kick;
  const ellipse=(A,c)=>path(a,129,t=>{const p=Math.sqrt(A/SI.beta)*Math.sin(TAU*t);return [Math.sqrt(A*SI.beta)*Math.cos(TAU*t)-.3*p,p];},c,1.9);
  return fig(a,l('A vertical move in phase space','相空间中的竖直跳变'),
   l('The position stays fixed. The point moves from the larger grey ellipse to a smaller one as the direction changes.','在位置不变的条件下改变方向。相点从灰色大椭圆移向较小的椭圆。'),
   l('Matched linear ellipse at the MIK · nonlinear tracking between visits','踢铁处的匹配线性椭圆 · 两次通过之间采用非线性输运'),
   ellipse(s.action,teal)+bar(a,x,q.before,x,xp,orange,3)+mark(a,x,xp,orange,5.5),ellipse(q.actionBefore,grey));
 }
 if(k==='lap'||k==='idle'){
  const a=chart([-640,-320,0,320,640],[0,.25,.50,.75,1],l('Time from peak  /  ns','距脉冲峰顶时间  /  ns'),l('Relative drive','相对激励'));
  const time=clamp(s.t,-640,640);
  let base=a.curve(sampleMIK,violet);
  for(const q of smallPaths[0].kicks)base+=mark(a,Math.min(q.time,640),q.g,teal);
  return fig(a,l('One pulse spans four turns','一个脉冲持续约四圈'),
   l('Three green samples are one turn apart. Only the first two see appreciable current.','三个绿点相隔一圈。只有前两次通过时存在明显激励。'),
   l('Illustrative envelope through the reported 100%, 60% and 0% samples','根据文献的 100%、60%、0% 三个采样点构造包络'),a.cursor(time,sampleMIK(time),orange),base);
 }
 if(k==='capture'){
  const a=chart([208,224,240,256,272,288,304],[-16,-8,0,8,16],l('Unwrapped station  /  m','累计里程  /  m'),offset);
  return fig(a,l('An oscillation with no new kick','无额外脉冲的振荡'),
   l('The captured particle continues to oscillate within the available aperture.','已捕获的粒子仍在可用孔径内振荡。'),model,
   track(a,207.7,s.s,orange)+a.cursor(s.s,x,orange),bar(a,208,0,304,0,blue));
 }
 if(k==='damp'){
  const a=chart([0,7.5,15,22.5,30],[0,.25,.5,.75,1],l('Elapsed time  /  ms','经过时间  /  ms'),l('Normalised vertical envelope','归一化竖直包络'));
  return fig(a,l('Decay over thousands of turns','几千圈内的衰减'),
   l('The fitted envelope falls to 1/e at 7.5 ms. The two grey curves use the reported uncertainty.','拟合包络在 7.5 ms 后降至 1/e。两条灰线采用文献给出的不确定度。'),
   l('IPAC 2023 · camera response to kicker excitation','IPAC 2023 · 踢铁激励下的相机响应'),
   a.curve(t=>Math.exp(-t/7.5),teal)+a.cursor(s.phase,s.decay,orange),a.curve(t=>Math.exp(-t/6),grey)+a.curve(t=>Math.exp(-t/9),grey));
 }
 if(k==='slots'){
  const a=chart([0,8,16,24,32],[0,2,4,6],l('Bucket index','射频桶编号'),l('Charge  /  nC','电荷量  /  nC'));
  let bars='';for(let j=0;j<s.buckets;j++)bars+=bar(a,j+.5,0,j+.5,SI.chargePerBucket,blue,9);
  return fig(a,l('One timed slot every 10 ns','约每 10 ns 一个时间槽'),
   l('At 500 mA the total stored charge is about 160 nC. The animation reveals an equal division among 32 buckets.','500 mA 时储存总电荷约 160 nC。动画依次标出把电荷均分给 32 个桶的情况。'),
   l('Illustrative fill · I = total charge / revolution time','填充示例 · 电流 = 总电荷 / 回转时间'),bars);
 }
 if(k==='topup'){
  const a=chart([0,1,2,3,4,5],[496,497,498,499,500],l('1 = 598 s · 2–5 = four injections','1 为第 598 秒 · 2 至 5 分别为四次补注'),l('Stored current  /  mA','储存电流  /  mA'));
  const q=s.topup,x=q.decay+q.refill*4;
  let base=bar(a,0,500,1,496.5,grey,2),fill=bar(a,0,500,q.decay,500-3.5*q.decay,blue,3);
  for(let j=0;j<4;j++){
   const y=496.5+.875*j;
   base+=bar(a,j+1,y,j+2,y,grey,2)+bar(a,j+2,y,j+2,y+.875,grey,2);
   if(x>=j+1)fill+=bar(a,j+1,y,Math.min(j+2,x),y,blue,3);
   if(j<q.shots)fill+=bar(a,j+2,y,j+2,y+.875,orange,3);
  }
  return fig(a,l('Four jumps back to 500 mA','四发回补至 500 mA'),
   l('After 598 s the scale changes. Each tick now spans 0.5 s and ten incoming bunches. The fourth shot revisits eight buckets.','第 598 秒后横轴改为每格 0.5 秒，每发十团。第四发再次补入了其中八个桶。'),
   l('Synthetic deficit · 2 Hz · 0.875 mA per shot','示例亏电量 · 2 Hz · 每发补入 0.875 mA'),fill+a.cursor(x,s.current,orange),base);
 }
 if(k==='quiet'){
  const a=chart([0,.2,.4,.6,.8,1],[88,91,94,97,100],l('Relative time','相对时间'),l('M4 photocurrent  /  %','M4 光电流  /  %'));
  const fall=t=>Math.exp(-(((t-.45)/.16)**2)),dk=t=>100-11*fall(t),mik=t=>100-.6*fall(t);
  return fig(a,l('Two disturbances at FinEstBeAMS','FinEstBeAMS 上的两种扰动'),
   l('The old dipole produces the deeper red dip. Teal shows the multipole. No charge was added in this test.','红色较深的凹陷对应原偶极踢铁，青色是多极踢铁。测试过程没有注入电荷。'),
   l('IPAC 2023 · measured depths, illustrative time shapes','IPAC 2023 · 采用实测降幅，波形为示意'),a.curve(dk,hot)+a.curve(mik,teal)+a.cursor(u,dk(u),hot)+mark(a,u,mik(u),teal));
 }
 if(i<=23||k==='balance'){
  const a=chart([0,16,32,48,64,80,96],[-60,-20,20,60,100],pos,l('Energy relative to LS01  /  keV','相对于 LS01 的能量变化  /  keV'));
  const e=x=>turnGain(x)-turnLoss(x);
  return fig(a,l('A repeatable energy cycle','每圈重复的能量变化'),
   l('Losses lower the curve. Two nearby jumps in straight 5 replace the total loss. The plotted variation is tiny compared with 1.5 GeV.','辐射损失使曲线下降，第 5 直节内的两次跃升补回总损失。与 1.5 GeV 相比，这些能量变化很小。'),obs,
   a.cursor(s.loc,e(s.loc),orange),a.curve(e,blue,2.65,925));
 }
 if(k==='passive'||k==='flat'){
  const a=chart([-.5,-.25,0,.25,.5],[-200,0,200,400],l('Arrival phase offset  /  rad','到达相位偏差  /  rad'),l('Voltage  /  kV','电压  /  kV'));
  const tot=v=>lerp(rfField(v,false),rfField(v),s.activeLC),q=k==='passive'?s.u-.5:s.phaseRF;
  return fig(a,l('A gentler restoring voltage','更缓的恢复电压'),
   l('Blue is the main RF, purple the third harmonic and green their sum. Compare the slopes at zero.','蓝色为主射频，紫色为三次谐波，绿色为合成电压。对比零点处的斜率。'),
   l('Ideal passive phase · voltage balance illustrated','被动腔相位理想化 · 电压平衡示例'),a.curve(t=>tot(t)-rfField(t,false),violet)+a.curve(tot,teal)+a.cursor(q,tot(q),orange),a.curve(t=>rfField(t,false),blue));
 }
 if(k==='length'){
  const a=chart([-5,-2.5,0,2.5,5],[0,.25,.5,.75,1],l('Delay in initial rms units','延迟，以初始均方根为单位'),width);
  const gauss=(x,w)=>Math.exp(-.5*(x/w)**2)/w;
  return fig(a,l('A wider profile at equal charge','等电荷下更宽的分布'),
   l('The green peak falls as the bunch widens. The integral over all arrival times stays fixed.','束团变宽时绿色峰值变低。对全部到达时间积分，总电荷不变。'),
   l('Illustration of a doubling in rms duration','均方根束长加倍示例'),a.curve(t=>gauss(t,1+u),teal)+mark(a,0,1/(1+u),teal),a.curve(t=>gauss(t,1),grey));
 }
 if(k==='ports'||k==='flex'||k==='species'){
  const a=chart([40,48,56,64,72,80,88,96],[0,25,50,75,100],pos,l('Magnetic period  /  mm','磁周期  /  mm'));
  let base='',draw='';
  for(const [j,m] of smallIDs.entries()){
   const col=k==='ports'?u*5>j?teal:grey:j===(k==='flex'?0:1)?teal:grey;
   draw+=bar(a,m.s,0,m.s,m.period*1000,col,9);
   base+=label(a.X(m.s),a.Y(m.period*1000)-9-(j%2)*14,m.name,navy);
  }
  if(k!=='ports')draw+=mark(a,clamp(s.loc,40,96),0,orange);
  else draw+=mark(a,40+56*u,0,orange);
  return fig(a,l('Five sources around the same ring','分布在同一座环上的五个光源'),
   l('The bars show magnetic periods at the five active source positions. Their lengths on the floor differ from their magnetic periods.','竖条对应五处在用光源的磁周期。磁周期与整台装置的长度含义不同。'),
   l('MAX IV · insertion device and beamline specifications','MAX IV · 插入件和光束线参数'),draw,base);
 }
 if(k==='spot'){
  const a=chart([-400,-200,0,200,400],[-100,-50,0,50,100],l('Horizontal  /  µm','水平  /  µm'),l('Vertical  /  µm','竖直  /  µm'));
  const pt=t=>[185*Math.cos(TAU*t),13*Math.sin(TAU*t)];
  return fig(a,l('One rms contour at the source','光源处的一倍均方根轮廓'),
   l('Each axis uses the same distance scale. Directional widths are quoted at the centre of the insertion device.','两轴采用相同的距离比例。横纵尺寸均为插入件中心的典型值。'),
   l('Bloch manual · typical electron dimensions','Bloch 手册 · 典型电子束尺寸'),path(a,109,t=>pt(u*t),blue)+mark(a,...pt(u),orange));
 }
 if(i<=35){
  const a=chart([-1,-.5,0,.5,1],[-1,-.5,0,.5,1],l('Horizontal field  /  relative','水平电场  /  相对值'),l('Vertical field  /  relative','竖直电场  /  相对值'));
  const t=s.fieldTime;
  const pt=v=>polarization(s.shift,v),p=pt(t);
  const square=path(a,125,pt,blue);
  // Use a square internal field plot so circles remain circles.
  const compact='<g transform="translate(265.22 0) scale(.25514 1)">'+square+bar(a,0,0,...p,teal,5)+'</g>';
  const posX=265.22+a.X(p[0])*.25514;
  const panel=chart([-1,0,1],[-1,0,1],'','');
  panel.svg=label(60,27,l('Relative E field','电场相对值'),navy,'start')+bar(a,-.27,0,.27,0)+bar(a,0,-1,0,1)+label(458,124,'Eₓ')+label(356,31,'Eᵧ');
  return fig(panel,l('An ellipse set by the magnet rows','磁阵决定的偏振椭圆'),
   l('A phase difference of a quarter cycle gives an ellipse. With equal amplitudes it becomes circular.','两分量相位差为四分之一周期时得到椭圆，等幅时变成圆。'),
   l('Illustrative row shift and field ratio','磁阵位移和场分量比例示意'),compact+dot(posX,a.Y(p[1]),orange));
 }
 if(k==='period'||k==='slip'){
  const a=chart([0,84,168,252,336],[-25,-12.5,0,12.5,25],l('Axial distance  /  mm','轴向距离  /  mm'),l('Electron displacement  /  µm','电子横向位移  /  µm'));
  const orbit=z=>SI.amplitude*1e6*Math.sin(TAU*z/84),cursor=k==='period'?252*u:336*u;
  return fig(a,l('Four cycles of the reference oscillation','参考摆动的四个周期'),
   l('Each field reversal bends the electron in the opposite direction. The optical phase advances one cycle per magnetic period on axis.','每次磁场换向，电子向另一侧弯转。沿轴观察，光的相位每个磁周期前进一周。'),
   l('Equivalent planar sinusoid · K ≈ 4.71','等效平面正弦场 · K ≈ 4.71'),a.curve(orbit,blue)+a.cursor(cursor,orbit(cursor),orange));
 }
 if(k==='add'||k==='cone'){
  const a=chart([-.12,-.06,0,.06,.12],[0,.25,.50,.75,1],l('Phase slip per period  /  cycles','每周期的额外滑移  /  周'),l('Intensity relative to 28 periods','相对 28 周期峰值的强度'));
  const n=s.c,detune=.046;
  return fig(a,l('In phase on axis','轴上相位相同'),
   l('Compare orange at zero slip with purple off resonance. The ideal peak rises while the main lobe narrows.','对比零滑移处的橙点与失谐处的紫点。理想峰值升高，主瓣变窄。'),
   l('Ideal single electron · no quasi-periodic correction','理想单电子 · 未计准周期修正'),a.curve(x=>interference(n,x),teal)+mark(a,0,interference(n,0),orange)+mark(a,detune,interference(n,detune),violet),a.curve(x=>interference(28,x),grey));
 }
 const a=chart([1,1.5,2,2.5,3,3.5,4],[0,100,200,300,400],l('Along tangent  /  m','沿光源切线  /  m'),l('Orbit to light  /  mm','电子轨道与光路间距  /  mm'));
 return fig(a,l('The beam and the tangent separate','电子束和切线分开'),
  l('The gap begins to grow inside the first dipole after straight 10.','进入第 10 直节下游的第一块弯铁以后，间距开始增加。'),
  l('Integrated effective bend · local ray from source centre','等效弯转积分 · 从光源中心发出的光线'),a.curve(drift,blue)+a.cursor(s.sourceX,drift(s.sourceX),orange));
}
