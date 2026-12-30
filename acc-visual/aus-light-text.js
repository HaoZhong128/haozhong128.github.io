import {IVU,orbit,interference,beam,diodes,paths,Z,crystal} from './aus-light.js';
import {lerp,clamp} from './aus-time.js';
export const lightText={
 ivu:['An undulator in vacuum','真空波荡器','Look between the two magnet arrays in straight S05. As the vertical field reverses, the electron bends alternately left and right. The electron next crosses the axis at its largest angle.','沿 S05 直段看向上下两排磁极之间。竖直磁场交替反向，电子在水平方向来回偏转。经过中心线时，电子运动方向与轴线的夹角最大。','S05 · 90 × 22 mm'],
 phasing:['Adding waves on axis','轴向辐射为什么更强','Tune the ninth harmonic to 18.5 keV in this example. Waves emitted by the same electron one period apart arrive in phase on axis. Off axis the phase advances from one period to the next. Follow the violet sum as it closes at the first dark angle.','示例将第九谐波调到 18.5 keV。沿轴向观察，同一电子在相邻周期发出的波同相到达，振幅逐渐增大。偏离轴线时，逐周期的相位差使紫色矢量链在第一个暗纹方向闭合。','n = 9 · K ≈ 1.36'],
 front:['Two paths from S05','光和电子在此分开','The blue electron turns with the storage ring. X-rays continue along the tangent. The cooled mask intercepts the outer fan and the high heat load slits trim its height.','蓝色电子随磁场转弯，继续在储存环内运行。X 射线沿出光直段的切线前进，冷却掩模挡住两侧光线，高热负荷狭缝再限制光束高度。','S05 → XFM'],
 hfm:['A horizontal image','只在水平方向成像','X-rays skim a long mirror. Its curved surface directs the horizontal fan towards an image of the source at the slit 31 m downstream of the undulator. The vertical fan keeps spreading.','光束掠过长镜面，弯曲的镜面将水平发散的光线重新会聚，在距波荡器 31 米的狭缝处形成光源的像。竖直方向的光束仍在发散。','HFM · ≈ 1 ∶ 1'],
 mono:['Two Bragg reflections','两次布拉格衍射','The first silicon crystal diffracts the chosen energy sideways. The second crystal restores the incident direction with a small horizontal offset. Other energies leave this path at the first crystal.','第一块硅晶体将满足布拉格条件的 X 射线向侧方衍射。第二块晶体将它折回，方向与入射光相同，位置水平错开。其余能量的光在第一块晶体处离开这条光路。','Si(111) · 18.5 keV'],
 readBPM:['Centre the X-ray spot','四路信号找光心','A thin foil fluoresces in the beam. Four diodes share the signal unequally when the beam is off centre. Follow the corrections until left and right balance, then compare the two vertical halves.','光束照射薄箔产生荧光。光斑偏离中心时，四只二极管读到的信号不等。观察位置修正时左右两侧信号如何趋于平衡，再比较上下两侧的读数。','QBPM · 30.5 m'],
 ssa:['Set the secondary source','调节次级光源宽度','Two tungsten rods move inwards. Rays that strike them stop here. A narrower opening gives the final mirrors a smaller horizontal source to image, at the cost of transmitted flux.','两根钨棒向内移动，打在钨棒上的光线被截住。收窄狭缝后，末端聚焦镜看到的水平光源更小，但能继续前进的光子也减少。','SSA · 80 → 16 µm'],
 kb:['Focus in two planes','两面镜聚成微束','After the helium tube, clean-up slits and incident flux monitor, the beam skims two perpendicular mirrors. The first focuses vertically, the second horizontally. Both images meet at the sample.','光束经过氦气飞行管、净化狭缝和入射通量监测器，依次掠过两面正交放置的反射镜。第一面镜在竖直方向聚焦，第二面镜在水平方向聚焦，两个焦点在样品上重合。','KB · ≈ 1 µm']
};
const deg=180/Math.PI,theta=crystal.angle*deg;
const count=z=>paths.filter(p=>p.stop>=z).length;
const step=z=>z<Z.a?0:z<Z.b?1:2;
const signed=a=>(a>=.0005?'+':'')+(Math.abs(a)<.0005?0:a).toFixed(3);
export function lightReading(id,s,l){
 const X=[l('Width','水平宽度'),s.profile.x.toFixed(1)+' µm'],Y=[l('Height','竖直高度'),s.profile.y.toFixed(1)+' µm'];
 const z=[l('From S05','距光源'),s.z.toFixed(2)+' m'];
 switch(id){
 case 'ivu':return [[l('e⁻ angle','电子偏角'),Math.round(s.angle*1e6)+' µrad'],[l('Period','磁周期'),'22 mm'],[l('Beam energy','电子能量'),'3.03 GeV']];
 case 'phasing':return [[l('Periods','已过周期'),s.n+' / 90'],[l('On axis','轴向强度'),s.n*s.n+' I₁'],[l('First zero','首个零点'),(IVU.zero*Math.sqrt(90/s.n)).toFixed(2)+' µrad']];
 case 'front':return [[l('Rays left','剩余光线'),count(s.z)+' / '+paths.length],z,[l('Intercepted','截获'),paths.length-count(s.z)]];
 case 'hfm':return [X,Y,z];
 case 'mono':return [[l('Reflections','衍射次数'),step(s.z)+' / 2'],[l('Bragg angle','布拉格角'),theta.toFixed(3)+'°'],[l('Turn','偏转角'),(step(s.z)===1?2*theta:0).toFixed(2)+'°']];
 case 'readBPM':return [[l('Right − left','右减左'),signed(s.qbpm.dx)],[l('Top − bottom','上减下'),signed(s.qbpm.dy)],[l('Signal sum','总信号'),'1.000']];
 case 'ssa':return [[l('Slit width','缝宽'),s.width.toFixed(1)+' µm'],[l('Rays through','通过光线'),s.accepted+' / 231'],[l('Slit height','缝高'),'200 µm']];
 case 'kb':return [[l('To sample','距样品'),Math.round((Z.focus-s.z)*1000)+' mm'],X,Y];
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
 if(stage==='ivu'){
  title=l('From one pole to the next','电子在相邻磁极间怎样转向');
  description=l('When the electron turns back towards the axis its horizontal angle passes through zero. The two traces are a quarter period apart.','电子到达横向最远点、开始转向轴线时，水平偏角过零。位移和偏角相差四分之一周期。');
  note=l('Interior periods · x drawn to scale on the right','内部周期 · 右轴为实际位移');
  const X=a=>62+590*a/44,Y=a=>114-.32*a,x0=-.968;
  axes([0,5.5,11,16.5,22,27.5,33,38.5,44],[-225,0,225],X,Y,'mm','θ / µrad');
  v+=txt(625,21,'x / µm',teal)+txt(322,21,'x',teal)+txt(397,21,'θ',blue);
  const angle=1e6*IVU.K/IVU.gamma;
  for(const w of [-225,0,225])v+=txt(660,Y(w)+5,(w*.022/(2*Math.PI)).toFixed(2),teal);
  v+=line(seq(161,0,44,x=>[X(x),Y(orbit(x0+x*.001).angle*1e6)]),blue,2.5)+line(seq(161,0,44,x=>[X(x),Y(orbit(x0+x*.001).x*angle/.0045)]),teal,2.5);
  if(s.z>=x0){
   const u=X(((s.z-x0)*1000)%44);
   v+=line([[u,34],[u,194]],rust)+dot(u,Y(s.angle*1e6),blue)+dot(u,Y(orbit(s.z).x*angle/.0045),teal);
  }
 }else if(stage==='phasing'){
  title=l('N periods give N² on axis','N 个周期的轴上强度为单周期的 N² 倍');
  description=l('Each period adds a field. On axis they line up. At the marked angle the sum closes after 90 periods and the intensity vanishes.','每个周期贡献一段场矢量。轴向首尾相接成直线，偏离轴线到紫点标记的角度后，90 段恰好闭合，强度降到零。');
  note=l('One electron · 18.5 keV · interference factor only','单电子 · 18.5 keV · 仅显示干涉因子');
  const X=t=>357+12.25*t,Y=i=>193-146*i/8100;
  axes([-24,-16,-8,0,8,16,24],[0,2025,4050,6075,8100],X,Y,'µrad','I / I₁');
  for(const n of [90,s.n])v+=line(seq(361,-24,24,t=>[X(t),Y(interference(n,t))]),n===s.n?rust:dark,n===s.n?2.7:1.3,n===s.n?'none':'4 5');
  v+=dot(X(0),Y(s.n**2),rust,5)+txt(505,21,'N = '+s.n,rust);
  const [axial,side]=s.fields;
  const path=side.points.map(([x,y])=>[164+2*x,135-2*y]),last=path.at(-1);
  v+=txt(164,61,'θ = '+side.angle.toFixed(2)+' µrad',violet,'middle',620);
  v+=line(path,violet,2.4)+line([path[0],last],teal,2,'4 2')+dot(...path[0],teal,3.3)+dot(...last,violet,4);
  v+=dot(X(side.angle),Y(side.intensity),violet,4.8);
  v+=txt(541,61,'θ = 0',rust,'middle',620);
  v+=line([[451,107],[631,107]],grey,1.6,'3 4')+line([[451,107],[451+2*axial.re,107]],rust,2.8)+dot(451+2*axial.re,107,rust,4);
  for(let j=0;j<=s.n;j+=10)v+=dot(451+2*j,107,rust,2.7);
 }else if(stage==='front'){
  title=l('Clipping the fan','逐级限制接收角');
  description=l('Each step counts the rays that reach the far side of a physical opening. The front end limits the heat load on the mirror.','台阶显示穿过每个开口的光线数。前端截去外围光线，降低下游镜面的热负荷。');
  note=l('Sample rays · not a power estimate','光线抽样 · 不能据此估算功率');
  const X=z=>62+590*z/15,Y=n=>195-.41*n;
  axes([0,3,6,8.6,11.7,15],[0,90,180,270,360],X,Y,'m',l('Rays','光线数'));
  v+=line([0,8.6,8.6001,11.7,11.7001,15].map(t=>[X(t),Y(count(t))]),rust,2.6)+dot(X(s.z),Y(count(s.z)),blue,6);
  for(const [z,n]of [[8.6,l('Mask','掩模')],[11.7,l('Slits','狭缝')]])v+=line([[X(z),35],[X(z),195]],teal,1.4,'4 4')+txt(X(z),21,n,teal,'middle');
 }else if(stage==='hfm'||stage==='kb'){
  const kb=stage==='kb',a=kb?31:0,b=kb?35.5:31;
  title=kb?l('Two waists at one point','两束腰在样品处重合'):l('A mirror with one focusing axis','只聚焦一个方向的镜面');
  description=kb?l('Watch the vertical beam narrow first. Both widths fall to about 1 µm as the spot reaches the sample.','竖直方向先收窄，水平方向稍后开始收窄。光束到达样品时，两向宽度都约为 1 微米。'):l('The horizontal width peaks at the mirror. At the secondary slit it returns to the original source width.','在水平镜处，光束最宽。到次级光源狭缝时，水平方向重新缩小到光源的宽度。');
  note=l('Illustrative full widths · distance from S05','示意全宽 · 横轴为距光源的距离');
  const X=z=>62+590*(z-a)/(b-a),Y=w=>194-(kb?.75:.19)*w;
  axes(kb?[31,32,33,34,34.83,35.5]:[0,5,10,15.5,20,25,31],kb?[0,50,100,150,200]:[0,200,400,600,800],X,Y,'m','µm');
  const zs=kb?[31.00001,Z.v,Z.h,35.5]:[0,15.5,31];
  for(const [k,c,name,y]of [['x',blue,l('Horizontal','水平'),380],['y',teal,l('Vertical','竖直'),527]]){
   v+=line(zs.map(z=>[X(z),Y(beam(z)[k])]),c,2.7)+dot(X(s.z),Y(s.profile[k]),c,5)+txt(y,21,name,c);
  }
 }else if(stage==='mono'){
  title=l('Parallel in, parallel out','两次衍射后恢复原方向');
  description=l('Bragg’s law sets the crystal angle. The first turn is twice that angle. An equal and opposite turn at the second crystal cancels it.','布拉格定律决定晶体角度。首块晶体使光线偏转两倍布拉格角，第二块晶体使其等量反向偏转。');
  note=l('Central ray · horizontal plane · 2d sin θ = λ','水平面内的中心光线 · 2d sin θ = λ');
  const X=a=>62+590*(a-18.93)/1.56,Y=a=>192-11.3*a;
  axes([19,19.25,19.5,19.97,20.25,20.49],[0,3,6,9,12],X,Y,'m','Δθ / °');
  v+=line([18.93,19.49999,19.5,19.96999,19.97,20.49].map(z=>[X(z),Y(step(z)===1?2*theta:0)]),rust,2.8)+dot(X(Math.min(s.z,20.49)),Y(step(s.z)===1?2*theta:0),blue,5);
  v+=txt(X(19.5),21,'Si ①',teal,'middle')+txt(X(19.97),21,'Si ②',teal,'middle');
 }else if(stage==='readBPM'){
  title=l('Measuring displacement with light','从四路荧光信号判断偏移');
  description=l('Subtract opposite halves, then divide by the sum of all four signals. A centred spot gives zero in both directions.','相对两侧信号相减，再除以总信号。光斑居中时，横向和竖向的差比信号都为零。');
  note=l('Normalized signal · illustrative alignment','归一化信号 · 对中过程示意');
  const X=a=>344+311*a,Y=a=>118-122*a;
  const {values,dx,dy}=s.qbpm;
  for(let j=0;j<4;j++){
   const x=52+j%2*96,y=30+Math.floor(j/2)*96;
   v+='<rect x="'+x+'" y="'+y+'" width="92" height="92" rx="7" fill="'+teal+'" opacity="'+q(.09+values[j])+'"/>'+txt(x+46,y+51,(values[j]*100).toFixed(1)+'%',dark,'middle',650);
  }
  v+=dot(146+dx*80,124-dy*80,rust,6)+line([[X(0),Y(0)],[X(1),Y(0)]])+line([[X(0),35],[X(0),199]]);
  for(const a of [-.5,0,.5])v+=txt(X(0)-10,Y(a)+4,a,dark,'end');
  for(const [c,k,x]of [[blue,'dx',386],[teal,'dy',565]])v+=line(seq(91,0,s.f,t=>[X(t),Y(diodes(t)[k])]),c,2.6)+dot(X(s.f),Y(s.qbpm[k]),c)+txt(x,23,k==='dx'?'Δx / Σ':'Δy / Σ',c);
  v+=txt(655,223,l('Correction progress','对中进度'),dark,'end');
 }else if(stage==='ssa'){
  title=l('The rays that pass the slit','哪些光线能穿过狭缝');
  description=l('Each column represents rays incident at one horizontal position. Orange columns still pass through. Grey columns have been stopped.','每列对应一个入射位置。橙色光线仍可通过，灰色光线已被钨棒挡住。');
  note=l('Each dot represents three sample rays','每个圆点代表三条抽样光线');
  const X=x=>357+6.7*x;
  for(let i=-5;i<=5;i++){
   const c=Math.abs(i*8)<=s.width/2?rust:grey;
   for(let j=0;j<7;j++)v+=dot(X(i*8),59+20*j,c,5.6);
   v+=txt(X(i*8),212,8*i,dark,'middle');
  }
  for(const sign of [-1,1])v+=line([[X(sign*s.width/2),33],[X(sign*s.width/2),195]],teal,3);
  v+=txt(357,21,s.width.toFixed(1)+' µm',teal,'middle')+txt(669,235,'x / µm',dark,'end');
 }
 return {title,description,note,svg:v};
}
