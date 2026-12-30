import {RIXS,mirrorX,detectorShift,lossAt,observedWidth,collectFrame} from './diamond-rixs.js';
export const rixsText={
 crystal:['The Cu–O plane','进入铜氧平面',
  'The focused beam reaches a copper oxide crystal. Zoom in on one copper site and its four oxygen neighbours. The incident energy is set near the Cu L₃ edge so the scattering is sensitive to the copper sites.',
  '聚焦的软 X 射线到达铜氧化物晶体。放大一处铜原子和周围四个氧原子。将光子能量调到 Cu L₃ 吸收边附近，就能选择性地观察铜位点附近的激发。','Cu L₃ · 930 eV'],
 resonance:['Create a core hole','产生芯空穴',
  'One photon is absorbed. It promotes a Cu 2p₃⁄₂ electron into an available 3d state. A 3d electron then fills the core hole and one photon leaves. The rings represent energy levels and the timing is stretched.',
  '铜吸收一个光子，2p₃⁄₂ 电子跃迁到空的 3d 态，在内层留下空穴。随后一个 3d 电子填补空穴，发射一个光子。圆环表示能级，过程已放慢。','2p₃⁄₂ → 3d'],
 elastic:['Return to the initial state','回到初始状态',
  'In an elastic event the crystal returns to its initial state. The outgoing photon changes direction and carries the full 930 eV away. This line fixes the zero of the energy-loss scale.',
  '弹性散射后，晶体回到初态。出射光子改变了方向，仍带走完整的 930 eV。这个峰给出能量损失的零点。','ΔE = 0'],
 phonon:['Leave a vibration behind','在晶格中留下振动',
  'In a different event the crystal retains one quantum of a Cu–O stretching vibration. The outgoing photon carries 929.943 eV. The exaggerated oxygen motion shows what the missing 57 meV excites.',
  '换一个入射光子。这次出射光子带走 929.943 eV，晶体获得一个铜氧键伸缩振动量子。氧原子的振幅已放大，显示 57 meV 能量留在了哪里。','ΔE = 57 meV'],
 arm:['Swing around the sample','光谱仪绕样品转动',
  'Swing the 13 m arm around a fixed sample. Above the sample, the gold incident and teal scattered wavevectors start at the same point. The purple arrow gives the elastic momentum transfer divided by ℏ.',
  '光谱仪的 13 米长臂绕固定的样品转动。样品上方，金色入射波矢与青色散射波矢共用起点。紫色箭头是两者之差，对应弹性散射中样品获得的动量除以 ℏ。','2θ · 75° → 130°'],
 collect:['Gather a horizontal fan','收集水平散射光',
  'Two parabolic M5a mirrors redirect a horizontal fan into two nearly parallel strips. Both strips can contain both photon energies. The pair is shown to expose the geometry. Routine operation often uses one mirror.',
  '两块抛物面 M5a 收光镜把水平发散的光送入两条近似平行的光带。每条光带都可以包含两种能量。这里展示双镜布局，实际运行常使用单镜。','M5a · 2°'],
 analyser:['Focus the scattered light','聚焦散射光',
  'Follow the two strips onto SVLS2. This spherical grating has grooves whose spacing varies along its length. Its curvature and changing line density bring rays of one energy to a common height on the detector.',
  '跟随两条光带到达球面光栅 SVLS2。沿光栅长度方向，刻线间隔逐渐变化。球面曲率与变化的刻线密度共同作用，把同能量的光聚焦到探测器上的同一高度。','SVLS2 · 2699.6 mm⁻¹'],
 dispersion:['Separate two energies','让两种能量分开',
  'Lower photon energy means a slightly longer wavelength. SVLS2 sends the 929.943 eV photons out at a slightly larger angle than the elastic photons. Over 10.8 m this small angular difference produces a measurable shift.',
  '出射能量越低，光子波长越长。SVLS2 让 929.943 eV 光子的出射角略大于弹性光子。再传播 10.8 m，这个角差就转化为可测的位置差。','Δβ ≈ 2.33 µrad'],
 camera:['Read the detector plane','看清探测面上的落点',
  'At a 20° grazing angle, the spot separation projects across about 5.5 physical pixels. The view then unfolds the enlarged sensor about the elastic row. This last rotation is for display only.',
  '两束光以约 20° 的掠角入射，落点沿探测面相隔约 5.5 个实际像素。最后绕弹性行展开并放大探测面，方便读图。这一步仅为示意。','CCD · 13.5 µm'],
 events:['Accumulate photon hits','逐次累积光子命中',
  'An exposure combines many independent scattering events. A short flash marks the latest hit. The two energy bands emerge in both collection strips as more photons arrive. Replay follows the same synthetic sequence.',
  '一次曝光累积许多独立的散射事件。最新命中处会短暂闪亮，随着光子不断到达，两条收光带中都逐渐显出两个能量峰。重播会复现相同的合成事件。','N = 32 768'],
 calibrate:['Set the elastic zero','用弹性峰标定零点',
  'The elastic reference defines display row 40 as zero loss. A separate dispersion calibration gives 2 meV per display row in this example. The phonon centre lies 28.5 rows above the elastic line.',
  '用弹性参考峰把显示行 40 定为能量损失零点。示例另取色散标定斜率为每显示行 2 meV，因此声子峰中心位于弹性峰上方 28.5 行。','ΔE = a(y − y₀)'],
 spectrum:['Sum across each row','逐行求和得到能谱',
  'At each height subtract the dark image and sum columns 5 through 58 across both strips. Each row contributes one point to the spectrum. The elastic peak and the vibration now appear 57 meV apart.',
  '在每一行扣除暗底，再对第 5 到 58 列求和，覆盖两条收光带。每行给能谱贡献一个点。弹性峰和振动峰的中心相隔 57 meV。','Σₓ (I − D)'],
 resolution:['Can we resolve both peaks?','两个峰还能分开吗',
  'Compare 35, 60 and 100 meV instrument widths at 930 eV. The centres and number of accepted photons stay fixed. The same two excitations overlap more as the response broadens. Real modes also differ in flux.',
  '比较 930 eV 下 35、60 和 100 meV 三种仪器展宽。固定峰心和接收的光子数，仪器响应越宽，两个峰重叠得越多。真实运行中各挡的通量也不同。','FWHM · 35 / 60 / 100 meV']
};
const {r1,r2,rows,total}=RIXS;
export function rixsReading(id,s,l){
 const {f,width,angle,cursor,count,phase,energy,loss}=s;
 const incoming=[l('Incident energy','入射能量'),'930.000 eV'];
 if(id==='crystal')return [incoming,[l('Absorption edge','吸收边'),'Cu L₃'],[l('Nearest oxygen sites','最近邻氧位点'),'4']];
 if(id==='resonance'||id==='elastic'||id==='phonon')return [incoming,
  [l('Photon out','出射光子'),phase==='emitted'?energy.toFixed(3)+' eV':phase==='incident'?l('Approaching','入射中'):l('Core hole','芯空穴')],
  [l('Energy retained','留在样品中的能量'),phase==='core'?'930 eV':(phase==='emitted'?loss:0)+' meV']];
 if(id==='arm')return [['2θ',angle.toFixed(1)+'°'],[l('Wave number','波数'),s.momentum.ki.toFixed(3)+' Å⁻¹'],['|q|',s.momentum.q.toFixed(3)+' Å⁻¹']];
 if(id==='collect')return [[l('From sample','距样品'),(1000*cursor).toFixed(1)+' mm'],[l('Mirror offset','镜面横向位置'),'±'+(1000*mirrorX(cursor)).toFixed(2)+' mm'],[l('Mirror length','镜长'),'190 mm']];
 if(id==='analyser')return [[l('Grating','光栅'),'SVLS2'],[l('Radius','曲率半径'),'94.36 m'],[l('Grazing angle','掠入射角'),'2.4°']];
 if(id==='dispersion'||id==='camera')return [[l('Arm after SVLS2','光栅后臂长'),'10.8 m'],[l('Shift at γ = 20°','γ = 20° 时位移'),(1e6*detectorShift(57)).toFixed(1)+' µm'],[l('Physical pixel','硬件像素'),'13.5 µm']];
 if(id==='events')return [[l('Hits','命中数'),String(count)],[l('Exposure','曝光进度'),(100*count/total).toFixed(1)+'%'],[l('Instrument FWHM','仪器半高全宽'),'35 meV']];
 if(id==='calibrate')return [['y₀','40'],['y',s.row.toFixed(1)],['ΔE',lossAt(s.row).toFixed(1)+' meV']];
 if(id==='spectrum')return [[l('Display row','显示行'),s.row+' / '+(rows-1)],['ΔE',lossAt(s.row)+' meV'],[l('Net counts','净计数'),String(collectFrame().spectrum[s.row])]];
 return [[l('FWHM','半高全宽'),width+' meV'],[l('Response σ','仪器响应 σ'),observedWidth(width,false).toFixed(1)+' meV'],[l('Accepted events','接收事件数'),String(total)]];
}
