import {geometry as G,formFactor,signal} from './flash-injector.js';
export const injectorText={
 burst:['Fill two parts of one pulse','在一个射频脉冲中安排两串束团',
  'Two ultraviolet lasers can set different bunch patterns on the same cathode. Here 300 flashes arrive 1 μs apart. After a 50 μs switching gap, 40 more arrive 10 μs apart. The 10 Hz pattern ends with a replay of one FLASH1 pulse entering the gun.',
  '两台紫外激光器可以在同一块阴极上设定不同节奏。示例中前 300 发间隔 1 微秒，留出 50 微秒切换时间，后 40 发间隔 10 微秒。组合每秒重复 10 次。最后回看其中一束 F1 紫外光进入电子枪。','NEPAL · 10 Hz'],
 cathode:['Release charge from Cs₂Te','从碲化铯表面释放电子',
  'Follow the violet pulse to the film. A 257 nm photon can free an electron from the caesium telluride film. The RF field pulls the emitted electrons away. A 250 pC bunch contains about 1.56 billion electrons.',
  '跟随其中一发脉冲。257 纳米光子能使碲化铯薄膜中的电子逸出，射频电场把电子拉离阴极。示例中一个 250 皮库的束团约含 15.6 亿个电子。','Cs₂Te · 257 nm'],
 gun:['Catch the diverging bunch','让发散的束团重新收束',
  'The first cell of the copper gun is shortened. Together the two cells give the electrons a momentum of 5.6 MeV/c, or about 5.1 MeV of kinetic energy. Green and orange arrows show the alternating electron force. Mutual repulsion broadens the bunch. A solenoid around the gun redirects the outer trajectories inward.',
  '铜制电子枪的第一个腔室较短，后接一个完整腔室，两腔将电子加速到 5.6 MeV/c 的动量，对应动能约 5.1 MeV。绿、橙箭头分别表示电子受力向前、向后。电子之间互相排斥，束团横向变宽。枪外的螺线管让外侧电子转向束轴。','1.6 cells · 1.3 GHz'],
 tesla:['Follow a standing wave','跟着电子穿过九个腔室',
  'Look inside a superconducting niobium cavity. Neighbouring cells exert opposite forces at a given instant. In half a radio period the bunch moves one cell and the field reverses. The next cell can then accelerate it again.',
  '剖开超导铌腔，同一时刻相邻腔室的力方向相反。接近光速的电子用半个射频周期前进一个腔室，电场也恰好反向。于是电子又受到向前的力。','ACC1 · 8 × 9'],
 chirp:['Put extra energy at the tail','让束尾比束头多得能量',
  'The bunch reaches ACC1 before the crest of the RF cycle. Later electrons see a larger voltage. The tilted cloud shows energy along the bunch, with the orange tail higher. This correlation prepares the first compression.',
  '电子在射频波峰前到达 ACC1，后到电子看到的加速电压更大。画面用高度表示相对能量，橙色束尾高于青色束头。能量与到达时刻的关联为第一次压缩做准备。','ACC1 · ΔE / Δt'],
 harmonic:['Cancel the RF curvature','抵消射频曲率',
  'A second cryomodule holds four cavities at three times the main frequency. Their decelerating voltage has the opposite curvature. The bunch gives back some energy while the energy slope becomes nearly straight.',
  '紧接着的低温模块有四个三次谐波腔。它们在减速相位工作，电压曲率与基频相反。束团交回一部分能量，原本弯曲的能量分布变得接近直线。','ACC39 · 3.9 GHz'],
 inCouple:['Make room for the heater mirror','让电子绕过激光注入镜',
  'The green laser must enter along the electron axis. Four small bends take the electrons around the in-vacuum mirror and return them to the axis. FLASH puts the heater undulator in the straight section after this bypass.',
  '绿色激光需要沿束轴入射。四块小弯铁先让电子绕过真空室里的反射镜，再把它们送回原轴。FLASH 将加热器波荡器装在这组小弯铁之后的直线段内。','M1 · 532 nm'],
 heater:['Add a controlled energy spread','给束团加入可控的能散',
  'In eleven magnetic periods the electrons wiggle across the green light field. Their energies rise or fall with optical phase. The next compressor mixes these fine ripples, limiting the growth of unwanted density noise.',
  '电子在 11 个磁周期内横向摆动，与绿光的电场相互作用。所处光场相位不同，电子分别得能或失能。下游压缩器混合这些细小起伏，抑制非预期密度噪声的增长。','11 × 43 mm · 532 nm'],
 bc1:['Take the first shortcut','用路程差压缩束团',
  'The late, higher-energy tail bends less and takes a shorter route. It catches the head as the four dipoles bring the beam back to the axis. Here the effective duration falls from 10 ps to 2 ps. The green laser leaves at the first bend.',
  '高能的束尾偏转更小，走的路更短。四块弯铁让整束电子回到原轴，束尾也追近束头。示例中的等效时长从 10 皮秒缩到 2 皮秒，绿光则在第一块弯铁后与电子分开。','BC1 · 143 MeV'],
 modules:['Add energy in ACC2 and ACC3','用 ACC2 和 ACC3 继续升能',
  'Two refurbished European XFEL prototype modules replaced the older pair in 2022. Sixteen cavities now take the example bunch to 560 MeV. The RF phase also adjusts the slope needed for a second compression.',
  '2022 年更换的两个模块来自翻新的欧洲 XFEL 原型机。16 个腔使示例束团升至 560 MeV。射频相位也会改变能量斜率，为第二级压缩做准备。','ACC2 + ACC3 · 16 × 9'],
 eosd:['Read time through colour','从探测光的颜色读出时间',
  'A chirped laser passes through a crystal next to the beam. Each colour arrives at a different time. The passing bunch changes the crystal’s birefringence, and a polariser converts the change into a spectrum. The camera slows this single shot.',
  '带啁啾的探测光穿过束轴旁的晶体，各种颜色在不同时刻到达。电子束的电场改变晶体的双折射，检偏器将变化转换成光谱。这里慢放同一发脉冲中的不同时间切片。','EOSD · t ↔ λ'],
 bc2:['Compress inside a movable chicane','在可移动的四弯铁中再压缩',
  'Rails under the inner dipoles let operators set the path difference before sending a train. Each sloping arm carries normal and skew quadrupoles. At this fixed setting a further sixfold compression brings the peak current to 750 A.',
  '中间两块弯铁装在导轨上，送束前即可设好路程差。两侧斜臂上都有正四极和斜四极磁铁。当前设置固定，示例束团再压缩 6 倍，峰值电流升到 750 安。','BC2 · 560 MeV'],
 main:['Set the shared beam energy','设定两条线共用的电子能量',
  'Four more cryomodules bring the total to 56 main cavities. The linac can reach 1.35 GeV. This example uses a reduced energy gain in the last four modules so both trains leave at 700 MeV.',
  '再经过四个低温模块，全线共用到 56 个基频腔。直线加速器可达到 1.35 GeV。这里降低最后四个模块的能量增益，使两串束团都以 700 MeV 离开。','ACC4–7 · 700 MeV'],
 crisp:['Sample one bunch for CRISP','为 CRISP 单独取出一个束团',
  'A diagnostic kick sends one test bunch to an off-axis foil. Its transition radiation enters a grating spectrometer. Shorter bunches radiate coherently to higher frequencies. A following bunch passes straight on to the switchyard.',
  '诊断踢磁铁单独取出一发测试束，让它打到离轴薄膜上。产生的渡越辐射进入光栅光谱仪。束团越短，保持相干的频率越高。随后另一束电子沿原轴直行，进入分束区。','CRISP · 0.7–60 THz']
};
export function injectorReading(id,s,l){
 const energy=[l('Electron energy','电子能量'),s.energy.toFixed(1)+' MeV'],t=[l('Effective duration','等效时长'),s.width.toFixed(3)+' ps'];
 const I=[l('Peak current','峰值电流'),s.current.toFixed(1)+' A'],x=[l('Axis position','轴向位置'),s.x.toFixed(2)+' m'];
 switch(id){
  case 'burst':return [[l('RF window','射频窗口'),s.window.toFixed(0)+' μs'],[l('Pulses','累计脉冲'),s.pulses+' / 340'],[l('Gate','时间窗'),s.replay?l('Replay · F1','回看 F1'):s.window<300?'FLASH1':s.window<350?l('Gap','切换'):s.window<750?'FLASH2':l('Off','关闭')]];
  case 'cathode':return [[l('Emitted charge','发射电荷量'),s.charge.toFixed(1)+' pC'],[l('Electrons','电子数'),(s.charge/160.2176634).toFixed(3)+' × 10⁹'],[l('Photon energy','光子能量'),'4.82 eV']];
  case 'gun':return [[l('Total energy','总能量'),s.energy.toFixed(2)+' MeV'],[l('Gun frequency','电子枪频率'),'1.3 GHz'],x];
  case 'tesla':return [energy,[l('Half RF period','半个射频周期'),'384.6 ps'],[l('Cell length','腔室长度'),'115.3 mm']];
  case 'chirp':return [energy,[l('Phase offset','相位偏移'),(G.cavities[0].phase*180/Math.PI).toFixed(1)+'°'],x];
  case 'harmonic':return [energy,[l('Harmonic','谐波次数'),'3'],[l('Deceleration','减速量'),(-G.modules[1].A*s.flat).toFixed(2)+' MeV']];
  case 'inCouple':return [[l('Orbit offset','轨道偏移'),Math.abs(s.point[2]*1000).toFixed(1)+' mm'],energy,[l('Mirror turn','光路偏转'),'90°']];
  case 'heater':return [[l('Added rms spread','附加均方根能散'),s.spread.toFixed(2)+' keV'],[l('Magnetic period','磁周期'),'43 mm'],[l('Laser','激光波长'),'532 nm']];
  case 'bc1':case 'bc2':return [I,t,[l('Net compression','总压缩倍数'),s.C.toFixed(2)+' ×']];
  case 'modules':case 'main':return [energy,x,I];
  case 'eosd':return [[l('Encoded time','编码时间'),s.delay.toFixed(2)+' ps'],[l('Response','归一化响应'),signal(s.delay).toFixed(3)],t];
  case 'crisp':return [[l('Frequency','频率'),s.frequency.toFixed(2)+' THz'],['|F|²',formFactor(s.frequency,s.width).toExponential(2)],t];
 }
}
