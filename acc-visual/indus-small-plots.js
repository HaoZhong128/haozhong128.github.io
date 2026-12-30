import {chart,dot,label,line,grey,teal,violet,blue,navy,orange} from './facility-chart.js';
import {smallRing as R,smallGeometry as G,smallLine as L,smallPort as P,smallShift,smallEnvelope,smallPulse} from './indus-small.js';
import {TAU,rad} from './indus-time.js';
const dt=G.spacing/G.speed;
const put=(a,x,y,c,r=5)=>dot(a.X(x),a.Y(y),c,r);
const v=(a,x,c=grey)=>line([[a.X(x),43],[a.X(x),193]],c,1.4,'4 4');
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const make=(title,description,note,M,draw)=>({title,description,note,svg:'<g>'+M+'</g>'+draw});
function matching(s,l){
 const a=chart([0,1,2,3,4],[0,1,2,3,4],l('From branch dipole / m','距分支弯铁 / m'),l('RMS width / mm','均方根宽度 / mm'));
 const axes=a.svg+v(a,L.quads[0].s)+v(a,L.quads[1].s)+label(502,22,'σₓ',teal)+label(568,22,'σᵧ',violet);
 return make(l('A pair of focusing lenses','两块四极铁怎样改变束流尺寸'),
  l('At each magnet the two widths change slope in opposite ways. Propagation between the lenses lets these small angle changes alter the beam size.','在每块磁铁处，两条曲线的斜率向相反方向变化。在两块磁铁之间的漂移段，小小的角度变化逐渐改变束流尺寸。'),
  l('TL2 branch · illustrative thin-lens optics and enlarged transverse spread','TL2 支线 · 薄透镜光学参数为示例，横向尺寸已放大'),
  axes,a.curve(x=>smallEnvelope(x),teal)+a.curve(x=>smallEnvelope(x,-1),violet)+a.cursor(s.u,smallEnvelope(s.u),teal)+put(a,s.u,smallEnvelope(s.u,-1),violet));
}
function septum(s,l){
 const a=chart([3.5,3.8,4,4.2,4.4,4.6],[0,5,10,15,20],l('From branch dipole / m','距分支弯铁 / m'),l('Change of heading / °','方向变化 / °'));
 const turn=x=>Math.atan2(L.dir(x)[2],L.dir(x)[0])/rad;
 return make(l('A bend on the incoming side','隔板外侧的弯转'),
  l('The incoming trajectory turns through 18.3° between the dotted edges. The nominal field on the circulating side of the blade is close to zero.','虚线之间，注入束转过 18.3°。隔板另一侧的循环束通道内，这块磁铁产生的场近似为零。'),
  l('RRCAT 0.8377 T septum · ideal field boundary and fitted beam offset','RRCAT 隔板场强 0.8377 T · 理想磁场边界，入射偏移经拟合'),
  a.svg+v(a,G.drift,orange)+v(a,L.C,orange),a.curve(turn,blue,2.9)+a.cursor(s.u,turn(s.u),teal));
}
function pair(s,l){
 const a=chart([0,8,16,24,32],[-10,-5,0,5,10],l('After first entry / ns','首束入环后 / ns'),l('Distance past S1 / m','相对 S1 路程 / m'));
 const t=s.s/G.speed;
 return make(l('The same spacing maps to half the ring','输运线上的间距正好对应半圈'),
  l('Below zero the trailing bunch is still in TL2. When the blue point reaches S3, the teal one crosses zero at S1. Both follow the same route.','零线以下表示次束仍在 TL2 中。蓝点到达 S3 时，青绿色点恰在 S1 越过零线。两束电子沿同一条路线前进。'),
  l('Kinematic model · speed approximated by c and path referenced to the S1 exit','运动学示意 · 速度近似为光速，以 S1 隔板出口为零点'),
  a.svg+line([[64,a.Y(0)],[648,a.Y(0)]],navy,1.3)+v(a,dt,orange)+label(575,29,'S3 / S1',orange),
  a.curve(x=>G.speed*x,blue)+a.curve(x=>G.speed*x-G.spacing,teal)+a.cursor(t,s.s,blue)+put(a,t,s.s-G.spacing,teal));
}
function kicker(s,l){
 const a=chart([-10,0,20,40,60,80,100],[0,25,50,75,100],l('From peak / ns','相对峰值时刻 / ns'),l('Relative kick / %','相对踢角 / %'));
 let axes=a.svg,draw=a.curve(t=>100*smallPulse(t),violet,2.9);
 for(let j=0;j<=3;j++){
  const t=j*dt,c=j%2?teal:blue;
  axes+=v(a,t)+label(a.X(t),28,j%2?l('Teal','青绿束'):l('Blue','蓝束'),c);
  draw+=put(a,t,100*smallPulse(t),t<=s.t?c:grey,5.9);
 }
 return make(l('Sample a decaying magnetic field','依次采样正在衰减的磁场'),
  l('The blue bunch samples the peak. The next sample, 31.6 ns later, is about 77% as large. Pale points are future passages of the same two bunches.','蓝色束团经过磁场峰值。再过 31.6 ns，青绿色束团遇到的场强约为峰值的 77%。浅色点是这两束接下来再次经过的时刻。'),
  l('S3 · last 10 ns of a 1.2 µs rise, exponential tail with τ = 120 ns','S3 · 只显示 1.2 µs 上升段的最后 10 ns，随后按 120 ns 时间常数指数衰减'),
  axes,draw+a.cursor(s.t,s.kick*100,orange));
}
function decay(s,l){
 const a=chart([0,80,160,240,320,400],[-25,-12.5,0,12.5,25],l('After first kick / ns','首束受踢后 / ns'),l('Radial offset / mm','径向偏移 / mm'));
 let axes=a.svg,draw='';
 for(let j=0;j<2;j++){
  const col=j?teal:blue,x=t=>1000*smallShift(G.kicker+G.speed*t-j*G.spacing,j);
  axes+=label(490+j*103,22,j?l('Second','次束'):l('First','首束'),col);
  draw+=a.curve(x,col,2.23,300)+put(a,s.t,x(s.t),col,5.5);
  for(let n=j;n*dt<=400;n+=2)draw+=put(a,n*dt,x(n*dt),col,3.7);
 }
 return make(l('A change in angle at every S3 passage','束团每次通过 S3 时都会改变方向'),
  l('Dots mark kicks. Each changes the slope of the trajectory. The first few turns leave a residual oscillation. The 3D view then skips ahead to the later damped orbit.','圆点表示经过踢磁铁的时刻，每次受踢都会改变轨迹斜率。最初几圈仍有残余振荡。三维动画随后跳到振荡已明显衰减的储存阶段。'),
  l('Constant β model · Qₓ = 1.55 and a 13 mrad peak example. This graph ends before the time skip.','恒定 β 模型 · 示例 Qₓ = 1.55，峰值踢角 13 mrad。曲线停在时间跳转之前。'),
  axes,draw+v(a,s.t,orange));
}
function rf(s,l){
 const a=chart([0,6,12,18,24,30,36,40],[-1,-.5,0,.5,1],l('Relative time / ns','相对时刻 / ns'),l('Gap voltage / peak','相对腔压'));
 const t=.68/G.speed,V=x=>Math.cos(TAU*(x-t)/dt);
 return make(l('The gap field repeats between arrivals','下一束到来时，腔场重回原相位'),
  l('Two RF periods fit into one turn. At the two dotted arrival times the bunches see the same voltage. The ideal dipole loss is about 3.64 keV per turn.','每圈对应两个射频周期。两条竖虚线标出两束到达的时刻，它们看到的腔压相同。理想弯铁辐射损失约为每圈 3.64 keV。'),
  l('Crest shown for clarity · the actual phase depends on the cavity voltage','为清楚展示而选用波峰 · 实际相位取决于腔压'),
  a.svg+v(a,t,blue)+v(a,t+dt,teal),a.curve(V,violet)+put(a,t,1,blue)+put(a,t+dt,1,teal)+a.cursor(s.rfTime,s.rfVoltage,orange));
}
function storage(s,l){
 const pos=([x,,z])=>[214+30*(x-R.centre[0]),121+30*(z-R.centre[2])];
 let axes=line(seq(265,q=>pos(R.at(q*R.C))),grey,5);
 for(let j=0;j<4;j++){
  const q=G.bends[j],p=pos(R.at(j*R.C/4));
  axes+=line(seq(39,f=>pos(R.at(q.s+(f-.5)*q.L))),blue,4.7);
  axes+=label(214+1.32*(p[0]-214),125+1.32*(p[1]-121),'S'+(j+1),navy);
 }
 axes+=label(387,66,l('4 combined-function bends','4 块联合功能弯铁'),blue,'start')+
  label(387,108,l('16 quadrupoles','16 块四极铁'),navy,'start')+label(387,150,l('8 sextupoles','8 块六极铁'),teal,'start')+
  label(387,192,l('2 occupied buckets','2 个有束射频桶'),violet,'start');
 return make(l('Two bunches in opposite straights','两个束团相隔半圈运行'),
  l('The markers move counterclockwise. The front bunch returns to S1 after 63.2 ns. The other passes S1 halfway between consecutive returns.','两个标记逆时针运行。首束大约每隔 63.2 ns 回到 S1 一次，次束在两次回返的正中时刻经过 S1。'),
  l('18.96 m · fitted magnet positions. The reference stored current requires repeated injection.','周长 18.96 m · 磁铁位置经拟合。参考储存流强需要多次注入累积。'),
  axes,s.bunches.map(({j,p})=>dot(...pos(p),j?teal:blue,6.9)).join(''));
}
function tangent(s,l){
 const a=chart([-.3,0,.3,.6,.9],[0,100,200,300,400],l('Path from emission / m','相对发光点路程 / m'),l('Inward distance / mm','向环内偏移 / mm'));
 const x=s.lightDistance,y=z=>{
  const q=R.at(P.s+z);
  return 1000*((q[0]-P.p[0])*P.d[2]-(q[2]-P.p[2])*P.d[0]);
 };
 return make(l('A photon follows the tangent','光子沿瞬时切线直行'),
  l('Blue shows the electron distance from the original tangent. The violet photon stays on it. The port angle is measured from the entrance of this 90° bend.','蓝线表示电子相对原切线向环内偏移的距离。紫色光子一直沿切线前进。出光口角度从这块 90° 弯铁的入口起算。'),
  l('Representative 50° take-off · axes use different scales','示例选用 50° 出光口 · 两轴比例不同'),
  a.svg+v(a,0),a.curve(y,blue)+line([[a.X(0),a.Y(0)],[a.X(.9),a.Y(0)]],violet,2.7)+a.cursor(x,y(x),blue)+(x>=0?put(a,x,0,violet):''));
}
function vuv(s,l){
 const a=chart([0,1,2,3,4,4.6],[-10,-5,0,5,10],l('From light port / m','距出光口 / m'),l('Transverse position / mm','横向位置 / mm'));
 let axes=a.svg,draw='',x=s.lightDistance;
 for(const sign of [-1,1]){
  for(const z of G.stops)axes+=line([[a.X(z),a.Y(10*sign)],[a.X(z),a.Y(sign*G.halfGap)]],navy,6);
  for(const [angle,last,col]of [[8,G.stops[0],orange],[1,P.L,violet]]){
   const end=Math.min(last,x);
   draw+=line([[a.X(0),a.Y(0)],[a.X(end),a.Y(sign*angle*end)]],col,2.5);
   if(x<=last)draw+=put(a,end,sign*angle*end,col,4.3);
  }
 }
 return make(l('Limit the angles that reach the experiment','光阑限制能进入实验区的角度'),
  l('With the same 150 nm wavelength, the orange rays strike the first jaws. The violet rays clear both apertures. Wavelength selection is a separate optical step.','同为 150 nm 的光，橙色射线被第一处光阑挡住，紫色射线则能通过两处光阑。选取波长还需要另外的分光元件。'),
  l('Illustrative ±1 and ±8 mrad rays · wavelength in the 105–300 nm HRVUV range','示例射线取 ±1 和 ±8 mrad · 波长位于 HRVUV 的 105–300 nm 范围内'),
  axes,draw+v(a,x,teal));
}
const plots=[matching,septum,pair,kicker,decay,rf,storage,tangent,vuv];
export function smallPlot(id,s,lang='en'){return plots[s.i](s,(en,zh)=>lang==='zh'?zh:en);}
