import {geometry as G,injectorLine as L,energyAt,drive,sled,phaseSpace,offsetAt,gunCurrent} from './cls-injector.js';
import {clamp,lerp,smooth,fraction} from './cls-time.js';
import {injectorReading} from './cls-injector-text.js';
const ink='#204860',muted='#516d82',grid='#d7e5ef',blue='#116bc4',teal='#00847e',violet='#794dc0',amber='#c26011',pale='#8faabd';
const q=n=>+n.toFixed(2),each=(a,f)=>a.map(f).join('');
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const text=(x,y,s,c=muted,align='start',size=14,bold=false)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-size:'+size+'px;font-weight:'+(bold?630:440)+'">'+s+'</text>';
const curve=(ps,c=grid,w=1.1,d='none')=>ps.length<2?'':'<polyline points="'+ps.map(p=>p.map(q).join(',')).join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+d+'" fill="none"/>';
const dot=(x,y,c=blue,r=4)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width=".8"/>';
const box=(x,y,w,h,c,r=2)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="'+r+'" fill="'+c+'"/>';
function axes(xs,ys,hor,vert){
 const x=v=>56+387*(v-xs[0])/(xs.at(-1)-xs[0]),y=v=>187-149*(v-ys[0])/(ys.at(-1)-ys[0]);
 const base=text(55,20,vert,ink,'start',14,true)+text(250,235,hor,ink,'middle')+
  each(xs,h=>curve([[x(h),38],[x(h),187]])+text(x(h),209,h,muted,'middle'))+
  each(ys,v=>curve([[56,y(v)],[443,y(v)]])+text(46,y(v)+4,v,muted,'end'));
 return {x,y,base};
}

export function injectorPlot(stage,s,lang='en'){
 const l=(en,zh)=>lang==='zh'?zh:en,rows=injectorReading(stage,s,l);
 if(!rows)return null;
 const panel=(title,description,note,base,plot,stats=rows)=>{
  const info=box(483,9,213,224,'#eaf2f7',11)+each(stats,([name,value,c],i)=>{
   const y=34+72*i;
   return (i?curve([[500,y-18],[678,y-18]],'#ccdee9'):'')+text(500,y,name,muted,'start',13)+text(500,y+27,value,c||[blue,teal,ink][i],'start',18,true);
  });
  return {title,description,note,svg:'<g class="cls-axes">'+base+'</g>'+plot+'<g class="cls-readout">'+info+'</g>'};
 };
 const lineAt=(x,c=pale)=>curve([[x,38],[x,187]],c,1.6);
 const run=(x,y,a,b,fn,c,w=2.5)=>curve(sample(105,t=>{const u=a+(b-a)*t;return [x(u),y(fn(u))];}),c,w);
 if(stage==='gun'){
  const {x,y,base}=axes([0,2,4,6,8], [0,.5,1],l('Time / ns','时间 / ns'),l('Relative current','相对电流'));
  const pulse=u=>gunCurrent(u%2);
  const t=s.gateTime;
  const plot=box(x(.54),38,x(1.46)-x(.54),149,'#e9f3f8')+
   each([0,2,4,6],a=>run(x,y,a,a+2,pulse,a?pale:blue))+
   lineAt(x(t),s.gateOpen?teal:amber)+dot(x(t),y(pulse(t)),s.gateOpen?teal:amber,5)+
   text(x(2.08),58,l('2 ns spacing','约 2 ns 间隔'),ink);
  return panel(l('One pulse every 2 ns','约每 2 ns 一个脉冲'),l('Only the first four pulses are shown. The grid sets their spacing. The 90 kV voltage sets the energy after extraction.','图中仅画出前四个脉冲。栅极控制脉冲间隔，90 kV 电压决定引出后的电子动能。'),l('Illustrative pulse shape','示意电流波形'),base,plot);
 }
 if(stage==='spb'){
  const {x,y,base}=axes([-400,-200,0,200,400],[-2,-1,0,1,2],l('Arrival relative to centre / ps','相对到达时间 / ps'),l('Velocity change · relative','速度改变量 · 相对值'));
  const mod=smooth(fraction(s.s,G.spb-.058,G.spb+.058));
  const plot=curve([[x(-400),y(0)],[x(400),y(0)]],pale)+lineAt(x(0))+
   each([-1,1],sign=>{const p=k=>[x(sign*k*s.width),y(sign*k*mod)],c=sign>0?teal:blue;
    return curve([p(0),p(2)],c,2.4)+each([.35,.65,1,1.35,1.66,1.95],u=>dot(...p(u),c,4));});
  return panel(l('Velocity becomes timing','速度差转化为时差'),l('The SPB tips the line. During the drift, the spread on the horizontal axis shrinks while the velocity difference persists.','预聚束腔使分布倾斜。进入漂移段后，速度差仍在，横轴上的到达时间差逐渐缩小。'),l('Linearized core · spacing enlarged','线性化束核 · 间距已放大'),base,plot);
 }
 if(stage==='fbu'){
  const {x,y,base}=axes([0,.5,1,1.5,2],[-1,0,1],l('A single gun interval / ns','一个枪脉冲间隔 / ns'),l('RF force and selected pulse','射频力与选中的脉冲'));
  const center=5/6,phase=t=>Math.cos(6*Math.PI*(t-center));
  const plot=box(x(2/3),38,x(1)-x(2/3),149,'#e4f3f3')+
    each([0,1,2,3,4,5],i=>run(x,y,i/3,(i+1)/3,phase,i===2?amber:pale,2))+
    run(x,y,center-.1,center+.1,t=>Math.exp(-.5*((t-center)*1000/s.width)**2),blue,3.3)+
    dot(x(center),y(1),blue,4)+curve([[x(center-.001*s.width),y(.61)],[x(center+.001*s.width),y(.61)]],teal,4);
  return panel(l('Six cycles, one bunch','六个周期，一个束团'),l('The blue profile fits into one S-band bucket. The next gun pulse arrives six cycles later.','蓝色脉冲落在一个射频桶内。再过六个 S 波段周期，下一个枪脉冲到达。'),l('Nominal FBU output · 4 MeV','末聚束器标称出口 · 4 MeV'),base,plot);
 }
 if(stage==='acc1'){
  const {x,y,base}=axes([-4,-2,0,2,4],[-1,0,1],l('Cells from nearest cell','相对最近单元的编号'),l('Forward force · relative','向前的力 · 相对值'));
  const mid=Math.round(s.phase),d=s.phase-mid;
  const points=Array.from({length:9},(_,i)=>i-4).filter(u=>u+mid>=0&&u+mid<G.acc[0].n);
  const plot=curve([[x(-4),y(0)],[x(4),y(0)]],pale)+
    run(x,y,-4,4,v=>drive(v,d),pale,1.7)+
    each(points,u=>{const w=drive(u,d),c=w>0?violet:amber;return curve([[x(u),y(0)],[x(u),y(w)]],c,6)+dot(x(u),y(w),c,4);})+
    lineAt(x(d),blue)+dot(x(d),y(1),blue,5.5);
  return panel(l('One crest, three cells','一个波长跨三格'),l('Bars mark the field acting on an electron at each cell. The blue marker moves with the accelerating crest.','每根竖线代表该单元对电子的作用力。蓝色标记随波峰移动。'),l('Moving window · 120° per cell','跟随窗口 · 每格 120°'),base,plot);
 }
 if(stage==='sled'){
  const {x,y,base}=axes([0,1,2,3.3,4.5],[0,1,2,3,4,5],l('Time in RF pulse / µs','射频脉冲时刻 / µs'),l('RF output / incident power','输出功率 / 入射功率'));
  const plot=box(x(3.3),38,x(4.5)-x(3.3),149,'#fff0d9')+
    curve([[x(0),y(1)],[x(4.5),y(1)]],pale,2,'5 4')+
    run(x,y,0,4.5,t=>sled(t).power,amber,2.3)+
    run(x,y,0,s.clock,t=>sled(t).power,blue,3.2)+lineAt(x(s.clock),teal)+dot(x(s.clock),y(s.input.power),blue,5)+
    text(x(3.21),53,l('Phase jump','相位跳变'),ink,'end');
  return panel(l('Shorter and stronger','压短并提高峰值'),l('Before the jump, energy builds up inside the cavities. The output briefly exceeds the incident power as the cavities discharge.','相位突跳前，两腔逐步储能。放能时，输出功率短暂超过入射功率。'),l('Simulated resonator response','谐振腔响应模拟'),base,plot);
 }
 if(stage==='linac'){
  const {x,y,base}=axes([0,5,10,15,21],[0,50,100,150,200,250],l('Distance from gun / m','距电子枪 / m'),l('Kinetic energy / MeV','动能 / MeV'));
  const plot=each(G.acc,(v,j)=>box(x(v.a),38,x(v.b)-x(v.a),149,'#e5eff5')+text(x((v.a+v.b)/2),77,'ACC'+(j+1),ink,'middle'))+
   curve([[56,y(250)],[443,y(250)]],amber,1.8,'5 4')+text(x(19.9),55,l('Design · 250 MeV','设计 · 250 MeV'),amber,'end')+
   run(x,y,0,21,energyAt,pale)+run(x,y,0,s.s,energyAt,blue,3.2)+dot(x(s.s),y(s.energy),blue,5);
  return panel(l('Where energy is added','在哪些段增能'),l('Three copper structures supply the main gain. The flat intervals contain diagnostics, drifts and magnets.','三段铜制加速管提供主要能量增益。平段对应诊断、漂移和磁聚焦段。'),l('Intermediate gains are illustrative','中间能量分配为示意'),base,plot);
 }
 if(stage==='diagnose'){
  const {x,y,base}=axes([-4,-2,0,2,4],[-2,-1,0,1,2],l('Horizontal position / mm','水平位置 / mm'),l('Vertical position / mm','竖直位置 / mm'));
  const seen=s.recorded,offset=.22,dy=-.14;
  const plot=curve([[56,y(0)],[443,y(0)]],pale)+lineAt(x(0))+
   (seen?each(sample(134,t=>t),(t,j)=>{
    const r=Math.sqrt(-2*Math.log(.007+.991*t)),a=2.4*j;
    return dot(x(offset+.864*r*Math.cos(a)),y(dy+.427*r*Math.sin(a)),t>.57?teal:blue,2.6);
   })+dot(x(offset),y(dy),amber,4.6):
   text(x(0),59,l('Awaiting pulse','等待脉冲'),ink,'middle'))+
   box(56,218,387*smooth(fraction(s.f,0,.56)),3,teal);
  return panel(l('An intercepting measurement','拦截式测量'),l('The camera holds the last recorded frame after the screen retracts. The dot at the centre marks the beam centroid.','荧光屏撤出后，仍保留上一次采集的图像。中心的橙点标记束斑质心。'),l('Synthetic screen exposure','合成束斑图像'),base,plot);
 }
 if(stage==='ecs'||stage==='rotate'){
  const {x,y,base}=axes([-40,-20,0,20,40],[-1.5,-.75,0,.75,1.5],l('Arrival relative to centre / ps','相对到达时间 / ps'),l('Energy error / %','相对能偏 / %'));
  const coord=(u,v,z=s.s)=>{const p=phaseSpace(z,u,v);return [x(p.t),y(p.delta)];};
  const ellipse=z=>sample(82,t=>coord(Math.cos(t*2*Math.PI),Math.sin(t*2*Math.PI),z));
  const plot=curve([[56,y(0)],[443,y(0)]],pale)+lineAt(x(0))+curve(ellipse(stage==='ecs'?22:27.5),pale,2,'5 3')+
   each(sample(82,t=>1.74*Math.sqrt(t)),(r,j)=>{
    const u=r*Math.cos(j*2.4);return dot(...coord(u,r*Math.sin(j*2.4)),u>.22?violet:u<-.22?teal:blue,2.6);
   })+curve(ellipse(s.s),ink,1.65)+each([-1,0,1],u=>dot(...coord(u,0),u>0?violet:u<0?teal:blue,5));
  return stage==='ecs'?panel(l('A shorter path arrives early','短路径先到'),l('The horizontal spread grows while the energy spread stays constant. Violet moves to earlier times on the left.','时间差在增大，能散保持不变。紫色电子向左移，代表更早到达。'),l('Synthetic phase space · ±1σ contour','模拟相空间 · 1σ 轮廓'),base,plot):
   panel(l('Exchange time for energy precision','以时间差换取更小能散'),l('The same particles keep their arrival times across the thin-gap approximation. The RF reduces their vertical spread.','将射频段等效为薄间隙，电子的到达时间坐标保持不变，能量方向的分布被压窄。'),l('Illustrative input · 0.15% rms output','入口为示意 · 出口 0.15% rms'),base,plot);
 }
 if(stage==='rise'){
  const {x,y,base}=axes([30,45,60,75,90,100],[-7,-5,-3,-1,0],l('Along the line / m','沿束线里程 / m'),l('Height relative to rings / m','相对双环的高度 / m'));
  const Y=z=>L.at(z)[1],under=G.entryEnd-24.9-L.at(G.entryEnd)[2];
  const plot=curve([[56,y(0)],[443,y(0)]],teal,2.1)+
   box(x(under)-11,y(0)-3,22,9,ink)+text(x(under)-10,62,l('Storage ring','储存环'),ink,'end')+
   run(x,y,30,100,Y,pale)+run(x,y,30,s.s,Y,blue,3.4)+dot(x(s.s),y(Y(s.s)),blue,5.2);
  return panel(l('Two changes of level','两次改变束流高度'),l('The profile shows the vertical plane. The horizontal bends seen from above do not change the height.','这里沿束线展开高度变化。从上方看到的水平转弯不会改变束流高度。'),l('Intermediate slopes are schematic','中间坡度和位置为示意'),base,plot);
 }
 if(stage==='capture'){
  const {x,y,base}=axes([0,1,2,3,4], [0,10,20,30,40,50],l('From septum centre / m','距切割磁铁中心 / m'),l('To booster orbit / mm','距增强器闭轨 / mm'));
  const p=clamp(s.s-G.septum,0,3.9),off=t=>Math.abs(1000*offsetAt(t+G.septum));
  const plot=run(x,y,0,3.9,off,pale)+run(x,y,0,p,off,blue,3.4)+
   lineAt(x(3.533),teal)+dot(x(p),y(off(p)),blue,4.5)+
   text(x(3.39),54,l('Kicker','快踢'),ink,'end')+
   box(x(3.6),y(42),11,y(0)-y(42),grid)+box(x(3.6),y(42*s.pulse),11,y(0)-y(42*s.pulse),violet);
  return panel(l('First pass only','只在首圈踢束'),l('The violet bar follows the kicker field. It falls in under 190 ns, before the same electrons return about 342 ns later.','紫条跟随快踢场变化。场在不到 190 ns 内回落，早于约 342 ns 后同一批电子再次到达。'),l('Short bends and pulse shape are schematic','短弯铁和脉冲波形为示意'),base,plot);
 }
 return null;
}
