import {stations as st,bump} from './diamond-rings.js';
export const ringText={
 fodo:['Alternate the focusing plane','交替聚焦的 22 个单元',
 'The blue quadrupole turns horizontal motion inward. After a drift the green one does the same vertically. The two effects can confine both planes over a full cell. Eight bending slots are left open for long straights.',
 '蓝色四极铁让水平方向的电子向轴线靠拢。经过一段漂移，绿色四极铁在竖直方向聚焦。一组聚焦与散焦透镜合起来，可以在两个方向约束束流。省去八个弯铁位置后，环上留出了长直段。','22 FODO · 36 B'],
 petra:['Five pushes in one cavity','一个铜腔，连续五次加速',
 'The arrows show the force on an electron. Adjacent cells point in opposite directions at any instant. The bunch takes half an RF period to reach the next gap, just long enough for the field to reverse and push it forward again.',
 '箭头指示电子所受的力。同一时刻，相邻单元的场向相反。束团飞到下一间隙用去半个射频周期，场向恰好翻转，电子便又受到向前的推力。','PETRA · 500 MHz'],
 ramp:['A stronger field on the same orbit','沿原轨道升能',
 'Follow a single bunch. At each pass the copper cavity replenishes radiation losses and adds momentum. Raising the field in all 36 dipoles keeps the bending radius fixed. A few displayed laps stand for about 189,000 real turns.',
 '跟随一个束团。每次通过铜腔，束团都能补回辐射损失并继续增加动量。36 块弯铁同步升场，使弯转半径保持不变。画面用几圈表示实际约 18.9 万圈。','100 MeV → 3 GeV'],
 extract:['One kick on the last turn','末圈快踢',
 'Watch the field fill the ferrite gap before the bunch enters. The fast pulse changes the direction slightly. The offset keeps growing in the drift, so the bunch reaches the outer channel of the first septum.',
 '束团到达前，铁氧体间隙中的磁场先升起。快脉冲让电子的方向略微偏转。进入漂移段后，束流偏离原轨道的距离逐渐增加，正好从预切割磁铁隔片外侧进入。','BEK · 150 ns'],
 septum:['Clear two septa','先后通过两道隔片',
 'The short pre-septum opens a little more clearance. The longer main septum then supplies most of the deflection into the transfer line. The gold divider shields the circulating channel on the other side.',
 '短预切割磁铁先拉开一点间距，较长的主切割磁铁再提供主要偏转，把电子送入输运线。金色隔片另一侧的循环通道受到屏蔽。','BEPS → BES'],
 transfer:['Cross the gap between rings','从增强器到储存环',
 'Three dipoles change the direction. Six pairs of quadrupoles match the beam to the storage ring. The grey branch follows the straight path to the commissioning dump when the first dipole is off.',
 '三块弯铁改变束流方向，六组双联四极铁让束流尺寸和发散角匹配储存环。第一块弯铁关闭时，电子沿灰色直行支路进入调试用的束流收集器。','BTS · 68 m'],
 bump:['Move the stored beam inward','把已存束推向隔片',
 'All four kickers pulse together. K1 steers the stored beam toward the septum and K2 makes it parallel. K3 and K4 then return it to the original orbit. The offset stays inside the 8.3 m injection straight.',
 '四块冲击磁铁同步触发。K1 把已存束推向隔片，K2 将方向调回平行。K3 和 K4 再把束流送回原轨道，凸轨只出现在长 8.3 m 的注入直段里。','S01 · K1–K4'],
 inject:['Enter the same time slot','同一时刻，隔片两侧',
 'At peak bump the incoming blue bunch passes through the field side of the storage-ring septum. It leaves parallel to the green stored bunch at the same RF time, with a horizontal separation of 7.5 mm in this example.',
 '凸轨达到峰值时，蓝色新束经过注入切割磁铁的有场区。在出口处，它与绿色已存束方向平行，到达时间对应同一射频桶。在这个例子中，两束在水平方向仍相隔 7.5 mm。','SIS · 150 mrad'],
 damp:['Watch the same point each turn','每圈回到同一个观察点',
 'As the kickers switch off, the green reference returns to the centre. The injected beam oscillates around it. Radiation damping reduces the amplitude over thousands of turns. The later oscillations are shown in slow phase.',
 '冲击磁铁退场后，绿色已存束回到轴线。新束围绕它振荡，辐射阻尼让振幅经过数千圈后逐渐缩小。后段把振荡相位单独放慢，便于观察。','S01 · Δx ×8'],
 buckets:['A gap in a train of 900','900 个束团间的空隙',
 'In the standard fill, 900 consecutive RF buckets carry charge. The 36 empty ones pass the observation point in about 72 ns. The blue mark stays at S01. Gold dots bound the gap. The gold ring tracks bucket 892.',
 '标准填充模式下，900 个连续射频桶装有电子。剩余 36 个空桶依次经过观察点，留出约 72 ns 的空隙。蓝点固定在 S01，金色圆点标出空桶区两端，金环跟随第 892 桶。','900 / 936'],
 topUp:['Refill just one bunch','只补入一个欠填束团',
 'Watch for the gold ring and the incoming blue bunch at S01. Only bucket 892 receives the extra charge. The other 899 bunches and the empty gap remain unchanged.',
 '观察金环和蓝色新束如何同时到达 S01。只有电荷偏少的第 892 桶获得补充，其余 899 个束团和空桶间隙都保持原样。','+0.24 nC'],
 dba:['Two bends in a standard cell','普通单元中的两块弯铁',
 'The blue and red traces represent slightly different momenta. The first bend separates them. Quadrupoles shape the separation through the arc and the second bend brings them close again near the next straight.',
 '蓝色与红色轨迹代表动量略有差异的电子。第一块弯铁将它们分开，四极铁调节分离的幅度，第二块弯铁使它们在下一直段附近重新靠拢。','C01 · DBA'],
 ddba:['Make room for another source','四弯改造腾出一个光源位置',
 'Cell 2 turns through the same 15° using four gradient bends. Two short arcs now enclose a low-dispersion straight. A 3.4 m clear span between quadrupoles makes room for an additional in-vacuum undulator.',
 '第 2 单元改用四块梯度弯铁，总偏角仍为 15°。两段短弧之间出现低色散直段。相邻四极铁之间留出 3.4 m 净空，足以安装一台额外的真空内波荡器。','C02 · DDBA'],
 vmxm:['Light from the extra straight','新增直段中的 VMXm 光源',
 'Look between the magnet rows of the J02 undulator. Alternating poles bend the electron back and forth every 21 mm. Forward pulses from successive periods reinforce selected wavelengths for the VMXm beamline.',
 '观察 J02 波荡器磁列之间的电子。交替磁极让电子每隔 21 mm 完成一次横向摆动。连续周期发出的前向辐射在特定波长上叠加增强，为 VMXm 光束线提供光源。','J02 · IVU21'],
 normal:['A copper cell before the magnets','插入件上游的铜腔',
 'A normal-conducting cavity sits upstream of the insertion device in S16. A matching cavity occupies S18. The three radial loads absorb unwanted higher-order modes. Only the accelerating gap returns energy to the bunch.',
 'S16 插入件上游装有一台常温铜腔，S18 也有一台。沿径向伸出的三个负载吸收高阶模。电子通过轴线上加速间隙时才会得到能量补偿。','S16 + S18 · NC'],
 srf:['Two cold cells in S17','S17 中的两台超导腔',
 'Each cryostat in S17 encloses one superconducting cell. The two gaps are driven so that the circulating bunch samples the accelerating phase in each. Compare their two energy steps with the smaller contribution in S16.',
 'S17 的两座低温容器各包裹一台单单元超导腔。两腔分别定相，让循环束团通过每个间隙时都遇到加速相位。比较这两级能量跃升与 S16 铜腔的较小贡献。','2 × CESR-B'],
 energy:['Balance the radiation loss','一圈内的能量收支',
 'Start just before I21. Every gold bend radiates a little energy. Four RF gaps restore the total before the bunch returns to S21. This reference calculation excludes radiation from insertion devices.',
 '从 I21 光源上游出发。每经过一处金色弯铁，电子都会损失少量能量。四个射频间隙补足全圈损失，束团回到 S21。这个参考计算只计入弯铁辐射。','ΔE = 0']
};
const n=(x,d=2)=>x.toFixed(d);
export function ringReading(id,s,l){
 const pos=l('Position','位置'),q=st.target;
 switch(id){
 case 'fodo':return [['βₓ',n(s.tw.x)+' m'],['βᵧ',n(s.tw.y)+' m'],[l('Quadrupoles','四极铁'),'22 + 22']];
 case 'petra':return [[l('Effective gaps','已过间隙'),n(s.count,1)+' / 5'],[l('One cell','单元长度'),'≈ 30 cm'],[l('Transit time','渡越时间'),'≈ 1 ns']];
 case 'ramp':return [[l('Kinetic energy','动能'),n(s.e/1000,3)+' GeV'],[l('Dipole field','弯铁磁场'),n(s.b,3)+' T'],[l('Turns','圈数'),String(s.turns)]];
 case 'extract':return [[l('Kicker field','快踢磁场'),n(s.field*100,0)+'%'],[l('From BEK centre','相对快踢中心'),n(s.u-st.kick)+' m'],[l('Flat top','平顶时长'),'380 ns']];
 case 'septum':return [[l('Deflection','累计偏转'),n(s.bend,1)+' mrad'],['BEPS','0.36 m'],['BES','1.20 m']];
 case 'transfer':return [[l('Line position','输运线里程'),n(s.m)+' m'],[l('Dipoles passed','已通过弯铁'),s.bends+' / 3'],[l('Doublets passed','已通过双联组'),st.btsQ.filter((v,i)=>i%2&&s.m>v+.188).length+' / 6']];
 case 'bump':return [[l('Pulse time','脉冲时间'),n(s.us)+' µs'],[l('Inward offset','向环内偏移'),n(s.strength*bump(0))+' mm'],[l('Kick magnitude','单块踢角'),n(s.strength*9.6)+' mrad']];
 case 'inject':return [[l('To septum exit','距隔片出口'),n(-s.u)+' m'],[l('Entry side','入射侧'),l('Inside','环内')],[l('Exit separation','出口束心间距'),'7.5 mm']];
 case 'damp':return [[l('Stored centre','已存束位置'),n(s.old)+' mm'],[l('Incoming centre','新束位置'),n(s.x)+' mm'],[l('Amplitude','振幅'),n(s.amp)+' mm']];
 case 'buckets':return [[l('Bucket at S01','经过 S01 的桶'),String(1+Math.floor(s.tick)%936)],['Δt',n(1/.49968,3)+' ns'],[l('Gap duration','空隙时长'),n(s.gap,1)+' ns']];
 case 'topUp':return [[l('Bucket 892','第 892 桶'),n(s.charge[q],3)+' nC'],[l('Added charge','补入电荷'),n(.24*s.loaded,3)+' nC'],[l('Ring current','环流强'),n(s.current,3)+' mA']];
 case 'dba':case 'ddba':return [[pos,n(s.pos)+' m'],[l('Turn so far','累计偏角'),n(s.angle)+'°'],[l('Dispersion','色散'),n(s.d*1000,1)+' mm']];
 case 'vmxm':return [[l('Period number','所在周期'),n(s.periods,1)+' / 95.5'],['K',n(s.k,2)],[l('First harmonic','基频光子能量'),n(s.photon)+' keV']];
 case 'normal':case 'srf':return [[l('Gap voltage now','此刻间隙电压'),n(s.field.voltage,0)+' kV'],[l('Peak voltage','腔压峰值'),n(st.rf[s.cell].voltage,0)+' kV'],[l('Energy restored','本段累计补能'),n(s.credit,1)+' keV']];
 case 'energy':return [[l('Radiated','辐射损失'),n(s.loss,1)+' keV'],[l('Restored by RF','射频补回'),n(s.gain,1)+' keV'],[l('Net change','净变化'),n(Math.abs(s.net)<1e-7?0:s.net,1)+' keV']];
 default:return null;
 }
}
