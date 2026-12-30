import {chart,label,line,dot,navy,blue,teal,violet,orange,grey} from './facility-chart.js';
import {ease,clamp,rad,TAU} from './flash-time.js';
import {forwardLine} from './flash-forward.js';
import {saseLine,modules,lambda,gapK,work,band,slip,detune,shots,extrema,streak,decodeStreak,packet,extract,newRoute,foil,monitor,exit} from './flash-sase.js';

export const saseText={
 return2:['Back to the FLASH2 junction','回到 FLASH2 分岔处',
  'The plasma experiment uses a separate branch. Follow the beamline back to the junction. A fresh 700 MeV bunch now takes the straight route to the FLASH2 undulators.',
  '等离子体实验使用独立支线。沿着管道回到分岔处，接下来换一束 700 MeV 的电子，沿直行通道进入 FLASH2 波荡器线。','FLASH2 · 700 MeV'],
 bcFinal:['The tail catches up','让束尾追上束头',
  'The tail has slightly higher momentum. It bends less in the four magnets and travels a shorter path. The bunch leaves on the original axis in half the time span, carrying the same charge.',
  '束尾电子的动量稍大，经过四块弯铁时偏转较小，走的路更短。离开压缩器时，束团回到原来的轴线上，持续时间缩短一半，电荷量不变。','FL2BC1 · 250 pC'],
 gapSASE:['Tune the undulators first','先调好波荡器磁隙',
  'With the beam held upstream, the two magnet rows move closer. A stronger field increases the sideways motion and lengthens the resonant wavelength. The bunch enters once the gap is set for 44 eV.',
  '电子束还在上游时，上下两排磁铁先互相靠近。磁场增强，电子横向摆动的幅度增大，共振波长变长。调至 44 eV 对应的磁隙后再送束。','U32 · 31.4 mm'],
 noise:['Light starts from shot noise','散粒噪声触发辐射',
  'No laser seeds FLASH2 in this mode. In each of 24 time slices, 144 model electrons start at random phases. Their fields almost cancel. The small imbalance drives the first light.',
  '这种模式下没有外加种子激光。模拟将束团分成 24 个时间片，每片 144 个宏电子的初相随机。它们发出的场大多彼此抵消，剩下的小量合场成为放大的起点。','SASE · 24 × 144'],
 micro:['Density builds at one wavelength','电子每隔一个波长聚集',
  'The light speeds up some electrons and slows others as they wiggle. They slip in phase and gather at preferred positions. Neighbouring peaks are one radiation wavelength apart, so their fields reinforce each other.',
  '电子在磁场中摆动时，一部分从光场获得能量，另一部分失去能量。它们的相位逐渐错开，向特定位置聚集。相邻密度峰相隔一个辐射波长，发出的光场相互增强。','λ ≈ 28.18 nm'],
 saseGain:['Light and bunching grow together','光场和微聚束相互增强',
  'The growing field organises more electrons, which radiate more strongly in step. Light advances by 77 wavelengths per module and interacts with the next slice. Near saturation the bunching can fall while the light stays strong.',
  '光场越强，越多电子聚在相近相位，辐射也随之增强。每过一段，光相对电子超前 77 个波长，接着和前方时间片相互作用。接近饱和时，光仍很强，微聚束却可能已经减弱。','12 × 2.5 m'],
 stochastic:['Three shots, three pulse shapes','三发脉冲，三种形状',
  'Only the microscopic starting conditions change between these three simulated shots. Compare the time spikes on the left with the Fourier spectrum on the right. Both change even though the undulator settings stay fixed.',
  '三发模拟脉冲只改变了电子的微观初态。对照左下的时间尖峰和右下的傅里叶频谱。波荡器设置相同，脉冲的强峰却会在时间和频率上移动。','SASE · Δν'],
 shortWave:['A separate 1.35 GeV setting','另一个 1.35 GeV 工况',
  'At 1.35 GeV the planar undulators are retuned to 4.5 nm. The narrow electron density peaks also contain a third harmonic with a 1.5 nm period. The same electrons carry that pattern into the next magnet.',
  '单独换用 1.35 GeV 的电子束，把平面波荡器的基频调到 4.5 nm。尖锐的电子密度峰还含有周期为 1.5 nm 的三次谐波成分。电子将这一密度结构带到下游磁铁中。','4.5 nm ÷ 3 = 1.5 nm'],
 helix:['A helical radiator at 1.5 nm','螺旋磁场产生 1.5 nm 辐射',
  'The APPLE-III afterburner couples to the third harmonic of the electron density. Electrons emit new 1.5 nm light. Shifting the four magnet rows changes the relative phase of the transverse fields and can reverse the sense of rotation.',
  'APPLE-III 后置波荡器与电子密度的三次谐波共振，电子由此发出新的 1.5 nm 光。这个过程不切分入射光子。沿轴向移动磁排可改变两个横向场的相对相位，进而反转偏振旋向。','APPLE-III · 17.5 mm'],
 withdraw:['Open the afterburner','拉开后置波荡器',
  'Return to the 700 MeV example. The four magnet rows move apart to weaken the field. The 28.18 nm fundamental from the planar line continues towards FL20. The 1.5 nm example ends here.',
  '回到 700 MeV 的运行示例。四排磁铁向外移开，后置波荡器的场随之减弱。接下来送往 FL20 的是平面段产生的 28.18 nm 基频光，之前的 1.5 nm 示例到此结束。','700 MeV · 44 eV'],
 polariX:['Map arrival time to a kick','把到达时间转换成偏角',
  'Select one bunch for diagnosis. Its centre crosses two PolariX deflectors at the RF zero crossing. The head and tail see opposite fields and acquire opposite vertical kicks. The horizontal plane stays available for energy analysis.',
  '选一束电子做诊断，让束团中心在射频场过零时通过两台 PolariX 偏转腔。束头和束尾感受到方向相反的场，分别向下、向上偏转。水平方向留给能量分析。','2 × 0.8 m · 11.988 GHz'],
 streakMap:['Read the bunch from a screen','从屏幕还原束团分布',
  'A 3.5° dipole sorts electrons by momentum. A corrector sends the selected bunch to a screen 5.5 m downstream. Read arrival time vertically and momentum offset horizontally. The screen intercepts this bunch.',
  '3.5° 的弯铁让不同动量的电子在水平方向分开。校正磁铁把选中的束团送到下游 5.5 米处的诊断屏。纵向位置给出到达时间，横向位置给出动量偏差。这束电子在屏上被截停。','PolariX · 5.5 m'],
 peel2:['Separate electrons and light','让电子和光分道而行',
  'A new bunch passes with the diagnostic kick off. The dipole turns the electrons sideways by 3.5° towards the dump. The extreme ultraviolet pulse continues straight in the same horizontal plane.',
  '换一束新的电子，关闭诊断偏转。弯铁将电子束水平偏转 3.5°，送往束流收集线。极紫外光不受磁场影响，仍沿原来的轴线直行。','e⁻ · 3.5°'],
 pit2:['Turn down into the dump','向下转入束流收集井',
  'After the horizontal separation, a second magnet bends the electron beam down into a shielded pit. Follow the change of slope, then the straight descent towards the absorber.',
  '电子和光在水平方向分开以后，另一块磁铁把电子束向下偏转，送入有屏蔽的收集井。先看轨道斜率如何改变，再看电子沿斜直线接近吸收体。','≈ 27°'],
 luminesce:['Watch the beam hit the dump','观察收集端的束斑',
  'Electrons excite a luminescent screen in front of the absorber. Visible light travels back to a mirror about two metres upstream and turns into a camera. The image reveals the beam footprint while the absorber stops the electrons.',
  '电子打在吸收体前的发光屏上，激发出可见光。光回传到上游约两米处的反射镜，再折向相机。相机记录束斑，电子最终停在吸收体内。','≈ 2 m'],
 toFL20:['Only light reaches FL20','只有光进入 FL20',
  'Return to the straight photon pipe. Each 28.18 nm photon carries 44 eV in this example. Within the FLASH2 train, pulses arrive 10 microseconds apart. The next instruments measure pulse energy and photon energy separately.',
  '回到直行的光子管道。示例中每个 28.18 nm 光子携带 44 eV 的能量，FLASH2 束列内相邻脉冲间隔 10 微秒。下游仪器将分别测量整发脉冲的能量和单个光子的能量。','FL20 · 100 kHz']
};

const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const pct=t=>(100*t).toFixed(1)+'%';
const peakCurrent=s=>750*s.C;
const width=s=>250000/peakCurrent(s);
const open=s=>ease(s.f,.18,.62);
const kick=s=>ease(s.x,55.27,57.2);
const count=s=>Math.round(packet.length*s.screenFraction);
const peel=s=>extract.dir(clamp(s.x-saseLine.C,0,extract.C));
const lateral=v=>Math.abs(Math.atan2(v[2],v[0]))/rad;
const descent=s=>Math.asin(-newRoute.dir(s.dumpDistance)[1])/rad;
const lightEnergy=()=>(1239.841984/work.nm).toFixed(1)+' eV';
const mirrorDistance=Math.hypot(...foil.map((u,i)=>u-monitor[i]));
const tab=(a,b,c)=>[a,b,c];
export function saseReading(id,s,l){
 const b=s.field.bunching.toFixed(3),p=pct(s.field.power/extrema[2]);
 switch(id){
  case 'return2':return tab([l('Next route','下一段'),'FLASH2'],[l('Electron energy','电子能量'),s.E+' MeV'],[l('Modules','波荡器段数'),String(modules.length)]);
  case 'bcFinal':return tab([l('Peak current','峰值电流'),peakCurrent(s).toFixed(0)+' A'],[l('Compression','压缩比'),s.C.toFixed(2)+'×'],[l('Q / I','等效时长'),width(s).toFixed(1)+' fs']);
  case 'gapSASE':return tab([l('Magnetic gap','磁隙'),s.mm.toFixed(2)+' mm'],[l('Undulator K','波荡器 K'),s.K.toFixed(3)],[l('Resonance','共振波长'),s.lambda.toFixed(2)+' nm']);
  case 'noise':
  case 'micro':return tab([l('Mean bunching','平均聚束因子'),b],[l('Mean power','平均相对功率'),s.field.power===0?'0%':(100*s.field.power/extrema[2]).toPrecision(3)+'%'],[l('Through U32','通过段数'),s.field.z.toFixed(2)]);
  case 'saseGain':
  case 'stochastic':return tab(id==='saseGain'?[l('Through U32','通过段数'),s.field.z.toFixed(2)+' / 12']:[l('Shot','脉冲序号'),(s.shot+1)+' / 3'],[l('Mean bunching','平均聚束因子'),b],[l('Mean power','平均相对功率'),p]);
  case 'shortWave':return tab([l('Electron energy','电子能量'),(s.E/1000).toFixed(2)+' GeV'],[l('Fundamental','基频'),band.nm+' nm'],[l('3rd harmonic','三次谐波'),band.nm/3+' nm']);
  case 'helix':return tab([l('Phase shift','相位变化'),(s.rotation/rad).toFixed(1)+'°'],[l('Helical K','螺旋 K'),band.K3.toFixed(3)],[l('Photon energy','光子能量'),(1239.841984*3/band.nm).toFixed(1)+' eV']);
  case 'withdraw':return tab([l('Opening','打开进度'),pct(open(s))],[l('Electron energy','电子能量'),s.E+' MeV'],[l('Photon energy','光子能量'),lightEnergy()]);
  case 'polariX':return tab([l('Tail kick','束尾偏角'),(1e6*streak(packet.at(-1).fs)*kick(s)).toFixed(1)+' μrad'],[l('Total setting','总偏转电压'),'8 MV'],[l('RF frequency','射频频率'),'11.988 GHz']);
  case 'streakMap':{
   const n=count(s),[fs,d]=n?decodeStreak(...packet[n-1].uv):[];
   return tab([l('Arrival time','到达时间'),n?fs.toFixed(1)+' fs':'—'],['Δp / p',n?(100*d).toFixed(3)+'%':'—'],[l('Screen hits','屏上采样点'),n+' / '+packet.length]);
  }
  case 'peel2':return tab([l('Horizontal turn','水平偏角'),lateral(peel(s)).toFixed(2)+'°'],[l('Separation','水平间距'),(1000*Math.abs(s.point?.[2]??0)).toFixed(1)+' mm'],[l('Photon turn','光子偏角'),'0°']);
  case 'pit2':return tab([l('Downward turn','向下偏角'),descent(s).toFixed(1)+'°'],[l('Depth','相对深度'),Math.abs(s.point[1]).toFixed(2)+' m'],[l('Along line','沿线路程'),s.dumpDistance.toFixed(2)+' m']);
  case 'luminesce':return tab([l('Mirror distance','反射镜距离'),mirrorDistance.toFixed(2)+' m'],[l('Camera signal','相机信号'),l('Visible light','可见光')],[l('Electrons','电子去向'),s.point?l('In flight','飞行中'):l('Stopped','已吸收')]);
  case 'toFL20':return tab([l('Photon energy','光子能量'),lightEnergy()],[l('Wavelength','波长'),work.nm.toFixed(2)+' nm'],[l('In-train rate','串内重复率'),'100 kHz']);
 }
}

const frame=(axes,data)=>'<g>'+axes+'</g>'+data;
const makePlot=(title,description,note,svg)=>({title,description,note,svg});
const mapped=(a,n,fn,c,w=2.5,dash)=>line(many(n,i=>{
 const [x,y]=fn(i/(n-1),i);return [a.X(x),a.Y(y)];
}),c,w,dash);
const phaseCounts=phase=>{
 const counts=Array(18).fill(0);
 for(const t of phase)counts[Math.floor(18*(t/TAU-Math.floor(t/TAU)))]++;
 return counts;
};
const initial=phaseCounts(shots[0][0].phase);
const topCount=Math.ceil(Math.max(...shots[0].flatMap(f=>phaseCounts(f.phase)))/4)*4;
function phasePlot(s,l){
 const a=chart([0,60,120,180,240,300,360],many(5,i=>i*topCount/4),l('Electron phase / °','电子相位 / °'),l('Electrons per 20° bin','每 20° 区间的宏电子数'));
 const ticks=a.svg+label(435,22,l('Entrance','入口'),orange)+label(585,22,l('Current slice','当前切片'),blue);
 const bars=phaseCounts(s.field.phase).map((n,j)=>{
  const x=a.X(j*20+10),y=a.Y(initial[j]);
  return line([[x,a.Y(0)],[x,a.Y(n)]],blue,20)+line([[x-11,y],[x+11,y]],orange,3);
 }).join('');
 return frame(ticks,bars);
}
// The upper axis has raw mean bunching and normalised mean power. The two
// lower panels each use one fixed peak across all z values and all shots.
function gainPlot(s,l){
 const traces=shots[s.shot],{field}=s;
 const X=z=>48+608*z/12,Y=v=>94-64*v;
 const T=fs=>48+268*(fs+90)/180,F=thz=>390+265*(thz+70)/140,U=v=>218-67*v;
 let a=label(47,18,l('Bunching b','聚束因子 b'),blue,'start')+label(328,18,l('Mean power / max','平均功率 / 最大值'),violet)+label(658,18,l('U32 modules','U32 段数'),navy,'end');
 a+=label(48,139,l('Intensity |A|²','光强 |A|²'),teal,'start')+label(317,139,l('Time / fs','时间 / fs'),navy,'end');
 a+=label(389,139,l('Spectrum |DFT(A)|²','频谱 |DFT(A)|²'),orange,'start')+label(657,139,l('Δν / THz','频偏 / THz'),navy,'end');
 for(const v of [0,.5,1]){
  a+=line([[X(0),Y(v)],[X(12),Y(v)]],grey,1)+label(37,Y(v)+4,v,navy,'end');
  for(const [left,right]of [[T(-90),T(90)],[F(-70),F(70)]])a+=line([[left,U(v)],[right,U(v)]],grey,1)+label(left-10,U(v)+4,v,navy,'end');
 }
 for(const n of [0,2,4,6,8,10,12])a+=label(X(n),112,n);
 for(const n of [-90,-45,0,45,90])a+=label(T(n),238,n);
 for(const n of [-70,-35,0,35,70])a+=label(F(n),238,n);
 const history=traces.filter(v=>v.z<=field.z);
 const trace=(fn,c)=>line(history.map(k=>[X(k.z),Y(fn(k))]),c,2.8)+dot(X(field.z),Y(fn(field)),c,4.8);
 const curves=line([[X(field.z),27],[X(field.z),94]],navy,1.15,'4 4')+trace(v=>v.bunching,blue)+trace(v=>v.power/extrema[2],violet);
 const pulses=line(field.intensity.map((v,i)=>[T((i-11.5)*slip),U(v/extrema[0])]),teal,2.7);
 const spectrum=line(field.spectrum.map((v,i)=>[F(detune(i)),U(v/extrema[1])]),orange,2.5);
 return frame(a,curves+pulses+spectrum);
}
function polarPlot(s,l){
 const X=t=>354+79*Math.sin(t+s.rotation),Y=t=>125-79*Math.cos(t);
 let a=label(354,20,l('Normalised electric field, end view','归一化电场，沿光轴观察'));
 a+=line([[253,125],[455,125]],grey,1.4)+line([[354,32],[354,217]],grey,1.4);
 a+=label(464,130,'Eₓ',blue,'start')+label(332,42,'Eᵧ',teal,'end');
 a+=label(257,145,'−1')+label(452,145,'+1')+label(337,224,'−1',navy,'end')+label(373,40,'+1',navy,'start');
 a+=label(113,75,l('Initial shift','初始相移'),navy)+label(113,105,'0°',blue);
 a+=label(591,75,l('Phase shift','相位变化'),navy);
 const t=TAU*s.f*9;
 const points=many(121,j=>[X(TAU*j/120),Y(TAU*j/120)]);
 const tip=dot(X(t),Y(t),orange,5.5);
 return frame(a,label(591,105,Math.round(s.rotation/rad)+'°',teal)+line(points,teal,2.8)+line([[354,125],[X(t),Y(t)]],orange)+tip);
}
function screenPlot(s,l){
 const a=chart([-.8,-.4,0,.4,.8],[-.8,-.4,0,.4,.8],l('Horizontal position x / mm','水平位置 x / mm'),l('Vertical position y / mm','竖直位置 y / mm'));
 const n=count(s);
 const axes=a.svg+label(412,22,'x → Δp / p',blue)+label(585,22,'y → Δt',teal);
 let body=line([[a.X(0),a.Y(-.8)],[a.X(0),a.Y(.8)]],grey,1.3);
 if(n){
  const [u,v]=packet[n-1].uv;
  body+=packet.slice(0,n).map(({uv:[x,y]})=>dot(a.X(x*1000),a.Y(y*1000),blue,2.35)).join('');
  body+=line([[a.X(-.8),a.Y(v*1000)],[a.X(u*1000),a.Y(v*1000)],[a.X(u*1000),a.Y(-.8)]],teal,1.3,'4 4');
  body+=dot(a.X(1000*u),a.Y(1000*v),orange,5);
 }else body+=label(a.X(0),a.Y(.24),l('Waiting for the selected bunch','等待被选中的束团'),teal);
 return frame(axes,body);
}
function screenSpot(s,l){
 // Same sunflower samples and transverse spread as the animated screen.
 // Both axes share a single scale so the footprint retains its aspect ratio.
 const X=x=>223+84*x,Y=y=>125-84*y;
 let a=label(223,19,l('Screen image · relative position','屏幕图像 · 相对位置'));
 for(const v of [-1,0,1]){
  a+=line([[X(v),Y(-1)],[X(v),Y(1)]],grey,1)+label(X(v),231,v);
  a+=line([[X(-1),Y(v)],[X(1),Y(v)]],grey,1)+label(123,Y(v)+4,v);
 }
 a+=label(322,134,'x')+label(231,35,'y');
 a+=label(507,75,l('Camera','相机'),teal)+label(507,112,l('↖ Mirror','↖ 反射镜'),teal);
 a+=label(507,154,l('↑ 2 m of visible light','↑ 可见光回传 2 米'),orange)+label(507,192,l('Luminescent screen','发光屏'),orange);
 const points=many(341,j=>{
  const angle=j*2.399963,r=(j/340)**1.85,spread=.67+.33*Math.cos(j*7+s.f*8);
  return dot(X(r*spread*Math.cos(angle)),Y(r*Math.sin(angle)),orange,2.6);
 });
 return frame(a,points.join(''));
}
export function sasePlot(id,s,lang='en'){
 const l=(a,b)=>lang==='zh'?b:a;
 if(id==='return2'){
  const a=chart([0,10,20,30,40,50],[-1,0,1,2,3,4,5],l('Local beamline axis / m','局部纵轴 / m'),l('Horizontal offset / m','水平偏移 / m'));
  const q=mapped(a,138,u=>{const [x,,z]=forwardLine.at(u*forwardLine.C);return [x,z];},'#8fa9bd');
  const beam=a.curve(x=>saseLine.at(x)[2],blue);
  const [x,,z]=s.focus;
  return makePlot(l('Two paths from one junction','同一个分岔点的两条路线'),
   l('Grey leads to the plasma cell. Blue runs through the short compressor to FLASH2. The orange marker follows the view back to the junction.','灰线通往等离子体靶，蓝线经过短压缩器进入 FLASH2。橙点随视线回到分岔处。'),
   l('Plan view · fitted paths · no beam travels backwards','俯视示意 · 轨道经拟合 · 束流没有倒行'),
   frame(a.svg+label(429,21,'FLASHForward','#617c91')+label(600,21,'FLASH2',blue),q+beam+dot(a.X(x),a.Y(z),orange,5.6)));
 }
 if(id==='bcFinal'){
  const a=chart([-250,-125,0,125,250],[0,400,800,1200,1600],l('Time in bunch / fs','束团内时间 / fs'),l('Current / A','电流 / A'));
  const profile=(I,c,dash)=>line([[-250,0],[-125000/I,0],[-125000/I,I],[125000/I,I],[125000/I,0],[250,0]].map(([x,y])=>[a.X(x),a.Y(y)]),c,2.8,dash);
  return makePlot(l('Half the duration, twice the current','时长减半，电流加倍'),
   l('The area under each profile is 250 pC. Compression narrows the pulse and raises its peak from 750 to 1500 A.','两条曲线下的面积都对应 250 pC。压缩后脉冲变窄，峰值电流由 750 安增至 1500 安。'),
   l('Equivalent rectangular profiles · fitted R₅₆ ≈ −16 mm','等效矩形分布 · 拟合 R₅₆ ≈ −16 mm'),
   frame(a.svg+label(450,21,l('Entrance','入口'),orange)+label(594,21,l('Current','当前'),blue),profile(750,orange,'5 5')+profile(peakCurrent(s),blue)));
 }
 if(id==='gapSASE'){
  const a=chart([9,10,11,12,13,14,15,16],[10,20,30,40,50],l('Magnetic gap / mm','磁隙 / mm'),l('Resonant wavelength / nm','共振波长 / nm'));
  const nm=mm=>lambda(s.E,modules[0].period,gapK(mm));
  return makePlot(l('The magnetic gap selects the wavelength','用磁隙选择波长'),
   l('At fixed electron energy, closing the gap raises K. The orange dot reaches the dashed 44 eV target before the pulse enters.','电子能量固定，缩小磁隙会增大 K。橙点到达表示 44 eV 的虚线后，脉冲才进入。'),
   l('Planar resonance · approximate gap law anchored at K = 2.81 for 9 mm','平面共振条件 · 用 9 mm 时 K = 2.81 近似推算其他磁隙'),
   frame(a.svg+label(565,21,'700 MeV',navy),a.curve(nm,blue)+line([[a.X(9),a.Y(work.nm)],[a.X(16),a.Y(work.nm)]],teal,1.8,'6 4')+a.cursor(s.mm,s.lambda,orange)));
 }
 if(id==='noise'||id==='micro'){
  const seed=id==='noise';
  return makePlot(seed?l('The small excess that starts SASE','散粒涨落触发自放大'):l('Watch the phase peaks sharpen','相位峰如何变尖'),
   seed?l('An even spread would give eight electrons per bin. Random arrivals leave more in some bins than in others. The model starts with zero light field.','完全均匀时每格应有 8 个电子。随机到达使有些格子偏多、有些偏少。模型的初始光场为零。'):
    l('Bars count one central slice. The mean bunching averages |⟨exp(−iθ)⟩| over 24 slices. A value of one means every slice is perfectly bunched.','柱图只统计中部的一个时间片。先在各片中计算 |⟨exp(−iθ)⟩|，再对 24 片取平均。平均值为 1 时，每片电子都集中在同一相位。'),
   l('Dimensionless 1D model · common power scale for all shots · no transverse dynamics','一维无量纲模型 · 三发功率共用标尺 · 忽略横向运动'),phasePlot(s,l));
 }
 if(id==='saseGain'||id==='stochastic'){
  const gain=id==='saseGain';
  return makePlot(gain?l('Amplification through twelve modules','十二段波荡器中的放大'):l('A different spectrum on each shot','每一发的频谱都不同'),
   gain?l('Blue tracks the mean bunching. Purple tracks mean power. Below, the 24 time slices slip by one bin per module. The spectrum comes from the complex field.','蓝线表示平均聚束因子，紫线表示平均功率。下图的 24 个时间片每过一段相对滑移一格。频谱由复光场计算。'):
    l('The lower plots show intensity over time and squared Fourier amplitude versus frequency offset. Both scales stay fixed across the three shots.','下方两图分别给出光强和复光场的傅里叶变换模方。横轴的频偏以载频为零点，三发随机初态共用相同范围。'),
   l('1D simulation · each quantity uses one peak across all shots, except unscaled b','一维模拟 · b 保留原值，功率、光强、频谱各自按三发全程的最大值归一化'),gainPlot(s,l));
 }

 if(id==='shortWave'){
  const a=chart([0,1.5,3,4.5,6,7.5,9],[-1,-.5,0,.5,1],l('Distance within bunch / nm','束团内距离 / nm'),l('Density components','密度分量'));
  const component=x=>Math.cos(TAU*x/band.nm),third=x=>Math.cos(3*TAU*x/band.nm);
  const x=9*ease(s.f,.1,.96);
  return makePlot(l('Three cycles fit inside one period','一个基频周期中有三个谐波周期'),
   l('Compare equal phases of the two density components. Each blue maximum coincides with a green one. Two more green peaks fit between them.','比较两个电子密度分量的相位。每个蓝色峰顶都和绿色峰顶重合，两个蓝峰之间还各有两个绿峰。'),
   l('Ideal Fourier components · each scaled to one · no power prediction','理想傅里叶分量 · 振幅分别归一化 · 不预测谐波功率'),
   frame(a.svg+label(436,22,'4.5 nm',blue)+label(566,22,'1.5 nm',teal),a.curve(component,blue,2.8)+a.curve(third,teal,2.2,241)+a.cursor(x,third(x),orange)+dot(a.X(x),a.Y(component(x)),blue)));
 }
 if(id==='helix'){
  return makePlot(l('Follow the tip of the electric field','跟随电场矢量的端点'),
   l('A quarter cycle of additional phase makes the two components line up. At half a cycle the circle returns with the opposite rotation.','额外相移达到四分之一个周期时，两分量同相，轨迹变成直线。再移四分之一个周期，轨迹恢复为圆，旋向却反了。'),
   l('Ideal equal field amplitudes · K ≈ 0.443 per component at the circular settings','理想等振幅示意 · 圆偏振工况中每个分量 K ≈ 0.443'),polarPlot(s,l));
 }
 if(id==='withdraw'){
  const a=chart([0,20,40,60,80,100],[-100,-50,0,50,100],l('Opening progress / %','打开进度 / %'),l('Row travel / % of full motion','磁排位移 / 总行程的百分比'));
  const x=open(s)*100;
  return makePlot(l('Move the rows away from the beam','让磁排远离束流'),
   l('The upper and lower pairs move in opposite directions. The original planar light continues along the centre line.','上下两对磁排分别向相反方向移开。平面段产生的基频光继续沿中心线传播。'),
   l('Illustrative relative travel · no calibrated gap or field scan','磁排相对行程示意 · 不代表实测磁隙或场强'),
   frame(a.svg+label(481,22,l('Upper','上排'),blue)+label(601,22,l('Lower','下排'),orange),
    a.curve(v=>v,blue)+a.curve(v=>-v,orange)+a.curve(()=>0,violet,1.8)+a.cursor(x,x,blue)+dot(a.X(x),a.Y(-x),orange,5.6)));
 }
 if(id==='polariX'){
  const a=chart([-90,-60,-30,0,30,60,90],[-80,-40,0,40,80],l('Arrival time / fs','到达时间 / fs'),l('Vertical kick / μrad','竖直偏角 / μrad'));
  const t=kick(s),full=fs=>1e6*streak(fs);
  let v=a.curve(full,grey,3)+a.curve(fs=>t*full(fs),teal);
  for(const fs of [packet[0].fs,0,packet.at(-1).fs])v+=dot(a.X(fs),a.Y(t*full(fs)),fs===0?blue:orange);
  return makePlot(l('Opposite kicks about the centre','束头和束尾向两侧偏转'),
   l('Near zero crossing, the kick is almost proportional to arrival time. Orange marks the head and tail. The grey line is the final calibration.','在过零点附近，竖直偏角与到达时间近似成正比。橙点分别标记束头、束尾。灰线是两腔的总偏转标定。'),
   l('Example total voltage 8 MV · sinusoidal deflection · 700 MeV','示例总偏转电压 8 MV · 正弦偏转场 · 700 MeV'),frame(a.svg,v));
 }
 if(id==='streakMap'){
  return makePlot(l('Reconstruct the longitudinal phase space','还原纵向相空间'),
   l('The highlighted hit sets the readout. Divide x by the dispersion for Δp/p. Convert y to kick and invert the RF sine to find arrival time.','读数对应橙色落点。横坐标除以色散得 Δp/p。纵坐标先换算为偏角，再由射频正弦关系反求到达时间。'),
   l('Synthetic hits · dispersion 0.336 m · vertical transfer R₃₄ = 8.4 m','合成落点 · 色散 0.336 m · 竖直传输系数 R₃₄ = 8.4 m'),screenPlot(s,l));
 }
 if(id==='peel2'||id==='toFL20'){
  const light=id==='toFL20',xs=light?[55,57,59,61,63,65,67]:[55,56,57,58,59,60,61,62,63];
  const a=chart(xs,light?[-500,-400,-300,-200,-100,0,100]:[-250,-200,-150,-100,-50,0,50],l('Local beamline axis / m','局部纵轴 / m'),l('Horizontal offset / mm','水平偏移 / mm'));
  const toPair=p=>[p[0],1000*p[2]];
  const e=light?'#91a9ba':blue;
  const phot=line([[a.X(55),a.Y(0)],[a.X(light?exit[0]:63),a.Y(0)]],violet,2.8);
  const bend=line([[a.X(55),a.Y(0)],[a.X(saseLine.C),a.Y(0)]],e,1.6,'5 5')+
   mapped(a,28,t=>toPair(extract.at(t*extract.C)),e)+mapped(a,28,t=>toPair(newRoute.at((light?7.4:3.4)*t)),e);
  let dots='';
  if(light||s.point)dots+=dot(a.X(light?s.x:Math.min(63,s.x+.18)),a.Y(0),violet,5.6);
  if(!light&&s.point)dots+=dot(a.X(s.point[0]),a.Y(1000*s.point[2]),blue,5);
  return makePlot(light?l('The straight pipe leads to FL20','直行管道通向 FL20'):l('A dipole opens a gap between the beams','弯铁让两束流逐渐分开'),
   light?l('The grey trace recalls the electron route. Follow the violet pulse along the zero-offset line to the first photon diagnostics.','灰线标出电子此前走过的路线。沿零偏移的紫色光路，跟随脉冲前往首组光子诊断装置。'):
    l('The tracks overlap before the magnet. At its exit their directions differ by 3.5°. The gap keeps growing during the drift.','磁铁前两条轨道重合。离开磁铁时两者方向相差 3.5°，在后面的漂移段中间距继续增大。'),
   light?l('Photon path shown in violet · 100 kHz inside the train','紫色为光子路线 · 束列内重复率 100 kHz'):l('Plan view · offsets relative to the photon axis','俯视图 · 偏移量以光子轴线为基准'),
   frame(a.svg+label(454,22,l('Electrons','电子'),light?'#617c91':blue)+label(595,22,'XUV',violet),bend+phot+dots));
 }
 if(id==='pit2'){
  const a=chart([0,2,4,6,8,10,12,13],[-2.5,-2,-1.5,-1,-.5,0,.5],l('Distance along dump line / m','沿收集线路程 / m'),l('Height / m','相对高度 / m'));
  const y=d=>newRoute.at(d)[1];
  return makePlot(l('From a level drift to a steep descent','从水平漂移到斜向下行'),
   l('The slope changes only in the vertical bend. Green marks the viewing mirror. Orange marks the screen.','轨迹只在竖直偏转磁铁内改变斜率。绿色点标记上游观察镜，橙色点标记发光屏。'),
   l('Side view · 27° from the published design · station positions illustrative','侧视示意 · 27° 取自已发表的设计 · 设备位置为示意'),
   frame(a.svg,mapped(a,164,t=>[newRoute.C*t,y(newRoute.C*t)],blue)+dot(a.X(newRoute.C-2.18),a.Y(monitor[1]),teal)+dot(a.X(newRoute.C-.18),a.Y(foil[1]),orange)+a.cursor(s.dumpDistance,s.point[1],blue)));
 }
 if(id==='luminesce'){
  return makePlot(l('Image the light from the screen','用可见光记录束斑'),
   l('Each point represents light excited at the screen. A mirror beside the beam returns this image to a camera outside the direct electron path.','每个点代表发光屏上受激发光的位置。束流旁的反射镜将像传给避开电子束的相机。'),
   l('Synthetic spot · equal relative scales · brightness and size illustrative','合成束斑 · 横纵使用相同比例 · 亮度和尺寸均为示意'),screenSpot(s,l));
 }
}
