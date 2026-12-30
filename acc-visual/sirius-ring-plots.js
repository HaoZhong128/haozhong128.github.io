import {chart,label,line,dot,blue,teal,orange,grey,hot,navy,violet} from './facility-chart.js';
import {SIRIUS,siriusRing as ring,track,optics,budget,kick,beamSize,fieldAt,KAt,resonance,grating,slippage,angleEnergy,oscillation} from './sirius-ring-orbit.js';
import {turnOffset,damping,storedCurrent,pulseCurrent,feedForward} from './sirius-ring.js';
import {TAU,clamp,lerp} from './sirius-time.js';
const {C,T,cell,source,nlk,bc,gamma,period,gap,K}=SIRIUS;
const point=(a,x,y,c=teal,r=5.1)=>dot(a.X(x),a.Y(y),c,r);
const path=(a,n,fn,c=blue,w=2.35)=>line(Array.from({length:n},(_,i)=>{
 const [x,y]=fn(i/(n-1));return [a.X(x),a.Y(y)];
}),c,w);
const vline=(a,x,y,u,c=grey,w=1.7)=>line([[a.X(x),a.Y(y)],[a.X(x),a.Y(u)]],c,w);
const cache=new Map();
function fixed(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key);}
export function siriusPlot(id,s,lang='en'){
 const {key,i,u,v,loc}=s,l=(en,zh)=>lang==='zh'?zh:en;
 const make=(a,title,description,note,base,marks)=>({title,description,note,svg:'<g>'+a.svg+base+'</g>'+marks});


 const z=l('Ring station / m','环里程 / m'),rel=l('Relative signal','相对信号'),t=l('Time / µs','时间 / µs'),e=l('Photon energy / keV','光子能量 / keV'),off=l('Inward displacement / mm','向内位移 / mm');
 if(i<=3){
  const a=chart([0,1,2,3,4,5],[0,5,10,15,20],z,off);
  const base=fixed('inj',()=>a.curve(x=>track(x).x,orange,2.8,144)+a.curve(()=>0,blue)
    +[[3.1957,'D'],[nlk,'NLK']].map(([x,k])=>vline(a,x,0,20,grey)+label(a.X(x),37,k)).join(''));
  return make(a,l('Approach the stored beam','靠近储存束'),l('Blue is the stored orbit. Orange is the 2016 design example.','蓝色为储存轨道，橙色为 2016 年设计注入示例。'),l('The dipole D is idle. A thin nonlinear kick changes the slope.','D 踢铁关闭，等效薄非线性踢铁改变斜率。'),base,a.cursor(loc,s.x,orange)+point(a,loc,0,blue));
 }
 if(i<=7){
  const a=chart([-14,-7,0,7,14],[0,1,2,3],off,l('Kick / mrad','偏转 / mrad')),x=i===6?s.x:lerp(-14,14,u);
  return make(a,l('Eight-wire field profile','八导线磁场分布'),l('A broad shoulder near 9 mm lets the new beam receive a nearly uniform kick.','约 9 mm 附近的宽峰让新束受到较均匀的偏转。'),l('Wire placement is illustrative. Strength matched at the incoming centroid.','导线位置为示意，按入射束心匹配强度。'),a.curve(x=>kick(x),teal)+point(a,0,0,blue)+point(a,SIRIUS.xN,2.84,orange),a.cursor(x,kick(x),hot));
 }
 if(i===8){
  const a=chart([-1.8,-.9,0,.9,1.8],[0,.5,1],t,rel),fn=pulseCurrent,x=1.8*u;
  return make(a,l('A pulse shorter than the return time','回旋前脉冲回零'),l('Time zero marks the kick. The vertical marker shows the next turn.','零时刻表示脉冲峰值，竖线标出下次回旋时刻。'),l('Design half-sine waveform with 1.64 µs fall time.','半正弦设计波形，下降时间 1.64 µs。'),a.curve(fn,blue)+vline(a,T/1000,0,1,orange),a.cursor(x,fn(x),teal));
 }
 if(i===9){
  const a=chart([-10,-5,0,5,10],[0,.25,.5,.75,1],off,rel),x=lerp(-10,10,u),b=x=>.5+x/24;
  return make(a,l('Opposed button signals','位置探头的差分信号'),l('One side gains signal as the opposite side loses it.','一侧信号增强，另一侧信号减弱。'),l('Illustrative linear response of the difference divided by the sum.','用差值除以总和得到线性响应示例。'),a.curve(b,blue)+a.curve(x=>1-b(x),orange),point(a,x,b(x),blue)+point(a,x,1-b(x),orange));
 }
 if(i===12||i===15||i>=17&&i<=20){
  const m=i===12?SIRIUS.B[0]:i===15?SIRIUS.B[1]:SIRIUS.B[2],a=chart([-.8,-.4,0,.4,.8],[0,1,2,3,4],l('From bend centre / m','与弯铁中心距离 / m'),l('Dipole field / T','弯铁场强 / T'));
  const x=clamp(loc-m.s,-.8,.8),fn=x=>ring.frame(m.s+x).field;
  return make(a,m.family+l(' field along the orbit',' 轴向磁场分布'),l('Each step is one magnetic field slice. The peak is strongest in BC.','每一级对应一个磁场分片，最高峰位于 BC。'),l('Transverse field in the SI lattice model.','SI 磁格模型中的横向磁场。'),fixed(m.family,()=>a.curve(fn,blue,2.53,801)),a.cursor(x,fn(x),orange));
 }
 if(i<=23){
  const a=chart([0,5,10,15,20,25,30],[0,10,20,30],z,'βₓ · βᵧ · 200ηₓ / m');
  return make(a,l('Linear optics in cell 01','第一单元的线性光学'),l('Blue and purple show βₓ and βᵧ. Orange shows dispersion multiplied by 200.','蓝色与紫色分别表示水平和垂直 β，橙色表示放大 200 倍的色散。'),l('Periodic solution using sector bends and quadrupoles.','按扇形弯铁和四极铁计算周期解。'),fixed('optics',()=>a.curve(q=>optics(q).bx,blue,2.3,321)+a.curve(q=>optics(q).by,violet,2.3,321)+a.curve(q=>200*optics(q).eta,orange,2.3,321)),a.cursor(loc,s.bx,blue)+point(a,loc,s.by,violet)+point(a,loc,200*s.eta,orange));
 }
 if(i===24||i===38||i===39){
  const a=chart([-90,-45,0,45,90],[0,45,90,135,180],l('Horizontal / m','水平 / m'),l('Plan depth / m','俯视纵深 / m'));
  const base=fixed('ring',()=>path(a,437,f=>{const p=ring.at(C*f);return [p[0],170-p[2]];},blue));
  const p=ring.at(loc);
  return make(a,l('Twenty five-bend cells','二十个五弯单元'),l('The marker follows the reference electron clockwise.','标记沿顺时针方向跟随参考电子。'),l('Horizontal coordinates expanded to display the straight sections.','横向比例展宽以辨认直段。'),base,point(a,p[0],170-p[2],orange,6));
 }
 if(i===25){
  const a=chart([-14,-10.5,-7,-3.5,0],[-10,-5,0,5,10],l('To injection / m','距注入点 / m'),off);
  const x=s.s-C,fn=z=>track(C+z).x;
  return make(a,l('Returning to the septum','再次到达隔板'),l('The captured bunch reaches the septum at a different offset.','捕获后的束团以不同偏移量回到隔板位置。'),l('First traversal of the storage ring.','首次绕行储存环。'),fixed('return',()=>a.curve(fn,blue,2.4,257)),a.cursor(x,fn(x),orange));
 }
 if(i===26){
  const a=chart([0,4,8,12,16,20],[-10,-5,0,5,10],l('Turn number','圈数'),off),x=u*20;
  const sample=t=>track(C*(1+t)).x;
  return make(a,l('Turn-by-turn position','逐圈采样位置'),l('The sampled orbit oscillates at the fractional tune.','轨道采样值按工作点小数部分振荡。'),l('Thin kick followed by a first-order map. Turn zero is the first return.','薄踢铁后使用一阶传输矩阵，零点为首次回到注入点。'),fixed('turn',()=>path(a,21,q=>[q*20,sample(q*20)])+Array.from({length:21},(_,j)=>point(a,j,sample(j),blue,3)).join('')),point(a,x,turnOffset(x),orange));
 }
 if(i===27){
  const a=chart([0,20,40,60,80,100],[-10,-5,0,5,10],l('Time / ms','时间 / ms'),off),fn=damping,x=u*SIRIUS.tau*5;
  return make(a,l('Coherent motion decays','相干振幅衰减'),l('The envelope contracts by 1/e every horizontal damping time.','每经过一个水平阻尼时间，包络缩至原来的 1/e。'),l('Oscillations compressed for visibility.','振荡周期压缩显示。'),a.curve(fn,blue),a.cursor(x,fn(x),orange));
 }
 if(i===29){
  const a=chart([0,216,432,648,864],[0,.5,1,1.5,2],l('RF slot','射频桶编号'),l('Time / µs','时间 / µs')),fn=j=>T*j/864000;
  return make(a,l('Time between buckets','桶间时距'),l('Count one RF period per slot. One turn takes 864 periods.','一个槽位间隔为一个射频周期。一圈共 864 个周期。'),l('Equal filling shown as an example.','均匀填充仅为示例。'),a.curve(fn,blue),a.cursor(864*u,fn(864*u),orange));
 }
 if(i===28){
  const a=chart([0,1,2,3,4,5,6],[199.6,199.8,200],l('Elapsed minutes','时间 / min'),l('Stored current / mA','环流 / mA')),fn=x=>storedCurrent(x/6);
  return make(a,l('Current around a top-up','补充注入前后的环流'),l('The vertical axis is expanded around 200 mA.','纵坐标在 200 mA 附近展开。'),l('Illustrative current excursion and time interval.','电流变化和时间间隔均为示例。'),a.curve(fn,blue),a.cursor(6*u,fn(6*u),orange));
 }
 if(i===30||i===37){
  const a=chart([0,100,200,300,400,518.389],[0,125,250,375,500],z,l('Energy per electron / keV','每个电子的能量 / keV')),v=i===30?loc:(C-.01)*u;
  return make(a,l('Loss and RF recovery','辐射损失与射频补能'),l('Orange accumulates dipole radiation. Blue shows two RF steps.','橙色累加弯铁辐射损失，蓝色显示两次射频补能。'),l('Dipoles only, computed from the sliced curvature profile.','对曲率分片积分，仅计弯铁损失。'),fixed('loss',()=>a.curve(q=>budget(q).spent,orange,2.6,750)+a.curve(q=>budget(q).gain,blue,2.4,750)),a.cursor(v,budget(v).spent,orange)+point(a,v,budget(v).gain,blue));
 }
 if(i===33||i===35||i===36){
  const a=chart([-2,-1,0,1,2],[0,125,250,375,500],l('RF station / m','相对射频站 / m'),l('Restored / keV','补能 / keV'));
  const fn=z=>budget(SIRIUS.R+z).gain,x=loc-SIRIUS.R;
  return make(a,l('Energy restored in two gaps','两个间隙先后补能'),l('Each synchronous passage supplies half the dipole loss.','按同步相位通过每个间隙，获得每圈弯铁损耗的一半。'),l('Equal voltage sharing.','两只腔等分电压。'),a.curve(fn,blue,2.4,182),a.cursor(x,fn(x),orange));
 }
 if(i<=36){
  const a=chart([0,45,90,135,180],[0,.75,1.5,2.25,3],l('Arrival phase / °','到达相位 / °'),l('Total gain / MeV','总增益 / MeV')),fn=x=>3*Math.sin(x*Math.PI/180),x=s.r*180/Math.PI;
  return make(a,l('Phase seen by one electron','电子到达时的相位'),l('The horizontal line is the model turn loss.','水平线为模型中的每圈辐射损失。'),l('3 MV total peak in a two-cavity example.','两只腔合计峰值 3 MV 的示例。'),a.curve(fn,blue)+a.curve(()=>SIRIUS.loss*.001,orange)+point(a,SIRIUS.phi*180/Math.PI,SIRIUS.loss*.001,orange),a.cursor(x,fn(x),teal));
 }
 if(i<=41){
  const a=chart([-3,-2,-1,0,1,2,3],[0,15,30,45,60],l('From source / m','距源点 / m'),l('Electron RMS size / µm','电子束 RMS 尺寸 / µm')),x=clamp(s.X,-3,3);
  return make(a,l('A small source at 06SB','06SB 的小光源'),l('Blue shows horizontal size. Green shows vertical size multiplied by ten.','蓝色表示水平尺寸，绿色表示放大十倍的垂直尺寸。'),l('Linear optics, 1% coupling and model emittance.','线性光学、1% 耦合及模型发射度。'),fixed('size',()=>a.curve(q=>beamSize(source+q).x,blue)+a.curve(q=>10*beamSize(source+q).y,teal)),a.cursor(x,beamSize(source+x).x,blue)+point(a,x,10*beamSize(source+x).y,teal));
 }

 if(i===42){
  const a=chart([9.7,20,35,50,65,80],[0,.25,.5,.75,1],l('Gap / mm','磁隙 / mm'),l('Peak field / T','峰值场强 / T')),x=s.g;
  return make(a,l('Field versus gap','磁隙与峰值场强'),l('Smaller horizontal gap increases the vertical deflection.','较小的水平磁隙让竖直偏转增强。'),l('Exponential model anchored at 0.85 T and 9.7 mm.','按 9.7 mm 时 0.85 T 归一化的指数近似。'),a.curve(fieldAt,blue)+point(a,gap,fieldAt(gap),orange),a.cursor(x,fieldAt(x),teal));
 }
 if(i===43){
  const a=chart([10,20,30,40,50,60,70,80],[0,2,4,6,8],l('Gap / mm','磁隙 / mm'),l('Orbit error / µm','轨道误差 / µm')),x=s.g,fn=feedForward;
  return make(a,l('Local feedforward','局部前馈补偿'),l('Purple is the original error. Green is the residual.','紫色为原始误差，绿色为补偿残差。'),l('Synthetic gap scan for comparison.','用于比较的合成磁隙扫描。'),a.curve(fn,violet)+a.curve(x=>fn(x)*.13,teal),a.cursor(x,fn(x),violet)+point(a,x,fn(x)*.13,teal));
 }
 if(i<=47){
  const a=chart([0,14.5,29,43.5,58],[-1,-.5,0,.5,1],l('Axial distance / mm','轴向距离 / mm'),rel);
  const f=x=>Math.cos(TAU*x/29),v=x=>Math.sin(TAU*x/29),x=((s.X+.5*SIRIUS.L)*1e3%58+58)%58;
  return make(a,l('Horizontal field, vertical velocity','水平磁场与竖直速度'),l('The horizontal field leads the vertical velocity by one quarter period.','水平磁场比竖直速度超前四分之一周期。'),l('Both curves are normalized independently.','两条曲线分别归一化。'),a.curve(f,violet)+a.curve(v,teal),a.cursor(x,f(x),violet)+point(a,x,v(x),teal));
 }
 if(i===48){
  const a=chart([0,7.25,14.5,21.75,29],[0,.25,.5,.75,1],l('Distance / mm','沿轴距离 / mm'),l('Lead / nm','超前距离 / nm')),fn=x=>1e9*slippage(x/29);
  return make(a,l('Axial slippage','轴向滑移'),l('The electron has less axial velocity while its transverse speed is high. The photon gains one fundamental wavelength per period.','横向速度越大，电子轴向速度越小。一个周期后光子领先一个基波波长。'),l('The axial offset is magnified in the model.','模型放大了轴向差值。'),a.curve(fn,blue),a.cursor(29*u,fn(29*u),orange));
 }
 if(i===49){
  const a=chart([9.7,12,14,16,18,20],[0,5,10,15,20],l('Model gap / mm','模型磁隙 / mm'),e),x=s.g;
  return make(a,l('Which odd harmonic reaches 10 keV?','哪条奇次谐波通过 10 keV？'),l('Shown from low to high are harmonics 1, 3, 5 and 7.','从低到高画出第 1、3、5、7 次谐波。'),l('Ideal on-axis planar resonance.','理想平面波荡器轴上共振。'),[1,3,5,7].map((n,k)=>a.curve(z=>resonance(z,n),[grey,blue,teal,orange][k])).join('')+point(a,gap,10,hot),a.cursor(x,resonance(x),orange));
 }
 if(i===50){
  const a=chart([9.94,9.97,10,10.03,10.06],[0,.25,.5,.75,1],e,l('Interference factor','干涉因子')),x=s.probe,fn=x=>grating(7*(x/10-1));
  return make(a,l('Seventh harmonic, 51 periods','51 个周期的第七次谐波'),l('The ideal central peak is narrow because phase slips accumulate over many cycles.','许多周期的相位差累积使理想中心谱峰变窄。'),l('Single electron, angle and beam spread omitted.','单电子轴上结果，未计束流展宽。'),a.curve(fn,blue,2.7,229),a.cursor(x,fn(x),orange));
 }
 if(i>=52){
  const a=chart([0,1,2,3,4,5,6,7,8],[0,50,100,150,200,250],l('Along the tangent / m','切线距离 / m'),l('Inward / mm','向内偏移 / mm'));
  const fn=z=>1e3*(ring.at(source)[0]-ring.at(source+z)[0]);
  return make(a,l('Light stays on the tangent','光沿切线直行'),l('Follow the future bend of the electron orbit beyond the straight.','观察电子束离开直段后如何转向环内。'),l('Electron offset relative to the photon axis.','以光轴为基准显示电子偏移。'),a.curve(fn,blue)+a.curve(()=>0,orange),a.cursor(s.X,fn(s.X),blue)+point(a,s.X,0,orange));
 }
 const a=chart([-80,-40,0,40,80],[8.5,9,9.5,10],l('Observation angle / µrad','观察角 / µrad'),e),x=s.theta,fn=angleEnergy;
 return make(a,l('Energy versus viewing angle','观察角与光子能量'),l('The selected harmonic shifts to lower energy away from the axis.','观察方向偏离轴线时，所选谐波的能量降低。'),l('Ideal angular shift at fixed K.','固定 K 值下的理想角度依赖。'),a.curve(fn,blue)+point(a,0,10,hot),a.cursor(x,fn(x),orange));
}
