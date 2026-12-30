import {analysis,transfer,envelope,energyOffset} from './hls-transfer.js';
export const transferText={
 choosePath:['One pulse, one exit','一发脉冲只走一条路',
  'The switch magnet SM selects the path at the linac exit. The first 800 MeV pulse goes to the spectrometer. The straight exit and the line to the storage ring stay empty.',
  '直线末端的开关磁铁 SM 决定电子往哪走。先让一发 800 兆电子伏的束流进入能谱分析支线，直通终端和通往储存环的支线都没有束流。','SM'],
 analyse:['Momentum separates the trajectories','分析弯铁按动量分束',
  'In a given magnetic field, higher momentum means a larger bending radius. Two analysing magnets bend the reference path by 4° each. Electrons with slightly different momenta reach different positions on the foil.',
  '在同一磁场中，动量越大，偏转半径越大。两块分析弯铁各让参考轨道转过 4°。动量稍有差别的电子，到达下游薄靶时就有横向位置差。','2 × 4°'],
 otr:['A flash on the foil','薄靶上的过渡辐射光斑',
  'As electrons cross the surface of a foil, they emit optical transition radiation (OTR). The camera records the spot. Its horizontal width includes both the incoming beam size and the contribution from momentum spread.',
  '电子穿过薄靶表面时会发出光学过渡辐射（OTR），相机拍下光斑。光斑的水平宽度同时受入射束尺寸和动量分散影响，要区分两者才能估算能散。','OTR'],
 route:['A fresh pulse for the ring','下一发转向储存环',
  'The spectrometer shot is over. SM changes its field and sends a new pulse towards BM1. The linac has already delivered the full injection energy of 800 MeV, so no booster ring is needed.',
  '上一发的能谱测量已经结束。SM 改变磁场，把新的一发电子送向注入线的第一块弯铁 BM1。直线已将电子加速到 800 兆电子伏，可以直接注入储存环，无需增强器。','800 MeV'],
 disperse:['Momentum becomes position','色散把动量差变成位置差',
  'After BM1 the horizontal separation grows. At a given position, an electron with relative momentum error δ is displaced by Dδ from an otherwise identical reference trajectory. D is the local dispersion in metres.',
  '经过 BM1 后，电子在水平方向逐渐分开。入射位置和角度相同时，相对动量偏差为 δ 的电子与参考轨道相差 Dδ。这里的 D 是该处的色散函数，单位为米。','x = Dδ'],
 threeBPM:['Three monitors isolate the energy error','三只探头分辨能量偏差',
  'BPM1 and BPM2 predict the position at BPM3 for a reference-momentum pulse. Subtract this prediction from the third reading and divide by the dispersion. At 800 MeV the relative momentum and energy errors are almost equal.',
  '用 BPM1 和 BPM2 的读数推算参考动量下束团到达 BPM3 的位置。第三只探头的读数减去预测值，再除以色散就得到相对动量偏差。在 800 兆电子伏附近，它与相对能量偏差很接近。','BPM1–3'],
 achromat:['Bring the trajectories back together','消色散让轨迹重新汇合',
  'The quadrupoles and BM2 bring the dispersion and its slope back to zero. The three momentum groups leave on the same reference path to first order. Each electron keeps its original energy.',
  '四极磁铁和 BM2 共同使色散及其斜率回到零。三组动量不同的电子在一阶近似下重新沿同一条参考轨道前进，原来的能量差仍然存在。','D = D′ = 0'],
 match:['Match both transverse planes','匹配两个方向的束流包络',
  'A quadrupole focuses in one plane while defocusing in the other. Several in sequence adjust both beam widths and their rates of change to match the receiving optics. The narrowest spot alone would not guarantee a match.',
  '一块四极磁铁在一个方向聚焦、在另一个方向散焦。多块依次作用，同时调整两个方向的束宽和束宽变化率，使它们适应下游光学条件。只把光斑压到最小并不能保证匹配。','σₓ · σᵧ'],
 rise:['Climb to the ring level','从地下输运线抬升到环面',
  'The first vertical bend pitches the trajectory up by 22.5°. The second turns it down by the same angle. The beam leaves horizontally at a higher level. The model uses the approximate floor difference to set the rise.',
  '第一块垂直弯铁把束流向上偏转 22.5°，第二块再反向偏转相同角度。出口束流重新水平前进，高度已经改变。模型按两处地坪的大致高差估算抬升量。','±22.5°'],
 approach:['Approach the injection septum','沿注入直节外侧接近隔板',
  'The transfer tunnel runs at about 51° to the linac, while the injection straight lies at 45°. The incoming pulse is still outside the ring. Ahead, the septum will turn it by about 6° to run parallel to the stored beam.',
  '输运线坑道与直线轴约成 51°，注入直节与直线轴成 45°。此刻新束仍在环外。前方的隔板磁铁将使它再偏转约 6°，使其方向与环中储存束平行。','51° → 45°']
};
const signed=(v,n)=>Math.abs(v)<.5*10**(-n)?(0).toFixed(n):(v>0?'+':'−')+Math.abs(v).toFixed(n);
export function transferReading(id,s,l=(en,zh)=>en){
 if(!s||!Object.hasOwn(transferText,id))return null;
 const at=[l('Path from SM','自 SM 起路程'),s.s.toFixed(2)+' m'];
 const nominal=[l('Nominal energy','标称能量'),'800 MeV'];
 const remaining=[l('To foil','距薄靶'),(analysis.C-s.s).toFixed(2)+' m'];
 switch(id){
  case 'choosePath':case 'route':return [[l('Pulse','脉冲'),s.point?(id==='route'?l('To ring','送往环'):l('To foil','送往薄靶')):l('Waiting','待发')],at,nominal];
  case 'analyse':return [at,[l('Model deflection','模型总偏角'),Math.abs(s.turn).toFixed(1)+'°'],remaining];
  case 'otr':return [remaining,[l('Sample points','示意采样点'),String(s.count)],[l('Screen','靶面状态'),s.point?l('Waiting','等待入射'):l('Exposed','已曝光')]];
  case 'disperse':case 'achromat':return [at,[l('Model D','示意色散 D'),s.D.toFixed(2)+' m'],[l('±0.18% span','两侧间距'),(2*.0018*s.D*1000).toFixed(2)+' mm']];
  case 'threeBPM':{
   const [x1,x2,x3]=s.bpm;
   return [['BPM1 / BPM2',signed(x1,2)+' / '+signed(x2,2)+' mm'],['BPM3',signed(x3,3)+' mm'],[l('Inferred δ','反推 δ'),signed(100*energyOffset(x1,x2,x3),3)+'%']];
  }
  case 'match':{
   const [x,y]=envelope(s.s);
   return [at,[l('Model σₓ','示意 σₓ'),x.toFixed(2)+' mm'],[l('Model σᵧ','示意 σᵧ'),y.toFixed(2)+' mm']];
  }
  case 'rise':return [at,[l('Pitch','仰角'),s.slope.toFixed(1)+'°'],[l('Model rise','模型抬升量'),s.height.toFixed(2)+' m']];
  case 'approach':return [[l('To septum','距隔板'),(transfer.C-s.s).toFixed(2)+' m'],[l('Model heading','模型方向角'),s.turn.toFixed(1)+'°'],nominal];
 }
}
