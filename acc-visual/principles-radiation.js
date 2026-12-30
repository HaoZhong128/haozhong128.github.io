import {drawBending,drawMonochromator} from './principle-radiation-charts.js';
import {bendingState,monochromatorState,HC,D111} from './principle-radiation-state.js';
export {bendingPoint,bendingState,monochromatorRay,monochromatorState} from './principle-radiation-state.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const samples=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const control=(key,label,min,max,step,value,unit)=>({key,label,min,max,step,value,unit});
const normalize=(controls,input={})=>Object.fromEntries(controls.map(c=>[c.key,clamp(typeof input?.[c.key]==='number'&&Number.isFinite(input[c.key])?input[c.key]:c.value,c.min,c.max)]));
const metric=(label,value,unit='')=>({label,value,unit});
const synchrotronSource={title:'LBNL · X-Ray Data Booklet §2.1',url:'https://xdb.lbl.gov/Section2/Sec_2-1.html'};
const spectrumSource={title:'GALPROP · 同步辐射谱函数 §5.7',url:'https://galprop.stanford.edu/download/manuals/galprop_v54.pdf'};
const monoSource={title:'ESRF · 双晶单色器与固定出射',url:'https://www.esrf.fr/home/UsersAndScience/Experiments/BM05/BeamlineGuide/OpticsHutch/TwoCrystalsMonochromator.html'};
const bandwidthSource={title:'ESRF · 晶体单色器带宽推导',url:'https://www.esrf.fr/computing/scientific/people/srio/publications/SPIE04_MONO.pdf'};
const crystalSource={title:'APS · 双晶反射率与硅晶面间距',url:'https://www.aps.anl.gov/files/APS-sync/lsnotes/files/APS_1708398.pdf'};

// Kν(z)=∫exp(−z cosh u)cosh(νu)du. Exchanging the two integrals
// gives a stable, positive quadrature for x∫x∞K5/3(z)dz.
const quadrature=samples(385,(_,i)=>{const u=i/24,c=Math.cosh(u);return{c,weight:(i===0||i===384?1:i%2?4:2)*Math.cosh(5*u/3)/c/72};});
export function synchrotronShape(x){if(!(x>0)||!Number.isFinite(x))return 0;return x*quadrature.reduce((sum,p)=>sum+p.weight*Math.exp(-x*p.c),0);}

const bending={
 id:'bending-radiation',group:'radiation',title:'弯铁同步辐射与临界能量',english:'Bending-magnet radiation & critical energy',device:'storage',
 summary:'电子在弯铁中转向，光沿切线离开；磁场与电子能量共同决定宽谱的能量尺度。',
 explanation:'同步辐射不只发生在波荡器中。电子在弯铁内受到横向加速度，也会发出宽谱光。提高电子能量或磁场会提高临界光子能量。临界能量是谱的特征尺度，并不是最高光子能量，也不是谱峰位置。',
 formula:'ρ = p / (0.299792458 B)；εc [keV] = 0.665 E² [GeV²] B [T]；F(x) = x∫ₓ∞ K₅/₃(u)du，x = ε/εc',
 modelNote:'超相对论电子、2 m 均匀弯铁，入口与出口各 1 m 漂移。忽略边缘场、辐射导致的轨道能损和束流发射度。图中为角度积分谱的无量纲形状 F，不表示绝对光通量；横轴为固定对数能量标尺，谱峰约在 0.286 εc。光子仅画代表性切向射线，未画约 1/γ 的微小辐射锥。播放时间与光子/电子速度经过示意缩放。不是 HEPS 实际弯铁参数。',
 keywords:['弯铁','二极磁铁','临界能量','同步辐射谱','宽谱','切线','critical energy'],sources:[synchrotronSource,spectrumSource],
 controls:[control('energy','电子总能量 E',3,6,.1,6,'GeV'),control('field','弯铁磁场 B',.2,1.5,.02,.8,'T')],
 presets:[{id:'weak',label:'较弱弯铁',params:{energy:6,field:.3}},{id:'strong',label:'较强弯铁',params:{energy:6,field:1.2}},{id:'lower',label:'较低电子能量',params:{energy:3,field:.8}}],
 events:()=>[{id:'entry',label:'进入弯铁',time:6},{id:'first-light',label:'首个示意光子发出',time:7},{id:'middle',label:'弯铁中点',time:12},{id:'exit',label:'电子离开弯铁',time:18},{id:'downstream',label:'下游切向传播',time:24}],
 moment(r,time){const state=bendingState(r,time);return `${state.s<0?'电子尚未进入弯铁':state.s<=2?'电子在弯铁中转向':'电子已离开弯铁'} · 已发出 ${state.photons.length} 个代表性光子；εc = ${r.criticalKeV.toFixed(2)} keV。`;},
 compute(input){const params=normalize(this.controls,input),momentum=Math.sqrt(params.energy**2-.00051099895**2),radius=momentum/(.299792458*params.field),criticalKeV=.665*params.energy**2*params.field;
  return{params,radius,criticalKeV,angle:2/radius,coneMicrorad:.00051099895/params.energy*1e6,
   spectrum:samples(241,u=>{const energyKeV=10**(-1+3*u);return{energyKeV,value:synchrotronShape(energyKeV/criticalKeV)};}),
   metrics:[metric('轨道弯曲半径',radius,'m'),metric('临界光子能量 εc',criticalKeV,'keV'),metric('F 的峰值所在能量',.286*criticalKeV,'keV'),metric('特征辐射角 1/γ',.00051099895/params.energy*1e6,'μrad')]};
 },draw:drawBending
};

const SINGLE_WIDTH=1.5e-4;
const monochromator={
 id:'monochromator',group:'beamline-optics',title:'晶体单色器与布拉格选能',english:'Crystal monochromator & Bragg selection',device:'beamlines',
 summary:'双晶从宽谱光中选出窄能带；改变晶体角度选能，第二晶体平移保持出射高度。',
 explanation:'满足布拉格条件的波长被晶体衍射。第二块平行晶体再次衍射，使中心出射光恢复与入射光平行。旋转晶体会改变中心能量；入射角展宽意味着不同方向对应稍有差别的能量，选出的总能带随之变宽。',
 formula:'E₀ = hc / (2d₁₁₁ sin θB)；w₀ = w单晶 / √2；ΔE/E₀ ≈ √[w₀² + (ψ cot θB)²]',
 modelNote:'Si(111)，d = 0.31356 nm；对称、平行双晶，示意固定出射偏移 20 mm。采用单晶相对 FWHM = 1.5×10⁻⁴ 的高斯响应，两次反射相乘；入射方向服从高斯分布，其 FWHM 为 ψ。平坦白光谱与该近似给出图示带宽及峰值相对传输；不是完整动力学衍射计算。忽略吸收、偏振、高次谐波与热变形。局部能谱围绕各自 E₀ 比较，横轴固定 ±20 eV。主光路保持真实交点与反射角；独立小窗将入射角放大 6000 倍。未选中的光由下游光阑/吸收体处理。',
 keywords:['单色器','布拉格','晶体','能量选择','带宽','Si111','Bragg','monochromator'],sources:[monoSource,bandwidthSource,crystalSource],
 controls:[control('angle','布拉格角 θB',8,30,.2,15,'°'),control('divergence','入射角 FWHM ψ',0,100,2,30,'μrad')],
 presets:[{id:'parallel',label:'平行光极限',params:{angle:15,divergence:0}},{id:'divergent',label:'较大发散角',params:{angle:15,divergence:100}},{id:'harder',label:'选择更高能量',params:{angle:8,divergence:30}}],
 events(r){const g=r.geometry;return[{id:'incident',label:'宽谱光入射',time:0},{id:'first',label:'第一晶体选能',time:24*g.lengths[0]/g.total},{id:'second',label:'第二晶体恢复方向',time:24*(g.lengths[0]+g.lengths[1])/g.total},{id:'output',label:'窄能带出射',time:24}];},
 moment(r,time){const s=monochromatorState(r,time);return `${['宽谱光接近第一晶体','选中光通过两晶体之间','窄能带沿出射方向传播'][s.segment]} · E₀ = ${r.energyKeV.toFixed(3)} keV；FWHM = ${r.widthEV.toFixed(2)} eV。`;},
 compute(input){const params=normalize(this.controls,input),theta=params.angle*Math.PI/180,energyKeV=HC/(2*D111*Math.sin(theta)),intrinsic=SINGLE_WIDTH/Math.sqrt(2),relativeWidth=Math.hypot(intrinsic,params.divergence*1e-6/Math.tan(theta)),widthEV=energyKeV*1000*relativeWidth,peakTransmission=intrinsic/relativeWidth;
  const first=[-3.5,0],second=[-3.5+1.4/Math.tan(2*theta),1.4],lengths=[2.5,Math.hypot(second[0]-first[0],1.4),6-second[0]],geometry={first,second,lengths,total:lengths.reduce((a,b)=>a+b,0)};
  return{params,theta,energyKeV,relativeWidth,widthEV,peakTransmission,geometry,
   spectrum:samples(401,u=>{const offsetEV=-20+40*u;return{offsetEV,value:peakTransmission*Math.exp(-4*Math.LN2*(offsetEV/widthEV)**2)};}),
   metrics:[metric('选中中心能量 E₀',energyKeV,'keV'),metric('总能带 FWHM',widthEV,'eV'),metric('相对带宽 ΔE/E₀',relativeWidth*1e4,'×10⁻⁴'),metric('峰值相对传输',peakTransmission*100,'%')]};
 },draw:drawMonochromator
};
export const radiationEntries=[bending,monochromator];

