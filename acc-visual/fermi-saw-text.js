import {SAW,pumpGap,delayTrace,fftSpectra} from './fermi-saw.js';
export const sawText={
 cross:['Cross the pumps on SrTiO₃','让两束泵浦光相交',
 'Two 39.9 nm pulses arrive together on the (001) face of a strontium titanate crystal. Each approaches at 13.8° to the centre line. Their 300 μm spots overlap, ready to write a pattern of light.',
 '两束波长 39.9 纳米的泵浦脉冲从中心线两侧各偏 13.8° 入射，同时到达钛酸锶晶体的 (001) 面。直径约 300 微米的光斑在这里重合。','TIMER · SrTiO₃'],
 fringes:['Write a grating with light','用光写下条纹',
 'The two coherent waves reinforce or cancel each other across the surface. Bright stripes repeat every 83.6 nm along a crystal axis. This enlarged patch spans twelve periods out of the thousands under the spot.',
 '两束相干光在晶体表面叠加，有的地方增强，有的地方相消。沿晶轴每隔 83.6 纳米就出现一条亮纹。实际光斑内有几千个周期，这里放大了其中的 12 个。','Λ = λ / (2 sin θ)'],
 heat:['Heat the surface in stripes','条纹变成热光栅',
 'Bright regions absorb more energy and expand farther. Look along the exposed edge. Only a thin surface layer heats strongly. At 8 nm depth the deposited energy per unit volume is about 37% of its surface value.',
 '亮纹处吸收更多能量，受热膨胀也更明显。沿切开的边缘观察，强烈加热集中在表面薄层。深入晶体 8 纳米后，单位体积的能量沉积降到表面的约 37%。','1/e · 8 nm'],
 launch:['Launch waves in both directions','两列声波反向传播',
 'Sudden expansion launches two surface acoustic waves with the same wavelength as the stripes. The coloured guides follow opposite crests. Add the two displacements at each point to obtain the acoustic part of the surface motion.',
 '快速热胀激发两列方向相反的表面声波，波长等于条纹间距。两条彩色引导线标出各自的波峰。把每个位置上的两份位移相加，就得到声波引起的表面起伏。','+q / −q · [100]'],
 standing:['Watch the nodes stay still','波节为何不动',
 'Two equal waves travelling in opposite directions form a standing wave. A crest becomes a trough half a period later, while the nodes remain fixed. The slowly cooling thermal pattern also contributes to the total surface height.',
 '两列等幅反向行波叠成驻波。半个周期后，声波的波峰变成波谷，波节处始终不动。晶体表面实际的总位移还包含随冷却逐渐减弱的热胀分量。','51.7 GHz · 19.34 ps'],
 probe:['Send in a delayed probe','让探测脉冲晚一点到达',
 'A 13.3 nm probe arrives about 77 ps after the pumps in this example. The pulse lasts only about 70 fs, much less than an acoustic cycle, so each shot samples a nearly frozen ripple.',
 '这次探测光的波长为 13.3 纳米，示例中比泵浦光晚约 77 皮秒到达。脉冲仅持续约 70 飞秒，远短于声波周期。每一发测到的表面起伏都近似静止。','13.3 nm · 70 fs'],
 diffract:['Pick out the reflected order','分辨反射衍射级',
 'The rippled surface acts like a reflective grating. Grey shows the specular direction. The selected first order leaves on the other side in plan view. A 10° tilt separates the returning beam vertically from the incoming probe.',
 '起伏的晶面相当于反射光栅。灰色标出镜面反射方向，选取的一级衍射光在俯视图中偏向另一侧。样品额外倾斜 10°，让返回的光与入射光在高度上分开。','sin θ₁ − sin θᵢ = λ / Λ'],
 fold:['Route the signal below the sample','让信号从样品下方通过',
 'A multilayer mirror picks up the selected order and reflects about 69% of the light incident on it. Follow the green pulse underneath the crystal to the CCD. The probe never has to pass through the thick crystal.',
 '多层膜反射镜截取选中的衍射级，反射约 69% 到达镜面的光。跟随绿色脉冲从晶体下方到达 CCD。即使样品很厚，也能用这种反射光路读取表面起伏。','R ≈ 69%'],
 integrate:['Collect 500 shots at one delay','同一个延迟，积累 500 发',
 'The CCD collects a faint spot. At 50 pulses per second, 500 shots take about ten seconds at one delay. The synthetic image fills in as the exposure grows. Only the relative signal matters here.',
 'CCD 上逐渐出现一个微弱的光斑。重复频率为 50 赫兹时，在同一延迟积累 500 发约需 10 秒。画面采用合成事例，比较的是相对信号强弱。','500 × 20 ms'],
 scan:['Assemble a delay scan','逐点拼出延迟曲线',
 'Each delay uses a new set of shots. Step the delay from 0 to 600 ps and plot the mean signal. For a shallow ripple the diffracted intensity is proportional to the square of the surface modulation.',
 '每个延迟点都来自新一组脉冲。将延迟从 0 皮秒逐步增加到 600 皮秒，依次画出平均信号。表面起伏很小时，衍射强度正比于表面调制幅度的平方。','I ∝ u₀²'],
 early:['See the acoustic frequency','热光栅让基频显现',
 'Early in the scan the thermal grating is still strong. An acoustic crest reinforces it and a trough weakens it. This difference survives squaring and makes one strong signal maximum per 19.34 ps acoustic cycle.',
 '延迟较短时，热光栅仍然很强。声波的波峰加强热胀起伏，波谷则抵消一部分。平方后仍能看出这种差别，每个 19.34 皮秒的声波周期都有一个突出的信号峰。','f · 51.7 GHz'],
 late:['Why two peaks per cycle?','一个周期为何出现两个峰？',
 'After the thermal background fades, equal crests and troughs scatter equally strongly. One acoustic cycle now gives two peaks in intensity. A 472 ps amplitude lifetime becomes a 236 ps intensity lifetime.',
 '热光栅逐渐消退后，等幅的波峰和波谷产生同样强的衍射信号。一个声波周期内能看到两个强度峰。位移振幅的衰减时间是 472 皮秒，平方后强度包络的衰减时间为 236 皮秒。','2f · 103.4 GHz'],
 fourier:['Compare the two spectra','比较两段信号的频谱',
 'Estimate the background by smoothing the counts, subtract it and transform the early and late parts of the same trace. The main peak shifts from 51.7 to 103.4 GHz because intensity depends on displacement squared. The crystal has kept the same sound speed.',
 '平滑计数得到背景估计，扣除背景，分别对同一条曲线的早段和晚段作傅里叶变换。主峰由 51.7 移到 103.4 吉赫兹，来自探测强度对位移的平方关系。晶体中的声速保持不变。','FFT · f / 2f']
};
const percent=x=>(100*x).toFixed(1)+'%',ps=t=>t.toFixed(1)+' ps',pm=u=>u.toFixed(2)+' pm';
export function sawReading(id,s,l){
 const {pitch,period,beta}=SAW,d=[l('Delay','延迟'),ps(s.time)],{total,wave,thermal,intensity}=s.values;
 const level=[l('Relative signal','相对信号'),(id==='scan'?delayTrace[s.scan]:intensity).toFixed(4)];
 const angle=(beta*180/Math.PI).toFixed(2)+'°';
 switch(id){
 case 'cross':return [[l('Included angle','两束夹角'),'27.6°'],[l('Pump pair','两束合计'),'0.6 μJ'],[l('To surface','距晶面'),(1000*pumpGap*(1-s.pumpTravel)).toFixed(1)+' mm']];
 case 'fringes':return [['Λ',pitch.toFixed(2)+' nm'],[l('Contrast','示例对比度'),percent(s.contrast)],[l('Window','局部宽度'),(12*pitch/1000).toFixed(3)+' μm']];
 case 'heat':return [[l('Absorption depth','吸收深度'),'8 nm'],['I(8 nm) / I(0)','36.8%'],[l('Thermal amplitude','热胀幅值'),pm(s.amplitude)]];
 case 'launch':return [d,['Λ',pitch.toFixed(1)+' nm'],[l('Wave speed','相速度'),'≈ 4.32 km/s']];
 case 'standing':return [d,['T',period.toFixed(2)+' ps'],[l('Acoustic term','声波分量'),pm(wave)]];
 case 'probe':return [d,[l('Probe energy','探测脉冲能量'),'1.2 μJ'],[l('Probe angle','入射角'),'−'+angle]];
 case 'diffract':return [['θᵢ','−'+angle],['θ₁','+'+angle],[l('Sample tilt','晶面倾角'),'10°']];
 case 'fold':return [[l('Mirror reflectivity','镜面反射率'),'69%'],[l('Path to CCD','至 CCD 的进度'),percent(s.towardCCD)],[l('Geometry','光路'),l('Reflection','反射式')]];
 case 'integrate':return [d,[l('Shots','已积累发数'),s.shots+' / 500'],[l('Exposure','曝光时间'),s.seconds.toFixed(2)+' s']];
 case 'scan':return [d,[l('Delay points','延迟点数'),(s.scan+1)+' / 601'],level];
 case 'early':return [d,[l('Thermal term','热胀分量'),pm(thermal)],[l('Acoustic term','声波分量'),pm(wave)]];
 case 'late':return [d,[l('Signed height','带符号幅度'),pm(total)],level];
 case 'fourier':return [[l('Early peak','早段主峰'),fftSpectra.first.peak.toFixed(1)+' GHz'],[l('Late peak','晚段主峰'),fftSpectra.last.peak.toFixed(1)+' GHz'],[l('Sound speed','声速'),'≈ 4.32 km/s']];
 }
}
