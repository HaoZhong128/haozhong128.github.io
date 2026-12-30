import {source,plates,transmission,power,fan,orbit,gate,settings,flight,slit} from './cls-light.js';
import {lerp,clamp} from './cls-time.js';
export const lightText={
 poles:['Open a superconducting wiggler','剖开超导扭摆器',
 'The cryostat opens in straight S05. Along the gap, successive pole pairs reverse the vertical field. Count one full period from a red pole to the next red pole. The two end poles complete the orbit.',
 'S05 直段的低温容器剖开，铁极之间的竖直磁场逐次变号。从一块红色磁极到下一块同色磁极是一个完整周期。两端的磁极让束流回到原轨道。','25 + 2 · 48 mm'],
 wiggle:['Thirteen sideways oscillations','十三次横向摆动',
 'Follow the 2.9 GeV electrons from above. A vertical field bends their path horizontally. At each sideways extreme the velocity points forward again. The 3.7 T example has a 22 µm amplitude about the mean orbit.',
 '从上方观察 2.9 GeV 电子，竖直磁场使它们在水平方向来回偏转。每到横向位移极值，速度又指向正前方。3.7 T 示例中，相对平均轨道的摆幅约为 22 µm。','3.7 T · Δx ×460'],
 spectrum:['A fan of hard X-rays','沿切线发出宽谱硬 X 射线',
 'At high K the electron sweeps through a wide angle compared with the radiation cone. Each bend sends X-rays along its local tangent. The broad spectrum extends well beyond the critical energy, reaching 70 keV.',
 '高 K 值使电子的摆角远大于瞬时辐射锥角。每一段弯转都沿局部切线发光。叠加得到的宽谱延伸到临界能量以上，70 keV 处仍有辐射。','K ≈ 16.6 · Δθ ×133'],
 accept:['Separate light from the ring','让光沿切线离开储存环',
 'The electrons turn towards S06. Photons continue to the 05ID-2 front end. A fixed mask intercepts rays outside the accepted horizontal and vertical angles. The nearby bending-magnet beamline uses a different source.',
 '电子在下游弯铁中转向 S06，光子则直行进入 05ID-2 前端。固定光阑截住超出水平或竖直接收角的光线。相邻的弯铁光束线另有自己的光源。','4 × 0.3 mrad'],
 filters:['Remove the soft part first','先滤去低能部分',
 'Follow equal samples of 10, 20 and 70 keV photons through diamond, two beryllium windows and graphite. Lower energies are attenuated more strongly. The lost photons and the energy needed to cool each plate are different quantities.',
 '跟随数量相同的 10、20、70 keV 示意光子穿过金刚石、两扇铍窗和石墨。低能光衰减更强。光子数的减少不能直接当作滤片需要带走的热量。','CVD · Be · Be · C'],
 aperture:['Protect the first crystal','减轻第一块晶体的热负荷',
 'After the long transport pipe, a 2 mm silicon carbide plate removes much of the remaining low-energy radiation. A rectangular aperture then sets the width and height of the white beam before the monochromator.',
 '穿过长输运管后，光束到达 2 mm 碳化硅吸热板，大量残余低能光在这里被滤除。双晶单色器前的矩形光阑再限定白光的宽度与高度。','SiC · 180 × 10 mm'],
 laue:['Tune a transmitting crystal','移动透射式晶体选能',
 'Watch the first bent Si(111) crystal move upstream as the setting rises from 50 to 70 keV. The Bragg angle decreases. Photons meeting the diffraction condition leave through the far face of the crystal at twice that angle.',
 '从 50 keV 调到 70 keV 时，第一块弯曲的 Si(111) 晶体向上游移动，布拉格角减小。满足衍射条件的光从晶体背面出射，方向改变两倍布拉格角。','2d sin θ = λ'],
 offset:['Keep the exit height fixed','保持出口高度不变',
 'Undiffracted white light continues into an absorber. The second crystal turns the selected band back to the original direction. The exit is displaced vertically by 16 mm. The two bends together preserve a wide field for imaging.',
 '未衍射的白光直行进入吸收器。第二块晶体把选出的光折回原方向，出口高度错开 16 mm。两次偏转后仍保留适合成像的宽视场。','70 keV · Δy = 16 mm'],
 mono:['From a wide beam to one cell','从宽光束到一节电芯',
 'Follow the 70 keV beam to SOE1, about 55 m from the source. The selected band is about 70 eV wide. The camera records just a 22 mm by 7.48 mm region across the cell. Follow that part of the beam into the scan.',
 '跟随 70 keV 光束到距光源约 55 m 的 SOE1。选出的能带宽度约为 70 eV。相机只记录电芯上宽 22 mm、高 7.48 mm 的区域，接下来跟随这部分光束进入扫描。','05ID-2 · Mono1']
};
const deg=x=>x*180/Math.PI,pct=x=>(x*100).toFixed(1)+'%';
export function lightReading(id,s,l){
 const z=[l('From S05','距 S05'),s.z.toFixed(2)+' m'],n=s.n;
 const T=e=>[e+' keV · T',pct(transmission(e,n))];
 switch(id){
 case 'poles':return [[l('Peak field','示例峰值场'),'3.7 T'],[l('Rated field','标称峰值场'),'4.3 T'],[l('Magnetic length','磁长'),'624 mm']];
 case 'wiggle':return [[l('From mean orbit','偏离平均轨道'),((source.A+s.orbit.x)*1e6).toFixed(1)+' µm'],[l('Horizontal slope','水平斜率'),(s.orbit.slope*1000).toFixed(2)+' mrad'],['Bᵧ',s.orbit.field.toFixed(2)+' T']];
 case 'spectrum':return [[l('Critical energy','临界能量'),source.Ec.toFixed(2)+' keV'],[l('Peak angle','最大摆角'),(source.max*1e3).toFixed(2)+' mrad'],['K',source.K.toFixed(2)]];
 case 'accept':return [z,[l('Horizontal half-angle','水平半角'),'±2 mrad'],[l('Vertical half-angle','竖直半角'),'±0.15 mrad']];
 case 'filters':return [[l('Passed filters','已过的滤片'),n+' / 4'],T(10),T(70)];
 case 'aperture':return [z,T(20),T(70)];
 case 'laue':return [[l('Energy setting','选定能量'),s.e.toFixed(1)+' keV'],['θᴮ',deg(s.setting.theta).toFixed(3)+'°'],[l('First crystal','第一块晶体'),s.setting.a.toFixed(4)+' m']];
 case 'offset':return [[l('Height','高度'),(flight(s.z,70)[1]*1000).toFixed(2)+' mm'],['2θᴮ',deg(2*s.setting.theta).toFixed(3)+'°'],[l('Spacing along z','纵向间距'),((s.setting.b-s.setting.a)*1000).toFixed(1)+' mm']];
 case 'mono':return [[l('To cell','距电芯'),(55-s.z).toFixed(2)+' m'],['ΔE / E','≈ 10⁻³'],[l('Wavelength','波长'),'0.0177 nm']];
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
 if(stage==='poles'||stage==='wiggle'){
  const field=stage==='poles';
  title=field?l('A field that reverses','磁场沿束向反转'):l('Displacement and slope','位移与斜率');
  description=field?l('Two adjacent pole spacings make one period. The field repeats every 48 mm.','相邻两个磁极间隔 24 mm，跨过两个间隔，磁场重复一次。'):l('The blue line is displacement from the mean. The teal line shows the slope in units of its maximum. It crosses zero at either extreme.','蓝线表示相对平均位置的位移，青线表示斜率。二者分别按峰值归一化。位移达到极值时斜率为零。');
  note=field?l('Ideal field · 13 periods','理想场 · 13 个周期'):l('22.33 µm and 2.923 mrad at full scale','峰值 22.33 µm 和 2.923 mrad');
  const X=x=>357+x*.927,Y=y=>114-y*(field?18:65);
  axes([-312,-192,-96,0,96,192,312],field?[-4,-2,0,2,4]:[-1,-.5,0,.5,1],X,Y,'z / mm',field?'Bᵧ / T':'x / A   ·   x′ / θₘ');
  const u=z=>field?orbit(z).field:(orbit(z).x+source.A)/source.A;
  if(!field)v+=line(seq(460,-.312,.312,z=>[X(1e3*z),Y(orbit(z).slope/source.max)]),teal,1.9);
  v+=line(seq(460,-.312,.312,z=>[X(z*1e3),Y(u(z))]),blue,2.3);
  const z=field?-.312+.624*s.lift:s.z;v+=mark(X(1e3*z),Y(u(z)));
 }else if(stage==='spectrum'){
  title=l('Beyond the critical energy','临界能量以上还有光');
  description=l('The shaded tail still contains photons at the scan energy. The critical energy divides the total radiated power into two equal parts.','阴影区仍覆盖扫描所需的 70 keV。临界能量把总辐射功率分成相等的两部分。');
  note=l('Peak-field bend · relative spectral power','峰值场处单次弯转 · 相对谱功率');
  const X=x=>62+5.9*x,Y=y=>191-148*y,F=e=>power(e/source.Ec);
  axes([0,20,40,60,80,100],[0,.25,.5,.75,1],X,Y,'E / keV','F(E / E꜀)');
  const area=[[X(source.Ec),191],...seq(80,source.Ec,100,e=>[X(e),Y(F(e))]),[652,191]];
  v+='<polygon fill="#f5bc5e" opacity=".24" points="'+area.map(a=>a.map(q).join(',')).join(' ')+'"/>';
  v+=line(seq(211,0,100,e=>[X(e),Y(F(e))]),blue,2.8)+mark(X(source.Ec),Y(F(source.Ec)),teal)+txt(X(source.Ec)+9,28,'20.69 keV',teal);
  const e=lerp(source.Ec,70,clamp(s.f*1.4));v+=mark(X(e),Y(F(e)))+txt(X(70),25,'70 keV',rust,'middle');
 }else if(stage==='accept'){
  title=l('Inside the angular window','接收角内外');
  description=l('The rectangle represents the front-end opening. Outer rays stop at the mask while the accepted directions travel down the beamline.','矩形对应前端开口。外侧光线被光阑截获，窗口以内的光线沿光束线继续传播。');
  note=l('Sample directions · not flux','方向抽样 · 数量不代表通量');
  const X=x=>357+x*95,Y=y=>114-365*y;
  axes([-3,-2,-1,0,1,2,3],[-.2,-.1,0,.1,.2],X,Y,'θₓ / mrad','θᵧ / mrad');
  for(const p of fan)v+=dot(X(p.h*1000),Y(p.v*1000),p.pass?teal:s.z>=gate?grey:rust,3);
  v+=line([[-2,.15],[2,.15],[2,-.15],[-2,-.15],[-2,.15]].map(([x,y])=>[X(x),Y(y)]),blue,2);
 }else if(stage==='filters'||stage==='aperture'){
  const last=stage==='aperture';
  title=last?l('Transmission through SiC','碳化硅前后的透射率'):l('Three probe energies','三种能量的透射率');
  description=last?l('Compare the beam after four prefilters with the beam leaving the fifth plate. The difference is largest at lower energies.','对比四片预滤片之后和第五片吸热板之后的光束。低能部分透射率变化明显。'):l('Each line starts at 100%. Equal numbers enter, different fractions get through. Follow the moving dots from one plate to the next.','三条线都从 100% 开始。入射数目相同，通过的比例不同。跟随圆点依次穿过四片预滤片。');
  note=l('NIST coefficients · narrow-beam estimate','NIST 数据 · 窄束估算');
  const X=x=>62+590*(last?(x-10)/90:x/4),Y=y=>191-148*y;
  axes(last?[10,20,40,60,80,100]:[0,1,2,3,4],[0,25,50,75,100],X,y=>Y(y/100),last?'E / keV':'n','T / %');
  if(last){
   for(const [i,c,x] of [[4,grey,255],[5,teal,425]]){
    v+=line(seq(151,10,100,e=>[X(e),Y(transmission(e,i))]),c,3)+txt(x,24,i===4?l('Before','进入前'):l('After','通过后'),i===4?dark:teal);
   }
   for(const e of [20,70])v+=dot(X(e),Y(transmission(e,s.n)),rust,5);
  }else for(const [e,c,x]of [[10,red,215],[20,violet,335],[70,rust,455]]){
   v+=line(seq(5,0,4,i=>[X(i),Y(transmission(e,i))]),c,2.4)+txt(x,23,e+' keV',c)+dot(X(s.n),Y(transmission(e,s.n)),c,5.1);
  }
 }else if(stage==='laue'){
  title=l('Where the first crystal goes','第一块晶体移到哪里');
  description=l('Keep the second crystal at 44.55 m. A smaller Bragg angle requires more space between the crystals to keep the same 16 mm offset.','第二块晶体保持在 44.55 m。布拉格角减小时，两块晶体要隔得更远，才能维持相同的 16 mm 出口偏移。');
  note=l('Si(111) · d = 0.31356 nm','硅 (111) · 晶面间距 0.31356 nm');
  const X=x=>62+(x-40)*11.8,Y=y=>191-(y-160)*.716;
  axes([40,50,60,70,80,90],[160,210,260,310,360],X,Y,'E / keV','Δz / mm');
  const dz=e=>(44.55-settings(e).a)*1000;
  v+=line(seq(141,40,90,e=>[X(e),Y(dz(e))]),blue,2.7)+mark(X(s.e),Y(dz(s.e)));
 }else if(stage==='offset'){
  title=l('The same direction, 16 mm higher','方向不变，升高 16 mm');
  description=l('Orange follows the selected energy. Red marks the straight-through light that ends at the absorber. The vertical scale is enlarged.','橙线跟随选中的能量，红线表示被吸收器截住的直行光。纵轴已放大。');
  note=l('Side view · ideal central ray','侧视图 · 理想中心光线');
  const X=x=>62+(x-44.15)*1053,Y=y=>191-8.7*y;
  axes([44.15,44.27,44.4,44.55,44.7],[0,4,8,12,16],X,Y,'z / m','y / mm');
  for(const [z,k]of [[s.setting.a,'Si 1'],[s.setting.b,'Si 2']])v+=line([[X(z),38],[X(z),194]],teal,1.6)+txt(X(z),24,k,teal,'middle');
  v+=line([[X(s.setting.a),191],[X(44.486),191]],red,3)+line([44.15,s.setting.a,s.setting.b,44.71].map(z=>[X(z),Y(1e3*flight(z)[1])]),rust,3)+mark(X(s.z),Y(1e3*flight(s.z)[1]),blue);
 }else if(stage==='mono'){
  title=l('The camera field','相机视场');
  description=l('The outer rectangle shows a 22 mm field. The 18 mm cylinder fits inside it. One exposure covers only 7.48 mm of the 65 mm height.','矩形表示 22 mm 宽的视场，足以容纳直径 18 mm 的电芯。单次曝光只能覆盖 65 mm 高度中的 7.48 mm。');
  note=l('Selected area · 1000 × 340 pixels','成像区域 · 1000 × 340 像素');
  const X=x=>357+24.5*x,Y=y=>116-17.5*y;
  axes([-11,-9,0,9,11],[-4,-2,0,2,4],X,Y,'x / mm','y / mm');
  v+='<rect x="87.5" y="50.55" width="539" height="130.9" fill="#efb747" opacity=".25"/>';
  for(const a of [-9,9])v+=line([[X(a),33],[X(a),197]],teal,3);
  v+=line([[X(-11),Y(3.74)],[X(11),Y(3.74)],[X(11),Y(-3.74)],[X(-11),Y(-3.74)],[X(-11),Y(3.74)]],rust,2.4);
  for(let j=0;j<11;j++)v+=dot(X(-11+2.2*j),Y(-3.74+7.48*s.f),rust,2.2);
 }
 return {title,description,note,svg:v};
}
