import {chart,label,line,dot,teal,blue,violet,orange,navy,grey,hot} from './facility-chart.js';
import {BLOCH as G,blochPort,halfSize,angleOf,dispersion,events,fermiMap,modelBand,coords,orbitRadius,electron} from './maxiv-bloch.js';
import {clamp,rad} from './maxiv-time.js';
const point=(a,x,y,c=orange,r=5)=>dot(a.X(x),a.Y(y),c,r);
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const out=(a,title,description,note,svg)=>({title,description,note,svg:a.svg+svg});
const array=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const ax=l=>l('Distance from source / m','距光源中心 / m');
const example=l=>l('Example envelopes · transverse dimensions enlarged','包络为示例 · 横向尺寸放大');
function optical(s,l){
 const {s:x,i}=s;
 if(i===0||i===1||i===2||i===3||i===8||i===12||i===13||i===14){
  const xs=i<4?[0,4,8,12,14,17]:i===8?[17,19,21,23,25,27.2]:i===14?[37.2,37.4,37.6,37.8,38,38.2]:[27.2,29,31,33,35,37.2,38.2];
  const a=chart(xs,[0,2,4,6],ax(l),l('Beam half-width / mm','光束半宽 / mm'));
  const marks=[teal,orange].map((c,j)=>{const w=z=>1000*halfSize(z,j,s.vgap);return a.curve(w,c)+point(a,x,w(x),c);}).join('');
  return out(a,l('One beam, two planes','两个方向上的光束包络'),l('Green follows the horizontal plane and orange the vertical plane. Each dot moves with the light.','绿色表示水平方向，橙色表示竖直方向。圆点跟随光束前进。'),example(l),marks);
 }
 if(i===4||i===5){
  const a=chart([15.7,15.8,15.9,16,16.1],[0,10,20,30,42],ax(l),l('Vertical rise / mm','竖直抬升 / mm'));
  const y=z=>blochPort(z)[1]*1000;
  return out(a,l('A parallel output axis','出射光轴与来光平行'),l('M2 tilts the incoming ray. The grating restores the original direction at the selected energy.','M2 使光线向上倾斜，光栅让选定能量的出射光恢复原传播方向。'),l('42 mm offset · M2 position derived for 21 eV and cff 2.25','偏移 42 mm · M2 位置按 21 eV 和 cff 2.25 推算'),a.curve(y,violet)+a.cursor(x,y(x),teal));
 }
 if(i===6||i===7){
  const a=chart([-23,-12,0,12,23],[-160,-80,0,80,160],l('Offset from 21 eV / meV','相对 21 eV 偏差 / meV'),l('Vertical angle / µrad','竖直角度 / µrad'));
  const y=e=>angleOf(21+e*.001)*1e6;
  return out(a,l('Dispersion about the selected ray','中心光线两侧的色散'),l('A higher photon energy leaves at a different vertical angle. The central ray defines zero.','能量较高和较低的光沿不同竖直角度离开光栅。中心光线定义零点。'),l('First diffraction order · 1,250 nm pitch','一级衍射 · 刻线间距 1,250 nm'),a.curve(y,violet)+[-23,-4,-1,0,1,4,23].map(z=>point(a,z,y(z),z===0?teal:z<0?orange:blue)).join(''));
 }
 if(i===9){
  const a=chart([-1,-.5,0,.5,1],[-80,-40,0,40,80],l('Offset / meV','能量偏差 / meV'),l('Height at exit slit / µm','出射狭缝处的高度 / µm'));
  const y=e=>dispersion(21+e*.001,G.slit)*1e6;
  return out(a,l('Geometric acceptance','狭缝的几何接收范围'),l('Only the central heights between the orange lines pass. Finite source size broadens the measured response.','只有两条橙线之间的光能通过。有限光源尺寸会使实测谱线展宽。'),l('Central rays only · measured resolution about 1 meV','仅计算中心光线 · 实测分辨约 1 meV'),bar(a,-1,10,1,10,orange)+bar(a,-1,-10,1,-10,orange)+a.curve(y,violet)+point(a,0,0,teal));
 }
 if(i===10){
  const a=chart([1,2,3],[0,21,42,63],l('Diffraction order','衍射级次'),l('Coincident energy / eV','重叠的光子能量 / eV'));
  return out(a,l('Orders sharing one direction','不同级次沿同一方向出射'),l('The grating selects the product of order and wavelength. Each bar has the same product.','光栅按级次与波长的乘积选向。三根柱所对应的乘积相同。'),l('Possible overlaps · no assumed harmonic intensity','可能重叠的能量 · 未假设谐波强度'),[1,2,3].map(k=>bar(a,k,0,k,k*21,k===1?teal:grey,17)+point(a,k,k*21,k===1?teal:orange)).join(''));
 }
 if(i===11){
  const a=chart([0,50,100,150,200],[0,5,10,15,20],l('Slit height / µm','狭缝高度 / µm'),l('Geometric image / µm','几何像高度 / µm'));
  return out(a,l('Change the object size','调整狭缝高度'),l('The dashed line is the geometric prediction. At small openings, optics limit the spot.','虚线表示几何光学预测。开口很小时，镜面光学质量限制最小光斑。'),l('Simplified 10 µm floor in this direction','该方向的最小光斑示意取 10 µm'),bar(a,0,0,200,20,navy,1.7,'4 5')+a.curve(z=>Math.max(10,z/10),teal)+point(a,s.vgap,Math.max(10,s.vgap/10)));
 }
 const a=chart([-10,-5,0,5,10],[-15,-10,-5,0,5,10,15],l('Horizontal / µm','水平 / µm'),l('Vertical / µm','竖直 / µm'));
 return out(a,l('Image and surface footprint','几何像与表面投影'),l('The green outline is the normal-incidence image. Orange includes the stretch on an inclined sample.','绿色表示垂直入射的几何像，橙色计入样品倾斜带来的投影拉伸。'),l('Example geometry · 50° from the surface normal','示例几何 · 入射方向与表面法线夹角为 50°'),[5,5/Math.cos(50*rad)].map((w,j)=>line([[-w,-10],[w,-10],[w,10],[-w,10],[-w,-10]].map(([x,y])=>[a.X(x),a.Y(y)]),j?orange:teal)).join(''));
}
function analyzer(s,l){
 const {i,target:q}=s;
 if(i===16||i===26){
  const a=chart([15.95,16.1,16.31,16.5,16.66],[0,.2,.4,.6,.8],l('Kinetic energy / eV','动能 / eV'),l('Binding energy / eV','束缚能 / eV'));
  const y=x=>G.photon-G.work-x,t=i===26?s.channel:s.charge,x=G.photon-G.work-.35*t;
  return out(a,l('Measure down from the Fermi level','从费米能级向下量取'),l('The Fermi reference is 16.66 eV in this example. A 16.31 eV hit gives a binding energy of 0.35 eV.','本例费米参考值为 16.66 eV。落点对应 16.31 eV 时，束缚能为 0.35 eV。'),l('Grounded example · matched work functions of 4.34 eV','接地示例 · 两端功函数均取 4.34 eV'),a.curve(y,teal)+a.cursor(x,y(x),orange));
 }
 if(i===17||i===18||i===20){
  const a=chart([-15,-10,-5,0,5,10,15],[-14,-7,0,7,14],l('Emission angle / °','发射角 / °'),l('Along the slit / mm','沿狭缝长边 / mm'));
  const y=x=>x*14/15;
  return out(a,l('Angle becomes slit height','发射角映射为狭缝高度'),l('The five launch angles are imaged at five heights. The orange point follows the 8° example.','五个发射角对应五个像高。橙点标出选中的 8° 事件。'),l('Illustrative angular calibration · straight 0.2 mm entrance slit','角度标定为示意 · 入口直缝宽度 0.2 mm'),a.curve(y,teal)+[-12,-6,0,8,12].map(x=>point(a,x,y(x),x===8?orange:blue)).join(''));
 }
 if(i===19){
  const a=chart([0,.25,.5,.75,1],[10,12,14,16,18],l('Retardation progress','减速进度'),l('Energy in lens / eV','透镜中的电子动能 / eV'));
  const y=t=>q.kinetic-(q.kinetic-G.pass)*t,x=(q.kinetic-s.passE)/(q.kinetic-G.pass);
  return out(a,l('A shared energy shift','各电子经历相同的能量平移'),l('Three initial energies remain distinct while the lens brings the centre to 10 eV.','三种动能保持差异，透镜把居中的电子减速到 10 eV。'),l('Simplified retardation · the offset is 6.31 eV','简化减速过程 · 能量平移 6.31 eV'),[-.28,0,.27].map((d,j)=>a.curve(t=>y(t)+d,[teal,blue,hot][j])).join('')+a.cursor(x,s.passE));
 }
 if(i===21||i===22){
  const a=chart([0,45,90,135,180],[188,194,200,206,212],l('Bend angle / °','弯转角 / °'),l('Radius / mm','弯转半径 / mm'));
  const svg=[.08,.35,.63].map((b,j)=>{const e=electron(8,b),c=[hot,blue,teal][j],y=x=>1000*orbitRadius(e,x*rad);return a.curve(y,c)+point(a,180*s.phi,y(180*s.phi),c);}).join('');
  return out(a,l('Dispersion between hemispheres','同心半球内的能量色散'),l('The 10 eV trajectory holds a constant radius. Red is faster and green is slower.','10 eV 电子的轨道半径保持不变。红色动能较高，绿色较低。'),l('Ideal inverse-square field · tangential entry','理想平方反比场 · 沿切线入射'),svg);
 }
 const a=chart([-15,-10,-5,0,5,10,15],[-15,-10,-5,0,5,10,15],l('Radial offset / mm','半径偏差 / mm'),l('Along slit / mm','狭缝方向 / mm'));
 return out(a,l('One position, two labels','一个落点记录两个量'),l('Horizontal displacement resolves energy. Height retains the angle. The selected event lies at the reference radius.','横向偏移区分能量，高度保留角度。选中事件落在参考半径上。'),l('Illustrative projection before camera calibration','相机标定前的投影示例'),bar(a,0,-15,0,15,teal)+bar(a,-15,7.47,15,7.47,grey)+point(a,0,7.47,orange,7));
}
const dots=(a,items,x,y,c,opacity=.7)=>'<path d="'+items.map(q=>'M'+a.X(x(q)).toFixed(1)+' '+a.Y(y(q)).toFixed(1)+'h.2').join('')+'" fill="none" stroke="'+c+'" stroke-linecap="round" stroke-width="3.1" opacity="'+opacity+'"/>';
const cache={};
function spectrum(s,l){
 if(s.i===25){
  const a=chart([-15,-10,-5,0,5,10,15],[15.9,16.1,16.3,16.5,16.7],l('Angle / °','角度 / °'),l('Kinetic energy / eV','动能 / eV'));
  return out(a,l('Detector coordinates after calibration','标定后的角度与动能'),l('Invert each CCD pixel centre to recover kinetic energy and angle. The electronic deflector setting supplies the second angle.','逐个反演 CCD 像元中心，得到动能和发射角。另一角度由电偏转设置提供。'),l('Synthetic exposure · 10 eV fixed pass energy','合成曝光 · 通能固定在 10 eV'),dots(a,events.slice(0,s.written),q=>q.angle,q=>q.kinetic,blue)+bar(a,-15,16.66,15,16.66,orange,1.4,'4 4'));
 }
 if(s.i===27){
  const a=chart([-15,-10,-5,0,5,10,15],[-.6,-.3,0,.3,.6],l('Emission angle / °','发射角 / °'),'k∥ / Å⁻¹');
  const y=x=>coords(G.target.kinetic,x).k;
  return out(a,l('The sine of the angle','由正弦关系得到平行波矢'),l('At one kinetic energy, opposite angles correspond to opposite in-plane momenta.','同一动能下，正负发射角对应方向相反的面内动量。'),l('Normal aligned with lens · photon momentum neglected','法线对准透镜轴 · 忽略光子动量'),a.curve(y,blue)+a.cursor(s.theta,y(s.theta),orange)+point(a,8,G.target.k,teal));
 }
 if(s.i===28){
  const a=chart([-.5,-.25,0,.25,.5],[-.8,-.6,-.4,-.2,0],l('In-plane wave vector / Å⁻¹','面内波矢 / Å⁻¹'),'E − Eᶠ / eV');
  cache.band??=dots(a,events,q=>q.k,q=>-q.binding,teal,.66);
  const ridge=line(array(161,t=>{const x=(2*t-1)*s.trial*G.fermi;return [a.X(x),a.Y(-modelBand(x))];}),orange,2.1);
  return out(a,l('An occupied dispersion','占据态的色散'),l('The orange curve traces the model band through the same reconstructed events. The Fermi level is at zero.','橙线沿同一批重建事件追踪模型能带，零点对应费米能级。'),l('Synthetic parabolic band · no specific material','抛物线能带为合成示例 · 不对应具体材料'),cache.band+ridge+point(a,G.target.k,-G.target.binding,blue));
 }
 // Equal screen scales for k₁ and k₂. Reserve the two sides for labels.
 const X=x=>356+149*x,Y=y=>118.5-149*y;
 const area={X,Y,svg:bar({X,Y},-.5,0,.5,0,grey)+bar({X,Y},0,-.5,0,.5,grey)+label(356,26,'k₂ / Å⁻¹')+label(503,125,'k₁ / Å⁻¹')+label(256,125,'−0.5')+label(449,125,'0.5')+label(356,217,'−0.5')};
 const rows=fermiMap.slice(0,s.scan+1).map((v,j)=>dots(area,v.points,q=>q.k,q=>q.ky,j===s.scan?orange:teal,.94)).join('');
 const angle=fermiMap[s.scan].angle;
 const current=line(array(83,t=>{const q=coords(16.66,30*t-15,angle);return [X(q.k),Y(q.ky)];}),blue,1.65,'3 4');
 return out(area,l('Build a constant-energy contour','拼合等能轮廓'),l('Keep measured hits between the two orange guides on the detector. A new cut adds two arcs and leaves unknown sectors blank.','只用探测面上两条橙线之间的像元。每个切面增加两段短弧，未被采样的区域留空。'),l('23 simulated cuts · first 35 meV below the Fermi level','23 个模拟切面 · 费米能级下方 35 meV'),rows+current+label(130,103,'φ = '+angle+'°',orange)+label(560,103,(s.scan+1)+' / 23',navy));
}
export function blochPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e;
 return (s.i<=15?optical:s.i<=24||s.i===26?analyzer:spectrum)(s,l);
}
