const ranges = {
  magnet: [0.4, 2],
  rf: [0.2, 2],
  undulator: [0.3, 2]
};

export function labDefaults() {
  return { value: 1, phase: 0 };
}

function bounded(input, min, max, fallback) {
  const number = Number(input);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}

export function labResult(mode, params = {}) {
  const [min, max] = ranges[mode] || ranges.magnet;
  const value = bounded(params?.value ?? 1, min, max, 1);
  const phase = bounded(params?.phase ?? 0, -180, 180, 0);

  if (mode === 'rf') {
    const rawGain = value * Math.cos(phase * Math.PI / 180);
    const gain = Math.abs(rawGain) < 1e-12 ? 0 : rawGain;
    const reason = gain > 0
      ? '此刻电场给电子向前的力，电子获得能量。'
      : gain < 0
        ? '此刻电场给电子向后的力，电子失去能量。'
        : '电子到达电场过零时刻，单次净能量变化为零。';
    return { mode, value, phase, gain, reason };
  }
  if (mode === 'undulator') {
    return {
      mode, value, phase, amplitudeRatio: value,
      reason: value > 1
        ? '固定磁极周期时，磁场更强，电子横向摆动更明显。'
        : value < 1
          ? '固定磁极周期时，磁场更弱，电子横向摆动减小。'
          : '这是摆动幅度的参考状态。'
    };
  }
  return {
    mode: 'magnet', value, phase, radiusRatio: 1 / value,
    reason: value > 1
      ? '电子动量固定时，磁场更强，弯曲半径更小。'
      : value < 1
        ? '电子动量固定时，磁场更弱，弯曲半径更大。'
        : '这是电子轨迹弯曲半径的参考状态。'
  };
}
