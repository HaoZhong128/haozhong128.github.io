import {setup,r56} from './fermi-lines.js';
export const lineText={
 seed1:['Write an energy wave','紫外光写入能量起伏',
  'For this FEL-1 shot the electron energy is 1.32 GeV. A 260.27 nm pulse overlaps the electrons in a planar undulator. Some electrons gain energy and others lose it according to their position within the optical cycle.',
  '这次 FEL-1 脉冲的电子能量取 1.32 GeV。波长 260.27 纳米的紫外光在平面波荡器内与电子相遇。处于不同光场相位的电子分别得能或失能，能量沿束团呈周期性起伏。','M1 · 30 × 100 mm'],
 shear:['Shear the phase space','强色散剪切相空间',
  'Four dipoles give electrons of different energies different path lengths. The energy wave winds into thin bands. In the middle, the electron orbit moves aside so that a small mirror can send the second seed straight ahead.',
  '四块弯铁让不同能量的电子走过不同路程。相空间中的能量波被拉成细条纹。电子在磁铁组中部偏离轴线，给第二束紫外光的注入反射镜留出空间。','DS1 · 2.65 mm'],
 seed2:['Bend the fine bands','第二束种子光弯折细条纹',
  'The second UV pulse meets the same electrons in a shorter undulator. It changes their energies again. The fine bands now curve with the phase of the new pulse, but the longitudinal density has hardly changed.',
  '同一批电子在更短的调制器里遇到第二束紫外光。新一轮能量交换使细条纹随光场相位弯曲。此时电子在纵向的位置分布还几乎没有变化。','M2 · 13 × 113 mm'],
 echo:['Recover an echo','弱色散让回声出现',
  'The second magnetic section adds a much smaller shift in arrival time. Parts of different bands now line up at the same phases. The dark bars beside the electrons show where they collect within one seed wavelength.',
  '第二组磁铁只引入较小的到达时间差。不同条纹的局部在相同相位上重合，形成一系列密度峰。电子旁的条形图给出一个种子波长内各处的电子密度。','DS2 · 143 µm'],
 harmonic:['Find the 17th harmonic','寻找第 17 次谐波',
  'Teal bars count electrons. Orange marks show the crests of the 17th Fourier component. At the 17th harmonic, the phases of many electrons line up. A radiator tuned to 260.27 nm divided by 17 can use this density pattern to start coherent emission.',
  '青色柱表示电子密度，橙色短线标出第 17 次谐波的波峰。将相位乘以 17 后，许多电子的贡献同向相加。把辐射器调到种子波长的十七分之一，就能利用这种密度结构产生相干辐射。','260.27 / 17 = 15.31 nm'],
 radiator1:['Radiate from microbunches','微束团相干辐射',
  'Each microbunch launches a wave. At the matched wavelength, the next group emits with the right phase to reinforce it. The upper arrays are cut away so the electron motion and the forward field can be compared.',
  '相邻微束团先后发光。在匹配波长上，后一组电子发出的光与前一组同相增强。剖开上方磁阵后，可对照电子的横向摆动与沿轴向传播的光场。','FEL-1 · 15.31 nm'],
 gain1:['Build up the FEL-1 pulse','沿六段辐射器放大',
  'The new field changes the electron energies, which strengthens the density modulation. Each successive segment amplifies the pulse. As the energy spread grows, the light approaches saturation. The final drift adds no gain.',
  '新产生的光场改变电子能量，进一步加强密度调制。光脉冲在六段辐射器中逐步放大。随着能散增大，增益趋于饱和。末端漂移段不会继续放大。','6 × APPLE-II'],
 tail:['Seed the rear of the bunch','只调制束团靠后的切片',
  'This FEL-2 shot uses 0.90 GeV electrons and a 239.4 nm seed. A short UV pulse overlaps only the rear of the bunch. The front continues through the same magnets without receiving that energy modulation.',
  '这次 FEL-2 运行示例采用 0.90 GeV 电子与 239.4 纳米种子光。短紫外脉冲只覆盖束团靠后的一个切片。前部电子也通过相同磁铁，但没有受到这次能量调制。','FEL-2 · M1'],
 bunch6:['Group the seeded electrons','在束尾形成六倍频微束团',
  'Higher-energy electrons take a shorter route through the first dispersive section. The seeded slice bunches at several harmonics. The first pair of radiators is tuned to the sixth, at 39.9 nm.',
  '高能电子在第一组色散磁铁中走较短的路径。受种子光调制的切片出现多种谐波成分。下游两段辐射器选中第六次谐波，波长为 39.9 纳米。','DS1 · 6 ×'],
 r1:['Make the next seed','用两段辐射器产生新种子',
  'Two APPLE-II segments emit circularly polarized light in this example. They operate at low gain. The amber pulse is already strong enough to seed the next stage, while the front of the electron bunch is still fresh.',
  '这里的两段 APPLE-II 辐射器产生圆偏振光。第一级采用低增益运行，金色光脉冲已足以给下一级作种子。束团前部电子仍保持原来的能散。','R1 · 2 × 42 × 55 mm'],
 fresh:['Let light overtake electrons','光滑向同一束团前部',
  'The first-stage light takes a straight path. Four dipoles make the electrons travel about 60 μm farther. The light advances by 200 fs to the untouched front of the same bunch. The original rear microbunches wash out.',
  '第一级产生的光沿直线传播。四块弯铁让电子多走约 60 微米，光相对电子提前了 200 飞秒，滑到同一束团尚未受扰动的前部。尾部原有的微聚束也逐渐消失。','Δt · 200 fs'],
 m2:['Modulate the fresh slice','用第一级的光调制前部',
  'The 39.9 nm pulse now overlaps the front slice. This APPLE-II module has the same period as R1. Here it acts as a modulator, transferring the phase of that pulse into a new energy wave.',
  '39.9 纳米光脉冲现在与束团前部重合。这一段 APPLE-II 的周期与 R1 相同，但在这里用作调制器。光场的相位在前部电子上写入新的能量起伏。','M2 · 55 mm'],
 bunch3:['Select the third harmonic','选择第三次谐波',
  'A second dispersive section converts energy differences into position shifts. The new slice has a strong third harmonic at 13.3 nm. This is the eighteenth harmonic of the original UV seed.',
  '第二个色散段把前部的能量差转化为纵向位置差。新切片在 13.3 纳米处出现显著的三次谐波成分。这相当于最初紫外种子的第 18 次谐波。','39.9 / 3 = 13.3 nm'],
 r2:['Switch to a shorter period','末级改用更短的磁周期',
  'The final chain has a 35 mm effective period. For this setting the electrons swing vertically. Violet marks the new vertically polarized 13.3 nm field. Some circularly polarized light from R1 continues along the same axis.',
  '末级辐射器的有效周期为 35 毫米。该工况下电子在竖直面内摆动。紫色表示新产生的 13.3 纳米垂直线偏振光，第一级的部分圆偏振光也沿同一轴线继续传播。','R2 · 66 × 35 mm'],
 gain2:['Amplify the short wavelength','放大短波光脉冲',
  'The 13.3 nm field grows rapidly through the six final modules. The long-wavelength pulse coasts through them. The graph compares the growth of the new field with the unchanged reference from R1.',
  '13.3 纳米光脉冲在末级六段波荡器中迅速增强。较长波长的光则直接通过。下图对比了新光脉冲的增长过程与来自第一级的参考光。','R2 · 6 × APPLE-II'],
 twoColour:['Two colours on one axis','两种波长共轴出射',
  'The two pulses share a direction and a common timing reference. In the experiment the 39.9 nm light will write stripes on a surface. The 13.3 nm pulse will read them after an adjustable delay.',
  '两种光脉冲共轴传播，并且共享同一个时间基准。后续实验将用 39.9 纳米光在样品表面写下条纹，再用 13.3 纳米光在可调延迟后读出。','39.9 nm + 13.3 nm']
};
export function lineReading(id,s,l){
 const {bh,h,energy:e,modules}=s;
 const factor=['b'+({3:'₃',6:'₆',17:'₁₇'})[h],bh.toFixed(3)];
 const mod=(n,t,v)=>[[l('Seed','种子光'),v+' nm'],['A'+n,t.toFixed(2)+' σ'],[l('Energy kick','调制峰值'),(e.spread*t).toFixed(0)+' keV']];
 const ds=(B,lambda)=>[['|R₅₆|',(1e6*r56(B,lambda,e.E,e.spread)).toFixed(1)+' µm'],['B',B.toFixed(3)],factor];
 const gain=()=>[[l('Modules crossed','等效通过段数'),modules.toFixed(2)+' / 6'],[l('Active length','有效磁长'),(modules*2.31).toFixed(2)+' m'],['P / Pₛₐₜ',s.gain.toFixed(3)]];
 const undulator=(K,lambda,L)=>[['λᵤ',L+' mm'],['K',K.toFixed(3)],['λ',lambda+' nm']];
 switch(id){
 case 'seed1':return mod('₁',3*s.m1,e.seed);
 case 'shear':return ds(setup.B1*s.b1,e.seed);
 case 'seed2':return mod('₂',3*s.m2,e.seed);
 case 'echo':return ds(setup.B2*s.b2,e.seed);
 case 'harmonic':return [factor,[l('Seed','种子光'),'260.27 nm'],[l('Spacing','谐波周期'),'15.31 nm']];
 case 'radiator1':return undulator(e.rad,e.light,55);
 case 'gain1':case 'gain2':return gain();
 case 'tail':return mod('₁',6*s.m1,e.seed);
 case 'bunch6':return ds(.18*s.b1,e.seed);
 case 'r1':return [[l('R1 modules','R1 辐射段数'),s.r1.toFixed(2)+' / 2'],['Kₓ = Kᵧ',e.r1.toFixed(3)],['λ₁','39.9 nm']];
 case 'fresh':return [[l('Electron delay','电子延迟'),s.delay.toFixed(1)+' fs'],[l('Path excess','额外路程'),s.slip.toFixed(2)+' µm'],[l('Rear b₆','尾部 b₆'),bh.toFixed(3)]];
 case 'm2':return mod('₂',3*s.m2,e.light);
 case 'bunch3':return ds(.39*s.b2,e.light);
 case 'r2':return undulator(e.r2,e.short,35);
 case 'twoColour':return [['39.9 nm','31.07 eV'],['13.3 nm','93.22 eV'],[l('After R2','离开 R2'),(s.x-253.56).toFixed(2)+' m']];
 }
}
