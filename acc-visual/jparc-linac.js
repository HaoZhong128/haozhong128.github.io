// J-PARC longitudinal coordinates are schematic. Radii, bunches, vane ripples
// and RF time are magnified. Kinetic energies are nominal, not machine readbacks.
const TAU = 2 * Math.PI;
const stages = ['source', 'rfq', 'drift-tubes', 'acs'];
const clamp = t => Math.max(0, Math.min(1, t));
const within = (x, a, b) => clamp((x - a) / (b - a));
const mix = (a, b, t) => t >= 1 ? b : a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const beta = e => Math.sqrt(1 - (1 + e / 939.294) ** -2);
// Slow the first cells to show the synchronous phase before pulling back.
const sweep = (u, rate) => rate * u + (1 - rate) * smooth(within(u, .3, 1));
const modulation = u => TAU * (14 * u - 5 * u * u);

// One ordered lattice feeds both the cutaway and the gap-by-gap energy trace.
// PASJ 2023 FRP58 Table 1, LINAC 2014 MOPP090 Fig. 2. Cell pitches grow
// with beta, with section lengths constrained by the published layout.
const tanks = [], cells = [], modules = [];
function tank(section, a, b, count, input, output) {
  const first = cells.length;
  const weights = Array.from({length: count}, (_, i) => beta(mix(input, output, (i + .5) / count)));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let x = a;
  for (let i = 0; i < count; i++) {
    const end = i === count - 1 ? b : x + (b - a) * weights[i] / total;
    const center = (end + x) / 2, width = end - x;
    const halfGap = width * (section === 'ACS' ? .31 : .21);
    cells.push({section, center, width, left: center - halfGap, right: center + halfGap,
      input: mix(input, output, i / count), output: mix(input, output, (i + 1) / count),
      index: i, tank: tanks.length});
    x = end;
  }
  tanks.push({section, a, b, first, count});
}
tank('DTL', 8, 17.92, 76, 3, 19.7);
tank('DTL', 18.04, 27.48, 43, 19.7, 36.7);
tank('DTL', 27.65, 34.97, 27, 36.7, 50);
for (let i = 0; i < 32; i++) {
  const a = 35 + 91 * i / 32 - 16 * (i / 32) * (1 - i / 32);
  const b = 35 + 91 * (i + 1) / 32 - 16 * ((i + 1) / 32) * (1 - (i + 1) / 32);
  tank('SDTL', a + .04, b - .78, 5, mix(50, 191, i / 32), mix(50, 191, (i + 1) / 32));
}
for (let i = 0; i < 21; i++) {
  const a = 142 + 108 * i / 21, b = 142 + 108 * (i + 1) / 21;
  const center = (a + b) / 2, length = mix(1.47, 1.86, i / 20);
  modules.push({center, length});
  const e = j => mix(191, 400, (2 * i + j) / 42);
  tank('ACS', center - .35 - length, center - .35, 17, e(0), e(1));
  tank('ACS', center + .35, center + .35 + length, 17, e(1), e(2));
}

function gapAt(x) {
  let lo = 0, hi = cells.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cells[mid].right < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function linacState(stage, f) {
  f = clamp(f);
  let x, energyMeV, section, frequencyMHz = 324, fieldX = 0, boundElectrons = 2;
  let bunching = 1, quadrupole = 0;
  if (stage === 'source') {
    // One neutral H atom captures an additional electron near the cesiated
    // surface. Two schematic extraction gaps give the nominal ~50 keV.
    x = f < .47 ? mix(0, .64, f / .47)
      : f < .58 ? mix(.64, .755, within(f, .47, .58))
      : f < .73 ? mix(.755, .95, within(f, .58, .73)) : mix(.95, 1.5, within(f, .73, 1));
    boundElectrons = f < .41 ? 1 : 2;
    bunching = 0;
    section = f < .47 ? 'Source' : f < .73 ? 'Extraction' : 'LEBT';
    frequencyMHz = f < .47 ? 2 : 0;
    energyMeV = .01 * within(x, .64, .755) + .04 * within(x, .755, .95);
    fieldX = f < .47 || f >= .73 ? 0 : f < .58 ? -.42 : -1;
  } else if (stage === 'rfq') {
    const u = within(f, 0, .8);
    x = f <= .8 ? mix(1.5, 4.6, u) : mix(4.6, 8, within(f, .8, 1));
    section = f < .8 ? 'RFQ' : 'MEBT1';
    bunching = smooth(within(u, .04, .85));
    quadrupole = f < .8 ? Math.cos(modulation(u)) : 0;
    energyMeV = mix(.05, 3, u * u);
    fieldX = f < .8 ? -u : 0;
  } else if (stage === 'drift-tubes' || stage === 'acs') {
    if (stage === 'drift-tubes') {
      section = f < .4 ? 'DTL' : 'SDTL';
      x = f < .4 ? mix(8, 35, sweep(f / .4, .115)) : mix(35, 126, sweep(within(f, .4, 1), .056));
    } else {
      section = f < .16 ? 'MEBT2' : 'ACS';
      frequencyMHz = 972;
      x = f < .16 ? mix(126, 142, f / .16) : mix(142, 250, sweep(within(f, .16, 1), .032));
    }
    const cell = cells[gapAt(x)];
    const u = within(x, cell.left, cell.right);
    energyMeV = mix(cell.input, cell.output, smooth(u));
    // For H⁻ travelling along +x it is a *negative* Ex that gives a kick.
    fieldX = u > 0 && u < 1 ? -4 * u * (1 - u) : 0;
  } else {
    return null;
  }
  return {x, energyMeV, section, frequencyMHz, boundElectrons, charge: 1 - boundElectrons,
    fieldX, quadrupole, bunching, beta: beta(energyMeV)};
}
const steel = 0x9db7c7, navy = 0x36536f, copper = 0xdb9049, gold = 0xf3bd70;
const teal = 0x268591, blue = 0x3e72a0, rose = 0xb75370, ivory = 0xe7edf1;
const ion = 0x008c92, proton = 0xef6a16, electron = 0x136fe5, field = 0x8d46ce;

// Two independently removable halves of a hollow piece, including the cut
// faces. Local +z and +y face the observer. Nothing closes off the beam bore.
function halfShell(T, bore, front) {
  const vertices = [], start = Math.PI / 2 + .34 + (front ? Math.PI : 0);
  const point = (x, r, a) => [x, r * Math.sin(a), r * Math.cos(a)];
  function face(p, q, r, s) { vertices.push(...p, ...q, ...r, ...p, ...r, ...s); }
  function slice(a) {
    return [point(-.5, 1, a), point(.5, 1, a), point(.5, bore, a), point(-.5, bore, a)];
  }
  let prev = slice(start);
  face(...prev);
  for (let i = 1; i <= 16; i++) {
    const next = slice(start + i * Math.PI / 16);
    for (let j = 0; j < 4; j++) face(prev[j], prev[(j + 1) % 4], next[(j + 1) % 4], next[j]);
    prev = next;
  }
  face(...prev.reverse());
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function hardware(kit, frame) {
  const T = kit.THREE, bins = new Map(), geometries = new Map(), parts = [];
  const groups = Object.fromEntries(stages.map(stage => {
    const g = new T.Group();
    frame.add(g);
    g.name = 'J-PARC · ' + stage;
    g.userData.chapter = stage;
    return [stage, g];
  }));
  const transform = new T.Object3D();
  function add(stage, shape, mode, x, y, z, w, h, d, color, roll = 0) {
    const key = [stage, shape, mode].join('/');
    if (!bins.has(key)) bins.set(key, {stage, shape, mode, items: []});
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.x = roll;
    transform.updateMatrix();
    bins.get(key).items.push([transform.matrix.clone(), color]);
  }
  function shell(stage, x, len, radius, bore, color, mode = 'body', y = 0) {
    add(stage, bore, mode, x, y, 0, len, radius, radius, color);
    if (mode === 'body') add(stage, -bore, 'cover', x, y, 0, len, radius, radius, color);
  }
  function box(stage, x, y, z, w, h, d, color, mode = 'body', roll = 0) {
    add(stage, 'box', mode, x, y, z, w, h, d, color, roll);
  }
  function support(stage, x, length, r) {
    box(stage, x, -r - .17, 0, length, .085, 1.53 * r, navy);
    for (const sign of [-1, 1]) {
      box(stage, x + sign * .33 * length, -r - .054, 0, Math.min(.13, length * .18), .15, r, steel);
    }
  }
  function quad(stage, x, len, sign) {
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      const mode = s + .32 * c > 0 ? 'cover' : 'body';
      box(stage, x, .148 * c, .148 * s, len, .12, .09, (sign + i) % 2 ? rose : blue, mode, a);
      box(stage, x, .218 * c, .218 * s, len * .92, .04, .16, copper, mode, a);
    }
    shell(stage, x, len, .295, .83, navy);
  }
  function beamPipe(stage, a, b) {
    shell(stage, (a + b) / 2, b - a, .089, .88, steel);
  }
  // Internal helical antenna, cesium feed and three annular extraction
  // electrodes (PE, EE, GE), followed by the two LEBT solenoids.
  shell('source', .335, .61, .277, .88, blue);
  shell('source', .03, .04, .298, .24, steel);
  shell('source', .57, .086, .292, .88, copper);
  for (let i = 0; i < 10; i++) {
    const a = TAU * i / 10;
    box('source', .325, .284 * Math.cos(a), .284 * Math.sin(a), .49, .031, .056,
      i % 2 ? rose : navy, Math.sin(a) + .35 * Math.cos(a) > 0 ? 'cover' : 'body', a);
  }
  box('source', .46, .344, -.053, .047, .192, .048, gold);
  box('source', .46, .457, -.053, .12, .093, .117, teal);
  const winding = Array.from({length: 145}, (_, i) => {
    const t = i / 144;
    return [.118 + .243 * t, .185 * Math.sin(3 * TAU * t), .185 * Math.cos(3 * TAU * t)];
  });
  const antenna = kit.pipe(winding, .011, gold, groups.source);
  parts.push({mesh: antenna, stage: 'source', mode: 'inside'});
  for (const [x, r, c] of [[.64, .257, gold], [.755, .217, copper], [.95, .206, steel]]) {
    shell('source', x, .027, r, .34, c);
    shell('source', x, .052, r * .51, .65, c);
  }
  beamPipe('source', .966, 1.5);
  for (const x of [1.09, 1.365]) {
    shell('source', x, .177, .176, .65, navy);
    for (let i = -3; i <= 3; i++) shell('source', x + .019 * i, .015, .19, .9, copper);
    for (const sign of [-1, 1]) shell('source', x + sign * .084, .026, .204, .72, teal);
  }
  support('source', .50, .94, .303);
  support('source', 1.22, .51, .224);

  // RFQ vane tips on adjacent planes have opposite longitudinal modulation.
  // The number of visible ripples is reduced to resolve the focusing cycle.
  const vanes = [];
  for (let i = 0; i < 4; i++) {
    const points = [], indices = [];
    for (let j = 0; j <= 216; j++) {
      const u = j / 216, x = mix(1.5, 4.6, u);
      const tip = .136 + (i % 2 ? -1 : 1) * .026 * Math.sin(modulation(u)) * smooth(u);
      points.push(x, tip, -.021, x, tip, .021, x, .35, .074, x, .35, -.074);
      if (j === 0) continue;
      for (let k = 0; k < 4; k++) {
        const a = (j - 1) * 4 + k, b = (j - 1) * 4 + (k + 1) % 4;
        indices.push(a, b, b + 4, a, b + 4, a + 4);
      }
    }
    const geom = new T.BufferGeometry();
    geom.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    const m = new T.Mesh(geom, new T.MeshStandardMaterial({color: copper, metalness: .36, roughness: .41, side: T.DoubleSide}));
    m.rotation.x = i * Math.PI / 2;
    groups.rfq.add(m);
    vanes.push(m);
    parts.push({mesh: m, stage: 'rfq', mode: i === 1 ? 'window' : 'inside'});
  }
  shell('rfq', 3.05, 3.10, .397, .88, blue);
  for (let i = 0; i <= 3; i++) shell('rfq', 1.525 + 3.05 * i / 3, .047, .422, .83, steel);
  support('rfq', 3.05, 3.09, .42);
  beamPipe('rfq', 4.6, 8);
  for (const [i, x] of [4.78, 5.09, 5.84, 6.15, 6.88, 7.59, 7.84].entries()) quad('rfq', x, .166, i);
  for (const x of [5.47, 7.25]) {
    shell('rfq', x, .39, .359, .79, copper);
    for (const sign of [-1, 1]) shell('rfq', x + sign * .164, .056, .367, .25, gold);
  }
  for (const sign of [-1, 1]) box('rfq', 6.512, .123 * sign, 0, .404, .037, .234, teal);
  support('rfq', 6.3, 3.32, .36);

  // DTL quadrupoles sit inside drift tubes. In the SDTL they move into
  // the intervals between short five-cell tanks.
  const drift = 'drift-tubes';
  for (const [i, t] of tanks.entries()) {
    const {section, a, b, first, count} = t, x = (a + b) / 2, len = b - a;
    if (section === 'ACS') continue;
    const dtl = section === 'DTL', r = dtl ? .54 : .45;
    shell(drift, x, len, r, .91, dtl ? blue : teal);
    for (const sign of [-1, 1]) shell(drift, x + sign * (len / 2 - .023), .045, r + .02, .34, steel);
    support(drift, x, len * .97, r);
    for (const dx of dtl ? [-.25, .25] : [0]) {
      box(drift, x + dx * len, r + .10, -.078, .16, .26, .21, steel);
      box(drift, x + dx * len, r + .248, -.078, .21, .044, .24, navy);
    }
    for (let j = 0; j <= count; j++) {
      const start = j ? cells[first + j - 1].right : a;
      const end = j < count ? cells[first + j].left : b;
      const cx = (start + end) / 2, w = end - start, radius = dtl ? .175 : .145;
      shell(drift, cx, w, radius, .49, copper, 'inside');
      box(drift, cx, (r + radius) / 2 - .023, -.036, Math.min(.035, w * .6), r - radius + .014, .039, gold, 'inside');
      if (dtl) shell(drift, cx, w * .65, .179, .78, j % 2 ? rose : blue, 'inside');
    }
    const next = tanks[i + 1].a;
    beamPipe(drift, b, Math.min(126, next));
    if (!dtl) {
      quad(drift, b + .2, .213, 0);
      quad(drift, b + .56, .213, 1);
    }
  }
  // MEBT2 has two bunchers, distinct from the 21 accelerating modules.
  beamPipe('acs', 126, 142);
  for (const [i, x] of [126.72, 127.35, 130.64, 131.28, 133.65, 134.24, 137.25, 137.88, 140.53, 141.2].entries()) {
    quad('acs', x, .32, i);
  }
  function bridge(x, span) {
    for (const sign of [-1, 1]) box('acs', x + sign * span / 2, .423, -.05, .112, .31, .178, steel);
    shell('acs', x, span + .15, .137, .65, teal, 'body', .62);
    box('acs', x, .802, -.051, .19, .15, .184, navy);
    for (let j = -2; j <= 2; j++) shell('acs', x + span * j / 5, .032, .156, .83, gold, 'body', .62);
  }
  function acsTank(a, b, n) {
    shell('acs', (a + b) / 2, b - a, .368, .91, copper);
    for (let i = 0; i <= n; i++) {
      const cx = mix(a, b, i / n), w = (b - a) / n;
      shell('acs', cx, w * .36, .34, .24, i === 0 || i === n ? steel : gold, 'inside');
      if (i > 0 && i < n) shell('acs', cx, w * .46, .386, .83, copper, 'inside');
    }
    for (const x of [a, b]) shell('acs', x, .046, .397, .24, steel);
  }
  for (const x of [128.96, 136.08]) {
    acsTank(x - .75, x - .26, 5);
    acsTank(x + .26, x + .75, 5);
    bridge(x, .65);
    support('acs', x, 1.61, .412);
  }
  let last = 142;
  for (const {center: x, length} of modules) {
    const a = x - .35 - length, b = x + .35 + length;
    beamPipe('acs', last, a);
    quad('acs', (last + a) / 2 - .145, .19, 0);
    quad('acs', (last + a) / 2 + .145, .19, 1);
    acsTank(a, x - .35, 17);
    acsTank(x + .35, b, 17);
    beamPipe('acs', x - .35, x + .35);
    bridge(x, .83);
    support('acs', x, b - a, .411);
    last = b;
  }
  beamPipe('acs', last, 250);
  for (const {stage, shape, mode, items} of bins.values()) {
    if (!geometries.has(shape)) geometries.set(shape, shape === 'box' ? new T.BoxGeometry() : halfShell(T, Math.abs(shape), shape < 0));
    const material = new T.MeshStandardMaterial({metalness: .31, roughness: .39, side: T.DoubleSide});
    const mesh = new T.InstancedMesh(geometries.get(shape), material, items.length);
    for (const [i, [matrix, color]] of items.entries()) {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(color));
    }
    groups[stage].add(mesh);
    parts.push({mesh, stage, mode});
  }
  function show(stage) {
    const faded = stage !== 'overview' && !stages.includes(stage);
    for (const {mesh, stage: chapter, mode} of parts) {
      const active = stage === chapter, window = mode === 'window', mat = mesh.material;
      mesh.visible = (mode === 'inside' || window) ? active : !(mode === 'cover' && active);
      mat.opacity = faded ? .077 : window ? .175 : 1;
      if (mat.transparent !== (mat.opacity < 1)) {
        mat.transparent = mat.opacity < 1;
        mat.depthWrite = !mat.transparent;
        mat.needsUpdate = true;
      }
    }
  }
  return {show, vanes};
}

export function buildLinac(kit, frame) {
  const T = kit.THREE, machine = hardware(kit, frame);
  const beam = new T.Group();
  beam.name = 'J-PARC · linac beam';
  kit.beam.add(beam);
  // The equipment and beam switches are independent. Retain the supplied
  // machine frame, including any parent rotation, in both coordinate systems.
  beam.matrixAutoUpdate = false;
  frame.updateWorldMatrix(true, false);
  kit.beam.updateWorldMatrix(true, false);
  beam.matrix.copy(kit.beam.matrixWorld).invert().multiply(frame.matrixWorld);
  beam.matrixWorldNeedsUpdate = true;
  const front = (m, order = 12) => {
    Object.assign(m.material, {transparent: true, depthTest: false, depthWrite: false});
    m.renderOrder = order;
    return m;
  };
  function sphere(name, color, radius, opacity, order) {
    const material = new T.MeshBasicMaterial({color, opacity});
    const m = front(new T.Mesh(new T.SphereGeometry(radius, 18, 12), material), order);
    m.name = name;
    beam.add(m);
    return m;
  }
  const head = sphere('H⁻', ion, 1, 1, 17), halo = sphere('H⁻ envelope', ion, 1, .17, 13);
  const core = sphere('p⁺', proton, .021, 1, 18);
  const electrons = [sphere('e⁻', electron, .012, 1, 19), sphere('e⁻', electron, .012, 1, 19)];
  const plasma = sphere('H plasma', 0x6086ff, 1, .13, 9);
  plasma.position.set(.32, 0, 0);
  const free = front(kit.particles(68, .0055, electron, beam), 11);
  const positive = front(kit.particles(54, .0072, proton, beam), 10);
  const train = front(kit.particles(9 * 21, .0096, ion, beam), 15);
  train.name = 'H⁻ train';
  const arrows = Array.from({length: 9}, () => {
    const arrow = kit.arrow([0, 0, 0], [-1, 0, 0], .12, field, beam);
    front(arrow.line, 14);
    front(arrow.cone, 14);
    return arrow;
  });
  const dir = new T.Vector3();
  let used;
  function vector(x, y, z, dx, dy, dz) {
    dir.set(dx, dy, dz);
    const len = dir.length();
    if (len < .014 || used === arrows.length) return;
    const arrow = arrows[used++];
    arrow.visible = true;
    arrow.position.set(x - dx / 2, y - dy / 2, z - dz / 2);
    arrow.setDirection(dir.normalize());
    arrow.setLength(len, .38 * len, .27 * len);
  }

  function source(s, f) {
    // The pair is an enlarged charge/composition symbol, never a stripping
    // event. The second electron approaches at the plasma electrode.
    const x = s.x, formed = s.charge === -1;
    const size = 1 - .6 * smooth(within(f, .46, .71));
    core.position.set(x, 0, 0);
    core.scale.setScalar(size);
    for (const [i, e] of electrons.entries()) {
      const capture = i ? smooth(within(f, .22, .41)) : 1;
      const angle = TAU * f * 2.4 + i * Math.PI;
      e.scale.setScalar(size);
      e.position.set(mix(.574, x + .051 * Math.cos(angle) * size, capture),
        mix(.158, .058 * Math.sin(angle) * size, capture), .034 * Math.cos(angle) * size);
    }
    head.visible = formed;
    head.scale.setScalar(.029 * size);
    halo.scale.setScalar(.079 * size);
    halo.material.color.setHex(formed ? ion : 0x8597ae);
    const glow = .149 + .012 * Math.sin(14 * TAU * f);
    plasma.scale.set(.29, glow, glow);
    for (const [cloud, speed] of [[free, 4], [positive, .93]]) {
      const points = [];
      for (let i = 0; i < cloud.userData.capacity; i++) {
        const angle = 2.4 * i + speed * TAU * f;
        const u = Math.sin(i * 83.1 + speed * f * 3);
        const r = .157 * Math.sqrt(1 - .84 * u * u) * Math.sqrt((i * .618) % 1);
        points.push([.323 + .255 * u, r * Math.cos(angle), r * Math.sin(angle)]);
      }
      kit.setParticles(cloud, points);
    }
    if (formed) {
      for (const sign of [-1, 1]) {
        vector(.698, .057 * sign, 0, -.078, 0, 0);
        vector(.853, .057 * sign, 0, -.141, 0, 0);
      }
    }
  }

  function rfq(s) {
    const q = s.quadrupole;
    for (const [i, vane] of machine.vanes.entries()) {
      // Positive y-gradient of E focuses H⁻ in y; the z-gradient is opposite.
      const gradient = i % 2 ? -q : q;
      vane.material.color.setHex(copper).lerp(new T.Color(gradient > 0 ? 0x338bce : 0xea6e32), Math.abs(gradient) * .78);
    }
    if (s.section !== 'RFQ') return;
    for (const sign of [-1, 1]) {
      vector(s.x, .102 * sign, 0, 0, .099 * sign * q, 0);
      vector(s.x, 0, .103 * sign, 0, 0, -.102 * sign * q);
    }
    vector(s.x, -.219, .089, .23 * s.fieldX, 0, 0);
  }

  function bunchTrain(s, stage) {
    const points = [], rf = stage === 'rfq';
    // Bunches keep the 324 MHz timing across the frequency jump: only one
    // out of every three 972 MHz periods is populated. Enlarge short spacings.
    const spacing = rf ? mix(.285, .345, s.bunching) : Math.max(.19, .9253 * s.beta);
    for (let n = -4; n <= 4; n++) {
      const center = s.x + n * spacing;
      const u = within(center, 1.5, 4.6);
      const compression = rf ? smooth(within(u, .04, .85)) : 1;
      const focus = rf && center < 4.6 ? Math.cos(modulation(u)) : 0;
      const radius = rf ? mix(.049, .026, compression) : .03;
      for (let j = 0; j < 21; j++) {
        const offset = (j / 20 - .5) * spacing * mix(1, .215, compression);
        const x = center + offset;
        if (x < .957 || x > 250) continue;
        const r = radius * Math.sqrt(((j + 7) * .618) % 1) * (1 - .35 * Math.abs(j / 10 - 1));
        const a = j * 2.39996 + n;
        points.push([x, r * Math.cos(a) * (1 - .38 * focus), r * Math.sin(a) * (1 + .38 * focus)]);
      }
    }
    kit.setParticles(train, points);
    const radius = rf ? .022 : .034;
    head.scale.setScalar(radius);
    halo.scale.setScalar(radius * 2.7);
    halo.scale.x *= 1.34;
  }

  function gapFields(s) {
    if (s.section === 'MEBT2') return;
    let k = gapAt(s.x);
    if (k && Math.abs(cells[k - 1].center - s.x) < Math.abs(cells[k].center - s.x)) k--;
    const reference = cells[k];
    if (reference.section !== s.section || Math.abs(reference.center - s.x) > reference.width * .66) return;
    // In a DTL all gaps in the same tank oscillate together. The ACS
    // accelerating cells are pi apart, with a coupling cell in between.
    const acs = s.section === 'ACS';
    const phase = (acs ? Math.PI : TAU) * (s.x - reference.center) / reference.width;
    for (let i = Math.max(0, k - 4); i < Math.min(cells.length, k + 5); i++) {
      const c = cells[i];
      if (c.tank !== reference.tank) continue;
      const sign = acs && (i - k) % 2 ? 1 : -1;
      const length = Math.min(.195, c.width * .81);
      vector(c.center, acs ? .104 : .094, .046, sign * length * Math.cos(phase), 0, 0);
    }
  }

  let previous;
  function update(stage, f = 0) {
    if (previous !== stage) {
      machine.show(stage);
      previous = stage;
    }
    const s = linacState(stage, f);
    beam.visible = !!s;
    if (!s) return;
    used = 0;
    const inSource = stage === 'source';
    for (const mesh of [plasma, free, positive, core, ...electrons]) mesh.visible = inSource;
    train.visible = !inSource;
    head.visible = true;
    head.position.set(s.x, 0, 0);
    halo.position.copy(head.position);
    halo.material.color.setHex(ion);
    if (inSource) source(s, clamp(f));
    else {
      bunchTrain(s, stage);
      if (stage === 'rfq') rfq(s);
      else gapFields(s);
    }
    for (let i = used; i < arrows.length; i++) arrows[i].visible = false;
    return s;
  }
  update('overview');
  return {update};
}
