import {buildCavityEnvelope} from './principle-models-cavity.js';
// Seekable component/beam scenes. All geometry scales are illustrative, fixed
// across control changes; numerical physics comes from principles-longitudinal.
import {rfPosition,injectionPosition,injectionPoint,bunchMotion} from './principle-motion.js';
import {bunchArrival,bunchSnapshot,bunchMinimum} from './principle-bunch-state.js';
import {buildChicane} from './principle-models-chicane.js';
import {buildSlip} from './principle-models-slip.js';
const TAU = 2 * Math.PI;
const CYAN = 0x008e96, COPPER = 0xb37c60, TEAL = 0x8da8bf, GOLD = 0xb87816, GREY = 0x708299;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const clock = t => clamp(Number.isFinite(t) ? t : 0, 0, 24);
const signed = (v, n = 2) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(n)}`;
function path(line, points, visible = true) {
  if (line.geometry.attributes.position?.count !== points.length) line.geometry.deleteAttribute('position');
  line.geometry.setFromPoints(points.map(p => new line.position.constructor(...p)));
  line.frustumCulled = false; line.visible = visible;
}
function housing(kit, x = 0, z = 0, length = 2.4) {
  const { THREE, equipment } = kit;
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, length, 40, 1, true), new THREE.MeshStandardMaterial({ color: COPPER, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false, metalness: .5, roughness: .4 }));
  shell.rotation.z = Math.PI / 2; shell.position.set(x, 0, z); equipment.add(shell);
  for (const offset of [-length / 2, 0, length / 2]) {
    const iris = new THREE.Mesh(new THREE.TorusGeometry(.94, .12, 12, 40), new THREE.MeshStandardMaterial({ color: COPPER, metalness: .65, roughness: .35 }));
    iris.rotation.y = Math.PI / 2; iris.position.set(x + offset, 0, z); equipment.add(iris);
  }
  kit.box(x, -1.55, z, length + .45, .28, 2.25, TEAL);
  kit.box(x, -1.95, z, .35, .65, .7, TEAL);
}
function straight(kit) {
  kit.pipe([[-7, -.46, -.48], [7, -.46, -.48]], .065);
  kit.pipe([[-7, -.46, .48], [7, -.46, .48]], .065);
  kit.arrow([-6.8, -.9, 1.1], [1, 0, 0], 1.7, GREY, kit.equipment);
}
function movingArrow(arrow, THREE, direction, value, scale = 1) {
  arrow.visible = Math.abs(value) > 1e-5;
  arrow.setDirection(new THREE.Vector3(...direction).multiplyScalar(Math.sign(value) || 1));
  arrow.setLength(Math.max(.02, Math.abs(value) * scale), .24, .14);
}
function energyMeter(kit, x, z, title) {
  const group=kit.layer('energy','电子能量');
  kit.box(x, -.85, z, 2.7, .08, .18, TEAL);
  const bar = kit.box(x - 1.35, -.63, z, 1, .25, .24, CYAN, group);
  const text = kit.label(title, [x, -.1, z],group);
  return (value, max, label) => { const width = 2.7 * clamp(value / max, 0, 1); bar.scale.x = Math.max(.001, width); bar.position.x = x - 1.35 + width / 2; text.text = label; };
}
function rf(kit) {
  const { THREE } = kit;
  straight(kit); housing(kit);
  kit.box(0, .8, -1.8, 1, .5, .65, TEAL);
  kit.pipe([[0, .8, -1.8], [0, .8, -.95]], .13, COPPER);
  kit.label('射频间隙 · 固定 2 MV / T=0.9', [0, 2.25, -.1]);
  const electricLayer=kit.layer('electric-field','电场 E'),forceLayer=kit.layer('force','电子受力');
  const electron = kit.particles(1, .18), trail = kit.line([[-7, 0, 0], [0, 0, 0]], CYAN,kit.layer('trails','电子轨迹'));
  const field = [-.6, .6].map(z => kit.arrow([0, .45, z], [1, 0, 0], 1, GOLD,electricLayer));
  const force = kit.arrow([0, -.15, .9], [1, 0, 0], 1, CYAN,forceLayer);
  const sampled = kit.arrow([0, 1.65, 0], [1, 0, 0], 1, GREY,electricLayer);
  kit.label('E · 金：此刻 / 灰：到达时',[0,2.05,1.5],electricLayer);kit.label('F = −eE',[0,-.8,1.2],forceLayer);
  const live = kit.label('', [-3.5, 1.6, .4],electricLayer), arrival = kit.label('', [3.9, 1.9, .2],electricLayer);
  live.id='rf-live';arrival.id='rf-arrival';
  const state = kit.label('', [4.5, .9, .4]);
  const meter = energyMeter(kit, 4.4, 1.8, '');
  return { camera: { position: [0, 7.5, 15], target: [0, .15, 0] }, caption: '金色箭头为随时间交变的电场，灰色箭头保留到达时刻的电场。电子受力方向相反；能量条显示穿越间隙前后的动能。', update(r, t, options = {}) {
    t = clock(t);
    const arrivalTime = r.arrivalTime, x = rfPosition(r,t);
    const voltage = 2 * Math.cos(Math.PI / 3 * (t - 12));
    const crossing = clamp((x + .28) / .56, 0, 1), kinetic = 3 + crossing * r.deltaEnergyMeV;
    kit.setParticles(electron, [[x, 0, 0]]);
    path(trail, [[Math.max(-7.7, x - 1.8), 0, 0], [x, 0, 0]], options.trails !== false);
    field.forEach(a => movingArrow(a, THREE, [1, 0, 0], voltage, .65));
    movingArrow(force, THREE, [1, 0, 0], -voltage, .65);
    movingArrow(sampled, THREE, [1, 0, 0], r.gapVoltageMV, .65);
    live.text = `此刻 V间隙 = ${signed(voltage)} MV`;
    arrival.text = `到达 φ=${r.params.phaseDeg}° · t=${arrivalTime.toFixed(2)} s\nV到达=${signed(r.gapVoltageMV)} MV`;
    state.text = `ΔK=${signed(r.deltaEnergyMeV)} MeV · ${r.deltaEnergyMeV > .01 ? '加速' : r.deltaEnergyMeV < -.01 ? '减速' : '无净能量交换'}`;
    meter(kinetic, 5, `电子动能 ${kinetic.toFixed(2)} MeV`);
  } };
}
function bucket(kit) {
  const { THREE } = kit;
  const ring = Array.from({ length: 101 }, (_, i) => [4.2 * Math.sin(i / 100 * TAU), 0, 3.2 * Math.cos(i / 100 * TAU)]);
  kit.pipe(ring, .12); housing(kit, 0, -3.2, 1.8);
  kit.box(-4.2, -1.1, 0, .5, 1.4, .6, TEAL); kit.box(4.2, -1.1, 0, .5, 1.4, .6, TEAL);
  kit.label('RF 改变能差 · 平均运动示意', [0, 1.8, -3.2]);
  const referenceLayer=kit.layer('reference','同步参考'),forceLayer=kit.layer('force','RF 恢复项');
  const electrons = kit.particles(13, .12), reference = kit.particles(1, .11, GREY,referenceLayer);
  const trail = kit.line([[0, 0, 0], [1, 0, 0]],CYAN,kit.layer('trails','电子轨迹'));
  const phaseArc=kit.line([[0,0,0],[1,0,0]],GOLD,referenceLayer,.9);
  const correction=kit.arrow([5.5,0,0],[0,1,0],1,GOLD,forceLayer);
  kit.line([[5.1,0,0],[5.9,0,0]],GREY,forceLayer);
  kit.line([[5.5,-2.6,0],[5.5,2.6,0]],GREY,forceLayer,.35);
  kit.label('dp/dτ = −a sinφ',[5.5,3.1,0],forceLayer);
  const info = kit.label('', [0, 1.35, 2],kit.root,{placement:'readout'}), refLabel = kit.label('灰点：同步参考；径向偏移示意能差', [0, -.7, 4.1],referenceLayer);
  // Positive arrival phase means late arrival for the chosen above-transition
  // convention. It therefore trails the synchronous marker around the ring.
  const location = (q, tau) => { const angle = tau * .8 - q.phase * .3; return [(4.2 + q.p * .16) * Math.sin(angle), .3, (3.2 + q.p * .16) * Math.cos(angle)]; };
  return { camera: { position: [0, 10.5, 13.5], target: [0, 0, 0] }, caption: '灰点为同步参考；φ>0 表示晚到，p>0 使晚到量增加。金弧连接两者，径向偏移只示意能差；右侧金箭头表示能差变化率，不是空间受力。环中显示周回平均运动。', update(r, t, options = {}) {
    t = clock(t); const i = Math.round(t / 24 * (r.trajectory.length - 1)), q = r.trajectory[i], center = location(q, t);
    kit.setParticles(electrons, Array.from({ length: 13 }, (_, j) => [center[0] + .09 * Math.sin(j * 2.4), center[1] + .08 * Math.cos(j * 1.6), center[2] + .09 * Math.cos(j * 2.4)]));
    kit.setParticles(reference, [[4.2 * Math.sin(t * .8), .3, 3.2 * Math.cos(t * .8)]]);
    path(trail, r.trajectory.slice(Math.max(0, i - 180), i + 1).map(v => location(v, v.tau)), options.trails !== false);
    const phaseOffset=Math.atan2(Math.sin(-q.phase*.3),Math.cos(-q.phase*.3));
    path(phaseArc,Array.from({length:41},(_,j)=>{const a=t*.8+phaseOffset*j/40;return [3.3*Math.sin(a),.03,2.3*Math.cos(a)];}));
    movingArrow(correction, THREE, [0, 1, 0], -r.a * Math.sin(q.phase), .65);
    info.text = `${r.stationary ? '同步平衡点' : r.trapped ? '桶内同步振荡' : '越桶滑相'} · φ=${(q.phase * 180 / Math.PI).toFixed(0)}°\ndφ/dτ = p = ${signed(q.p)} · dp/dτ = ${signed(-r.a * Math.sin(q.phase))}`;
    refLabel.visible = true;
  } };
}
function bunching(kit) {
  straight(kit); housing(kit, -4, 0, 1.2);
  for (const x of [-1, 2, 5]) { kit.box(x, -.85, 0, .13, 1.1, 1.3, TEAL); }
  kit.label('能量调制腔', [-4, 1.9, 0]); kit.label('漂移段：晚到的高能电子追上前方电子', [2.2, 1.7, -.2]);
  const cohort=id=>id<31/3?GOLD:id>31*2/3?0x1763d5:CYAN;
  const electrons = kit.particles(31, .125,0xffffff);electrons.material.userData.comparisonBeam=true;
  const tracksLines = [0,10,20,30].map(id => {const l=kit.line([[0,0,0],[1,0,0]],cohort(id),kit.layer('trails','电子轨迹'),.5);l.material.userData.comparisonBeam=true;return l;});
  const velocityLayer=kit.layer('velocity-offset','相对参考速度 Δv');
  const offsets=[0,30].map(id=>kit.arrow([0,0,0],[1,0,0],1,cohort(id),velocityLayer));
  const colors=Array.from({length:31},(_,id)=>new kit.THREE.Color(cohort(id)));
  const velocityNote=kit.label('箭头：Δv/c ×100（仍沿束线前进）',[1,-1.45,0],velocityLayer);
  const energy = kit.label('', [2, -1.45, .9],kit.root,{placement:'readout'});
  const extent = kit.line([[0, .55, 0], [0, .55, 0]], GOLD,kit.layer('bunch-length','粒子总跨度'));
  const pointsAt = (r, t) => {
    const {center,fraction} = bunchMotion(t);
    return r.particles.map(v => {
      const arrival = bunchArrival(v,fraction);
      return [center - arrival * .027, .15 * Math.sin(v.id * 2.4), .15 * Math.cos(v.id * 2.4)];
    });
  };
  return { camera: { position: [0, 6.5, 15], target: [0, .1, 0] }, caption: '金色为入口早到粒子，蓝色为入口晚到粒子，身份不随追赶或越过而改变；A/B 模式改用青/紫区分两组。箭头表示调制后相对中心粒子的速度差，不是绝对运动方向。金线为粒子总跨度，σt 为 RMS 束长。', update(r, t, options = {}) {
    t = clock(t); const points = pointsAt(r, t), state=bunchSnapshot(r,t), minimum=bunchMinimum(r);
    kit.setParticles(electrons, points);
    colors.forEach((color,i)=>electrons.setColorAt(i,color));electrons.instanceColor.needsUpdate=true;
    offsets.forEach((arrow,i)=>{const id=i?30:0;arrow.position.set(points[id][0],i?.6:-.6,points[id][2]);movingArrow(arrow,kit.THREE,[1,0,0],r.particles[id].beta-r.referenceBeta,100);arrow.visible=arrow.visible&&t>=5.2;});
    velocityNote.visible=t>=5.2;
    path(extent, [[Math.min(...points.map(p => p[0])), .6, 0], [Math.max(...points.map(p => p[0])), .6, 0]]);
    energy.text = `当前 σt ${state.rmsPs.toFixed(2)} ps · 漂移 ${state.distanceM.toFixed(3)} / ${r.params.driftM.toFixed(3)} m\n入口 ${r.rmsInPs.toFixed(2)} / 出口 ${r.rmsOutPs.toFixed(2)} ps\n${minimum.constant?'束长沿程不变':`本段最短 ${minimum.rmsPs.toFixed(2)} ps（${minimum.distanceM.toFixed(3)} m）`} · 调制后动能 ${r.particles[0].kineticKeV.toFixed(1)}–${r.particles.at(-1).kineticKeV.toFixed(1)} keV`;
    tracksLines.forEach((l, j) => path(l, Array.from({ length: 36 }, (_, i) => pointsAt(r, t * i / 35)[[0, 10, 20, 30][j]]), options.trails !== false));
  } };
}
function injection(kit) {
  const { THREE } = kit;
  straight(kit);
  kit.box(0, .8, -.8, 1.1, .5, 1, TEAL); kit.box(0, -.8, -.8, 1.1, .5, 1, TEAL);
  kit.box(0, 0, -1.5, 1.1, 2.1, .35, COPPER);
  kit.pipe([[-7, 1.5, 0], [0, 0, 0]], .08, TEAL);
  kit.label('脉冲踢轨器', [0, 2, -.5]);
  for (const z of [-2.1, 0, 2.1]) { const marker = kit.box(4.8, -.05, z, 1.1, .08, .6, z === 0 ? CYAN : TEAL); marker.material.transparent = true; marker.material.opacity = .35; }
  kit.label('目标空桶', [4.8, -.7, 0]); kit.label('相邻已占用桶', [4.8, -.7, -2.1]);
  const electrons = kit.particles(41, .09), trajectory = kit.line([[-7, -1.5, 0], [0, 0, 0], [7, 0, 0]],CYAN,kit.layer('trails','电子轨迹'));
  const pulse = kit.arrow([0, 0, .6], [0, 1, 0], 1, GOLD,kit.layer('force','踢轨脉冲')), info = kit.label('', [2.7, 2.8, .7],kit.root,{placement:'readout'});
  return { camera: { position: [0, 7.5, 15], target: [0, .2, 0] }, caption: '束包在踢轨器处获得所选到达时刻的踢角。出口上下偏离显示角度失配，前后错位显示与空桶的时间偏差。', update(r, t, options = {}) {
    t = clock(t); const x = injectionPosition(r,t);
    const point = (xx, residual = r.residualMrad, timing = r.params.timingNs) => injectionPoint(xx,residual,timing);
    kit.setParticles(electrons, r.samples.map((v, i) => { const q = point(x - (v.tNs - r.params.timingNs) * 1.2, v.kickMrad - 1, r.params.timingNs); q[1] += .045 * Math.sin(i * 2.4); return q; }));
    path(trajectory, [point(-7), point(0), point(7)], options.trails !== false);
    const pulseTime = (t - 12) / .7, strength = r.params.amplitudeMrad * Math.exp(-.5 * (pulseTime / r.params.widthNs) ** 2);
    movingArrow(pulse, THREE, [0, 1, 0], strength, 1);
    info.text = `到达 t偏差=${signed(r.params.timingNs)} ns\n获得踢角 ${r.centralKickMrad.toFixed(2)} mrad · 残余 ${signed(r.residualMrad)} mrad`;
  } };
}
function wakefield(kit) {
  straight(kit); housing(kit, 0, 0, 5);
  for (let x = -1.9; x <= 2; x += .65) {
    kit.box(x, .85, 0, .13, .65, 1.5, COPPER);
    kit.box(x, -.85, 0, .13, .65, 1.5, COPPER);
  }
  kit.label('周期结构 · 束首激励尾场', [0, 2.1, -.3]);
  const electrons = kit.particles(61, .105), field = kit.line([[0, 0, 0], [1, 0, 0]], GOLD,kit.layer('electric-field','诱导尾场')), trail = kit.line([[0, 0, 0], [1, 0, 0]], CYAN, kit.layer('trails','电子轨迹'), .35);
  const energy = kit.line([[0, 0, 0], [1, 0, 0]], GREY,kit.layer('energy','切片能量')), info = kit.label('', [3.8, 2.8, .2],kit.root,{placement:'readout'});
  const headLabel = kit.label('束首', [0, .5, 0]), tailLabel = kit.label('束尾', [0, .5, 0]);
  return { camera: { position: [0, 7, 15], target: [0, .2, 0] }, caption: '束首在右。金色诱导场只留在束首后方；切片下移表示减速、上移表示加速，能量偏移逐渐在结构中积累。', update(r, t, options = {}) {
    t = clock(t); const head = -4 + t / 24 * 12.5;
    const positions = r.slices.map(v => { const x = head - v.sMm * .18, encountered = clamp((x + 2.5) / 5, 0, 1); return [x, v.energyKeV * .1 * encountered, .1 * Math.sin(v.id * 2.4)]; });
    kit.setParticles(electrons, positions);
    // The causal field occupies only positions already passed by the head.
    const end = Math.min(2.5, head), start = Math.min(-2.5, end);
    path(field, Array.from({ length: 101 }, (_, i) => { const x = start + (end - start) * i / 100, s = Math.max(0, (head - x) / .18); return [x, .8 * r.params.chargeNC / 3 * Math.exp(-s / 10) * Math.cos(TAU * s / 6), .7]; }), head > -2.5 && r.params.chargeNC > 0);
    path(energy, r.slices.map((v, i) => [positions[i][0], positions[i][1], .6]));
    path(trail, [[Math.max(-7, head - 1.3), 0, 0], [head, 0, 0]], options.trails !== false);
    headLabel.position.set(head, .6, .2); tailLabel.position.set(positions.at(-1)[0], .6, .2);
    info.text = `|Q|=${r.params.chargeNC.toFixed(1)} nC · σs=${r.params.sigmaMm.toFixed(1)} mm\n平均 ΔK=${signed(r.meanEnergyKeV)} keV\n新增 σE=${r.rmsEnergyKeV.toFixed(2)} keV`;
  } };
}
export function buildLongitudinalPrinciple(id, kit) {
  const builders = { rf, 'rf-bucket': bucket, bunching, chicane:buildChicane, 'slip-factor':buildSlip, injection, cavity:kit=>buildCavityEnvelope(kit), 'beam-loading':kit=>buildCavityEnvelope(kit,true), wakefield };
  return builders[id]?.(kit) ?? null;
}
