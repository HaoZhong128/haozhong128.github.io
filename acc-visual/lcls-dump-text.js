import {dumpLines} from './lcls-dump.js';

export const dumpText={};
for(const d of Object.values(dumpLines)){
 const {H,branch,screen,eta}=d;
 const p=H?'hd-':'sd-',light=H?'8 keV':'480 eV';
 const set=(key,en,zh,detail,local,tag)=>{dumpText[p+key]=[en,zh,detail,local,tag];};
 if(H){
  set('exit','Leave the last hard X-ray module','离开硬 X 射线末段',
   'After module 47 the blue electrons still travel beside the amber pulse. Both pass through the same aperture. Only the charged particles respond to the next magnets.',
   '离开 47 号波荡器后，蓝色电子和橙色光脉冲仍从同一孔径穿过。前方磁铁只能改变带电粒子的运动。','8 keV');
  set('match','Prepare the horizontal time axis','为横向时间轴匹配束流',
   'QUE1 and QUE2 bracket two copper deflectors. Watch the bunch approach the first cavity. Its centre will meet a zero of the transverse force.',
   '两段铜偏转腔位于 QUE1 和 QUE2 之间。观察束团靠近第一段腔，束团中心将在横向力过零时通过。','QUE1');
  set('streak','Mark the head and tail','区分束头与束尾',
   'The field changes sign as the bunch passes TCX01. Green electrons at the head receive the opposite kick from the red tail. The central slice stays on axis.',
   '束团穿过 TCX01 时场的方向反转。绿色束头和红色束尾受到相反的横向偏转，中心切片仍沿轴线前行。','11.424 GHz');
  set('kick','Add the kick of a second cavity','第二段腔叠加偏转',
   'The second metre of copper reinforces the first sweep. A shared klystron feeds both branches. Here the two hard-line sections together supply a peak transverse voltage of 80 MV.',
   '第二段一米长的腔加强了第一次横扫。两条线共用一台速调管。硬线的两段腔合计提供 80 MV 峰值横向电压。','2 × 1 m');
  set('bend','Turn the electrons below the light','让电子转向光路下方',
   'BYDSH starts a small downward bend. Three larger dipoles complete the turn. The X-rays keep their original direction, leaving an increasing gap above the electrons.',
   'BYDSH 先给出一个很小的向下偏转，随后三块大弯铁接力。X 射线保持原方向，电子和光的竖直间距随之增大。','67.8 mrad');
 }else{
  set('exit','Track the soft X-rays beyond module 47','跟随软 X 射线离开 47 号波荡器',
   'The 480 eV pulse emerges with a different bunch in the adjacent line. The two beamlines have separate electron collectors. Follow this pulse toward the soft-line deflector.',
   '相邻束线中，另一发束团带着 480 eV 光脉冲离开波荡器。两线各有一套电子收集器。沿这束光走向软线偏转腔。','480 eV');
  set('match','Find the single deflector','找到单段偏转腔',
   'QUE1B guides the beam to one longer structure. The soft branch shares the microwave source with the hard branch but has its own phase and amplitude controls.',
   'QUE1B 引导束团进入一段较长的腔。软线与硬线共用微波源，两线可以分别控制相位和振幅。','QUE1B');
  set('streak','Sweep the bunch in one pass','一段腔完成横扫',
   'In TCX01B the transverse voltage crosses zero in the middle of the bunch. The green head and red tail move apart. At 8 GeV the soft line gives a smaller sweep per femtosecond.',
   'TCX01B 的横向电压在束团中心通过时过零，绿色束头和红色束尾分开。对于同为 8 GeV 的电子，软线每飞秒产生的横向位移较小。','1.5 m');
  set('bend','Open a path to the near hall','分出直达近厅的光路',
   'BYDSS and three stronger dipoles steer the electrons down toward their own collector. The 480 eV pulse continues in a straight line above them.',
   'BYDSS 和三块更强的弯铁把电子向下引向独立收集器。480 eV 光脉冲从电子上方沿直线前行。','67.8 mrad');
 }
 set('dispersion',H?'Put energy on the vertical axis':'Read two coordinates at once',H?'把能量映射到纵轴':'同时读取两个坐标',
  'Lower-energy electrons bend farther down. Two quadrupoles reshape the dispersed beam. At '+screen.name+' a 1% momentum difference corresponds to '+(eta*10).toFixed(2)+' mm vertically.',
  '低能电子向下弯得更多。两块四极铁调整带有色散的束流。到达 '+screen.name+' 时，1% 的动量差对应 '+(eta*10).toFixed(2)+' mm 竖直位移。','ηᵧ '+eta.toFixed(3)+' m');
 set('screen',H?'Record the spent bunch':'Image the soft-line electrons',H?'记录发光后的电子束团':'记录软线的电子分布',
  'A thin screen samples the electrons. Its enlarged image shows arrival time across and energy up. X-rays pass well above it. The animation holds the image for inspection.',
  '薄屏记录电子分布。放大的屏像横向表示到达时间，纵向表示能量。X 射线从远高于屏的位置通过。这里暂时定格，便于查看图像。',screen.name);
 set('reference','Compare a separate reference shot','与另一发参考束团比较',
  'The blue image records lasing. The violet reference comes from a separate shot with gain suppressed. Horizontal position gives time. Compare the charge-weighted heights in each time bin.',
  '蓝色是出光时的屏像，紫色来自另一发抑制增益的参考束团。由水平位置读出时间，按电荷加权求两幅图中每个时间片的高度重心。绿线标出重心差。','ΔE(t)');
 set('power',H?'Reconstruct the hard X-ray pulse':'Why is the soft pulse wider?',H?'重建硬 X 射线脉冲':'软线示例的脉冲为何更宽？',
  H?'Convert the calibrated screen brightness to current. Multiply by the centroid shift in energy per charge to recover a pulse close to the 40 fs input.':
   'Here the centroid shift extends farther into the head and tail. Compare the reconstructed width with the 60 fs input. The screen covers a finite time interval.',
  H?'由标定后的屏像亮度求电流，乘以从重心差推得的单位电荷能量损失。反推脉冲宽度接近输入的 40 飞秒。':
   '这幅屏像上的重心差延伸到更远的束头与束尾。对照反推脉宽与输入的 60 飞秒，屏像覆盖的时间有限。',d.fwhm+' fs');
 set('absorb','Stop the '+branch+' electrons',H?'收集硬线电子':'收集软线电子',
  'The electrons pass through the thin diagnostic screen. In the absorber a cascade spreads the deposited energy. The copper linac sends each bunch through the undulators only once.',
  '电子穿过薄诊断屏进入吸收体，在其中产生级联过程并沉积能量。由铜直线送出的每个束团只穿过一次波荡器。',d.face.name);
 set('photon',H?'Return to the CXI light path':'Follow the light toward TMO',H?'回到通向 CXI 的光路':'跟随光脉冲前往 TMO',
  'The camera rises to the '+light+' pulse. The electrons have stopped below. Watch the pulse pass the 65 m marker measured along the tangent from the last module.',
  '镜头上移至 '+light+' 光脉冲，电子已在下方被吸收。沿末段波荡器出口的切线，观察光脉冲抵达 65 m 处。',light);
}
const dist=x=>x.toFixed(2)+' m';
export function dumpReading(id,s,l){
 const d=dumpLines[s.branch],a=s.slice,k=s.key;
 const station=[l('From cathode','距阴极'),dist(s.s)];
 const light=[l('Photon energy','光子能量'),d.H?'8 keV':'480 eV'];
 const gap=[l('Vertical gap','竖直间距'),Math.max(0,s.separation*1000).toFixed(1)+' mm'];
 const time=[l('Slice delay','切片延迟'),s.scan.toFixed(1)+' fs'];
 const loss=[l('Energy loss','能量损失'),a.loss.toFixed(2)+' MeV'];
 if(k==='exit'||k==='photon')return [light,[l('Beyond module 47','距末段出口'),dist(s.r)],k==='exit'?station:[l('Towards','去往'),d.H?'CXI':'TMO']];
 if(k==='match')return [station,[l('To first cavity','距偏转腔'),dist(Math.max(0,d.cavities[0].a-s.s))],[l('RF sections','偏转腔'),d.H?'2 × 1 m':'1 × 1.5 m']];
 if(k==='streak'||k==='kick')return [time,[l('Slice kick','切片偏转'),(a.kick*1e6*s.advance).toFixed(2)+' µrad'],[l('Peak voltage','累计峰值'),(s.advance*d.V).toFixed(1)+' MV']];
 if(k==='bend')return [[l('Downward bend','向下偏转'),(1000*s.angle).toFixed(2)+' mrad'],gap,light];
 if(k==='dispersion')return [[l('Dispersion','竖直色散'),s.dispersion.toFixed(3)+' m'],[l('Time scale','时间映射'),(d.shear*1000*s.lever/d.R12).toFixed(1)+' µm/fs'],station];
 if(k==='screen')return [[l('To screen','距诊断屏'),Math.max(0,(d.screen.s-s.s)*1000).toFixed(1)+' mm'],[l('Time scale','时间映射'),(d.shear*1000).toFixed(1)+' µm/fs'],gap];
 if(k==='reference')return [time,[l('Centroid gap','重心之差'),(a.loss*d.eta/8).toFixed(3)+' mm'],loss];
 if(k==='power')return [time,[l('Current','电流'),a.current.toFixed(2)+' kA'],[l('Power','功率'),a.power.toFixed(2)+' GW']];
 return [station,[l('Absorber depth','入射深度'),dist(s.depth*(d.path.C-d.face.s))],gap];
}
