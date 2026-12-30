import {endStages} from './sx-end.js';
const rows=[
 ["One soft X-ray pulse","一束软 X 射线脉冲","Follow a 520 eV pulse leaving the SXFEL SASE undulator. Its wavelength is approximately 2.384 nm.","沿上海软 X 射线自由电子激光 SASE 波荡器出口，跟随一束 520 eV 脉冲。对应波长约 2.384 nm。","SXFEL"],
 ["First gas monitor","第一只气体监测器","The pulse ionizes a small fraction of the monitor gas. Collected charge gives a non-destructive indication of the incident pulse energy.","脉冲使监测气体少量电离。收集的电荷提供入射脉冲能量信息，主体光束继续前进。","GMD 1"],
 ["Reduce the pulse energy","调节脉冲能量","The gas absorbs some photons. The normalized pulse energy decreases exponentially to 36% in this example.","气体衰减器吸收部分光子。示例脉冲能量按指数规律衰减到初始值的 36%。","GAT"],
 ["Check the transmission","核对实际透过率","A second gas monitor reads the transmitted pulse. Comparing both calibrated readings removes much of the shot-to-shot source variation.","第二只监测器读取透过脉冲。比较两只监测器的校准读数，可以减弱光源逐发起伏的影响。","GMD 2"],
 ["Leave the original axis","离开原始轴线","PM1 at 59 m reflects the soft X-rays through 3°. High-energy background continuing straight ahead can then be stopped separately.","59 m 处的 PM1 让软 X 射线转过 3°。继续直行的高能背景可以在另一位置被拦下。","PM1"],
 ["Restore the direction","恢复平行方向","PM2 at 65 m reflects the light back into the original direction. The output is displaced horizontally by approximately 314 mm.","65 m 处的 PM2 把光束转回原方向。出射光与初始光轴的水平距离约为 314 mm。","PM2"],
 ["Read the spectrum in parallel","同时读取光谱","A small variable-line-spacing grating on PM2 disperses a portion of the light onto a CCD. The main reflected order carries the pulse onward.","PM2 上的一小块变线距光栅把部分光色散到 CCD。主要的零级反射光继续前进。","VLS"],
 ["Four jaws","四片狭缝","At 70 m, two horizontal and two vertical jaws limit the angular acceptance of the downstream optical system.","70 m 处的两片水平挡片和两片垂直挡片共同限定下游光学系统的接收角。","70 m"],
 ["Choose direct transport","选择直通支路","The monochromator optics and switching mirror ECM5 remain clear. The broad pulse goes directly to the coherent scattering and imaging station.","单色器光学元件和切换镜 ECM5 均移出光路，宽带脉冲直达相干散射与成像实验站。","CSI"],
 ["Preserve the wavefront","保持波前","This route has five reflections before the sample. There is no dispersive grating in the main imaging path to stretch the pulse.","这条路径在样品前经过五次反射。成像主光路不经过色散光栅，避免了光栅引入的脉冲拉长。","B₄C"],
 ["Prepare a vertical offset","准备垂直偏移","A flat mirror at 117.5 m deflects the pulse vertically. It shares the final chamber with two elliptical cylindrical mirrors.","117.5 m 处的平面镜使光束在垂直面偏转。它和两块椭圆柱面镜共用末端镜箱。","PM7"],
 ["Focus vertically","垂直聚焦","ECM8, 0.5 m later, restores a level central ray while focusing the height of the beam. The vertical offset remains.","经过 0.5 m，ECM8 在聚焦竖直方向的同时让中心光线恢复水平。垂直偏移仍然保留。","ECM8"],
 ["Focus horizontally","水平聚焦","ECM9 at 118.5 m sets the horizontal waist at the 120 m sample position. Both focusing axes will be measured from one pulse.","118.5 m 处的 ECM9 把水平束腰放在 120 m 样品位置。下一步用同一发脉冲估计两个方向的光斑尺寸。","ECM9"],
 ["Select a fresh region","选择新的照射位置","The two-axis sample stage positions a small group of particles at the focus. A subsequent pulse can illuminate a different location.","二维样品台把一小组颗粒放到焦点。下一发脉冲可以换到另一位置。","XY"],
 ["A thin support","薄膜支撑","Gold nanospheres sit on a 50 nm silicon nitride membrane. The central region is enlarged to show their positions relative to the beam.","直径已知的金纳米球放在 50 nm 厚的氮化硅薄膜上。模型放大了中央区域，便于比较颗粒与光斑的位置。","Si₃N₄"],
 ["Seven known sites","七个已知位置","The experiment used 200 nm gold spheres. This reduced example assigns seven identical spheres known coordinates to isolate the beam-width calculation.","原实验用过 200 nm 金球。这个简化示例指定七个等大球的坐标，以便单独观察光斑宽度的计算。","Au · 200 nm"],
 ["Unequal illumination","照明并不均匀","Even identical spheres contribute unequal amplitudes. The outer spheres intercept a weaker part of the Gaussian beam.","即使金球完全相同，它们的散射振幅也不同。外侧颗粒接收到的是高斯光束较弱的部分。","A(x,y)"],
 ["One exposure","一次曝光","The detector records the coherent diffraction of the entire illuminated group in one pulse. The following steps separate terms in that same pattern.","探测器在一发脉冲内记录整组颗粒的相干衍射。后续步骤把同一张图中的不同贡献分开演示。","1 × FEL"],
 ["One sphere gives rings","单球产生衍射环","An isolated uniform sphere has a radial form factor. Its zeros set the dark rings that modulate every contribution in this model.","均匀球体具有径向形状因子。它的零点决定暗环位置，在模型中调制所有颗粒的贡献。","F(qR)"],
 ["A second sphere adds fringes","双球产生条纹","Two separated spheres add a cosine term. Larger separation produces closer fringes in the far field.","两颗分开的球引入余弦干涉项。间距越大，远场条纹越密。","Δx · Δy"],
 ["Follow a phase difference","追踪相位差","Across a detector row the relative phase is qₓΔx + qᵧΔy. Equal phase enhances the intensity. Opposite phase suppresses it.","沿探测器一行移动时，相对相位为 qₓΔx + qᵧΔy。同相增强，反相减弱。","Δφ"],
 ["Add fields before squaring","先叠加振幅再平方","Seven complex fields interfere. Expanding the squared sum gives a constant term and one cross term per distinct pair, each weighted by the sphere form factor squared.","七个复振幅相干叠加。平方展开后有常数项和每对颗粒各自的交叉项，整体再乘球形状因子的平方。","7 → 21"],
 ["Propagation to the detector","传播到探测器","Each scattering direction reaches a different detector coordinate 250 mm downstream. Its direction fixes the two transverse components of q.","每个散射方向在下游 250 mm 的探测器上对应一个坐标。由方向可以得到散射矢量的两个横向分量。","250 mm"],
 ["Stop the direct beam","拦截直通光","A 2 mm beamstop intercepts the intense direct pulse. Its shadow removes central information. The lateral holder is omitted from the numerical mask.","直径 2 mm 的挡光片截住强直射光，中央阴影会丢失信息。数值遮罩只考虑圆片，忽略侧支架。","Ø 2 mm"],
 ["The CCD grid","CCD 像素阵列","The PI-MTE3 detector has 4096 × 4096 pixels at 15 μm pitch. The simulation samples every sixth pixel near the center to keep the live calculation compact.","PI-MTE3 探测器有 4096 × 4096 个像素，间距 15 μm。模拟只在中央区域每隔六个像素取一点，减少实时计算量。","4096²"],
 ["A single diffraction map","一张单发衍射图","Color shows the logarithm of the synthetic counts. The radial envelope and fine pair fringes appear together.","颜色表示合成计数的对数。径向包络和细密的双球条纹同时出现在图上。","log(1 + I)"],
 ["Exclude missing pixels","排除缺失像素","Exclude the projected stop shadow and points beyond the selected radius. A missing sample carries no constraint in the fit.","去掉挡光片的投影区以及选取半径之外的点。缺失点不作为拟合约束。","1.11–3.30 mm"],
 ["Predict each fringe direction","预测条纹方向","Known particle coordinates supply 21 difference vectors. Each vector fixes one fringe orientation and period. Cyan marks constructive fringes and pink marks destructive fringes.","已知的颗粒坐标给出 21 个差矢量。每个差矢量确定一组条纹方向和周期。青色标出相长条纹，粉色标出相消条纹。","21 × cos"],
 ["Estimate pair products","求解两两振幅乘积","Fit the unmasked intensity samples to the known cosine patterns and the common radial envelope. The fitted pair coefficients estimate AᵢAⱼ.","用已知的余弦条纹及共同径向包络拟合未遮挡的强度点。得到的系数估计每一对振幅乘积 AᵢAⱼ。","AᵢAⱼ"],
 ["Separate the amplitudes","拆分各颗粒振幅","All modeled illumination amplitudes are positive. Taking a logarithm converts a pair product into two terms that can be solved together across all pairs.","模型中的照明振幅都取正值。对乘积取对数后，变成可跨全部颗粒对联合求解的两个加数。","ln Aᵢ + ln Aⱼ"],
 ["Return to real space","回到实空间","Each sphere now provides one local field amplitude. The bars at the known sites are reconstructed from the synthetic diffraction intensities.","每个金球都提供一个局部场振幅。已知位置上的柱高来自合成衍射强度的反演。","7 × A"],
 ["Fit six sites","拟合六个点","The logarithm of an axis-aligned Gaussian is quadratic in x and y. Fit the constant, linear and squared terms using six amplitudes.","主轴沿坐标轴的高斯振幅取对数后是二次式。用六个振幅拟合常数、一次项和平方项。","1, x, y, x², y²"],
 ["Locate the center","定位光束中心","The linear terms shift the peak away from the coordinate origin. The intersection of the two colored axes marks the fitted center.","一次项使峰顶偏离坐标原点。两条彩色轴线的交点标出拟合光束中心。","x₀ · y₀"],
 ["Horizontal width","水平宽度","The x² coefficient determines how quickly the field falls off across the horizontal axis. The horizontal line spans the half-intensity width.","x² 系数决定场振幅沿水平方向下降的快慢。水平线跨过强度半高全宽。","FWHMₓ"],
 ["Vertical width","垂直宽度","The y² coefficient gives the independent vertical width. A shorter vertical cut reveals an elliptical beam.","y² 系数独立给出垂直宽度。竖直截线更短，表明光斑呈椭圆形。","FWHMᵧ"],
 ["Field or intensity?","振幅还是强度","Intensity is the square of field amplitude. Squaring a Gaussian divides its full width at half maximum by √2. The ellipse expands to the field width and then returns to the intensity width.","强度等于场振幅的平方。高斯函数平方后，半高全宽缩小为原来的 1/√2。椭圆先扩张到振幅宽度，再收回到强度宽度。","I = A²"],
 ["Predict the seventh site","预测第七个点","The seventh amplitude participated in fringe decomposition but was omitted from the Gaussian fit. Compare its recovered value with the prediction.","第七个振幅参与了条纹分解，但没有参加高斯拟合。用它反演出的数值与模型预测比较。","6 + 1"],
 ["Scope of the reconstruction","反演范围","This example uses known sites and identical spheres. The published experiment recovered particle images by iterative phase retrieval before fitting the beam.","示例假定球位已知且金球相同。原实验先用迭代相位恢复得到颗粒图像，再拟合光斑。","CSI · SXFEL"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));

export function endReading(id,s,l){
 const {i,data,pair,cycle,phase,m}=s;
 const e=[l('Energy','光子能量'),'520 eV'],w=['λ','2.384 nm'],p=[l('Position','位置'),s.s.toFixed(2)+' m'];
 const a=[l('Sphere','金球直径'),'200 nm'],v=[l('Membrane','膜厚'),'50 nm'];
 const ax=['FWHMₓ',data.fit.wx.toFixed(3)+' μm'],ay=['FWHMᵧ',data.fit.wy.toFixed(3)+' μm'];
 if(i===0)return [p,e,w];
 if(i<4)return [p,e,[l('Pulse fraction','脉冲能量占比'),(100*s.transmission).toFixed(1)+'%']];
 if(i<10)return [p,[l('Offset','偏移'),'314 mm'],e];
 if(i>=11&&i<=13)return [p,[l("H ray radius","水平光线半宽"),s.widths[0].toFixed(3)+" mm"],[l("V ray radius","竖直光线半宽"),s.widths[1].toFixed(3)+" mm"]];
 if(i===10)return [p,[l('Grazing angle','掠角'),'1.5°'],[l('Sample','样品'),'120 m']];
 if(i<19)return [a,v,e];
 if(i===19||i===20||i===27)return [[l('Pair','球对'),(pair.j+1)+' · '+(pair.k+1)],[l('Period','周期'),(1000*cycle).toFixed(3)+' mm'],['Δφ',(phase/Math.PI).toFixed(2)+'π']];
 if(i===21||i===22)return [['x',(s.sample.x*1000).toFixed(3)+' mm'],['y','0.235 mm'],['|Σ E|²',s.sum.I.toFixed(4)]];
 if(i<27)return [[l('Distance','距离'),'250 mm'],[l('Pixel','像素'),'15 μm'],[l('Beamstop','挡光片'),'Ø 2 mm']];
 if(i<30)return [[l('Input points','输入点'),String(data.N)],[l('Products','乘积'),'21'],[l('Amplitudes','振幅'),'7']];
 if(i===30)return [[l('Site','位置'),String(m+1)],['A',data.amps[m].toFixed(3)],['I',(data.amps[m]**2).toFixed(3)]];
 if(i===36)return [['A₇',data.amps[6].toFixed(4)],[l('Predicted','预测'),data.pred[6].toFixed(4)],[l('Difference','相对差'),(100*data.check).toFixed(2)+'%']];
 return [ax,ay,[l('Center','中心'),data.fit.x0.toFixed(2)+', '+data.fit.y0.toFixed(2)+' μm']];
}
