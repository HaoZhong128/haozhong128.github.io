import {source,interference,orbit,mono,shift,energies} from './diamond-light.js';
import {SR,portS} from './diamond-track.js';
import {lerp,clamp} from './diamond-time.js';
export const lightText={
 hu56:['Inside the HU56 gap','剖开 HU56 波荡器',
 'The upper carriage lifts away to reveal four rows of permanent magnets in S21. In the horizontal polarization setting the vertical field changes sign every 28 mm. The electron bends first one way and then the other.',
 '第 21 直段的 HU56 有四列永磁体。上部剖开后，能看到水平线偏振模式下，竖直磁场每隔 28 毫米换向一次。电子随之在水平面上左右摆动。','APPLE-II · 4.732 m'],
 resonanceU:['Match the undulator period','一个周期，落后一个波长',
 'The electron takes a longer wavy path. In one 56 mm period the light moves ahead of it by one wavelength at the fundamental. A deflection parameter near 1.13 puts that wavelength at the copper L₃ edge.',
 '电子沿波形轨迹前进。每走过一个磁周期，沿轴向传播的光就比电子多走一个基频波长。偏转参数 K 约为 1.13 时，基频光子能量落在铜的 L₃ 吸收边附近。','3 GeV · 930 eV'],
 coherence:['Add waves in phase','同相波列如何增强',
 'Watch sixteen periods of one electron’s path. Light emitted at equivalent points adds in phase along the axis. At resonance the field grows with the number of periods, so the peak intensity grows with its square. The gold crests are enlarged.',
 '跟随同一个电子走过 16 个周期。每个周期相同位置发出的光在前向同相叠加。共振处场振幅随周期数成正比，峰值强度便随周期数的平方增长。金色波峰的间距已放大。','Iₙ / I₁ = N²'],
 separate:['Two paths out of S21','电子回环，光沿切线前进',
 'At the next dipole the blue electron turns with the ring. The gold X-rays keep the direction of the straight section and pass through the front end to I21. The next bend can steer only the charged beam.',
 '蓝色电子在下一块弯铁中沿储存环转向。金色 X 射线不带电，保持第 21 直段的切线方向，穿过前端进入 I21。','S21 → I21'],
 reject:['Where the heat goes','第一面镜拦下热负荷',
 'Soft X-rays reflect from the flat M1 mirror at a shallow angle. Much of the unwanted higher-energy radiation penetrates the coating and deposits heat. Orange-red marks show absorbed power schematically.',
 '软 X 射线以很小的掠入角照到平面镜 M1 上，被反射到下游。许多更高能量的光子穿入镜面镀层，留下热量。橙红色标记示意吸收发生的位置。','M1 · 0.6°'],
 focusH:['Focus across the beam','M2 让光束横向收拢',
 'The surface of M2 curves along its length. Rays that spread sideways from the undulator converge toward the 71 m exit slit. The vertical fan still needs a different optical element to bring it to focus.',
 'M2 沿镜长方向有曲率，使从波荡器横向散开的光线会聚到 71 米处的出口狭缝。光束在竖直方向仍然发散，还需要另一件光学元件聚焦。','M2 · 40.5 m'],
 preMirror:['Lift the beam onto VPG2','预镜把光引向光栅',
 'The flat pre-mirror M3 turns the light upward. It strikes the underside of the selected plane grating. Rotating the two surfaces together lets the chosen energy leave on a fixed horizontal line.',
 '平面预镜 M3 把入射光向上偏转，照到选中的平面光栅下表面。联动调整预镜和光栅角度，可以让所选能量沿固定的水平光路射出。','M3 · cff = 3'],
 vpg:['Separate three energies','光栅把能量差变成高度差',
 'VPG2 diffracts different wavelengths at slightly different angles. Its variable groove spacing also focuses light vertically. Follow three nearby energies to the slit. The colours and separation are exaggerated.',
 '三种波长在 VPG2 上的衍射角略有不同。沿光栅变化的刻线间距同时让光线在竖直方向聚焦。跟到狭缝处，可以看到三种能量落在不同高度。颜色为伪色，间距已放大。','VPG2 · 999.755 mm⁻¹'],
 slit:['Close the exit slit','收窄狭缝，选出入射能量',
 'Move the blades from 50 to 10 μm apart. The outer rays differ from 930 eV by just 24 meV each. They now hit opposite blades while the central energy continues through the gap.',
 '两片狭缝刀口从相距 50 微米收拢到 10 微米。两旁的光线与 930 电子伏各相差 24 毫电子伏，此时分别落在上下刀口，只有中间一组通过。','50 → 10 μm'],
 image:['Image the slit on copper','在铜氧化物上成像',
 'Light spreads out again after the slit. Nine metres later the ellipsoidal M4 mirror refocuses both dimensions onto a crystal just one metre farther on. The next grating will analyse the light leaving that crystal.',
 '光通过狭缝后重新发散。9 米外的椭球镜 M4 同时在两个方向聚焦，把狭缝成像到前方 1 米处的晶体上。接下来，另一块光栅将分析从晶体散射出来的光。','M4 · 9 m → 1 m']
};
const deg=a=>(180*a/Math.PI).toFixed(3)+'°';
export function lightReading(id,s,l){
 const d=[l('Path from HU56','距 HU56 光程'),s.z.toFixed(2)+' m'];
 switch(id){
 case 'hu56':return [[l('Period','周期'),'56 mm'],[l('Periods','周期数'),'84.5'],[l('Minimum gap','最小间隙'),'20 mm']];
 case 'resonanceU':return [['K',source.K.toFixed(3)],['x',(s.electron.x*1e6).toFixed(2)+' µm'],['λ₁','1.333 nm']];
 case 'coherence':return [[l('Periods shown','已显示周期'),s.n+' / 16'],[l('Relative field','相对场幅'),s.n+' ×'],['Iₙ / I₁',s.intensity+' ×']];
 case 'separate':return [d,[l('Electron','电子'),'3 GeV'],[l('Photon','光子'),'930 eV']];
 case 'reject':return [d,[l('Grazing angle','掠入角'),'0.6°'],[l('Deflection','偏转'),'1.2°']];
 case 'focusH':return [[l('Object distance','物距'),'40.5 m'],[l('Image distance','像距'),'30.5 m'],[l('Grazing angle','掠入角'),'0.8°']];
 case 'preMirror':return [['M3',deg((mono.alpha+mono.beta)/2)],['VPG2 · α',deg(mono.alpha)],['VPG2 · β',deg(mono.beta)]];
 case 'vpg':return [d,[l('Order','级次'),'+1'],['Δy · +24 meV',shift(930.024).toFixed(2)+' µm']];
 case 'slit':return [[l('Gap','开口'),s.gap.toFixed(1)+' µm'],[l('Rays through','通过组数'),s.pass.filter(Boolean).length+' / 3'],[l('Centre','中心能量'),'930 eV']];
 case 'image':return [d,[l('Sample','样品位置'),'81 m'],[l('Image ratio','几何缩小比'),'1 / 9']];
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
 const chart=(x0,x1,y0,y1,xs,ys,xunit,yunit)=>{
  const X=x=>62+590*(x-x0)/(x1-x0),Y=y=>191-150*(y-y0)/(y1-y0);
  axes(xs,ys,X,Y,xunit,yunit);
  return {X,Y,curve:(fn,c,w=2.5,n=161)=>line(seq(n,x0,x1,t=>[X(t),Y(fn(t))]),c,w)};
 };
 if(stage==='hu56'||stage==='resonanceU'){
  const field=stage==='hu56',m=field?.25:2;
  title=field?l('Alternating field in the gap','间隙内的交变磁场'):l('A sideways excursion of less than 2 μm','不到 2 微米的横向摆幅');
  description=field?l('One full magnetic period runs from one peak to the next. This is the field at the illustrated 930 eV setting.','相邻两个正峰相距一个完整磁周期。图示为基频 930 电子伏工作点的磁场。'):l('The gold tangent sweeps sideways. At each extreme the velocity points forward and a teal streak continues down the axis.','金色光线沿轨道切线扫动。电子到达横向位移极值时，速度与轴线平行，青色光迹沿轴向传播。');
  note=field?l('Planar setting · ideal sinusoidal field','平面模式 · 理想正弦场'):l('On axis · λ₁ = λᵤ(1 + K²/2) / 2γ²','轴向 · λ₁ = λᵤ(1 + K²/2) / 2γ²');
  const {X,Y,curve}=chart(0,168,-m,m,[0,28,56,84,112,140,168],[-m,0,m],'z / mm',field?'Bᵧ / T':'x / μm');
  const fn=z=>field?orbit(z/1000).field:orbit(z/1000).x*1e6,z=((s.eZ*1000%168)+168)%168;
  v+=curve(fn,field?teal:blue);
  if(!field){
   const m=orbit(z/1000).slope*1000;
   const a=Math.max(0,z-8),b=Math.min(168,z+8),py=x=>Y(Math.max(-2,Math.min(2,fn(z)+(x-z)*m)));
   v+='<line x1="'+X(a)+'" y1="'+py(a)+'" x2="'+X(b)+'" y2="'+py(b)+'" stroke="'+rust+'" stroke-width="2.5"/>';
  }
  v+=mark(X(z),Y(fn(z)));
 }else if(stage==='coherence'){
  title=l('How a narrow peak forms','窄峰如何形成');
  description=l('With each period the resonant peak grows and narrows. The scale stays fixed as the count rises to sixteen.','随着周期数增加，共振峰变高、变窄。整个过程中纵轴保持不变。');
  note=l('One electron · on-axis interference factor','单个电子 · 轴向干涉因子');
  const {X,Y,curve}=chart(780,1080,0,256,[780,855,930,1005,1080],[0,64,128,192,256],'E / eV','Iₙ / I₁');
  v+=curve(e=>interference(e,16),grey,2)+curve(e=>interference(e,s.n),rust,3)+mark(X(930),Y(s.n**2),teal)+txt(633,23,'N = '+s.n,rust,'end');
 }else if(stage==='separate'){
  title=l('From the straight to the first bend','从直线段到第一块弯铁');
  description=l('The two trajectories are tangent until the electron enters the first bending magnet. The photon stays on the zero line.','在第一块弯铁前，电子和光沿同一切线前进。电子向环内偏转后，光仍沿零线直行。');
  note=l('Relative to the S21 axis · metres','相对 S21 轴线的偏移 · 米');
  const {X,Y,curve}=chart(0,14,0,.8,[0,2,4,6,8,10,12,14],[0,.2,.4,.6,.8],'s / m','Δx / m');
  const t=SR.dir(portS),p=SR.at(portS);
  const dx=u=>{const q=SR.at(portS+u);return (p[0]-q[0])*t[2]-(p[2]-q[2])*t[0];};
  v+=curve(dx,blue,3)+curve(()=>0,rust,2)+dot(X(s.eZ),Y(dx(s.eZ)),blue,5)+txt(X(8.15),25,l('Dipole','弯铁'),teal,'middle');
 }else if(stage==='reject'||stage==='focusH'){
  const flat=stage==='reject';
  title=flat?l('A turn in the horizontal plane','水平面内的转向'):l('One horizontal focus at the slit','狭缝处的水平焦点');
  description=flat?l('At M1 the reflected central ray turns through twice the grazing angle. The dashed path is the forward continuation.','在 M1 处，反射光的偏转角为掠入角的两倍。虚线标出原来的直行方向。'):l('The horizontal envelope switches from divergence to convergence at M2. The slit is still 30.5 m away.','光束的水平包络在 M2 处从发散变为会聚。此时到狭缝还有 30.5 米。');
  note=flat?l('Actual deflection · enlarged in 3D','图示实际偏转角 · 三维演示放大角度'):l('Ideal paraxial envelope · normalized','理想近轴光束 · 归一化包络');
  if(flat){
   const {X,Y,curve}=chart(22,40,0,300,[22,26,30,34,38],[0,100,200,300],'s / m','x / mm');
   const dx=d=>Math.max(0,d-26)*1e3*Math.sin(Math.PI/150);
   v+=line([[X(26),Y(0)],[X(40),Y(0)]],red,2,'5 4')+curve(dx,rust)+mark(X(clamp(s.z,22,40)),Y(dx(clamp(s.z,22,40))),teal);
  }else{
   const {X,Y,curve}=chart(0,71,-1,1,[0,26,40.5,55,71],[-1,-.5,0,.5,1],'s / m','x / xₘₐₓ');
   for(const h of [-1,-.5,0,.5,1])v+=curve(x=>h*(x<40.5?x/40.5:(71-x)/30.5),h?rust:teal,1.9);
   v+=line([[X(40.5),37],[X(40.5),196]],blue,1.8)+txt(X(40.5),23,'M2',blue,'middle')+dot(X(71),Y(0),teal,5);
  }
 }else if(stage==='preMirror'){
  title=l('One upturn, one level exit','先抬升，再水平出射');
  description=l('The upward deflection from M3 equals the sum of the two grazing angles at VPG2. The selected wavelength leaves parallel to the initial direction.','M3 的向上偏转角等于光栅入射和出射掠角之和。目标波长平行于原入射方向离开。');
  note=l('Nominal cff = sin β / sin α · schematic spacing','名义 cff = sin β / sin α · 间距示意');
  const {X,Y}=chart(42.65,43.75,0,35,[42.7,43,43.4,43.7],[0,10,20,30],'s / m','y / mm');
  const points=[42.65,43,mono.s,43.75].map(d=>[X(d),Y(1e3*Math.sin(mono.alpha+mono.beta)*clamp(d-43,0,.4))]);
  v+=line(points,rust,3);
  for(const [i,t]of [[1,'M3'],[2,'VPG2']])v+=txt(points[i][0],24,t,blue,'middle')+dot(...points[i],teal);
 }else if(stage==='vpg'||stage==='slit'){
  const gate=stage==='slit';
  title=gate?l('Which photons get through?','哪些光子能够通过？'):l('From angle to height','从出射角到光斑高度');
  description=gate?l('Shaded regions are the two blades. The points show ideal central rays. A real line has a finite width.','阴影是上下刀口，圆点表示三条理想中心光线。实际谱线有一定宽度。'):l('A 24 meV shift produces a displacement of about 17 μm over the flight to the slit. The horizontal axis is relative to 930 eV.','传播到狭缝时，24 毫电子伏能量差对应约 17 微米的偏移。横轴表示相对 930 电子伏的能量差。');
  note=l('First order · the slit selects incident energy','一级衍射 · 选择入射能量');
  const {X,Y,curve}=chart(-36,36,-30,30,[-36,-24,-12,0,12,24,36],[-30,-15,0,15,30],'ΔE / meV','y / μm');
  if(gate)for(const [a,b]of [[30,s.gap/2],[-s.gap/2,-30]])v+='<rect x="62" y="'+Y(a)+'" width="590" height="'+(Y(b)-Y(a))+'" fill="#64819a" opacity=".28"/>';
  const fraction=gate?1:clamp((s.z-mono.s)/(71-mono.s));
  v+=curve(e=>shift(930+e/1000)*fraction,blue);
  energies.forEach((e,i)=>{v+=dot(X((i-1)*24),Y(shift(e)*fraction),s.pass[i]?[violet,rust,teal][i]:red,6);});
 }else{
  title=l('From slit to sample','从狭缝到样品');
  description=l('The exit slit is a secondary source. M4 makes a smaller image. A typical full-flux spot near 1 keV with VPG2 is about 40 × 2.5 μm.','出口狭缝相当于二次光源。M4 将它缩小成像。采用 VPG2 时，1 千电子伏附近的典型全通量光斑约为 40 × 2.5 微米。');
  note=l('Geometric fan · not a spot-size prediction','几何光束包络 · 未计算实际光斑');
  const {X,Y,curve}=chart(71,81,-1,1,[71,74,77,80,81],[-1,-.5,0,.5,1],'s / m','x / xₘₐₓ');
  for(const h of [-1,-.5,0,.5,1])v+=curve(x=>h*(x<80?(x-71)/9:81-x),h?rust:blue,1.7);
  v+=mark(X(s.z),Y(0),teal)+txt(X(80),23,'M4',blue,'middle');
 }
 return {title,description,note,svg:v};
}
