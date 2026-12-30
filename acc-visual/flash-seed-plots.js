import {seedReading} from './flash-seed-text.js';
import {density,pass,phaseBunching,chicanes,seedLine,gain,lolaKick,thz,gamma,dumpPath,photonAt,transmitted} from './flash-seed.js';
import {lerp,clamp} from './flash-time.js';
const round=x=>+x.toFixed(2),series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const ink='#24475e',grey='#cedfe8',blue='#0f6bb6',teal='#007c73',orange='#b46010',violet='#8442ba',pink='#c03677';
const text=(x,y,t,c=ink,align='middle',sz=14,bold=530)=>'<text x="'+round(x)+'" y="'+round(y)+'" text-anchor="'+align+'" style="fill:'+c+';font-weight:'+bold+';font-size:'+sz+'px">'+t+'</text>';
const rect=(x,y,w,h,c)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+round(w)+'" height="'+round(h)+'" fill="'+c+'" rx="8"/>';
const line=(pts,c=grey,w=1.2,dash='none')=>'<polyline points="'+pts.map(p=>p.map(round).join(',')).join(' ')+'" stroke="'+c+'" fill="none" stroke-width="'+w+'" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>';
const dot=(x,y,c=teal,r=4.6)=>'<circle cx="'+round(x)+'" cy="'+round(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="1.3"/>';
function axis(xs,ys,xunit,yunit){
 const X=x=>55+397*(x-xs[0])/(xs.at(-1)-xs[0]),Y=y=>191-151*(y-ys[0])/(ys.at(-1)-ys[0]);
 const base=text(14,21,yunit,ink,'start',14,650)+text(252,237,xunit)+xs.map(x=>line([[X(x),40],[X(x),191]])+text(X(x),212,x)).join('')+
  ys.map(y=>line([[55,Y(y)],[452,Y(y)]])+text(46,Y(y)+5,String(y).replace('-','−'),ink,'end')).join('');
 const curve=(fn,c=blue,n=179)=>line(series(n,u=>{const a=lerp(xs[0],xs.at(-1),u);return [X(a),Y(fn(a))];}),c,2.3);
 const cursor=(x,y,c=teal)=>line([[X(x),36],[X(x),191]],c,1.3,'4 4')+dot(X(x),Y(y),c);
 return {X,Y,base,curve,cursor};
}
function phase(s){
 const nx=154,ny=127,paths=['','','','','',''],colors=['#c0dcec','#91bfdd','#569ecf','#2478b7','#174f83','#073760'];
 for(let j=0;j<ny;j++){
  let last=-1,start=0;
  for(let i=0;i<=nx;i++){
   const p=15-30*(j+.5)/ny,d=i===nx?0:density(s,350*(i+.5)/nx,p);
   const k=d<.039?-1:Math.min(5,Math.floor(6*d));
   if(k===last)continue;
   if(last!==-1)paths[last]+='M'+start+' '+j+'h'+(i-start)+'v1H'+start+'Z';
   last=k;start=i;
  }
 }
 return '<g transform="translate(55 40) scale('+397/nx+' '+151/ny+')" shape-rendering="crispEdges">'+paths.map((d,i)=>d?'<path d="'+d+'" fill="'+colors[i]+'"/>':'').join('')+'</g>';
}
export function seedPlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a,{i,x}=s;
 const rows=seedReading(id,s,l);
 const panel=(title,description,note,svg)=>{
  const data=rect(475,9,225,225,'#e8f2f8')+rows.map(([key,val],i)=>{
   const y=34+72*i;
   return (i?line([[489,y-18],[683,y-18]]):'')+text(493,y,key,ink,'start')+text(493,y+26,val,[blue,teal,ink][i],'start',18,680);
  }).join('');
  return {title,description,note,svg:svg+data};
 };
 const schematic=l('Fitted geometry · illustrative pulse','位置示意 · 模拟脉冲');
 if(!i){
  const a=axis([158,161,164,167,170,172],[90,92,94,96,98,100],'x / m',l('Transmission / %','通过率 / %'));
  const fn=x=>100*pass(x);
  return panel(l('Clip only the halo','只截去束晕'),l('The jaws remove tracks outside the opening. The remaining charge stays nearly constant when the beam is centred.','准直器挡住超出孔径的轨迹。束流居中后，剩余电荷基本不变。'),l('Illustrative transverse distribution','示意横向分布'),a.base+a.curve(fn)+a.cursor(x,fn(x)));
 }
 if([1,4,5,6].includes(i)){
  const a=axis([0,70,140,210,280,350],[-15,-10,-5,0,5,10,15],l('Position in the slice / nm','切片内位置 / nm'),'ΔE / σᴇ');
  const v=i===4?s.m1*3:s.m2*(i===1?12:3);
  const wave=i===5?'':a.curve(x=>v*Math.sin(2*Math.PI*x/(i===4?343:300)),i===4?violet:pink);
  return panel(i===5?l('First shear','第一次剪切'):l('Longitudinal phase space','纵向相空间'),
   i===5?l('The chicane shifts each electron horizontally in proportion to its energy error. Several narrow bands now cross the same position.','偏转段使电子按其能量偏差沿横轴移动。现在同一纵向位置上有多条细带。'):
   l('The coloured curve is the kick from the active laser. Blue shows electron density. Both axes remain fixed as the energy spread changes.','彩色曲线表示当前激光造成的能量改变量，蓝色表示电子密度。能散发生变化时两轴范围保持不变。'),
   l('Central slice · initial rms spread 50 keV','中央切片 · 初始均方根能散 50 keV'),a.base+phase(s)+wave);
 }
 if(i===2||i===7){
  const a=axis([0,20,40,60,80,100],[0,.05,.1,.15,.2,.25],l('CH3 shear / % of setting','CH3 剪切量 / 设定值的百分比'),l('Bunching magnitude','聚束因子'));
  const h=x=>phaseBunching(false,0,0,1,x/100),e=x=>phaseBunching(true,1,1,1,x/100);
  return panel(i===2?l('Tenth harmonic','第十次谐波'):l('An echo at a new frequency','混频形成的回声'),
   i===2?l('The pink line follows the 30 nm component. The density modulation grows as the last chicane converts the energy ripple into a change in arrival time.','粉线是 30 纳米分量。最后一个偏转段把能量起伏转化为到达时间的差异，使这个分量增强。'):
   l('Teal gives the 29.63 nm echo. Compare it with the pink single-seed result. The two modes use different final dispersions.','青线是 29.63 纳米的回声，粉线是单束种子光的结果。两种模式的末级色散设定不同。'),
   l('Gaussian slice · 1D phase average','高斯切片 · 一维相位平均'),a.base+a.curve(h,pink)+(i===7?a.curve(e,teal,300):'')+a.cursor(s.c2*100,s.bh,i===7?teal:pink));
 }
 if(i===3){
  const a=axis([163,164,165,166,167],[0,5,10,15,20],'x / m',l('Vertical lift / mm','竖直抬升 / mm'));
  const y=x=>chicanes[0].at(x)[0]*1000;
  return panel(l('Laser on the straight axis','激光沿原轴线传播'),l('Blue follows the raised electrons. Violet marks the light reflected from the mirror below the middle drift. The axes coincide at the exit.','蓝线表示抬升的电子。紫线是中间漂移段下方镜面反射的光。两条轴线在出口重合。'),schematic,
   a.base+a.curve(y)+line([[a.X(chicanes[0].mid),a.Y(0)],[a.X(167),a.Y(0)]],violet,3)+(s.point?a.cursor(x,y(x)):''));
 }
 if(i===8||i===9){
  const a=axis([0,1,2,3,4,5,6,7,8,9],[0,25,50,75,100],l('Radiator segments traversed','已通过的辐射器段数'),l('Relative power / %','相对功率 / %'));
  return panel(l('Gain across the chain','辐射链中的增益'),l('Segments one to three are planar. The six following them can change polarisation. The marker follows one selected optical mode.','前三段是平面型，后六段可以调节偏振。圆点跟踪一个选定的辐射模式。'),
   l('Schematic gain envelope','示意增益包络'),a.base+a.curve(v=>100*gain(v),orange)+line([[a.X(3),36],[a.X(3),191]],teal,1.4,'4 3')+a.cursor(s.modules,100*s.gain));
 }
 if(i===10){
  const X=u=>233+84*u,Y=v=>122-84*v,phi=s.phase,x=Math.cos(phi),y=Math.sin(phi);
  const axes=line([[113,122],[353,122]])+line([[233,18],[233,226]])+text(365,126,'Eₕ')+text(249,20,'Eᵥ');
  return panel(l('End view of the field','迎着光看电场'),l('At a fixed point, equal components offset by 90° trace a circle. The projected horizontal and vertical fields each oscillate once per rotation.','在固定位置观察，相差 90° 的两个等幅分量描出圆形。每转一周，水平与竖直分量各振荡一次。'),l('One circular setting · normalised amplitude','圆偏振示例 · 归一化振幅'),
   axes+line(series(101,t=>[X(Math.cos(t*2*Math.PI)),Y(Math.sin(t*2*Math.PI))]),orange,2.6)+line([[X(0),Y(0)],[X(x),Y(0)],[X(x),Y(y)]],blue,1.8,'4 2')+line([[X(0),Y(0)],[X(x),Y(y)]],teal,3)+dot(X(x),Y(y),teal));
 }
 if(i===11){
  const a=axis([-160,-80,0,80,160],[-50,-25,0,25,50],'Δt / fs',l('Horizontal kick / μrad','水平偏角 / μrad'));
  return panel(l('A local time ruler','把时间映射到角度'),l('The trace is nearly linear over one bunch. At zero crossing, particles arriving equally early and late receive equal and opposite kicks.','一个束团的范围内，曲线接近直线。以射频过零时刻为中心，提前和晚到相同时间的电子受到大小相等、方向相反的偏转。'),l('10 MV example · comparison scaled','10 MV 示例 · 对比示意缩放'),a.base+a.curve(v=>s.streak*lolaKick(v))+a.cursor(150,s.streak*lolaKick(150)));
 }
 if(i===12){
  const a=axis([222,226,230,234,238,242,244],[-2,-1.5,-1,-.5,0,.5],'x / m','z / m');
  const y=x=>seedLine.at(x)[2],z=x=>photonAt(x)[2];
  return panel(l('The charged path turns','带电束流受磁场偏转'),l('The two horizontal dipoles bend the blue electron path. The orange photon path starts to turn only at the first mirror.','两块水平偏转磁铁改变蓝色电子轨迹。橙色光路要到第一面反射镜才改变方向。'),schematic,a.base+a.curve(y)+a.curve(z,orange)+a.cursor(x,y(x))+dot(a.X(x),a.Y(z(x)),orange));
 }
 if(i===13){
  const a=axis([243,244,245,246,247,248],[-40,-20,0,20,40],'x / m',l('Beam angle / mrad','束流角度 / mrad'));
  const y=x=>x<thz.begin||x>thz.end?0:1e3*thz.K/gamma*Math.cos(2*Math.PI*(x-thz.begin)/(thz.period*thz.cos));
  const v=clamp(x,243,248);
  return panel(l('Nine full oscillations','九个完整振荡'),l('The horizontal angle varies with each period. Stronger fields increase the undulator parameter K and move the resonance to a longer wavelength.','电子的水平偏角随磁场周期变化。磁场增强时，波荡器参数 K 增大，共振波长随之变长。'),l('Angle relative to the local beam axis','相对局部束线轴的偏角'),a.base+a.curve(y,blue,414)+a.cursor(v,y(v)));
 }
 if(i===14){
  const a=axis([0,1,2,3,4,5.1],[0,1,2,3,4],l('Electron path / m','电子路径 / m'),l('Depth / m','下降距离 / m'));
  const y=v=>-dumpPath.at(v)[1];
  return panel(l('A vertical separation','在竖直方向分开'),l('The electron path curves downward through the dump magnet, then continues along its new direction. The terahertz beam stays at the same height.','电子经收集弯铁向下偏转，再沿新方向直行。太赫兹光的高度保持不变。'),l('Illustrative dump angle and depth','收集线偏角与井深示意'),a.base+a.curve(y)+a.curve(()=>0,teal)+a.cursor(x,y(x),blue));
 }
 if(i===15){
  const a=axis([232,234,236,238,240,242,244],[0,100,200,300,400],'x / m',l('Horizontal offset / mm','水平偏移 / mm'));
  const y=v=>photonAt(v)[2]*1000;
  return panel(l('Two opposite deflections','两次反向偏转'),l('The slope changes at the two mirror centres. Mirror spacing and angle are fitted to the documented 400 mm displacement.','光路在两面镜子的中心先后改变斜率。镜间距和角度按公开的 400 毫米横向位移拟合。'),l('1.5° grazing incidence in this example','示意掠入射角 1.5°'),a.base+a.curve(y,orange)+(s.photon?a.cursor(x,y(x)):''));
 }
 const a=axis([0,.3,.6,.9,1.22],[0,25,50,75,100],l('Optical depth','光学厚度'),l('Transmission / %','透过率 / %'));
 const y=u=>100*Math.exp(-u);
 return panel(l('Thin the pulse with gas','用气体减弱光脉冲'),l('Equal increments of optical depth remove the same fraction of the remaining photons. The surviving photons retain their energy.','每增加相同的光学厚度，剩下的光子就按相同比例减少。透过的光子仍保持原来的能量。'),l('Simulated attenuation · I/I₀ = exp(−τ)','衰减示例 · I/I₀ = exp(−τ)'),a.base+a.curve(y,orange)+a.cursor(1.22*s.drift,100*transmitted(s.drift)));
}
