import {UE,orbit,peak,harmonic,through,nullEnergy,pgm,fan,Z,axis,ray,phaseSetting} from './bessy-light.js';
import {lerp,sub} from './bessy-time.js';
import {SR} from './bessy-track.js';
export const lightText={
 apple:['Slide the magnet rows','磁排平移与偏振控制','UE49 has four rows of magnets. Two diagonally opposite rows slide along the beam. The longitudinal shift changes how the two transverse fields combine. A second component appears in the electron motion.','UE49 有四排磁块。对角的两排沿束流方向滑动，改变两组横向磁场的叠加方式。原先只在一个平面摆动的电子，逐渐出现另一方向的运动。','APPLE II · 64 × 49 mm'],
 ellipse:['An elliptical orbit','电子绕出的椭圆','Watch from just above the gap. The horizontal and vertical excursions peak a quarter period apart. The violet loop shows the path looking along the beam. Reversing the row shift reverses the sense of rotation.','从磁隙上方看，水平位移和竖直位移的峰值相差四分之一周期。紫色环线描出沿束流方向看的轨迹。把磁排错位方向反过来，电子绕行的旋向也会反过来。','Kₓ ≈ 1.32 · Kᵧ ≈ 1.01'],
 harmonic:['Why the third harmonic?','为什么选择第三谐波','At 1.7 GeV this 49 mm undulator cannot reach the iron L₃ edge on its fundamental. With an elliptical orbit the third harmonic can reach 707 eV. The gold field adds in phase. At 710.68 eV the violet field cancels after 64 periods.','在 1.7 GeV 下，周期 49 毫米的波荡器用基频达不到铁的 L₃ 吸收边。本例用椭圆轨迹的第三谐波得到 707 eV。金色波同相增强。紫色的 710.68 eV 分量逐渐失相，到第 64 周期正好相消。','3 × 235.67 ≈ 707 eV'],
 tangent:['The soft X-rays continue','软 X 射线沿切线离环','The downstream dipole bends the electron back into the ring. Light from the same straight continues ahead. Follow the tangent to the first mirror shared by the UE49 branches.','下游弯铁使电子转回储存环，光子沿同一直段的切线继续向前。跟着这束软 X 射线走到 UE49 几条支路共用的第一面反射镜。','L08 → UE49-PGMa'],
 select:['Choose the SPEEM branch','选择通往 SPEEM 的支路','The cylindrical mirror M1 deflects the beam sideways and collimates the light for the monochromator. In this setting the light goes to PGMa. Switching mirrors route the beam to one station at a time.','柱面镜 M1 将光束转向侧方，送出供单色器使用的准直光。这次选择 PGMa 支路。切换镜的作用是选择下游去向，同一时刻只有选中的支路接收这束光。','M1 · 4.008°'],
 grating:['A mirror and a grating','预镜与平面光栅','M2 sends the beam up to the ruled surface. Light from successive grooves adds in phase in selected directions. First-order diffraction sends the 707 eV ray back to a horizontal path.','预镜 M2 先把光向上反射到光栅。相邻刻线发出的波只在特定方向同相叠加。这里取一级衍射，让 707 eV 的光重新沿水平方向传播。','1,200 mm⁻¹ · m = 1'],
 disperse:['Sort photons by energy','把光子能量变成位置','Different energies leave the grating at different angles. The toroidal mirror M3 directs them to different heights at the exit slit. The photon energy stays the same along each individual path.','不同能量的光子离开光栅时角度不同。环面镜 M3 把它们聚到出口狭缝处的不同高度。沿任意一条光路追踪，单个光子的能量始终不变。','M3 → 26.685 m'],
 slit:['Trim the energy band','收窄选出的能带','Two blades approach the central ray. Off-energy light now strikes the metal. The surviving strip spans a narrower range of energies, with fewer rays passing through.','两片刀口向中心光线靠近。偏离目标能量的光逐渐落在金属上。缝越窄，能穿过的光线越少，选出的能量范围也越小。','120 → 30 µm'],
 refocus:['Image the slit on the film','将狭缝成像在薄膜上','The ellipsoidal M4 mirror turns the beam down by four degrees and forms a smaller image of the slit. At the film the X-rays arrive just 16° above its surface. The microscope collects electrons along the surface normal.','椭球面镜 M4 将光束向下偏转 4°，把狭缝缩小成像在薄膜上。光束与样品表面的夹角只有 16°。显微镜沿着表面法线收集从薄膜逸出的电子。','M4 → 0.5 m → Fe']
};
const degrees=180/Math.PI;
const separation=z=>{
 const p=sub(SR.at(105+z),SR.at(105)),v=SR.dir(105);
 return Math.abs(p[0]*v[2]-p[2]*v[0]);
};
const span=z=>{
 const c=axis(z),p=ray(fan.find(p=>p.energy===707&&p.j===2&&p.i===0),z);
 return Math.abs(p[1]-c[1])*2e6;
};
export function lightReading(id,s,l){
 const z=[l('From UE49','距光源'),s.z.toFixed(3)+' m'];
 switch(id){
 case 'apple':return [[l('Row shift','磁排错位'),(s.setting.shift*1000).toFixed(2)+' mm'],[l('Horizontal K','水平方向 K'),s.setting.kx.toFixed(2)],[l('Vertical K','竖直方向 K'),s.setting.ky.toFixed(2)]];
 case 'ellipse':{const [x,y]=orbit(s.z,1,true);return [[l('Horizontal x','水平位置'),(x*1e6).toFixed(2)+' µm'],[l('Vertical y','竖直位置'),(y*1e6).toFixed(2)+' µm'],[l('Phase lag','相位差'),'90°']];}
 case 'harmonic':return [[l('Periods','已过周期'),s.n+' / 64'],[l('Fundamental','基频能量'),harmonic(1).toFixed(2)+' eV'],[l('Third harmonic','第三谐波'),'707 eV']];
 case 'tangent':return [[l('Separation','横向间距'),separation(s.z).toFixed(3)+' m'],z,[l('Electron beam','电子能量'),'1.7 GeV']];
 case 'select':return [[l('Route','光路'),s.z<Z.m1?'UE49':'PGMa'],z,[l('Deflection','光线偏转'),s.z<Z.m1?'0°':'4.008°']];
 case 'grating':return [[l('Wavelength','波长'),pgm.wavelength.toFixed(4)+' nm'],['α',(degrees*pgm.alpha).toFixed(3)+'°'],['β',(degrees*pgm.beta).toFixed(3)+'°']];
 case 'disperse':return [[l('To exit slit','距狭缝'),(Z.slit-s.z).toFixed(3)+' m'],[l('Selected','目标能量'),'707 eV'],[l('Grating order','光栅衍射级次'),'1']];
 case 'slit':return [[l('Slit height','狭缝高度'),s.gap.toFixed(1)+' µm'],[l('Rays passed','通过光线'),s.pass+' / '+fan.length],[l('Stopped','截获光线'),fan.length-s.pass]];
 case 'refocus':return [[l('To sample','距样品'),(Z.focus-s.z).toFixed(3)+' m'],[l('M4 bend','M4 偏转'),'4°'],[l('Above surface','掠入射角'),'16°']];
 }
}
const blue='#1767b3',teal='#008478',rust='#c45b14',violet='#8251bc',dark='#37556b',grey='#d2e1ea',red='#c94453';
const q=v=>+v.toFixed(2),txt=(x,y,s,c=dark,a='start',w=500)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+a+'" style="fill:'+c+';font-size:14px;font-weight:'+w+'">'+s+'</text>';
const line=(pts,c=grey,w=1.2,d='none')=>'<polyline points="'+pts.map(p=>p.map(q).join(',')).join(' ')+'" fill="none" stroke-width="'+w+'" stroke="'+c+'" stroke-linejoin="round" stroke-dasharray="'+d+'"/>';
const dot=(x,y,c,r=4)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" fill="'+c+'" r="'+r+'"/>';
const seq=(n,a,b,fn)=>Array.from({length:n},(_,i)=>fn(lerp(a,b,i/(n-1)),i));
export function lightPlot(stage,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;let v='',title,description,note;
 const axes=(xs,ys,X,Y,lab,unit)=>{
  v+=txt(19,21,unit)+txt(693,238,lab,dark,'end');
  for(const a of xs)v+=txt(X(a),219,a,dark,'middle');
  for(const a of ys)v+=line([[62,Y(a)],[652,Y(a)]])+txt(54,Y(a)+5,a,dark,'end');
 };

 const mark=(x,y,c=rust)=>line([[x,35],[x,194]],c,1.1,'4 4')+dot(x,y,c,5);
 if(stage==='apple'){
  title=l('A second field component','从单向摆动到双向摆动');
  description=l('Follow the dots as the diagonal magnet rows shift by a quarter period. Kᵧ grows from zero while Kₓ falls.','跟着图中的两个点，观察对角磁排移动四分之一周期时，Kᵧ 如何从零开始增大，Kₓ 如何减小。');
  note=l('Illustrative phase law at a fixed gap','固定磁隙下的示例相位关系');
  const X=x=>62+590*x/12.25,Y=k=>191-k*75;
  axes([0,3,6,9,12.25],[0,.5,1,1.5,2],X,Y,'Δz / mm','K');
  for(const [k,c,x]of [['kx',blue,393],['ky',teal,520]]){
   v+=line(seq(91,0,1,t=>[X(t*12.25),Y(phaseSetting(t)[k])]),c,2.8)+dot(X(s.h*12.25),Y(s.setting[k]),c,5.2)+txt(x,22,k==='kx'?'Kₓ':'Kᵧ',c,'middle',620);
  }
  v+=line([[X(12.25*s.h),38],[X(12.25*s.h),194]],rust,1.6,'4 4');
 }else if(stage==='ellipse'){
  title=l('An end view of the orbit','沿轴线看电子轨迹');
  description=l('The two excursions have different amplitudes. Their relative phase gives the orbit its elliptical shape.','横向和竖向的振幅不同。两个方向的振动有相位差，电子每走完一个周期就绕出一个椭圆。');
  note=l('Centre of device · transverse axes in µm','波荡器内部 · 两轴均用微米');
  const X=x=>356+34*x,Y=y=>117-34*y;
  for(let i=-4;i<=4;i+=2)v+=line([[X(i),31],[X(i),201]])+txt(X(i),220,i,dark,'middle');
  for(let i=-2;i<=2;i++)v+=line([[190,Y(i)],[520,Y(i)]])+txt(179,Y(i)+4,i,dark,'end');
  const point=z=>{const [x,y]=orbit(z,1,true);return [X(x*1e6),Y(y*1e6)];};
  v+=line(seq(161,0,.049,point),teal,2.4)+txt(153,21,'y / µm')+txt(583,220,'x / µm');
  const p=point(s.z);v+=line([[X(0),Y(0)],p],violet,2.6)+line(seq(32,s.z-.009,s.z,point),blue,4.1)+dot(...p,blue,6);
 }else if(stage==='harmonic'){
  title=l('A sharper peak at 707 eV','707 eV 附近的谱峰');
  description=l('The peak narrows towards the dashed 64-period curve. Watch the violet point fall to the first minimum as the fields cancel.','实线逐渐收窄至虚线所示的 64 周期干涉峰。观察紫点怎样随电场相消降至第一个极小值。');
  note=l('Single electron · normalized intensity · fields offset','单电子归一化强度 · 两条场曲线上下错开展示');
  const X=x=>357+(x-707)*9.8,Y=y=>193-y*149;
  axes([677,687,697,707,717,727,737],[0,.25,.5,.75,1],X,Y,'eV','I / Iₘₐₓ');
  v+=line(seq(421,677,737,e=>[X(e),Y(peak(e,64))]),dark,1.7,'4 4')+line(seq(421,677,737,e=>[X(e),Y(peak(e,s.n))]),rust,2.6);
  v+=txt(506,22,'N = '+s.n,rust)+dot(X(707),Y(1),rust);
  const xx=X(nullEnergy),yy=Y(peak(nullEnergy,s.n));
  v+=line([[xx,Y(0)],[xx,Y(1)]],violet,1.3,'3 3')+dot(xx,yy,violet,5)+txt(xx,22,'710.68 eV',violet,'middle');
 }else if(stage==='tangent'){
  title=l('One trajectory starts bending','从共线到分离');
  description=l('Look at the separation perpendicular to the photon axis. It is zero in the straight and increases after the bending magnet.','光和电子在直段中共线，横向间距为零。进入弯铁后，电子逐渐远离光子沿用的直线。');
  note=l('Reference orbit measured from the tangent','相对出光切线的参考轨道偏移');
  const X=x=>62+590*x/11,Y=y=>190-99*y;
  axes([0,2,4,6,8,10],[0,.5,1,1.5],X,Y,'s / m','Δx / m');
  for(const m of [5.1825,9.8175])v+=line([[X(m),39],[X(m),190]],grey,44)+txt(X(m),24,'B',dark,'middle');
  v+=line(seq(181,0,11,z=>[X(z),Y(separation(z))]),blue,2.6)+line([[62,Y(0)],[652,Y(0)]],rust,2.4)+mark(X(s.z),Y(separation(s.z)),blue);
 }else if(stage==='select'){
  title=l('A turn in the horizontal plane','俯视光束转向');
  description=l('M1 sets a new direction for the whole beam. Even a small deflection builds up a visible offset before the grating.','M1 改变整束光的方向。偏转角看起来很小，但到达光栅前已经积累出明显的横向偏移。');
  note=l('Offset from the original tangent','相对原始切线的横向距离');
  const X=x=>62+590*(x-10)/9,Y=y=>191-266*y;
  axes([10,11.475,13,15,17,19],[0,.2,.4,.6],X,Y,'s / m','x / m');
  v+=line([[X(Z.m1),36],[X(Z.m1),190]],teal,3)+txt(X(Z.m1),20,'M1',teal,'middle')+line([[62,191],[652,191]],dark,1.5,'3 4');
  v+=line(seq(121,10,19,z=>[X(z),Y(axis(z)[0])]),rust,2.8)+mark(X(s.z),Y(axis(s.z)[0]));
 }else if(stage==='grating'){
  title=l('Two surfaces set the height','两块光学元件改变束高');
  description=l('The pre-mirror sets the angle of incidence. The grating redirects 707 eV photons horizontally. The outgoing beam is higher than the incoming beam.','预镜确定光栅上的入射角。光栅把 707 eV 的光折回水平方向，出射光束的高度高于入射光束。');
  note=l('Side view · M2 to G spacing illustrative','侧视图 · 预镜与光栅间距示意');
  const X=x=>62+590*(x-18.5)/.85,Y=y=>191-y*3.65;
  axes([18.5,18.65,18.84,19,19.175,19.35],[0,10,20,30,40],X,Y,'s / m','y / mm');
  for(const [name,z]of [['M2',Z.m2],['G',Z.g]])v+=line([[X(z),34],[X(z),190]],grey,2,'3 3')+txt(X(z),21,name,teal,'middle');
  v+=line([18.5,Z.m2,Z.g,19.35].map(z=>[X(z),Y(axis(z)[1]*1000)]),rust,2.6)+mark(X(s.z),Y(axis(s.z)[1]*1000));
 }else if(stage==='disperse'){
  title=l('Three paths through M3','三种能量，三个落点');
  description=l('The red ray is below the selected energy and the violet ray above. Compare their heights with the 707 eV ray on the way to the slit.','红色光线能量偏低，紫色光线能量偏高。观察它们到达狭缝前，相对中央 707 eV 光线的高度怎样变化。');
  note=l('Height relative to the selected ray','相对中心光线的高度');
  const X=x=>62+590*(x-Z.g)/(Z.slit-Z.g),Y=y=>115-23*y;
  axes([19.175,20.675,22,24,26.685],[-3,-1.5,0,1.5,3],X,Y,'s / m','Δy / mm');
  for(const [e,c,x]of [[695,red,193],[707,rust,349],[719,violet,514]]){
   const p=fan.find(q=>q.energy===e&&q.i===0&&q.j===0);
   const point=z=>[X(z),Y((ray(p,z)[1]-axis(z)[1])*1e3)];
   v+=line([Z.g,Z.m3,Z.slit].map(point),c,2.6)+dot(...point(s.z),c,5)+txt(x,22,e+' eV',c,'middle');
  }
 }else if(stage==='slit'){
  title=l('Which energies get through?','哪些能量能够通过');
  description=l('The two green lines are the blades. As the opening closes, fewer dots lie inside it. Dots outside the opening turn grey.','两条绿色线代表刀口。开口收窄时，落在两条线之间的点逐渐减少。被截获的点显示为灰色。');
  note=l('Near 707 eV · samples, not flux','707 eV 邻域 · 抽样光线数');
  const X=x=>357+1880*x,Y=y=>116-1.21*y;
  axes([-.14,-.09,-.04,0,.04,.09,.14],[-60,-30,0,30,60],X,Y,'E − 707 eV','y / µm');
  for(const sign of [-1,1])v+=line([[62,Y(sign*s.gap/2)],[652,Y(sign*s.gap/2)]],teal,2.8);
  for(const p of fan.filter(p=>!p.i&&Math.abs(p.energy-707)<.2)){
   const c=!through(p,s.gap)?grey:p.energy<707?red:p.energy>707?violet:rust;
   v+=dot(X(p.energy-707),Y(p.offset*1e6),c,2.5);
  }
 }else if(stage==='refocus'){
  title=l('After the exit slit','光束离开狭缝之后');
  description=l('Two rays at the same energy separate after the slit. M4 bends the upper and lower parts of the beam towards the same spot.','两条同能量光线离开狭缝后逐渐分开。M4 改变它们的方向，使上下两侧的光线在样品处重新会聚。');
  note=l('Illustrative vertical extent · central energy','中心能量光线的竖向展宽示意');
  const X=x=>62+590*(x-Z.slit)/(Z.focus-Z.slit),Y=y=>116-y*36;
  axes([26.685,28,30,32,33.785],[-2,-1,0,1,2],X,Y,'s / m','Δy / mm');
  v+=line([[X(Z.m4),38],[X(Z.m4),191]],grey,2)+txt(X(Z.m4),21,'M4',teal,'middle');
  for(const a of [-1,1])v+=line(seq(157,Z.slit,Z.focus,x=>[X(x),Y(a*span(x)/2000)]),rust,2.4)+dot(X(s.z),Y(a*span(s.z)/2000),rust);
 }
 return {title,description,note,svg:v};
}
