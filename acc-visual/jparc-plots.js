import {kDistances} from './jparc-layout.js';
import {incomingOffset} from './jparc-state.js';
import {ringState, rfShape} from './jparc-physics.js';
import {KOTO, KOTO_CELLS, trialVertex} from './jparc-koto.js';

const blue = '#136fe5', orange = '#dd6416', teal = '#007e85', violet = '#8d46ce';
const red = '#bc355c', navy = '#204863', slate = '#536e84', grid = '#dce7ee';
const n = v => +v.toFixed(2);
const fixed = (v, d = 1) => v.toFixed(d);
const percent = v => fixed(100 * v) + '%';
const series = (length, fn) => Array.from({length}, (_, i) => fn(i / (length - 1)));
const coord = p => p.map(n).join(',');
function text(x, y, value, anchor = 'start', color = slate, size = 14, weight = 400) {
  return '<text x="' + n(x) + '" y="' + n(y) + '" text-anchor="' + anchor + '" style="fill:' + color +
    ';font-size:' + size + 'px;font-weight:' + weight + '">' + value + '</text>';
}
function line(points, color = grid, width = 1, dash = 'none') {
  return '<polyline points="' + points.map(coord).join(' ') + '" fill="none" stroke="' + color +
    '" stroke-width="' + width + '" stroke-linejoin="round" stroke-dasharray="' + dash + '"/>';
}
function dot(x, y, color, radius = 4) {
  return '<circle class="jparc-data" cx="' + n(x) + '" cy="' + n(y) + '" r="' + radius +
    '" fill="' + color + '" stroke="#fff" stroke-width=".6"/>';
}
function rect(x, y, w, h, color, opacity = 1, radius = 0, data = false) {
  return '<rect ' + (data ? 'class="jparc-data" ' : '') + 'x="' + n(x) + '" y="' + n(y) +
    '" width="' + n(w) + '" height="' + n(h) + '" fill="' + color + '" opacity="' + n(opacity) +
    '" rx="' + radius + '"/>';
}

// Each chapter defines its domain independently of the visible sample.
function axes(xt, yt, xlabel, ylabel, {left = 58, right = 450, xlabels, ylabels} = {}) {
  const top = 36, bottom = 192;
  const x = t => left + (t - xt[0]) / (xt.at(-1) - xt[0]) * (right - left);
  const y = t => bottom - (t - yt[0]) / (yt.at(-1) - yt[0]) * (bottom - top);
  let svg = text(49, 20, ylabel, 'start', navy, 14, 600) + text((left + right) / 2, 237, xlabel, 'middle', navy);
  for (const [i, t] of xt.entries()) {
    svg += line([[x(t), top], [x(t), bottom]], t ? grid : '#afc6d6');
    svg += text(x(t), 212, xlabels?.[i] ?? t, 'middle');
  }
  for (const [i, t] of yt.entries()) {
    svg += line([[left, y(t)], [right, y(t)]], t ? grid : '#afc6d6');
    svg += text(left - 9, y(t) + 4.5, ylabels?.[i] ?? t, 'end');
  }
  return {x, y, svg: '<g class="jparc-axes">' + svg + '</g>'};
}

function panel(title, description, note, chart, rows) {
  let values = rect(481, 8, 215, 225, '#edf4f9', 1, 10);
  for (const [i, [label, value, color = navy]] of rows.entries()) {
    const y = 33 + i * 72;
    if (i) values += line([[499, y - 18], [678, y - 18]], '#cfdee8');
    values += text(499, y, label, 'start', slate, 13) + text(499, y + 27, value, 'start', color, 18, 600);
  }
  return {title, description, note, svg: '<g class="jparc-plot">' + chart +
    '<g class="jparc-values">' + values + '</g></g>'};
}

export function jparcPlot(stage, s, lang = 'en') {
  const w = (en, zh) => lang === 'zh' ? zh : en;
  const example = w('Illustrative dynamics · fixed axes', '动力学示意 · 坐标固定');
  const synthetic = w('Synthetic event · fixed axes', '合成事例 · 坐标固定');
  if (stage === 'painting') {
    const p = s.painting, ticks = [-1, -.5, 0, .5, 1];
    const {x, y, svg} = axes(ticks, ticks, w('Horizontal x · normalized', '水平位置 x · 归一化'),
      w('Vertical y · normalized', '垂直位置 y · 归一化'), {left: 176, right: 332});
    const marks = p.samples.map(([a, b]) => dot(x(a), y(b), orange, 3.2)).join('');
    return panel(w('Injection painting', '多圈涂抹注入'),
      w('Successive turns spread the protons across the aperture as the orbit bump falls.',
        '闭轨凸起逐渐回落，逐圈注入的质子分布到更大的横向区域。'), example, svg + marks,
      [[w('Injection time', '注入时间'), fixed(p.elapsedUS, 0) + ' μs'],
        [w('Turns injected', '已注入圈数'), p.turns, orange], [w('Orbit bump', '相对闭轨凸起'), percent(p.bump), blue]]);
  }
  if (stage === 'rcs-ramp' || stage === 'mr-ramp') {
    const rcs = stage === 'rcs-ramp', r = s.ring;
    const {x, y, svg} = axes(rcs ? [0, 5, 10, 15, 20] : [0, 130, 260, 390, 520, 650],
      rcs ? [0, .8, 1.6, 2.4, 3.2] : [0, 8, 16, 24, 32],
      w('Time on ramp / ms', '升能时间 / ms'), w('Proton kinetic energy / GeV', '质子动能 / GeV'));
    const curve = series(65, t => {
      const sample = t === 1 ? r : ringState(rcs ? 'rcs' : 'mr', t * s.progress);
      return [x(sample.elapsedMS), y(sample.kinetic)];
    });
    const chart = svg + line(curve, blue, 2.8) + dot(x(r.elapsedMS), y(r.kinetic), orange, 5.2);
    return panel(rcs ? w('RCS energy ramp', 'RCS 升能') : w('MR energy ramp', '主环升能'),
      w('The guiding field rises with momentum. The RF tracks the changing revolution period.',
        '导引磁场随动量增大而加强，射频频率跟随周回周期变化。'),
      rcs ? w('25 Hz cycle · acceleration only', '25 Hz 周期 · 仅示升能段') : w('April 2025 SX example', '2025 年 4 月慢引出示例'), chart,
      [[w('Kinetic energy', '动能'), fixed(r.kinetic, 3) + ' GeV', blue],
        [w('Rigidity Bρ', '磁刚度 Bρ'), fixed(r.rigidity, 2) + ' T·m'],
        [w('RF frequency', '射频频率'), fixed(r.rfMHz, 4) + ' MHz', violet]]);
  }
  if (stage === 'mr-injection') {
    const a = s.injection;
    const {x, y, svg} = axes([-35,-25,-15,-5,5,15,25], [0,.25,.5,.75,1,1.25],
      w('Along the reference path / m', '沿参考轨迹的距离 / m'),
      w('Local displacement · normalized', '局部轨道偏移 · 归一化'));
    // The enlarged drawing applies only to the last 12 m near the septa.
    const rel = t => incomingOffset(t) / incomingOffset(-3);
    let chart = svg + rect(x(-11), y(1.25), x(0)-x(-11), y(0)-y(1.25), blue,.09);
    for (const [i,d] of kDistances.entries()) {
      chart += rect(x(d-1.05),y(1.25),x(d+1.05)-x(d-1.05),y(0)-y(1.25),teal,.08+.12*s.pulse);
      chart += text(x(d),y(1.1),'K'+(i+1),'middle',i<a.kicks?teal:slate,12,600);
    }
    chart += line(series(160,t=>[x(-12+35*t),y(rel(-12+35*t))]),blue,2.5);
    chart += line([[x(a.x),y(0)],[x(a.x),y(1.25)]],violet,1.5,'4 4');
    if(a.x>=-12)chart += dot(x(a.x),y(rel(a.x)),orange,5.3);
    return panel(w('Four kicks onto the orbit','四次偏转并入周回轨道'),
      w('Blue shading marks the septa. Follow the orange point as each kick reduces the angle and the trajectory meets the reference line.',
        '蓝底为磁切割器所在区。橙点每经过一块踢磁铁，轨迹斜率就更接近零，最终贴合参考线。'),
      w('Local schematic · enlarged offsets','局部示意 · 偏移放大'),chart,
      [[w('Kickers passed','已通过的踢磁铁'),a.kicks+' / 4',teal],
       [w('Relative offset','相对偏移'),a.x>=-12?percent(rel(a.x)):'—',orange],
       [w('Field strength','脉冲场强'),percent(s.pulse),violet]]);
  }
  if (stage === 'four-batches') {
    const {stored, gap, latestMS} = s.fill;
    const {x, y, svg} = axes([1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 40, 80, 120],
      w('MR bucket number', '主环射频桶编号'), w('Batch arrival / ms', '批次到达时刻 / ms'));
    let chart = svg + rect(x(gap + 1) - 13, y(120), 26, 156, slate, .1);
    for (const b of stored) {
      const cx = x(b.bucket + 1), cy = y(b.arrivalMS);
      chart += line([[cx, y(0)], [cx, cy]], '#e6ac82', 2) + dot(cx, cy, orange, 5.8);
    }
    return panel(w('Four RCS pulses', '四批束团注入'),
      w('Each pulse fills two slots. The delay between partners is too short to resolve on this scale.',
        '每批填入两个相邻的桶，同批束团的微小时间差在毫秒尺度下几乎重合。'),
      w('Grey marks the reserved slot', '灰带为预留空桶'), chart,
      [[w('Latest batch', '最近批次时刻'), latestMS + ' ms'], [w('Bunches stored', '已存束团'), stored.length + ' / 8', orange],
        [w('Reserved bucket', '预留空桶'), '№ ' + (gap + 1), slate]]);
  }
  if (stage === 'kicker-gap') {
    const {x, y, svg} = axes([0, 25, 50, 75, 100], [0, .5, 1], w('Position around MR / %', '主环周向位置 / %'),
      w('Bucket occupancy', '射频桶占用状态'), {ylabels: [w('Free', '空'), '', w('Full', '有束')]});
    let chart = svg;
    for (const p of s.packets) {
      const cx = x(100 * p.turn);
      chart += line([[cx, y(0)], [cx, y(1)]], orange, 3) + dot(cx, y(1), orange, 4.7);
    }
    const gap = x(100 * s.gap.turn);
    chart += line([[gap, y(0)], [gap, y(1)]], violet, 2, '4 4') + rect(gap - 5, y(0) - 5, 10, 10, violet, 1, 2);
    return panel(w('The empty bucket', '踢磁铁的空桶'),
      w('The violet mark follows the gap where the kicker can rise between bunches.',
        '紫色标记跟随空桶。踢磁铁可在相邻束团之间的这段空隙内起场。'),
      w('3 GeV injection orbit', '3 GeV 注入轨道'), chart,
      [[w('Occupied slots', '有束射频桶'), s.packets.length + ' / ' + s.ring.harmonic, orange],
        [w('Bucket spacing', '桶间时间'), fixed(s.ring.bucketNS) + ' ns', violet],
        [w('One turn', '周回周期'), fixed(s.ring.periodUS, 3) + ' μs']]);
  }
  if (stage === 'rf-shaping') {
    const {x, y, svg} = axes([-180, -90, 0, 90, 180], [-1.5, -.75, 0, .75, 1.5],
      w('Fundamental phase / °', '基频相位 / °'), w('RF voltage / fundamental amplitude', '射频电压 / 基波幅度'));
    const wave = a => series(97, t => [x(360 * t - 180), y(rfShape((2 * t - 1) * Math.PI, a))]);
    const ratio = rfShape(Math.PI / 4, 0) - rfShape(Math.PI / 4, s.harmonicStrength);
    return panel(w('Harmonic shaping', '二次谐波整形'),
      w('Adding the second harmonic flattens the voltage slope near the bunch center.',
        '叠加反相二次谐波后，束团中心附近的电压斜率减小。'),
      w('Dashed fundamental · model ratio', '虚线为基波 · 幅度比为示意值'),
      svg + line(wave(0), slate, 1.8, '4 4') + line(wave(s.harmonicStrength), violet, 2.7),
      [['h = 9', fixed(s.ring.rfMHz, 3) + ' MHz'], ['h = 18', fixed(2 * s.ring.rfMHz, 3) + ' MHz', violet],
        [w('Amplitude ratio', '二次谐波幅度比'), percent(ratio), violet]]);
  }
  if (stage === 'fast-extraction') {
    const passed = 8 - s.packets.filter(b => b.path === 'mr').length;
    const {x, y, svg} = axes([0, 1, 2, 3], [0, 25, 50, 75, 100], w('Fast extraction', '快引出'),
      w('Fraction / %', '所占比例 / %'), {xlabels: ['', w('Kicker drive', '踢磁铁场强'), w('Extracted', '已引出束团'), '']});
    let chart = svg;
    for (const [i, v, color] of [[1, s.pulse, violet], [2, passed / 8, orange]]) {
      chart += rect(x(i) - 34, y(100 * v), 68, y(0) - y(100 * v), color, 1, 3, true);
    }
    return panel(w('One-turn extraction', '单圈快引出'),
      w('The kick rises during the gap and stays on until the last bunch passes.',
        '踢磁铁在空隙内起场，保持到末束通过。'),
      w('Alternative route · replay', '独立回放 · 另一条引出路径'), chart,
      [[w('Kicker drive', '归一化场强'), percent(s.pulse), violet], [w('Past the kicker', '已通过踢磁铁'), passed + ' / 8', orange],
        [w('One turn at 30 GeV', '30 GeV 周回周期'), fixed(s.ring.periodUS, 3) + ' μs']]);
  }
  return slowExtraction(stage, s, w, example) ?? detector(stage, s, w, synthetic);
}

function slowExtraction(stage, s, w, example) {
  if (stage === 'debunch') {
    const d = s.debunch, bins = Array(72).fill(0);
    for (const turn of d.turns) bins[Math.floor(turn * bins.length)]++;
    const {x, y, svg} = axes([0, 25, 50, 75, 100], [0, 6, 12, 18, 24],
      w('Position in beam frame / % of turn', '随束系中的周向位置 / 圈长百分比'),
      w('Samples per bin', '每格样本数'));
    const width = x(100 / bins.length) - x(0);
    let chart = svg;
    for (const [i, count] of bins.entries()) if (count) {
      chart += rect(x(100 * i / bins.length), y(count), width - .65, y(0) - y(count), orange, 1, .6, true);
    }
    return panel(w('Two-step debunching', '两步解束'),
      w('As RF voltage falls, the bunches spread into the gap. The ninth harmonic weakens.',
        '射频电压分两步下降，束团逐渐铺满原有空隙，环上粒子分布的九次谐波减弱。'),
      example, chart,
      [[w('RF voltage', '相对射频电压'), percent(d.voltage), violet],
        [w('Bunching at h = 9', '九次谐波聚束因子'), fixed(d.bunching, 3), orange],
        [w('Particle samples', '粒子样本数'), d.turns.length]]);
  }
  if (stage === 'resonance') {
    const r = s.resonance;
    const {x, y, svg} = axes([-2, -1, 0, 1, 2], [-1.5, -.75, 0, .75, 1.5],
      w('Horizontal x · normalized', '水平位置 x · 归一化'),
      w('Horizontal momentum · normalized', '水平动量 · 归一化'), {left: 150, right: 358});
    const edge = [...r.vertices, r.vertices[0]].map(([a, b]) => [x(a), y(b)]);
    let chart = svg + line(edge, violet, 2);
    for (const [group, color] of [[r.stable, teal], [r.unstable, orange]]) {
      chart += group.map(([a, b]) => dot(x(a), y(b), color, 2.45)).join('');
    }
    return panel(w('Third-integer resonance', '三分之一整数共振'),
      w('The violet triangle bounds stable motion. Orange samples escape along three arms.',
        '紫色三角形圈出稳定区，橙色样本沿三条分支逸出。'),
      w('Normalized phase space · Qₓ ≈ 67/3', '归一化相空间 · Qₓ ≈ 67/3'), chart,
      [[w('Stable area', '相对稳定区面积'), fixed(r.stableArea, 3), violet],
        [w('Stable samples', '稳定样本'), r.stable.length, teal],
        [w('Unstable samples', '不稳定样本'), r.unstable.length, orange]]);
  }
  if (stage === 'spill') {
    const a = s.spill, time = a.spillSeconds;
    const {x, y, svg} = axes([0, .5, 1, 1.5, 2], [0, 2, 4, 6, 8, 9],
      w('Time since spill began / s', '自慢引出开始的时间 / s'), w('Protons / 10¹³', '质子数 / 10¹³'));
    let chart = svg;
    for (const [start, value, color] of [[a.total, a.stored, teal], [0, a.delivered, orange], [0, a.loss, red]]) {
      const end = [x(time), y(value / 1e13)];
      chart += line([[x(0), y(start / 1e13)], end], color, 2.5) + dot(...end, color, 4.7);
    }
    return panel(w('Slow extraction', '慢引出粒子数'),
      w('The stored population falls as protons leave. Spill duty measures uniformity.',
        '引出粒子越多，环内剩余越少。溢出占空因子衡量引出束流的均匀性。'),
      w('April 2025 · smoothed spill', '2025 年 4 月 · 平滑引出示意'), chart,
      [[w('Stored', '环内剩余'), fixed(a.stored / 1e13, 3) + ' × 10¹³', teal],
        [w('Delivered', '成功引出'), fixed(a.delivered / 1e13, 3) + ' × 10¹³', orange],
        [w('Losses', '损失'), fixed(a.loss / 1e11, 3) + ' × 10¹¹', red]]);
  }
  return null;
}

function detector(stage, s, w, synthetic) {
  const k = s.koto;
  if (stage === 'clusters') {
    // Fixed equal-scale crop of the fine-crystal region. Only digitized
    // channel IDs and calibrated ADCs enter the image, never photon truth.
    const {x, y, svg} = axes([-.6, -.3, 0, .3, .6], [0, .12, .24, .36, .48],
      w('Horizontal x / m', '水平位置 x / m'), w('CsI face · vertical y / m', 'CsI 端面 · 垂直位置 y / m'),
      {left: 59, right: 449});
    let chart = svg;
    for (const record of k.records) {
      const c = KOTO_CELLS[record.channelId];
      const energy = KOTO.gainMeV * (record.adc - KOTO.pedestal);
      const size = x(c.size) - x(0);
      const opacity = .16 + .84 * Math.min(1, Math.sqrt(Math.max(energy, 0) / 100));
      chart += rect(x(c.x) - size / 2 + .24, y(c.y) - size / 2 + .24, size - .48, size - .48,
        orange, opacity, .35, true);
    }
    for (const c of k.clusters) {
      const a = x(c.x), b = y(c.y);
      chart += line([[a - 8, b], [a + 8, b]], navy, 1.9) + line([[a, b - 8], [a, b + 8]], navy, 1.9);
    }
    const energy = i => k.clusters[i] ? fixed(k.clusters[i].energyMeV) + ' MeV' : '—';
    return panel(w('CsI energy deposits', 'CsI 能量沉积'),
      w('Darker cells carry more energy. Crosses mark the centers of time-matched clusters.',
        '晶体颜色越深，记录能量越高。十字标出时间相符的能簇中心。'),
      synthetic, chart, [[w('Channels read', '已读出通道'), k.records.length],
        [w('Left cluster', '左侧能簇'), energy(0), orange], [w('Right cluster', '右侧能簇'), energy(1), orange]]);
  }
  if (stage === 'vertex') {
    const {x, y, svg} = axes([2, 3, 4, 5, 6], [0, 50, 100, 150, 200, 250, 300],
      w('Decay vertex z / m', '衰变顶点 z / m'), w('π⁰ transverse momentum / MeV/c', 'π⁰ 横向动量 / MeV/c'));
    const fit = k.fit;
    let chart = svg + rect(x(3.2), y(250), x(5) - x(3.2), y(130) - y(250), teal, .11);
    chart += line([[x(3.2), y(130)], [x(5), y(130)], [x(5), y(250)], [x(3.2), y(250)], [x(3.2), y(130)]],
      teal, 1.7, '5 3');
    const tr = k.trial;
    if (tr) {
      const trace = series(40, u => {
        const at = trialVertex(k.clusters, 2 + (tr.z - 2) * u);
        return [x(at.z), y(at.pTMeV)];
      });
      chart += line(trace, violet, 2.1, '4 3') + dot(x(tr.z), y(tr.pTMeV), fit ? orange : violet, 6.4);
    }
    if (!fit && tr) return panel(w('Find the π⁰ mass', '寻找 π⁰ 质量对应的顶点'),
      w('Move the trial vertex along the axis until the two measured photon energies and their opening angle give 134.98 MeV/c².',
        '沿束轴移动试探顶点，直到两个光子的能量和张角给出 134.98 MeV/c²。'),
      w('Trial path · synthetic photons', '试探轨迹 · 模拟光子'), chart,
      [[w('Trial z', '试探顶点 z'), fixed(tr.z, 2) + ' m'], [w('Two-photon mass', '双光子质量'), fixed(tr.massMeV, 2) + ' MeV/c²', violet],
       [w('Opening-angle test', '张角检验'), 'mγγ → mπ⁰']]);
    const decision = fit ? (fit.inBox ? w('Inside', '框内') : w('Outside', '框外')) : w('Fitting…', '拟合中…');
    return panel(w('Two-photon vertex', '双光子顶点'),
      w('The π⁰ mass fixes the on-axis vertex. A point inside the box still needs further checks.',
        '用 π⁰ 质量约束求束轴上的顶点。框内只代表通过一项筛选，仍需其他检验。'),
      w('Synthetic · flight-corrected |Δt|', '合成事例 · 飞行时间校正后 |Δt|') + ' ' + fixed(Math.abs(fit.deltaNS), 3) + ' ns', chart,
      [[w('Fitted z', '拟合顶点 z'), fit ? fixed(fit.z, 3) + ' m' : '—'],
        [w('Fitted pT', '拟合横向动量'), fit ? fixed(fit.pTMeV) + ' MeV/c' : '—', orange],
        [w('Kinematic cut', '运动学筛选'), decision, teal]]);
  }
  if (stage === 'veto') {
    const {x, y, svg} = axes([0, 8, 16, 24, 32], [0, 1, 2, 3, 4],
      w('Time from decay / ns', '衰变后的时间 / ns'), w('Detector signals', '探测器信号'),
      {left: 69, ylabels: ['', 'IB', 'CsI', 'BHPV', '']});
    let chart = svg;
    for (const r of k.records) chart += dot(x(r.timeNS), y(2), orange, 3.6);
    for (const hit of k.vetoHits) chart += dot(x(hit.timeNS), y(hit.kind === 'IB' ? 1 : 3), red, 6);
    const time = kind => {
      const hit = k.vetoHits.find(h => h.kind === kind);
      return hit ? fixed(hit.timeNS, 2) + ' ns' : '—';
    };
    return panel(w('Photon vetoes', '光子否决'),
      w('Red marks extra photons in the barrel or the beam-hole veto. Either can reject the event.',
        '桶部或束流孔否决器中的额外光子用红点标出。任一命中都可否决该事例。'),
      w('Separate synthetic background', '独立的合成背景事例'), chart,
      [[w('Barrel · IB', '桶部 · IB'), time('IB'), red], [w('Beam hole · BHPV', '束流孔 · BHPV'), time('BHPV'), red],
        [w('Veto decision', '否决判断'), k.rejected ? w('Rejected', '已否决') : w('Pending', '等待信号'), k.rejected ? red : navy]]);
  }
  return null;
}
