import {XFM,windowCounts} from './aus-maia.js';
export const maiaText={
 sample:['Through the detector','穿过探测器的光束',
  'A 1 µm spot illuminates a polished ore section. The incident beam passes through a small hole in the upstream detector. The surrounding silicon looks back at the sample.',
  '约 1 微米的光斑照亮抛光矿样。入射光先穿过上游探测器的中心小孔，再到达样品。小孔周围的硅探测面朝向样品。','18.5 keV · 1 µm'],
 vacancy:['Leave a K-shell vacancy','留下 K 层空位',
  'An iron atom absorbs an X-ray photon. The photon has more than enough energy to remove a K electron. The blue photoelectron leaves with the energy left over after overcoming the binding energy.',
  '铁原子吸收一个 X 射线光子。光子能量超过 K 层结合能，蓝色光电子逸出，留下空位。扣除结合能后，剩余能量主要转化为光电子的动能。','Fe · 7.112 keV'],
 fluorescence:['A characteristic photon','发出特征荧光',
  'An L electron fills the vacancy. In the radiative branch shown here, the energy difference leaves as an Fe Kα photon. A copper atom would give a different line. Some vacancies relax without emitting light.',
  '一个 L 层电子填入空位。在这里演示的辐射跃迁中，能级差以铁 Kα 光子的形式释放。铜有不同的特征能量。部分空位也会通过无辐射过程弛豫。','Fe Kα · 6.40 keV'],
 maia:['Collect light upstream','向上游收集荧光',
  'Fluorescence leaves the sample in many directions. Look through the cutaway at the photons returning to Maia. A 20 × 20 grid with the central 4 × 4 area removed leaves 384 active silicon elements.',
  '荧光向多方向发射。剖开外壳，观察其中一部分怎样向上游返回并击中硅片。20 × 20 阵列扣除中央 4 × 4 的让位区，剩下 384 路独立读出。','Maia · 20² − 4²'],
 event:['Tag a photon event','记录一个光子事件',
  'Follow eight arrivals at one sample position. A flash identifies the channel n. Pulse energy E selects a bin. The duration T above threshold can flag overlapping pulses. Mint pads retain accepted hits.',
  '跟随同一样品位置的八次到达。闪光标出通道 n，能量 E 决定谱道。超阈时间 T 可帮助识别堆积。有过有效计数的单元留有浅绿色标记。','n · E · T'],
 spectrum:['Separate iron and copper','从能谱分辨铁和铜',
  'Accumulate accepted events at one position. Two Kα peaks rise above a continuum. Each line spreads over several bins because the detector has finite energy resolution. Smaller Kβ peaks appear nearby.',
  '在同一点累积有效事件，铁、铜的 Kα 峰从连续本底中显现。探测器能量分辨率有限，谱线分散到多个谱道。两条较弱的 Kβ 峰也会在附近出现。','Fe · 6.40 keV / Cu · 8.05 keV'],
 raster:['Scan in alternating rows','逐行往返扫描',
  'The beam stays fixed while the stage moves. The encoder assigns each spectrum to a sample position. Each return row runs in reverse. Dots on the sample mark completed measurements.',
  '光束固定，样品台往返移动。位置编码器给每条谱指定样品坐标。每一条回扫行按相反方向写入，样品上的色块标出已测位置。','28 × 18 · 1 µm'],
 correct:['Correct for incident flux','扣除本底并归一化',
  'Return to one measured pixel. Subtract counts in a nearby background window of equal width. Divide the net counts by the integrated incident monitor reading I₀. It already includes the dwell time.',
  '回到先前测量的像素。用邻近等宽能窗估计并扣除本底，再除以该像素的入射监视器积分读数 I₀。积分已经包含驻留时间。','(N − B) × 10⁶ / I₀'],
 map:['Compare the elemental maps','对照铁、铜元素图',
  'Compare the iron-rich grain with the narrow copper-rich vein. The overlay reveals where they coincide. Follow the white cursor across row 10. The two traces show relative signals with counting uncertainties. Concentrations would require calibration.',
  '先看富铁矿粒，再看细窄的富铜带，叠加后观察它们在哪些位置共存。跟随白色游标横穿第 10 行，比较两种元素的相对信号和计数误差。换算成浓度还需要标定。','Fe + Cu · XFM']
};
export function maiaReading(stage,s,l){
 const {f,pixel,counts}=s;
 const coord='('+(pixel.x+1)+', '+(pixel.y+1)+')';
 const last=pixel.events[s.processed-1];
 if(stage==='sample')return [[l('Photon energy','入射能量'),'18.5 keV'],[l('Entrance bore','入射孔径'),'Ø 0.5 mm'],[l('Spot width','光斑宽度'),'1 µm']];
 if(stage==='vacancy')return [[l('Photoelectron','光电子'),f<.46?'—':'11.39 keV'],[l('K binding energy','K 层结合能'),'7.112 keV'],[l('Incident photon','入射光子'),'18.50 keV']];
 if(stage==='fluorescence')return [[l('Fe Kα photon','铁 Kα 光子'),f<.42?'—':'6.40 keV'],[l('Transition','能级跃迁'),'L → K'],[l('Cu Kα reference','铜 Kα 参考值'),'8.05 keV']];
 if(stage==='maia')return [[l('Silicon elements','硅探测单元'),'384'],[l('Active pad','单元尺寸'),'1 × 1 mm'],[l('To sensor','样品至硅面'),'10 mm']];
 if(stage==='event')return [[l('Latest energy','最近能量'),last?last.E.toFixed(2)+' keV':'—'],[l('Last channel','最近通道'),last?last.n+' / 384':'—'],[l('Last decision','上次判别'),!last?l('In flight','飞行中'):last.accepted?l('Accept','接收'):l('Reject','拒绝')]];
 if(stage==='spectrum')return [[l('Accepted counts','有效计数'),String(counts)],[l('Sample pixel','样品像素'),coord],[l('Bin width','谱道宽度'),'50 eV']];
 if(stage==='raster')return [[l('Pixels acquired','已测像素'),s.visited+' / '+XFM.nx*XFM.ny],[l('Sample pixel','样品像素'),coord],[l('Scan direction','扫描方向'),pixel.y%2?'← −x':'→ +x']];
 if(stage==='correct'){
  const k=f<.5?'Fe':'Cu',w=windowCounts(s.hist,k);
  return [[l('Net signal','归一化信号')+' · '+k,pixel[k].toFixed(1)],[l('Peak − background','峰窗 − 本底'),w.raw+' − '+w.bg],['I₀',pixel.i0.toLocaleString('en-US')]];
 }
 if(s.profile){
  const q=s.profile.selected,show=v=>v.value.toFixed(1)+' ± '+v.sigma.toFixed(1);
  return [[l('Sample pixel','样品像素'),'('+(q.x+1)+', 10)'],['Fe Kα',show(q.Fe)],['Cu Kα',show(q.Cu)]];
 }
 return [[l('Layer','图层'),f<.31?'Fe':f<.63?'Cu':'Fe + Cu'],[l('Field','扫描范围'),'28 × 18 µm'],[l('Pixels','像素数'),'504']];
}
