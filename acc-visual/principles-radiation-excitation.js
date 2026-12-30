import {radiationExcitationControls,computeRadiationExcitation,radiationExcitationState} from './principle-radiation-excitation.js';
import {drawRadiationExcitation} from './principle-radiation-excitation-chart.js';
export const radiationExcitationEntries=[{
 id:'radiation-excitation',group:'radiation',device:'storage',title:'光子能量损失与色散激发',english:'Photon energy loss & dispersive excitation',
 summary:'电子发光时位置和方向不跳变，但新的参考闭合轨道偏移，使相对它的振荡坐标改变。',
 explanation:'光子带走能量后，电子动量降低。若该处有色散，新的离动量闭合轨道与原轨道不同；电子仍在原来的位置和方向，因而相对新轨道产生振荡坐标。色散不变量 H 决定这次激发的大小。D=0 但 D′不为零时仍有角度激发；低发射度设计需同时考虑色散、斜率和光学函数。',
 formula:'δ ≈ −u/E；xco = Dδ，xco′ = D′δ\nxβ = −Dδ，xβ′ = −D′δ\nH = γₓD² + 2αₓDD′ + βₓD′²\n  = D²/βₓ + βₓ(D′ + αₓD/βₓ)²\n2J = Hδ² = q² + p²\nq = xβ/√βₓ，p = (αₓxβ+βₓxβ′)/√βₓ',
 modelNote:'局部单光子脉冲示例，电子初始位于参考轨道且横向振荡坐标为零。固定电子总能量 E=6 GeV、βₓ=8 m、αₓ=0.6；光子沿电子原方向发射，忽略有限开角。采用超相对论一阶 δ≈−u/E。发射时物理位置与斜率连续，改变的是离动量参考闭合轨道与相对它的坐标。t=6 s 后将电子冻结在发光切面以便比较，并非真实电子停止；光子传播时间仅为示意。元件与参考轨道已展开，局部切线覆盖±0.3 m，横向偏移固定放大25000倍。图表坐标固定；归一化圆表示单粒子不变量 2J，不是束团发射度或后续轨迹。自然发射度需要全环的辐射积分及阻尼分配，局部降低 H 不等于验证完整低发射度磁格。此示例不采用 HEPS 工程参数。',
 keywords:['dispersion invariant','H function','quantum excitation','photon recoil','low emittance','色散激发','色散不变量','低发射度','光子能量损失'],
 sources:[{title:'CAS Prague 2026 · C. Biscari · Synchrotron Radiation, pp. 45–49',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'},{title:'CAS Prague 2026 · Y. Papaphilippou · Low Emittance Rings, pp. 21–24',url:'https://indico.cern.ch/event/1647175/timetable/?view=standard'}],
 controls:radiationExcitationControls,compute:computeRadiationExcitation,draw:drawRadiationExcitation,
 presets:[{id:'large',label:'较大的色散激发',params:{dispersion:.4,slope:.15,photon:40}},{id:'matched',label:'同一 D 下优化斜率',params:{dispersion:.4,slope:-.03,photon:40}},{id:'slope',label:'D 为零但斜率不为零',params:{dispersion:0,slope:.15,photon:40}},{id:'zero',label:'色散与斜率同时为零',params:{dispersion:0,slope:0,photon:40}},{id:'no-photon',label:'无光子能量损失',params:{dispersion:.4,slope:.15,photon:0}}],
 events(){return[{id:'approach',label:'接近发光切面',time:0},{id:'emission',label:'光子能量损失瞬间',time:6},{id:'compare',label:'冻结切面比较坐标',time:12}];},
 moment(r,time){const s=radiationExcitationState(r,time);return `t = ${s.time.toFixed(2)} s · ${s.time<6?'发光前：相对参考轨道无振荡':r.params.photon===0?'无能量损失：参考轨道不变':'发光切面：物理坐标不跳变'} · xβ = ${(s.betatron[0]*1e6).toFixed(3)} μm · xβ′ = ${(s.betatron[1]*1e6).toFixed(3)} μrad · 2J = ${s.actionNm.toFixed(5)} nm·rad`;}
}];
