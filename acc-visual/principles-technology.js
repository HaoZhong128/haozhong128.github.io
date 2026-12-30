import {drawDamping} from './principle-radiation-charts.js';
import {dampingState} from './principle-radiation-state.js';
import {periodFieldSum,undulatorInterferenceState} from './principle-undulator-interference.js';
import {drawUndulatorInterference} from './principle-undulator-chart.js';
import {undulatorMotion} from './principle-motion.js';
import {dampingEnsemble} from './principle-damping-ensemble.js';
import {drawBpm,drawVacuum,drawFeedback} from './principle-diagnostic-charts.js';
const TAU = Math.PI * 2;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const control = (key, label, min, max, step, value, unit) => ({ key, label, min, max, step, value, unit });
function normalize(controls, input) {
  const source = input && typeof input === 'object' ? input : {};
  return Object.fromEntries(controls.map(c => [c.key, clamp(typeof source[c.key] === 'number' && Number.isFinite(source[c.key]) ? source[c.key] : c.value, c.min, c.max)]));
}
const sample = (count, fn) => Array.from({ length: count }, (_, i) => fn(i, i / (count - 1)));
const tick = value => Math.abs(value) >= 10000 || (Math.abs(value) > 0 && Math.abs(value) < 0.001) ? value.toExponential(1) : Number(value.toFixed(Math.abs(value) < 10 ? 2 : 1)).toString();
const undulatorControls = [
  control('period', '磁周期 λᵤ', 20, 40, 1, 30, 'mm'),
  control('field', '峰值磁场 B₀', 0, 1.2, 0.02, 0.8, 'T'),
  control('energy', '电子总能量 E', 3, 8, 0.1, 6, 'GeV'),
  control('detuning', '观察光子能量相对偏离 Δ', -12.5, 12.5, .25, 0, '%'),
];
function computeUndulator(input) {
  const params = normalize(undulatorControls, input);
  const gamma = params.energy / 0.00051099895;
  const K = 0.934 * params.field * params.period / 10;
  const wavelengthNm = params.period * 1e6 / (2 * gamma ** 2) * (1 + K ** 2 / 2);
  const photonKeV = 1.239841984 / wavelengthNm;
  const amplitudeUm = K * params.period * 1000 / (TAU * gamma);
  const periods = 12;
  const trajectory = sample(361, (_, u) => ({ z: u * params.period * periods, x: amplitudeUm * Math.sin(u * periods * TAU) }));
  const spectrum = sample(241, (_, u) => {
    const energyKeV = photonKeV * (0.65 + 0.7 * u);
    return { energyKeV, intensity: K === 0 ? 0 : periodFieldSum(periods,(energyKeV/photonKeV-1)*100).intensity/periods**2 };
  });
  return { params, gamma, K, wavelengthNm, photonKeV, amplitudeUm, periods, trajectory, spectrum, metrics: [
    { label: '偏转参数 K', value: K.toFixed(3), unit: '' },
    { label: '轴上基频波长', value: wavelengthNm.toFixed(4), unit: 'nm' },
    { label: '基频光子能量', value: photonKeV.toFixed(3), unit: 'keV' },
    { label: '电子横向振幅', value: amplitudeUm.toFixed(3), unit: 'μm' },
  ] };
}
const dampingControls = [
  control('damping', '振幅阻尼率 α', 0, 1, 0.025, 0.25, 's⁻¹'),
  control('excitation', '量子扩散率 D', 0, 2, 0.05, 0.4, 'nm·rad/s'),
  control('initial', '初始发射度 ε₀', 0.5, 10, 0.25, 6, 'nm·rad'),
];
function isDampingEquilibrium({ damping, excitation, initial }) {
  if (damping === 0) return excitation === 0;
  // Compare the decimal input balance D = 2αε₀ exactly; quotient rounding
  // must neither invent relaxation nor hide a genuinely nonzero offset.
  const decimal = value => {
    const [mantissa, exponent = '0'] = String(value).split('e'), [whole, fraction = ''] = mantissa.split('.');
    return { coefficient: BigInt(whole + fraction), exponent: Number(exponent) - fraction.length };
  };
  const a = decimal(damping), d = decimal(excitation), e = decimal(initial), exponent = a.exponent + e.exponent;
  const common = Math.min(exponent, d.exponent);
  return 2n * a.coefficient * e.coefficient * 10n ** BigInt(exponent - common) === d.coefficient * 10n ** BigInt(d.exponent - common);
}
function computeDamping(input) {
  const params = normalize(dampingControls, input);
  // Values far below the displayed control resolution use the exact zero-rate limit.
  if (params.damping < 1e-12) params.damping = 0;
  const equilibrium = params.damping > 0 ? params.excitation / (2 * params.damping) : null;
  const stationary = isDampingEquilibrium(params);
  const history = sample(241, i => dampingState(params, i / 10));
  return { params, equilibrium, stationary, history, metrics: [
    { label: '平衡发射度', value: equilibrium === null ? (params.excitation === 0 ? '保持初值' : '无有限平衡') : equilibrium.toFixed(3), unit: equilibrium === null ? '' : 'nm·rad' },
    { label: '24 s 发射度', value: history.at(-1).emittance.toFixed(3), unit: 'nm·rad' },
    { label: '振幅阻尼时间', value: params.damping > 0 ? (1 / params.damping).toFixed(2) : '关闭', unit: params.damping > 0 ? 's' : '' },
  ] };
}
const bpmControls = [
  control('x', '水平位移 x', -4, 4, 0.1, 1.5, 'mm'),
  control('y', '垂直位移 y', -4, 4, 0.1, -0.8, 'mm'),
  control('noise', '电极幅度噪声上限', 0, 3, 0.1, 0.5, '%'),
];
function computeBpm(input) {
  const params = normalize(bpmControls, input), radius = 20;
  const clean = [1 + 2 * params.x / radius, 1 - 2 * params.x / radius, 1 + 2 * params.y / radius, 1 - 2 * params.y / radius];
  const signals = ['右 R', '左 L', '上 T', '下 B'].map((name, i) => ({ name, clean: clean[i], amplitude: clean[i] + params.noise / 100 * Math.sin(1.3 + i * 17.17) }));
  const measured = {
    x: radius / 2 * (signals[0].amplitude - signals[1].amplitude) / (signals[0].amplitude + signals[1].amplitude),
    y: radius / 2 * (signals[2].amplitude - signals[3].amplitude) / (signals[2].amplitude + signals[3].amplitude),
  };
  const waveform = sample(161, (_, u) => ({ time: 12 * u, signals: signals.map(s => s.amplitude * Math.exp(-0.5 * ((12 * u - 6) / 0.8) ** 2)) }));
  return { params, radius, signals, measured, waveform, metrics: [
    { label: '差和比标定 x', value: measured.x.toFixed(3), unit: 'mm' },
    { label: '差和比标定 y', value: measured.y.toFixed(3), unit: 'mm' },
    { label: '水平读数偏差', value: ((measured.x - params.x) * 1000).toFixed(1), unit: 'μm' },
    { label: '垂直读数偏差', value: ((measured.y - params.y) * 1000).toFixed(1), unit: 'μm' },
  ] };
}
const vacuumControls = [
  control('gasLoad', '总气载 Q', 0.1, 10, 0.1, 2, '×10⁻⁷ Pa·m³/s'),
  control('conductance', '整段分子流流导 C', 10, 1000, 10, 100, 'L/s'),
  control('pumpSpeed', '每端抽速 S', 10, 1000, 10, 300, 'L/s'),
];
function computeVacuum(input) {
  const params = normalize(vacuumControls, input), length = 10;
  const totalLoad = params.gasLoad * 1e-7, conductanceSI = params.conductance * 0.001, pumpSpeedSI = params.pumpSpeed * 0.001;
  const pumpPressure = totalLoad / (2 * pumpSpeedSI);
  const profile = sample(101, (_, u) => ({ z: length * u, pressure: pumpPressure + totalLoad / (2 * conductanceSI) * u * (1 - u), flow: totalLoad * (u - 0.5) }));
  const peakPressure = pumpPressure + totalLoad / (8 * conductanceSI);
  return { params, length, totalLoad, conductanceSI, pumpSpeedSI, pumpPressure, peakPressure, pumpFlow: totalLoad / 2, profile, metrics: [
    { label: '中央最高压力', value: peakPressure.toExponential(2), unit: 'Pa' },
    { label: '泵口压力', value: pumpPressure.toExponential(2), unit: 'Pa' },
    { label: '每端排出气载', value: (totalLoad / 2).toExponential(2), unit: 'Pa·m³/s' },
    { label: '稳态压力比 Pmax / Ppump', value: (peakPressure / pumpPressure).toFixed(2), unit: '' },
  ] };
}
const feedbackControls = [
  control('gain', '积分反馈增益 g', 0, 2.8, 0.05, 0.45, ''),
  control('delay', '额外测量延迟 d', 0, 5, 1, 1, '采样步'),
  control('disturbance', '阶跃扰动幅度 A', 0, 3, 0.1, 1, 'mm'),
];
function computeFeedback(input) {
  const params = normalize(feedbackControls, input); params.delay = Math.round(params.delay);
  const criticalGain = 2 * Math.sin(Math.PI / (4 * params.delay + 2));
  const stability = params.gain === 0 ? 'open' : Math.abs(params.gain - criticalGain) < 1e-9 ? 'marginal' : params.gain < criticalGain ? 'stable' : 'unstable';
  const history = [];
  let correction = 0;
  for (let n = 0; n <= 120; n++) {
    const open = n < 8 ? 0 : params.disturbance * (1 + 0.18 * Math.sin((n - 8) * 0.35));
    const closed = open + correction;
    history.push({ time: n / 5, open, closed, correction });
    correction -= params.gain * (history[n - params.delay]?.closed || 0);
  }
  const tail = history.slice(60);
  const openRms = Math.sqrt(tail.reduce((sum, p) => sum + p.open ** 2, 0) / tail.length);
  const closedRms = Math.sqrt(tail.reduce((sum, p) => sum + p.closed ** 2, 0) / tail.length);
  const names = { open: '开环', marginal: '临界', stable: '稳定', unstable: '不稳定' };
  return { params, criticalGain, stability, history, openRms, closedRms, samplePeriod: 0.2, metrics: [
    { label: '标量模型稳定性', value: names[stability], unit: '' },
    { label: '临界增益 gcrit', value: criticalGain.toFixed(3), unit: '' },
    { label: '后半段开环 RMS', value: tick(openRms), unit: 'mm' },
    { label: '后半段闭环 RMS', value: tick(closedRms), unit: 'mm' },
  ] };
}
export const technologyEntries = [
  {
    id: 'undulator', group: 'radiation', title: '波荡器辐射', english: 'Undulator radiation',
    summary: '周期磁场使电子横向摆动，改变轴上基频光子的波长与能量。',
    explanation: '交替磁场让电子横向加速。观察轴上共振能量时，同一电子不同周期的场矢量同向，n 个周期的强度按 n² 增长。改变观察光子能量，各周期出现相位差，场矢量相互抵消；12 个周期的第一谱零点位于 Δ = ±1/12。普通束团中不同电子的辐射通常并不相干。',
    formula: 'K = 0.934 B₀[T] λᵤ[cm]；λ₁ = λᵤ(1 + K²/2)/(2γ²)\nΔ = Eγ/E₁ − 1；ψ = 2πΔ\nSₙ = Σⱼ₌₀ⁿ⁻¹ exp(ijψ)；Iₙ / I单周期 = |Sₙ|²\nΔ = 0 ⇒ Iₙ / I单周期 = n²',
    modelNote: '理想平面波荡器，12 个相同周期、轴上基频附近的有限周期干涉因子；单周期场振幅归一为 1，不计算绝对光通量。图表按已通过的代表发射点累计傅里叶场分量，不表示探测器的真实到达时间或强度随时间的波形。右侧场和小窗也不表示光子轨迹。忽略谐波、发射度、能散与磁场误差；零磁场无辐射。轨迹横向与光波尺度放大，所有空间和图表坐标保持固定。观察能量不会改变电子轨迹。参数不代表 HEPS 具体插入件。',
    device: 'storage', keywords: ['波荡器', '插入件', 'undulator', 'K', '同步辐射', '共振', '光子'],
    sources: [{title:'CAS Prague 2026 · C. Biscari · Synchrotron Radiation, pp. 8/24',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'},{title:'LBNL · X-Ray Data Booklet 2.1 · Undulator interference',url:'https://xdb.lbl.gov/Section2/Sec_2-1.html'},{ title: 'CERN Accelerator School：Undulator radiation and resonance', url: 'https://e-publishing.cern.ch/index.php/CYRSP/article/download/1651/1362/7943' }],
    presets:[{id:'resonance',label:'共振：同相叠加',params:{detuning:0}},{id:'null',label:'第一谱零点：相互抵消',params:{detuning:100/12}},{id:'zero',label:'零场极限',params:{field:0,detuning:0}}],
    controls: undulatorControls, compute: computeUndulator, draw: drawUndulatorInterference,
    moment(r,t){const s=undulatorInterferenceState(r,t),m=undulatorMotion(r,t);return `t = ${t.toFixed(2)} s · ${m.x< -m.length/2?'电子尚未进入波荡器':m.x>m.length/2?'电子已离开波荡器':'电子正在通过波荡器'} · n = ${s.count}/12 · Eγ = ${s.energyKeV.toFixed(3)} keV · |S|² = ${s.intensity.toFixed(2)} · Δφ = ${(s.phase*180/Math.PI).toFixed(1)}°`;},
  },
  {
    id: 'radiation-damping', group: 'radiation', title: '辐射阻尼与量子激发', english: 'Radiation damping and quantum excitation',
    summary: '阻尼收缩相空间分布，随机辐射的扩散则建立非零平衡发射度。',
    explanation: '同步辐射与纵向能量补偿造成振幅阻尼；辐射的随机性产生扩散。关闭扩散时，每个粒子的振荡收缩；打开扩散后，运动不断受到随机扰动。达到平衡指统计尺度不再持续变大或变小，粒子仍在运动，有限样本的发射度仍会波动。实线是该样本，虚线是连续扩散参考。',
    formula: 'dε/dt = −2αε + D；εeq = D/(2α)；ε(t) = εeq + (ε₀ − εeq)e^(−2αt)。α = 0 时 ε = ε₀ + Dt。',
    modelNote: '单一横向模，β = 8 m、Twiss αₓ = 0.6 固定。96 个初始粒子匹配给定协方差；归一化相空间中采用阻尼旋转与固定种子的独立高斯扩散增量。每 0.25 s 集中施加一次增量，之间连续阻尼旋转；增量方差为 D(1−exp(−2αΔt))/(2α)，α=0 时为 DΔt。这是相位平均的扩散近似，不是逐个光子的随机追踪。虚线是连续扩散方程的参考解，与离散时间步动画之间的差异还包含步长近似，并非全部来自有限样本波动。有限样本 ε=√detΣ；重播使用相同随机序列。相空间固定 ±0.9 mm、±150 μrad，超出部分截示并计数，物理状态不截断。发射度时间图固定 0–12 nm·rad，超出时按当前或 A/B 状态提示。示意环与模型秒不代表 HEPS 轨道、阻尼时间或自然发射度。',
    device: 'storage', keywords: ['辐射阻尼', '量子激发', '量子扩散', '发射度', '平衡', 'damping'],
    sources: [{title:'CAS Prague 2026 · C. Biscari · Synchrotron Radiation, pp. 36/39–46',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'},{ title: 'M. Sands：The Physics of Electron Storage Rings, SLAC-121', url: 'https://www.slac.stanford.edu/pubs/slacreports/reports02/slac-r-121.pdf' }],
    presets:[{id:'damping',label:'纯阻尼',params:{damping:.25,excitation:0,initial:6}},{id:'balance',label:'阻尼与激发',params:{damping:.25,excitation:.4,initial:6}},{id:'equilibrium',label:'平衡仍在波动',params:{damping:.25,excitation:.4,initial:.8}},{id:'diffusion',label:'纯扩散',params:{damping:0,excitation:.4,initial:6}}],
    controls: dampingControls, compute: computeDamping, draw: drawDamping,
    moment(r,t){const s=dampingEnsemble(r,t),e=dampingState(r.params,t).emittance;return `t = ${t.toFixed(2)} s · ε理论 = ${e.toFixed(3)} nm·rad · ε样本 = ${s.emittance.toFixed(3)} nm·rad · ${r.stationary?'理论发射度保持不变 · ':''}${r.params.excitation===0?'无随机激发':'有限样本持续波动'}`;},
  },
  {
    id: 'bpm', group: 'diagnostics', title: '束流位置测量', english: 'Beam position monitor',
    summary: '四个电极感应不同幅度的信号，差和比经标定转为横向位置。',
    explanation: '束流靠近某个电极时，该电极的感应信号增强。用对置电极信号的差除以和可消除共同强度因子，再通过几何标定系数得到位置；幅度噪声会造成读数偏差。',
    formula: 'R,L = I₀(1 ± 2x/a)；T,B = I₀(1 ± 2y/a)；x̂ = (a/2)(R−L)/(R+L)，ŷ 同理；a = 20 mm。',
    modelNote: '圆管四电极的近轴线性响应，电极为左右上下布局。信号是共同高斯包络，非按钮电极的完整频率响应；噪声是相对居中电极幅度的有界确定性偏置。忽略串扰、增益失配及实际几何非线性。局部 ns 时间被慢放；本模型不预测真实 BPM 分辨率。',
    device: 'storage', keywords: ['BPM', '电极', '束流诊断', '位置', '差和比', '噪声'],
    sources: [
      { title: 'CERN：Beam Position Measurement', url: 'https://sy-dep-bi.web.cern.ch/bp/' },
      { title: 'CERN SPS：Beam position monitors and normalized difference signals', url: 'https://cds.cern.ch/record/2686436/files/SPS-ABM-RB-78-8.pdf' },
    ],
    controls: bpmControls, compute: computeBpm, draw: drawBpm,
  },
  {
    id: 'vacuum', group: 'engineering', title: '真空与压力分布', english: 'Vacuum conductance and pumping',
    summary: '气载、管道流导和泵口抽速共同决定沿束流管的稳态压力。',
    explanation: '气体在分子流条件下主要与管壁碰撞。有限流导使气载流向泵时产生压差；提高抽速降低泵口压力，而流导不足仍会让管道中部压力偏高。',
    formula: 'u = z/L；P(z) = Q/(2S) + [Q/(2C)]u(1−u)；Pmax = Q/(2S) + Q/(8C)；每泵排气量 = Q/2。',
    modelNote: '10 m 等截面管，均匀总气载 Q、两端各有抽速 S 的同类泵，稳态分子流；C 为整段端到端流导。计算统一使用 Pa、m³/s：1 L/s = 10⁻³ m³/s；Q 使用 Pa·m³/s。忽略泵极限压力、气种差异、束流脱附反馈和瞬态抽气；分子动画只示意运动。',
    device: 'storage', keywords: ['真空', '流导', '抽速', '气载', '压力', '分子流', 'vacuum'],
    sources: [{ title: 'P. Chiggiato / CERN：Vacuum technology for particle accelerators', url: 'https://indico.cern.ch/event/356897/contributions/1769003/attachments/709948/974549/JUAS-Notes_Vacuum_Tech-Chiggiato.pdf' }],
    controls: vacuumControls, compute: computeVacuum, draw: drawVacuum,
  },
  {
    id: 'feedback', group: 'diagnostics', title: '轨道反馈与延迟', english: 'Orbit feedback and latency',
    summary: '反馈抑制轨道扰动；增益过高或延迟增大时，校正也可能放大振荡。',
    explanation: '控制器读取位移后累计校正量。适当增益可减小阶跃与周期扰动，延迟则使校正依据旧读数，缩小稳定增益范围。开环与闭环使用完全相同的扰动。',
    formula: 'yₙ = dₙ + uₙ；uₙ₊₁ = uₙ − g yₙ₋d；0 < g < 2 sin[π/(4d+2)] 为此理想模型的渐近稳定范围。',
    modelNote: '单一轨道模、单位静态响应、离散积分控制，额外延迟 d 为整数步，Δt = 0.2 s。扰动为阶跃加 18% 正弦项；无校正器饱和、测量噪声或真实响应矩阵。曲线超出纵轴时仅截示，计算仍保留增长。图中稳定界限不适用于直接设置 HEPS 反馈增益。',
    device: 'storage', keywords: ['轨道反馈', 'FOFB', '闭环', '开环', '增益', '延迟', '稳定性'],
    sources: [{ title: 'R. J. Steinhagen / CERN：LHC Beam Stability and Feedback Control — Orbit and Energy', url: 'https://cds.cern.ch/record/1054826' }],
    controls: feedbackControls, compute: computeFeedback, draw: drawFeedback,
  },
];
