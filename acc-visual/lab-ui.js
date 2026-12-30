import { labDefaults, labResult } from './physics.js';

export function captureLabSnapshot(mode, params) {
  const result = labResult(mode, params);
  return { mode: result.mode, params: { value: result.value, phase: result.phase }, result };
}

export function labComparison(mode, params, captures = {}) {
  const current = captureLabSnapshot(mode, params);
  const copy = snapshot => snapshot?.mode === current.mode && snapshot.params && typeof snapshot.params === 'object'
    ? captureLabSnapshot(current.mode, snapshot.params) : null;
  return {
    mode: current.mode,
    default: captureLabSnapshot(current.mode, labDefaults(current.mode)),
    current,
    a: copy(captures?.a),
    b: copy(captures?.b)
  };
}

const experiments = {
  magnet: {
    title: '磁场越强，\n轨迹弯得越紧。',
    simple: '让电子以相同动量进入磁铁。向上调磁场，看看轨迹如何改变。',
    detail: '磁场给运动中的电子横向洛伦兹力。固定电子动量 p 时，弯曲半径 ρ = p / (|q|B)；磁场 B 增大，半径就减小。图中的弯曲是教学示意。',
    formula: 'ρ = p / (|q|B)',
    label: '相对磁场强度', min: .4, max: 2,
    note: '固定电子动量 · 半径为相对值'
  },
  rf: {
    title: '时机与电压，\n一起决定能量变化。',
    simple: '电子进入振荡的射频电场。调电压改变作用大小，调到达相位改变作用方向。',
    detail: '以电子向右运动为正方向。电子带负电，电场向左时受力向右，获得能量；电场向右时受力向左，失去能量。φ = 0° 定义为最佳加速时刻，φ = ±90° 是电场过零时刻。若 V 是以参考电压为单位的值，则相对单次能量变化为 V cosφ。实际升能还取决于结构与同步条件。',
    formula: 'ΔE / (eV₀) = (V/V₀) cosφ',
    label: '相对射频电压', min: .2, max: 2,
    note: 'φ = 0° 为加速峰值 · 相对单次增益'
  },
  undulator: {
    title: '交替磁场，\n让电子轻轻摆动。',
    simple: '电子穿过交替排列的磁极。调高磁场，观察横向摆动幅度。',
    detail: '固定磁极周期和电子能量时，波荡器参数 K 与峰值磁场 B₀ 成正比，轨迹的横向摆动也随之增大。实际光谱和亮度还取决于电子束与磁结构的其他条件。',
    formula: 'K ∝ B₀ λᵤ',
    label: '相对磁场强度', min: .3, max: 2,
    note: '固定磁极周期 · 轨迹幅度已夸大'
  }
};

const tabs = [
  ['magnet', '磁场与轨迹'],
  ['rf', '射频加速'],
  ['undulator', '波荡器出光']
];

function linePath(points) {
  return points.map(([x, y], index) => `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
}

function graph(mode, series) {
  const labels = {
    magnet: '相同动量下，不同磁场的电子弯曲轨迹对比',
    rf: '不同电压下的单次能量增益随相位变化；圆点标出各组到达相位',
    undulator: '相同周期下，不同磁场的电子摆动幅度对比'
  };
  const curves = series.map(({ key, result }) => {
    let points;
    let marker = '';
    if (mode === 'rf') {
      points = Array.from({ length: 73 }, (_, i) => [10 + i * 3, 43 - 16 * result.value * Math.cos((-180 + i * 5) * Math.PI / 180)]);
      const x = 10 + (result.phase + 180) * .6;
      const y = 43 - 16 * result.gain;
      marker = `<circle class="lab-marker lab-series-${key}" cx="${x}" cy="${y}" r="3.5"/>`;
    } else {
      points = Array.from({ length: 65 }, (_, i) => {
        const t = i / 64;
        return [10 + 216 * t, mode === 'magnet' ? 14 + 30 * result.value * t * t : 43 + 15 * result.value * Math.sin(t * 8 * Math.PI)];
      });
    }
    return `<path class="lab-curve lab-series-${key}" d="${linePath(points)}"/>${marker}`;
  }).join('');
  const axis = mode === 'magnet' ? '<path class="lab-reference" d="M10 14H226"/>' : '<path class="lab-axis" d="M10 43H226"/>';
  const ticks = mode === 'rf'
    ? '<text x="9" y="10">+ΔE</text><text x="9" y="55">−ΔE</text><text x="8" y="87">−180°</text><text x="108" y="87">0°</text><text x="203" y="87">180°</text>'
    : '<text x="10" y="87">电子向前 →</text>';
  return `<svg class="lab-graph" viewBox="0 0 236 92" role="img" aria-label="${labels[mode]}">${axis}${curves}${ticks}</svg>`;
}

function resultText(mode, result) {
  if (mode === 'magnet') return { value: `${result.radiusRatio.toFixed(2)}×`, caption: '相对弯曲半径' };
  if (mode === 'undulator') return { value: `${result.amplitudeRatio.toFixed(2)}×`, caption: '相对摆动幅度' };
  const sign = result.gain > 0 ? '+' : '';
  return { value: `${sign}${result.gain.toFixed(2)}`, caption: '相对单次能量增益' };
}

function fieldText(gain) {
  if (gain > 0) return ['← 与电子运动相反', '→ 向前加速'];
  if (gain < 0) return ['→ 与电子运动同向', '← 向后减速'];
  return ['瞬时为零', '瞬时为零'];
}

function resultNumber(mode, result) {
  return mode === 'rf' ? result.gain : mode === 'magnet' ? result.radiusRatio : result.amplitudeRatio;
}

function snapshotRows(mode, comparison) {
  const rows = [['current', '当前'], ['a', 'A'], ['b', 'B']].map(([key, label]) => {
    const snapshot = comparison[key];
    if (!snapshot) return `<tr><th scope="row" class="lab-series-${key}">${label}</th><td colspan="2" class="lab-snapshot-empty">尚未记录</td></tr>`;
    const { result } = snapshot;
    const controls = mode === 'rf'
      ? `V ${result.value.toFixed(2)}×<br>φ ${result.phase > 0 ? '+' : ''}${result.phase}°`
      : `B ${result.value.toFixed(2)}×`;
    return `<tr><th scope="row" class="lab-series-${key}">${label}</th><td>${controls}</td><td class="lab-snapshot-result">${resultText(mode, result).value}</td></tr>`;
  });
  return `<table class="lab-snapshot-table"><caption>${resultText(mode, comparison.current.result).caption}${mode === 'rf' ? ' ΔE/(eV₀)' : ''}</caption><thead><tr><th scope="col">状态</th><th scope="col">条件</th><th scope="col">结果</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

export function mountLab(storyElement, overlayElement, { mode = 'magnet', params = labDefaults(), onMode = () => {}, onChange = () => {} } = {}) {
  mode = Object.hasOwn(experiments, mode) ? mode : 'magnet';
  const data = experiments[mode];
  const listeners = new AbortController();
  let result = labResult(mode, params);
  let captures = { a: null, b: null };

  storyElement.innerHTML = `<span class="eyebrow">THE PHYSICS PLAYGROUND</span><h1>${data.title}</h1>
    <div class="lab-tabs" role="group" aria-label="原理实验选择">${tabs.map(([id, label]) =>
      `<button type="button" class="lab-tab ${mode === id ? 'active' : ''}" data-lab-mode="${id}" aria-pressed="${mode === id}">${label}</button>`
    ).join('')}</div>
    <p class="lab-explanation">${data.simple}</p><div class="formula">${data.formula}</div>
    <details class="lab-detail"><summary>进一步了解原理</summary><p>${data.detail}</p></details>
    <p class="device-note">教学模型展示变量之间的关系；轨迹和时序经过简化。</p>
    <a href="#/overview" class="next-link">回到整机模型 <span>→</span></a>`;

  overlayElement.innerHTML = `<section class="lab-control-panel" aria-label="实验控制台">
    <div class="lab-panel-top"><span>CHANGE & OBSERVE</span><button type="button" class="lab-reset" title="恢复默认参数并清空 A/B 快照">↺ 重置</button></div>
    <h2>改变条件，观察结果</h2>
    <div class="lab-control-label"><label for="lab-value">${data.label}</label><output class="lab-value-output" for="lab-value"></output></div>
    <input id="lab-value" class="lab-range" type="range" min="${data.min}" max="${data.max}" step="0.05" value="${result.value}">
    <div class="lab-range-ends"><span>${data.min.toFixed(1)}×</span><span>${data.max.toFixed(1)}×</span></div>
    ${mode === 'rf' ? `<div class="lab-control-label"><label for="lab-phase">电子到达相位</label><output class="lab-phase-output" for="lab-phase"></output></div>
      <input id="lab-phase" class="lab-range" type="range" min="-180" max="180" step="1" value="${result.phase}">
      <div class="lab-range-ends"><span>−180°</span><span>0°</span><span>+180°</span></div>` : ''}
    <div class="lab-result" aria-live="polite"><strong class="lab-result-value"></strong><span class="lab-result-caption"></span></div>
    <p class="lab-baseline"></p>
    <div class="lab-graph-host"></div>
    <div class="lab-graph-legend"><span class="lab-series-default">虚线 · 默认</span><span class="lab-series-current">实线 · 当前</span></div>
    ${mode === 'rf' ? `<div class="lab-field-state"><span>电子运动</span><b>→</b><span>电场方向</span><b class="lab-field-direction"></b><span>电子受力</span><b class="lab-force-direction"></b></div>` : ''}
    <p class="lab-cause"></p>
    <details class="lab-comparison"><summary>参数快照 A / B <span class="lab-comparison-count">0 / 2</span></summary>
      <p class="lab-comparison-help">记录当前参数后继续调节，对照不同结果。切换实验或重置会清空快照。</p>
      <div class="lab-capture-actions"><button type="button" data-lab-capture="a">记录 A</button><button type="button" data-lab-capture="b">记录 B</button><button type="button" class="lab-clear-captures">清空</button></div>
      <div class="lab-snapshots"></div><div class="lab-comparison-graph"></div>
      <p class="lab-capture-status" role="status"></p>
    </details>
    <small class="lab-panel-note">${data.note}</small>
  </section>`;

  const panel = overlayElement.querySelector('.lab-control-panel');
  const valueInput = panel.querySelector('#lab-value');
  const phaseInput = panel.querySelector('#lab-phase');

  function paint(next) {
    result = labResult(mode, next);
    valueInput.value = String(result.value);
    if (phaseInput) phaseInput.value = String(result.phase);
    panel.querySelector('.lab-value-output').textContent = `${result.value.toFixed(2)}×`;
    if (phaseInput) panel.querySelector('.lab-phase-output').textContent = `${result.phase > 0 ? '+' : ''}${result.phase}°`;
    const display = resultText(mode, result);
    panel.querySelector('.lab-result-value').textContent = display.value;
    panel.querySelector('.lab-result-caption').textContent = display.caption;
    const comparison = labComparison(mode, result, captures);
    const baseline = comparison.default.result;
    const delta = resultNumber(mode, result) - resultNumber(mode, baseline);
    panel.querySelector('.lab-baseline').textContent = `默认 ${resultText(mode, baseline).value} · 变化 ${delta > 0 ? '+' : ''}${delta.toFixed(2)}${mode === 'rf' ? '' : '×'}`;
    panel.querySelector('.lab-graph-host').innerHTML = graph(mode, [{ key: 'default', result: baseline }, { key: 'current', result }]);
    panel.querySelector('.lab-snapshots').innerHTML = snapshotRows(mode, comparison);
    const capturedKeys = ['a', 'b'].filter(key => comparison[key]);
    panel.querySelector('.lab-comparison-count').textContent = `${capturedKeys.length} / 2`;
    panel.querySelector('.lab-clear-captures').disabled = !capturedKeys.length;
    panel.querySelector('.lab-comparison-graph').innerHTML = capturedKeys.length
      ? `<div class="lab-graph-host">${graph(mode, [...capturedKeys, 'current'].map(key => ({ key, result: comparison[key].result })))}</div><div class="lab-graph-legend">${[...capturedKeys, 'current'].map(key => `<span class="lab-series-${key}">${key === 'current' ? '当前' : key.toUpperCase()}</span>`).join('')}</div>`
      : '';
    panel.querySelector('.lab-cause').textContent = result.reason;
    if (phaseInput) {
      const [field, force] = fieldText(result.gain);
      panel.querySelector('.lab-field-direction').textContent = field;
      panel.querySelector('.lab-force-direction').textContent = force;
    }
  }

  function changed() {
    paint({ value: Number(valueInput.value), phase: phaseInput ? Number(phaseInput.value) : result.phase });
    onChange({ value: result.value, phase: result.phase });
  }

  valueInput.addEventListener('input', changed, { signal: listeners.signal });
  phaseInput?.addEventListener('input', changed, { signal: listeners.signal });
  panel.querySelectorAll('[data-lab-capture]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.labCapture;
    captures[key] = captureLabSnapshot(mode, result);
    paint(result);
    panel.querySelector('.lab-capture-status').textContent = `快照 ${key.toUpperCase()} 已记录；继续调节可与当前值对照。`;
  }, { signal: listeners.signal }));
  panel.querySelector('.lab-clear-captures').addEventListener('click', () => {
    captures = { a: null, b: null };
    paint(result);
    panel.querySelector('.lab-capture-status').textContent = 'A/B 快照已清空，当前参数保留。';
  }, { signal: listeners.signal });
  panel.querySelector('.lab-reset').addEventListener('click', () => {
    captures = { a: null, b: null };
    paint(labDefaults(mode));
    panel.querySelector('.lab-capture-status').textContent = '已恢复默认参数，并清空 A/B 快照。';
    onChange({ value: result.value, phase: result.phase });
  }, { signal: listeners.signal });
  storyElement.querySelectorAll('[data-lab-mode]').forEach(button => button.addEventListener('click', () => {
    if (button.dataset.labMode !== mode) onMode(button.dataset.labMode);
  }, { signal: listeners.signal }));
  paint(result);

  return {
    update(nextParams) { paint(nextParams); },
    dispose() { listeners.abort(); }
  };
}
