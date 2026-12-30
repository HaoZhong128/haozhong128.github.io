import {chart,line,dot,label,grey,blue,teal,orange,violet,navy} from './facility-chart.js';
import {kickPositions} from './hls-orbit.js';
import {ease,TAU} from './hls-time.js';
import {T0,width,period,slot,bumpShape,pulse,incoming,offset,xAmplitude,pattern,interval,initial,dt,charges} from './hls-injection.js';
import {outwardMm} from './hls-injection-text.js';

const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const bar=(x,y,w,h,c,attr='')=>'<rect x="'+(x-w/2).toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+w+'" height="'+h.toFixed(2)+'" rx="1.7" fill="'+c+'" '+attr+'/>';
const vertical=(a,x,c)=>line([[a.X(x),41],[a.X(x),193]],c,1.5,'4 4');
export function injectionPlot(id,s,lang='en'){
 if(!s)return null;
 const l=(en,zh)=>lang==='zh'?zh:en;
 const card=(a,body,title,description,note)=>({title,description,note,svg:'<g class="hls-axes">'+a.svg+'</g>'+body});
 const out=l('Outward displacement / mm','向外偏移 / mm');
 const axis=l('Time / s','时间 / s');
 if(id==='bump'||id==='bumpPeak'){
  const a=chart([-6,-4,-2,0,2,4,6],[0,6,12,18,24,30],l('Distance from the straight centre / m','距注入直节中心 / m'),out);
  const ridge=amp=>[-6,...kickPositions,6].map(x=>[a.X(x),a.Y(1e3*bumpShape(x)*amp)]);
  const hardware=many(4,i=>vertical(a,kickPositions[i],grey)+label(a.X(kickPositions[i]),36,'K'+(i+1)));
  const point=dot(a.X(s.s),a.Y(s.amp*bumpShape(s.s)*1e3),blue,6);
  return card(a,hardware+line(ridge(1),teal,1.6,'5 4')+line(ridge(s.amp),blue,3)+point,
   id==='bump'?l('The orbit closes at K4','到 K4 回到原轨道'):l('The flat part reaches 24 mm','凸轨平台升至 24 毫米'),
   l('Blue is the instantaneous orbit. The teal outline marks the peak. The slope changes at each kicker, leaving zero offset and zero slope beyond K4.',
   '蓝线为当前轨道，青绿色虚线为峰值轨道。每块踢铁都改变一次斜率，经过 K4 后，偏移和斜率同时回到零。'),l('Four thin kicks · schematic optics','四次薄透镜偏转 · 示意光学'));
 }
 if(id==='septum'){
  const a=chart([-.42,-.2,0,.2,.4],[0,20,40,60,80,100],l('Path from the septum entrance / m','相对隔板入口的路程 / m'),out);
  const path=d=>outwardMm(incoming(d),d-.2);
  const zone=bar((a.X(0)+a.X(.4))/2,44,a.X(.4)-a.X(0),149,'#e6eff691');
  const show=(y,c)=>dot(a.X(s.phase),a.Y(y),c,5.5);
  return card(a,zone+label(a.X(.2),66,l('Septum field','隔板磁场'))+a.curve(path,orange)+a.curve(()=>24,blue)+vertical(a,s.phase,navy)+show(path(s.phase),orange)+show(24,blue),
   l('An angled approach becomes parallel','入射方向逐渐转平'),
   l('The orange curve follows the incoming beam. The magnetic field begins at zero on the horizontal axis. It gradually reduces the slope to zero while the blue orbit stays at 24 mm.',
   '橙线跟随新束，横轴的零点是隔板磁场入口。橙线的斜率逐渐降到零，蓝线所示的储存束始终保持在外侧 24 毫米处。'),l('Model trajectory · 0.40 m septum','模型轨道 · 0.40 米隔板'));
 }
 if(id==='separate'){
  const X=x=>64+584*x/40;
  const a={svg:label(14,22,l('Centres at the exit','隔板出口的束心'),navy,'start')+label(692,239,out,navy,'end')+
    many(9,i=>line([[X(5*i),41],[X(5*i),193]],grey,1)+label(X(5*i),216,i*5))};
  const x=outwardMm(s.old,s.s),y=outwardMm(s.fresh,s.s),progress=ease(s.f,.08,.91);
  const arm=(v,h,c,t)=>line([[X(0),h],[X(v),h]],c,3)+dot(X(v),h,c,6)+label(X(1),h-12,t,c,'start')+line([[X(v),h],[X(v),121]],c,1.6,'4 4');
  const span=line([[X(x),121],[X(x+(y-x)*progress),121]],violet,3)+dot(X(x+(y-x)*progress),121,violet,4);
  return card(a,arm(x,76,blue,l('Stored · 24 mm','储存束 · 24 mm'))+arm(y,166,orange,l('Incoming · 34 mm','入射束 · 34 mm'))+span+label(X((x+y)/2),111,'10 mm',violet),
   l('A common reference orbit','从同一条闭轨量起'),
   l('Read the two horizontal distances from zero. The violet span marks the gap between beam centres. The two rows are separated on the page for clarity.',
   '两条横线都从零点量起，紫线标出两束中心的间距。上下分行便于比较，实际两束位于同一个水平面内。'),l('Transverse view · centre positions','横截面 · 束心位置'));
 }
 if(id==='kickerFall'){
  const end=width*5e5;
  const a=chart([0,.165,.33,.495,+end.toFixed(3)],[0,6,12,18,24],l('Time since pulse peak / µs','自脉冲峰值起 / µs'),l('Bump at the septum / mm','隔板处凸轨 / mm'));
  const shape=t=>24*pulse(t*1e-6/T0);
  const turns=many(2,i=>vertical(a,T0*1e6*(i+1),grey));
  return card(a,turns+a.curve(shape,blue)+a.cursor(s.turns*T0*1e6,24*s.amp,orange),
   l('The last 0.66 microseconds','脉冲的后 0.66 微秒'),
   l('Time starts at the pulse peak. The two dashed guides mark the first and second returns. By the third return the local bump has vanished.',
   '从踢铁脉冲峰值开始计时。两条灰色虚线标出第一圈和第二圈返回的时刻，到第三圈返回时，凸轨已经消失。'),l('Falling half of a half-sine pulse','半正弦脉冲的下降段'));
 }
 if(id==='betatron'){
  const a=chart([3,5,7,9,11,13,15],[-10,-5,0,5,10],l('Turn after injection','注入后的圈数'),l('Horizontal offset / mm','水平偏移 / mm'));
  const samples=many(13,j=>dot(a.X(3+j),a.Y(1e3*offset(3+j)),3+j<=s.turns?blue:grey,5.2));
  const position=xAmplitude(s.turns)*1e3*Math.cos(TAU*s.phase);
  return card(a,line([[64,a.Y(0)],[648,a.Y(0)]],teal,1.5)+samples+a.cursor(s.turns,position,orange),
   l('One reading per revolution','每圈记录一次'),
   l('The dots are readings on integer turns. A positive value is outward. The orange marker interpolates the phase between samples to make the change of side visible.',
   '圆点是整数圈的读数，正值表示向外。橙点按相位在相邻采样点之间移动，便于看清束心如何从闭轨的一侧移到另一侧。'),l('One station · turn-by-turn samples','固定观测点 · 逐圈采样'));
 }
 if(id==='damping'){
  const a=chart([0,20,40,60,80,100],[-10,-5,0,5,10],l('Elapsed time / ms','经过时间 / ms'),l('Horizontal offset / mm','水平偏移 / mm'));
  const radius=t=>xAmplitude(t*.001/T0)*1e3;
  // Use the same six illustrative phase sweeps as the 3D marker. Only
  // the amplitude envelope evolves according to physical time at this scale.
  const t=s.turns*T0*1e3,y=radius(t)*Math.cos(TAU*s.phase);
  return card(a,a.curve(radius,blue)+a.curve(x=>-radius(x),blue)+a.cursor(t,y,orange),
   l('A slowly shrinking envelope','逐渐收拢的振幅包络'),
   l('The two limits follow exponential damping. Orange shows a phase sample within those limits. Only a few phases are shown over 450,000 turns, so their apparent rate cannot be used to measure the tune.',
   '两条边界按指数规律衰减。橙点是包络内的相位采样。45 万圈中只示意了少量相位变化，不能用画面中的摆动频率推算工作点。'),l('Exponential envelope · sampled phase','指数包络 · 相位抽样'));
 }
 if(id==='buckets'){
  const a=chart([0,9,18,27,36,45],[0,60,120,180,240],l('Elapsed RF periods','经过的射频周期数'),l('Time in one revolution / ns','单圈内时间 / ns'));
  const clock=n=>n*period*1e9,u=s.turns*45;
  const slots=many(45,i=>'<g data-bucket="'+(i+1)+'">'+dot(a.X(i+1),a.Y(clock(i+1)),i+1<=u?blue:grey,4)+'</g>');
  return card(a,a.curve(clock,grey,1.5)+slots+a.cursor(u,clock(u),orange),
   l('A common clock for the ring','储存环的射频时钟'),
   l('Each dot marks another RF period, whether a bunch occupies that bucket or not. One revolution takes about 220.59 ns. Dividing by 45 gives the spacing between adjacent windows.',
   '每过一个射频周期就标出一个点，空桶也占用同样长的时间。一圈约 220.59 纳秒，除以 45 就是相邻两个时间窗口的间隔。'),l('Timing only · no charge scale','时序图 · 不表示电荷量'));
 }
 if(id==='pattern'||id==='select'){
  const choosing=id==='select';
  const a=chart([1,5,10,15,20,25,30,35,40,45],[0,1,2,3,4],l('RF bucket number','射频桶编号'),l('Illustrative charge / nC','示例电荷量 / nC'));
  const gaps=[36,42].map(j=>bar(a.X(j+1.5),44,4*(a.X(2)-a.X(1)),149,'#e6eff688')).join('');
  let occupied=0;
  const train=many(45,j=>{
   const x=a.X(j+1);
   if(!pattern[j]||++occupied>s.bunches)return bar(x,189,7,4,grey);
   const y=a.Y(s.q[j]),c=choosing&&j===slot?orange:j>=39?teal:blue;
   return bar(x,y,8,193-y,c,'data-filled="'+(j+1)+'"');
  });
  // At the fixed septum s=0.2 m, j = slot + 45 * turns (mod 45).
  const crossing=1+((slot+Math.round(45*s.turns))%45+45)%45;
  const cursor=choosing?vertical(a,crossing,orange)+dot(a.X(crossing),a.Y(s.q[crossing-1]),orange,4.8):'';
  return card(a,gaps+train+cursor,choosing?l('Wait for the first of the pair','等短串的第一个束团到达'):l('Two gaps of four buckets','两段各四桶的间隙'),
   choosing?l('The orange bar is bucket 40. The moving guide marks the bucket nearest the injection point. It passes the other buckets and returns to 40 one turn later.',
   '橙柱标出第 40 桶。移动的虚线表示当前最靠近注入点的桶。经过其余各桶，绕行一圈后又回到第 40 桶。'):
   l('Blue marks buckets 1–35 and teal marks 40–41. The shaded gaps occupy 36–39 and 42–45. The bars appear in numerical order to make the layout easy to read.',
   '蓝色对应第 1 至 35 桶，青绿色对应第 40 和 41 桶。两段阴影分别是第 36 至 39 桶和第 42 至 45 桶。显示顺序只用于辨认排布，不代表实际注入次序。'),
   l('2026 fill pattern · simulated charges','2026 年填充排布 · 示例电荷量'));
 }
 if(id==='topup'){
  const a=chart([0,1,2,3],[2.5,2.65,2.8,2.95,3.1,3.25],l('Progress through three pulses','三发脉冲的演示进度'),l('Charge in bucket 40 / nC','第 40 桶电荷量 / nC'));
  const steps=[[a.X(0),a.Y(charges(0)[slot])]];
  for(let k=0;k<3;k++){
   const x=a.X(k+.89);
   steps.push([x,a.Y(charges(k)[slot])],[x,a.Y(charges(k+1)[slot])]);
  }
  steps.push([a.X(3),a.Y(charges(3)[slot])]);
  return card(a,line(steps,blue,2.6)+a.cursor(s.shot+s.p,s.q[slot],orange),
   l('Three equal charge increments','同一个桶，三次等量增长'),
   l('The charge rises only when a pulse is captured. Each 0.18 nC increment adds about 0.816 mA to the ring current. The horizontal spacing represents successive demonstrations of capture.',
   '每次捕获完成时电荷量才增加一级。示例中每级 0.18 纳库，对应环流增加约 0.816 毫安。横轴依次展示三次捕获过程，间距不代表实际重复周期。'),l('Illustrative capture per pulse','单次捕获量为示例值'));
 }
 if(id==='equilibrium'){
  const a=chart([0,40,80,120,160,190],[499,499.25,499.5,499.75,500],axis,l('Ring current / mA','储存环流 / mA'));
  const cycles=[[a.X(0),a.Y(500)]];
  for(let i=0;i<4;i++){
   for(let j=1;j<16;j++)cycles.push([a.X((i+j/16)*interval),a.Y(500*Math.exp(-j*interval/(16*dt)))]);
   const x=a.X((i+1)*interval);
   cycles.push([x,a.Y(initial)],[x,a.Y(500)]);
  }
  return card(a,line(cycles,blue,2.5)+a.cursor(s.time,s.current,orange),
   l('Loss and replenishment','电流衰减与回补'),
   l('A narrow current scale makes the small loss visible. Each vertical step is one refill. The interval follows from the assumed lifetime and captured charge, independent of the earlier three-pulse example.',
   '纵轴只截取 1 毫安的范围，让微小的损失可见。每次竖直上升表示单次回补。间隔由假设的寿命和捕获量算出，与上一段的连续三发示例分开计算。'),l('Simulated current · assumed 8 h lifetime','模拟环流 · 假定寿命 8 小时'));
 }
 return null;
}
