import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {AR,arRing as ring,arPorts,track,optics,bump,kickerCurrent,budget,oscillation,testPath,resonance} from './ar-ring-orbit.js';
import {grating,profile,topup,refillMA} from './ar-ring.js';
import {TAU,clamp,lerp} from './pf-time.js';
const {C,T,source,wire,converter,br}=AR;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function arPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});

 const z=l('From S2  /  m','距 S2  /  m'),amp=l('Relative amplitude','相对振幅');

 const e=l('Photon energy  /  keV','光子能量  /  keV'),time=l('Time  /  ns','时间  /  ns');
 if(i<=7){
  const a=chart([-10,-5,0,5,10],[0,10,20,30,40],z,l('Outward displacement  /  mm','向外偏移  /  mm'));
  const base=fixed('bump',()=>a.curve(x=>-bump(x),blue,2.8,380)+path(a,138,q=>[q*10,-track(10*q).x],orange)
    +[[-8.976,'K1'],[1.263,'K2'],[9.603,'K3']].map(([x,k])=>vline(a,x,0,39,grey)+label(a.X(x),37,k)).join(''));
  const x=i===7?-8.976+18.58*u:loc;
  return make(a,l('The southwest injection bump','西南注入段的凸轨'),l('Blue follows the circulating beam. Orange follows the injected electrons beyond S2.','蓝线跟随储存束，橙线表示离开 S2 的新电子。'),
   l('Illustrative 25 mm and 38 mm outward offsets at the septum exit.','隔板出口取外移 25 mm 和 38 mm 的示例。'),base,a.cursor(x,-bump(x),teal)+(x>=0?point(a,x,-track(x).x,orange):''));
 }
 if(i===8||i===20||i===30||i===39){
  const a=chart([0,75,150,225,300,377.26],[0,2,4,6,8],z,l('Cumulative energy  /  MeV','累计能量  /  MeV'));
  return make(a,l('West and east RF stations','东西直线的射频站'),l('Blue climbs slowly through two western cavities and four eastern cavities. Orange adds radiation loss in all 56 bends.','蓝线随西侧两腔和东侧四腔逐步上升，橙线累加 56 只弯铁的辐射损失。'),
   l('Equal sharing per cell and per bend, gaps held fixed.','按加速单元和弯铁等分计算，磁隙保持不变。'),fixed('budget',()=>a.curve(x=>budget(x).gain,blue,2.45,970)+a.curve(x=>budget(x).loss,orange,2.2,820)),a.cursor(loc,s.gain)+point(a,loc,s.loss,orange));
 }
 if(i===9||i===49||i===50||i===55){
  const a=chart([0,.5,1,1.5,2,2.5,2.8],[0,10,20,30,40],l('Deflection parameter  K','偏转参数  K'),e);
  const scan=(f,mm,c,h)=>path(a,173,t=>[f*t,resonance(f*t,h,mm/1000)],c);
  const x=(i===9||i===49?1.17:AR.K)*u;
  return make(a,l('Two periods, three spectral bands','两种磁周期，三条共振曲线'),l('Blue is the U20 fundamental. Violet and green are the first and third harmonics of U36.','蓝色表示 U20 基波，紫色与绿色表示 U36 的基波与三次谐波。'),
   l('Planar resonance on axis at 6.5 GeV. Gold marks 11.215 keV.','6.5 GeV 平面轴上共振，金色横线表示 11.215 keV。'),
   scan(1.17,20,blue,1)+scan(2.8,36,violet,1)+scan(2.8,36,teal,3)+a.curve(()=>11.215,orange,1.5),a.cursor(x,i===9||i===49?resonance(x,1,.020):resonance(x,3),hot));
 }
 if(i===10||i===14||i===56||i===57){
  const a=chart([0,1,2,3,4,5,6,7],[0,60,120,180,240],l('From U36  /  m','距 U36  /  m'),l('Gap to tangent  /  mm','距切线  /  mm'));
  const f=x=>Math.hypot(...ring.at(source+x).map((v,k)=>v-ring.at(source)[k]-x*ring.dir(source)[k]))*1e3,x=i>=56?s.X:7*u;
  return make(a,l('The NW14 tangent','NW14 的出光切线'),l('When a bend starts, the stored electron acquires curvature and the uncharged photon continues on the original axis.','电子进入弯铁后开始偏转，光子保持原方向直行。'),
   l('Distance measured at equal path coordinates.','按相同纵向坐标比较间距。'),fixed('nw14',()=>a.curve(f,blue)),a.cursor(x,f(x),orange));
 }
 if(i===11||i===16||i===19||i===54){
  const a=chart([-.03,-.02,-.01,0,.01,.02,.03],[0,.25,.5,.75,1],l('Phase error  /  cycles per period','每周期相位误差  /  周'),l('Relative intensity','相对强度'));
  const n=i===11?95:i===54?79:90,fn=(x,m)=>Math.abs(x)<1e-8?1:(Math.sin(TAU*x*m/2)/(m*Math.sin(TAU*x/2)))**2;
  const x=i===54?s.mismatch:.03*(1-u);
  return make(a,l('Interference over many periods','不同周期的波列干涉'),l('Compare the broader 20-period reference in violet with the narrow peak from the full device.','紫线为 20 周期的较宽参考峰，蓝线为全部周期产生的窄峰。'),
   l('Single-electron interference factor with the peak normalized.','单电子干涉因子，峰值归一化。'),a.curve(t=>fn(t,20),violet)+a.curve(t=>fn(t,n),blue,2.7,361),a.cursor(x,s.field?.power??fn(x,n),orange));
 }
 if(i===12||i===15){
  const a=chart([40,50,60,70,80,90],[0,5,10,15,20,25],z,'βx, βy  /  m');
  return make(a,l('FODO envelopes','FODO 束流包络'),l('The horizontal beta function in blue and the vertical one in violet peak at different lenses.','蓝色水平 β 函数和紫色竖直 β 函数在不同四极铁处达到峰值。'),
   l('Smooth envelopes based on magnet positions.','以四极铁位置构建平滑示意包络。'),a.curve(t=>optics(t).bx,blue)+a.curve(t=>optics(t).by,violet),a.cursor(loc,s.bx)+point(a,loc,s.by,orange));
 }
 if(i===13){
  const a=chart([-2,-1,0,1,2],[-1,-.5,0,.5,1],l('Horizontal offset  /  mm','水平偏移  /  mm'),l('Normalized horizontal kick','归一化水平偏转'));
  const x=4*u-2;
  return make(a,l('The sextupole midplane','六极铁中平面'),l('Offsets of opposite sign receive the same kick. The slope of the curve has opposite signs on the two sides.','两侧等量偏移受到同向偏转，但曲线斜率符号相反。'),
   l('A single polarity with zero vertical offset.','取一种磁极方向和零竖直偏移。'),a.curve(t=>-.25*t*t,blue),a.cursor(x,-.25*x*x));
 }

 if(i===17||i===18){
  const a=chart([-1.2,-.6,0,.6,1.2],[-.24,-.12,0,.12,.24],l('Horizontal angle  /  mrad','水平偏角  /  mrad'),l('Vertical angle  /  mrad','竖直偏角  /  mrad'));
  const f=x=>[1e3*15/AR.gamma*Math.cos(TAU*x),1e3*3/AR.gamma*Math.sin(TAU*x)];
  return make(a,l('Angular sweep of the wiggler','摆动器的角度扫描'),l('Two sinusoidal components offset by a quarter of a cycle trace an ellipse.','两个相差四分之一周期的正弦分量描出椭圆。'),
   l('K = 15 and 3 in the two planes. Axis scales differ.','两方向 K 分别取 15 和 3，坐标轴比例不同。'),path(a,150,f,blue),point(a,...f(u),orange));
 }
 if(i===21||i===22){
  const a=chart([-1200,-600,0,600,1259],[0,.25,.5,.75,1],time,amp);
  return make(a,l('Window for the injection pulse','注入脉冲的时间窗口'),l('The circulating bunch returns after the modeled kicker current has reached zero.','储存束回到注入点时，示例踢铁脉冲已经回零。'),
   l('One 2.4 µs half-sine centred on injection.','以注入时刻为中心的 2.4 µs 半正弦脉冲。'),a.curve(kickerCurrent,blue)+vline(a,T,0,1,orange),a.cursor(s.t,s.g));
 }
 if(i===23){
  const a=chart([0,2.5,5,7.5,10,12.5],[0,.25,.5,.75,1],l('Elapsed time  /  ms','经过时间  /  ms'),amp);
  return make(a,l('Transverse damping','横向振荡阻尼'),l('After one damping time the oscillation amplitude is about 37% of its original value.','经过一个阻尼时间，振幅约为初始值的 37%。'),
   l('Camera motion compresses thousands of turns.','画面压缩了上千圈的过程。'),a.curve(t=>Math.exp(-t/AR.tau),blue)+vline(a,AR.tau,0,1,grey),a.cursor(5*u*AR.tau,s.envelope));
 }

 if(i===24||i===25){
  const a=chart([0,630,1258,1888,2517],[0,.25,.5,.75,1],time,amp);
  const fn=x=>Math.exp(-.5*((x-T*Math.round(x/T))/21)**2),x=s.revolutions*T;
  return make(a,l('One pulse per turn','每圈一个光脉冲'),l('A fixed observation point sees the same bunch at intervals of about 1.258 microseconds.','固定观察点每隔约 1.258 微秒看到同一束团。'),
   l('Pulse widths exaggerated to show the timing.','放大脉宽以便观察脉冲间隔。'),a.curve(fn,blue,2.7,453),a.cursor(x,fn(x),orange));
 }
 if(i===26||i===28){
  const a=chart([-200,-100,0,100,200],[0,100,200,300,400,500],l('Time in bunch  /  ps','束内时间  /  ps'),l('Instantaneous current  /  A','瞬时电流  /  A'));
  const x=400*u-200;
  return make(a,l('An ideal Gaussian pulse','理想高斯电流脉冲'),l('The area under this curve gives 62.9 nC. The peak depends on how tightly the charge is compressed in time.','曲线下方面积对应 62.9 nC，电荷在时间上越集中，峰值越高。'),
   l('Natural rms duration. Finite-current lengthening omitted.','取自然均方根束长，忽略有限电流造成的束团拉长。'),a.curve(profile,blue),a.cursor(x,profile(x),orange));
 }
 if(i===27){
  const a=chart([0,.25,.5,.75,1],[49.7,49.8,49.9,50],l('Refill cycle','补注周期'),l('Current  /  mA','环流  /  mA'));
  return make(a,l('An example top-up cycle','一次补注示例'),l('A small charge packet brings the average current back to its set point.','小电荷束包使平均环流恢复到目标值。'),
   l('0.27 nC captured · +'+refillMA.toFixed(3)+' mA · time compressed.','捕获 0.27 nC，环流增加 '+refillMA.toFixed(3)+' mA，时间已压缩。'),a.curve(topup,blue),a.cursor(s.f,s.current,orange));
 }
 if(i===29||i===48){
  const a=chart([0,75,150,225,300,377],[0,1,2],z,l('Source group','光源分组'));
  const base=arPorts.map(p=>point(a,p.s,p.type==='ID'?1.56:.54,p.type==='ID'?blue:orange,5.6)).join('')+point(a,wire,1,hot);
  return make(a,l('Around PF-AR','沿 PF-AR 看光口'),l('Blue marks insertion devices, orange marks bend sources and red marks the SE2 test line.','蓝点标出插入件，橙点标出弯铁光源，红点标出 SE2 测试线。'),
   l('The two NW14 devices share a port.','两台 NW14 插入件共用一个光口。'),base,vline(a,u*C,0,2,teal));
 }
 if(i>=31&&i<=34){
  const a=chart([1,3,5,7,9,11],[-1,-.5,0,.5,1],l('Accelerating cell','加速单元序号'),l('Relative field','相对电场'));
  const h=Array.from({length:21},(_,j)=>[1+j/2,Math.cos(j*Math.PI/2)]);
  return make(a,l('Alternating periodic structure','交替周期结构'),l('The 11 accelerating fields alternate in sign. The intervening coupling cells lie at nodes in this ideal mode.','11 个加速场正负交替，理想模式下中间耦合单元位于场节点。'),
   l('The moving marks show a common instant.','动态标记显示所有单元在同一时刻的场。'),a.curve(()=>0,grey)+h.map(([x,y])=>vline(a,x,0,y,grey)).join(''),
   h.map(([x,y])=>point(a,x,y*Math.sin(2*TAU*u+.69),!y?grey:y>0?blue:orange,y?5:3)).join(''));
 }
 if(i===35){
  const a=chart([0,60,120,180,240,300,360],[-16,-8,0,8,16],l('Arrival phase  /  °','到达相位  /  °'),l('RF gain  /  MeV','补能  /  MeV'));
  const fn=x=>16*Math.sin(TAU*x/360),x=s.phase*360/TAU;
  return make(a,l('The stable phase','同步稳定相位'),l('The falling slope crosses the turn loss in orange at about 155.4 degrees.','下降段在约 155.4° 处与橙色能损线相交。'),
   l('Total voltage for all six cavities.','六座腔合计电压。'),a.curve(fn,blue)+a.curve(()=>6.66,orange),a.cursor(x,fn(x)));
 }
 if(i>=36&&i<=38){
  const a=chart([0,2,4,6,8,10],[-1,-.5,0,.5,1],l('Mode cycles','振荡周期数'),amp);
  const f=(x,b)=>Math.exp(-b*x)*Math.cos(x*TAU),x=10*u;
  return make(a,l('Damping a higher-order mode','高阶模阻尼'),l('Compare a persistent oscillation in purple with the faster decay in blue when the absorber removes mode energy.','紫线表示持续振荡，蓝线表示吸收器带走模式能量后的快速衰减。'),
   l('Illustrative decay rates.','图中衰减速率为示意值。'),a.curve(t=>f(t,.046),violet,2,410)+a.curve(t=>f(t,.55),blue,2,410),a.cursor(x,f(x,.55)));
 }

 if(i>=40&&i<=42){
  const a=chart([0,1,2,3,4,5,6],[-8,-6,-4,-2,0],l('Offset  /  σx','偏移  /  σx'),l('log₁₀ relative density','相对密度的常用对数'));
  const f=x=>-.5*x*x/Math.LN10,x=i===41?6-.6*u:5.4*u;
  return make(a,l('Sampling a thin halo','取样稀薄束晕'),l('At 5.4 standard deviations a Gaussian predicts a density many orders of magnitude below the core.','按高斯分布估算，距中心 5.4 倍束宽处的密度比束芯低许多数量级。'),
   l('Example profile. Real halo populations can differ.','示例分布，真实束晕粒子数可能不同。'),a.curve(f,blue)+vline(a,5.4,-8,0,hot),a.cursor(x,f(x),orange));
 }
 if(i===43||i===44){
  const a=chart([0,1,2,3,4.3],[0,50,100,150,200,250],l('From wire  /  m','距薄靶  /  m'),l('From the stored beam  /  mm','距储存束  /  mm'));
  const f=x=>Math.hypot(...testPath(x).p.map((v,k)=>v-ring.at(wire+x)[k]))*1000;
  return make(a,l('The photon clears the bend','光子与弯铁轨道分离'),l('The photon travels in a straight line from the halo while the electron core turns away through B-SE2.','光子从束晕沿直线前进，束芯则在 B-SE2 内偏转。'),
   l('The copper converter is approximately 4.3 m from the target.','铜转换靶距薄靶约 4.3 m。'),a.curve(f,blue),a.cursor(s.Z,f(s.Z),orange));
 }
 if(i===45){
  const a=chart([0,1,2,3,4,5],[0,1,2,3,4,5],l('Electron energy  /  GeV','电子能量  /  GeV'),l('Positron energy  /  GeV','正电子能量  /  GeV'));
  const x=1+3*u;
  return make(a,l('Sharing photon energy','分配光子能量'),l('The two lepton energies add to nearly the incident photon energy. Different events divide it differently.','两个轻子的能量之和接近入射光子能量，各次事例的分配比例可以不同。'),
   l('A 5 GeV photon, neglecting nuclear recoil.','取 5 GeV 光子，忽略核反冲。'),a.curve(t=>5-t,blue),a.cursor(x,5-x,orange));
 }
 if(i===46||i===47){
  const a=chart([8,9,10,11,12,13],[-400,-200,0,200,400],l('From target  /  m','距薄靶  /  m'),l('Outward separation  /  mm','向外分离  /  mm'));
  const fn=(x,k)=>-testPath(0).n.reduce((a,t,j)=>a+t*(testPath(x,k).p[j]-testPath(x,0).p[j]),0)*1e3,x=8+5*u;
  return make(a,l('Charge and momentum selection','电荷与动量筛选'),l('At the same momentum, electrons in orange and positrons in violet turn in opposite directions. The photon stays on axis.','相同动量下，橙色电子与紫色正电子向相反方向转弯，光子保持直行。'),
   l('Example curvature through the 6.6 degree dipole.','模型采用 6.6° 偏转示例。'),a.curve(t=>fn(t,1),orange)+a.curve(t=>fn(t,-1),violet)+a.curve(()=>0,blue),a.cursor(x,fn(x,1)));
 }
 if(i===51||i===52){
  const a=chart([0,9,18,27,36],[-160,-80,0,80,160],l('In one period  /  mm','一个磁周期内  /  mm'),l('Tangent angle  /  µrad','切线偏角  /  µrad'));
  const f=x=>1e6*AR.K*Math.sin(TAU*x/36)/AR.gamma,x=s.A?36*(s.A.u%1):36*u;
  return make(a,l('Deflection in one period','一个周期内的偏转'),l('The electron tangent swings through a range of about ±156 µrad.','电子切线在约 ±156 微弧度内摆动。'),
   l('True angular scale. Transverse motion enlarged in the scene.','曲线给出实际角尺度，三维模型放大了横向运动。'),a.curve(f,blue),a.cursor(x,f(x),orange));
 }
 const a=chart([0,.25,.5,.75,1],[0,1,2,3],l('Fraction of one period','磁周期占比'),l('Average slippage  /  wavelengths','平均滑移  /  波长'));
 return make(a,l('Three wavelengths of slip','三个波长的滑移'),l('One fundamental wavelength of slippage equals three wavelengths at the selected harmonic.','滑移一个基波波长，等于滑移所选三次谐波的三个波长。'),
  l('Average axial velocity in the ideal planar field.','采用理想平面场内的平均轴向速度。'),a.curve(t=>t,blue)+a.curve(t=>3*t,violet),a.cursor(u,3*u,orange));
}
