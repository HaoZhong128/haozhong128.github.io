// Independent, deterministic longitudinal models. All numerical scales below are
// illustrative model parameters; none are asserted to be HEPS operating values.
import {drawRF,drawBucket,drawBunch,drawInjection,drawCavity,drawWake} from './principle-longitudinal-charts.js';
import {cavityEnvelope} from './principle-cavity-state.js';
const PI = Math.PI;
const TAU = 2 * PI;
const C = 299792458;
const rfSource = { title: 'USPAS · RF Systems for Accelerators', url: 'https://uspas.fnal.gov/materials/10MIT/Lecture17.pdf' };
const longitudinalSource = { title: 'USPAS · Longitudinal Motion', url: 'https://uspas.fnal.gov/materials/18ODU/Fund/wed-longitudinal-motion.html' };
const couplingSource = { title: 'CERN Accelerator School · Power Coupling', url: 'https://cds.cern.ch/record/1407380/files/p125.pdf' };
const wakeSource = { title: 'USPAS · Long Range Wakefields', url: 'https://uspas.fnal.gov/materials/18ODU/LongRangeWakefields.pdf' };
const injectionSource = { title: 'CERN / JUAS · Injection and Extraction', url: 'https://indico.cern.ch/event/218284/contributions/1520499/attachments/352206/490720/JUAS_2013_injext.pdf' };

const control = (key, label, min, max, step, value, unit) => ({ key, label, min, max, step, value, unit });
const metric = (label, value, unit = '') => ({ label, value, unit });
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function finite(value, fallback) {
  try { const v = Number(value); return Number.isFinite(v) ? v : fallback; } catch { return fallback; }
}
function normalized(input, controls) {
  return Object.fromEntries(controls.map(c => [c.key, clamp(input?.[c.key] == null ? c.value : finite(input[c.key], c.value), c.min, c.max)]));
}
const rounded = (x, digits = 3) => Number(x.toFixed(digits));
const rad = deg => deg * PI / 180;
const deg = angle => angle * 180 / PI;
function rms(values) {
  const mean = values.reduce((sum, x) => sum + x, 0) / values.length;
  return Math.sqrt(values.reduce((sum, x) => sum + (x - mean) ** 2, 0) / values.length);
}
const rfControls = [control('phaseDeg', '电子到达相位', -180, 180, 5, 150, '°')];
function computeRF(input) {
  const params = { ...normalized(input, rfControls), voltageMV: 2, transit: .9 };
  const gapVoltageMV = params.voltageMV * Math.cos(rad(params.phaseDeg));
  const deltaEnergyMeV = -params.transit * gapVoltageMV;
  const wave = Array.from({ length: 181 }, (_, i) => ({ phaseDeg: -180 + i * 2, gainMeV: -params.voltageMV * params.transit * Math.cos(rad(-180 + i * 2)) }));
  const arrivalTime = 12 + params.phaseDeg / 60;
  return { params, gapVoltageMV, deltaEnergyMeV, arrivalTime, wave, metrics: [metric('到达时的间隙电压', rounded(gapVoltageMV), 'MV'), metric('单次能量变化', rounded(deltaEnergyMeV), 'MeV'), metric('电子电荷', '−e')] };
}
const bucketControls = [control('voltageMV', '模型射频电压', .25, 4, .25, 1, 'MV'), control('phaseDeg', '初始相位偏差', -170, 170, 5, 70, '°'), control('momentum', '初始归一化能差 p', -3, 3, .1, .4, '1')];
function computeBucket(input) {
  const params = normalized(input, bucketControls);
  const a = params.voltageMV;
  let phase = rad(params.phaseDeg), p = params.momentum;
  const energy = (q, momentum) => momentum ** 2 / 2 + a * (1 - Math.cos(q));
  const h = energy(phase, p), hSeparatrix = 2 * a, dt = .01;
  const trajectory = [{ tau: 0, phase, p, h }];
  for (let i = 1; i <= 2400; i++) {
    p -= .5 * dt * a * Math.sin(phase);
    phase += dt * p;
    p -= .5 * dt * a * Math.sin(phase);
    if (i % 2 === 0) trajectory.push({ tau: i * dt, phase, p, h: energy(phase, p) });
  }
  const bucketHeight = 2 * Math.sqrt(a);
  const separatrix = Array.from({ length: 161 }, (_, i) => { const phase = -PI + TAU * i / 160; const pUpper = bucketHeight * Math.cos(phase / 2); return { phase, pUpper, pLower: -pUpper }; });
  const trapped = h < hSeparatrix, stationary = params.phaseDeg === 0 && params.momentum === 0;
  return { params, a, h, hSeparatrix, trapped, stationary, bucketHeight, trajectory, separatrix, metrics: [metric('轨道类型', stationary ? '同步平衡点' : trapped ? '桶内振荡' : Math.abs(h - hSeparatrix) < 1e-8 ? '分界轨道' : '越桶相位转动'), metric('H / H分界', rounded(h / hSeparatrix)), metric('桶高 |p|max', rounded(bucketHeight), '1')] };
}
const bunchControls = [control('voltageKeV', '能量调制幅度', 0, 30, 1, 20, 'keV'), control('driftM', '漂移距离', 0, 1, .01, .65, 'm'), control('phaseDeg', '调制相位偏置', -60, 60, 5, 0, '°')];
const betaOfK = kineticKeV => Math.sqrt(1 - 1 / (1 + kineticKeV / 510.99895) ** 2);
function computeBunch(input) {
  const params = normalized(input, bunchControls), baseKineticKeV = 100, frequencyMHz = 500;
  const referenceBeta = betaOfK(baseKineticKeV + params.voltageKeV * Math.sin(rad(params.phaseDeg)));
  const particles = Array.from({ length: 31 }, (_, id) => {
    const tInPs = -60 + id * 4;
    const kineticKeV = baseKineticKeV + params.voltageKeV * Math.sin(TAU * frequencyMHz * 1e-6 * tInPs + rad(params.phaseDeg));
    const beta = betaOfK(kineticKeV);
    const at = z => tInPs + z / C * (1 / beta - 1 / referenceBeta) * 1e12;
    return { id, tInPs, kineticKeV, beta, tOutPs: at(params.driftM), trajectory: Array.from({ length: 51 }, (_, i) => ({ z: params.driftM * i / 50, tPs: at(params.driftM * i / 50) })) };
  });
  const rmsInPs = rms(particles.map(v => v.tInPs)), rmsOutPs = rms(particles.map(v => v.tOutPs));
  return { params, baseKineticKeV, frequencyMHz, referenceBeta, particles, rmsInPs, rmsOutPs, metrics: [metric('入口 σt', rounded(rmsInPs, 2), 'ps'), metric('出口 σt', rounded(rmsOutPs, 2), 'ps'), metric('σ出口 / σ入口', rounded(rmsOutPs / rmsInPs)), metric('参考动能', 100, 'keV')] };
}
const injectionControls = [control('timingNs', '束包到达时间偏差', -2, 2, .05, 0, 'ns'), control('amplitudeMrad', '踢轨脉冲峰值', 0, 2, .05, 1, 'mrad'), control('widthNs', '脉冲宽度 σ', .15, 1.2, .05, .6, 'ns')];
function computeInjection(input) {
  const params = normalized(input, injectionControls);
  const kick = t => params.amplitudeMrad * Math.exp(-.5 * (t / params.widthNs) ** 2);
  const centralKickMrad = kick(params.timingNs), requiredKickMrad = 1, residualMrad = centralKickMrad - requiredKickMrad;
  const samples = Array.from({ length: 41 }, (_, i) => { const t = (i - 20) * .015, weight = Math.exp(-.5 * (t / .1) ** 2); return { tNs: params.timingNs + t, kickMrad: kick(params.timingNs + t), weight }; });
  const weightSum = samples.reduce((s, v) => s + v.weight, 0);
  samples.forEach(v => { v.weight /= weightSum; });
  const rmsMismatchMrad = Math.sqrt(samples.reduce((s, v) => s + v.weight * (v.kickMrad - requiredKickMrad) ** 2, 0));
  const pulse = Array.from({ length: 241 }, (_, i) => ({ tNs: -3 + i / 40, kickMrad: kick(-3 + i / 40) }));
  return { params, centralKickMrad, requiredKickMrad, residualMrad, rmsMismatchMrad, exitOffsetMm: 2 * residualMrad, samples, pulse, metrics: [metric('中心残余角', rounded(residualMrad), 'mrad'), metric('束包 RMS 角失配', rounded(rmsMismatchMrad), 'mrad'), metric('2 m 后中心偏移', rounded(2 * residualMrad), 'mm'), metric('目标空桶时间偏差', rounded(params.timingNs, 2), 'ns')] };
}
const cavityControls = [control('detuneKHz', '驱动频率失谐 Δf', -120, 120, 5, 30, 'kHz'), control('loadedQ', '有载品质因数 QL', 1000, 10000, 500, 5000, '1')];
function computeCavity(input) {
  const params = { ...normalized(input, cavityControls), powerKW: 20 }, resonantMHz = 500;
  const timeConstantUs = params.loadedQ / (PI * resonantMHz), detuning = 2 * params.loadedQ * params.detuneKHz / (resonantMHz * 1000);
  const denominator = 1 + detuning ** 2;
  const transient = Array.from({ length: 241 }, (_, i) => cavityEnvelope({params,timeConstantUs,detuning},i/10));
  const steadyField = 1 / Math.sqrt(denominator), steadyReflectedFraction = detuning ** 2 / denominator, steadyReflectedKW = params.powerKW * steadyReflectedFraction;
  return { params, resonantMHz, timeConstantUs, detuning, transient, steadyField, steadyReflectedFraction, steadyReflectedKW, metrics: [metric('场幅填充常数 τ', rounded(timeConstantUs), 'μs'), metric('稳态 E / E共振', rounded(steadyField)), metric('稳态反射功率', rounded(steadyReflectedKW, 2), 'kW'), metric('稳态场相位', rounded(-deg(Math.atan(detuning)), 1), '°')] };
}
const wakeControls = [control('chargeNC', '束包电荷量 |Q|', 0, 3, .1, 1, 'nC'), control('sigmaMm', '纵向分布 σs', .4, 3, .1, 1, 'mm')];
function computeWake(input) {
  const params = { ...normalized(input, wakeControls), strengthKVPerNC: 20 }, decayMm = 10, periodMm = 6;
  const wake = s => s < 0 ? 0 : params.strengthKVPerNC * Math.exp(-s / decayMm) * Math.cos(TAU * s / periodMm);
  const slices = Array.from({ length: 61 }, (_, id) => ({ id, sMm: 6 * params.sigmaMm * id / 60, weight: Math.exp(-.5 * ((id - 30) / 10) ** 2), energyKeV: 0 }));
  const sum = slices.reduce((s, v) => s + v.weight, 0); slices.forEach(v => { v.weight /= sum; });
  slices.forEach((v, i) => { v.energyKeV = -params.chargeNC * slices.slice(0, i).reduce((sum, earlier) => sum + earlier.weight * wake(v.sMm - earlier.sMm), 0); });
  const kernel = Array.from({ length: 181 }, (_, i) => { const separationMm = -6 + i / 6; return { separationMm, valueKVPerNC: wake(separationMm) }; });
  const meanEnergyKeV = slices.reduce((s, v) => s + v.weight * v.energyKeV, 0);
  const rmsEnergyKeV = Math.sqrt(slices.reduce((s, v) => s + v.weight * (v.energyKeV - meanEnergyKeV) ** 2, 0));
  return { params, decayMm, periodMm, slices, kernel, meanEnergyKeV, rmsEnergyKeV, metrics: [metric('平均能量变化', rounded(meanEnergyKeV), 'keV'), metric('新增 RMS 能散', rounded(rmsEnergyKeV), 'keV'), metric('尾场振荡波长', periodMm, 'mm'), metric('衰减长度', decayMm, 'mm')] };
}
export const longitudinalEntries = [
  {
    id: 'rf', group: 'longitudinal', title: '射频相位与能量交换', english: 'RF phase & energy exchange', device: 'linac',
    summary: '改变电子到达相位，查看间隙电场方向与单次能量变化。',
    explanation: '正向间隙电压定义为沿束流方向的电场积分。电子带负电，因此电场朝前时电子减速，电场朝后时电子加速。渡越时间因子描述有限穿越时间对有效电压的削弱。',
    formula: 'V∥ = V0 cosφ；q = −e；ΔK = q T V∥ = −e T V0 cosφ。',
    modelNote: '薄间隙单次能量交换；固定 V0=2 MV、T=0.9。φ=0° 定义为正向电场峰值，电子加速峰值为 ±180°。改变相位会改变电子到达间隙的时刻及遇到的电压；动画时间与射频周期均已放慢。能量标尺以 3 MeV 入射电子作示意，非 HEPS 运行参数。',
    keywords: ['RF', '射频', '相位', '电子', '间隙', '加速', '渡越时间'], sources: [rfSource], controls: rfControls, compute: computeRF, draw: drawRF
  },
  {
    id: 'rf-bucket', group: 'longitudinal', title: '射频桶与同步振荡', english: 'Stationary RF bucket', device: 'storage',
    summary: '在静止单摆模型中区分桶内振荡、分界线和越桶相位转动。',
    explanation: '稳定点位于 (φ,p)=(0,0)，不稳定点位于 (±π,0)。能量函数 H 低于 2a 的轨道在同一射频桶内往复运动；高于分界线时相位持续跨越相邻桶。',
    formula: 'dφ/dτ=p；dp/dτ=−a sinφ；H=p²/2+a(1−cosφ)；a=V/(1 MV)；分界线 p=±2√a cos(φ/2)。',
    modelNote: '静止单摆的周回平均模型，τ 为归一化时间，p=ΔE/E*。本图采用转变点以上的符号约定：φ>0 表示相对同步粒子晚到，p>0 使 φ 增加；RF 恢复项改变能差。空间位置和径向偏移为示意，不逐圈积分真实 RF 踢动。无辐射损失、阻尼或加速倾斜；电压只调节归一化势阱，不给出 HEPS 实际接受度。',
    keywords: ['RF bucket', '射频桶', '分界线', '同步振荡', '纵向相空间', 'Hamiltonian'], sources: [longitudinalSource, rfSource], controls: bucketControls, compute: computeBucket, draw: drawBucket
  },
  {
    id: 'bunching', group: 'longitudinal', title: '速度调制与束团压缩', english: 'Velocity modulation & bunching', device: 'linac',
    summary: '先施加能量啁啾，再由速度差在漂移段压缩到达时间分布。',
    explanation: '零相位附近，较晚到达的粒子获得更高能量、具有更大速度，在漂移段逐渐追近前方粒子。每个点的编号与颜色保持一致；漂移过长会越过最短束长位置。',
    formula: 'Kᵢ=K0+A sin(2πf tᵢ+φ)；βᵢ=√[1−(1+Kᵢ/mec²)⁻²]；t出=t入+(L/c)(1/βᵢ−1/β参考)。',
    modelNote: '模型取 K0=100 keV、f=500 MHz、31 个等权粒子，入口到达时间均匀分布于 ±60 ps。参考粒子为 t入=0。忽略空间电荷、间隙长度和横向运动；示意低能电子速度聚束，不代表 HEPS 实际注入器参数。',
    keywords: ['bunching', '聚束', '压缩', '速度调制', '漂移', '啁啾', '纵向'], sources: [rfSource], controls: bunchControls, compute: computeBunch, draw: drawBunch
  },
  {
    id: 'injection', group: 'injection', title: '空桶注入与踢轨时序', english: 'Empty-bucket injection timing', device: 'storage',
    summary: '调节一次脉冲与单个入射束包的相对时序，比较残余角和位置失配。',
    explanation: '入射束包要对准目标空桶，同时在踢轨器处获得所需偏转。错过脉冲峰值或偏转幅度不足，都会留下角度失配；增大幅度也不能消除束包相对空桶的时间偏差。',
    formula: 'θ(t)=θ峰 exp[−t²/(2σ²)]；Δx′=θ(t到达)−1 mrad；Δx=LΔx′，L=2 m。',
    modelNote: '用于 HEPS 空桶注入概念的独立简化图，不复现其硬件波形或完整方案。演示桶间隔 2 ns、目标时间带 ±0.5 ns、束包 σt=0.1 ns、所需踢角 1 mrad；这些均非 HEPS 工程数值。高斯脉冲只模拟一次踢轨，不判断真实捕获率。',
    keywords: ['injection', '注入', '空桶', '踢轨器', 'kicker', '时序', '失配'], sources: [injectionSource], controls: injectionControls, compute: computeInjection, draw: drawInjection
  },
  {
    id: 'cavity', group: 'engineering', title: '谐振腔充场与失谐', english: 'Cavity filling & detuning', device: 'storage',
    summary: '比较场幅建立、失谐相位和反射功率的瞬态变化。',
    explanation: '入射波开启时腔内场为零，功率先被反射。临界耦合且共振时，建立的腔场逐渐抵消端口反射；失谐使稳态场幅降低并留下反射功率。',
    formula: 'τ=QL/(πf0)；D=2QLΔf/f0；a(u)=[1−exp(−(1+iD)u)]/(1+iD)，u=t/τ；P反/P入=|1−a|²。',
    modelNote: '单模线性腔，f0=500 MHz、临界耦合 βc=1、无束流负载，固定 20 kW 入射功率阶跃。Δf=f驱动−f共振，与部分文献相反；a 按相同功率下的共振稳态场归一化。动画 24 s 对应 40 μs，改变 QL 会改变同一时刻的充场进度；载波另外慢放。剖开的单间隙模型取轴向场均匀，忽略边缘场与渡越时间，电子只是一次穿越、不扰动腔场的探针。功率读数按 20 kW 归一化，P储 是储能变化率而非储能本身：P入−P反−P壁=P储，负值表示放能。复平面坐标和历史坐标固定，不代表 HEPS 腔体。',
    keywords: ['cavity', 'RF', '谐振腔', '失谐', '耦合', '品质因数', '反射功率', '充场'], sources: [{title:'CAS Prague 2026 · I. Karpov · Beam loading, feedback, advanced longitudinal dynamics, pp. 9/14',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'},couplingSource, rfSource], controls: cavityControls, compute: computeCavity, draw: drawCavity
  },
  {
    id: 'wakefield', group: 'collective', title: '纵向尾场与束内能差', english: 'Longitudinal wakefields', device: 'linac',
    summary: '查看前方电荷激励的尾场如何改变后续切片能量。',
    explanation: '结构被束包前部激励后留下电磁响应。每个后续切片只累加更靠前切片的作用，因此模型束首不受本束包先前电荷影响；尾部能量偏移随总电荷量线性变化，并可随尾场振荡改变符号。',
    formula: 'W(s<0)=0；W(s≥0)=W0 exp(−s/10 mm) cos(2πs/6 mm)；ΔKᵢ[keV]=−|Q|[nC] Σⱼ<ᵢ wⱼ W(sᵢ−sⱼ)[kV/nC]。',
    modelNote: '61 个带高斯权重的切片覆盖 ±3σ，权重和为 1。固定 W0=20 kV/nC。W 是整个示意结构的积分纵向尾场；正 W 定义为减速，负 W 可加速后续电子。只计前方切片，省略同切片自作用、横向尾场与反馈；这些尺度不是 HEPS 阻抗数据。',
    keywords: ['wakefield', '尾场', '阻抗', '束首', '束尾', '能散', '集体效应'], sources: [wakeSource], controls: wakeControls, compute: computeWake, draw: drawWake
  }
];
