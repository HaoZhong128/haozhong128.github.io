import * as L from './vepp4m-layout.js';
import {STAGES,smooth,clamp} from './vepp4m-physics.js';
import {transportState} from './vepp4m-state.js';
import {spinCamera} from './vepp4m-spin.js';
const {mix,add,sub,mul,mainRing:M}=L;
const info=[["Electrons from a cathode","从阴极引出电子","Heating frees electrons at the cathode. An electric field draws them into the first accelerating section of the shared VEPP-5 injector. The blue packet is the first electron fill.","阴极受热发射电子，引出电场把电子送进 VEPP-5 的第一段加速结构。蓝色束团将用于第一次电子注入。","VEPP-5 · e⁻"],
 ["Clear the converter","电子绕过转换靶","The drive linac accelerates the electrons and a bend turns them back toward the second linac. With the tantalum target out of the way, the same electrons continue to 430 MeV.","驱动直线段加速电子，弯铁让电子折返，进入后级加速段。钽靶已移出束路，这一批电子可以继续加速到 430 MeV。","280 → 430 MeV"],
 ["Damping before transfer","在阻尼环中冷却","A pulsed field guides the packet into the damping ring. Radiation carries momentum away. The RF cavity restores longitudinal energy while transverse oscillations shrink.","脉冲磁场引导电子进入阻尼环。同步辐射带走动量，射频腔补回纵向能量，电子的横向振幅逐渐减小。","27.4 m · 10.94 MHz"],
 ["Below the collider","穿越低位输运隧道","The switch selects the VEPP-3 branch of K-500. The beam descends into the tunnel, passes under the collider and rises to a ring higher than the damping ring.","切换磁铁选择 K-500 通往 VEPP-3 的支路。电子束下降进入隧道，从对撞环下方穿过，再上升至高于阻尼环的 VEPP-3。","K-500 · ≈ 120 m"],
 ["Capture in VEPP-3","注入 VEPP-3","The matching magnets guide the beam into the injection straight. A short kick brings its direction onto the circulating orbit. The field falls before the bunch returns.","匹配磁铁把束团送到注入直段。冲击磁铁短暂通电，将入射方向调至环上闭轨方向，再于束团返回前撤去脉冲。","430 MeV · VEPP-3"],
 ["Two RF frequencies","两套射频系统","VEPP-3 accumulates a charge species at a time. Two RF systems control bunching and energy. As momentum rises, the magnets must bend a beam of increasing rigidity.","VEPP-3 每次积累一种电荷的粒子。两套射频系统控制聚束和升能。随着粒子动量增加，磁铁需要提供更强的弯转磁场。","8 MHz / 72 MHz · 1.9 GeV"],
 ["A pulsed transfer line","脉冲输运线","The bunch leaves the right straight of VEPP-3. It moves to the height of VEPP-4M while stripline monitors sample the orbit along the common route to the fork.","电子束从 VEPP-3 右侧直段引出，沿脉冲输运线向 VEPP-4M 的高度过渡。条带式位置监测器沿途测量轨道，前方是左右两条注入支路。","VEPP-3 → VEPP-4M · ≈ 60 m"],
 ["Store the electrons","电子顺时针入环","The electron branch turns right in the technical straight. A septum keeps the incoming trajectory apart until the kick closes the remaining offset. Electrons then circulate clockwise in the plan view.","在技术直段，电子走右转支路。切割磁铁把入射轨道和储存轨道隔开，最后由冲击磁铁消除剩余偏差。俯视时电子沿顺时针运行。","e⁻ · 1.9 GeV"],
 ["Make positrons in tantalum","在钽靶中产生正电子","The stored electrons keep circulating. At VEPP-5 a fresh drive pulse hits tantalum. Follow one gold photon forward through the foil. In the nuclear field it creates a blue electron and an orange positron. Only the positron enters the capture channel.","先前的电子继续储存在主环。VEPP-5 将钽靶插入另一批驱动电子的路径。跟随一颗向前传播的金色轫致辐射光子。它在原子核电场中产生蓝色电子和橙色正电子。图中只有正电子进入俘获通道。","e⁻ → γ → e⁻ + e⁺"],
 ["Capture the positive charge","捕获正电子","A strong capture field accepts part of the divergent shower. The linac phase is set for positive charge. At 430 MeV the positrons enter the damping ring in the opposite direction.","捕获磁场接收一部分向外发散的正电子。调整加速相位后，正电子升至 430 MeV，再从另一侧反向注入阻尼环。","e⁺ · 430 MeV"],
 ["Reverse the injector polarity","切换注入链极性","The 2025 report gives 26 s for a species change in K-500. The transfer magnets and VEPP-3 switch polarity between fills. The positrons travel along the same route through the booster as the previous electrons. The main ring retains its first bunch.","2025 年报告给出的 K-500 粒子种类切换时间为 26 秒。两次注入间，输运磁铁与 VEPP-3 切换极性。正电子在增强环内沿先前电子的方向运行。第一束电子仍在主环中等待。","e⁺ · 430 MeV → 1.9 GeV"],
 ["Enter from the other side","正电子逆时针入环","The left branch now sends positrons counterclockwise into the common magnetic channel. Opposite charge and opposite velocity give both beams the same inward magnetic force.","左侧支路将正电子逆时针注入共用磁道。电荷和速度方向同时反向，两束粒子在同一主磁场中都受到指向环内的力。","e⁺ / e⁻ · 1 + 1"],
 ["Pass without colliding","让两束粒子错开","Four groups of electrostatic separators create local vertical offsets. With one bunch of each sign there are two encounters per turn. Both pass with a gap while the machine prepares the fill.","四组静电分离器让局部轨道在竖直方向错开。正负电子各一束时，每圈有两次相遇。准备升能期间，两处均保持分离。","4 × 4 · Eᵧ"],
 ["Five accelerating cavities","五台加速腔","Follow each charge through the RF gaps in turn. At an accelerating phase the electric field points against the electron velocity and along the positron velocity. Both gain energy.","依次观察两种电荷穿过射频间隙。加速相位下，电场与电子速度反向，与正电子速度同向。两次通过都能让粒子获得能量。","h = 222 · ≈ 181.8 MHz"],
 ["Reach the scan energy","升至扫描能量","The magnets ramp with the beam momentum. RF energy gain covers both the energy increase and the synchrotron radiation loss. The two separated bunches approach one setting near the Υ(1S) resonance.","磁场随束流动量同步升高。射频系统既要给粒子升能，也要补偿同步辐射损失。两束粒子分离升能，到达 Υ(1S) 附近的一个工作点。","1.9 → 4.730 GeV"],
 ["Build up spin polarization","自旋极化逐渐建立","Synchrotron radiation can flip an electron spin. The two flip probabilities differ, so more spins gradually point one way. The arrows sample this statistical imbalance.","电子发射同步辐射时，自旋有可能翻转。两种翻转的概率略有差异，经过许多圈后，一个方向上的电子逐渐占优。箭头示意这种统计偏向。","Sokolov–Ternov · ≈ 1700 s"],
 ["Switch laser helicity","切换激光圆偏振","A quarter-wave plate converts linear polarization to circular polarization. The Pockels cell switches the handedness. The two states probe the same electron beam.","四分之一波片将线偏振光变为圆偏振光。普克尔斯盒切换旋向，让两种圆偏振的激光交替探测同一束电子。","527 nm · λ/4"],
 ["Separate light and charge","分开电子与散射光","A head-on laser photon gains energy from the electron. The next dipoles bend the electron. The backscattered photon continues along the tangent toward the polarimeter.","迎面入射的激光光子从电子获得能量。接下来的弯铁使电子转向，反散射光子沿切线直飞，前往极化测量探测器。","e⁻ + γ → e⁻ + γ"],
 ["Read a polarization asymmetry","从分布差读出极化","A lead converter produces charged secondaries. Three GEM layers amplify the ionization signal. Compare normalized hit profiles for opposite helicities to see a small vertical asymmetry.","铅转换片产生带电次级粒子，三层气体电子倍增器放大电离信号。比较两种激光旋向下归一化的击中分布，可以看出微弱的上下不对称。","12 mm Pb · 3 × GEM"],
 ["Find the spin resonance","共振退极化测能","Sweep the RF depolarizer down in frequency. A sudden loss of polarization reveals the spin tune and hence the beam energy. The bunch remains stored even as its net polarization drops.","逐渐降低射频退极器频率。极化度骤降时的频率给出自旋工作点，进而确定束流能量。净极化下降后，束团仍在环内运行。","νₛ = 11 − fᴅ / fᵣₑᵥ"],
 ["Close the gap at KEDR","只在 KEDR 合束","After the energy calibration, reduce the vertical separation at KEDR. The bunches approach the same point from opposite sides. The other encounter remains separated.","完成能量标定后，逐步消除 KEDR 处的竖直轨道偏移。两束粒子迎面到达同一点，环上另一处相遇仍保持分离。","KEDR · √s ≈ 9.46 GeV"],
 ["One multihadron event","一个多强子事例","In this synthetic collision six charged pions emerge with a neutral pion. The neutral pion promptly decays into two photons. Only the charged particles bend in the solenoidal field.","在这次合成对撞中，末态包含六个带电 π 介子和一个中性 π 介子。中性 π 介子迅速衰变成两个光子。只有带电粒子在螺线管磁场中弯曲。","3π⁺ + 3π⁻ + π⁰ · π⁰ → γγ"],
 ["Follow the ionization","跟踪电离信号","The vertex detector and drift chamber sample the charged paths. Axial wires constrain curvature. Stereo wires add information along the beam axis. Photons leave no charged tracks.","顶点探测器和漂移室沿带电粒子的路径留下记录。轴向丝约束横向曲率，倾斜丝补充沿束流方向的位置信息。光子不会留下带电径迹。","VD · DC · 0.6 T"],
 ["Measure time and energy","记录时间与能量","Aerogel counters respond above their Cherenkov threshold. Scintillators time the charged particles. The photons make showers in the liquid-krypton barrel and a CsI endcap.","气凝胶计数器响应超过切伦科夫阈值的粒子。闪烁体记录通过时间。两个光子分别在液氪桶部和碘化铯端盖产生电磁簇射。","ATC · TOF · LKr · CsI"],
 ["Build a single event","把信号组装成事例","A timing coincidence starts the trigger. Tracking and calorimeter information confirm it. Readout fragments carrying the same event number arrive separately and are assembled together.","时间符合启动初级触发，跟踪和量能信息进一步确认。带有同一事例编号的读出片段先后到达，收齐后组装为一条完整的事例记录。","KEDR · DAQ"],
 ["Recover tracks and photons","重建径迹与光子","Fit curvature and pitch to the recorded hits. Pair two neutral energy clusters and calculate their invariant mass. A value near 135 MeV/c² is consistent with a neutral pion.","从记录的击中位置拟合曲率和螺距。将两个中性能量簇配对，用能量和夹角计算不变质量。接近 135 MeV/c² 的结果与中性 π 介子相符。","m²γγ = 2E₁E₂(1 − cos θ) · c = 1"],
 ["Scan seven beam energies","逐点扫描七组能量","Collect many events at each energy. Subtract the estimated background and divide by integrated luminosity. Each point gives a visible cross section. The counts here are synthetic.","在每个能量点积累大量事例。扣除估计的本底，再除以积分亮度，得到可见截面。图中七组计数均为合成数据。","σᵥᵢₛ = (N − Nᵦ) / ∫L dt"],
 ["Locate the Υ(1S) resonance","拟合 Υ(1S) 共振峰","The trial mass shifts the predicted line. Residuals compare it with all seven points. The fitted mass uses the collision energy W ≈ 2E. Beam energy spread broadens the observed peak.","调整质量假设时，预测曲线随之移动。用残差比较七个能量点与曲线，按质心能量 W ≈ 2E 求出质量。束流能散也会使观测峰变宽。","Υ(1S) · σW ≈ 4.85 MeV"]];
const pair=(en,zh)=>({en,zh});
export const v4Chapters=STAGES.map((s,i)=>{const [en,zh,a,b,m]=info[i];return {...s,title:pair(en,zh),copy:pair(a,b),metric:pair(m,m)};});
export const v4Sources=[["BINP · optics","https://v4.inp.nsk.su/vepp4/lattice.html"],
 ["VEPP-5 · IPAC 2025","https://inspirehep.net/files/bc5bac780e6bf9f4170e1c9a75e15345"],
 ["VEPP-5 · K-500","https://proceedings.jacow.org/ipac2017/papers/wepik026.pdf"],
 ["VEPP-3","https://v4.inp.nsk.su/vepp3/index.en.html"],
 ["VEPP-3 → VEPP-4M","https://sciencejournals.ru/view-article/?a=Pribory1906021Karpov&j=pribory&n=1&v=0&y=2020"],
 ["IBIC 2024 · THP61","https://proceedings.jacow.org/ibic2024/pdf/THP61.pdf"],
 ["KEDR · DC","https://kedr.inp.nsk.su/DETECTOR/DC/index_eng.html"],
 ["IPAC 2025 · MOPM115","https://proceedings.jacow.org/ipac2025/pdf/MOPM115.pdf"],
 ["BINP · 2024","https://www.inp.nsk.su/images/pdf/annuals/BINP-Annual-Report-2024.pdf#page=17"],
 ["KEDR · 2026-11-12","https://kedr.inp.nsk.su/~suharev/E/E3.php?from=1794416400&to=1794502800&status=1&emin=4710&emax=4750&vepp=4"]];
export const v4Notes=pair(
 'The sequence illustrates the 2024 one-on-one Υ(1S) scan. The November 2026 record establishes beam-energy measurements only. The main orbit follows a published BINP lattice. Transfer optics and elevations are approximate. Component widths, transverse offsets, bunch size and time are magnified independently. The angular distribution is reduced to an up/down comparison. Trigger delays and eight logical readout groups are illustrative. The collision, scan points and counts are synthetic. The fit includes a simplified radiation tail and an assumed collision-energy spread of 4.85 MeV. This spread is distinct from the natural width and the fitted mass uncertainty.',
 '导览参考 2024 年正负电子各一束的 Υ(1S) 扫描。2026 年 11 月的记录仅确认开展过束能测量。主环轨道依据 BINP 公开光学表构建，输运光学和高程部分按图估算。元件横向尺寸、轨道分离量、束团大小和时间分别缩放。激光极化测量将二维分布简化成上下比较。触发延迟和八组逻辑读出仅作示意。对撞事例、扫描点和计数均为合成数据。拟合采用简化的辐射尾和 4.85 MeV 质心能散。能散、粒子自然宽度和拟合质量的不确定度是不同物理量。');
export function v4Camera(stage,local=0,aspect=1.5,current){
 const s=current||transportState(stage,local),f=s.progress,shrink=Math.max(1,1.40/Math.max(.5,aspect));
 let target=s.focus,offset=[1.8,1,.33];
 const focus=(a,b)=>{target=a;offset=b;};
 if(stage==='overview'){focus([0,-3,40],mul([.67,.74,.075],Math.max(238,338/aspect)));}
 if(stage==='gun'){offset=[1.11,.48,.12];}
 if(stage==='bypass'){
  const wide=smooth((f-.07)/.21)*(1-smooth((f-.44)/.115));
  const tail=smooth((f-.67)/.13);
  offset=mix([1.13,.53,.12],[-2.43,2.4,.4],tail);
  offset=mix(offset,[.26,6.2,2.6],wide);
 }else if(stage==='damping'){
  const wide=smooth((f-.09)/.28);
  target=mix(s.focus,L.DR.center,wide);offset=mix([3.18,2.15,.84],[13,13.7,1.86],wide);
 }else if(stage==='k500'){
  const u=smooth((f-.085)/.21)*(1-smooth((f-.72)/.28));
  offset=mix([4.94,3.8,1.7],[22.3,9.3,4.4],u);
 }else if(stage==='v3-injection'){offset=[2.5,2.7,.71];}
 else if(stage==='v3-ramp'){focus(L.V3.center,[23.4,24,2.7]);}
 else if(stage==='pulse-line'){offset=mix([4.5,4.2,1.6],[18.6,13.7,2.3],smooth(f/.23)*(1-smooth((f-.74)/.26)));}
 else if(['e-injection','p-injection'].includes(stage)){
  const sign=stage==='e-injection'?1:-1;offset=mix([3.2,8.2,6.6],[-sign*.74,1.6,2.41],smooth((f-.42)/.55));
 }else if(stage==='conversion'){
  const u=smooth((f-.175)/.182);
  const out=smooth((f-.58)/.29);
  target=mix(s.focus,L.target,u*(1-out));
  offset=mix([5.7,4.95,1.54],mix([.54,.079,.017],[1.24,.34,.04],out),u);
 }else if(stage==='capture'){offset=mix([1,.6,.18],[3.77,3.29,.87],smooth(f/.38));}
 else if(stage==='p-transfer'){
  const u=smooth((f-.05)/.23)*(1-smooth((f-.82)/.18));
  target=mix(s.focus,L.DR.center,1-smooth((f-.13)/.13));
  offset=mix(mix([13.5,14,1.8],[5.2,5.1,2.8],smooth(f/.52)),[42,46,5.7],u);
 }else if(stage==='separation'){
  const a=s.closeIP,b=s.closeTech;
  target=mix(mix(M.center,M.ip,a),M.technical,b);
  offset=mix([.2,138,59],[.5,1.56,6.5],a+b);
 }else if(stage==='rf'){
  const wide=smooth((f-.39)/.105)*(1-smooth((f-.51)/.105));
  target=mix(s.focus,M.technical,wide);offset=mix([.48,1.64,2.23],[1,21,21],wide);
 }else if(stage==='ramp'||stage==='polarization'){
  const a=s.detail||0;
  focus(mix(M.center,M.at(s.beams[0].s-2.65),a),mix([2,142,60],[1.6,4.7,9.3],a));
 }else if(stage==='merge'){focus(M.ip,mix([-5.3,4.7,6.4],[-1.02,.58,1.19],smooth((f-.69)/.31)));}
 else if(['laser','compton','gem','depolarize'].includes(stage)){({target,offset}=spinCamera(stage,f));}
 else if(['collision','tracking','showers','trigger','reconstruction','scan','mass'].includes(stage)){
  const shots={collision:[-.72,.59,.87],tracking:[-1.35,1.12,1.3],showers:[-2.25,1.78,2.77],trigger:[-4.1,3.8,5.25],reconstruction:[-2.9,.97,.94],scan:[-5,6,9],mass:[2,142,60]};
  focus(stage==='mass'?M.center:M.ip,shots[stage]);
 }
 return {target,position:add(target,mul(offset,stage==='overview'?1:shrink)),stage,local};
}
export function moveV4Camera(camera,target,view,dt){
 const prior=camera.userData.v4View;
 if(prior?.stage===view.stage&&Math.abs(view.local-prior.local)<.55){
  const shift=sub(view.target,prior.target);
  camera.position.fromArray(add(camera.position.toArray(),shift));target.fromArray(add(target.toArray(),shift));
 }
 camera.userData.v4View=view;
 const w=1-Math.exp(-Math.max(.001,Math.min(.12,dt))*6.15);
 target.fromArray(mix(target.toArray(),view.target,w));camera.position.fromArray(mix(camera.position.toArray(),view.position,w));
}
