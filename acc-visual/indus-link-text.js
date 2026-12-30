import {passes} from './indus-link.js';
import {T0,pairDelay,peak,offset,envelope,step,devices} from './indus-route.js';
import {smallRing} from './indus-small.js';
import {clamp,rad} from './indus-time.js';
export const linkText={
 pair450:['Two packets leave S4','两束电子先后离开 S4',
 'When the blue packet reaches the exit, its teal companion is still inside the booster. The same kicker and septum send them down TL-2 about 31.6 ns apart.',
 '蓝色束团到达引出口时，青色束团还在增强器中。它们先后经过同一台快踢磁铁和同一块隔板，相隔约 31.6 ns 进入 TL-2。','450 MeV · TL-2'],
 common450:['A pulse in the pipe wall','束团在管壁上留下电流信号',
 'As the bunch passes, charge in the conducting wall moves with it. A resistive gap in the pickup converts the wall current into a voltage pulse. Two peaks give the spacing without intercepting either packet.',
 '束团经过时，导电管壁上的感应电荷随之移动。壁流探头在间隙处把电流转成电压脉冲。两个峰的时间差给出束团间隔，测量时无需拦截电子。','WCP · 31.6 ns'],
 route450:['Turn towards Indus-1','偏转进入 Indus-1 支路',
 'With the second TL-2 bend powered, both packets turn towards the smaller ring. The violet trace marks the unused straight exit. Downstream, one final quadrupole pair matches the incoming beam.',
 'TL-2 的第二块弯铁通电，两束电子都转向小环。紫色虚线标出本轮闲置的直通出口。支路上的最后一对四极铁负责入环匹配。','BM2 · ON'],
 recycle:['The rings keep their own beams','小环存束，增强器准备下一轮',
 'The two packets stay in Indus-1 while the injector prepares a fresh cycle for the large ring. Follow the route back to the common exit at S4. The electrons in the small ring continue to circulate.',
 '两个束团留在 Indus-1 中循环。镜头沿来路回到增强器的共用出口 S4，此时注入器开始为大环准备新一轮电子。','Indus-1 · 450 MeV'],
 pair550:['Retune the shared magnets','重新匹配共用磁铁',
 'A higher momentum makes a beam harder to turn. Increasing the integrated field of B1 brings the new pair down the same centreline. The first two quadrupoles set the beam size at the bend.',
 '动量更高的电子更难偏转。增大 B1 的积分磁场，就能让这一对电子束仍沿相同的中心线通过。前两块四极铁调节弯铁入口的束斑。','550 MeV · TL-2'],
 route550:['Continue straight into TL-3','直行进入 TL-3',
 'This time the branch magnet supplies no transverse kick. Both bunches pass the entrance to Indus-1 and enter TL-3. The two rings receive separate booster cycles.',
 '这一次，通往小环的分支磁铁不给束流横向偏转。两个束团一起经过小环入口，直行进入 TL-3。两个储存环分时接收增强器的束流。','BM2 · OFF'],
 wall:['Across the shielding wall','穿过屏蔽墙',
 'There is no room for a quadrupole in the wall. The optical cell leaves 5.5 m between two lenses. Follow the transverse envelope expanding or contracting as the electrons drift freely across the gap.',
 '屏蔽墙内无法安放四极铁。光学单元为两块透镜留出 5.5 m 的漂移段。电子自由穿过通道时，束团的两个横向尺寸仍在变化。','5.5 m'],
 achromat:['Two bends cancel dispersion','两块弯铁抵消色散',
 'Two 8.5° bends turn the beam the same way. In between, a focusing, defocusing and focusing triplet redirects the momentum-dependent offsets. At the exit the separated colours meet on the same axis.',
 '两块 8.5° 弯铁把束流转向同一侧。中间的聚焦、散焦、聚焦三联四极铁改变不同动量电子的相对角度。到出口时，因动量差分开的两条轨迹重新合到同一轴线上。','2 × 8.5°'],
 fodo:['Three repeating optical cells','三个重复的聚焦单元',
 'A quadrupole squeezes one plane while opening the other. Reverse its polarity in the next lens and both envelopes stay bounded over three 10.1 m cells. The graph propagates an example beam through thin lenses.',
 '四极铁压窄一个方向，同时放宽另一个方向。下一块透镜反转极性，两个方向的束流包络在三个长 10.1 m 的单元中保持有界。图中用薄透镜传输一个示例束团。','3 × 10.1 m'],
 triplet:['Prepare the final bend','最后一次转弯前的匹配',
 'The repeating cells end here. Three independently powered quadrupoles set the beam size and slope at B3. Watch the horizontal and vertical widths reach their minima at different positions.',
 '重复单元在这里结束。三块独立供电的四极铁调节 B3 入口的束流尺寸和包络斜率。水平和垂直方向的束腰出现在不同位置。','Q7 · Q8 · Q9'],
 b3:['Turn another 14.5°','再偏转 14.5°',
 'B3 lines up the last approach. Higher momentum means less bending in the same field. The separated guide traces show the sign of the new dispersion before the two septa.',
 'B3 把束流转向最后的入射方向。相同磁场下，动量越大的电子偏转越小。两条放大的参考轨迹显示入射隔板前重新产生的色散。','B3 · 14.5°'],
 finalMatch:['End the transfer on axis','让不同动量的电子对准入射轴',
 'The last three quadrupoles and the septa work together. Trace the two momentum guides to the end of the 90 m route. Their offsets and angular separation both fall to zero in this matched example.',
 '最后三块四极铁与两块隔板共同完成匹配。沿两条动量参考线看到约 90 m 输运线的终点。在这个匹配示例里，位置差和角度差都降到零。','Q10 · Q11 · Q12'],
 bump:['Make room in LS-1','在第一长直节腾出注入空间',
 'In a later injection cycle a beam already circulates. Four pulsed magnets move its orbit outwards close to the blade and close the bump within LS-1. Follow the moving blue path against the grey design orbit.',
 '观察已有储存束时的一轮注入。四台脉冲磁铁把原有闭轨向外推近隔板，再在 LS-1 内把凸轨闭合。灰色是设计轨道，蓝线显示正在隆起的储存束轨道。','K1–K4'],
 thick:['Most of the bend in one magnet','厚隔板完成大部分偏转',
 'The incoming bunch approaches from outside the ring. The thick septum bends it by about 19°. A separate low-field channel lets the stored electrons continue along their displaced orbit.',
 '新束从储存环的外侧入射。厚隔板让它偏转约 19°。旁边的低场通道让储存电子继续沿已经外移的轨道前进。','19°'],
 thin:['Bring the trajectories parallel','薄隔板把新束转到平行方向',
 'The final, thinner septum takes over close to the stored beam. This example uses the 2° version in the magnet list. Follow the orange packet as its direction aligns with the design orbit.',
 '两束已经非常接近，薄隔板接手最后的修正。这里选用磁铁清单中的 2° 规格。跟随橙色新束，看它转到与设计轨道平行的方向。','2°'],
 blade:['A blade between two orbits','隔板两侧的两条轨道',
 'The design study places the blade 22 mm from the reference orbit and the local bump near 17 mm. With the incoming centre drawn at 26 mm, there is a 9 mm difference between centroids. The view is frozen at the exit.',
 '设计研究给出隔板距参考轨道 22 mm，凸轨约 17 mm。示例把新束中心画在 26 mm 处，两个束团中心相距 9 mm。画面停在隔板出口，便于比较。','17 · 22 · 26 mm'],
 companion:['The companion arrives','同一对中的第二束到达',
 'The first packet travels about 9.48 m while its partner reaches the septum. The field changes little during these 31.6 ns. One booster interval spans sixteen RF intervals in the storage ring.',
 '第一束向前走约 9.48 m，第二束才抵达隔板。相隔约 31.6 ns，踢磁铁的场强几乎没有改变。增强器的一个射频周期对应储存环的十六个周期。','Δt ≈ 31.6 ns'],
 fall:['Watch the four kicks fade','踢磁铁退场',
 'Injection occurs near the crest of a 3 μs half-sine pulse. After about 2.6 turns the local bump has vanished. The two new packets keep circulating with a small transverse oscillation.',
 '注入安排在宽约 3 μs 的半正弦脉冲峰值附近。经过约 2.6 圈，局部凸轨消失。新注入的两个束团继续循环，并带有小幅横向振荡。','1.5 μs'],
 returns:['Look once per turn','每圈在同一点观察一次',
 'At LS-1 the stored beam now follows the reference orbit. Sample the orange centroid on each return. The fractional part of the example tune, 0.2, advances its oscillation by 72° from one observation to the next.',
 '此时储存束已经回到参考轨道。每次回到 LS-1 都记录橙色新束的位置。示例水平工作点的小数部分是 0.2，因此每圈采样的振荡相位前进 72°。','Qₓ = 9.2'],
 damping:['The oscillation shrinks','横向振荡逐渐衰减',
 'Over many turns synchrotron radiation and longitudinal RF replenishment damp the transverse motion. The samples skip many complete oscillations. Watch the excursions fit inside a shrinking envelope.',
 '经历许多圈后，同步辐射与纵向射频补能共同使横向振荡衰减。这里跳过大量完整的振荡周期，观察新束在逐渐收缩的包络中靠近原有束流。','LS-1 · e⁻'],
 buckets:['Fill buckets 1 and 17','第 1 桶与第 17 桶',
 'An RF bucket is a stable timing interval. Freeze the ring and count sixteen steps backwards from the leading packet. That is where its companion sits. The same timing rule applies to the next pair.',
 '射频桶对应一段可以稳定俘获电子的时间范围。定格全环，从第一束向后数十六个间隔，正好是它的同伴所在的位置。下一对也遵循这个时序。','1 → 17'],
 train:['Build a train without overlap','不重叠地填满一串',
 'Choose the continuous filling option. Pairs 1–17 through 16–32 fill the first block. Start the next at 33–49. Nine blocks cover 288 positions, leaving three empty.',
 '选择连续无重叠填充。第一组从第 1、17 桶排到第 16、32 桶。下一组从第 33、49 桶开始。九组共覆盖 288 个位置，余下三个空桶。','288 / 291'],
 accumulate:['Accumulate before ramping','先积累，再升能',
 'Follow two fresh bunches into occupied buckets 1 and 17. Blue dots mark individual buckets. The view then skips ahead in pairs. Adding charge increases the current to 200 mA before the energy rises.',
 '先跟着两个新束团，看它们依次进入已有电子的第 1、17 桶。蓝点一一对应已填桶。随后按对跳进，点逐渐变大表示积累电荷增加。流强升到 200 mA 时能量仍为 550 MeV。','550 MeV · 200 mA']
};
export function linkReading(id,s,l){
 const {i,u,v,energy,turns,amp,current,slots,n}=s,ns=t=>(1e9*t).toFixed(2)+' ns',m=x=>x.toFixed(2)+' m',mm=x=>(1000*x).toFixed(2)+' mm';
 const E=[l('Electron energy','电子能量'),energy+' MeV'],S=[l('From S4','距 S4 出口'),m(u)],delta=[l('Bunch spacing','束团间隔'),ns(pairDelay)];
 const pair=[l('From the crest','距脉冲峰值'),ns(turns*T0)],power=[l('Kick / peak','相对踢角'),(amp*100).toFixed(2)+'%'];
 if(i===3)return [[l('Stored in','已储存在'),'Indus-1'],E,[l('Orbit length','轨道周长'),m(smallRing.C)]];
 if(i===0||i===4)return [S,[l('Second packet','第二束位置'),m(v)],delta];
 if(i===1)return [S,[l('To pickup','距探头'),m(14.05-u)],delta];
 if(i===2||i===5)return [[l('Destination','目标环'),i===2?'Indus-1':'Indus-2'],[l('Branch magnet','分支磁铁'),i===2?l('On','通电'):l('Off','断电')],E];
 if(i===6||i===9)return [S,[l('Drift length','漂移段'),i===6?'5.5 m':'—'],E].map((r,j)=>i===9&&j===1?[l('Quadrupoles passed','已通过四极铁'),[73.9,76,78.4].filter(x=>u>=x).length+' / 3']:r);
 if(i===8)return [S,[l('Horizontal rms','水平 rms'),envelope(clamp(u,42,72.3)).toFixed(2)+' mm'],[l('Vertical rms','垂直 rms'),envelope(clamp(u,42,72.3),-1).toFixed(2)+' mm']];
 if(i===7||i===10||i===11)return [S,['Dₓ',s.dispersion.toFixed(3)+' m'],E];
 if(i===12)return [[l('Peak displacement','中心偏移'),mm(peak*amp)],power,E];
 if(i===13||i===14){const d=devices[i===13?4:5];return [[l('Deflection so far','已偏转'),(Math.abs(d.turn/rad)*clamp((u-d.s)/d.L+.5)).toFixed(2)+'°'],S,power];}
 if(i===15)return [[l('Stored beam','储存束'),'17 mm'],[l('Blade','隔板'),'22 mm'],[l('New beam','新束'),'26 mm']];
 if(i===16)return [[l('Second to LS-1','第二束距 LS-1'),m(90-v)],pair,power];
 if(i===17)return [pair,[l('Turns','圈数'),turns.toFixed(2)],power];
 if(i===18||i===19)return [[l('Turn','圈数'),String(turns)],[l('Centroid','束心位置'),mm(offset(turns))],[l('Envelope','包络'),mm(s.amplitude)]];
 if(i===20)return [[l('RF spacing','射频间隔'),ns(T0/291)],delta,[l('Separation','空间距离'),m(step*16)]];
 if(i===21)return [[l('Filled buckets','已填入'),slots.length+' / 291'],[l('Pairs','束团对数'),s.count+' / 144'],[l('Empty','空桶'),String(291-slots.length)]];
 return [[l('Stored current','储存流强'),current.toFixed(1)+' mA'],[l('Pairs stored','已填入的束团对'),(144+s.added)+' / '+144*passes],E];
}
