import {FL20 as cfg,photons} from './flash-fl20.js';
export const fl20Text={
 flAperture:['Trim the beam halo','用圆孔截去光束边缘',
 'An upstream aperture clips the outer rays. Red marks show where light strikes the plate. The green alignment screen has been withdrawn so the central cone can continue to the monitors.',
 '圆形光阑挡住外围光线。红点标出光落到挡板上的位置。对光用的绿色荧光屏已经撤出，中心部分的光可以继续进入诊断仪器。','Ø 8 mm'],
 gmd:['Measure each pulse','逐发测量脉冲能量',
 'A small fraction of the photons ionizes dilute gas. The electric field separates electrons and positive ions. At fixed photon energy, the collected charge tracks the energy of each SASE pulse.',
 '少量光子使稀薄气体电离。电场把电子和正离子拉向两侧。单个光子的能量固定时，收集到的电荷可反映每一发自放大自发辐射脉冲的总能量。','GMD · 100 kHz'],
 opis:['Time the photoelectrons','测量光电子飞行时间',
 'Inside the online photoionization spectrometer, a 44 eV photon can release a neon 2p electron. Four narrow arms collect different electrons. The flight time gives the kinetic energy left after ionization.',
 '在线光电离谱仪中，一个 44 eV 光子可以从氖原子中释放一个 2p 电子。四支细管分别接收不同的光电子，测出它们的飞行时间，据此反推电离后剩余的动能。','OPIS · Ne 2p'],
 flightTime:['Separate motion from colour','区分光斑漂移和波长变化',
 'A beam shift changes the distance to opposite detectors in opposite directions. Compare the single-arm estimate with the paired result. Averaging the two arrival times cancels the first-order displacement error.',
 '光斑横移时，一侧飞行距离缩短，另一侧延长。对比单臂与双臂反推的光子能量。先对相向两臂的飞行时间取平均，再反算能量，可以消除一阶位置误差。','hν = Eₖ + Eᵦ'],
 offsetPair:['Shift the optical axis','平移光轴，保持出射方向',
 'Two parallel mirrors steer the XUV beam away from the direct line of sight down the tunnel. The second reflection reverses the first angular change, leaving a lateral offset.',
 '两块平行的反射镜把极紫外光移出隧道内原有的直视路径。第二次反射抵消了第一次反射引起的转角，光束出射方向不变，位置发生横移。','M1 → M2'],
 gasCell:['Attenuate without retuning','不改变加速器设置，降低光强',
 'In the PETRA III tunnel, gas absorbs part of the light over 12 metres. Equal path lengths remove equal fractions of the remaining photons. Five pumping stages at each end keep the gas away from the vacuum transport.',
 '在 PETRA III 隧道里，光穿过 12 米长的气体衰减器。相同长度的气体吸收相同比例的剩余光子。两端各有五级差分抽气，限制气体进入相邻的真空输运段。','T = exp(−μL)'],
 userMonitor:['Select pulse trains','选择整串脉冲',
 'A second gas monitor checks the transmitted energy in the Kai Siegbahn hall. Both foil wheels have clear openings on axis. The shutter passes one train, blocks the next and reopens for the third.',
 '进入凯·西格班实验大厅后，第二组气体监测器读取衰减后的能量。两只滤片轮都把空孔对准光轴。快门放行第一串脉冲，挡住下一串，再为第三串打开。','10 Hz · 100 kHz'],
 divert26:['Turn towards FL26','转向 FL26 实验支线',
 'A plane mirror at 4° grazing incidence turns the beam by 8°. The straight FL24 path stays dark. The reflected photons go to the reaction microscope, bypassing the FL24 focusing optics.',
 '平面镜以 4° 掠入射角截取来光，使光束偏转 8°。此时 FL24 的直行方向没有光。反射光绕开 FL24 的聚焦镜组，直接前往 FL26 的反应显微镜。','FL24 → FL26']
};
const pct=t=>(100*t).toFixed(1)+'%',ns=t=>t.toFixed(2)+' ns',energy=e=>e.toFixed(1)+' μJ';
export function fl20Reading(id,s,l){
 switch(id){
  case 'flAperture':return [[l('Core transmitted','通过圆孔的比例'),pct(s.pass)],[l('Diameter','孔径'),'8.0 mm'],[l('Beam σ per axis','单轴均方根宽度'),'2.15 mm']];
  case 'gmd':return [[l('Pulse energy','脉冲能量'),energy(s.sampled)],[l('Pulse index','脉冲序号'),s.shotsSeen+' / 40'],[l('Photons','光子数'),(photons(s.sampled)*1e-12).toFixed(2)+' × 10¹²']];
  case 'opis':return [[l('Elapsed time','已飞行时间'),ns(s.ns)],[l('Distance travelled','已飞行距离'),(cfg.speed*s.ns*1e-6).toFixed(1)+' mm'],[l('Arm angle','测时臂角度'),'54.7°']];
  case 'flightTime':return [[l('Inferred wavelength','反推波长'),(1239.841984332/s.photon).toFixed(3)+' nm'],[l('One arm','单臂反推'),s.single.toFixed(2)+' eV'],[l('Opposed arms','双臂反推'),s.photon.toFixed(2)+' eV']];
  case 'offsetPair':return [[l('Beam offset','光轴横移'),(s.offset*1000).toFixed(1)+' mm'],[l('Mirror spacing','镜间光程'),'4.00 m'],[l('Grazing angle','掠入射角'),'1.0°']];
  case 'gasCell':return [[l('Transmission','透过率'),pct(s.T)],[l('Gas path','气室内光程'),s.length.toFixed(2)+' m'],[l('Remaining energy','剩余能量'),energy(s.transmitted)]];
  case 'userMonitor':return [[l('Energy past shutter','快门后能量'),energy(s.transmitted)],[l('Train','脉冲串序号'),s.frame.train+1+' / 3'],[l('Shutter','快门'),s.frame.pass?l('Open','打开'):l('Closed','关闭')]];
  case 'divert26':return [[l('Selected branch','选中支线'),'FL26'],[l('Grazing angle','掠入射角'),'4°'],[l('Deflection','偏转角'),'8°']];
 }
}
