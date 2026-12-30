import {spreader,dumps,selection} from './fermi-switch.js';
import {chart,label,line,dot,blue,grey,orange,teal,violet,navy} from './fermi-chart.js';
import {clamp} from './fermi-time.js';
export const switchText={
 split:['Set the route before the pulse','先选通道，再送电子',
 'The shared linac feeds two parallel light sources. Follow the 1.32 GeV bunch directly from the linac to FEL-1. Two 3° dipoles turn the entire bunch through 6°. The nearby return pair does not turn it back.',
 '同一台直线加速器向两条平行光源线分时供束。沿着刚离开直线段的 1.32 GeV 束团前往 FEL-1。两块共用弯铁各让整束电子偏转 3°，经过近端回正磁铁时束流继续斜向前进。','FEL-1 · 1.32 GeV'],
 firstLine:['Take the farther branch','走远端分支',
 'Two more dipoles undo the change in direction. The beam now runs parallel to the linac, two metres to one side. A second undulator line lies a metre closer but carries no beam in this run.',
 '远端的两块弯铁把束流转回直线加速器的方向。此时电子束与原轴线平行，相距 2 米。旁边相隔 1 米的另一条波荡器线在这次运行中没有电子通过。','−3° −3° +3° +3°'],
 dump1:['One pass through FEL-1','FEL-1 出口分离',
 'The 15.31 nm light continues straight while B1 steers the spent electrons away. Their path joins the common line downstream of B2. Two larger turns send them to an absorber. No electrons return to the linac.',
 '15.31 纳米光直行，B1 让已出光的电子离开光轴。电子在 B2 下游汇入共用收集线，经过两次更大的偏转进入吸收体，结束这次单程运行。','B1 → B3 → B4'],
 selector:['A different run','切换到另一次运行',
 'With the first pulse absorbed, return to the switchyard. The near return magnets now take over. The next example uses a fresh 0.90 GeV bunch and different seed and undulator settings. The changeover is compressed in time.',
 '第一束电子已被吸收。回到分束段，近端回正磁铁接手。另一次运行使用全新的 0.90 GeV 束团，同时调整种子激光和波荡器设置。这里压缩了换线所需的时间。','FEL-1 → FEL-2'],
 secondLine:['Return to parallel sooner','在近端回正',
 'The new bunch takes the same first two bends. This time the next pair turns it back sooner. The shorter branch ends one metre off the linac axis at FEL-2, ready for two successive stages of harmonic generation.',
 '新束团先经过相同的两块共用弯铁，这次由近端磁铁提前回正。束流沿距直线轴 1 米的 FEL-2 运动，进入两级谐波转换。','FEL-2 · 0.90 GeV'],
 peel:['Light goes straight past B2','两种颜色沿直线前进',
 'The two colours travel together. The magnetic field in B2 acts on the electrons alone. Gold and violet are separated slightly on screen so you can follow both wavelengths through the same photon port.',
 '两种波长的光沿同一光轴前进。B2 的磁场只让电子偏转。为了看清两个波长，画面把金色和紫色光线稍稍错开，两者通过同一个出光口。','39.9 nm + 13.3 nm'],
 dump2:['Follow the common dump line','沿共用收集线走到底',
 'B3 and B4 each turn the electrons by 31.4°. The chamber widens toward the dump to accommodate a broader horizontal distribution. Once the electrons have stopped, the view returns to the light leaving FEL-2.',
 'B3 和 B4 各偏转 31.4°。靠近收集器时，水平束宽增大，真空室也相应加宽。电子被吸收后，镜头回到 FEL-2 送出的光脉冲。','15.7° + 2 × 31.4°']
};
export function switchReading(id,s,l){
 const name='FEL-'+s.line,angle=[l('Heading','偏转角'),s.angle?.toFixed(2)+'°'];
 if(id==='selector')return [[l('Beam in transit','在途电子束'),'0'],[l('Far route','远端通道'),Math.round(100*(1-s.change))+'%'],[l('Near route','近端通道'),Math.round(s.change*100)+'%']];
 if(s.photons)return [[l('Entry','入口'),s.line===1?'B1':'B2'],angle,[l('To absorber','距收集器'),(s.route.C-s.s).toFixed(2)+' m']];
 return [[l('Active branch','所选通道'),name],angle,[l('Axis offset','轴线偏移'),Math.abs(s.point[2]).toFixed(3)+' m']];
}
export function switchPlot(id,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 if(id==='selector'){
  const a=chart([0,20,40,60,80,100],[0,25,50,75,100],'%',l('Route setting / %','选路设置 / %'));
  const y=x=>{const v=clamp((x-68)/20);return 100*v*v*(3-2*v);};
  return {title:l('No bunch during changeover','换线时不送束'),description:l('Blue shows the far pair and teal the near pair. These illustrative settings show which route is selected, not a measured magnet ramp.','蓝色表示远端回正磁铁，青色表示近端回正磁铁。示意曲线说明通道的切换顺序，未使用实测电流。'),note:l('Changeover progress · illustrative','换线进度 · 示意'),svg:a.svg+a.curve(y,teal)+a.curve(x=>100-y(x),blue)+a.cursor(s.f*100,s.change*100)+label(268,23,'FEL-1',blue)+label(445,23,'FEL-2',teal)};
 }
 if(!s.photons){
  const heading=id==='split',a=chart([174,179,184,189,194,199,204],heading?[-6,-4,-2,0]:[-2,-1.5,-1,-.5,0],'x / m',heading?l('Heading / °','偏角 / °'):'z / m');
  const v=(line,u)=>{const t=line.dir(u);return heading?Math.atan2(t[2],t[0])*180/Math.PI:line.at(u)[2];};
  let svg=a.svg;
  for(const i of s.line===1?[1,0]:[0,1]){
   const r=spreader[i],active=s.line===i+1;
   svg+=line(Array.from({length:210},(_,j)=>{const t=r.C*j/209;return [a.X(r.at(t)[0]),a.Y(v(r,t))];}),active?blue:'#99acb9',active?3.2:2,active?'none':'4 4');
  }
  svg+=a.cursor(s.point[0],v(s.route,s.s));
  return {title:heading?l('Four turns cancel','四次偏转之和为零'):l('Same heading, different position','方向相同，位置不同'),description:heading?l('The direction returns to zero on each branch. The dashed route would restore it earlier.','两个通道最终都回到零偏角。虚线对应的通道会更早回正。'):l('The solid line carries this pulse. Both end positions are measured from the linac axis.','实线是本次束流的路径。两个出口的横向偏移都从直线加速器的轴线量起。'),note:l('One selected branch · transverse scale enlarged','每次选择一条线 · 横向比例放大'),svg};
 }
 const d=id==='dump2',a=chart([0,20,40,60,80,100],d?[0,20,40,60,80]:[0,3,6,9,12,15],l('Route / %','路程 / %'),d?l('Turn / °','总偏角 / °'):l('Separation / m','光电间距 / m'));
 const fn=x=>{const t=s.route.C*x/100,u=s.route.dir(t);return d?Math.atan2(u[2],u[0])*180/Math.PI:s.route.at(t)[2]-(s.line-3);};
 return {title:d?l('Three magnets per pulse','每束电子经历三次偏转'):l('Distance from the photon axis','电子离光轴多远'),description:d?l('The first bend depends on the selected FEL. The same B3 and B4 complete both paths.','第一块起作用的弯铁由所选光源线决定。两条路径都由 B3 和 B4 完成最后两次偏转。'):l('Separation grows after the first turn. The orange reference stays on the original photon axis.','经过第一次偏转后，电子逐渐远离光轴。橙线标出原来的出光方向。'),note:l('Progress to the main absorber','到主收集器的路程进度'),svg:a.svg+(d?'':a.curve(()=>0,orange))+a.curve(fn,blue)+a.cursor(100*s.travel,fn(s.travel*100))};
}
