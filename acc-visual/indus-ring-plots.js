import {chart,line,dot,label,blue,orange,teal,violet,navy,grey} from './facility-chart.js';
import {cell,lattice,ports,rho} from './indus-orbit.js';
import {TAU,ease,clamp,lerp} from './indus-time.js';
import {energyLoss,field,RF,rfGain,sync,tri,optics,chromatic,turnRadiation,orbitReadings,beamSize,decayCurrent,undulator} from './indus-ring.js';

const each=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
const v=(a,x,c=grey)=>line([[a.X(x),41],[a.X(x),193]],c,1.5,'4 4');
const xs=(a,t,c=teal)=>line([[64,a.Y(t)],[648,a.Y(t)]],c,1.5,'4 4');
const deg=360/TAU;
export function ringPlot(id,s,lang='en'){
 if(!s)return null;
 const l=(en,zh)=>lang==='zh'?zh:en;
 const card=(a,body,title,description,note)=>({title,description,note,svg:'<g class="indus-axes">'+a.svg+'</g>'+body});
 const demo=l('Illustrative model','示意模型'),arc=l('Path in the cell / m','单元内路程 / m'),position=l('Arc length / m','轨道弧长 / m');
 const change=l('Optics change / %','光学切换进度 / %'),gev=l('Electron energy / GeV','电子能量 / GeV');
 const angle=(j,x)=>22.5*clamp((x-lattice.B[j].s)/lattice.B[j].L+.5);
 if(id==='ringCoast'||id==='ringCell'){
  const all=id==='ringCoast',a=chart(all?[0,43.12,86.24,129.36,172.47]:[0,5,10,15,20,25,27],all?[0,90,180,270,360]:[0,15,30,45,60],all?position:arc,l('Accumulated turn / °','累计偏转角 / °'));
  const turn=x=>lattice.B.reduce((sum,_,j)=>sum+angle(j,x),0);
  const x=Math.min(s.s,all?172.47:27);
  const guide=all?each(7,j=>v(a,(j+1)*cell)):v(a,cell)+label(a.X(cell)-5,40,'LS-2',teal,'end');
  return card(a,guide+a.curve(turn,blue,2.45,340)+a.cursor(x,turn(x),orange),
   all?l('Sixteen steps close the ring','十六次偏转闭合一圈'):l('From LS-1 to LS-2','从第一长直节到第二长直节'),
   all?l('The angle increases only in the dipoles. Dashed lines mark successive long straight centres. Eight 45° cells bring the direction back to its starting value.',
   '只有在弯铁中才会累积偏转角。虚线标出各长直节中心。走完八个单元，电子累计偏转 360°，回到最初的方向。'):
   l('The flat intervals contain quadrupoles, sextupoles and drifts. The next cell begins at LS-2, about 21.56 m from LS-1.',
   '四极、六极磁铁和漂移段对应曲线上的平台。离第一长直节中心约 21.56 米，下一单元从第二长直节中心开始。'),
   l('Eightfold lattice · fitted drifts','八周期磁聚焦结构 · 漂移长度拟合'));
 }
 if(id==='ringBend'){
  const a=chart([0,.5,1,1.5,2,2.7],[0,5,10,15,20,25],l('From dipole entrance / m','距弯铁入口 / m'),l('Bend angle / °','偏转角 / °'));
  const b=lattice.B[2],x=s.s-b.s+b.L/2,turn=z=>Math.min(22.5,z/rho*deg);
  return card(a,v(a,b.L)+a.curve(turn,blue)+a.cursor(x,turn(x),orange),l('Where the curvature ends','曲率在出口归零'),
   l('The angular change is arc length divided by bend radius. Past the effective magnetic length of about 2.18 m the electron travels straight again.',
   '弯转角等于弧长除以半径。走完约 2.18 米的有效磁场长度，电子重新进入直线段。'),l('Ideal sector geometry','理想扇形几何'));
 }
 if(id==='ringTriplet'){
  const a=chart([7,8,9,10,11,12,13,14,15],[-1,0,1,2],arc,l('Ray height / initial height','相对初始高度'));
  const x=s.s-cell,curves=each(2,j=>a.curve(u=>optics(u+cell)[j],j?orange:teal)+dot(a.X(x),a.Y(s.optics[j]),j?orange:teal));
  return card(a,tri.map((q,i)=>v(a,q.s-cell)+label(a.X(q.s-cell),35,i===1?'D':'F')).join('')+curves+v(a,x,navy),l('Two planes through the same lenses','在相同的透镜中比较两个方向'),
   l('Teal follows a horizontal ray and orange a vertical one. The same thin lens changes their slopes with opposite signs. The initial rays are parallel.',
   '青绿色是水平试验轨迹，橙色是竖直轨迹。两者初始都平行于束轴，同一块薄透镜给出的斜率变化方向相反。'),l('Local thin lenses · illustrative strengths','局部薄透镜 · 强度示意'));
 }
 if(id==='ringChromatic'){
  const a=chart([-1,-.5,0,.5,1],[-12,-6,0,6,12],l('Momentum offset / %','相对动量偏差 / %'),l('Relative focusing error / ‰','相对聚焦误差 / ‰'));
  const focus=x=>chromatic(x*.01,s.t);
  return card(a,a.curve(x=>chromatic(x*.01,0),grey)+a.curve(focus,blue)+dot(a.X(-1),a.Y(focus(-1)),teal)+dot(a.X(1),a.Y(focus(1)),orange),
   l('Cancel the first-order error','抵消一阶聚焦误差'),
   l('Grey shows the momentum dependence without correction. The sextupole adds a gradient proportional to the dispersive offset, flattening the blue line in this local model.',
   '灰线是未校正的动量依赖关系。六极磁铁提供与色散位移成正比的附加梯度，让局部模型中的蓝线逐渐变平。'),demo);
 }
 if(id==='ringClock'){
  const a=chart([0,50,100,150,200,250,291],[0,150,300,450,600],l('RF cycles','射频周期数'),l('Elapsed time / ns','经过时间 / ns'));
  const n=291*ease(s.f,.28,1),t=k=>RF.ns*k/291;
  return card(a,a.curve(t,blue)+each(30,j=>dot(a.X(j*10),a.Y(t(j*10)),j*10<n?teal:grey,3))+a.cursor(n,t(n),orange),
   l('291 cycles in one turn','在一圈内数完 291 个周期'),
   l('One RF cycle takes about 1.98 ns. The points are ten cycles apart. A bunch returns after about 575.3 ns and sees the same phase.',
   '一个射频周期约 1.98 纳秒，图上相邻圆点相隔十个周期。束团经过约 575.3 纳秒返回后，看到相同的电场相位。'),l('RF clock · 288 filled in this example','射频时序 · 示例填充 288 桶'));
 }
 if(id==='ringRamp'||id==='ringField'){
  const ramp=id==='ringRamp',a=chart([.55,1,1.5,2,2.5],ramp?[0,160,320,480,640]:[0,.4,.8,1.2,1.6],gev,ramp?l('Per-turn loss / keV','每圈能损 / keV'):l('Required field / T','所需磁场 / T'));
  const fn=ramp?energyLoss:field,x=ramp?s.energy:lerp(.55,2.5,s.t);
  return card(a,a.curve(fn,blue)+a.cursor(x,fn(x),orange),
   ramp?l('Radiation loss grows as E⁴','能损按能量的四次方增加'):l('Field and momentum scale together','磁场随动量成比例增强'),
   ramp?l('With the bend radius held constant the RF must cover an increasing loss. The displayed laps compress the many turns of the energy ramp.',
   '弯转半径保持不变，每圈需要由射频补偿的能损却在加速增加。动画只用少量圈数表示实际升能中的大量回转。'):
   l('The chart retraces the ramp. For highly relativistic electrons the field in tesla is approximately the energy in GeV divided by 0.2998 times the radius in metres.',
   '图中回顾升能过程。对高度相对论性的电子，用以吉电子伏计的能量除以 0.2998 与弯转半径米数的乘积，就近似得到以特斯拉计的磁场。'),
   l('Fixed orbit · 5.552 m radius','固定轨道 · 半径 5.552 米'));
 }
 if(id==='ringLoss'){
  const a=chart([0,40,80,120,160,172.47],[0,160,320,480,640],l('Travel since LS-7 approach / m','从第七长直节上游起算 / m'),l('Total energy radiated / keV','累计辐射能量 / keV'));
  const x=clamp(s.s-(6*cell-1.58),0,172.47);
  return card(a,a.curve(turnRadiation,orange,2.5,356)+a.cursor(x,s.radiation,blue),l('Sixteen contributions to the loss','十六块弯铁依次贡献能损'),
   l('For this comparison each bend contributes the same 38.94 keV. The running total counts only emitted energy and leaves the RF gain out.',
   '为便于比较，示例把能损均分到十六块弯铁，每块约 38.94 千电子伏。曲线只累计辐射能量，射频补回的能量另行计算。'),l('Reference loss · equal bend shares','参考能损 · 各弯铁均分'));
 }
 if(id==='ringPair'||id==='ringQuartet'){
  const pair=id==='ringPair',a=chart(pair?[-1.6,-.8,0,.8,1.6]:[-20.2,-15,-10,-5,0,2],pair?[0,55,110,165,220]:[200,310,420,530,640],
   pair?l('From LS-7 centre / m','相对 LS-7 中心 / m'):l('From LS-8 centre / m','相对 LS-8 中心 / m'),l('Energy restored / keV','累计补回能量 / keV'));
  const origin=cell*(pair?6:7),x=s.s-origin;
  const gain=u=>lattice.RF.reduce((y,c)=>y+rfGain(0)*ease(u+origin,c.s-.17,c.s+.17),0);
  return card(a,lattice.RF.filter(z=>z.ls===(pair?7:8)).map(z=>v(a,z.s-origin)).join('')+a.curve(gain,blue,2.5,321)+a.cursor(x,s.gain,orange),
   pair?l('The first two increments','前两次补能'):l('Reach the full-turn balance','整圈的能量收支平衡'),
   pair?l('Each cavity supplies approximately 103.83 keV to a synchronous electron. The two gaps together account for one third of the reference loss.',
   '同步电子在每个间隙获得约 103.83 千电子伏。两个间隙合计补回整圈参考能损的三分之一。'):
   l('The graph carries forward the gain at LS-7. Four steps near the next straight bring the sum to 623 keV. This is a cumulative gain plot, with radiation counted separately.',
   '曲线从第七长直节的补能值接续下来。在下一长直节经过四级台阶，累计补回 623 千电子伏。这里只累计射频增益，辐射损失另计。'),
   l('Six equal shares · example','六腔均分 · 示例'));
 }
 if(id==='ringPhase'){
  const a=chart([120,140,160,180,200],[-100,0,100,200,250],l('Phase on arrival / °','到达相位 / °'),l('One-gap gain / keV','单腔增益 / keV'));
  return card(a,xs(a,rfGain(0))+v(a,deg*sync,teal)+a.curve(x=>250*Math.sin(x/deg),blue)+a.cursor((sync+s.phase)*deg,rfGain(s.phase),orange),
   l('Which voltage does the electron see?','电子经过时看到多大电压？'),
   l('For a 250 kV peak per gap the synchronous phase is about 155.5°. Moving the orange point through 180° reverses the sign of energy exchange.',
   '若每个间隙的峰值电压为 250 千伏，同步相位约为 155.5°。橙点越过 180° 时，电子与电场交换能量的方向改变。'),l('Example voltage · sinusoidal field','峰值电压示例 · 正弦场'));
 }
 if(id==='ringFeedback'){
  const a=chart([1,12,23,34,45,56],[-10,-5,0,5,10],l('Monitor index','探头编号'),l('Position / mm','位置 / mm'));
  const q=orbitReadings(0),draw=(v,c)=>line(v.map((x,i)=>[a.X(i+1),a.Y(x)]),c,2.1);
  return card(a,draw(q[0],grey)+draw(s.orbit[0],teal)+draw(s.orbit[1],violet),
   l('Separate pickup offsets from orbit error','区分探头偏差与轨道误差'),
   l('Teal is horizontal and purple vertical. Grey retains the original horizontal trace. Only the initial and final rms values come from the reported correction study.',
   '青绿色表示水平轨道，紫色表示竖直轨道，灰线保留原始水平轨道供比较。仅校正前后的均方根取自实测报告，各探头的曲线为合成数据。'),l('Published rms · synthetic readings','实测均方根 · 模拟逐点读数'));
 }
 if(id==='ringTune'){
  const a=chart([0,25,50,75,100],[40,65,90,115,140],change,l('Horizontal emittance / nm·rad','水平发射度 / nm·rad'));
  return card(a,a.curve(x=>135-.9*x,teal)+a.cursor(100*s.tune,s.emit,orange),
   l('Change the optics at fixed energy','在固定能量下调整光学'),
   l('The interpolation connects the two reported operating points. Stronger chromatic correction can reduce the range of stable large-amplitude motion, which matters most at injection.',
   '曲线在报道的两个运行点之间插值。增强色品校正可能缩小大振幅稳定运动的范围，这在注入时尤其重要。'),l('Published endpoints · interpolated switch','实测端点 · 切换过程插值'));
 }
 if(id==='ringSpot'){
  const a=chart([-2,-1,0,1,2],[0,.2,.4,.6,.8],l('Horizontal coordinate / mm','水平位置 / mm'),l('Unit-area density / mm⁻¹','归一化密度 / mm⁻¹'));
  const density=(x,e)=>Math.exp(-.5*(x/beamSize(e))**2)/(Math.sqrt(TAU)*beamSize(e)),x=lerp(-2,2,s.t);
  return card(a,a.curve(x=>density(x,135),grey)+a.curve(x=>density(x,45),teal)+v(a,x,blue)+dot(a.X(x),a.Y(density(x,45)),teal)+dot(a.X(x),a.Y(density(x,135)),navy),
   l('The area stays the same','束宽缩小，面积不变'),
   l('Both curves integrate to one. The narrower profile peaks higher. For this isolated comparison the horizontal beta function is fixed at 6 m and the contribution from energy spread is omitted.',
   '两条曲线的积分均为一。分布收窄后，峰值会相应升高。这里固定水平贝塔函数为 6 米，忽略能散对束斑的贡献，以单独比较发射度变化。'),l('Fixed βₓ = 6 m · Gaussian example','固定 βₓ = 6 米 · 高斯分布示例'));
 }
 if(id==='ringLifetime'){
  const a=chart([0,7.5,15,22.5,30,37.5],[75,100,125,150,175,200],l('Time in store / h','储存时间 / h'),l('Ring current / mA','环流 / mA'));
  return card(a,a.curve(x=>decayCurrent(x,55),grey)+a.curve(x=>decayCurrent(x,75),blue)+a.cursor(s.hours,s.current,orange),
   l('Different lifetimes at 100 mA','比较 100 毫安下的束流寿命'),
   l('The blue and grey curves use 75 h and 55 h at 100 mA respectively. Both assume a loss rate proportional to current squared. The curves illustrate that assumption and do not reproduce a particular fill.',
   '蓝线和灰线分别按 100 毫安时寿命为 75 小时和 55 小时计算。两条线都假定损失率与电流平方成正比，只用于演示这一假设。'),l('Illustrative decay · measured lifetime anchors','衰减示例 · 采用实测寿命'));
 }
 if(id==='ringLines'){
  const a=chart([1,5,10,15,20,24],[0,5,10,15,20],l('Beamline number','光束线编号'),l('Operating ports counted','累计在役光口数'));
  const entries=ports.slice(0,s.light);
  return card(a,ports.map((p,i)=>dot(a.X(p.id),a.Y(i+1),i>=s.light?grey:p.undulator?violet:orange,5.2)).join('')+v(a,entries.at(-1).id,navy),
   l('Port numbers include gaps','光口编号并不连续'),
   l('Each coloured dot adds one operating beamline. Purple dots identify BL-05, BL-10 and BL-20. Some bending-port assignments follow the five-slot sequence in each cell, and the displayed front-end lengths are schematic.',
   '每个彩色点代表一条在役光束线。紫点对应 BL-05、BL-10、BL-20。部分弯铁光口的位置按每个单元五个编号的顺序推定，前端长度为示意。'),l('RRCAT 2025 · front ends schematic','RRCAT 2025 年清单 · 前端示意'));
 }
 if(id==='ringPlanar'){
  const a=chart([0,.25,.5,.75,1,1.25],[-1,-.5,0,.5,1],l('Position in U1 / m','U1 内相对位置 / m'),l('Relative transverse excursion','相对横向摆幅'));
  const wave=x=>Math.sin(TAU*(x-.625)/lattice.ID[0].period),x=clamp(s.s-cell+.625,0,1.25);
  return card(a,a.curve(wave,blue,2.4,350)+a.cursor(x,wave(x),orange),
   l('A planar oscillation','水平面内的周期摆动'),
   l('The blue curve repeats every 126.8 mm. A fixed vertical scale reveals successive reversals. The number of complete periods drawn near the chamber ends is illustrative.',
   '蓝线每隔 126.8 毫米重复一次，固定纵轴显示电子反复改变摆动方向。真空室两端画出的完整周期数为示意。'),l('U1 · transverse motion enlarged','U1 · 横向摆幅放大'));
 }
 if(id==='ringTuneGap'){
  const a=chart([32,37,42,47,52,57],[0,60,120,180,240],l('Gap / mm','磁极间隙 / mm'),l('First harmonic / eV','基波光子能量 / eV'));
  const q=s.gap;
  return card(a,a.curve(g=>undulator((g-32)/25).eV,blue)+a.cursor(q.gap,q.eV,orange),
   l('A weaker field gives a higher fundamental','磁场变弱，基波能量升高'),
   l('For a planar undulator the on-axis wavelength scales with 1 + K²/2. The example assumes an exponential drop in field with gap, anchored at 0.86 T for a 23 mm gap.',
   '平面波荡器的轴向基波波长正比于 1 + K²/2。示例以 23 毫米间隙处的 0.86 特斯拉为基准，假设磁场随间隙呈指数衰减。'),l('Gap law illustrative · 85.2 mm period','间隙关系示意 · 周期 85.2 毫米'));
 }
 if(id==='ringApple'||id==='ringPolar'){
  const apple=id==='ringApple',a={X:x=>168+74.5*x,Y:y=>118.5-74.5*y};
  const axisX=apple?'x':'Eₓ / E₀',axisY=apple?'y':'Eᵧ / E₀';
  a.svg=label(168,22,apple?l('Transverse plane','横截面'):l('Electric field','电场矢量'))+
   label(470,22,l('Components over one period','一个周期内的分量'))+
   line([[76,a.Y(0)],[260,a.Y(0)]],grey,1.2)+line([[168,39],[168,195]],grey,1.2)+
   label(168,216,axisX,teal)+label(72,48,axisY,violet)+
   each(3,k=>line([[322,a.Y(k-1)],[648,a.Y(k-1)]],grey,1.1)+label(312,a.Y(k-1)+5,k-1,navy,'end'))+
   each(5,k=>label(322+k*81.5,216,90*k+'°'));
  const scale=apple?s.ellipticity:1;
  const point=p=>[a.X(Math.sin(p)),a.Y(scale*Math.cos(p))],phase=apple?(s.s-lattice.ID[2].s)*TAU/.0564:TAU*(1.9-2.1*s.f);
  const p=point(phase),trace=line(Array.from({length:128},(_,j)=>point(TAU*j/127)),blue,2.4);
  const waves=each(2,j=>line(Array.from({length:95},(_,k)=>[322+k*326/94,a.Y(j?scale*Math.cos(TAU*k/94):Math.sin(TAU*k/94))]),j?violet:teal,2.2));
  const u=322+326*(phase/TAU-Math.floor(phase/TAU));
  return card(a,trace+line([[a.X(0),a.Y(0)],p],violet,2)+dot(...p,orange)+waves+line([[u,40],[u,193]],orange,1.5,'4 4')+dot(u,a.Y(Math.sin(phase)),teal)+dot(u,p[1],violet),
   apple?l('The second oscillation builds up','另一个方向的摆动逐渐增强'):l('Two components a quarter-cycle apart','相差四分之一周期的两个分量'),
   apple?l('The two transverse components are in quadrature. In this idealized row-shift scan the vertical component grows until the amplitudes match. The axes are normalized separately.',
   '两个横向分量相差四分之一周期。这里用理想化的磁排移动演示竖直分量逐渐增强，直至与水平分量等幅。两条轴分别归一化。'):
   l('Equal components in quadrature keep the vector magnitude at one. Follow the orange tip on the left and its two field components on the right.',
   '两个等幅分量相差四分之一周期，合成矢量的模保持为一。左图橙色端点沿圆周运动，右图同步显示对应的两个电场分量。'),
   apple?l('Idealized transverse motion','理想化横向运动'):l('Normalized electric field','归一化电场'));
 }
 if(id==='ringTangent'||id==='ringPort'){
  const port=id==='ringPort';
  const a=chart([0,5,10,15,20,22.5],[0,100,200,300,400,500],l('Turn from DP-2 entrance / °','从 DP-2 入口起转角 / °'),l('Offset from entrance tangent / mm','偏离入口切线的距离 / mm'));
  const drift=x=>rho*1000*(1-Math.cos(x/deg)),x=port?angle(1,s.s):22.5*s.t;
  let body=a.curve(drift,blue);
  for(const t of port?[5,10]:[x]){
   const tangent=z=>drift(t)+1000*rho*Math.tan(t/deg)*(Math.sin(z/deg)-Math.sin(t/deg));
   body+=line(Array.from({length:61},(_,i)=>{const z=lerp(t,22.5,i/60);return [a.X(z),a.Y(tangent(z))];}),t===10?orange:teal,2.1)+dot(a.X(t),a.Y(drift(t)),t===10?orange:teal,4.8);
  }
  return card(a,body+a.cursor(x,drift(x),blue),port?l('Two ports on a single magnet','一块弯铁上的两个光口'):l('An electron turns away from its light','电子轨道与光子分离'),
   port?l('Teal starts at 5° and orange at 10°. The orange ray is the entrance axis of BL-04. For each bend angle the plot compares positions at the same distance along the entrance tangent.',
   '青绿色光线从 5° 处发出，橙色光线从 10° 处发出，后者指向 BL-04。每个转角处都在相同的入口切线投影位置比较两条光线。'):
   l('At emission the electron and photon share a tangent. Compare their offsets from the incoming axis farther along DP-2. Only the electron continues to turn.',
   '光子发出时与电子轨道相切。沿弯铁比较它们相对入口轴的偏移，电子继续转弯，光子保持出射方向。'),l('Sector geometry · 5.552 m radius','扇形几何 · 半径 5.552 米'));
 }
 if(id==='ringFan'){
  const a=chart([0,1,2,3,4,4.5],[0,5,10,15,20,25],l('From the BL-04 source / m','距 BL-04 光源点 / m'),l('Full geometric span / mm','几何全宽 / mm'));
  const x=s.path;
  return card(a,a.curve(z=>z*5.5,orange)+a.curve(z=>z*.5,teal)+v(a,x,navy)+dot(a.X(x),a.Y(5.5*x),orange)+dot(a.X(x),a.Y(.5*x),teal),
   l('One fan, two angular acceptances','同一束光的两个接收角'),
   l('Orange gives the horizontal width and teal the height. For a point source the small-angle estimate at 4.5 m is 24.75 mm by 2.25 mm. These values use the actual angles.',
   '橙线表示水平全宽，青绿色表示竖直全高。按点光源和小角近似计算，到 4.5 米处约为 24.75 毫米乘 2.25 毫米。图表采用真实接收角。'),l('Point-source estimate · full angles','点光源估算 · 全接收角'));
 }
 return null;
}
