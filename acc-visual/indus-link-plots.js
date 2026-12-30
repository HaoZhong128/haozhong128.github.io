import {chart,line,dot,label,grey,blue,teal,orange,navy,hot,violet} from './facility-chart.js';
import {linkStages,passes} from './indus-link.js';
import {booster,boosterGeometry,rigidity} from './indus-injector.js';
import {smallLine,smallRing} from './indus-small.js';
import {aux,smallWorld,devices,quads,pickups,wall,dispersion,envelope,kickers,bump,blade,peak,aperture,orbit,offset,decay,base,T0,pairDelay} from './indus-route.js';
import {clamp,lerp,rad} from './indus-time.js';

const make=(title,description,note,axes,marks)=>({title,description,note,svg:'<g>'+axes+'</g>'+marks});
const each=(n,fn)=>Array.from({length:n},(_,j)=>fn(j/(n-1),j));
const trajectory=(a,x,y,c,r=5.4)=>dot(a.X(x),a.Y(y),c,r);
const vert=(a,x,c=grey,dash='4 4')=>line([[a.X(x),43],[a.X(x),193]],c,1.35,dash);
const level=(a,y,c=grey)=>line([[64,a.Y(y)],[648,a.Y(y)]],c,1.25);
const rect=(x,y,w,h,c,opacity=1,r=2)=>'<rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+w.toFixed(2)+'" height="'+h.toFixed(2)+'" rx="'+r+'" fill="'+c+'" opacity="'+opacity+'"/>';
const band=(a,x1,x2,c=grey,o=.39)=>rect(a.X(x1),44,a.X(x2)-a.X(x1),149,c,o);
const device=id=>devices.find(q=>q.id===id);
const edges=q=>[q.s-q.L/2,q.s+q.L/2];
const crossed=(q,z)=>clamp((z-q.s)/q.L+.5);
const speed=boosterGeometry.speed,gap=pairDelay*1e9,clock=T0*1e9/291;
const legend=(x,y,c,t)=>dot(x,y-5,c,4.6)+label(x+11,y,t,navy,'start');
const along=l=>l('Distance from S4 / m','距 S4 路程 / m');
const gauss=x=>Math.exp(-.5*x*x);
function pair(s,l){
 const a=chart([0,6,12,18,24,30,36],[-10,-5,0,5,10,15],l('After first exit / ns','首束引出后 / ns'),l('From S4 / m','相对 S4 / m'));
 const axes=a.svg+level(a,0,navy)+vert(a,gap,orange)+legend(399,22,blue,l('Leading','首束'))+legend(523,22,teal,l('Trailing','次束'));
 const t=s.u/speed;
 return make(l('Two bunches leave S4 in sequence','两束电子先后离开 S4'),
  l('The blue bunch enters TL2 at time zero. Its companion is still in the booster, 9.48 m upstream. The teal trace crosses zero about 31.6 ns later.','蓝色首束进入 TL2 时记为零时刻。青绿色次束仍在增强器内，落后 9.48 米。约 31.6 纳秒后它也穿过零线。'),
  l('450 MeV · path length measured from the extraction septum, speed approximated by c','450 MeV · 以引出隔板出口为零点，速度近似取光速'),
  axes,a.curve(x=>speed*x,blue)+a.curve(x=>(x-gap)*speed,teal)+a.cursor(t,s.u,blue)+trajectory(a,t,s.v,teal));
}
function pickup(s,l){
 const a=chart([-16,-8,0,8,16,24,32,40],[0,.25,.5,.75,1],l('From first passage / ns','相对首束过探头时刻 / ns'),l('Wall current / peak','壁流信号 / 峰值'));
 const t=(s.u-pickups[1])/speed,I=x=>gauss(x/.91)+gauss((x-gap)/.91);
 const axes=a.svg+vert(a,0)+vert(a,gap)+label(567,24,'WCP2 · '+pickups[1].toFixed(2)+' m',teal);
 const draw=a.curve(I,grey,2.5,311)+line(each(140,u=>{const x=lerp(-16,t,u);return [a.X(x),a.Y(I(x))];}),teal,2.9)+a.cursor(t,I(t),orange);
 return make(l('Read the pulse without intercepting it','不拦截电子也能测到束团'),
  l('Each bunch induces a pulse in the conducting wall. The coloured trace shows the signal so far. The pale second peak shows when the companion will pass this same pickup.','每束电子经过时，导电管壁上都会出现感应电流。彩色线表示已经过的时段，浅色第二峰预示次束经过同一探头的时刻。'),
  l('WCP2 · synthetic normalized pulses, widths enlarged for clarity','WCP2 · 模拟归一化信号，峰宽已放大以便观察'),axes,draw);
}
function branch(s,l){
 const on=s.i===2,q=device('BM2');
 const a=chart(on?[14.75,15.25,15.75,16.25,16.75]:[10,11,12,13,14,15,16,17],[-40,-30,-20,-10,0,10],along(l),l('Change of direction / °','相对入射方向 / °'));
 const V=x=>crossed(q,x)*q.turn/rad;
 const axes=a.svg+band(a,...edges(q))+legend(373,23,blue,l('On · Indus-1','通电 · Indus-1'))+legend(515,23,teal,l('Off · Indus-2','断电 · Indus-2'));
 const draw=a.curve(V,on?blue:grey,on?3.3:2.7)+a.curve(()=>0,on?grey:teal,on?2.4:3.3)+a.cursor(s.u,on?V(s.u):0,orange);
 return make(on?l('BM2 bends this pulse into Indus-1','BM2 偏转本次脉冲，送往小环'):l('A straight passage towards TL3','沿直通通道进入 TL3'),
  on?l('The shaded region is the switching magnet. With current in its coils the heading changes throughout the magnet. The pale horizontal reference shows the alternative setting.','阴影标出分支弯铁的位置。线圈通电后，束流在磁场内持续转向。浅色水平线表示另一个周期可选的直通设置。'):
   l('The field is off for this 550 MeV pulse. Its heading stays constant across BM2, so the whole pair continues into TL3. The pale bend belongs to a different cycle.','这一轮 550 MeV 输运关闭了 BM2 的磁场。两束都保持原方向进入 TL3，浅色弯转曲线表示另一个周期的设置。'),
  l('BM2 · fitted 35° branch geometry. Only one route carries the incoming pair.','BM2 · 分支角按布局拟合为 35°，同一对束团只走一条路线。'),axes,draw);
}
function recycle(s,l){
 const project=([x,,z])=>[303+7.54*x,49+7.54*z];
 const route=(path,fn,c)=>line(each(181,u=>project(fn(path.at(path.C*u)))),c,3);
 const axes=route(booster,x=>x,navy)+route(aux,x=>x,grey)+route(smallLine,smallWorld,grey)+route(smallRing,smallWorld,teal)
  +label(376,48,l('Booster · next pulse','增强器 · 下一轮供束'),navy,'start')
  +label(376,76,'550 MeV',blue,'start')+label(376,155,l('Indus-1 · stored beam','Indus-1 · 已储存的电子'),navy,'start')
  +label(376,183,'450 MeV',teal,'start')+legend(70,114,orange,l('View centre','画面中心'));
 return make(l('The booster starts another cycle','增强器切换供束周期'),
  l('The orange point follows the view back to S4. The pair just injected remains in Indus-1. A new pulse will leave the same booster at a higher energy.','橙点跟随画面中心回到 S4。刚注入的两个束团留在 Indus-1 内。下一列脉冲将以更高能量从这台增强器引出。'),
  l('Plan view · the moving point shows the camera focus','俯视示意 · 运动标记表示镜头中心，电子仍在小环内运行'),
  axes,dot(...project(s.focus),orange,6.7));
}
function rigidityPlot(s,l){
 const q=device('B1'),a=chart([0,2,4,6,8,10,12],[0,.2,.4,.6,.8,1],along(l),l('Integrated field / T·m','磁场积分 / T·m'));
 const field=(x,E)=>rigidity(E)*Math.abs(q.turn)*crossed(q,x);
 const axes=a.svg+band(a,...edges(q))+label(a.X(q.s),33,'B1',navy)+legend(414,22,teal,'450 MeV')+legend(532,22,blue,'550 MeV');
 return make(l('Same bend, greater magnetic rigidity','相同弯转角需要更大的磁场积分'),
  l('The 550 MeV beam has more momentum. To follow the same bend, it needs a larger field integral. The curves flatten once the bunch has left B1.','550 MeV 电子的动量更大。要走过相同的弯转角，所需磁场积分也更大。束团离开 B1 后，积分值保持不变。'),
  l('∫B dl = (Bρ)θ · fitted B1 angle, ideal field edges','∫B dl = (Bρ)θ · B1 转角按布局拟合，采用理想磁场边界'),
  axes,a.curve(x=>field(x,450),teal)+a.curve(x=>field(x,550),blue)+a.cursor(s.u,field(s.u,s.energy),orange));
}
function widths(s,l){
 const wallView=s.i===6,fodo=s.i===8;
 const xs=wallView?[16,18,20,22,24,26,28,30,32]:fodo?[41.5,46,51,56,61,66,72.5]:[72,74,76,78,80];
 const a=chart(xs,fodo?[0,.5,1,1.5,2,2.5,3]:[0,.25,.5,.75,1],along(l),fodo?l('RMS envelope / a.u.','均方根包络 / 相对单位'):l('Relative display radius','相对显示半径'));
 // Reproduce the model exactly. Only the FODO sequence uses a covariance
 // matrix. The shielding and terminal-triplet scenes show geometric guides.
 const radius=(x,k)=>fodo?envelope(clamp(x,42,72.31),k):(.014+.077*Math.abs(Math.cos((x-(wallView?16:73))*.53+k*.78)))/.091;
 let axes=a.svg+legend(533,21,teal,'x')+legend(602,21,hot,'y');
 if(wallView)axes+=band(a,...wall,grey,.56)+label(a.X((wall[0]+wall[1])/2),34,l('Wall','屏蔽墙'),navy);
 for(const q of quads.filter(q=>q.path==='big'&&q.s>xs[0]&&q.s<xs.at(-1)))axes+=vert(a,q.s)+label(a.X(q.s),37,fodo?q.id:wallView?q.sign>0?'F':'D':q.id,q.sign>0?hot:blue);
 const draw=a.curve(x=>radius(x,1),teal,2.6,263)+a.curve(x=>radius(x,-1),hot,2.6,263)+a.cursor(s.u,radius(s.u,1),teal)+trajectory(a,s.u,radius(s.u,-1),hot);
 if(wallView)return make(l('Leave the shielding passage free','给屏蔽墙留出无磁铁通道'),
  l('The first two lenses leave a 5.5 m clear drift between their faces. The shaded wall occupies part of that opening. Focusing elements stay outside it.','前两块四极铁端面之间留有 5.5 米的漂移空间，阴影所示的屏蔽墙占据其中一段。聚焦磁铁都布置在墙外。'),
  l('Widths follow the enlarged 3D guides. They show relative changes only.','曲线与三维模型放大的示意包络同步，只表示相对变化。'),axes,draw);
 if(fodo)return make(l('Alternate the focusing plane','水平与竖直聚焦交替出现'),
  l('Each F lens bends horizontal rays inward and each D lens bends vertical rays inward. The change in slope at a lens carries into the next drift. Three 10.1 m cells repeat the pattern.','F 铁使水平轨迹向内折转，D 铁使竖直轨迹向内折转。过磁铁后，斜率的变化延续到下一段漂移。这里连续布置了三个 10.1 米周期。'),
  l('Linear thin-lens transport · example input covariance and lens strength','线性薄透镜输运 · 初始协方差和透镜强度为示例'),axes,draw);
 return make(l('Reshape the beam before B3','在 B3 前重新调整横向尺寸'),
  l('Q7, Q8 and Q9 provide three adjustments before the last dipole. Their settings work with Q10 to Q12 downstream to match both transverse planes at injection.','最后一块弯铁之前有 Q7、Q8 和 Q9 三个调节点。它们配合下游的 Q10 至 Q12，使两个横向平面都能与注入点匹配。'),
  l('Normalized radii follow the schematic 3D guides. They are not fitted beam sizes.','归一化半径跟随三维示意包络，未使用实测束斑拟合。'),axes,draw);
}
function dispersive(s,l){
 const ach=s.i===7,final=s.i===11;
 const xs=ach?[31.5,33,35,37,39,40.75,42]:[79,81,83,85,87,90];
 const a=chart(xs,[-.7,-.5,-.3,-.1,.1],along(l),'Dₓ / m');
 let axes=a.svg+level(a,0,navy);
 for(const key of ach?['B2a','B2b']:['B3','IS1','IS2']){
  const q=device(key);axes+=band(a,...edges(q),grey,.52)+label(a.X(q.s),34,key,navy);
 }
 for(const q of quads.filter(q=>q.path==='big'&&q.s>=xs[0]&&q.s<xs.at(-1)))axes+=vert(a,q.s)+label(a.X(q.s),34,ach?q.sign>0?'F':'D':q.id,q.sign>0?hot:blue);
 if(!ach)axes+=vert(a,pickups[3],teal)+label(a.X(pickups[3])-5,190,'WCP4',teal,'end');
 const body=a.curve(dispersion,violet,3,341)+a.cursor(s.u,s.dispersion,orange);
 const text=ach?l('Between two 8.5° bends, a symmetric triplet controls the separation of particles with different momenta. The aim is to recover both Dₓ = 0 and zero slope at the exit.','两块 8.5° 弯铁之间的对称三联四极铁控制不同动量电子的横向分离。设计希望在出口同时恢复 Dₓ 为零、斜率为零。'):
  final?l('Q10 to Q12 prepare the beam for both septa. In this example the offset per unit momentum error and its slope approach zero at 90 m. WCP4 samples wall current near 87 m.','Q10 至 Q12 在厚、薄隔板上游调整光学匹配。示例中，色散及其斜率在 90 米处回到零。约 87 米处的 WCP4 用来测量壁流。'):
  l('For a relative momentum error δ the horizontal orbit shift is Dₓδ. B3 bends the reference beam by 14.5°. The final matching section also compensates the dispersion of the two septa.','相对动量偏差为 δ 的电子会有 Dₓδ 的横向偏移。B3 将参考束偏转 14.5°。末段光学匹配还需补偿两块注入隔板带来的色散。');
 return make(ach?l('Cancel the dispersion at the exit','在出口消除色散'):final?l('Return to the injection match','在注入点完成匹配'):l('How a momentum error shifts the orbit','动量偏差怎样引起轨道偏移'),
  text,l('Illustrative Dₓ profile · the 3D ray separation is magnified for visibility','Dₓ 为示意曲线 · 三维模型放大了不同动量轨迹的间距'),axes,body);
}
function bumpPlot(s,l){
 const a=chart([-2.5,-2,-1,0,1,2,2.5],[0,7,14,21,28],l('From LS-1 centre / m','相对 LS-1 中心 / m'),l('Outward displacement / mm','向外位移 / mm'));
 let axes=a.svg+label(a.X(0),31,l('Blade','隔板'),orange);
 kickers.forEach((x,j)=>{axes+=vert(a,x)+label(a.X(x),38,'K'+(j+1),navy);});
 const dx=x=>bump(x)*1000;
 const body=a.curve(dx,grey,2.65,301)+a.curve(x=>s.amp*dx(x),blue,3,301)+line([[a.X(-.15),a.Y(1000*blade)],[a.X(.12),a.Y(1000*blade)]],orange,4)+trajectory(a,0,1000*peak*s.amp,blue);
 return make(l('Four kickers move only the local orbit','四台踢磁铁只改变注入区的闭轨'),
  l('The blue orbit moves towards the blade. At the middle pair of kickers it has a small slope. Outside the first and last kickers the orbit rejoins the design path.','蓝色闭轨向隔板移动。中间两台踢磁铁之间的闭轨保留一个小斜率。在第一台和第四台之外，闭轨回到设计轨道上。'),
  l('Grey shows the design example at full kick · 17 mm at LS-1 and 0.5 mrad slope','灰线为峰值状态的设计示例 · LS-1 中心偏移 17 mm，斜率 0.5 mrad'),axes,body);
}
function septa(s,l){
 const thick=s.i===13,q=device(thick?'IS1':'IS2');
 const a=chart(thick?[87.2,87.6,88,88.4,88.8,89.2,89.5]:[89.3,89.4,89.5,89.6,89.7,89.8,89.9,90],thick?[0,5,10,15,20]:[0,.5,1,1.5,2,2.5],along(l),l('Turn in this magnet / °','本块磁铁偏转角 / °'));
 const angle=x=>Math.abs(q.turn/rad)*crossed(q,x);
 const axes=a.svg+band(a,...edges(q))+label(a.X(q.s),32,q.id,teal);
 const draw=a.curve(angle,orange,2.9,301)+a.cursor(s.u,angle(s.u),teal);
 return make(thick?l('The thick septum supplies most of the turn','厚隔板承担主要偏转'):l('A small final turn beside the orbit','紧邻循环轨道的最后一次小偏转'),
  thick?l('IS1 supplies a 19° bend while there is still room for a thick conductor between the incoming path and the ring. The orange line flattens after the field ends.','IS1 提供 19° 偏转。这里来束离环内轨道尚远，仍有空间容纳较厚的导体。橙线在磁场结束后变平。'):
   l('IS2 gives the incoming pulse its last 2° turn. The thin partition lets the two trajectories approach one another while keeping the bending field off the circulating side.','IS2 为注入束提供最后 2° 的偏转。薄隔板让两条轨迹彼此靠近，并将偏转磁场限制在注入一侧。'),
  thick?l('19° at a nominal 0.9 T · ideal rectangular field profile','标称 0.9 T 下偏转 19° · 采用理想矩形场分布'):l('One 2° thin septum is shown · ideal field edges, 550 MeV beam','采用单块 2° 薄隔板 · 理想磁场边界，束流能量 550 MeV'),axes,draw);
}
function clearance(s,l){
 const X=x=>55+20*x,p=peak*1000,b=blade*1000,n=aperture*1000;
 let axes=label(55,24,l('Outward from the nominal orbit / mm','相对设计轨道向外偏移 / mm'),navy,'start')+
  line([[X(0),189],[X(30),189]],navy,1.4);
 for(let x=0;x<=30;x+=5)axes+=line([[X(x),184],[X(x),195]],navy,1.4)+label(X(x),215,x);
 axes+=rect(X(b)-.64*20,50,1.28*20,121,navy,.28,1)+label(X(b),44,l('Blade','隔板'),navy)+
  line([[X(p),89],[X(p),189]],blue,1.2,'4 4')+line([[X(n),89],[X(n),189]],orange,1.2,'4 4')+
  dot(X(p),140,blue,6.8)+dot(X(n),140,orange,6.8)+label(X(p)-17,145,l('Stored · 17 mm','储存束 · 17 mm'),blue,'end')+
  label(X(n)+13,145,'26 mm',orange,'start')+label(X(b),177,'22',navy);
 const fraction=clamp(s.t*2),second=clamp(s.t*2-1);
 let draw=line([[X(p),93],[X(lerp(p,b,fraction)),93]],blue,3.2)+line([[X(b),93],[X(lerp(b,n,second)),93]],orange,3.2);
 if(fraction>.8)draw+=label((X(p)+X(b))/2,79,(b-p).toFixed(0)+' mm',blue);
 if(second>.8)draw+=label((X(b)+X(n))/2,79,(n-b).toFixed(0)+' mm',orange);
 return make(l('Compare the two centroids with the blade','比较两束中心到隔板的位置差'),
  l('At peak bump the stored beam centre is 5 mm inside the blade centre. The injected centre is 4 mm outside it. The two measuring lines appear in sequence while the beams stay fixed.','凸轨达到峰值时，储存束中心在隔板中心内侧 5 mm，注入束中心在外侧 4 mm。两条标线依次展开，束流位置保持不动。'),
  l('26 mm is an example injection offset. Actual clearance also depends on blade thickness and beam size.','26 mm 为注入偏移示例。实际净空还取决于隔板厚度和束流尺寸。'),axes,draw);
}
function companion(s,l){
 const a=chart([0,4,8,12,16,20,24,28,32],[-10,-5,0,5,10],l('After first injection / ns','首束入环后 / ns'),l('From the blade / m','相对隔板的路程 / m'));
 const t=(s.u-90)/speed;
 const axes=a.svg+level(a,0,navy)+legend(360,21,orange,l('In the ring','已入环'))+legend(514,21,teal,l('Companion','次束'))+vert(a,gap,teal);
 return make(l('The companion arrives on the same bump','次束赶上同一次凸轨脉冲'),
  l('At the second arrival the first bunch is already 9.48 m around the ring. In those 31.6 ns the 1.5 µs falling edge has barely changed the local bump.','次束到达时，首束已在环内前进了 9.48 米。两者相隔约 31.6 纳秒，在持续 1.5 微秒的下降沿上，凸轨此时只回落了很小一部分。'),
  l('Zero is the LS-1 septum exit · negative distances are still in TL3','LS-1 隔板出口为零点 · 负值表示束团仍在 TL3'),
  axes,a.curve(x=>speed*x,orange)+a.curve(x=>(x-gap)*speed,teal)+a.cursor(t,s.u-90,orange)+trajectory(a,t,s.v-90,teal));
}
function pulseFall(s,l){
 const a=chart([0,.3,.6,.9,1.2,1.5,1.8],[0,25,50,75,100],l('Time from peak / µs','距峰值时刻 / µs'),l('Bump / peak (%)','凸轨相对高度 (%)'));
 const response=t=>100*base(t*1e-6/T0);
 let axes=a.svg;
 for(let n=1;n<=3;n++){
  const x=n*T0*1e6;
  axes+=vert(a,x)+label(a.X(x),33,l('Turn '+n,'第 '+n+' 圈'),navy);
 }
 const t=s.turns*T0*1e6;
 return make(l('The bump collapses in about 2.6 turns','凸轨在约 2.6 圈内回落'),
  l('One revolution takes about 575 ns. The first two returns still encounter part of the kick. By the third return the local orbit has settled back onto the design path.','一圈约为 575 纳秒。前两次回到注入点，踢磁铁还有残余场。第三次返回时，局部闭轨已经回到设计位置。'),
  l('Falling half of the 3 µs half-sine kicker pulse · identical responses assumed','3 微秒半正弦脉冲的下降段 · 假设四台踢磁铁响应一致'),
  axes,a.curve(response,blue,3)+a.cursor(t,100*s.amp,orange));
}
const origin=orbit(0),normal=orbit(0,1).map((x,j)=>x-origin[j]);
const reading=s=>s.sample.reduce((v,x,j)=>v+1000*(x-origin[j])*normal[j],0);
function returns(s,l){
 const a=chart([3,5,7,9,11,13,15],[-12,-6,0,6,12],l('Revolution number','圈次'),l('At LS-1 / mm','LS-1 横向偏移 / mm'));
 let axes=a.svg+level(a,0,navy);
 const y=n=>offset(n)*1000;
 let draw='';
 for(let n=3;n<=15;n++){
  const c=n>s.turns?grey:blue;
  if(n>3)draw+=line([[a.X(n-1),a.Y(y(n-1))],[a.X(n),a.Y(y(n))]],c,1.8);
  draw+=trajectory(a,n,y(n),c,4.5);
 }
 return make(l('Measure once per revolution','每绕一圈在同一处看一次'),
  l('At Qₓ = 9.2 the fractional advance is 0.2 cycle per revolution. At LS-1 the transverse position nearly repeats every five turns, even though the bump is already gone.','当 Qₓ = 9.2 时，每圈多出的横向振荡相位为 0.2 个周期。尽管凸轨已消失，在 LS-1 观察到的位置仍然约每五圈重复一次。'),
  l('Fixed observation point · lines connect discrete samples and do not show the path between them','观察点固定 · 连线只连接各圈采样，不表示两点之间的粒子轨迹'),
  axes,draw+a.cursor(s.turns,reading(s),orange));
}
function damping(s,l){
 const a=chart([0,1,2,3,4,5.01],[-12,-6,0,6,12],l('Elapsed damping times','经过的阻尼时间常数个数'),l('At LS-1 / mm','LS-1 横向偏移 / mm'));
 const x=(s.turns-15)/decay,peakMm=s.amplitude*1000,amp=z=>peakMm*Math.exp(x-z);
 const axes=a.svg+level(a,0,navy)+legend(476,21,teal,l('Envelope ±A','包络 ±A'));
 let draw=a.curve(amp,teal,2.4)+a.curve(z=>-amp(z),teal,2.4);
 // Match the selected turn indices in linkState. Five complete revolutions
 // advance Qx=9.2 by an integer number of cycles at the same azimuth.
 for(let j=0;j<=75;j++){
  const n=15+5*Math.round(decay*j/75)+j;
  draw+=trajectory(a,(n-15)/decay,1000*offset(n),n>s.turns?grey:blue,2.55);
 }
 draw+=vert(a,x,orange)+trajectory(a,x,peakMm,teal,3.4)+trajectory(a,x,-peakMm,teal,3.4)+trajectory(a,x,reading(s),orange,5.8);
 return make(l('The oscillation envelope shrinks','横向振荡包络逐渐缩小'),
  l('The orange point is the sampled displacement. Green bounds show the amplitude, which falls to about 37% after one damping time. Most turns are skipped to keep the phase changes visible.','橙点表示采样圈次的实际偏移，绿色边界表示振幅。一个阻尼时间常数后，振幅约为初值的 37%。画面跳过大量圈次，以保留可见的相位变化。'),
  l('Model τ = 280,000 turns · 15 displayed phase cycles are sparse samples of a much faster oscillation','示例 τ = 28 万圈 · 画出的 15 个相位周期来自稀疏抽样，真实振荡快得多'),axes,draw);
}
function bucketPair(s,l){
 const [p,q]=s.slots,X=n=>68+(n-1)*31.4;
 let axes=label(45,24,l('Bucket number','射频桶编号'),navy,'start')+label(669,24,'1 / f ≈ '+clock.toFixed(3)+' ns',navy,'end');
 for(let j=1;j<=20;j++){
  const col=j===p?blue:j===q?teal:grey;
  axes+=rect(X(j)-10.5,99,21,48,col,.94,5)+label(X(j),171,j===p||j===q?'#'+j:j,j===p?blue:j===q?teal:navy);
 }
 axes+=label((X(p)+X(q))/2,60,l('16 RF intervals','16 个射频间隔'),navy);
 const z=lerp(p,q,s.t);
 let draw=line([[X(p),94],[X(p),78],[X(z),78]],orange,2.7)+dot(X(z),78,orange,4);
 if(s.t>.96)draw+=line([[X(q),78],[X(q),94]],orange,2.7);
 draw+=label(354,219,'16 × '+clock.toFixed(3)+' ns ≈ '+(clock*16).toFixed(2)+' ns',teal);
 return make(l('Count the intervals between buckets','从桶号看两束之间的时间差'),
  l('If the leading bunch enters bucket 1, the companion goes to bucket 17. There are 16 intervals between their centres. The ruler counts the intervals while the bucket pattern stays fixed.','首束进入第 1 桶，次束落在第 17 桶。两者中心相隔 16 个射频间隔。标尺依次扫过这些间隔，已占用的桶位保持不变。'),
  l('First 20 of 291 buckets · rounded orbit lengths give a timing difference of about 0.01 ns','展示 291 个桶中的前 20 个 · 周长取值精度带来约 0.01 ns 的时差'),axes,draw);
}
function filling(s,l){
 let axes=legend(70,21,blue,l('First','首束'))+legend(201,21,teal,l('Companion','次束'))+legend(404,21,grey,l('Empty','空桶'));
 const seen=new Map(s.slots.map((k,j)=>[k,j])),newest=s.slots.slice(-2);
 let draw='';
 for(let row=0;row<9;row++){
  const y=38+18.2*row;
  axes+=label(55,y+10,row*32+1,navy,'end')+label(657,y+10,row*32+32,navy,'start');
 }
 for(let k=1;k<=291;k++){
  const j=seen.get(k),filled=j!==undefined,extra=k>288;
  const x=extra?66+18.25*(k-289):66+18.25*((k-1)%32);
  const y=extra?213:38+18.2*Math.floor((k-1)/32);
  draw+='<g data-slot="'+k+'" data-filled="'+(filled?1:0)+'">'+rect(x,y,15.2,12,filled?(j%2?teal:blue):grey,1,2.45);
  if(newest.includes(k))draw+=dot(x+7.6,y+6,orange,3.6);
  draw+='</g>';
 }
 axes+=label(130,224,l('289–291 left empty','289–291 留空'),navy,'start')+legend(393,224,orange,l('Most recent pair','最近注入的一对'));
 return make(l('Interleave pairs without overlap','两束一组，依次填入空桶'),
  l('Each row holds 32 consecutive buckets. Sixteen pairs fill a row. The companion always lands 16 places after the first bunch. Nine rows hold 288 occupied buckets.','每行画出连续 32 个桶。每对次束都比首束靠后 16 个桶位，16 对可以填满一行。九行共占用 288 个桶。'),
  l('One non-overlapping pattern · 144 pairs, with the last three buckets left empty','一种无重叠填充方案 · 共 144 对，末尾三个桶留空'),axes,draw);
}
function accumulation(s,l){
 const a=chart([0,4,8,12,passes],[0,50,100,150,200],l('Equivalent rounds','折算填充轮数'),l('Stored current / mA','储存流强 / mA'));
 const axes=a.svg+label(551,22,'288 / 291',navy);
 let draw='';
 for(let n=1;n<=passes;n++){
  const x=a.X(n),y=a.Y(200*n/passes);
  draw+=rect(x-10,y,20,193-y,n>s.n?grey:blue,n>s.n?.32:.9,2.1);
  if(n===s.n+1)draw+=rect(x-10,a.Y(s.current),20,193-a.Y(s.current),teal,.9,2.1);
 }
 return make(l('Current grows with the stored charge','储存电荷增加，流强随之上升'),
  l('Every round adds charge to the same 288 buckets. With constant charge per injection and no losses, each complete round adds 12.5 mA. The final bar reaches 200 mA.','每一轮都向相同的 288 个桶补充电荷。假定每次注入的电荷量相同且没有损失，每完整填充一轮，流强便增加 12.5 mA，末轮达到 200 mA。'),
  l('I = Q / T₀ · 16 illustrative rounds, each containing 144 two-bunch injections','I = Q / T₀ · 16 轮为演示设定，每轮包含 144 次双束团注入'),
  axes,draw+a.cursor(1+s.phase,s.current,orange));
}
const plots=[pair,pickup,branch,recycle,rigidityPlot,branch,widths,dispersive,widths,widths,dispersive,dispersive,bumpPlot,septa,septa,clearance,companion,pulseFall,returns,damping,bucketPair,filling,accumulation];
export function linkPlot(id,s,lang='en'){
 return plots[linkStages.indexOf(id)](s,(en,zh)=>lang==='zh'?zh:en);
}
