import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SP8,sp8Ring as ring,optics,track,budget,sp8Straights,sp8RF,fill,pulsePower,slip,grating,oscillation,bump,lambda} from './sp8-ring-orbit.js';
import {TAU,clamp,lerp} from './sp8-time.js';
const {C,T,first,rf,phi,period,source,voltage,K}=SP8;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function sp8Plot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const z=l('Ring station / m','环里程 / m'),off=l('Inward offset / mm','向内位移 / mm'),t=l('Time / µs','时间 / µs'),rel=l('Relative signal','相对信号'),a0=l('RF phase / °','射频相位 / °');
 if(i<=3||i===5||i===7||i===10||i===11){
  const all=i===11,a=chart(all?[-14,-10,-6,-2,2,6,10,14]:[0,2,4,6,8,10,12],[-10,0,10,20,30],z,off);
  const x=all?28*u-14:loc;
  return make(a,l('Injection across a DBA','跨越双弯铁单元的注入'),l('Blue follows the stored orbit and orange follows the injected electrons. The reference axis is horizontal.','蓝线表示储存轨道，橙线表示注入电子，横向零线为参考轨道。'),l('Inward positive','朝环内为正'),fixed('inj'+all,()=>a.curve(bump,blue)+path(a,289,q=>[12*q,track(12*q).x],orange)+[-12.58,-3.456,1.656,10.78].filter(t=>all||t>0).map(t=>vline(a,t,-7,23,teal)).join('')),a.cursor(x,bump(x),blue)+(x>=0?point(a,x,track(x).x,orange):''));
 }
 if(i===4||i===6){
  const a=chart([-20,-10,0,10,20],[0,.25,.5,.75,1],off,l('Relative field','相对场强')),x=s.bumped,f=x=>(x/21)**2;
  return make(a,l('A displaced sextupole crossing','偏轴穿过六极磁铁'),l('The slope at the bump is no longer zero. Nearby electrons then experience a linear focusing term.','凸轨处的场斜率偏离零值，让附近的电子感受到线性聚焦项。'),l('Midplane field','水平中面磁场'),a.curve(f,blue),path(a,2,t=>{const y=x+10*t-5;return [y,f(x)+(y-x)*2*x/441]},orange)+a.cursor(x,f(x))+point(a,x+4*Math.sin(TAU*u),f(x+4*Math.sin(TAU*u)),orange));
 }
 if(i===8||i===9||i===13){
  const a=chart([6,9,12,15,18,21,24],[-9,-6,-3,0],z,l('Heading / °','偏角 / °')),f=x=>ring.frame(x).theta*360/TAU;
  return make(a,l('Two equal turns','两次等角偏转'),l('The negative slope means rotation toward the inside of this counterclockwise ring.','负斜率表示朝逆时针储存环的内侧偏转。'),l('One DBA cell','一个双弯铁单元'),a.curve(f,blue),a.cursor(loc,f(loc),orange));
 }
 if(i===12||i===14||i===15||i===16||i===20){
  const near=i===16?sp8Straights.find(q=>q.n===7).s:i===20?sp8Straights.find(q=>q.n===43).s:0;
  const a=chart(near?[-40,-30,-20,-10,0,10,20,30,40]:[0,5,10,15,20,25,30],[0,15,30,45,60,75],near?l('From LSS centre / m','距长直线中心 / m'):l('Within cell / m','单元内位置 / m'),'β / m');
  const from=near||-SP8.O,x=near?-40+80*u:i===15?30*u:loc+SP8.O;
  return make(a,l('Transverse focusing','横向聚焦'),l('Green and violet show interpolated horizontal and vertical beta functions.','绿色和紫色为插值得到的水平与竖直 β。'),l('Reference profiles','参考光学曲线'),fixed('beta'+near,()=>a.curve(q=>optics(q+from).bx,teal,2.4,520)+a.curve(q=>optics(q+from).by,violet,2.4,520)),a.cursor(x,optics(x+from).bx)+point(a,x,optics(x+from).by,violet));
 }
 if(i===17){
  const a=chart([0,90,180,270,360],[-1,-.5,0,.5,1],l('Relative phase / °','相对相位 / °'),'S₃ / S₀'),x=u*360,f=x=>Math.sin(x*TAU/360);
  return make(a,l('Crossed segments','交错偏振段'),l('Two equal orthogonal fields can give opposite helicities as their relative phase changes.','两路等强正交电场的相对相位改变时，可以得到相反的旋向。'),l('Equal amplitudes','等振幅示例'),a.curve(f,teal),a.cursor(x,f(x),orange));
 }
 if(i===18){
  const a=chart([-15,-10,-5,0,5,10,15],[0,200,400,600,800],l('From ID centre / m','距插入件中心 / m'),l('Periods traversed','经过的周期数')),x=30*u-15,f=x=>780*clamp((x+12.48)/24.96);
  return make(a,l('The long undulator at 19LXU','19LXU 的长波荡器'),l('A 32 mm magnetic period repeats 780 times over nearly 25 m.','32 mm 磁周期在接近 25 m 的距离内重复 780 次。'),'L = 24.96 m',a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 if(i===19){
  const a=chart([-12,-6,0,6,12],[-12,-6,0,6,12],l('Relative time','相对时间'),l('Position / m','位置 / m')),x=u*24-12;
  return make(a,l('Head-on laser crossing','激光迎头相遇'),l('The laser in amber approaches the electron in blue. The scattered photon can follow the electron direction.','橙色激光和蓝色电子迎头相遇，散射光子可沿电子原方向前进。'),l('Illustrative crossing','相遇过程示例'),a.curve(x=>x,blue)+a.curve(x=>-x,orange),a.cursor(x,-x,orange)+point(a,x,x,blue));
 }
 if(i===21||i===22||i===35){
  const a=chart([-960,-240,0,240,960],[-250,-125,0,125,250],'X / m','−Z / m'),xy=x=>{const p=ring.at(x);return [p[0]-ring.centre[0],ring.centre[2]-p[2]];};
  return make(a,l('RF stations by quadrant','四个象限的射频站'),l('The stations occupy C02, C14, C26 and C38. Each contains eight cells.','四站位于 C02、C14、C26 和 C38，每站含八只腔。'),l('Relative to ring centre','坐标以环心为原点'),fixed('plan',()=>path(a,693,t=>xy(t*C),blue)+sp8Straights.filter(r=>[2,14,26,38].includes(r.n)).map(r=>{const [x,y]=xy(r.s);return label(a.X(1.64*x),a.Y(.72*y)+4,r.name)+point(a,x,y,teal,3);}).join('')),point(a,...xy(loc),orange,6));
 }
 if(i===23){
  const a=chart([-5,-2.5,0,2.5,5,7.5,10],[0,4,8,12,16],t,off),x=-4.2+14*u,f=x=>12.4*pulsePower(x*1e3);
  return make(a,l('An 8.4 µs injection pulse','8.4 µs 注入脉冲'),l('Injection occurs near the crest. One turn later the pulse has already ended.','注入接近脉冲峰值，绕行一圈后脉冲已结束。'),l('Return after 4.79 µs','4.79 µs 后返回'),a.curve(f,blue)+[0,1,2].map(j=>point(a,j*T*.001,f(j*T*.001),blue)).join(''),a.cursor(x,f(x),orange));
 }
 if(i===24){
  const a=chart([0,8,16,24,32,40],[0,2,4,6,8,10],l('Time / ms','时间 / ms'),l('Amplitude / mm','振幅 / mm')),f=x=>9.3*Math.exp(-x/8);
  return make(a,l('Horizontal damping','水平阻尼'),l('The envelope tracks the amplitude at the injection point over many revolutions.','包络表示多圈之后注入点的振荡幅度。'),l('Compressed time','时间已压缩'),a.curve(f,orange),a.cursor(40*u,f(40*u)));
 }
 if(i===25){
  const a=chart([0,4,8,12,16,20,24],[0,.5,1],l('Time / ns','时间 / ns'),rel),f=x=>Math.exp(-6*Math.sin(Math.PI*x*rf*.001)**2);
  return make(a,l('RF slots and train spacing','射频桶与列车间隔'),l('A blue peak marks each possible bucket. H-mode uses every sixth bucket within its train.','每个蓝峰标出一个可用射频桶。H 模式的列车每隔六个桶放一个束团。'),l('Six RF intervals','六个射频周期'),a.curve(f,blue,2.4,553)+[0,6,12].map(j=>point(a,j*T/SP8.h,1,teal)).join(''),a.cursor(24*u,f(24*u),orange));
 }
 if(i===26||i===27||i===51||i===52){
  const zoom=i===52,a=chart(zoom?[0,100,200,300,400,500]:[0,1000,2000,3000,4000,4800],[0,1,2,3,4,5],l('After the isolated bunch / ns','孤立束团后 / ns'),l('Current per bunch / mA','单束团流强 / mA'));
  const x=(i===26?T:i===27?1486.5:zoom?500:1800)*u;
  return make(a,l('One isolated pulse','一个孤立脉冲'),l('Orange marks the isolated bunch. Green brackets a 20–300 ns observation gate before the following train.','橙色为孤立束团。绿色标出后续列车抵达前 20–300 ns 的观察窗。'),l('H-mode example','H 模式示例'),fixed('train'+zoom,()=>fill.filter(j=>!zoom||j===0).map(j=>vline(a,j*T/SP8.h,0,j?95/154:5,j?blue:orange,j?1.6:4)).join('')+[20,300].map(x=>vline(a,x,0,2,teal)).join('')),a.cursor(x,.147,hot));
 }
 if(i===28||i===33||i===34){
  const zoom=i===33,a=chart(zoom?[26,27,28,29,30,31,32]:[0,240,480,720,960,1200,1440],zoom?[0,.5,1,1.5,2,2.5]:[0,2,4,6,8,10],z,l('Energy / MeV','能量 / MeV')),g=x=>budget(Math.min(x,C-1e-6));
  return make(a,l('Four stations against 88 bends','四站补回 88 处辐射损失'),l('Green follows the cumulative energy gains, violet the dipole losses. The illustrative balance excludes insertion devices.','绿色为累积补能，紫色为弯铁损失。此平衡示例未计入插入件。'),l('Dipole contribution','弯铁辐射项'),fixed('U'+zoom,()=>a.curve(x=>g(x).gain*.001,teal,2.5,1801)+a.curve(x=>g(x).spent*.001,violet,2.5,1801)),a.cursor(loc,s.gain*.001)+point(a,loc,s.spent*.001,violet));
 }
 if(i<=32){
  const a=chart([0,45,90,135,180,225,270,315,360],[-.5,-.25,0,.25,.5],a0,l('Gain per cell / MeV','单腔增益 / MeV')),f=x=>.5*Math.sin(Math.PI*x/180),x=s.r*180/Math.PI;
  return make(a,l('One bell-shaped cell','单只钟形腔'),l('At the falling intersection each cell restores about 278 keV in the dipole-only example.','只计弯铁损失时，每只腔在下降沿交点处补回约 278 keV。'),l('Sine convention','采用正弦约定'),a.curve(f,blue)+a.curve(()=>8.91/32,teal),a.cursor(x,f(x),orange));
 }
 if(i===36||i===37){
  const a=chart([-10,-8,-6,-4,-2,0,2,4,6,8,10],[0,100,200,300,400],l('From BL35 centre / m','距 BL35 中心 / m'),l('RMS size / µm','均方根束宽 / µm')),x=i===36?-10+8*u:s.X;
  return make(a,l('Horizontal and vertical size','源点两向束宽'),l('The green curve includes horizontal dispersion. Violet magnifies the vertical size by twenty.','绿色曲线计入水平色散。紫色将竖直束宽放大二十倍。'),l('Reference optics','参考光学参数'),fixed('size',()=>a.curve(q=>optics(q+source).sx,teal)+a.curve(q=>20*optics(q+source).sy,violet)),a.cursor(x,optics(x+source).sx)+point(a,x,20*optics(x+source).sy,violet));
 }
 if(i<=42||i===44){
  const a=chart([0,5,10,15,20],[-1,-.5,0,.5,1],l('Position within a period / mm','磁周期内位置 / mm'),l('Relative field and angle','归一化磁场和偏角'));
  const x=i===44?20*u:((s.X+2.25)*1000+1e-10)%20,f=x=>Math.cos(TAU*x/20),g=x=>-Math.sin(TAU*x/20);
  return make(a,l('A 20 mm oscillation','20 mm 磁周期'),l('The electron angle in green reaches an extreme each time the vertical field in violet passes through zero.','每当紫色竖直磁场过零，绿色电子偏角达到极值。'),l('One period','一个完整周期'),a.curve(f,violet)+a.curve(g,teal),a.cursor(x,f(x),violet)+point(a,x,g(x),teal));
 }
 if(i===45){
  const a=chart([0,5,10,15,20],[0,22,44,66,88],l('Along one period / mm','单周期内里程 / mm'),l('Light lead / pm','光超前距离 / pm'));
  const f=x=>1e12*slip(x/20);
  return make(a,l('Light slips ahead','光波逐渐超前'),l('The electron advances more slowly along the axis where its transverse angle is largest. The accumulated lead equals one fundamental wavelength.','电子横向偏角最大时，沿轴前进最慢。一周期内，光的累计超前量等于一个基波波长。'),l('Ideal field','理想磁场'),a.curve(f,blue),a.cursor(20*u,f(20*u),orange));
 }
 if(i===43){
  const a=chart([0,.4,.8,1.2,1.6,2],[10,15,20,25,30,35],'K',l('Fundamental / keV','基波能量 / keV')),x=i===43?K*u:2*u,f=x=>1.239841984e-9/lambda(x);
  return make(a,l('Tune the fundamental','调谐基波'),l('For the same 8 GeV energy, a larger deflection parameter reduces the on-axis photon energy.','电子能量固定为 8 GeV 时，增大偏转参数会降低轴上光子能量。'),l('Ideal planar field','理想平面场'),a.curve(f,blue)+a.curve(()=>14.4125,teal),a.cursor(x,f(x),orange));
 }
 if(i===50){
  const a=chart([-2.25,-1.5,-.75,0,.75,1.5,2.25],[0,45,90,135,180,225],l('From BL35 centre / m','距 BL35 中心 / m'),l('Periods traversed','已过周期数'));
  const f=x=>(x+2.25)/period;
  return make(a,l('Through 225 periods','穿过 225 个周期'),l('The electron exits the full array with its original direction. Photons remain on the tangent.','电子通过整列磁铁后回到原来的方向，光子继续沿切线前进。'),l('20 mm per period','每周期 20 mm'),a.curve(f,blue),a.cursor(s.X,f(s.X),orange));
 }
 if(i===46||i===47||i===48){
  const a=chart([14.21,14.31,14.41,14.51,14.61],[0,.25,.5,.75,1],l('Photon energy / keV','光子能量 / keV'),rel),n=s.light.n,f=x=>{const d=x/SP8.photon-1;return Math.abs(d)<1e-9?1:(Math.sin(Math.PI*n*d)/(n*Math.sin(Math.PI*d)))**2;},x=s.light.energy;
  return make(a,l('A narrow interference peak','窄干涉峰'),l('Only the ideal single-electron interference term is shown. The grey line uses all 225 periods. Each curve has unit peak height.','仅计算理想的单电子干涉项，灰线采用完整的 225 个周期，每条曲线均按自己的峰值归一化。'),'N = '+n,fixed('225',()=>a.curve(x=>grating(x/SP8.photon-1),grey,3.8,385)),a.curve(f,blue,2.4,385)+a.cursor(x,f(x),orange));
 }
 if(i===49){
  const a=chart([-30,-15,0,15,30],[12.8,13.4,14,14.6],'θ / µrad',l('Photon energy / keV','光子能量 / keV')),x=s.light.angle*1e6,f=x=>1.239841984e-9/lambda(K,x*1e-6);
  return make(a,l('Select the forward peak','选取前向峰'),l('The fundamental shifts to lower energy away from the undulator axis.','离开波荡器轴线，基波光子能量下降。'),l('Ideal resonance','理想共振关系'),a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 const a=chart([0,2,4,6,8,10,12],[0,40,80,120,160,200],l('From BL35 centre / m','距 BL35 中心 / m'),off),f=x=>{
  const p=ring.at(source+x),o=ring.frame(source);
  return -((p[0]-o.p[0])*o.n[0]+(p[2]-o.p[2])*o.n[2])*1e3;
 };
 return make(a,l('Follow the photon tangent','追踪出光切线'),l('The electron begins bending downstream of the port. Orange follows the straight photon trajectory.','电子在光口下游开始转弯，橙色光子保持直行。'),l('Along the first downstream bend','下游第一块弯铁'),a.curve(f,blue)+a.curve(()=>0,orange),a.cursor(s.X,0,orange)+point(a,s.X,f(s.X),blue));
}
