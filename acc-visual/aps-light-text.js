import {U21,orbit,fieldSum,axis,gates,rays,beamWidth,crystal,mirrorShift} from './aps-light.js';
import {lerp,clamp,fraction} from './aps-time.js';
export const lightText={
 undulator:['Inside the twin undulators','串列波荡器内的电子','A pair of revolver undulators feeds 8-ID. The 21 mm arrays face the beam in this example. Follow the electron through alternating magnetic poles. Its direction changes sign twice per period.','两台转塔式波荡器串列为 8-ID 供光。这里选择周期 21 毫米的磁阵列。跟着电子穿过交替排列的磁极，看它的水平偏角每周期两次改变符号。','U21 · K ≈ 1.27'],
 coherence:['Why the centre brightens','轴上光为何更强','Compare 40 periods of the upstream array. At the fundamental one electron’s waves add in phase on axis. The central orange wave grows. Off axis, phase slip partly cancels the same contributions.','取上游阵列中连续 40 个周期，观察轴上基频处的辐射。同一电子在不同周期发出的波沿轴向同相到达，中央橙色波列增强。偏离轴线后，各周期的波相互抵消一部分。','9 keV · N²'],
 tangent:['Light leaves the ring','光沿切线离开储存环','The first bending magnets steer the blue electrons back into the ring. The photons travel straight into the front end. Follow their growing separation from the same straight section.','蓝色电子随弯转磁铁回到环内，橙色光子沿出光直段的切线飞入前端。两者原本共线，随后间距越来越大。','8-ID → 8-ID-I'],
 slits:['Accept a narrow cone','截取中央光锥','The fixed mask and collimator intercept the outer rays. The high-heat-load slits narrow the accepted angles again. A red flash at a jaw marks an intercepted ray.','固定掩模和准直器先挡住外侧光线，高热负荷狭缝再缩小接收角。挡板上的红色闪点表示光线在此被截断。','25.4 → 27.1 m'],
 mirrors:['Two grazing reflections','两次掠入射反射','M1 deflects the beam horizontally. M2 cancels the angular change. The outgoing X-rays run parallel to the incident beam, displaced sideways by about 16 mm.','第一面镜使光束在水平面内偏转，第二面镜抵消这次偏转。出射光恢复原方向，整束向侧面平移约 16 毫米。','M1 / M2 · 3 mrad'],
 bragg:['Select one energy','双晶选择光子能量','At this setting, the orange rays satisfy the Bragg condition in silicon. They reflect from both crystals and leave parallel to the incident beam. Other energies miss this path.','橙色光线满足硅晶体的布拉格条件，依次在两块晶体上反射，平行于入射方向出射。其余能量的光离开选定光路。','Si(111) · 9 keV'],
 lenses:['Focus onto the sample','两组透镜聚焦到样品','The beam passes the wide-angle station. Two stacks of concave X-ray lenses bend the outer rays toward the axis. The second stack brings them to a 6 µm spot at the small-angle station.','光路旁通广角站。两组凹形 X 射线透镜依次使外侧光线向中心偏转，第二组把光收至小角站样品上的 6 微米光斑。','CRL 1 → CRL 2 → 8-ID-I']
};
export function lightReading(id,s,l){
 const z=s.z;
 switch(id){
 case 'undulator':return [[l('Electron angle','电子偏角'),(s.angle*1e6).toFixed(1)+' µrad'],['λᵤ','21 mm'],['K',U21.K.toFixed(3)]];
 case 'coherence':return [[l('On-axis intensity','轴上相对强度'),s.intensity.toFixed(0)+' × I₁'],['N',s.n+' / 40'],['E','9 keV']];
 case 'tangent':return [[l('Photon position','光子位置'),z.toFixed(2)+' m'],['e⁻','6 GeV'],['γ','8-ID']];
 case 'slits':return [[l('Accepted rays','通过的光线'),s.live.length+' / '+rays.length],['z',z.toFixed(2)+' m'],['γ',l('sampled','抽样')]];
 case 'mirrors':return [[l('Lateral shift','横向平移'),(axis(z)[0]/.015).toFixed(1)+' mm'],['α','3 mrad'],['z',z.toFixed(2)+' m']];
 case 'bragg':return [[l('Photon energy','光子能量'),s.monochromatic?'9.00 keV':l('Broad band','宽谱')],['θ',crystal.degrees.toFixed(2)+'°'],['Δx','10 mm']];
 default:return [[l('Beam width','光束宽度'),s.width.toFixed(1)+' µm'],['z',z.toFixed(2)+' m'],['γ','9 keV']];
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
 if(stage==='undulator'){
  title=l('A turn every half-period','每半个周期改变偏角');
  description=l('The electron angle is largest as it crosses the centre. It vanishes at each turning point.','电子经过中线时偏角最大。到达侧向最远处，偏角变为零。');
  note=l('x magnified · angles in µrad','位移放大显示，偏角单位为微弧度');
  const X=a=>62+590*a/63,Y=a=>115-.67*a,start=-1.2-U21.length/2;
  const x0=start+.063*Math.floor(Math.max(s.z-start,0)/.063);
  axes([0,10.5,21,31.5,42,52.5,63],[-100,0,100],X,Y,'mm','µrad');
  v+=line(seq(193,0,63,x=>[X(x),Y(orbit(x0+.001*x).angle*1e6)]),blue,2.6);
  v+=line(seq(193,0,63,x=>[X(x),Y(orbit(x0+.001*x).x*17500)]),teal,1.8,'5 3');
  const u=clamp((s.z+1.2+U21.length/2)*1e3,0,1e8)%63;
  if(s.z>=-1.2-U21.length/2)v+=line([[X(u),36],[X(u),193]],rust,1.4)+dot(X(u),Y(s.angle*1e6),blue);
  v+=txt(361,21,l('Displacement','横向位移'),teal)+txt(529,21,l('Angle','偏角'),blue);
 }else if(stage==='coherence'){
  title=l('A narrow central peak','收窄的中央峰');
  description=l('Add the electric fields first, then square the result. Doubling the number of aligned periods quadruples the peak.','先把电场振幅相加，再取模平方。相位对齐的周期数加倍，峰值强度变为四倍。');
  note=l('Single electron · fixed 9 keV','单电子辐射 · 固定 9 keV');
  const X=t=>357+4.85*t,Y=i=>192-151*i/1600;
  axes([-60,-40,-20,0,20,40,60],[0,400,800,1200,1600],X,Y,'µrad','I / I₁');
  v+=line(seq(321,-60,60,t=>[X(t),Y(fieldSum(s.n,t*.001).intensity)]),rust,2.4)+dot(X(0),Y(s.intensity),rust);
  for(const t of [-16,22])v+=dot(X(t),Y(fieldSum(s.n,t*.001).intensity),violet,3.6);
  v+=txt(644,21,'N = '+s.n,rust,'end',660);
 }else if(stage==='tangent'){
  title=l('Same starting direction','相同的出发方向');
  description=l('Compare the local bend with the straight flight path. The electron, unlike the photon, responds to the magnetic field.','磁场只改变电子的方向。蓝色弧线与橙色切线在出光直段重合，随后逐渐分开。');
  note=l('Top view · transverse scale enlarged','俯视 · 横向距离放大');
  const X=z=>62+(z+1.3)*22,Y=x=>48-70*x;
  axes([0,5,10,15,20,25],[0,-1,-2],X,Y,'s / m','x / m');
  // Use exactly the same local orbit as in the model.
  const point=z=>s.stored?s.stored(z):[-(Math.max(0,z-2.85)**2)/351,0,z];
  v+=line(seq(130,-1.3,25.4,z=>[X(point(z)[2]),Y(point(z)[0])]),blue,2.7)+line([[X(2.35),Y(0)],[X(25.4),Y(0)]],rust,2.3);
  v+=(s.z>=2.35?dot(X(s.z),Y(0),rust):'')+dot(X(point(s.z)[2]),Y(point(s.z)[0]),blue);
  v+=txt(530,24,'γ · 8-ID',rust)+txt(625,24,'e⁻',blue);
 }else if(stage==='slits'){
  title=l('Which rays reach M1?','哪些光线能到达 M1');
  description=l('Look along the beam. Each rectangle is the angular acceptance of a different aperture. The dots represent sampled angles.','沿光束方向观察。每道矩形边界代表一处光阑的角接收范围，圆点代表抽样方向。');
  note=l('Relative aperture sizes · sampled rays','光阑尺寸示意 · 射线抽样');
  const X=x=>322+x*211,Y=y=>120-y*125;
  for(const r of rays)v+=dot(X(r.x),Y(r.y),r.stop<s.z?'#d6e0e6':r.energy===9?rust:r.energy<9?red:violet,2.72);
  for(const [i,[z,w,h]]of gates.slice(0,3).entries()){
   const a=w*27.1/z,b=h*27.1/z,c=[blue,teal,rust][i];
   v+=line([[-a,-b],[a,-b],[a,b],[-a,b],[-a,-b]].map(([x,y])=>[X(x),Y(y)]),c,s.z>=z?2.6:1,'5 2');
   v+=txt(581,65+47*i,z+' m',c,'start',s.z>=z?700:400);
  }
 }else if(stage==='mirrors'||stage==='bragg'){
  const si=stage==='bragg',a=si?32.9:27.5,b=si?34.83:32.65,x1=si?33.7:28,x2=si?crystal.end:30.6;
  const X=z=>62+590*(z-a)/(b-a),Y=mm=>192-mm*(si?14.6:9.5);
  const offset=z=>si?10*fraction(z,x1,x2):mirrorShift*fraction(z,x1,x2);
  title=si?l('Two Bragg reflections','两次布拉格反射'):l('Displaced but parallel','平移后保持平行');
  description=si?l('At 9 keV the first crystal turns the ray by 25.38°. An identical second reflection restores its direction.','9 keV 光在第一块晶体处转过 25.38°。第二次反射使方向恢复，出射光横向偏移 10 毫米。'):l('A 3 mrad grazing angle turns each ray by 6 mrad. Over 2.6 m the displacement reaches 15.6 mm.','掠入射角为 3 毫弧度，反射使方向改变 6 毫弧度。光走过 2.6 米，横移约 15.6 毫米。');
  note=si?l('Crystal pair spacing enlarged · Si(111)','晶间距已放大 · Si(111)'):l('Shift from M1 · fixed axes','相对第一面镜的偏移 · 坐标固定');
  axes(si?[33,33.4,33.7,34.2,34.7]:[28,29,30,30.6,31.5,32.5],si?[0,5,10]:[0,4,8,12,16],X,Y,'z / m','Δx / mm');
  v+=line([a,x1,x2,b].map(z=>[X(z),Y(offset(z))]),rust,2.8);
  const m=(Y(0)-Y(offset(x2)))/(X(x2)-X(x1)),tilt=Math.tan(Math.atan(m)/2);
  for(const x of [x1,x2]){
   const y=Y(offset(x));v+=line([[X(x)-34,y+34*tilt],[X(x)+34,y-34*tilt]],teal,5);
  }
  if(si)v+=line([[X(a),Y(0)-5],[X(x1),Y(0)-5],[X(x1)+74,Y(0)-36]],violet,1.6,'3 4')+txt(413,146,l('Rejected','未选中'),violet);
  v+=dot(X(s.z),Y(offset(s.z)),rust,5);
 }else{
  title=l('Two changes in slope','光束两次改变会聚角');
  description=l('Each lens stack changes the slope of the envelope. The two edges converge at the sample, 67.5 m from the source.','每组透镜都改变光束包络的斜率。两侧边界在距光源 67.5 米处收至最窄。');
  note=l('Illustrative full width · µm','示例光束全宽 · 微米');
  const X=z=>62+17.4*(z-34),Y=w=>114-.55*w;
  axes([35,42,52,57,62.3,67.5],[-135,0,135],X,Y,'z / m','x / µm');
  for(const [j,z]of [52,62.3].entries())v+=line([[X(z),30],[X(z),195]],teal,4)+txt(X(z),20,'CRL '+(j+1),teal,'middle');
  for(const sign of [-1,1])v+=line([34,52,62.3,67.5].map(z=>[X(z),Y(sign*beamWidth(z)/2)]),rust,2.5)+dot(X(s.z),Y(sign*s.width/2),rust);
 }
 return {title,description,note,svg:v};
}
