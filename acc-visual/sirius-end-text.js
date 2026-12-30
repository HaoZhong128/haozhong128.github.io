import {SR as G,endStages,disperser,xLines} from './sirius-end.js';
const rows=[
 ["Vertical polarization at Sirius","Sirius 的垂直偏振光","The 3 GeV ring feeds CARNAÚBA from a vertically polarizing undulator. The experiment follows its hard X-rays to a garnet grain doped with europium and terbium.","Sirius 的 3 GeV 储存环通过垂直偏振波荡器为 CARNAÚBA 供光。跟随这束硬 X 射线去观察一颗掺铕和铽的石榴石晶粒。","VPU"],
 ["Check the photon axis","检查光轴","The front-end diagnostics follow the beam position. A change in the direction at the source can move the spot far downstream.","前端诊断装置跟踪光束位置。光源处微小的方向变化，也可能使远处的光斑发生位移。","CARNAÚBA"],
 ["Set the angular acceptance","限定接收角","Two pairs of blades define the admitted angular range and limit the power that reaches the optics.","两对叶片分别限定水平与竖直方向的接收角，并控制后续光学元件承受的热功率。","Slits"],
 ["Focus sideways","水平方向聚焦","The first side-reflecting mirror has a fixed cylindrical curvature. It begins to focus the horizontal fan towards a secondary source.","第一块侧向反射镜具有固定的柱面曲率。它让水平光扇逐渐收拢，在下游形成次级光源。","MH1"],
 ["Form a secondary source","形成次级光源","A source image forms near 54 m. Rays leaving the same source point come back together in the horizontal plane. Ray separation is enlarged.","距源约 54 m 处形成一个源像。从同一个源点出发的光线在水平面内重新会聚。图中放大了光线间距。","54 m"],
 ["Define the source width","限定次级光源宽度","The secondary source aperture selects a narrow central region. Narrowing it improves transverse coherence at the expense of flux.","次级光源光阑截取源像中心。缩窄开口可提高横向相干性，同时损失一部分通量。","SSA"],
 ["Restore the direction","恢复原传播方向","The second, flat mirror reflects the beam sideways again. The outgoing axis now runs parallel to the original direction with a horizontal offset.","第二块平面镜再次侧向反射光束。出射光与原方向平行，位置沿水平方向偏移。","MH2"],
 ["Reach the satellite building","进入远端实验楼","A long transport section links the secondary source to the satellite building, where the monochromator and the two experimental stations are located.","长距离传输段把次级光源接到远端实验楼，那里布置着单色器和两座实验站。","CARNAÚBA"],
 ["Select the four-bounce path","选择四次反射光路","Two channel-cut Si(111) crystals select a narrow energy band. Here the monochromator is inserted for the 10 keV experiment.","两块沟道切割的 Si(111) 晶体选择窄能带。本例把单色器移入光路，用于 10 keV 实验。","4CM"],
 ["Reflect twice in one crystal","在同一晶体内反射两次","The beam diffracts from the parallel walls of the first silicon channel. The two reflections leave the selected beam parallel but displaced.","光束在第一块硅晶体沟道的两面平行晶面上衍射。两次反射后，选出的光束方向不变，位置发生平移。","Si (111)"],
 ["Undo the offset","抵消沟道偏移","The second channel is reversed. Its two Bragg reflections cancel the displacement from the first pair and bring the beam back onto the transport axis.","第二个沟道反向布置。后两次布拉格反射抵消第一次平移，让光束回到传输轴。","4 × Bragg"],
 ["Fix the excitation energy","固定激发能量","Four reflections narrow the transmitted spectrum. Each reflection uses an illustrative 2 eV wide Gaussian response at half maximum. All raster points use 10 keV illumination.","四次反射逐步压窄能谱。这里假设单次反射具有半高全宽 2 eV 的高斯响应，扫描时各点均用 10 keV 照明。","10 keV"],
 ["Set the final aperture","设定末级光阑","The entrance slit selects rays that fit on the final pair of focusing mirrors. Its opening controls the available numerical aperture.","入口狭缝选取能落到末级镜对上的光线。它的开口决定可用的数值孔径。","KB"],
 ["Focus vertically","竖直聚焦","The first elliptical mirror focuses vertically. Its focal distance is about 0.8 m in the TARUMÃ layout.","第一块椭圆镜在竖直方向聚焦。按照 TARUMÃ 的布置，它距焦点约 0.8 m。","KB-V"],
 ["Bring both axes to focus","两方向共焦","The horizontal mirror completes the focus at the same point. The final beam can probe a submicrometre region on the sample.","水平镜把另一个方向也聚到同一点。最终光束可以探测样品上亚微米尺度的局部区域。","KB-H"],
 ["One point, two measurements","同一点的两种测量","The X-ray fluorescence detector identifies elements. The visible-light optics collect emission from the excited sample. An enclosure keeps ambient light out.","X 射线荧光探测器辨认元素，可见光收集系统记录样品受激发出的光。暗箱阻挡环境光进入。","TARUMÃ"],
 ["A grain in glass","玻璃中的石榴石晶粒","Zoom to the edge of a YAGG garnet grain in a glass matrix. Eu³⁺ and Tb³⁺ ions occupy sites in the host. Colours label the two species.","镜头进入玻璃基体中一颗 YAGG 石榴石晶粒的边缘。Eu³⁺ 和 Tb³⁺ 占据基质中的离子位置，颜色用于区分两类离子。","YAGG"],
 ["Excite a small volume","激发微小区域","The focused X-rays select a small volume. The sample stage moves under the beam so that different locations are recorded in sequence.","聚焦 X 射线选中微小体积。样品台在固定光束下移动，依次测量各个位置。","10 keV"],
 ["Open an inner-shell vacancy","产生内层空穴","A 10 keV photon can eject an L-shell electron from either rare-earth element. The atom is left with a core vacancy.","10 keV 光子可以从两种稀土元素的 L 壳层击出电子，原子内层留下一个空穴。","L₃"],
 ["Emit a characteristic X-ray","发射特征 X 射线","An outer electron fills the vacancy. An Lα₁ photon can carry away 5.846 keV for Eu or 6.273 keV for Tb. This path follows one photon entering the detector.","外层电子填补空穴。铕和铽的 Lα₁ 光子能量分别约为 5.846 keV 和 6.273 keV。这里跟随一颗射入探测器的光子。","Lα₁"],
 ["Drift charge to the anode","电荷漂移到阳极","Follow one Eu photon to just one of four silicon drift detector elements. Electrons drift toward its anode. The collected pulse height measures the photon energy.","沿一颗铕荧光光子进入四单元硅漂移探测器中的一个单元。吸收光子后，电子向阳极漂移。收集到的脉冲高度反映光子能量。","SDD"],
 ["Sort pulses by energy","按能量分类","Accumulate many X-ray events into an energy spectrum. Nearby L lines overlap, so fitting a group of lines is more robust than reading a single channel.","把多次 X 射线事件按能量累积成谱。相邻 L 系谱线会有重叠，拟合一组谱线比只读一个通道更稳健。","XRF"],
 ["Follow the deposited energy","追踪沉积能量","A second pathway starts with electronic excitations in the material. Part of the deposited energy can populate excited states of the rare-earth ions. Other pathways produce heat.","另一条路径始于材料中的电子激发。部分沉积能量可以使稀土离子进入激发态，另一些过程则转化为热。","e⁻ + h⁺"],
 ["The europium band","铕的光学谱带","The Eu³⁺ transition from ⁵D₀ to ⁷F₁ gives a strong feature near 595 nm in this garnet. Its optical photon carries only about 2.08 eV.","这类石榴石中的 Eu³⁺ 从 ⁵D₀ 跃迁到 ⁷F₁，在约 595 nm 处产生强峰。相应光子的能量只有约 2.08 eV。","595 nm"],
 ["The terbium band","铽的光学谱带","The Tb³⁺ transition from ⁵D₄ to ⁷F₅ contributes near 545 nm. The two optical bands reveal which ions emit light in the excited volume.","Tb³⁺ 从 ⁵D₄ 跃迁到 ⁷F₅，在约 545 nm 处产生绿光。两条光学谱带可以区分受激区域内的发光离子。","545 nm"],
 ["Collect visible light","收集可见光","A small part of the emitted light falls within the collection cone. The collection efficiency affects the measured intensity.","发出的光只有一部分落在收集光锥内。光学系统的收集效率会影响记录到的强度。","XEOL"],
 ["Separate wavelengths","分开不同波长","The model spectrometer directs collected light onto a diffraction grating. Different wavelengths leave at different angles.","示例光谱仪把收集到的光引到衍射光栅。不同波长的光沿不同角度出射。","Grating"],
 ["Build the optical spectrum","建立可见光谱","The detector array converts those angles to wavelength channels. At each sample position we now have an X-ray spectrum and a separate optical spectrum.","线阵将出射角转换为波长通道。至此，每个样品位置都有一条 X 射线谱和一条独立的光学谱。","λ"],
 ["Scan a 50 µm field","扫描 50 微米视场","The stage visits 25 rows of 25 points in alternating directions. A 2 µm pixel pitch samples the region around the crystal edge.","样品台逐行往返扫描 25 行，每行 25 个点。用 2 µm 的像素间距采样晶粒边缘附近的区域。","625 points"],
 ["Keep both spectra per point","每个位置保留两条谱","Each map pixel has two additional coordinates available for analysis, X-ray energy and optical wavelength. Compare the same location in both records.","每个像素另外保留两个可分析的谱坐标，分别为 X 射线能量和光学波长。可以在两种记录中对照同一个位置。","XRF + XEOL"],
 ["Correct the readings","校正读数","Subtract a background estimate, then divide by detector sensitivity and the beam monitor. A change in illumination should not look like a change in composition.","扣除估计背景后，再除以探测器响应和入射监视器读数，减小照明强度变化对成分判断的影响。","I₀"],
 ["Separate the spectral contributions","分离重叠谱线","Fit Eu and Tb reference shapes with non-negative coefficients. Fit the X-ray and optical spectra independently because their weights need not match.","用非负系数拟合铕和铽的参考谱形。两类信号的权重未必相同，因此分别拟合 X 射线谱与可见光谱。","Eu + Tb"],
 ["Map the X-ray signals","绘制元素信号图","Red and blue encode fitted Eu and Tb X-ray fluorescence. Both signals are strong in the grain. The colours show relative signals. Absolute concentrations require calibration.","红色和蓝色分别代表拟合出的铕、铽 X 射线荧光强度。晶粒内两种信号都较强。图中颜色表示相对信号，不能直接读成绝对浓度。","XRF"],
 ["Map the emitting centres","绘制发光中心分布","The optical map uses red for the Eu band and green for the Tb band. In this synthetic grain, a region with abundant Eu emits less light than its neighbours.","光学图用红色表示铕发光、绿色表示铽发光。在这颗模拟晶粒中，有一区域铕信号很强，发光却比周围弱。","XEOL"],
 ["Compare the same pixel","对照同一像素","Registration comes from the shared stage coordinates. The map switches from the optical channels to XRF and back. Compare the same Eu pixel in both.","利用同一套样品台坐标配准。地图由光学信号切换到 X 射线荧光，再回到光学信号。注意同一像素处铕的两种读数。","XRF × XEOL"],
 ["Normalize emission locally","对发光强度做局部归一化","Divide Eu optical intensity by Eu X-ray fluorescence only where the elemental signal is reliable. Dark masked pixels have insufficient signal. The ratio is a relative diagnostic.","在元素信号足够可靠的位置，用铕的可见光强度除以铕的 X 射线荧光。暗色遮罩标出低信号像素。比值只用于相对比较。","XEOL / XRF"],
 ["Trace a line across the grain","横切晶粒观察差别","Follow the same row in both channels. A dip in optical emission while X-ray fluorescence remains strong can point to local changes in light production or collection.","沿同一行比较两通道。若 X 射线荧光仍强而光学信号出现低谷，可进一步检查局部发光过程或光收集条件。","y = 4 µm"],
 ["Separate evidence from interpretation","区分观测与解释","The reported experiment found Eu and Tb emission across the grain. We added a dim region to this synthetic map to show why a second measurement matters. Its cause cannot be identified from a ratio alone.","原实验在晶粒内都观察到了铕和铽的发光。示例特意加入一块发光减弱区，说明为什么需要第二种测量。仅凭比值还无法确定原因。","YAGG"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));
export function endReading(stage,s,l){
 const {i,s:x,data:q,j,row,col,nm}=s,coord=[l('Point','测点'),'('+(2*col-24)+', '+(24-2*row)+') µm'];
 const X=[l('Distance','距光源位置'),x.toFixed(2)+' m'],E=[l('Excitation','激发能量'),'10 keV'];
 const line=j=>[j?'Tb Lα₁':'Eu Lα₁',xLines[j][0].toFixed(4)+' keV'];
 const val=x=>x===null?l('Masked','已遮罩'):x.toFixed(3);
 if(i<=2)return [X,E,[l('Ring energy','电子束能量'),'3 GeV']];
 if(i<=7)return [X,[l('Source aperture','次级光源光阑'),'54 m'],[l('Grazing angle','掠入射角'),'≈ 5 mrad']];
 if(i===11)return [E,['ΔE',s.mismatch.toFixed(2)+' eV'],[l('Transmission','相对透过率'),(s.transmission*100).toFixed(2)+'%']];
 if(i<=10)return [X,E,[l('Bragg angle','布拉格角'),(G.theta*180/Math.PI).toFixed(2)+'°']];
 if(i<=15)return [X,[l('Sample','样品位置'),'135 m'],[l('Grazing angle','掠入射角'),'3.9 mrad']];
 if(i<=17)return [E,[l('Dopants','掺杂离子'),'Eu³⁺ + Tb³⁺'],[l('Step','步距'),'2 µm']];
 if(i===20)return [line(0),[l('Active element','响应单元'),'1 / 4'],[l('Drift left','剩余漂移距离'),(2.7*(1-s.t)).toFixed(2)+' mm']];
 if(i===21)return [line(0),line(1),[l('Channels','能道'),s.bins+' / 167']];
 if(i<=19)return [E,line(0),line(1)];
 if(i===22)return [E,['Eu³⁺','595 nm'],['Tb³⁺','545 nm']];
 if(i<=27)return [[l('Wavelength','光学波长'),nm.toFixed(0)+' nm'],[l('Optical photon','光子能量'),(1239.842/nm).toFixed(3)+' eV'],i===27?[l('Model angle','示例衍射角'),(disperser(nm).beta*180/Math.PI).toFixed(2)+'°']:E];
 if(i===28)return [coord,[l('Measured','已测点数'),(j+1)+' / 625'],[l('Field','视场'),'50 × 50 µm']];
 if(i===30)return [coord,['I₀',s.xr.monitor.toFixed(3)],[l('Correction','校正'),s.t<.333?l('Background','背景'):s.t<.667?l('Response','响应'):l('Flux','光通量')]];
 if(i===31&&s.opticFit||i===29&&s.t>=.5)return [coord,['Eu XEOL',val(q.euLight)],['Tb XEOL',val(q.tbLight)]];
 if(i===34||i===36||i===37)return [coord,['Eu XRF',val(q.eu)],['Eu XEOL',val(q.euLight)]];
 if(i<=32)return [coord,['Eu XRF',val(q.eu)],['Tb XRF',val(q.tb)]];
 if(i<=34||i===37)return [coord,['Eu XEOL',val(q.euLight)],['Tb XEOL',val(q.tbLight)]];
 return [coord,[l('Eu ratio','铕强度比'),val(q.euRatio)],[l('Tb ratio','铽强度比'),val(q.tbRatio)]];
}
