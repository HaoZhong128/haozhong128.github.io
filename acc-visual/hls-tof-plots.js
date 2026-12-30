import {F,reference,paths,radiusAt,peak,pie} from './hls-tof.js';
import {chart,label,line,dot,blue,teal,violet,orange,navy,grey} from './facility-chart.js';
import {fraction,clamp,lerp} from './hls-time.js';
const colors=[blue,violet,orange],many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1)));
const plot=(a,b,c,title,description,note)=>({title,description,note,svg:a.svg+b+c});
function scan(s,l){
 const e=s.scan.observed,read=s.scan.recorded;
 const pane=(x,w,ticks,caption)=>{
  const X=v=>x+w*(v-ticks[0])/(ticks.at(-1)-ticks[0]),Y=v=>190-v*148;
  let svg=label(x+w/2,238,caption,navy);
  for(const y of [0,.25,.5,.75,1])svg+=line([[x,Y(y)],[x+w,Y(y)]],grey,1)+label(x-9,Y(y)+5,y,navy,'end');
  for(const v of ticks)svg+=label(X(v),213,v);
  const graph=(fn,from,to,c,dash='none')=>line(many(161,t=>{const v=lerp(from,to,t);return [X(v),Y(fn(v))];}),c,2.5,dash);
  return {X,Y,svg,graph};
 };
 const a=pane(49,232,[39.8,39.9,40,40.1,40.2],l('Nominal m/z','标称质荷比'));
 const b=pane(351,319,[9.4,9.7,10,10.4,10.8],l('Photon energy / eV','光子能量 / eV'));
 let svg=a.svg+b.svg+label(48,22,l('One mass peak','同一个质量峰'),navy,'start')+label(343,22,'PIE',navy,'start');
 for(const [edge,c]of [[F.allene,teal],[F.propyne,orange]]){
  svg+=line([[b.X(edge),37],[b.X(edge),190]],c,1.35,'4 4')+label(b.X(edge),22,edge,c);
 }
 svg+=a.graph(m=>peak(m,e),39.8,40.2,blue)+dot(a.X(40),a.Y(read.sum),blue);
 if(s.i===16){
  svg+=b.graph(v=>pie(v).a,9.4,10.8,teal,'6 4')+b.graph(v=>pie(v).b,9.4,10.8,orange,'6 4');
 }
 const measured=s.scan.samples.map(z=>[b.X(z.energy),b.Y(z.sum)]);
 svg+=(measured.length>1?line(measured,blue,2.4):'')+
  measured.filter((_,i)=>i%4===0).map(p=>dot(p[0],p[1],blue,2.1)).join('')+line([[b.X(e),39],[b.X(e),190]],navy,1.3,'3 4')+dot(b.X(e),b.Y(read.sum),blue);
 if(s.i<16){
  svg+=line([[b.X(s.energy),38],[b.X(s.energy),190]],orange,1.5,'3 4');
  svg+=label(656,22,l('MCP','MCP'),navy,'end');
  svg+=dot(670,17,s.scan.closed?5:3,s.scan.closed?teal:grey);
 }
 return {svg,title:l('One mass channel, two onsets','同一个质量通道，两个电离起点'),
  description:s.i===16?l('Blue is the sum. Dashed teal shows allene and orange shows propyne. Matching thresholds suggest an assignment. A quantitative separation requires cross sections.','蓝色是总信号。青色虚线代表丙二烯，橙色虚线代表丙炔。阈值帮助指认组分，定量拆分仍需光电离截面。'):
   l('Orange marks the current exposure. Each point on the blue curve uses the m/z 40 area after the MCP readout, normalised by photon flux. The peak stays at 40.','橙线指示当前曝光。待 MCP 读出后，将 40 号质量峰的面积按光子通量归一化，再向蓝线补入一点。峰位始终为 40。'),
  note:l('Synthetic signals in relative units · NIST thresholds','合成相对信号 · NIST 电离阈值')};
}
export function tofPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a,{i,time:t,ion:q}=s;
 const demo=l('Illustrative geometry and signals','示意几何与模拟信号'),model=l('Piecewise uniform fields · simulated ions','分段匀强电场 · 模拟离子');
 const length=l('Distance / mm','距离 / mm'),time=l('Flight time / μs','飞行时间 / μs');
 if(i>=14)return scan(s,l);
 if(i===0){
  const a=chart([0,100,200,300,400,500,600],[0,.25,.5,.75,1],length,l('Relative heating','相对加热强度'));
  const strength=x=>Math.min(1,Math.sin(Math.PI*clamp(x/600)*.999)*3.1),x=clamp((s.source-F.heater)*1000,0,600);
  return plot(a,a.curve(strength,orange),a.cursor(x,strength(x)),l('Along the heated tube','沿加热管前进'),l('The marker follows a gas sample through a 600 mm heated length. The coloured envelope illustrates the central hot section.','圆点跟随一份样气通过约 600 毫米长的加热区。曲线示意中部的高温区域。'),l('Schematic envelope · no temperature calibration','示意包络 · 未作温度标定'));
 }
 if(i===1){
  const a=chart([-10,0,10,20,30],[-8,-4,0,4,8],l('From cone tip / mm','距锥尖 / mm'),l('Radial section / mm','截面径向位置 / mm'));
  const y=x=>.1+x*Math.tan(12.5*Math.PI/180),x=clamp((s.source+F.tip)*1000,-10,30);
  const outline=[-1,1].map(k=>line([[a.X(0),a.Y(.1*k)],[a.X(30),a.Y(y(30)*k)]],teal,3)).join('');
  return plot(a,outline,a.cursor(x,0),l('A thin quartz tip','薄壁石英尖端'),l('The sampling tip faces the tube outlet across a 10 mm gap. The two walls open at an included angle of 25°. The example uses a 200 μm aperture.','喷嘴尖端与管口相隔 10 毫米。两侧锥壁的夹角为 25°。示例取样口径为 200 微米。'),demo);
 }
 if(i===2){
  const a=chart([-36,-24,-12,0,12,24,36],[-36,-18,0,18,36],'x / mm','z / mm');
  return plot(a,line([[a.X(0),a.Y(-36)],[a.X(0),a.Y(36)]],teal,4)+line([[a.X(-36),a.Y(0)],[a.X(36),a.Y(0)]],orange,3),dot(a.X(s.point[0]*1000),a.Y(0),orange),l('Where the two beams cross','两束相交的位置'),l('Orange follows the VUV light along x. The neutral sample crosses it along z. Ions are guided out of this plane.','橙色光束沿 x 传播，中性样气沿 z 穿过光束，产生的离子沿垂直于此平面的方向被引出。'),demo);
 }
 if(i===3){
  const a=chart([9,9.4,9.8,10.2,10.6,11],[0,.4,.8,1.2,1.6],l('Photon energy / eV','光子能量 / eV'),l('Available excess energy / eV','可分配能量 / eV'));
  const g=e=>Math.max(0,e-F.allene);
  return plot(a,a.curve(g,violet)+line([[a.X(F.allene),44],[a.X(F.allene),193]],teal,1.7,'5 4'),a.cursor(s.energy,g(s.energy),orange),l('Photon energy minus ionisation energy','光子能量减去电离能'),l('The excess is an upper bound on the photoelectron kinetic energy when the product ion can be internally excited.','如果产物离子可能处在内部激发态，这个差值就是光电子动能的上限。'),l('Allene · NIST 9.692 ± 0.004 eV','丙二烯 · NIST 9.692 ± 0.004 eV'));
 }
 if(i>=4&&i<=6){
  const lens=i===4,steer=i===5,x=s.guide*1000;
  const a=chart(lens?[0,20,40,60,80,100]:steer?[85,90,95,100,105]:[100,110,120,130,140],lens?[-5,-2.5,0,2.5,5]:steer?[-2,-1,0,1,2]:[-4,-2,0,2,4],l('Guide axis / mm','导引轴 / mm'),l('Beam section / mm','束流截面 / mm'));
  const offset=x=>steer?1.25*Math.sin(Math.PI*fraction(x,86,104))**2:0;
  const curve=k=>x=>offset(x)+k*radiusAt(x/1000)*1000;
  let part=a.curve(curve(-1),teal)+a.curve(curve(1),teal)+a.curve(offset,blue,1.5);
  if(lens)for(const [y]of F.rings)part+=line([[a.X(1000*y),44],[a.X(1000*y),54]],navy,2);
  if(i===6)for(const k of [-1,1])part+=line([[a.X(111),a.Y(k*.8)],[a.X(111),a.Y(k*4)]],orange,5);
  return plot(a,part,a.cursor(x,offset(x)),lens?l('Fourteen ring positions','十四片环形电极的位置'):steer?l('Steering the beam centre','校正束心'):l('Clear the slit','穿过狭缝'),
   l('Teal marks the beam envelope. Blue follows its centre. The drawing shows electrostatic transport and does not predict emittance or transmission.','青线给出束流边界，蓝线跟踪束心。图中示意静电输运过程，未计算发射度或透过率。'),demo);
 }
 if(i===7){
  const a=chart([0,10,20,30,40,50],[-600,-300,0,300,600],'ns',l('Plate voltage / V','电极电压 / V'));
  const v=x=>{const f=fraction(x,6.75,12.75);return 600*f*f*(3-2*f);};
  return plot(a,a.curve(v,orange)+a.curve(x=>-v(x),blue)+a.curve(()=>0,navy,1.55),a.cursor(clamp(50*s.f+1000*t,0,50),600*s.extract,orange),l('Two edges and one trigger','两个脉冲沿，共用一个触发'),l('The forward pulse and the negative pulse rise together. The plot expands the leading edges. One trigger starts both extraction and time recording.','正负脉冲同步建立。图中展开脉冲前沿，同一个触发信号同时启动抽取与计时。'),l('Illustrative ±600 V edge · 30 kHz trigger','±600 V 示例前沿 · 30 kHz 触发'));
 }
 if(i===8||i===10||i===11){
  const a=i===8?chart([0,1,2,3,4,5,6,7],[0,.2,.4,.6,.8],time,l('Axial position / m','轴向位置 / m')):
   i===10?chart([6,7,8,9,10,11],[-130,-65,0,65,130],time,l('Axial velocity / km/s','轴向速度 / km/s')):
   chart([10,11,12,13,14,15,16.2],[-16,-8,0,8,16],time,l('Separation from violet / mm','相对紫色离子的间距 / mm'));
  const fn=p=>x=>i===8?p.at(x).p[0]:i===10?p.at(x).vx*1000:1000*(p.at(x).p[0]-reference.at(x).p[0]);
  let lines='',dots='';
  paths.forEach((p,j)=>{lines+=a.curve(fn(p),colors[j],2);dots+=dot(a.X(t),a.Y(fn(p)(t)),colors[j],4.5);});
  return plot(a,lines,dots,i===8?l('A lead in the drift','漂移段中出现先后顺序'):i===10?l('The sign of velocity reverses','速度改变方向'):l('The arrival spread shrinks','到达时间差缩小'),
   i===8?l('Blue, violet and orange have axial energies of 2688, 2800 and 2912 eV in the drift. A steeper line means a greater speed.','漂移区蓝、紫、橙三组离子的轴向动能分别为 2688、2800 和 2912 eV。曲线越陡，速度越大。'):
   i===10?l('Each colour crosses zero at its own turning point. A negative velocity means the ion is travelling back.','每种颜色在各自的折返点经过零速。负速度表示离子已经踏上回程。'):
   l('Blue and orange converge on the reference packet near the detector. The time spread uses the earliest and latest of all three arrival times.','接近探测器时，蓝色和橙色离子与参考束包重新会合。时间差取三组中最早和最晚到达时刻之差。'),model);
 }
 if(i===9){
  const a=chart([0,30,60,90,120,150,180],[0,900,1800,2700,3600],l('Depth in mirror / mm','反射镜内深度 / mm'),l('Retarding potential / V','阻滞电势 / V'));
  const h=x=>reference.barrier(F.mirror+x/1000),x=clamp((q.p[0]-F.mirror)*1000,0,180);
  return plot(a,a.curve(h,navy)+line([[a.X(62),44],[a.X(62),193]],teal,1.6,'5 4'),a.cursor(x,h(x)),l('Two slopes of the mirror potential','反射镜电势的两段斜率'),l('The first field removes 1650 eV from each singly charged ion. The gentler second slope gives the faster ions a longer path.','第一级使每个单电荷离子的轴向动能减少 1650 eV。第二级斜率更缓，让快离子能进入更深处。'),model);
 }
 if(i===12){
  const a=chart([0,1,2],[0,.25,.5,.75,1],l('MCP stages crossed','已通过的微通道板层数'),l('Relative electron signal','相对电子信号'));
  const fn=x=>Math.exp(2.9*(x-2));
  return plot(a,a.curve(fn,teal),a.cursor(2*s.gain,fn(2*s.gain)),l('A secondary-electron cascade','二次电子级联'),l('Each impact can release several electrons. The two channel directions make a shallow V, reducing the chance of ions travelling back through both plates.','每次撞壁都可能释放多个电子。两层通道倾斜方向相反，减少离子反向穿过两片板的机会。'),l('Enlarged channels and simulated gain','微孔放大 · 增益示意'));
 }
 const a=chart([39.8,39.9,40,40.1,40.2],[0,.25,.5,.75,1],l('Nominal m/z','标称质荷比'),l('Relative counts','相对计数'));
 return plot(a,a.curve(m=>s.counts*peak(m,10.8),blue),dot(a.X(40),a.Y(s.counts*peak(40,10.8)),blue),l('Accumulate repeated extractions','累积多次抽取的信号'),l('Each pulse reaches the detector before the counter adds its signal. Three pulses build one peak. The flight-time calibration assigns both isomers to the same mass bin.','每次等离子到达探测器，计数器才写入一次信号。三次抽取共同累积一个峰。两种异构体落在同一个标称质量窗。'),l('Synthetic peak width and counts','峰宽与计数为合成示例'));
}
