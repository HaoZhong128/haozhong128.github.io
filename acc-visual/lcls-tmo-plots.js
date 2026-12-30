import {chart,label,line,dot,blue,violet,teal,orange,grey,navy,hot} from './facility-chart.js';
import {TMO as G,tmoPort,frames,spot,pass,flightAt,radiusToE} from './lcls-tmo.js';
import {clamp,mix,TAU} from './lcls-time.js';
const arr=(n,fn)=>Array.from({length:n},(_,j)=>fn(j/(n-1),j));
const mm=(p,d)=>p.reduce((s,a,i)=>s+1000*(a-G.centre[i])*d[i],0);
const point=(a,x,y,c)=>dot(a.X(x),a.Y(y),c,5.5);
const segment=(a,x,y,x2,y2,c,w=1.8,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(x2),a.Y(y2)]],c,w,dash);
const graph=(a,title,description,note,marks)=>({title,description,note,svg:a.svg+marks});
function monitor(s,l){
 const a=chart([65,69,71,74,77,79.5,81],[0,25,50,75,100],l('Axial station / m','纵向位置 / m'),l('Relative intensity / %','相对强度 / %'));
 const positions=[G.gmd1,G.gmd2],bar=positions.map((x,j)=>segment(a,x,0,x,100,grey,2,'5 4')+label(a.X(x),34,'GMD '+(j+1))).join('');
 return graph(a,l('One pulse at two stations','同一光脉冲的前后读数'),l('The moving dot gives the fraction surviving absorption. The two monitors sample the same pulse.','圆点表示尚未被吸收的比例。前后两台监测器记录同一发脉冲。'),l('Illustrative gas column and stations · no losses at the monitor windows','气柱及监测器位置为示意 · 忽略监测窗口损耗'),bar+a.curve(x=>100*pass(x),violet)+a.cursor(s.x,s.transmission*100,orange));
}
function optics(s,l){
 const {i,x}=s,ax=l('Axial station / m','纵向位置 / m');
 if(i===3){
  const a=chart([80,83,86,89.6,91],[0,10,20,30,40],ax,l('Northward offset / mm','向北偏移 / mm'));
  const y=z=>-tmoPort(z)[2]*1e3;
  return graph(a,l('A small angular change','小角度逐渐分离光轴'),l('The offset grows only after reflection at M1K4. The broken line continues straight.','经过 M1K4 反射后，横向偏移才开始增长。虚线表示来光方向的延长线。'),l('Central ray · vertical graph scale enlarged','中心光线 · 图中纵轴放大'),segment(a,89.6,0,91,0,navy,2,'5 4')+a.curve(y,violet)+a.cursor(x,y(x),teal));
 }
 if(i===4){
  const a=chart([-12,-8,-4,0,4,8,12],[0,25,50,75,100],l('Horizontal offset / mm','水平偏移 / mm'),l('Profile / %','光强剖面 / %'));
  const b=u=>100*Math.exp(-.5*(u/3.6)**2);
  const marks=[-1,1].map(k=>segment(a,k*s.aperture,0,k*s.aperture,100,hot,3.5)).join('');
  return graph(a,l('A symmetric slit','对称的狭缝开口'),l('Only the region between the red edges is admitted. The other pair acts vertically.','两条红线之间的光可以通过。另一对挡板限制竖直方向。'),l('Example Gaussian profile and blade setting','高斯光强和开口设置为示例'),a.curve(b,grey)+line(arr(81,t=>{const p=(2*t-1)*s.aperture;return [a.X(p),a.Y(b(p))];}),violet)+marks);
 }
 if(i===5){
  const a=chart([94,96,98,100,102,103],[0,1,2,3],ax,l('Pumping stages passed','经过的抽气段数'));
  const pumps=[96.925,99.215,101.855],level=q=>pumps.filter(z=>q>=z).length;
  const pts=[[a.X(94),a.Y(0)],...pumps.flatMap((v,j)=>[[a.X(v),a.Y(j)],[a.X(v),a.Y(j+1)]]),[a.X(103),a.Y(3)]];
  return graph(a,l('Pump down in stages','逐段抽走气体'),l('Each step marks one side port. The central ray continues without hitting a valve.','每级台阶对应图中的一处侧向抽气口。光轴保持畅通。'),l('Schematic positions and count · no vacuum readings','抽气口位置和数量为示意 · 未使用真空实测值'),line(pts,teal)+a.cursor(x,level(x),violet));
 }
 const a=chart([102.7,103.4,104,104.6,105.2,105.8],[0,1,2,3,4],ax,l('Beam half-width / mm','光束半宽 / mm'));
 return graph(a,l('Two waists in the same plane','两方向在同一平面束腰重合'),l('Teal follows horizontal focusing and orange follows vertical focusing. Both reach a minimum at IP1.','绿色表示水平半宽，橙色表示竖直半宽。两者都在 IP1 处达到最小值。'),l('Example envelope · each minimum half-width is 20 µm','示意包络 · 两方向最小半宽均设为 20 µm'),a.curve(z=>spot(z,0)*1e3,teal)+a.curve(z=>spot(z,1)*1e3,orange)+a.cursor(x,s.width*1000,teal)+point(a,x,s.height*1000,orange));
}
function ion(s,l){
 const {i,x}=s;
 if(i===9||i===10){
  const pairs=i===9?[[-168,2],[-62,6],[-55.75,6]]:G.electrodes.map(d=>[d.a,d.diameter]);
  const a=chart(i===9?[-260,-215,-168,-120,-75,-45]:[-80,-60,-40,-20,0,20],i===9?[0,2,4,6,8]:[0,20,40,60,80],l('Relative to IP1 / mm','相对 IP1 的轴向位置 / mm'),l('Clear diameter / mm','通光直径 / mm'));
  const p=1000*(x-G.ip)/G.out[0];
  const bars=pairs.map(([u,v])=>segment(a,u,0,u,v,u>p?grey:teal,7)).join('');
  return graph(a,i===9?l('Bores on one axis','共轴通孔'):l('Fourteen apertures','14 片电极的孔径'),l('The purple marker follows the photon pulse toward zero. The blue-green bars mark apertures already crossed.','紫色标记跟随光脉冲向零点移动。青绿色柱表示已通过的孔。'),l('Electrodes at 5 mm pitch · beam travels to the right','电极中心间隔 5 mm · 光向右行进'),bars+a.cursor(p,0,violet));
 }
 if(i===11){
  const a=chart([-1.2,-.8,-.4,0,.4,.8,1.2],[0,25,50,75,100],l('Along beam / mm','光轴坐标 / mm'),l('Relative density / %','相对密度 / %'));
  const d=z=>100*Math.exp(-.5*(z/.45)**2),p=1000*(x-G.ip)/G.out[0];
  return graph(a,l('Overlap with the gas jet','光脉冲进入气束'),l('The photon pulse approaches a region of high target density at zero.','光脉冲接近零点处的高密度靶区。'),l('Illustrative Gaussian jet profile','气束密度取高斯剖面示例'),a.curve(d,teal)+a.cursor(clamp(p,-1.2,1.2),d(p),violet));
 }
 if(i===12){
  const a=chart([0,100,200,300,400,480],[0,1,2],l('Energy / eV','能量 / eV'),l('Photon and products','光子与电离产物'));
  return graph(a,l('Energy balance','单光子能量收支'),l('Purple is the photon. The final bar splits into ionization energy in orange and kinetic energy in blue.','紫色表示入射光子。下方条带的橙色部分为电离能，蓝色部分为动能。'),l('NIST neutral neon threshold · one final ionic state','NIST 中性氖电离阈值 · 单一离子末态'),segment(a,0,2,480,2,violet,12)+segment(a,0,1,G.binding*s.ion,1,orange,12)+segment(a,G.binding,1,G.binding+G.E*s.ion,1,blue,12)+label(354,96,'480.00 − 21.56 = 458.44 eV'));
 }
 const a=chart([0,45,90,135,180],[0,1,2,3],l('Angle to polarization / °','与偏振方向夹角 / °'),l('Relative yield','相对产额'));
 const y=t=>1+G.beta*(3*Math.cos(t*TAU/360)**2-1)/2;
 return graph(a,l('Directions with the same energy','等动能下的角分布'),l('The sample shell favours emission near the horizontal electric field.','示例球壳中的光电子较多沿水平电场方向发射。'),l('Dipole example · β = 1.3 is illustrative','偶极分布示例 · β = 1.3 为演示值'),a.curve(y,blue)+a.cursor(s.shell*180,y(s.shell*180),teal));
}
function charge(s,l){
 const {target:q,i}=s;
 if(i===14||i===15){
  const a=chart(i===14?[0,5,10,15,20,25,30]:[0,20,40,60,80,100],i===14?[-6,-4,-2,0,2]:[-60,-45,-30,-15,0,15],l('Flight progress / %','飞行进度 / %'),l('Distance along beam / mm','沿光轴位置 / mm'));
  const y=p=>mm(flightAt(q,p*.01),G.out);
  return graph(a,l('Longitudinal reversal','纵向速度反向'),l('A positive slope means motion with the light. A negative slope means motion back toward the sensor.','曲线斜率为正表示顺光飞行，为负表示逆光飞向探测器。'),l('Kinematic illustration · time rescaled','运动学插值示意 · 飞行时间已缩放'),a.curve(y,blue)+a.cursor(100*s.flight,y(100*s.flight),orange));
 }
 if(i===16){
  const a=chart([0,25,50,75,100],[-1,-.5,0,.5,1],l('Flight progress / %','飞行进度 / %'),l('Axial difference / mm','相对参考粒子的纵向位置差 / mm'));
  const marks=[-.91,0,.91].map((v,j)=>{const c=[blue,orange,teal][j],y=x=>v*(1-x/100)**2;return a.curve(y,c)+point(a,s.converge*100,y(100*s.converge),c);}).join('');
  return graph(a,l('Velocity focusing','相同速度聚焦到一点'),l('The position offsets of three electrons vanish at the ideal detector plane.','三个电子的起点位置差在理想像面处消失。'),l('Ideal interpolation · finite lens aberrations omitted','理想插值 · 未加入实际透镜像差'),marks);
 }
 if(i===17){
  const a=chart([0,1,2,3,4,5,6,7],[0,32,64,96,128],l('Wall impacts','撞壁次数'),l('Example carriers','示例电子数'));
  const pts=arr(8,(_,j)=>[a.X(j),a.Y(2**j)]);
  const j=Math.floor(7*s.gain);
  return graph(a,l('A cascade inside one pore','单个孔道内的电子雪崩'),l('One incoming electron can liberate several secondary electrons at each collision.','单个电子每次撞击孔壁都可能释放多个次级电子。'),l('Example of doubling at each bounce · actual gain varies','示意取每次碰撞倍增一倍 · 实际增益会变化'),line(pts,blue)+point(a,j,2**j,orange));
 }
 if(i===18){
  const a=chart([0,25,50,75,100],[0,25,50,75,100],l('Transit / %','跨越间隙的进度 / %'),l('Relative light / %','相对光强 / %'));
  const y=x=>clamp((x-68)/32)*100;
  return graph(a,l('From a charge packet to a flash','从电荷包到光点'),l('Light appears as the packet reaches the screen. The transverse position is retained.','电子云抵达荧光屏时产生可见光，横向位置被保留下来。'),l('Illustrative onset · no decay-time measurement','亮度起始为示意 · 未使用实测余辉时间'),a.curve(y,teal)+a.cursor(s.light*100,y(s.light*100),orange));
 }
 const a=chart([-220,-180,-140,-100,-60],[0,50,100,150,200,220],l('Along X-ray axis / mm','光轴坐标 / mm'),l('Side offset / mm','横向偏移 / mm'));
 const proj=p=>[a.X(mm(p,G.out)),a.Y(mm(p,G.H))];
 const k=s.read<.48?0:s.read<.83?1:2,steps=[0,.48,.83,1],p=mix(G.readout[k],G.readout[k+1],(s.read-steps[k])/(steps[k+1]-steps[k]));
 return graph(a,l('A separate optical path','独立的可见光光路'),l('Green follows the visible ray to the camera. Violet marks the incident X-ray direction.','绿色为可见光到达相机的路径。紫色为入射 X 射线方向。'),l('Example side-view geometry · incident light passes through the bore','侧向观察光路示例 · 入射光走镜面通孔'),segment(a,-220,0,-60,0,violet,3)+segment(a,-203,35,-168,0,navy,4)+line(G.readout.map(proj),teal)+dot(...proj(p),orange,5));
}
function image(s,l){
 const {i}=s;
 if(i===21||i===22){
  const a=chart([0,10,20,30,40],[0,150,300,450,600],l('Image radius / mm','像面半径 / mm'),l('Transverse energy / eV','横向动能 / eV'));
  const marks=segment(a,0,G.E,40,G.E,orange,1.9,'6 4')+segment(a,3,0,3,600,grey,2.5)+a.curve(radiusToE,blue)+a.cursor(s.radius,radiusToE(s.radius),s.radius>=3?teal:hot);
  return graph(a,l('Energy in the image plane','像面内的横向动能'),l('Orange marks the total input energy. Inside the 3 mm blind radius the marker turns red.','橙色虚线表示输入总动能。进入半径 3 mm 的盲区后，圆点变红。'),l('Example coefficient · E⊥ = 0.3463 r² for r in mm','示例系数 · 以 mm 计半径时 E⊥ = 0.3463 r²'),marks);
 }
 const a=chart([3,10,20,30,40],[0,100,200,300,400,500,600],l('Image radius / mm','像面半径 / mm'),l('Hits per 1 mm bin','每 1 mm 分箱的事件数'));
 let marks=s.bins.map((v,j)=>segment(a,j+3.5,0,j+3.5,v,teal,9)).join('');
 if(i===23)marks+=line(s.model.map((v,j)=>[a.X(j+3.5),a.Y(v*frames.length)]),orange,2.9);
 return graph(a,i===20?l('Accumulated radii','累积落点的半径分布'):l('Trial energy and observed radii','试探动能与合成半径分布'),
  i===20?l('Each green bar counts hits in a narrow annulus. The outer part of the projection collects many hits.','绿色柱统计每个窄圆环内的落点，较多落点集中在投影外缘。'):l('The orange prediction moves over the same synthetic counts used in the image.','橙线为试探模型的预测，柱状图来自画面中同一组合成事件。'),
  l('Synthetic hits · 3–40 mm acceptance · 10% energy response','合成事件 · 接收半径 3–40 mm · 能量展宽设为 10%'),marks);
}
export function tmoPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e;
 return (s.i<=2?monitor:s.i<=8?optics:s.i<=13?ion:s.i<=19?charge:image)(s,l);
}

