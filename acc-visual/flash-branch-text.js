import {chart,label,line,blue,teal,orange,grey} from './facility-chart.js';
import {gates,arc} from './flash-branch.js';
import {rad} from './flash-time.js';
export const branchText={
 through:['Pass through the lower channel','从下方通道直行',
 'Follow a bunch from the first train. Both kickers are off. The beam travels through the shielded lower channel of the Lambertson septum and continues straight into FLASH1. The upper channel carries a steady magnetic field.',
 '先跟随第一串里的一个束团。两台踢磁铁都没有励磁，束团沿隔板磁铁下方有磁屏蔽的通道直行，进入 FLASH1。上方通道的磁场一直存在。','FLASH1 · 0 mrad'],
 gap:['Change routes in a quiet interval','在束列间隙切换通道',
 'Return to the end of the common linac. In this example the first 300 bunches have passed. The kickers rise to a steady field during a 50 μs gap. Only then does the second train start, with 10 μs between bunches.',
 '镜头回到共用直线段末端。示例中前 300 个束团已经通过，两台踢磁铁在 50 微秒的空档内升到稳定场强。随后第二串电子才抵达，相邻束团间隔 10 微秒。','300 μs + 50 μs + 400 μs'],
 kick:['Lift the second train','把第二串电子抬高',
 'A horizontal field across two kickers gives the second train a total upward kick of 2.2 mrad. Because the beam now misses the centres of three quadrupoles, they steer it into the upper channel. Watch the height rise to 20 mm.',
 '两台踢磁铁的水平磁场合计给出 2.2 毫弧度的向上偏转。电子偏离了下游三块四极铁的中心，受到额外偏转，进入高出 20 毫米的上方通道。','2.2 mrad → 20 mm'],
 lambert:['Turn in the upper channel','在上方通道水平转弯',
 'The thin divider keeps the two channels close. A vertical magnetic field in the upper channel now turns the electrons horizontally by 6.5°. The grey reference shows where a FLASH1 bunch would continue straight.',
 '薄隔板将两个通道紧挨着分开。上方通道内的竖直磁场让电子在水平面内转过 6.5°。灰线标出第一串电子原本直行的路线。','Lambertson · 6.5°'],
 reverseBend:['Close the horizontal dispersion','让不同能量的电子重新对齐',
 'A short reverse bend reduces the angle before the final pair brings it to 12°. The quadrupoles and bends are arranged so nearby momenta leave together. The angle plot follows the reference orbit. Only the first and total angles are specified here.',
 '反向弯铁先把偏角减小，末尾两块弯铁再把总偏角增到 12°。四极铁与弯铁配合，让不同动量的电子在出口重新对齐。图中跟踪参考轨道，首块和总偏角取自资料，中间角度为示例。','FLASH2 · 12°'],
 closeArc:['Level the extracted beam','让引出的电子束回到水平',
 'Two vertical bends raise the line a little farther and cancel the remaining slope. It now runs about 36 mm above the linac. The extraction arc is designed to leave the bunch length almost unchanged. A separate compressor follows.',
 '两块竖直偏转磁铁让束流再升高一点，并把竖直斜率调回零。引出线此时比直线段高约 36 毫米。引出弧的设计使束长基本不变，后面另有压缩器。','Δy ≈ 36 mm']
};
export function branchReading(id,s,l){
 if(id==='gap')return [[l('RF time','射频窗口时刻'),s.time.toFixed(1)+' μs'],[l('Kicker field','踢磁场强'),(s.field*100).toFixed(0)+'%'],[l('In the gap','空档内束团数'),'0']];
 return [[l('Beam height','束流高度'),s.y.toFixed(1)+' mm'],[l('Horizontal angle','水平偏角'),s.angle.toFixed(2)+'°'],[l('Destination','目的地'),s.i?'FLASH2':'FLASH1']];
}
export function branchPlot(id,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 if(id==='gap'){
  const a=chart([300,310,320,330,340,350],[0,25,50,75,100],'μs',l('Field / %','场强 / %'));
  return {title:l('Wait for the flat top','等待磁场平顶'),description:l('The field rises with no bunch in either channel. A bunch arriving on the slope would see the wrong kick.','磁场上升时两条通道内都没有束团。若此时送束，电子得到的偏转就会偏小。'),note:l('Example rise within the 50 μs gap','50 微秒空档内的示例上升曲线'),svg:a.svg+a.curve(x=>100*gates(x).field,teal)+a.cursor(s.time,100*s.field,orange)};
 }
 const angle=id==='lambert'||id==='reverseBend',full=s.i>=3,max=full?42:18;
 const a=chart(full?[0,7,14,21,28,35,42]:[0,3,6,9,12,15,18],angle?[0,3,6,9,12]:full?[0,10,20,30,40]:[0,5,10,15,20],l('Route / m','沿程 / m'),angle?l('Turn / °','水平偏角 / °'):l('Height / mm','竖直高度 / mm'));
 const get=x=>{const v=arc.dir(x);return angle?Math.atan2(v[2],v[0])/rad:arc.at(x)[1]*1000;};
 const stroke=s.i===0?teal:blue;
 let svg=a.svg+a.curve(get,s.i===0?'#9db1c1':blue)+line([[a.X(0),a.Y(0)],[a.X(Math.min(18,max)),a.Y(0)]],s.i===0?teal:'#a2b7c8',3);
 svg+=a.cursor(s.s,angle?s.angle:s.y,stroke);
 return {title:angle?l('One turn in four bends','四块弯铁给出一个总偏角'):l('Two paths in elevation','侧视两条轨道'),description:angle?l('The drop marks the reverse bend. The slope of the curve changes only inside a bending magnet.','向下的一段来自反向弯铁。横向偏角只在弯铁内变化。'):l('The first route stays at zero. The second reaches the septum 20 mm higher and emerges from the arc at 36 mm.','第一条路线高度始终为零。第二条在隔板入口高出 20 毫米，在引出弧出口高出 36 毫米。'),note:l('Fitted orbit · distance from the common linac exit','拟合参考轨道 · 从共用直线段出口起算'),svg};
}
