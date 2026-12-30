import {XIL as G,endStages,visibility,intensity,idealWidth} from './sls-end.js';
const rows=[
 ['Extreme ultraviolet at XIL-II','XIL-II 的极紫外光','The U70 undulator supplies an intense band around 13.5 nm. The lithography branch keeps a range of wavelengths around that centre. The purple colour makes the invisible light visible.','U70 波荡器产生以 13.5 nm 为中心的强光。光刻支路保留中心波长附近的一段带宽。紫色用来标示人眼看不到的极紫外光。','13.5 nm'],
 ['Define the beam','限定入射范围','Follow the centre of the light cone through the front end. The blades intercept the outer rays and limit the illumination on the first mirror.','沿光锥中心穿过前端。光阑挡住外侧射线，限定第一面镜上的照明范围。','EUV'],
 ['Focus with a toroid','环面镜聚焦','The nickel-coated M1 turns the light by 5°. Curvatures in two directions form an image of the source at a pinhole downstream. The ray envelope is enlarged.','镀镍的 M1 将光束偏转 5°。镜面在两个方向上的曲率使光源成像于下游针孔处。图中放大了光束包络。','M1'],
 ['Set the direction','调整出光方向','The next mirror is flat. A 12° deflection sets the direction towards the pinhole. The choice of nickel or carbon changes the spectral response.','下一面平面镜将光束偏转 12°，指向针孔。选用镍或碳反射面会改变可反射的光谱范围。','M2'],
 ['Suppress the harmonics','抑制高次谐波','Higher harmonics accompany the undulator fundamental. Three ruthenium surfaces in M3 reflect the EUV band while attenuating shorter wavelengths. Orange marks rejected rays.','波荡器基频光还伴有高次谐波。M3 中的三块钌反射面保留极紫外工作波段，并削弱更短的波长。橙色表示被抑制的光。','M3 · Ru'],
 ['Restore the axis','回到原来的光轴','At grazing angles of 7°, 14° and 7°, the middle surface reverses the first turn and the final one restores the axis. This filter assembly can retract.','三次掠入射角依次为 7°、14°、7°。中间镜把偏转方向反过来，第三面镜让光束回到原轴。整个滤光组件可移出。','7° · 14° · 7°'],
 ['Meet the pinhole','光束会聚至针孔','The source image forms about 22 m from the undulator. The aperture plate is placed here to select a small, well-defined source for the two gratings.','距波荡器约 22 m 处形成光源的像。把孔板放在这里，可以为后面的两片光栅选出尺寸明确的小光源。','Ph0'],
 ['Filter the wavefront','筛选波前','The gold rim identifies the selected hole. Outer rays stop at the foil, while light from the accepted source area continues into the vacuum line.','金色圆环标出选中的针孔。外侧光被薄片挡住，穿过孔径的部分进入后续真空管路。','100 µm'],
 ['Change the aperture','选择孔径','A plate provides several pinhole sizes. Watch a comparison from 100 to 50 µm. A smaller effective source improves mutual coherence across the two grating windows at the cost of flux.','孔板提供多种孔径。这里连续对比 100 至 50 µm。有效光源越小，两片光栅间的互相干性越好，通光量也会下降。','50 µm'],
 ['A secondary source','把针孔当作次级光源','The expanding field now originates from a small area. Keep track of the 12 m from this plane to the mask. Source diameter and distance both affect fringe visibility.','把范围很小的孔面视为次级光源。从这里到掩模还有 12 m。光源直径和传播距离都会影响条纹可见度。','12 m'],
 ['Choose the exposure branch','选择曝光支路','The drop-in grating is above the beam. In this position light continues towards lithography. Inserting the grating instead selects a narrow band for a separate metrology instrument.','切换光栅位于光束上方，光继续射向光刻站。将光栅插入光路，可选出窄波段，通往另一台计量仪器。','EUV-IL'],
 ['Illuminate both windows','同时照亮两个窗口','After the pinhole, the beam expands to millimetre scale. A pair of small openings within this footprint receives light from the same effective source.','针孔后的光束逐渐扩展至毫米尺度。足迹内的两个小窗口受到同一次级光源照明。','Ph0 → mask'],
 ['Face the wafer','面对晶圆','Inside the vacuum chamber, a two-axis stage aligns a coated wafer behind the transmission mask. The separation is adjustable along the light path.','真空腔内，双轴台让涂有光刻胶的晶圆与透射掩模对准。掩模到晶圆的间距可沿光路调整。','EUV-IL'],
 ['Find the grating pair','找到成对光栅','The mask contains two grating windows on a thin silicon nitride membrane. The enlarged stripes locate one pair. The next step resolves the nominal groove spacing.','氮化硅薄膜上有两个光栅窗口。放大的条纹标出一对光栅，下一步能分辨单根栅线的标称间距。','G₁ + G₂'],
 ['Resolve one pitch','分辨光栅周期','In this example the mask repeats every 64 nm. The grating lines run parallel to the electric field. Diffraction occurs perpendicular to the lines.','这一对掩模光栅每 64 nm 重复一次。栅线与电场方向平行，衍射发生在垂直于栅线的方向。','p = 64 nm'],
 ['Shield the centre','遮住中心直通光','A nickel stop blocks the path directly between the gratings. The central part of the wafer can now receive light diffracted in from the two sides.','两片光栅之间的镍挡光层遮住中心直通光。来自两侧光栅的衍射光可以在晶圆中央相遇。','Ni'],
 ['Separate order zero','分开零级光','Follow light transmitted straight through each grating. These two zero orders strike the wafer away from the intended interference field.','先看直接穿过两片光栅的光。这两束零级光打在目标干涉区两侧。','m = 0'],
 ['Bring first orders together','让正负一级光相遇','The lower grating sends its +1 order up, and the upper grating sends its −1 order down. At normal incidence, sin θ = λ/p gives the angle of each beam.','下方光栅的正一级向上，上方光栅的负一级向下。正入射时，每束光的衍射角满足 sin θ = λ/p。','m = ±1'],
 ['Set the overlap distance','让两束光对准晶圆','The example uses a 3 mm gap. Each grating centre lies h tan θ from the axis. Changing the gap shifts the overlap relative to the wafer.','示例选用 3 mm 间隙。每片光栅中心离光轴的距离为 h tan θ。改变间隙，交叠区与晶圆的相对位置也会改变。','h = 3 mm'],
 ['Enter the overlap','进入交叠区','Move from the millimetre gap into a patch a few hundred nanometres across. The coloured marks will now represent wavefronts arriving from opposite sides.','从毫米尺度的间隙放大到几百纳米宽的区域。接下来，两种颜色标出从两侧倾斜入射的波前。','µm → nm'],
 ['Watch two wavefronts','观察两列波前','Each coloured line traces a crest. Both families move toward the film. Their transverse directions are opposite and their electric fields share the same polarization.','每条彩线代表一个波峰。两组波峰都向膜面前进，横向传播方向相反，电场偏振方向相同。','E₁ · E₂'],
 ['Add the fields','叠加两束光的电场','The white trace adds the two oscillating fields. Near a bright fringe they reinforce each other. The film responds to intensity averaged over many cycles.','白线显示两个振荡电场之和。在亮纹位置，两个电场相互加强。光刻胶响应许多周期内的平均光强。','E₁ + E₂'],
 ['Move from bright to dark','从亮纹移到暗纹','Move 16 nm across the surface. The relative phase changes by π, so the fields of two ideal equal beams cancel at the next dark fringe.','沿表面移动 16 nm，相位差改变 π。在下一个暗纹位置，两束等强理想光的电场相互抵消。','Δφ = π'],
 ['Measure the fringe spacing','量出条纹周期','The transverse wave vectors have opposite signs. Their difference is 4π/p, so the intensity repeats after p/2. A 64 nm mask pitch produces 32 nm fringes.','两束光的横向波矢符号相反，差值为 4π/p。光强每隔 p/2 重复一次。64 nm 掩模周期形成 32 nm 条纹。','P = p/2'],
 ['Change the wavelength','改变照明波长','Within a 4% band the diffraction angle changes with wavelength. In the common overlap of plane waves, λ/(2 sin θ) stays at 32 nm. The overlap of two 144 µm illuminated strips narrows away from the central wavelength.','在 4% 带宽内，衍射角随波长变化。在平面波共同覆盖的区域，λ/(2 sin θ) 仍为 32 nm。偏离中心波长时，两条 144 µm 宽照明带的有效重叠区变窄。','Δλ/λ ≈ 4%'],
 ['Open the source aperture','增大光源孔径','Different parts of a finite source can produce displaced fringes. In the uniform circular source model, widening the pinhole washes out contrast without changing pitch.','有限光源上不同位置产生的条纹可能彼此错开。按均匀圆形光源近似，开大针孔会降低反差，周期仍保持不变。','50 → 100 µm'],
 ['Recover the contrast','恢复条纹反差','Return to the 50 µm opening. The dark bands deepen as mutual coherence increases. Visibility is the difference between peak and valley divided by their sum.','回到 50 µm 孔径。随着互相干性提高，暗纹更暗。可见度等于峰谷之差除以峰谷之和。','V'],
 ['Integrate the exposure','累积曝光','The sinusoidal light pattern deposits different doses along the film. In this illustrative negative-tone response, sufficiently exposed regions persist after development.','正弦光强分布使胶层各处累积的曝光量不同。这里采用负性胶响应示例，曝光达到阈值的区域会在显影后保留。','D ∝ I × t'],
 ['Reveal the relief','显出立体条纹','Low-dose regions recede. Raised lines remain around the intensity peaks. The model adds small edge variations and uses a 25 nm film for scale.','低剂量区逐渐退去，亮纹附近留下凸起线条。模型加入细小边缘起伏，用 25 nm 胶层表示厚度。','25 nm'],
 ['Separate width from pitch','区分线宽与周期','Vary the mean exposure in the threshold model. Each line widens or narrows while its centre stays close to the same intensity maximum.','在阈值模型中改变平均曝光量。线条会变宽或变窄，中心仍靠近原先的光强峰。','CD'],
 ['Scan the printed pattern','扫描成像','A synthetic scanning electron microscope view replaces the surface relief at the same coordinates. Scan across and along the lines to build a grayscale image.','在同一组坐标上，用模拟扫描电镜图呈现起伏的表面。从线的一端逐列采样，拼出灰度图。','SEM'],
 ['Locate the edges','定位边缘','Interpolate where the grayscale crosses the chosen threshold. Two neighbouring crossings of opposite slope bracket each raised line.','在灰度跨过所选阈值的位置做插值。相邻的一升一降两个交点夹出一条凸线。','I = 0.49'],
 ['Find the fundamental','寻找基频','Average the image along the lines and examine its Fourier amplitudes. The strongest nonzero component gives the approximate number of repeats in a 320 nm field.','沿栅线方向平均灰度，查看傅里叶幅度。最强的非零频率分量给出 320 nm 视场中大致有几个周期。','DFT'],
 ['Refine the spacing','精测中心距','Use only complete lines. Fit their measured centres against successive indices. The slope estimates the pitch independently of the Fourier-bin spacing.','只用完整的线条。把测得的中心位置对连续序号做线性拟合，斜率给出周期估计，精度不受离散频率间隔直接限制。','P'],
 ['Measure the width','测量线宽','Trace the central line between its two crossings. Individual widths fluctuate around the mean of all complete lines in the image.','沿中心线条的截面从上升沿量至下降沿。单次截取的宽度在所有完整线条的平均宽度附近波动。','CD'],
 ['Trace the roughness','追踪边缘粗糙度','Subtract each edge’s mean position, then pool the residuals. Three times their standard deviation is a simple line-edge roughness estimate that includes simulated image noise.','减去每一条边缘各自的平均位置，再汇总残差。三倍标准差给出简化的边缘粗糙度估计，其中包含模拟图像噪声。','LER · 3σ'],
 ['Check the prediction','核对预测','Compare the recovered pitch with half the mask period. This measurement comes from a synthetic image. Feature width and edge roughness depend on the chosen film and imaging model.','把反演周期与掩模周期的一半比较。测量来自合成图像。特征线宽与边缘粗糙度还取决于所选胶层响应和成像模型。','64 → 32 nm']
];
export const endText=Object.fromEntries(endStages.map((k,i)=>[k,rows[i]]));
export function endReading(id,s,l){
 const {i,s:x,u,w,rd,v,dose,contrast,row,fit:a,angle}=s;
 const E=[l('Central energy','中心能量'),G.energy.toFixed(2)+' eV'],L=[l('Wavelength','波长'),w.toFixed(2)+' nm'];
 const H=[l('Pinhole','针孔直径'),rd.toFixed(0)+' µm'],W=[l('Visibility','可见度'),v.toFixed(3)];
 const F=[l('Pitch','条纹周期'),'32 nm'],A=[l('Angle','衍射角'),(angle*180/Math.PI).toFixed(2)+'°'];
 const D=[l('Mean dose','相对平均剂量'),dose.toFixed(3)];
 const width=[l('Width','线宽'),a.width.toFixed(2)+' nm'],period=[l('Fitted pitch','拟合周期'),a.period.toFixed(2)+' nm'],ler=[l('Edge 3σ','边缘 3σ'),a.edge3.toFixed(2)+' nm'];
 if(i<=6)return [[l('Distance','光程'),x.toFixed(2)+' m'],E,L];
 if(i<=9)return [H,[l('To mask','到掩模'),'12 m'],W];
 if(i<=13)return [L,[l('At mask','掩模位置'),'34 m'],[l('Gap','间隙'),'3 mm']];
 if(i<=19)return [[l('Grating','光栅周期'),'64 nm'],A,[l('Separation','光栅中心距'),(G.offset*2000).toFixed(3)+' mm']];
 if(i<=23)return [[l('Position','位置'),u.toFixed(1)+' nm'],[l('Intensity','相对光强'),intensity(u).toFixed(2)],F];
 if(i===24)return [L,A,[l('Overlap','重叠宽度'),(s.overlap*1e6).toFixed(1)+' µm']];
 if(i<=26)return [H,W,F];
 if(i<=29)return [D,[l('Model width','模型线宽'),idealWidth(dose||.0001).toFixed(1)+' nm'],F];
 if(i<=31)return [[l('Column','列'),row+1+' / 64'],[l('Pixel spacing','横切采样'),'1 nm'],[l('Field','视场'),'320 nm']];
 if(i===32)return [[l('Bins','频点'),s.bins+' / 40'],[l('Peak index','当前峰值序号'),String(s.best)],[l('Coarse pitch','周期初估'),(320/s.best).toFixed(1)+' nm']];
 if(i===33)return [[l('Centres','中心数'),s.used+' / 9'],[l('Intercept','截距'),s.origin.toFixed(3)+' nm'],[l('Fitted pitch','拟合周期'),s.slope.toFixed(3)+' nm']];
 if(i===34)return [[l('Span','标记跨度'),(u-s.left).toFixed(2)+' nm'],[l('Local width','局部线宽'),(s.right-s.left).toFixed(2)+' nm'],[l('Mean width','平均线宽'),a.width.toFixed(2)+' nm']];
 return [period,width,ler];
}
