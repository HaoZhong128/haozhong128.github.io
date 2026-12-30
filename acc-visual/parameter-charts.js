import { lessonFrame, LESSON_DURATION, STEP_DURATION } from './learning.js';

const plot = { left: 25, right: 210, top: 8, bottom: 54, width: 220 };

export function energyChartPoint(time) {
  const frame = lessonFrame('booster', time);
  return { time: frame.elapsed, energyGeV: frame.energy, fieldRatio: frame.energy / .5 };
}

export function createEnergySamples(sampleCount = 73) {
  const count = Number.isFinite(Number(sampleCount)) ? Math.min(361, Math.max(4, Math.round(Number(sampleCount)))) : 73;
  // Include exact stage boundaries even when a requested sampling grid misses them.
  const times = new Set([0, STEP_DURATION, 2 * STEP_DURATION, LESSON_DURATION]);
  for (let index = 0; index < count; index++) times.add(LESSON_DURATION * index / (count - 1));
  return [...times].sort((a, b) => a - b).map(energyChartPoint);
}

function xAt(time) { return plot.left + time / LESSON_DURATION * (plot.right - plot.left); }
function yAt(value, maximum) { return plot.bottom - value / maximum * (plot.bottom - plot.top); }

function chartMarkup(samples, key, maximum, label, className) {
  const line = samples.map((point, index) => `${index ? 'L' : 'M'}${xAt(point.time).toFixed(2)} ${yAt(point[key], maximum).toFixed(2)}`).join(' ');
  const ticks = [0, 12, 24, 36];
  return `<div class="energy-chart-metric ${className}">
    <div class="energy-chart-heading"><span>${label}</span><output data-chart-output="${key}"></output></div>
    <svg class="energy-chart-plot" viewBox="0 0 220 73" role="img" aria-label="${label}随教学时间的变化；点击曲线区域可定位时间">
      <rect class="energy-chart-ramp" x="${xAt(12)}" y="${plot.top}" width="${xAt(24) - xAt(12)}" height="${plot.bottom - plot.top}"/>
      <path class="energy-chart-axis" d="M${plot.left} ${plot.top}V${plot.bottom}H${plot.right}"/>
      ${ticks.map(time => `<path class="energy-chart-grid" d="M${xAt(time)} ${plot.top}V${plot.bottom}"/><text x="${xAt(time)}" y="68" text-anchor="middle">${time}</text>`).join('')}
      <text x="19" y="11" text-anchor="end">${maximum}</text><text x="19" y="57" text-anchor="end">0</text>
      <path class="energy-chart-line" d="${line}"/>
      <line class="energy-chart-cursor" data-chart-cursor x1="25" x2="25" y1="5" y2="56"/>
      <circle class="energy-chart-marker" data-chart-marker="${key}" r="3.2" cx="25" cy="54"/>
    </svg>
  </div>`;
}

export function mountEnergyChart(host, { onSeek = () => {} } = {}) {
  const listeners = new AbortController();
  const samples = createEnergySamples();
  host.innerHTML = `<section class="energy-chart" aria-label="增强器能量与磁场曲线">
    <h3>能量与磁场同步上升</h3>
    ${chartMarkup(samples, 'energyGeV', 6, '能量 E · GeV', 'energy-chart-energy')}
    ${chartMarkup(samples, 'fieldRatio', 12, '磁场 B / B₀ · 相对值', 'energy-chart-field')}
    <div class="energy-chart-stages"><span>注入</span><span>同步升能</span><span>满能量引出</span></div>
    <label class="energy-chart-seek"><span>教学时间 · 秒 <output class="energy-chart-time">0.0 / 36</output></span><input type="range" min="0" max="36" step="0.1" value="0" aria-label="增强器教学时间（秒）"></label>
    <p>B₀ 对应 0.5 GeV；固定轨道下 B / B₀ = E / 0.5。时间为教学时序。</p>
  </section>`;
  const panel = host.querySelector('.energy-chart');
  const seek = panel.querySelector('input');
  const timeOutput = panel.querySelector('.energy-chart-time');
  const energyOutput = panel.querySelector('[data-chart-output="energyGeV"]');
  const fieldOutput = panel.querySelector('[data-chart-output="fieldRatio"]');
  const energyMarker = panel.querySelector('[data-chart-marker="energyGeV"]');
  const fieldMarker = panel.querySelector('[data-chart-marker="fieldRatio"]');
  const cursors = panel.querySelectorAll('[data-chart-cursor]');
  let disposed = false;

  function update(frame) {
    if (disposed) return;
    const point = energyChartPoint(frame?.elapsed ?? 0);
    const x = xAt(point.time).toFixed(2);
    seek.value = String(point.time);
    seek.setAttribute('aria-valuetext', `${point.time.toFixed(1)} 秒，能量 ${point.energyGeV.toFixed(2)} GeV，相对磁场 ${point.fieldRatio.toFixed(2)}`);
    timeOutput.value = `${point.time.toFixed(1)} / 36`;
    energyOutput.value = point.energyGeV.toFixed(2);
    fieldOutput.value = `${point.fieldRatio.toFixed(2)}×`;
    cursors.forEach(cursor => { cursor.setAttribute('x1', x); cursor.setAttribute('x2', x); });
    for (const [marker, value, maximum] of [[energyMarker, point.energyGeV, 6], [fieldMarker, point.fieldRatio, 12]]) {
      marker.setAttribute('cx', x);
      marker.setAttribute('cy', yAt(value, maximum).toFixed(2));
    }
  }

  seek.addEventListener('input', () => onSeek(energyChartPoint(Number(seek.value)).time), { signal: listeners.signal });
  panel.querySelectorAll('.energy-chart-plot').forEach(svg => svg.addEventListener('click', event => {
    const bounds = svg.getBoundingClientRect();
    if (!bounds.width) return;
    const localX = (event.clientX - bounds.left) / bounds.width * plot.width;
    const time = (localX - plot.left) / (plot.right - plot.left) * LESSON_DURATION;
    onSeek(energyChartPoint(time).time);
  }, { signal: listeners.signal }));
  update(lessonFrame('booster', 0));

  return {
    update,
    dispose() { disposed = true; listeners.abort(); panel.remove(); }
  };
}
